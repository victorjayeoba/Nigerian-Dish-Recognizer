# Presentation source: Nigerian Meals Image Recognition System

Everything needed to build the defense slides: the story, the numbers, the diagrams, the figures and the links. Nothing here is invented; every number comes from the files listed in §12.

---

## 1. The project in one paragraph

Nigerian dishes are badly served by existing food-recognition systems, which are trained almost entirely on Western food. This project builds a system that names a Nigerian dish from a photograph. A convolutional neural network (EfficientNetV2-B2) was trained by transfer learning on 2,344 cleaned, labelled photographs of nine Nigerian dishes. It identifies the dish correctly **92.1%** of the time on photographs it has never seen, and the correct dish appears among its top three answers **100%** of the time. The model is served through a web application: a person uploads or takes a photograph, and the dish name, a confidence score and the next two most likely dishes come back in under a second.

**Links**

| What | Where |
|---|---|
| Source code, model and dataset | https://github.com/victorjayeoba/Nigerian-Dish-Recognizer |
| Dataset the photographs came from | https://www.kaggle.com/datasets/elinteerie/nigeria-food-ai-dataset |
| Dataset examined and rejected (see §5.4) | https://doi.org/10.17632/2vktdxfxv7.2 |
| Live API | *(Render address, once deployed)* |
| Live website | *(Vercel address, once deployed)* |

---

## 2. The problem

- Nigerian cuisine is wide and regional, and the same dish is cooked differently from household to household.
- Food recognition is a solved-looking problem only for Western food. African dishes are about **1% of Food-101** and about **4% of ISIA Food-500**, the two datasets most food-recognition work is built on.
- So a general food model shown a bowl of ogbono either refuses or answers with something European.
- Documenting Nigerian dishes digitally matters for dietary records, for research datasets, and for keeping a record of the cuisine itself (Ezeora et al., 2022).

**The gap this project fills:** a recognition system trained on Nigerian dishes, reachable from an ordinary phone browser.

---

## 3. Aim and objectives

**Aim:** build a system that recognizes Nigerian dishes from photographs through a web application.

**Objectives**
1. Assemble and clean a labelled dataset of Nigerian dish photographs, and design the system.
2. Train a machine learning model that recognizes those dishes.
3. Build a web application and connect it to the model.
4. Measure the system's performance with accuracy, precision, recall, F1-score and a confusion matrix.

*(Objective 3 originally said "mobile application". The supervisor approved the change to a web application, which runs on any phone browser and still uses the phone camera.)*

---

## 4. Scope: the nine dishes

| Dish | Photographs | Dish | Photographs |
|---|---|---|---|
| Ogbono soup | 445 | Moi moi | 180 |
| Egusi soup | 442 | Puff puff | 161 |
| Okra soup | 393 | Akara | 147 |
| Jollof rice | 339 | Ewedu soup | 147 |
| Edikang Ikong | 90 | **Total** | **2,344** |

Five further dishes in the source dataset were dropped before cleaning because each had fewer than 100 photographs to begin with: garri and groundnut (97), Ofe Owerri (58), nkwobi (52), banga soup (49) and bitterleaf soup (49). Edikang Ikong started with 107 and was kept; cleaning reduced it to 90, which is why it is the weakest dish.

**Rule used for labelling:** a soup served with a swallow (eba, amala, pounded yam) is labelled by the soup, because the soup is what distinguishes the meal.

---

## 5. The dataset, and what was wrong with it

This section is the strongest part of the project's method, and it is worth its own slide. The raw dataset was not usable as downloaded.

### 5.1 What came in
3,449 photographs across 14 dishes, collected by the dataset's author from Bing and Facebook. No licence is stated, so the dataset is cited rather than redistributed.

### 5.2 Three problems found
1. **Duplicates: 718 photographs, about 21%.** Scraped collections repeat the same picture at different sizes. If one copy lands in training and another in the test set, the model is tested on a photograph it has already learned, and the accuracy reported is higher than the truth.
2. **Wrong labels.** Raw ingredients, cooking steps, product packets, people eating, collages, and in several cases simply the wrong dish.
3. **Severe imbalance.** From 621 photographs for one dish down to 49 for another.

