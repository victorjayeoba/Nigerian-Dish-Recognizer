# Backend plan

FastAPI service that takes a photo and returns the Nigerian dish in it, using the model in `backend/model/model.onnx`.
Rules come from [../kaggle/docs/BUILD.md](../kaggle/docs/BUILD.md): smallest thing that works, but never cut the photo preparation, the upload checks or the test.

---

## 1. What it does

```
browser ──POST /api/predict (photo)──► FastAPI
                                        │  1. check the upload
                                        │  2. prepare the photo (same steps as training)
                                        │  3. model + mirrored model, averaged
                                        │  4. sort the 9 probabilities
                                        ◄── JSON: dish, confidence, top 3
```

Everything happens in memory. Nothing is saved to disk, and there is no database.

---

## 2. Files

| File | Holds | Roughly |
|---|---|---|
| `model.py` | model loading, photo preparation, prediction | 50 lines |
| `export_onnx.py` | one-off: turns the trained Keras model into the ONNX file the server runs | 60 lines |
| `main.py` | the FastAPI app and its 3 endpoints | 60 lines |
| `test_api.py` | the one test | 30 lines |
| `requirements.txt` | 5 pinned dependencies | 5 lines |

---

## 3. `model.py`

Three functions and two module-level values. No classes.

```python
MODEL_DIR   = Path(os.environ.get("MODEL_DIR", "backend/model"))
MAX_SIDE    = 512      # same shrink as data/build_dataset.py
THRESHOLD   = 0.5      # below this the answer is "not sure"

load()                  -> (model, labels)      # called once at startup
prepare(data: bytes)    -> np.ndarray           # (1, H, W, 3), raw 0-255 pixels
predict(model, array)   -> list[(id, name, prob)]   # all 9, highest first
```

**`load()`** reads `model.keras` and `labels.json`. On a missing folder it raises a clear error naming the path, so the fix is obvious.

**`prepare(data)`** — exactly the steps `data/build_dataset.py` used on the training photos:
1. `Image.open` on the bytes
2. `ImageOps.exif_transpose` — a phone photo that is stored sideways is straightened
3. `.convert("RGB")` — drops transparency, handles greyscale and PNG
4. `.thumbnail((512, 512))` — big phone photos come down to the size the model was trained on
5. `np.asarray(..., float32)[None]` — no resizing to 260 px and no normalizing here; the model does both inside itself

**`predict(model, array)`** runs the model twice, on the photo and on `array[:, :, ::-1]` (its mirror), and averages the two. This is the test-time augmentation the notebook used for its reported 92.1%. Two runs, about double the time, still well under a second.

---

## 4. `main.py`

```python
app = FastAPI(title="Nigerian Dish Recognizer")
MODEL, LABELS = model.load()        # at import: one load for the whole run
```

### GET `/api/health`
```json
{"status": "ok", "model": "EfficientNetV2B2", "classes": 9}
```
The model name comes from `model_info.json`. The frontend calls this on load to check the server is up.

### GET `/api/classes`
```json
{"classes": [{"id": "akara", "name": "Akara"}, ...]}
```
The page lists these so people know which dishes it knows.

### POST `/api/predict`
Takes `file`, one image, as multipart form data.

**Checks, in this order:**

| Check | Failure |
|---|---|
| content type starts with `image/` and is jpeg / png / webp | 400 `"Only JPEG, PNG or WebP images are supported."` |
| size ≤ 5 MB | 400 `"Image is too large (max 5 MB)."` |
| Pillow can open it | 400 `"That file is not a readable image."` |

**Success, 200:**
```json
{
  "dish": "Jollof rice",
  "id": "jollof_rice",
  "confidence": 0.95,
  "certain": true,
  "top3": [
    {"id": "jollof_rice", "name": "Jollof rice", "confidence": 0.95},
    {"id": "egusi_soup",  "name": "Egusi soup",  "confidence": 0.03},
    {"id": "okra_soup",   "name": "Okra soup",   "confidence": 0.01}
  ],
  "ms": 180
}
```

- `confidence` is the top probability, rounded to 3 decimals.
- `certain` is `false` when that is under **0.5**. The page then says "Not sure, try a clearer photo" and still shows the 3 guesses. Since top-3 accuracy on the test set is 100%, the right dish is almost always in that list.
- `ms` is how long the prediction took, which is also a number the thesis can quote.

Unexpected errors return **500** with `{"detail": "Could not process that image."}`, and the real error goes to the server log, not to the browser.

---

## 5. `test_api.py`

One file, runs in seconds, uses FastAPI's `TestClient`. Four checks:

1. `/api/health` returns 200 and 9 classes.
2. A text file sent as a photo returns 400.
3. A real jollof photo from `data/curated/test/jollof_rice/` returns 200, `dish == "Jollof rice"` and `confidence > 0.5`.
4. `top3` has 3 entries and their probabilities are in descending order.

Run: `python -m pytest backend/test_api.py -q`

---

## 6. Checking the API against the notebook

After the test passes, run photos from the curated dataset through the API and compare the accuracy to the notebook's 92.1%. A big gap would mean the photo preparation doesn't match, which is the mistake this step exists to catch. This is a one-off script, not part of the app.

---

## 7. Dependencies (`requirements.txt`)

```
fastapi==0.115.*
uvicorn[standard]==0.32.*
onnxruntime==1.30.0       # runs model.onnx; TensorFlow is not needed to serve
pillow==12.*
python-multipart==0.0.*   # required by FastAPI for file uploads
```

`pytest` is only needed for the test, so it isn't in this list.

---

## 8. Running it

```bash
cd D:\work\project
.venv\Scripts\python -m uvicorn backend.main:app --reload --port 8000
```

- Docs to click through while testing: <http://localhost:8000/docs>
- The frontend talks to it through Vite's `/api` proxy, so **no CORS settings are needed**.
- First start takes a few seconds: TensorFlow loads the 105 MB model.

---

## 9. Deliberately not doing

| Left out | Why | When to add |
|---|---|---|
| Login / users | The demo has no accounts | never for this project |
| Database, saving uploads | Nothing needs to be remembered | if Ruth wants a "photos people uploaded" chapter |
| Docker | Runs from a folder on the laptop | if it gets hosted online |
| Rate limiting, API keys | Runs on localhost during the defense | if it goes public |
| Converting the model to a faster format | 13 ms per photo on GPU, well under a second on CPU | if it feels slow on the laptop |
