# PRD: Nigerian Meals Image Recognition System (Web)

**Owner:** Ruth (final-year project) · **Build:** ML model + backend + web frontend
**Status:** Draft v1 · **Change from proposal slides:** web app instead of Flutter mobile app

---

## 1. Summary

Someone uploads (or takes) a photo of a Nigerian dish in a web browser. The system shows the dish name, a confidence score, and its top 3 guesses. A TensorFlow model does the recognition. It's trained on a cleaned, labelled dataset of Nigerian dishes and served through a Python API.

**Problem:** food-recognition models are trained almost entirely on Western food. African dishes make up about 1% of Food-101 and about 4% of ISIA Food-500, so general models fail on Nigerian food.

---

## 2. Goals and non-goals

**Goals**
1. Recognize a fixed list of Nigerian dishes from a single photo, with high, measured accuracy (targets in §7).
2. Web app that works on laptop and phone browsers, including a phone's camera.
3. Evaluation fit for a thesis: per-class metrics, confusion matrix, model comparison, and tests on real photos.
4. A clean, reproducible pipeline that can be retrained from the notebook.

**Non-goals (v1)**
- Native mobile app
- User accounts or logins
- Estimating calories, nutrients or portion size
- Detecting several dishes in one photo (v1 assumes one main dish per photo)

---

## 3. Changes to the proposal slides

The supervisor has approved switching to web. The slides still describe a mobile app, so these parts need updating before the defense:

| Slide | Current | Change to |
|---|---|---|
| Aim | "recognize Nigerian dishes in real-time" | "recognize Nigerian dishes from images via a web application" (drop "real-time" unless live webcam is added) |
| Objective ii | "develop a mobile application" | "develop a web application" |
| Methodology ii | "mobile app … using Flutterwave" | "web app using React; API using FastAPI" (**Flutterwave** is a payments company and was a mistake anyway) |
| Methodology iv | accuracy, precision, confusion matrix | add **recall, F1-score, top-3 accuracy** |
| Requirements | Android device, Dart, Flutter | any device with a modern browser; Python, JavaScript |
| Figure 2 | "Dataset matching" step after classification | remove it. A classifier outputs class probabilities directly; nothing is compared against stored images. Replace with "Softmax → top-3 + confidence". |
| Class / use-case diagrams | `Mobile App`, "take picture" | `Web App` + `Prediction API`, "upload / capture picture" |
| Scope (supervisor: "what's the focus, target, specific?") | vague | list the exact dishes (§4) and the target users |

---

## 4. Dish list (v1 classes)

**Dataset: Kaggle only.** The Mendeley dataset was checked and left out: 97.5% of its files are byte-identical copies of Kaggle files.

Final curated dataset (`data/build_dataset.py` → `data/nigerian_dishes_curated.zip`), after cleaning, duplicate removal and manual label review:

| # | Dish | Kaggle folder | Raw | Duplicates | Removed in review | **Final** |
|---|---|---|---|---|---|---|
| 1 | Ogbono soup | `ogbono` | 621 | 153 | 20 | **445** |
| 2 | Egusi soup | `egusi` | 550 | 97 | 11 | **442** |
| 3 | Okra soup | `okra` | 549 | 146 | 9 | **393** |
| 4 | Jollof rice | `jellof` | 455 | 114 | 2 | **339** |
| 5 | Moi moi | `moimoi` | 228 | 37 | 11 | **180** |
| 6 | Puff puff | `pufpuf` | 197 | 34 | 2 | **161** |
| 7 | Akara (was "akara and bread") | `akarabread` | 190 | 27 | 16 | **147** |
| 8 | Ewedu soup | `ewedu` | 247 | 90 | 9 | **147** |
| 9 | Edikang Ikong | `edikakong` | 107 | 14 | 2 | **90** (below 150: a known limitation) |
| | **Total** | | | | **82** | **2,344** |

The "Duplicates" column also counts images filed under two dishes, and a few unreadable or tiny images.

**Dropped before cleaning**, each starting with fewer than 100 images: garri and groundnut (97), Ofe Owerri (58), nkwobi (52), banga soup (49) and bitterleaf soup (49). Edikang Ikong started with 107, above the line, and fell to 90 after cleaning.

**Label review:** 239 images were flagged because a cross-validated logistic regression on EfficientNetV2-B0 features disagreed strongly with their label. After checking each by hand, 82 were removed: wrong dish, ingredients or cooking steps, people or scenes, collages, packaging, or text-dominated images. The reasons are in `data/remove.txt`. On the same features, linear-probe accuracy rose from 81.3% to 84.0%.

**Optional v1.1 additions** (only if at least 200 clean images each can be collected): fried rice, suya, pounded yam/amala with soup, rice and stew.
Fried rice and rice and stew matter most, because they're what jollof gets confused with in real life.

**Labelling rule:** a soup served with a swallow (eba, amala, pounded yam) is labelled by the **soup**.

**Pairs expected to be confused:** egusi/ogbono/okra (similar texture), ewedu/okra, akara/puff puff, and jollof/fried rice if fried rice is added. These should be shown in the confusion matrix, since the defense panel will ask about them.

