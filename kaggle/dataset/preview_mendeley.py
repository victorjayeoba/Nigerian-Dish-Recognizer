"""Contact sheet per class + duplicate / junk counts for the downloaded Mendeley dataset."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageOps
from scipy.fft import dctn

ROOT = Path(__file__).parent.parent.parent / "data" / "mendeley"
OUT = Path(__file__).parent.parent.parent / "data" / "mendeley_preview"; OUT.mkdir(exist_ok=True)
T, COLS, MAX = 150, 10, 60          # thumbnail px, columns, images per sheet

def phash(img):
    g = np.asarray(img.convert("L").resize((32, 32), Image.LANCZOS), dtype=np.float32)
    d = dctn(g, norm="ortho")[:8, :8]
    return (d > np.median(d)).ravel()

print(f"{'class':18} {'images':>6} {'unreadable':>10} {'<150px':>6} {'duplicates':>10}")
for cls in sorted(p.name for p in (ROOT / "train").iterdir()):
    files = sorted((ROOT / "train" / cls).iterdir()) + sorted((ROOT / "test" / cls).iterdir())
    imgs, bad, small = [], 0, 0
    for f in files:
        try:
            im = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
        except Exception:
            bad += 1; continue
        small += min(im.size) < 150
        imgs.append((f, im))
    bits = np.stack([phash(im) for _, im in imgs])
    dup = np.zeros(len(imgs), bool)
    for i in range(len(imgs)):
        if not dup[i]:
            dup[i + 1:] |= (bits[i + 1:] != bits[i]).sum(1) <= 5
    print(f"{cls:18} {len(files):6} {bad:10} {small:6} {int(dup.sum()):10}")

    shown = [im for (_, im), d in zip(imgs, dup) if not d][:MAX]
    rows = -(-len(shown) // COLS)
    sheet = Image.new("RGB", (COLS * T, rows * T + 30), "white")
    ImageDraw.Draw(sheet).text((6, 8), f"{cls}: first {len(shown)} of {len(imgs) - int(dup.sum())} unique images", fill="black")
    for k, im in enumerate(shown):
        sheet.paste(ImageOps.fit(im, (T - 4, T - 4)), ((k % COLS) * T + 2, (k // COLS) * T + 32))
    sheet.save(OUT / f"{cls.replace(' ', '_')}.jpg", quality=85)
