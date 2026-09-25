"""Generates training/nigerian_food_training_v2.ipynb (trains on the curated dataset from data/build_dataset.py).

    python training/make_notebook_v2.py            # writes the notebook
    python training/make_notebook_v2.py --script   # also writes a .py copy for local smoke tests
"""
import json, sys
from pathlib import Path

CELLS = []
md = lambda s: CELLS.append(("markdown", s.strip("\n")))
code = lambda s: CELLS.append(("code", s.strip("\n")))

md("""
# Nigerian Meals Image Recognition: training v2

**On Kaggle:** add the *nigerian-dishes-curated* dataset as Input · Accelerator **GPU** · Internet **On** · **Run All**.

The data is already cleaned, de-duplicated, label-reviewed and split (see its README). This notebook trains three models (MobileNetV2, EfficientNetV2-B0, EfficientNetV2-B2), evaluates them on the test set with and without flip test-time augmentation, exports the best one, and draws Grad-CAM heatmaps. Everything is saved to `/kaggle/working/outputs/` and zipped to `results.zip`.
""")

code(r'''
import os, json, time, shutil, zipfile, tarfile
from pathlib import Path
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
from matplotlib import cm
from PIL import Image
from sklearn.utils.class_weight import compute_class_weight
from sklearn.metrics import classification_report, confusion_matrix, ConfusionMatrixDisplay, top_k_accuracy_score

INPUT_DIR = Path(os.environ.get("DATA_DIR", "/kaggle/input"))
WORK = Path(os.environ.get("WORK_DIR", "/kaggle/working"))
QUICK = os.environ.get("QUICK") == "1"          # tiny run, only for testing this notebook
OUT = WORK / "outputs"; MODEL_DIR = OUT / "model"
OUT.mkdir(parents=True, exist_ok=True)

SEED, BATCH = 42, 32
EPOCHS_HEAD, EPOCHS_FINETUNE = (1, 1) if QUICK else (10, 30)
LR_HEAD, LR_FINETUNE = 1e-3, 1e-4
NAMES = {"ogbono_soup": "Ogbono soup", "egusi_soup": "Egusi soup", "okra_soup": "Okra soup",
         "jollof_rice": "Jollof rice", "ewedu_soup": "Ewedu soup", "moi_moi": "Moi moi",
         "puff_puff": "Puff puff", "akara": "Akara", "edikang_ikong": "Edikang Ikong"}
''')

md("## 1. Load the curated dataset")
code(r'''
def find_root(base):
    for d, subdirs, _ in os.walk(base):
        if {"train", "val", "test"} <= set(subdirs):
            return Path(d)

root = find_root(INPUT_DIR)
if root is None:  # uploaded as a zip that Kaggle did not unpack
    for f in (p for p in INPUT_DIR.rglob("*") if p.is_file()):
        if zipfile.is_zipfile(f):
            zipfile.ZipFile(f).extractall(WORK / "data")
        elif tarfile.is_tarfile(f):
            tarfile.open(f).extractall(WORK / "data")
    root = find_root(WORK / "data")
assert root, f"No train/val/test folders under {INPUT_DIR}. Is the curated dataset attached?"

rows = [{"path": str(f), "class": f.parent.name, "split": s}
        for s in ("train", "val", "test") for f in sorted((root / s).glob("*/*.jpg"))]
data = pd.DataFrame(rows)
classes = sorted(data["class"].unique())
N = len(classes)
DISPLAY = [NAMES.get(c, c) for c in classes]
data["label"] = data["class"].map({c: i for i, c in enumerate(classes)})
train, val, test = (data[data["split"] == s].reset_index(drop=True) for s in ("train", "val", "test"))

counts = data.pivot_table(index="class", columns="split", values="path", aggfunc="count")[["train", "val", "test"]]
counts["total"] = counts.sum(axis=1)
counts.index = [NAMES.get(c, c) for c in counts.index]
counts.loc["TOTAL"] = counts.sum()
counts.to_csv(OUT / "split_counts.csv")
print("dataset:", root); print(counts.to_string())
if (root / "README.md").exists():
    shutil.copy(root / "README.md", OUT / "dataset_README.md")
''')