---

## 5. Data

### 5.1 Sources

Checked on 21 Sep 2026:

| Source | Role | Size | License | Notes |
|---|---|---|---|---|
| **[Nigeria Food AI Dataset (Kaggle)](https://www.kaggle.com/datasets/elinteerie/nigeria-food-ai-dataset)** | Primary | 14 classes, 3,449 images, 884 MB (a zip inside a zip) | not listed, so cite it | Needs a free Kaggle account. Badly unbalanced: 49 to 621 images per class. The author's [own notebook](https://github.com/elinteerie/Nigeria-Food-AI) reached about 81–83% validation accuracy, a baseline to beat. |
| [Nigerian Food Dataset (Mendeley Data)](https://data.mendeley.com/datasets/2vktdxfxv7/2) | **Checked, not used** | 10 classes, 1,546 images, 364 MB | CC BY 4.0 | Osadebey, Oyefusi and Udeogu (2024), DOI [10.17632/2vktdxfxv7.2](https://doi.org/10.17632/2vktdxfxv7.2). **97.5% of its files are byte-identical to Kaggle files**, so it adds only 14 new images. |
| [African Foods dataset (Mendeley)](https://data.mendeley.com/datasets/rrzhwbg3kw/2) | Extra jollof | 347 jollof images | check | Mostly Ghanaian and Cameroonian food. Ghanaian jollof looks different, so review each image by eye. |
| [Roboflow "Nigeria food"](https://universe.roboflow.com/nigeria-food/nigeria-food) | Optional (adds amala, afang, abacha…) | 4,735 images | check | Built for spotting items in a photo (boxes), and labels ingredients too (onion, beef). To use it, crop out the dish boxes. Only worth it to add new dishes. |
| [FoodNET](https://github.com/regchukwuka/FoodNET) | Optional | 20 classes, >3,000 images | paid, on request | Includes rice and stew, suya and draw soup. |
| **Own photos** | **Real-world test set, never trained on** | 20–30 per class | own | Phone photos taken by Ruth and friends |

**Not usable:** Hugging Face has no Nigerian-dish dataset. Zenodo's [NIFID](https://zenodo.org/records/21312942) covers raw ingredients, not cooked dishes. The Kaggle "Nigerian Foods" upload is an 18 KB table, not images.

Own photos are the strongest evidence in the defense. They show the model works on new, real photos, not just on images like the ones it was trained on.

### 5.2 Cleaning (must do before training)
1. **Rename the class folders** to clean names (`jellof`→`jollof_rice`, `pufpuf`→`puff_puff`, `edikakong`→`edikang_ikong`, `akarabread`→`akara`). Delete the dropped classes. Count images per class before and after removing duplicates; this table goes in the thesis.
2. **Remove duplicates** with perceptual hashing (e.g. `imagehash`, pHash, Hamming distance ≤ 5). Scraped datasets contain many near-copies. If the same image ends up in both training and test sets, accuracy looks higher than it really is. **Remove duplicates before splitting.**
3. Remove junk: non-food images, collages, images covered in text or watermarks, very small images (under 150 px), and wrong labels (check each class by eye).
4. Balance classes to at most about a 3:1 ratio. Use class weights if imbalance remains.

### 5.3 Split
- Stratified 70 / 15 / 15 train / validation / test split with a fixed random seed. Save the split lists to CSV so results can be reproduced.
- Own photos form a **4th set** (real-world test), used only for final evaluation.

### 5.4 Augmentation (training only)
Random horizontal flip, rotation up to ±15°, zoom and crop up to 20%, brightness and contrast up to ±20%. The slides already mention "resize, flip", which matches.

---

## 6. Model

### 6.1 Approach
Transfer learning in **TensorFlow / Keras** (as stated in the slides). Start from networks pre-trained on ImageNet, then fine-tune on the Nigerian dataset.

| Model | Input | Role |
|---|---|---|
| MobileNetV2 | 224 | Baseline; matches the related-work slide (Nandy et al.) |
| **EfficientNetV2-B0 / B2** | 224 / 260 | **Main candidate**; best accuracy for its size |
| ConvNeXt-Tiny | 224 | Optional third comparison if the GPU budget allows |

The comparison table (accuracy, F1, parameter count, time per prediction) goes straight into the thesis chapter on results.

### 6.2 Training recipe
- **Stage 1:** freeze the pre-trained layers and train only the new head (GlobalAvgPool → Dropout 0.3 → Dense softmax). Adam, learning rate 1e-3, about 10 epochs.
- **Stage 2:** unfreeze the top 30–50% of the pre-trained layers. Adam, learning rate 1e-5, 10–20 epochs. Leave BatchNorm layers frozen.
- Label smoothing 0.1; early stopping on validation loss (patience 5); keep the best checkpoint.
- **Where it runs: a Kaggle Notebook** with the dataset attached (no download) and a free GPU (T4 x2 or P100, about 30 h a week; the account needs phone verification). Save `model.keras`, `labels.json` and all evaluation outputs to `/kaggle/working`, then download them from the notebook's Output panel.
- **Put resizing and normalization inside the model**, so training and the API prepare images the same way. A mismatch there is the most common reason a served model does worse than in training. (Keras EfficientNetV2 does its own normalization and expects raw 0–255 pixels.)

### 6.3 Output
- The model file is saved as `.keras`, with the class names in `labels.json`.
- **Confidence threshold:** if the top probability is below 0.5, the app shows "Not sure. Try a clearer photo" alongside the top 3 guesses. This also covers photos that aren't food. Stretch goal: add an `other` class trained on a sample of Food-101.

---

## 7. Evaluation (objective iv)

Report on both the **held-out test set** and the **real-world set**:

| Metric | Target (test set) |
|---|---|
| Top-1 accuracy | ≥ 90% |
| Top-3 accuracy | ≥ 97% |
| Average F1 across classes | ≥ 0.88 |
| Lowest single-class recall | ≥ 0.75 |

Also produce:
- a per-class precision / recall / F1 table
- a confusion matrix (image)
- training curves (loss and accuracy per epoch)
- **Grad-CAM heatmaps** for 2–3 images per class, showing which part of the photo the model used. Strong defense material.
- 5–10 wrong predictions with an explanation of each

Real-world accuracy will be lower than test-set accuracy. Report it honestly and explain why.

Benchmark from related work: Ataguba et al. (2024), Inception-v3, 94.5% test accuracy on African dishes.

---

## 8. System

```mermaid
flowchart LR
  U[Browser: upload / camera] -->|POST /predict image| API[FastAPI backend]
  API --> V[Validate + fix EXIF rotation]
  V --> M[TF model: preprocess → CNN → softmax]
  M --> R[Top-3 + confidence]
  R -->|JSON| U
```

### 8.1 Backend: Python, FastAPI
- The model loads once at startup, not on every request.
- `POST /predict`: takes an image (multipart) and returns `{ "dish": "Jollof rice", "confidence": 0.93, "top3": [{ "dish": "...", "confidence": 0.0 }, ...], "certain": true }`
- `GET /classes`: returns the dish list
- `GET /health`
- **Input checks:** JPEG/PNG/WebP only, maximum 5 MB, the image must open with Pillow, and **EXIF rotation is corrected** (phone photos often arrive sideways, which hurts accuracy).
- **Prepare images exactly like the training notebook:** `ImageOps.exif_transpose` → `convert("RGB")` → `thumbnail((512, 512))`, then pass the raw 0–255 pixels to the model. The model resizes and normalizes inside itself. Pin the TensorFlow/Keras versions listed in `model_info.json`.

### 8.2 Frontend: React (Vite)
- Upload area plus a **camera button**: `<input type="file" accept="image/*" capture="environment">` opens the phone camera straight from the browser.
- Image preview, loading state, and a result card: dish name, confidence bar, top 3 guesses, and a short description of the dish.
- A clear message when the model isn't sure or the upload fails.
- Works on phone screens.

### 8.3 Deployment
- **Defense demo: run locally on a laptop.** This avoids depending on the venue's internet. Keep a screen recording as backup.
- Optional hosted version: backend on Hugging Face Spaces or Render, frontend on Vercel.

---

## 9. Repo layout

```
data/            split CSVs, dataset stats (no raw images in git)
training/        Kaggle notebook (.ipynb): clean → split → train → evaluate → export
  outputs/       metrics.json, confusion_matrix.png, curves.png, gradcam/
model/           model.keras, labels.json
backend/         FastAPI app, requirements.txt
frontend/        React app
README.md        how to set up, train and run
```

---

## 10. Milestones

| # | Milestone | Deliverable | Done when |
|---|---|---|---|
| M1 | Data ready | cleaned dataset, split CSVs, stats table | duplicates removed; every class has ≥ 150 images |
| M2 | Baseline model | MobileNetV2 results | test accuracy reported |
| M3 | **Demo (mock defense)** | API + web UI running the baseline model | upload a photo → correct dish shown on a laptop and a phone |
| M4 | Final model | EfficientNetV2 fine-tuned; full evaluation (§7) | targets met, or the gap explained |
| M5 | Handover | README, results pack for the thesis, walkthrough with Ruth | Ruth can explain every stage on her own |

---

## 11. Risks

| Risk | Mitigation |
|---|---|
| Duplicate images make accuracy look higher than it is | pHash dedup before splitting (§5.2) |
| Some classes have too few images | extra data, own photos, class weights, merge or drop a class |
| Similar-looking soups get confused | fine-tuning, higher input size (B2 at 260), show top 3 in the UI, discuss in the thesis |
| Real-world photos differ from web images | own-photo test set, augmentation |
| Dataset license unclear | cite the source; academic use only |
| Supervisor rejects web instead of mobile | get approval **before** M3 |

---

## 12. Open questions

1. Which dataset did Ruth already "acquire"? If it isn't one of the two above, compare it against them.
2. ~~Has the supervisor approved switching from mobile to web?~~ **Approved.**
3. Is the 14-dish list final, or must fried rice, suya or swallows be included?
4. Does the aim still need to be "real-time"? If yes, add live webcam prediction (about 1 extra day of work).
