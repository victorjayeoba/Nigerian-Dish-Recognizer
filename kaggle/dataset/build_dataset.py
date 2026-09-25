"""Build the curated Nigerian dishes dataset from the Kaggle Nigeria Food AI dataset.

    python data/build_dataset.py

1. map class folders from both sources to one class list
2. clean: EXIF rotation, RGB, drop unreadable / < 150 px, shrink to <= 512 px
3. remove near-duplicates across both sources (pHash); drop images filed under two dishes
4. flag suspect labels: EfficientNetV2-B0 features + 5-fold logistic regression; images whose
   out-of-fold prediction strongly disagrees with their label go to data/work/review/
5. drop the ids listed in data/remove.txt (written after looking at the review sheets)
6. stratified 70/15/15 split -> data/curated/ and data/nigerian_dishes_curated.zip

Re-running is cheap: cleaned images and features are cached in data/work/.
"""
import hashlib, json, os, re, shutil, zipfile, tarfile
from pathlib import Path
import numpy as np, pandas as pd
from PIL import Image, ImageDraw, ImageOps
from scipy.fft import dctn

# Raw downloads and working files live outside this folder, in <project>/data/.
DATA = Path(__file__).parent.parent.parent / "data"
SOURCES = {"kaggle": DATA / "kaggle"}
# Mendeley "Nigerian Food Dataset" (10.17632/2vktdxfxv7.2) was checked and left out: 97.5% of its files are
# byte-identical copies of Kaggle files, so it adds only 14 new images.
WORK, CURATED = DATA / "work", DATA / "curated"
SEED, MIN_SIDE, MAX_SIDE, DUP_DIST = 42, 150, 512, 5
SUSPECT_MAX_PROB = 0.20          # flag if the model gives the image's own label < 20 % (out of fold)

ALIASES = {  # folder name, lowercase letters only -> class id
    **dict.fromkeys(["ogbono", "ogbonosoup"], "ogbono_soup"),
    **dict.fromkeys(["egusi", "egusisoup"], "egusi_soup"),
    **dict.fromkeys(["okra", "okro", "okrasoup"], "okra_soup"),
    **dict.fromkeys(["jellof", "jollof", "jollofrice"], "jollof_rice"),
    **dict.fromkeys(["ewedu", "ewedusoup"], "ewedu_soup"),
    **dict.fromkeys(["moimoi"], "moi_moi"),
    **dict.fromkeys(["pufpuf", "puffpuff"], "puff_puff"),
    **dict.fromkeys(["akara", "akarabread", "akaraandbread"], "akara"),
    **dict.fromkeys(["edikakong", "edikaikong", "edikaikongsoup", "edikangikong", "edikangikongsoup"], "edikang_ikong"),
}
NAMES = {"ogbono_soup": "Ogbono soup", "egusi_soup": "Egusi soup", "okra_soup": "Okra soup",
         "jollof_rice": "Jollof rice", "ewedu_soup": "Ewedu soup", "moi_moi": "Moi moi",
         "puff_puff": "Puff puff", "akara": "Akara", "edikang_ikong": "Edikang Ikong"}
IMG_EXT = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".gif", ".jfif"}
norm = lambda s: re.sub(r"[^a-z]", "", s.lower())


def phash(img):
    g = np.asarray(img.convert("L").resize((32, 32), Image.LANCZOS), dtype=np.float32)
    d = dctn(g, norm="ortho")[:8, :8]
    return (d > np.median(d)).ravel()


def extract_archives(root):
    """Unpack every zip/tar under root, repeating for archives inside archives (the Kaggle upload is one)."""
    done = set()
    while True:
        todo = [p for p in root.rglob("*") if p.is_file() and p.suffix.lower() not in IMG_EXT and p not in done
                and "_extracted" not in p.parts]            # leftover folder from an older version of this script
        new = False
        for f in todo:
            done.add(f)
            target = f.parent / f"_{f.name}_extracted"
            if target.exists() or not (zipfile.is_zipfile(f) or tarfile.is_tarfile(f)):
                continue
            print("extracting", f)
            (zipfile.ZipFile(f) if zipfile.is_zipfile(f) else tarfile.open(f)).extractall(target)
            new = True
        if not new:
            return