### 5.3 What was done

| Step | Method | Result |
|---|---|---|
| Fix orientation, format and size | EXIF rotation, convert to RGB, limit to 512 px | – |
| Remove duplicates | Perceptual hash (pHash), Hamming distance ≤ 5, **before splitting** | 718 removed |
| Find wrong labels | Logistic regression on EfficientNetV2-B0 image features, 5-fold cross-validation, so every photograph is judged by a model that never saw it | 239 flagged |
| Review the flagged ones | Checked by hand, one by one | 82 removed, with the reason recorded for each |
| Split | Stratified 70 / 15 / 15, fixed seed | 1,640 / 352 / 352 |

**Evidence the cleaning mattered:** on identical settings, accuracy rose from **81.3% to 84.0%** purely from removing the 82 wrongly labelled photographs, before any model tuning.

### 5.4 A second dataset, examined and rejected
A second public dataset (Osadebey, Oyefusi and Udeogu, 2024, Mendeley Data, CC BY 4.0) appeared to offer 1,546 more photographs. On inspection, **97.5% of its files were byte-for-byte identical to files in the Kaggle dataset**: it is largely a re-upload. It was left out, and only 14 genuinely new photographs would have been gained. This is worth stating in the defense: a dataset was checked rather than assumed.

---

## 6. Method

### 6.1 Why transfer learning
Training a network from nothing needs millions of photographs. Instead the project starts from networks already trained on **ImageNet** (1.2 million general images), which already recognize edges, textures and shapes, and retrains them on Nigerian dishes. This is why training takes 21 minutes rather than days.

### 6.2 The pipeline

```mermaid
flowchart LR
  A[3,449 raw photographs<br/>14 dishes] --> A2[Nine dishes kept<br/>3,144 photographs]
  A2 --> B[Clean<br/>rotation, RGB, size]
  B --> C[Remove duplicates<br/>perceptual hash]
  C --> D[Flag wrong labels<br/>cross-validated check]
  D --> E[Review by hand<br/>82 removed]
  E --> F[2,344 photographs<br/>9 dishes]
  F --> G[Train 70%<br/>1,640]
  F --> H[Validate 15%<br/>352]
  F --> I[Test 15%<br/>352]
```

### 6.3 Training, in two stages

```mermaid
flowchart TB
  subgraph S1[Stage 1: learn the dishes]
    A1[EfficientNetV2-B2<br/>pre-trained on ImageNet<br/>frozen] --> B1[New final layer<br/>9 dishes]
    B1 --> C1[10 rounds, learning rate 0.001]
  end
  subgraph S2[Stage 2: fine-tune]
    A2[Whole network unlocked<br/>BatchNorm kept fixed] --> B2[Up to 30 rounds<br/>learning rate 0.0001]
    B2 --> C2[Rate lowered when progress stalls<br/>stop early, keep the best]
  end
  S1 --> S2
```

**Settings:** Adam optimizer · categorical cross-entropy with label smoothing 0.1 · batch size 32 · dropout 0.3 · class weights so smaller dishes are not ignored · augmentation during training (random flip, rotation ±15°, zoom and brightness/contrast ±20%).

**When answering:** each photograph is read twice, once normally and once mirrored, and the two answers are averaged. This is test-time augmentation, and it adds a little accuracy for no training cost.

**Where it ran:** a Kaggle notebook on a free NVIDIA T4 GPU. Three models trained in **21 minutes** in total.

---

## 7. Results

### 7.1 Three models compared

| | MobileNetV2 | EfficientNetV2-B0 | **EfficientNetV2-B2** |
|---|---|---|---|
| Input size | 224 px | 224 px | 260 px |
| Parameters | 2.27 M | 5.93 M | 8.78 M |
| Validation accuracy | 89.5% | 90.9% | **91.8%** |
| **Test accuracy** | 89.8% | 89.2% | **92.1%** |
| Correct dish in top 3 | 98.9% | 99.7% | **100%** |
| Macro F1 | 0.900 | 0.896 | **0.920** |
| Time per photograph (GPU) | 5.7 ms | 9.0 ms | 13.3 ms |

