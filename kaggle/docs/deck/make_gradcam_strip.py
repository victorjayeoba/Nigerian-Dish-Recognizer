"""Draws a tidy Grad-CAM figure for the slides: three dishes, photograph beside heatmap.

    .venv\\Scripts\\python kaggle/docs/deck/make_gradcam_strip.py

The notebook's own Grad-CAM figure covers all nine dishes and is too dense to read on a
projector. This one shows three, large, with labels big enough for a room.
Needs TensorFlow and the trained Keras model in kaggle/results/model/.
"""
import os
import zipfile
from pathlib import Path

import numpy as np
from PIL import Image

os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "2")
ROOT = Path(__file__).resolve().parents[3]
OUT = Path(__file__).parent / "assets" / "gradcam-strip.png"
# (dish, label, optional fixed photo). Jollof is pinned because the automatic pick lands on a
# test photograph carrying headline text, which is distracting on a slide.
PICKS = [
    ("jollof_rice", "Jollof rice", "frontend/public/samples/jollof_rice.jpg"),
    ("egusi_soup", "Egusi soup", None),
    ("akara", "Akara", None),
]


def test_photos(dish, limit=8):
    """Test photographs of a dish, taken straight from the curated dataset zip."""
    import io
    z = zipfile.ZipFile(ROOT / "kaggle" / "dataset" / "nigerian_dishes_curated.zip")
    names = [n for n in sorted(z.namelist()) if n.startswith(f"test/{dish}/") and n.endswith(".jpg")]
    out = []
    for n in names[:limit]:
        img = Image.open(io.BytesIO(z.read(n))).convert("RGB")
        if abs(img.width / img.height - 1) < 0.45:        # skip collages and strips
            out.append(img)
    return out


def main():
    import tensorflow as tf
    from tensorflow import keras
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    from matplotlib import cm

    model = keras.models.load_model(ROOT / "kaggle" / "results" / "model" / "model.keras")
    base = next(l for l in model.layers if isinstance(l, keras.Model))
    pick = lambda kind: next((l for l in model.layers if isinstance(l, kind)), None)
    resize, rescale = pick(keras.layers.Resizing), pick(keras.layers.Rescaling)
    pool, dense = pick(keras.layers.GlobalAveragePooling2D), pick(keras.layers.Dense)

    def heatmap(img):
        x = resize(tf.convert_to_tensor(np.asarray(img, np.float32)[None]))
        if rescale is not None:
            x = rescale(x)
        with tf.GradientTape() as tape:
            fmap = base(x, training=False)
            tape.watch(fmap)
            probs = dense(pool(fmap))
            k = int(tf.argmax(probs[0]))
            score = probs[:, k]
        weights = tf.reduce_mean(tape.gradient(score, fmap), axis=(1, 2))
        heat = tf.nn.relu(tf.reduce_sum(fmap * weights[:, None, None, :], axis=-1))[0].numpy()
        heat = np.asarray(Image.fromarray(np.uint8(255 * heat / (heat.max() + 1e-8))).resize(img.size, Image.BILINEAR)) / 255
        return (0.55 * np.asarray(img) / 255 + 0.45 * cm.jet(heat)[..., :3]).clip(0, 1), float(probs[0, k])

    fig, axes = plt.subplots(2, 3, figsize=(13.5, 7.2), dpi=170)
    for col, (dish, label, fixed) in enumerate(PICKS):
        best = None
        photos = test_photos(dish)
        if fixed:
            im = Image.open(ROOT / fixed).convert("RGB")
            photos = [im.crop((0, 0, im.width, int(im.height * 0.86)))]   # above the stock watermark
        for img in photos:
            img.thumbnail((512, 512))
            overlay, conf = heatmap(img)
            if best is None or conf > best[2]:
                best = (img, overlay, conf)
        img, overlay, conf = best
        axes[0][col].imshow(img)
        axes[0][col].set_title(label, fontsize=20, pad=10)
        axes[1][col].imshow(overlay)
        axes[1][col].set_title(f"what the model used · {conf:.0%} confident", fontsize=16, pad=10)
    for ax in axes.flat:
        ax.axis("off")
    fig.tight_layout()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    fig.savefig(OUT, bbox_inches="tight", facecolor="white")
    print("wrote", OUT, Image.open(OUT).size)


if __name__ == "__main__":
    main()
