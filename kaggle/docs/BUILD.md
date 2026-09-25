# Build plan: backend + frontend

One page. Rules, layout, then steps. Nothing here that the demo does not need.

---

## 1. Rules

**Keep it small**
1. **No feature the demo doesn't need.** No login, no database, no Docker, no cloud deploy, no admin page.
2. **Fewest files that work.** A new file only when it holds a different job.
3. **No new dependency** unless it saves real code. The whole list is in §3.
4. **Functions short and named plainly** (`load_model`, `prepare_image`, `predict`). No classes unless something must hold state.
5. **Settings are constants at the top of the file**, not a config system. Only the model path reads an environment variable.

**Don't skip these**
6. **Prepare photos exactly like training:** fix EXIF rotation → RGB → shrink to at most 512 px → average the prediction with the mirrored photo. Any difference here quietly lowers accuracy.
7. **Check every upload:** JPEG/PNG/WebP only, 5 MB limit, and it must open as an image. Errors come back as JSON with a plain message, never a crash page.
8. **The model loads once, at startup**, never per request.
9. **Pin the TensorFlow version.** The model was saved with TF 2.20 on Kaggle and loads on 2.21, which is what this project's `.venv` has.
10. **One test file** (`backend/test_api.py`) that runs in seconds: health check, a bad upload, and a real photo from `data/curated/test/`.

**Frontend**
11. **Plain React with Vite.** No Tailwind, no component library, no state library, no router. One page, one CSS file.
12. **Vite proxies `/api` to the backend**, so there's no CORS setup.
13. It must work **on a phone screen** and be able to **open the phone camera**.
14. Always show the **top 3 guesses**, not only the best one. Top-3 accuracy is 100%, so this saves the app when two soups look alike.

---

## 2. Folder layout

```
project/
├── backend/
│   ├── main.py            FastAPI app: the 3 endpoints
│   ├── model.py           loads the model, prepares photos, predicts
│   ├── test_api.py        the one test file
│   └── requirements.txt
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js     dev server + /api proxy
│   └── src/
│       ├── main.jsx       mounts React
│       ├── App.jsx        the whole page: pick photo → send → show result
│       └── styles.css
├── results/model/         the trained model (already here)
├── data/                  dataset builder + curated dataset (already here)
├── training/              Kaggle notebooks (already here)
└── README.md              how to start it (written last, for Ruth)
```

---

## 3. Backend

**Stack:** FastAPI + Uvicorn + TensorFlow + Pillow. `python-multipart` for file uploads. Nothing else.

**Endpoints**

| Method | Path | Takes | Returns |
|---|---|---|---|
| GET | `/api/health` | – | `{"status": "ok", "model": "EfficientNetV2B2", "classes": 9}` |
| GET | `/api/classes` | – | the 9 dishes, id and name |
| POST | `/api/predict` | one image file | the result below |

**Predict response**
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
`certain` is false when the top confidence is under **0.5**. The page then says "Not sure, try a clearer photo" and still shows the 3 guesses.

**Errors:** `400` with `{"detail": "..."}` for a wrong file type, a file over 5 MB, or a file that isn't an image.

**`model.py`, in order:**
1. `load()` — reads `results/model/model.keras` and `labels.json` once, at startup. The folder can be overridden with the `MODEL_DIR` environment variable.
2. `prepare(bytes)` — opens with Pillow, fixes EXIF rotation, converts to RGB, shrinks to at most 512 px, returns an array of raw 0–255 pixels. **Same steps as `data/build_dataset.py`.**
3. `predict(array)` — runs the model on the photo and its mirror image, averages the two, returns the sorted dish probabilities.

The model itself resizes to 260 px and normalizes internally, so the backend never does those.

---

## 4. Frontend

One page, three states: **empty → photo chosen → result**.

```
┌─────────────────────────────────┐
│   Nigerian Dish Recognizer      │
│                                 │
│   ┌───────────────────────┐     │
│   │  [photo preview]      │     │
│   └───────────────────────┘     │
│   [ Choose photo ] [ Camera ]   │
│                                 │
│   Jollof rice           95%     │
│   ███████████████████░          │
│                                 │
│   Also considered:              │
│     Egusi soup            3%    │
│     Okra soup             1%    │
│                                 │
│   [ Try another photo ]         │
└─────────────────────────────────┘
```

- **Choose photo:** `<input type="file" accept="image/*">`
- **Camera:** the same input with `capture="environment"`, which opens the camera on a phone
- Shows the photo while it waits, with a "Recognizing…" message
- Lists the 9 dishes it knows at the bottom, so people know what to expect

---

## 5. Steps

| # | Step | Done when |
|---|---|---|
| 1 | `backend/model.py` + `main.py` | server starts and `/api/health` answers |
| 2 | `backend/test_api.py` | test passes on a real photo from `data/curated/test/` |
| 3 | Check accuracy through the API | the API's answers match the notebook's on a sample of test photos |
| 4 | `frontend/` | page opens, upload works, result shows |
| 5 | Run both together | jollof photo → "Jollof rice" in the browser |
| 6 | `README.md` | Ruth can start it herself with two commands |

**How it runs during the defense:** two terminals on the laptop, `uvicorn` on port 8000 and `vite` on 5173. No internet needed.