The model was chosen on the **validation** set, so the test set stayed untouched until the end. Test accuracy on 352 photographs carries a margin of about ±2.8 points.

### 7.2 Per dish (EfficientNetV2-B2)

| Dish | Precision | Recall | F1 | Test photos |
|---|---|---|---|---|
| Jollof rice | 1.000 | 0.980 | 0.990 | 51 |
| Moi moi | 0.964 | 1.000 | 0.982 | 27 |
| Ewedu soup | 0.955 | 0.955 | 0.955 | 22 |
| Egusi soup | 0.938 | 0.909 | 0.923 | 66 |
| Puff puff | 0.857 | 1.000 | 0.923 | 24 |
| Okra soup | 0.900 | 0.915 | 0.908 | 59 |
| Edikang Ikong | 0.923 | 0.857 | 0.889 | 14 |
| Ogbono soup | 0.845 | 0.896 | 0.870 | 67 |
| Akara | 1.000 | 0.727 | 0.842 | 22 |
| **Average (macro)** | **0.931** | **0.915** | **0.920** | 352 |

### 7.3 Where the mistakes are
Of 352 test photographs, 28 were wrong, and they cluster in two places:
- **The draw soups:** ogbono mistaken for okra (5), okra for ogbono (3), egusi for ogbono (5). These soups share colour and texture, and are sometimes cooked together.
- **The fried snacks:** akara read as puff puff (4). Both are fried dough balls.

The honest framing for the panel: these are the same confusions a person makes from a photograph alone, and the correct dish is still in the top three answers every time.

### 7.4 Comparison with other work

| Source | Result |
|---|---|
| The dataset author's own model (2022) | 81–83% validation accuracy |
| This project, run 1 (before dataset cleaning) | 87.1% test accuracy |
| **This project, final** | **92.1% test accuracy, 100% top-3** |
| Ataguba et al. (2024), Inception-v3 on African dishes | 94.5% test accuracy (different dataset and dish list) |

### 7.5 Evidence the model looks at the food
Grad-CAM heatmaps (`kaggle/results/gradcam.png`) show which part of a photograph drove each answer. The hot areas sit on the rice, the akara, the soup in the pot, not on plates, spoons or tablecloths. This answers the common panel question, "how do you know it is not just reading the background?"

---

## 8. The system

### 8.1 How a photograph becomes an answer

```mermaid
flowchart LR
  U[Phone or laptop browser] -->|photograph| API[Web API]
  API --> V[Check the upload<br/>type, size, readable]
  V --> P[Prepare<br/>straighten, RGB, shrink]
  P --> M[Model<br/>photograph + mirrored copy]
  M --> R[Average, then sort<br/>9 probabilities]
  R -->|dish, confidence, top 3| U
```

### 8.2 The three parts

| Part | Built with | Does |
|---|---|---|
| Website | React | Takes or uploads a photograph, shows the dish, the confidence and the next two guesses |
| API | FastAPI (Python) | Checks the upload, prepares the photograph, runs the model, returns the answer |
| Model | EfficientNetV2-B2, served through ONNX Runtime | Turns a photograph into nine probabilities |

### 8.3 What the API returns
```json
{
  "dish": "Jollof rice",
  "confidence": 0.94,
  "certain": true,
  "top3": [
    {"name": "Jollof rice", "confidence": 0.94},
    {"name": "Ogbono soup", "confidence": 0.02},
    {"name": "Ewedu soup",  "confidence": 0.01}
  ],
  "ms": 61
}
```
When the best answer is below 50%, the site says it is unsure and still shows the three guesses, rather than stating a dish it does not believe.

### 8.4 Making it small enough to host
The trained model needs TensorFlow, which uses about **600 MB** of memory: more than a free hosting plan allows. The same network was exported to **ONNX**, a portable model format, and verified to give the same answers on all 352 test photographs.

| | TensorFlow | ONNX Runtime |
|---|---|---|
| Accuracy on the test set | 324 / 352 | **324 / 352**, identical |
| Memory | 600 MB | **149 MB** |
| Time per photograph (laptop CPU) | about 1,000 ms | **61 ms** |
| Model file | 101 MB | 35 MB |

