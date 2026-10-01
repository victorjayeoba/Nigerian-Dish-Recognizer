# Nigerian Meals Image Recognition System

Take or upload a photo of a Nigerian dish; the system names it and shows how confident it is.

**Model:** EfficientNetV2-B2, trained with transfer learning · **92.1% accuracy** on 352 test photos it never saw · the right dish is in its **top 3 guesses 100%** of the time.

**Dishes it knows (9):** Akara · Edikang Ikong · Egusi soup · Ewedu soup · Jollof rice · Moi moi · Ogbono soup · Okra soup · Puff puff

---

## The three folders

| Folder | What it holds |
|---|---|
| **`backend/`** | The API, and the model it serves (`backend/model/model.onnx`). How it works: `backend/PLAN.md`. |
| **`frontend/`** | The website. One page, built with React. |
| **`kaggle/`** | Everything behind the model: the training notebooks, the dataset, the results for the thesis, and the project documents. |

The original trained model (`kaggle/results/model/model.keras`, 101 MB) and the dataset (`kaggle/dataset/nigerian_dishes_curated.zip`, 134 MB) are stored with **Git LFS**. After cloning, run `git lfs install && git lfs pull` to download them. The server itself does not need either: it runs the 35 MB `backend/model/model.onnx`, which is a normal file in the repository.

---

## Running it

Two terminals, both opened in this folder.

**Terminal 1, the backend:**
```
.venv\Scripts\python -m uvicorn backend.main:app --port 8000
```
Wait for `Application startup complete`. The first start takes a few seconds while the model loads.

**Terminal 2, the website:**
```
cd frontend
npm run dev
```

Then open **http://localhost:5173** in the browser.

**No food to photograph?** Six sample dishes sit at the bottom of the page. Click one and it is recognized like any other photo, which helps when demonstrating indoors.

**To use it on a phone:** connect the phone to the same wifi and open the `Network:` address the second terminal prints, for example `http://172.20.10.4:5173`. The **Take a photo** button opens the phone camera.

No internet connection is needed once both are running.

**First-time setup** (only if the folders `.venv` or `frontend/node_modules` are missing):
```
git lfs install && git lfs pull
python -m venv .venv
.venv\Scripts\python -m pip install -r backend/requirements.txt
cd frontend
npm install
```

---

## Inside `kaggle/`

| Folder | What it holds |
|---|---|
| `notebooks/` | `nigerian_food_training_v2.ipynb`, the notebook that trained the final model on Kaggle. `nigerian_food_training.ipynb` is the earlier version, kept for comparison. |
| `dataset/` | `nigerian_dishes_curated.zip`, the 2,344 photos used for training, plus the scripts that built it, the list of photos removed in review (`remove.txt`), and `metadata.csv`. |
| `results/` | Every chart and table for the thesis. |
| `docs/` | `deck/` (the defense slides as PowerPoint and PDF), `deck-walkthrough.md` (what to say on each slide), `presentation-content.md` (the written source for the slides), `PRD.md` (what the project is and why), `BUILD.md` (build rules), and the original proposal slides. |

### Thesis material (`kaggle/results/`)

| File | Use it for |
|---|---|
| `model_comparison.csv` | Comparison of the 3 models (MobileNetV2, EfficientNetV2-B0, B2) |
| `EfficientNetV2B2/confusion_matrix.png` | Which dishes get mixed up |
| `EfficientNetV2B2/classification_report.csv` | Precision, recall and F1 for each dish |
| `EfficientNetV2B2/training_curves.png` | Accuracy and loss during training |
| `EfficientNetV2B2/wrong_predictions.png` | Examples of mistakes |
| `gradcam.png` | Heatmaps showing which part of a photo the model used |
| `dataset_README.md` | Dataset source, processing steps and photo counts |

---

## How it works

1. **Dataset:** 2,344 photos of 9 dishes from the Kaggle Nigeria Food AI Dataset, after removing duplicates and 82 wrongly labelled photos. Split 70% training, 15% validation, 15% test.
2. **Model:** EfficientNetV2-B2, pre-trained on ImageNet, then fine-tuned on these photos (transfer learning). Trained on Kaggle's free GPU in about 21 minutes.
3. **Prediction:** the photo is straightened, converted to RGB and shrunk, then the model reads it twice, normally and mirrored, and the two answers are averaged. It returns the 9 dishes sorted by probability.
4. **Serving:** the trained model is converted to ONNX (`python -m backend.export_onnx`). It gives the same answers as the TensorFlow version, verified on all 352 test photos (324 correct either way), while using 149 MB of memory instead of 600 MB and answering in about 60 ms instead of a second.

**To retrain:** upload `kaggle/dataset/nigerian_dishes_curated.zip` to Kaggle as a dataset, import `kaggle/notebooks/nigerian_food_training_v2.ipynb`, turn on the GPU, and Run All. Put the new `model.keras` and `labels.json` into `backend/model/`.

---

## Hosting

The website goes on **Vercel** and the API on **Render**, both on free plans.

**API (Render).** In Render: **New → Blueprint**, choose this repository. It reads `render.yaml` and sets everything up. Free instances sleep after 15 minutes of inactivity and take about a minute to wake, so **open the API once before a demo** to wake it.

**Website (Vercel).** In Vercel: **New Project**, choose this repository, and set:
- Root directory: `frontend`
- Environment variable: `VITE_API_URL` = the Render address, for example `https://nigerian-dish-api.onrender.com`, with no trailing slash

**After both are live**, set `ALLOWED_ORIGINS` in Render to the Vercel address so only that site can call the API.

**For the defense, still run it locally.** Venue wifi fails, and the hosted API sleeps.

---

## Checks

```
.venv\Scripts\python -m pytest backend/test_api.py -q
```
Health check, a rejected non-image, and the sample photos recognized above 50% confidence.

---

## Known limits

- **Similar soups get mixed up.** Ogbono, okra and egusi look alike in photos; about 1 in 10 is wrong. The right answer is almost always still in the top 3.
- **Akara vs puff puff:** both are fried dough balls. Akara is the weakest dish, at 73%.
- **Edikang ikong has only 90 photos**, fewer than the 150 the other dishes have.
- **One dish per photo.** A plate with several dishes returns only the main one.
- **Speed:** about 1 second per photo on a laptop CPU, and about 13 ms on a GPU.