md("## 2. Models")
code(r'''
import tensorflow as tf
from tensorflow import keras

keras.utils.set_random_seed(SEED)
print("TensorFlow", tf.__version__, "| Keras", keras.__version__, "| GPU:", tf.config.list_physical_devices("GPU"))

# name -> (constructor, input size, needs [-1, 1] scaling). EfficientNetV2 scales its own input.
BACKBONES = {
    "MobileNetV2": (keras.applications.MobileNetV2, 224, True),
    "EfficientNetV2B0": (keras.applications.EfficientNetV2B0, 224, False),
    "EfficientNetV2B2": (keras.applications.EfficientNetV2B2, 260, False),
}
class_weight = dict(enumerate(compute_class_weight("balanced", classes=np.arange(N), y=train["label"])))

def make_ds(df, size, shuffle=False, flip=False):
    def load(path, label):
        img = tf.image.resize(tf.io.decode_jpeg(tf.io.read_file(path), channels=3), (size, size))
        return (tf.image.flip_left_right(img) if flip else img), tf.one_hot(label, N)
    ds = tf.data.Dataset.from_tensor_slices((df["path"].values, df["label"].values))
    ds = ds.map(load, num_parallel_calls=tf.data.AUTOTUNE).cache()
    if shuffle:
        ds = ds.shuffle(len(df), seed=SEED)
    return ds.batch(BATCH).prefetch(tf.data.AUTOTUNE)

def build(name):
    make_base, size, needs_scaling = BACKBONES[name]
    base = make_base(include_top=False, weights="imagenet", input_shape=(size, size, 3))
    base.trainable = False
    inp = keras.Input((None, None, 3))                    # raw RGB pixels 0-255, any size
    x = keras.layers.Resizing(size, size)(inp)
    x = keras.layers.RandomFlip("horizontal")(x)          # augmentation: active only while training
    x = keras.layers.RandomRotation(15 / 360)(x)
    x = keras.layers.RandomZoom(0.2)(x)
    x = keras.layers.RandomBrightness(0.2, value_range=(0, 255))(x)
    x = keras.layers.RandomContrast(0.2)(x)
    if needs_scaling:
        x = keras.layers.Rescaling(1 / 127.5, offset=-1)(x)
    x = base(x, training=False)                           # BatchNorm stays in inference mode
    x = keras.layers.GlobalAveragePooling2D()(x)
    x = keras.layers.Dropout(0.3)(x)
    out = keras.layers.Dense(N, activation="softmax")(x)
    return keras.Model(inp, out, name=name), base

def compile_model(model, lr):
    model.compile(optimizer=keras.optimizers.Adam(lr),
                  loss=keras.losses.CategoricalCrossentropy(label_smoothing=0.1),
                  metrics=["accuracy", keras.metrics.TopKCategoricalAccuracy(k=3, name="top3")])

def train_model(name):
    size = BACKBONES[name][1]
    train_ds, val_ds = make_ds(train, size, shuffle=True), make_ds(val, size)
    model, base = build(name)
    compile_model(model, LR_HEAD)                         # stage 1: new head only
    h1 = model.fit(train_ds, validation_data=val_ds, epochs=EPOCHS_HEAD, class_weight=class_weight, verbose=2,
                   callbacks=[keras.callbacks.EarlyStopping(monitor="val_loss", patience=3, restore_best_weights=True)]).history
    base.trainable = True                                 # stage 2: whole backbone except BatchNorm
    for layer in base.layers:
        if isinstance(layer, keras.layers.BatchNormalization):
            layer.trainable = False
    compile_model(model, LR_FINETUNE)
    h2 = model.fit(train_ds, validation_data=val_ds, epochs=EPOCHS_FINETUNE, class_weight=class_weight, verbose=2,
                   callbacks=[keras.callbacks.ReduceLROnPlateau(monitor="val_loss", factor=0.3, patience=2, min_lr=1e-6),
                              keras.callbacks.EarlyStopping(monitor="val_loss", patience=6, restore_best_weights=True)]).history
    return model, {k: h1[k] + h2[k] for k in ("loss", "val_loss", "accuracy", "val_accuracy")}, len(h1["loss"])
''')