### 8.5 Deployment

```mermaid
flowchart LR
  B[Browser] --> V[Website on Vercel<br/>React]
  V -->|/api/predict| R[API on Render<br/>FastAPI + ONNX Runtime]
  R --> M[(model.onnx<br/>35 MB)]
```

A local copy runs on a laptop with no internet, which is how the system should be demonstrated in the defense room.

---

## 9. Work done and work remaining

**Done**
- Dataset assembled, cleaned, reviewed and documented (2,344 photographs, 9 dishes)
- Model trained, three architectures compared, best one selected on validation
- Full evaluation: accuracy, precision, recall, F1, confusion matrix, Grad-CAM
- Web application built and connected to the model
- Model converted for deployment and verified unchanged
- Code, model and dataset published to a repository

**Remaining**
- Collect own photographs (20–30 per dish) as a real-world test set
- Host the website and API publicly
- Write the thesis chapters

---

## 10. Limitations, stated plainly

1. **Nine dishes, not Nigerian cuisine.** The system knows what it was taught.
2. **Edikang Ikong has only 90 photographs**, below the 150 used as a working minimum, so its score rests on 14 test photographs.
3. **Similar soups are confused** about one time in ten (§7.3).
4. **One dish per photograph.** A tray holding three dishes returns only the dominant one.
5. **The photographs come from the internet**, not from Nigerian kitchens and bukas directly, so the model has not yet been tested on everyday phone photographs.
6. **A few collages remain in the test set**, which the review missed.

## 11. What could come next

- Collect photographs locally, which fixes limitation 5 and adds dishes.
- Add the dropped dishes once about 150 photographs exist for each.
- Detect several dishes in one photograph, instead of one.
- Add portion and calorie estimation, the direction most of the related work points towards.
- Let users correct a wrong answer, so the dataset grows as the app is used.

---

## 12. Figures and files for the slides

All paths are inside the repository.

| Figure | File |
|---|---|
| Confusion matrix (final model) | `kaggle/results/EfficientNetV2B2/confusion_matrix.png` |
| Training curves | `kaggle/results/EfficientNetV2B2/training_curves.png` |
| Per-dish scores | `kaggle/results/EfficientNetV2B2/classification_report.csv` |
| Examples of mistakes | `kaggle/results/EfficientNetV2B2/wrong_predictions.png` |
| Grad-CAM heatmaps | `kaggle/results/gradcam.png` |
| Three-model comparison | `kaggle/results/model_comparison.csv` |
| Photograph counts per split | `kaggle/results/split_counts.csv` |
| Dataset documentation | `kaggle/results/dataset_README.md` |
| Removed photographs, with reasons | `kaggle/dataset/remove.txt` |
| Screenshots of the working app | take fresh ones from the running site |

---

## 13. Suggested slide order

Thirteen slides, which is about 12 minutes of speaking.

| # | Slide | What goes on it |
|---|---|---|
| 1 | Title | Project title, name, matric number, supervisor, department, date |
| 2 | The problem | African dishes are 1% of Food-101; a photograph of ogbono on screen |
| 3 | Aim and objectives | The aim, then the four objectives |
| 4 | Scope | The nine dishes as a photograph grid, with counts |
| 5 | Related work | Four studies in a table: what each did, and what was missing |
| 6 | Method | The pipeline diagram (§6.2) |
| 7 | The dataset problem | 21% duplicates, 82 wrong labels, and the 81.3% → 84.0% gain |
| 8 | Training | The two-stage diagram (§6.3) and the settings |
| 9 | System design | The architecture diagram (§8.1) and the three parts |
| 10 | Results | The three-model table, with 92.1% and 100% top-3 standing out |
| 11 | Where it fails | Confusion matrix plus two or three real mistakes |
| 12 | What it looks at | Grad-CAM heatmaps |
| 13 | Demonstration | Screenshots of the app, then run it live |
| 14 | Limitations and next steps | Five limitations, three next steps |
| 15 | References | The list in §15 |

**Put the live demonstration at the end**, with screenshots on the slide as a fallback. If the laptop misbehaves, the screenshots carry the point.

---

## 14. Questions the panel will ask, and the answers

