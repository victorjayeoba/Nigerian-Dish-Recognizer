"""Convert kaggle/results/model/model.keras to ONNX so the server does not need TensorFlow.

    .venv\\Scripts\\python -m backend.export_onnx

Why: TensorFlow needs ~600 MB of RAM just to hold the model, which does not fit a small
host. ONNX Runtime loads the same network in a fraction of that.

The exported graph takes an RGB image (0-255) of any size and resizes it internally,
exactly as the Keras model does, so the server needs no TensorFlow at all. Training-only
layers (the random flips, rotations and so on) do nothing at inference.
"""
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np

KERAS_DIR = Path(__file__).parent.parent / "kaggle" / "results" / "model"   # training output
MODEL_DIR = Path(__file__).parent / "model"                                   # what the server ships
SIZE = 260


def main():
    import keras
    import tensorflow as tf

    model = keras.models.load_model(KERAS_DIR / "model.keras")
    saved = Path(tempfile.mkdtemp()) / "saved_model"

    archive = keras.export.ExportArchive()
    archive.track(model)
    archive.add_endpoint(
        "serve",
        lambda x: model(x, training=False),
        input_signature=[tf.TensorSpec((None, None, None, 3), tf.float32)],
    )
    archive.write_out(saved)

    out = MODEL_DIR / "model.onnx"
    subprocess.run(
        [sys.executable, "-m", "tf2onnx.convert", "--saved-model", str(saved),
         "--output", str(out), "--opset", "17"],
        check=True,
    )
    shutil.rmtree(saved.parent, ignore_errors=True)

    # the two must agree: the thesis reports the Keras model's accuracy
    import onnxruntime
    session = onnxruntime.InferenceSession(str(out), providers=["CPUExecutionProvider"])
    name = session.get_inputs()[0].name
    rng = np.random.default_rng(0)
    worst = 0.0
    for side in (SIZE, 512, 400, 331, 260):          # the sizes real uploads arrive at
        x = rng.uniform(0, 255, (1, side, side, 3)).astype(np.float32)
        keras_out = np.asarray(model(x, training=False))
        onnx_out = session.run(None, {name: x})[0]
        worst = max(worst, float(np.abs(keras_out - onnx_out).max()))
    print(f"\n{out.name}: {out.stat().st_size / 1e6:.0f} MB")
    print(f"largest difference from the Keras model: {worst:.2e}")
    if worst > 1e-4:
        raise SystemExit("ONNX output does not match the Keras model; do not ship it.")
    print("match confirmed")


if __name__ == "__main__":
    main()