md("""
## 3. Evaluation

Every image is also predicted mirrored, and the two predictions are averaged (test-time augmentation, TTA). Metrics are reported both ways. The model is chosen on **validation** accuracy with TTA, so the test set is only used for reporting.
""")
code(r'''
def predict(model, df, size, tta=True):
    p = model.predict(make_ds(df, size), verbose=0)
    return (p + model.predict(make_ds(df, size, flip=True), verbose=0)) / 2 if tta else p

def evaluate(name, model, hist, head_epochs):
    d = OUT / name; d.mkdir(parents=True, exist_ok=True)
    size = BACKBONES[name][1]

    fig, ax = plt.subplots(1, 2, figsize=(12, 4))
    for a, m in zip(ax, ["loss", "accuracy"]):
        a.plot(hist[m], label="train"); a.plot(hist["val_" + m], label="validation")
        a.axvline(head_epochs - 0.5, ls="--", c="gray", label="fine-tuning starts")
        a.set_title(f"{name}: {m}"); a.set_xlabel("epoch"); a.legend()
    fig.savefig(d / "training_curves.png", dpi=150, bbox_inches="tight"); plt.show()

    y = test["label"].values
    t = time.perf_counter(); p_plain = predict(model, test, size, tta=False)
    ms = (time.perf_counter() - t) * 1000 / len(y)
    p = predict(model, test, size)
    pred = p.argmax(1)
    val_acc = float((predict(model, val, size).argmax(1) == val["label"].values).mean())

    report = classification_report(y, pred, labels=np.arange(N), target_names=DISPLAY, output_dict=True, zero_division=0)
    pd.DataFrame(report).T.round(3).to_csv(d / "classification_report.csv")
    print(classification_report(y, pred, labels=np.arange(N), target_names=DISPLAY, digits=3, zero_division=0))

    fig, ax = plt.subplots(figsize=(9, 9))
    ConfusionMatrixDisplay(confusion_matrix(y, pred, labels=np.arange(N)), display_labels=DISPLAY).plot(
        ax=ax, xticks_rotation=45, colorbar=False, cmap="Blues")
    ax.set_title(f"{name}: confusion matrix (test set)")
    fig.savefig(d / "confusion_matrix.png", dpi=150, bbox_inches="tight"); plt.show()

    wrong = np.where(pred != y)[0]
    wrong = wrong[np.argsort(-p[wrong].max(1))][:16]      # most confident mistakes first
    if len(wrong):
        fig, axs = plt.subplots(4, 4, figsize=(14, 15))
        for a in axs.flat:
            a.axis("off")
        for a, i in zip(axs.flat, wrong):
            a.imshow(Image.open(test["path"][i]))
            a.set_title(f"true: {DISPLAY[y[i]]}\npredicted: {DISPLAY[pred[i]]} ({p[i].max():.0%})", fontsize=9)
        fig.savefig(d / "wrong_predictions.png", dpi=110, bbox_inches="tight"); plt.show()

    metrics = {
        "model": name, "input_px": size,
        "parameters_millions": round(model.count_params() / 1e6, 2),
        "val_accuracy_tta": round(val_acc, 4),
        "test_accuracy_no_tta": round(float((p_plain.argmax(1) == y).mean()), 4),
        "test_accuracy": round(report["accuracy"], 4),
        "test_top3_accuracy": round(float(top_k_accuracy_score(y, p, k=3, labels=np.arange(N))), 4),
        "test_macro_precision": round(report["macro avg"]["precision"], 4),
        "test_macro_recall": round(report["macro avg"]["recall"], 4),
        "test_macro_f1": round(report["macro avg"]["f1-score"], 4),
        "lowest_class_recall": round(min(report[n]["recall"] for n in DISPLAY), 4),
        "ms_per_image": round(ms, 1),
    }
    (d / "metrics.json").write_text(json.dumps(metrics, indent=2))
    return metrics
''')

md("## 4. Train and compare")
code(r'''
results, models = [], {}
for name in BACKBONES:
    print(f"\n==================== {name} ====================")
    model, hist, head_epochs = train_model(name)
    results.append(evaluate(name, model, hist, head_epochs))
    models[name] = model

comparison = pd.DataFrame(results).set_index("model")
comparison.to_csv(OUT / "model_comparison.csv")
print(comparison.T.to_string())
''')

