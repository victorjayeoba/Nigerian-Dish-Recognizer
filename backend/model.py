"""Loads the trained model and turns an uploaded photo into dish probabilities.

The model runs on ONNX Runtime, not TensorFlow: same network, same answers, a fraction of
the memory (see backend/export_onnx.py, which produces model.onnx from model.keras).

The photo is prepared exactly like the training images in kaggle/dataset/build_dataset.py:
EXIF rotation fixed -> RGB -> shrunk to at most 512 px. Resizing to 260 px and normalising
the pixels happen inside the model itself.
"""
import json
import os
from io import BytesIO
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

MODEL_DIR = Path(os.environ.get("MODEL_DIR", Path(__file__).parent / "model"))
MAX_SIDE = 512          # same shrink as the training images
THRESHOLD = 0.5         # below this the answer is reported as "not sure"


def load():
    """Read the model and the dish names. Called once, at startup."""
    onnx = MODEL_DIR / "model.onnx"
    if not onnx.exists():
        raise FileNotFoundError(f"No model.onnx in {MODEL_DIR}. Run: python -m backend.export_onnx")
    import onnxruntime
    session = onnxruntime.InferenceSession(str(onnx), providers=["CPUExecutionProvider"])
    labels = json.loads((MODEL_DIR / "labels.json").read_text())
    dishes = json.loads((Path(__file__).parent / "dishes.json").read_text(encoding="utf-8"))
    for label in labels:                                    # ingredients, preparation, what is good about it
        label.update(dishes.get(label["id"], {}))
    info = json.loads((MODEL_DIR / "model_info.json").read_text()) if (MODEL_DIR / "model_info.json").exists() else {}
    return session, labels, info


def prepare(data: bytes) -> np.ndarray:
    """Bytes of an uploaded photo -> one batch of raw RGB pixels (0-255)."""
    img = ImageOps.exif_transpose(Image.open(BytesIO(data))).convert("RGB")
    img.thumbnail((MAX_SIDE, MAX_SIDE))
    return np.asarray(img, dtype=np.float32)[None]


def predict(session, labels, array: np.ndarray):
    """All dishes with their probabilities, highest first. Averages the photo with its mirror image."""
    name = session.get_inputs()[0].name
    both = np.concatenate([array, array[:, :, ::-1]])           # the photo and its mirror, in one run
    probs = session.run(None, {name: both})[0].mean(axis=0)
    ranked = sorted(zip(labels, probs), key=lambda pair: pair[1], reverse=True)
    return [{"id": label["id"], "name": label["name"], "confidence": round(float(p), 3)} for label, p in ranked]