**"Why EfficientNetV2-B2 and not the others?"**
Three were compared on the same data. B2 scored highest on the validation set (91.8%), which is the set used for choosing. It also has the largest input size, 260 px, which helps with soups that differ in fine texture.

**"Why is accuracy not higher?"**
The remaining errors are mostly between soups that look alike in a photograph: ogbono, okra and egusi. Several of the remaining dataset photographs are also ambiguous. The correct dish is in the top three answers 100% of the time, which is why the app shows three.

**"How do you know it did not just memorize the training photographs?"**
Duplicates were removed before splitting, so no test photograph appears in training. Training and validation accuracy stayed close, and the Grad-CAM heatmaps show the model looking at food, not backgrounds.

**"Why only nine dishes?"**
Those are the dishes with enough clean photographs. Below about 150 photographs, a dish cannot be learned reliably, which the weakest dish, Edikang Ikong at 90, demonstrates.

**"What is the contribution?"**
A cleaned, documented dataset of Nigerian dishes; a comparison of three models on it; and a working application rather than a notebook.

**"Why a web application instead of mobile?"**
It runs on any phone browser, uses the phone camera, needs no installation, and the model is updated in one place. The supervisor approved the change.

---

## 15. References

- Ajala, F.A., Folowosele, A.O., Jeremiah, Y.S., Atanda, O.G., Adigun, E.B. & Abdulkareem, Q.B. (2020). Implementation of Nigerian Indigenous Food Image Recognition System. *International Journal of Software and Hardware Research in Engineering*, 8(12), 41–49.
- Ataguba, G. et al. (2024). Exploring Deep Learning-Based Models for Sociocultural African Food Recognition System. *Human Behavior and Emerging Technologies*.
- Ahmed Ayon, S., Ayon, M. & Rahman, M.M. (2021). FoodieCal: A convolutional neural network based food detection and calorie estimation system. *ICCA 2021*.
- Ciocca, G., Napoletano, P. & Schettini, R. (2018). Food-475: A new database for food recognition. *Multimedia Tools and Applications*, 77(18), 24047–24070.
- Farooq, M. & Sazonov, E. (2017). Feature extraction using deep learning for food type recognition. *IWBBIO*, 464–472.
- Nandy, S., Ghosh, A. & Gupta, S.D. (2024). The Food Recognition Using Supervised Machine Learning. *YMER Digital*, 23(05).
- Salim, N.O.M. et al. (2021). Study for food recognition system using deep learning. *Journal of Physics: Conference Series*, 1963, 012014.
- Tan, M. & Le, Q. (2021). EfficientNetV2: Smaller Models and Faster Training. *ICML*.
- Sandler, M. et al. (2018). MobileNetV2: Inverted Residuals and Linear Bottlenecks. *CVPR*.
- Selvaraju, R.R. et al. (2017). Grad-CAM: Visual Explanations from Deep Networks via Gradient-based Localization. *ICCV*.
- Igwe, U. (2022). Nigeria Food AI Dataset. Kaggle. https://www.kaggle.com/datasets/elinteerie/nigeria-food-ai-dataset
- Osadebey, T., Oyefusi, S. & Udeogu, M. (2024). Nigerian Food Dataset. Mendeley Data, V2. https://doi.org/10.17632/2vktdxfxv7.2

---

## 16. Visual direction for the slides

The application already has an identity, and the slides should match it so the deck and the demonstration feel like one project.

- **Colours:** deep enamel green `#10342C` as the background, warm cream `#F7F1E3` for text, pepper red `#C8452C` and palm gold `#E0A32E` for emphasis. Taken from Nigerian enamelware, not from a template.
- **Type:** Fraunces for headings, Familjen Grotesk for body text. One heading face, one text face, nothing else.
- **Photographs are the hero.** Full-bleed dish photographs behind the title and section slides. Keep charts on plain backgrounds.
- **Backgrounds:** flat colour or a photograph. No gradient washes, no floating translucent cards, no stock "AI brain" imagery.
- **One idea per slide**, one number made large. The 92.1% deserves a slide where it is the only thing on screen.
- **Charts stay as exported**, white background, so they read as results rather than decoration.