md("""
## 5. Grad-CAM: what the best model looks at

Red areas are the parts of the photo that pushed the model towards its answer. For a good model they sit on the food, not on the plate, table or background.
""")
code(r'''
best = comparison["val_accuracy_tta"].idxmax()
model = models[best]
print("Best model:", best)

base = next(l for l in model.layers if isinstance(l, keras.Model))
layer = lambda kind: next((l for l in model.layers if isinstance(l, kind)), None)
resize, rescale = layer(keras.layers.Resizing), layer(keras.layers.Rescaling)
pool, dense = layer(keras.layers.GlobalAveragePooling2D), layer(keras.layers.Dense)

def gradcam(img):
    x = resize(tf.convert_to_tensor(np.asarray(img, np.float32)[None]))
    if rescale is not None:
        x = rescale(x)
    with tf.GradientTape() as tape:
        fmap = base(x, training=False)
        tape.watch(fmap)
        probs = dense(pool(fmap))
        k = int(tf.argmax(probs[0]))
        score = probs[:, k]
    w = tf.reduce_mean(tape.gradient(score, fmap), axis=(1, 2))
    heat = tf.nn.relu(tf.reduce_sum(fmap * w[:, None, None, :], axis=-1))[0].numpy()
    heat = np.asarray(Image.fromarray(np.uint8(255 * heat / (heat.max() + 1e-8))).resize(img.size, Image.BILINEAR)) / 255
    overlay = (0.55 * np.asarray(img) / 255 + 0.45 * cm.jet(heat)[..., :3]).clip(0, 1)
    return overlay, k, float(probs[0, k])

picks = test.groupby("label").head(2).sort_values("label")
fig, axs = plt.subplots(len(picks) // 2 + len(picks) % 2, 4, figsize=(14, 3.6 * (len(picks) // 2 + 1)))
for a in axs.flat:
    a.axis("off")
for n, r in enumerate(picks.itertuples()):
    img = Image.open(r.path).convert("RGB")
    overlay, k, conf = gradcam(img)
    axs.flat[2 * n].imshow(img); axs.flat[2 * n].set_title(f"true: {DISPLAY[r.label]}", fontsize=9)
    axs.flat[2 * n + 1].imshow(overlay); axs.flat[2 * n + 1].set_title(f"predicted: {DISPLAY[k]} ({conf:.0%})", fontsize=9)
fig.savefig(OUT / "gradcam.png", dpi=110, bbox_inches="tight"); plt.show()
''')

md("""
## 6. Export the best model

The model takes raw RGB pixels (0–255) of any size. The backend must: fix EXIF rotation → RGB → shrink to at most 512 px → predict the image and its mirror image → average the two.
""")
code(r'''
MODEL_DIR.mkdir(parents=True, exist_ok=True)
model.save(MODEL_DIR / "model.keras")
(MODEL_DIR / "labels.json").write_text(json.dumps([{"id": c, "name": NAMES.get(c, c)} for c in classes], indent=2))
(MODEL_DIR / "model_info.json").write_text(json.dumps({
    "model": best, "tensorflow": tf.__version__, "keras": keras.__version__,
    "input": "RGB 0-255, any size, batch dimension first",
    "preprocessing": "PIL ImageOps.exif_transpose -> convert('RGB') -> thumbnail((512, 512))",
    "tta": "average the predictions of the image and its horizontal mirror",
    "output": "softmax probabilities in labels.json order",
    "test_metrics": comparison.loc[best].to_dict(),
}, indent=2, default=float))

reloaded = keras.models.load_model(MODEL_DIR / "model.keras")
row = test.iloc[0]
x = np.asarray(Image.open(row["path"]), dtype=np.float32)[None]
print("Reloaded model says:", DISPLAY[int(reloaded.predict(x, verbose=0).argmax())], "| true:", DISPLAY[row["label"]])

shutil.make_archive(str(WORK / "results"), "zip", OUT)
print("Download results.zip from the Output panel:", WORK / "results.zip")
''')

here = Path(__file__).parent
nb = {"cells": [{"cell_type": t, "metadata": {}, "source": s.splitlines(keepends=True),
                 **({"outputs": [], "execution_count": None} if t == "code" else {})} for t, s in CELLS],
      "metadata": {"kernelspec": {"name": "python3", "display_name": "Python 3", "language": "python"},
                   "language_info": {"name": "python"}},
      "nbformat": 4, "nbformat_minor": 4}
(here / "nigerian_food_training_v2.ipynb").write_text(json.dumps(nb, indent=1), encoding="utf-8")
if "--script" in sys.argv:
    (here / "_v2_smoke.py").write_text("\n\n".join(s for t, s in CELLS if t == "code"), encoding="utf-8")
print("wrote", here / "nigerian_food_training_v2.ipynb")