def collect():
    """Clean every image of a known class; cached by content id."""
    (WORK / "clean").mkdir(parents=True, exist_ok=True)
    rows, junk = [], []
    for source, root in SOURCES.items():
        if not root.exists():
            print(f"WARNING: {root} missing, skipping {source}")
            continue
        extract_archives(root)
        for d, _, files in os.walk(root):
            if "_extracted" in Path(d).parts:
                continue
            cls = ALIASES.get(norm(Path(d).name))
            if not cls:
                continue
            for name in sorted(files):
                f = Path(d) / name
                if f.suffix.lower() not in IMG_EXT:
                    continue
                raw = f.read_bytes()
                iid = hashlib.sha1(raw).hexdigest()[:10]
                out = WORK / "clean" / f"{iid}.jpg"
                row = {"id": iid, "class": cls, "source": source, "source_file": str(f.relative_to(root))}
                if not out.exists():
                    try:
                        img = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
                    except Exception:
                        junk.append({**row, "reason": "unreadable"}); continue
                    if min(img.size) < MIN_SIDE:
                        junk.append({**row, "reason": "too small"}); continue
                    img.thumbnail((MAX_SIDE, MAX_SIDE))
                    img.save(out, quality=92)
                rows.append(row)
    df = pd.DataFrame(rows)
    return df, pd.DataFrame(junk, columns=["id", "class", "source", "source_file", "reason"])


def dedup(df):
    hashes = np.stack([phash(Image.open(WORK / "clean" / f"{i}.jpg")) for i in df["id"]])
    labels = df["class"].values
    dup = np.zeros(len(df), bool); conflict = np.zeros(len(df), bool)
    for i in range(len(df)):
        if dup[i]:
            continue
        for j in np.where((hashes[i + 1:] != hashes[i]).sum(1) <= DUP_DIST)[0] + i + 1:
            if labels[j] == labels[i]:
                dup[j] = True
            else:
                conflict[[i, j]] = True
    dup &= ~conflict
    return df.assign(status=np.select([conflict, dup], ["label_conflict", "duplicate"], "unique"))


def features(ids):
    """EfficientNetV2-B0 ImageNet features (1280-d), cached per image id."""
    cache = WORK / "features.npz"
    have = dict(np.load(cache)) if cache.exists() else {}
    todo = [i for i in ids if i not in have]
    if todo:
        os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "2")
        import keras
        net = keras.applications.EfficientNetV2B0(include_top=False, weights="imagenet", pooling="avg")
        for k in range(0, len(todo), 64):
            batch = todo[k:k + 64]
            x = np.stack([np.asarray(Image.open(WORK / "clean" / f"{i}.jpg").resize((224, 224)), np.float32) for i in batch])
            have.update(zip(batch, net.predict(x, verbose=0)))
            print(f"  features {min(k + 64, len(todo))}/{len(todo)}", end="\r")
        print()
        np.savez(cache, **have)
    return np.stack([have[i] for i in ids])


