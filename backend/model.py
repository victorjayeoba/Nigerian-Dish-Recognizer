"""Loads the trained model and turns an uploaded photo into dish probabilities.

The photo is prepared exactly like the training images in data/build_dataset.py:
EXIF rotation fixed -> RGB -> shrunk to at most 512 px. The model resizes to 260 px
and normalises the pixels inside itself, so nothing else is done here.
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
    if not (MODEL_DIR / "model.keras").exists():
        raise FileNotFoundError(f"No model.keras in {MODEL_DIR}. Set MODEL_DIR to the folder holding it.")
    import keras                                        # imported here: TensorFlow takes seconds to load
    model = keras.models.load_model(MODEL_DIR / "model.keras")
    labels = json.loads((MODEL_DIR / "labels.json").read_text())
    info = json.loads((MODEL_DIR / "model_info.json").read_text()) if (MODEL_DIR / "model_info.json").exists() else {}
    # The model accepts any photo size, but a size it has not seen makes TensorFlow rebuild its graph,
    # which costs seconds. Resizing here with the model's own layer keeps every request the same shape
    # (and gives exactly the same pixels the model would have produced itself).
    resize = next(l for l in model.layers if isinstance(l, keras.layers.Resizing))
    return model, labels, info, resize


def prepare(data: bytes) -> np.ndarray:
    """Bytes of an uploaded photo -> one batch of raw RGB pixels (0-255)."""
    img = ImageOps.exif_transpose(Image.open(BytesIO(data))).convert("RGB")
    img.thumbnail((MAX_SIDE, MAX_SIDE))
    return np.asarray(img, dtype=np.float32)[None]


def predict(model, labels, resize, array: np.ndarray):
    """All dishes with their probabilities, highest first. Averages the photo with its mirror image."""
    array = np.asarray(resize(array))
    probs = (model.predict(array, verbose=0) + model.predict(array[:, :, ::-1], verbose=0))[0] / 2
    ranked = sorted(zip(labels, probs), key=lambda pair: pair[1], reverse=True)
    return [{"id": label["id"], "name": label["name"], "confidence": round(float(p), 3)} for label, p in ranked]