def flag_suspects(df):
    from sklearn.linear_model import LogisticRegression
    from sklearn.model_selection import StratifiedKFold, cross_val_predict
    classes = sorted(df["class"].unique())
    y = df["class"].map({c: k for k, c in enumerate(classes)}).values
    X = features(list(df["id"]))
    X = X / np.linalg.norm(X, axis=1, keepdims=True)
    p = cross_val_predict(LogisticRegression(max_iter=3000, C=2.0), X, y, method="predict_proba",
                          cv=StratifiedKFold(5, shuffle=True, random_state=SEED))
    print(f"linear-probe accuracy (5-fold, frozen features): {(p.argmax(1) == y).mean():.3f}")
    df = df.assign(own_prob=p[np.arange(len(y)), y].round(3),
                   predicted=[classes[k] for k in p.argmax(1)], pred_prob=p.max(1).round(3))
    sus = df[(df["predicted"] != df["class"]) & (df["own_prob"] < SUSPECT_MAX_PROB)].sort_values("own_prob")
    review = WORK / "review"; shutil.rmtree(review, ignore_errors=True); review.mkdir()
    sus.to_csv(review / "suspects.csv", index=False)
    T, COLS = 170, 8
    for cls, part in sus.groupby("class"):
        rows = -(-len(part) // COLS)
        sheet = Image.new("RGB", (COLS * T, rows * (T + 28) + 24), "white")
        draw = ImageDraw.Draw(sheet)
        draw.text((6, 6), f"labelled {NAMES[cls]}: {len(part)} suspects (id / model's guess)", fill="black")
        for k, r in enumerate(part.itertuples()):
            x0, y0 = (k % COLS) * T, 24 + (k // COLS) * (T + 28)
            sheet.paste(ImageOps.fit(Image.open(WORK / "clean" / f"{r.id}.jpg"), (T - 6, T - 6)), (x0 + 3, y0))
            draw.text((x0 + 3, y0 + T - 4), f"{r.id}  [{r.source[0]}]", fill="black")
            draw.text((x0 + 3, y0 + T + 9), f"-> {NAMES[r.predicted]} {r.pred_prob:.0%}", fill="firebrick")
        sheet.save(review / f"{cls}.jpg", quality=88)
    print(f"{len(sus)} suspect labels -> {review}")
    return df


def package(df):
    from sklearn.model_selection import train_test_split
    train, rest = train_test_split(df, test_size=0.30, stratify=df["class"], random_state=SEED)
    val, test = train_test_split(rest, test_size=0.50, stratify=rest["class"], random_state=SEED)
    df = pd.concat([train.assign(split="train"), val.assign(split="val"), test.assign(split="test")])
    shutil.rmtree(CURATED, ignore_errors=True)
    for r in df.to_dict("records"):
        dest = CURATED / r["split"] / r["class"]
        dest.mkdir(parents=True, exist_ok=True)
        shutil.copy(WORK / "clean" / f"{r['id']}.jpg", dest / f"{r['id']}.jpg")
    df[["id", "class", "split", "source", "source_file"]].sort_values(["split", "class", "id"]).to_csv(CURATED / "metadata.csv", index=False)
    counts = df.pivot_table(index="class", columns="split", values="id", aggfunc="count")[["train", "val", "test"]]
    counts["total"] = counts.sum(axis=1)
    counts.index = [NAMES[c] for c in counts.index]
    (CURATED / "README.md").write_text(README.format(n=len(df), counts=f"```\n{counts.to_string()}\n```"), encoding="utf-8")
    z = DATA / "nigerian_dishes_curated.zip"
    shutil.make_archive(str(z.with_suffix("")), "zip", CURATED)
    print(counts.to_string(), f"\n-> {CURATED}\n-> {z} ({z.stat().st_size / 1e6:.0f} MB)")


README = """# Nigerian Dishes (curated)

{n} images of 9 Nigerian dishes from the Kaggle Nigeria Food AI Dataset, cleaned, de-duplicated, label-reviewed and split 70/15/15.

## Source
- Nigeria Food AI Dataset, Kaggle, https://www.kaggle.com/datasets/elinteerie/nigeria-food-ai-dataset (images collected from Bing and Facebook; no licence stated)
- Checked and not used: Osadebey, Oyefusi & Udeogu (2024), Nigerian Food Dataset, Mendeley Data, https://doi.org/10.17632/2vktdxfxv7.2. 97.5% of its files are byte-identical to files in the Kaggle dataset.

## Processing
1. 9 of the 14 classes kept (the other 5 have under 100 images); "akarabread" renamed Akara.
2. EXIF rotation fixed, converted to RGB, images under 150 px removed, resized to at most 512 px (JPEG q92).
3. Near-duplicates removed (perceptual hash, Hamming distance <= 5); images filed under two different dishes removed.
4. Suspect labels flagged by 5-fold cross-validated logistic regression on EfficientNetV2-B0 ImageNet features, reviewed by hand; wrong, ambiguous and non-food images removed.
5. Stratified split, seed 42. `metadata.csv` maps every image to its class, split, source dataset and original file.

## Counts
{counts}
"""


if __name__ == "__main__":
    df, junk = collect()
    exact = df.duplicated("id")                           # byte-identical copies
    df = pd.concat([dedup(df[~exact].reset_index(drop=True)), df[exact].assign(status="duplicate")])
    kept = df[df["status"] == "unique"].reset_index(drop=True)
    kept = flag_suspects(kept)
    remove_file = DATA / "remove.txt"
    remove = {l.split("#")[0].strip() for l in remove_file.read_text().splitlines()} - {""} if remove_file.exists() else set()
    final = kept[~kept["id"].isin(remove)]
    stats = pd.concat([
        junk.assign(status="unreadable_or_small"), df, kept[kept["id"].isin(remove)].assign(status="removed_in_review"),
    ]).pivot_table(index="class", columns=["source", "status"], values="id", aggfunc="count", fill_value=0)
    stats["final"] = final["class"].value_counts()
    stats = stats.fillna(0).astype(int)
    stats.index = [NAMES[c] for c in stats.index]
    stats.to_csv(WORK / "dataset_stats.csv")
    print(stats.to_string())
    print(f"\nremoved in review: {len(remove & set(kept['id']))} | final: {len(final)} images")
    package(final)
