# Slide-by-slide walkthrough

A guide to every slide in `deck/Nigerian-Meals-Image-Recognition-Defense.pptx`: what is on it, what to say while it is on screen, and what to answer if the panel asks.

The **Say this** lines are written to be spoken out loud, not read off the slide. Speak them in your own words. Aim for about 45 seconds a slide; the whole thing lands around 12 minutes, leaving room for questions.

**Two habits that carry a defense:**
1. Say the number, then say what it means. "92.1%. That is nine out of ten photographs named correctly."
2. When you do not know, say so, then say what you would do to find out. Panels respect that far more than a guess.

---

## Slide 1 — Title

**On screen:** the project title, your name, matric number, supervisor, and a photograph of jollof rice.

**Say this:** "Good morning. My name is Ruth Effiom Ene-Okon, matric number CSC/2018/077. My project is the development of an image recognition system for Nigerian meals, supervised by Dr. Lawal. The system I will show you names a Nigerian dish from a photograph."

**Why it is built this way:** the photograph is there so the panel sees the subject before they hear a word about it.

---

## Slide 2 — Presentation outline

**On screen:** twelve numbered sections in two columns.

**Say this:** "I will start with the problem and the scope, then the related work, then how I built it, then the results and what the system still cannot do."

Keep this one short. Nobody remembers an outline; they remember that you were organised.

---

## Slide 3 — Introduction

**On screen:** four points about Nigerian cuisine and food recognition, a photograph of egusi, and three figures: 9 dishes, 2,344 photographs, 92.1%.

**Say this:** "Nigerian cuisine is wide and regional. The same dish is cooked differently from one household to the next, and that is exactly what makes recognising it by photograph difficult. Food recognition systems already exist, and people use them to identify meals and track what they eat, but those systems were trained on Western food. Show one a bowl of ogbono and it answers with something European, or it refuses. My project is a system trained on Nigerian dishes: nine of them, learned from 2,344 photographs, naming them correctly 92.1% of the time."

**If asked "why does it matter?":** "Documenting dishes matters for dietary records, for research datasets, and for keeping a record of the cuisine. If Nigerian food is not in these systems, it is not in the data either."

---

## Slide 4 — Statement of problem

**On screen:** four problem points, and a large card reading "1% of Food-101 is African food".

**Say this:** "The core problem is representation in the data. Food-101 is the standard dataset in food recognition, and African dishes are about one percent of it. ISIA Food-500 is about four percent. So a model built on those datasets has barely seen African food. On top of that, the dishes are genuinely hard to tell apart: ogbono, okra and egusi share colour and texture, and are sometimes cooked together."

**If asked "where did the 1% come from?":** it is reported in the food recognition literature, including the African food dataset work cited on the related works slide. If pressed for a precise source, say you will provide the citation rather than naming one you are unsure of.

---

## Slide 5 — Scope of the project

**On screen:** six dish photographs with their counts, and a line naming the other three dishes.

**Say this:** "The system recognises nine dishes: jollof rice, egusi, ogbono, okra, ewedu, edikang ikong, moi moi, akara and puff puff. These are the dishes I had enough photographs of. The counts are on screen, from 445 photographs for ogbono down to 90 for edikang ikong. It runs as a web application, so it opens in a phone browser and uses the phone camera; nothing to install."

**If asked "why only nine?":** "Five more dishes were in the raw data, but each started with fewer than 100 photographs: 97 down to 49. I set those aside before cleaning. Edikang ikong started with 107, just above my line, and cleaning reduced it to 90. It is my weakest dish, and the results show that."

---

## Slide 6 — Aim and objectives

**On screen:** the aim, then four numbered objectives.

**Say this:** "The aim was to build a system that recognises Nigerian dishes from photographs through a web application. Four objectives: first, assemble and clean a labelled dataset, and design the system. Second, train a model that recognises the dishes. Third, build the web application and connect it to the model. Fourth, measure the result with accuracy, precision, recall, F1-score and a confusion matrix. All four are done, and the rest of this presentation is the evidence."

**If asked "your proposal said mobile application":** "Yes. It was changed to a web application with my supervisor's approval. It still runs on a phone and still uses the camera, but it needs no installation and the model is updated in one place."

---

## Slides 7 and 8 — Related works

**On screen:** two tables: the study, what was done, and what was missing. Then a box naming the common gap.

**Say this (slide 7):** "Nandy and colleagues in 2024 compared supervised learning models for food recognition and showed how much preprocessing matters, but they worked on general food, not Nigerian dishes. GaneshGaurava and colleagues in 2021 put a CNN and an SVM behind a mobile app that estimates calories, which is the shape of system I wanted, but their dish list does not include Nigerian meals. Ajala and colleagues in 2020 is the closest work to mine: Nigerian indigenous food recognition using CNNs. Their dataset was small, and the work stopped at the model."

**Say this (slide 8):** "Madhura and colleagues in 2022 compared models and preprocessing and concluded that dataset diversity drives accuracy, which is a conclusion my own results support. Ataguba and colleagues in 2024 is the strongest related work: deep learning on African food, with Inception-v3 reaching 94.5% accuracy and 87% precision on Nigerian jollof. It covers African food broadly and does not leave a system anyone can use. The common gap is on screen: this work either skips Nigerian dishes or stops at the model. My project cleans a Nigerian dataset, compares models on it, and ships a working application."

**Honest warning:** be ready for "tell me about GaneshGaurava" or "about Madhura". If you cannot summarise those papers, it is better to drop them from the slide than to be caught. Ask your supervisor whether to replace them with papers you have actually read.

---

## Slide 9 — Methodology

**On screen:** the pipeline diagram (3,449 raw photographs → keep nine dishes → remove duplicates → check labels → review by hand → 2,344 photographs), and two paragraphs on training and evaluation.

**Say this:** "This is the whole method in one line. I started with 3,449 photographs across 14 dishes. Five dishes had too few photographs, so nine were kept, which is 3,144. Cleaning and duplicate removal took out 718. A label check flagged 239, and after looking at each one I removed 82. That leaves 2,344 photographs across nine dishes. Then the dataset was split: 70% to train on, 15% to check progress during training, and 15% kept back and never touched until the end. Three pre-trained networks were fine-tuned on the training photographs; the validation set chose the winner; the held-back test set produced every number I report today."

**Key sentence to land:** "The test photographs were used once, at the very end. That is what makes the 92.1% honest."

**Where it comes from:** `kaggle/dataset/build_dataset.py` performs these steps; `kaggle/results/split_counts.csv` has the counts.

---

## Slide 10 — The dataset, and what was wrong with it

**On screen:** three figures — 718 duplicates removed, 82 wrongly labelled photographs removed, +2.7 points of accuracy from the clean-up — and two paragraphs explaining both.

This is the slide where the project earns its marks. Spend time here.

**Say this:** "The public dataset could not be used as downloaded, and this is the part of the work I am most confident about. Three problems. First, duplicates: 718 photographs, about one in five, were the same picture repeated at different sizes. That matters because if one copy lands in training and another lands in the test set, the model is being tested on something it has already memorised, and the accuracy you report is not real. So duplicates were removed before splitting, not after. Second, wrong labels. I used a cross-validated check to flag photographs whose appearance disagreed with their label: 239 of them. I looked at every one by hand and removed 82: raw ingredients, cooking steps, product packets, people eating, collages, and some that were simply the wrong dish. Third, the dataset was badly unbalanced, from 621 photographs for one dish down to 49 for another. The payoff is the third figure: on identical settings, accuracy went from 81.3% to 84.0% from the label clean-up alone, before any model tuning."

**If asked "what is a cross-validated check?":** "The data is split into five parts. A simple model is trained on four and used to judge the fifth, rotated five times, so every photograph is judged by a model that never saw it. Where that model strongly disagreed with the label, I looked at the photograph myself."

**Where it comes from:** `kaggle/dataset/remove.txt` lists all 82 removals with a reason for each.

---

## Slide 11 — The dataset

**On screen:** the per-dish table with train, validation and test counts, a card about the rejected second dataset, and the source.

**Say this:** "This is the final dataset: 2,344 photographs, 1,640 for training, 352 for validation, 352 for testing, split so each dish keeps the same proportion in every part. The source is the Nigeria Food AI dataset on Kaggle. I also examined a second published dataset that appeared to add 1,546 more photographs. When I compared the files, 97.5% of them were byte-for-byte identical to files I already had: it is largely a re-upload. I left it out, and I am noting it because checking saved me from inflating my dataset with duplicates of itself."

**That last point is quietly impressive.** Say it plainly, do not oversell it.

---

## Slide 12 — Methodology continued: training

**On screen:** the two-stage training diagram and a list of settings.

**Say this:** "The model is a convolutional neural network, and I used transfer learning. Rather than training from nothing, which needs millions of photographs, I started from EfficientNetV2-B2, already trained on ImageNet, 1.2 million general images. It already understands edges, textures and shapes. Training ran in two stages. In the first, the pre-trained network is frozen and only the new final layer learns the nine dishes. In the second, the whole network is unlocked and fine-tuned gently, with a much smaller learning rate, so it adapts to Nigerian food without destroying what it already knew. The settings are on screen: Adam optimiser, cross-entropy loss, augmentation, dropout, class weights and early stopping. Three models trained in 21 minutes on a free Kaggle GPU."

**If asked "what is augmentation?":** "During training each photograph is randomly flipped, rotated, zoomed and brightened, so the model effectively sees a new version each time and cannot memorise the exact pictures."

**If asked "what are class weights?":** "Dishes with fewer photographs count for more during training, so the model does not simply favour the big ones."

---

## Slide 13 — System design

**On screen:** the five-step architecture (browser → checks → preparation → model → answer) and a table of the three parts.

**Say this:** "Here is what happens when someone uses it. A photograph is taken or uploaded in the browser. The interface checks it is really an image and not too large. It is then prepared exactly as the training photographs were: straightened if the phone saved it sideways, converted to colour, and shrunk. The model reads it twice, once normally and once mirrored, and the two answers are averaged, which adds a little accuracy for free. The result comes back as the dish, a confidence score and the next two guesses. Three parts: a React website, a FastAPI interface in Python, and the model itself."

**The sentence that matters:** "Preparation at this step is identical to preparation during training. If they differ, accuracy quietly drops, and nothing warns you."

---

## Slide 14 — System implementation

**On screen:** the application on a laptop and on a phone, and three short explanations.

**Say this:** "This is the working system. On the left, a laptop: egusi soup recognised at 96% confidence in 128 milliseconds. On the right, the same thing on a phone, where the button opens the camera directly. Below the answer it shows the next two most likely dishes, and if confidence falls under 50% it says it is not sure rather than stating a dish it does not believe. There are also six sample dishes built in, so the system can be demonstrated indoors without carrying food around."

**Then demonstrate it live if the laptop is ready.** If anything fails, carry on with these screenshots; that is why they are here.

---

## Slide 15 — Results and evaluation

**On screen:** 92.1% in large type, three supporting figures, and the comparison against earlier results.

**Say this:** "On 352 photographs the model had never seen, it names the dish correctly 92.1% of the time. The correct dish is among its top three answers 100% of the time, which is why the application shows three. F1-score averaged across the nine dishes is 0.92, precision 0.93. For context: the author of the dataset I used reported 81 to 83% on his own model. My first run, before I cleaned the dataset, reached 87.1%. Cleaning the data and moving to a larger model took it to 92.1%."

**If asked "is 92.1% exact?":** "It is 324 correct out of 352. With a test set that size, the margin is about plus or minus 2.8 points. I would not claim a difference of one point is meaningful."

---

## Slide 16 — Model comparison

**On screen:** the three models side by side.

**Say this:** "I trained three models on exactly the same data. MobileNetV2 is small and fast, 2.3 million parameters, 89.8%. EfficientNetV2-B0, 5.9 million, 89.2%. EfficientNetV2-B2, 8.8 million and a larger input size of 260 pixels, 92.1%. B2 won, and I selected it on the validation set, not on the test set, so the test numbers stay honest. The larger input size is likely why it does better: these soups differ in fine texture, and more detail reaches the model."

**If asked "why not an even bigger model?":** "Bigger models need more data to be worth it, and with 1,640 training photographs B2 is already at the point where returns flatten. It also has to answer quickly in a browser."

---

## Slide 17 — Per-dish results

**On screen:** precision, recall and F1 for each dish, plus plain definitions.

**Say this:** "Accuracy alone can hide a weak dish, so here is every dish separately. Jollof is the strongest at 0.99 F1; moi moi and puff puff are near perfect. Akara is the weakest, 0.73 recall: of 22 akara photographs it found 16. Note its precision is 1.00, so when it does say akara, it is always right; it just misses some. Edikang ikong at 0.89 sits on only 14 test photographs, so I would not read too much into it."

**Definitions, in your own words:** "Precision is: when it says jollof, how often it is right. Recall is: of all the jollof photographs, how many it found. F1 balances the two so a dish cannot look good just by being cautious."

---

## Slide 18 — Where it makes mistakes

**On screen:** the confusion matrix and an explanation of the two clusters.

**Say this:** "Twenty-eight of 352 photographs were wrong, and they are not scattered: they cluster. Ogbono was read as okra five times and okra as ogbono three times. Egusi was read as ogbono five times. These are the draw soups: they share colour and texture, and are sometimes cooked together. The other cluster is akara read as puff puff, four times. Both are fried dough balls of similar colour. These are the same confusions a person makes from a photograph alone, and in every one of these cases the correct dish was still in the top three answers."

**How to read the matrix, if asked:** "Rows are the true dish, columns are what the system said. The diagonal is correct. Anything off the diagonal is a mistake, and you can see which dish it was mistaken for."

---

## Slide 19 — What the model looks at

**On screen:** Grad-CAM heatmaps for three dishes: the photograph above, the heatmap below.

**Say this:** "A fair challenge to any image model is whether it is reading the food or the background: the plate, the tablecloth, the watermark. Grad-CAM answers that by colouring the parts of the photograph that drove the answer, red being the strongest. On the jollof the heat sits on the rice. On the egusi it sits on the soup in the plate, not the swallow beside it. On the akara it sits on the fried balls. The model is looking at the food."

**If asked "how does Grad-CAM work?":** "It traces how much each region of the image influenced the final answer, and paints that back onto the photograph as a heatmap."

---

## Slide 20 — Making the model small enough to host

**On screen:** the TensorFlow versus ONNX table and the serving diagram.

**Say this:** "One engineering problem worth reporting. The trained model needs TensorFlow, which uses about 600 MB of memory, more than a free hosting plan allows. I exported the same network to ONNX, which is a portable model format, and checked it against all 352 test photographs: identical answers, 324 correct either way. Memory fell from 600 MB to 149 MB, the answer time from about a second to 61 milliseconds, and the file from 101 MB to 35 MB. Same model, same accuracy, now small enough to host."

**If asked "did converting change the results?":** "No, and I verified that rather than assuming it. The outputs match to seven decimal places, and the accuracy on the full test set is unchanged."

---

## Slide 21 — Limitations

**On screen:** six limitations.

Do not rush this slide. Naming your own weaknesses first takes them away from the panel.

**Say this:** "Six honest limitations. It knows nine dishes and will be wrong about anything else. Edikang ikong has only 90 photographs, so its score rests on 14 test photographs. The draw soups are confused about one time in ten. It assumes one dish per photograph, so a tray of several dishes returns only the main one. The photographs come from the internet rather than from Nigerian kitchens, so it has not yet been tested on everyday phone pictures. And a small number of collage images remain in the test set, which my review did not catch."

**If asked "how would you fix the main one?":** "Photograph dishes locally, in kitchens and bukas, twenty to thirty per dish, and test on those. That fixes the fifth limitation and strengthens the dataset at the same time."

---

## Slide 22 — Conclusion and further work

**On screen:** three closing paragraphs and four next steps.

**Say this:** "To conclude: a system that recognises nine Nigerian dishes from a photograph has been built and measured. It is correct 92.1% of the time on photographs it has never seen, and the correct dish is in its top three answers every time. The dataset behind it was cleaned, documented and published, which I consider a contribution in itself: 718 duplicates and 82 wrongly labelled photographs removed, and a second public dataset examined and rejected. The model runs in an ordinary phone browser. Further work: photograph dishes locally, add the dishes I had to drop, recognise several dishes in one photograph, and estimate portions and calories, which is where the related work points."

---

## Slide 23 — References

**Say this:** "My references." Then move on. Do not read them aloud.

The links are clickable in both the PowerPoint and the PDF, so anyone reading the file afterwards can open the sources.

---

## Slide 24 — Thank you

**Say this:** "Thank you. I am happy to take questions."

Then stop talking. Silence after a presentation is normal and it is not your job to fill it.

---

## The questions that actually get asked

**"Which algorithm did you use?"**
"A convolutional neural network, EfficientNetV2-B2, trained with transfer learning."

**"Why that model and not another?"**
"I compared three on the same data and chose on the validation set. B2 scored highest and has the largest input size, which helps with soups that differ in fine texture."

**"How do you know it did not memorise the training photographs?"**
"Duplicates were removed before splitting, so no test photograph appears in training. Training and validation accuracy stayed close, and the Grad-CAM heatmaps show the model looking at food rather than backgrounds."

**"What is your contribution?"**
"A cleaned and documented dataset of Nigerian dishes, a comparison of three models on it, and a working application rather than a notebook."

**"Why is it wrong on akara?"**
"Akara and puff puff are both fried dough balls. It missed six of 22, but when it does say akara it is always right. More akara photographs, taken locally, is the fix."

**"Can it work offline?"**
"Yes. The whole system runs on this laptop with no internet, which is how I am demonstrating it."

**"What happens if I show it something that is not food?"**
"It will still return its closest match, but with low confidence, and below 50% the application says it is not sure rather than naming a dish. Rejecting non-food outright would need a tenth category trained on general images."

---

## Where everything lives, if the panel asks for evidence

| They ask about | Show them |
|---|---|
| the dataset | `kaggle/dataset/nigerian_dishes_curated.zip` and `kaggle/results/dataset_README.md` |
| what was removed and why | `kaggle/dataset/remove.txt` |
| the training itself | `kaggle/notebooks/nigerian_food_training_v2.ipynb` |
| per-dish scores | `kaggle/results/EfficientNetV2B2/classification_report.csv` |
| model comparison | `kaggle/results/model_comparison.csv` |
| the mistakes | `kaggle/results/EfficientNetV2B2/wrong_predictions.png` |
| the running system | the laptop, live |

---

# The background, explained properly

Everything above is what to say. This part is what to understand, so the answers hold up when the panel pushes past the slide. Each section starts with the one-line answer and goes deeper.

## What the model actually is

**One line:** "I used EfficientNetV2-B2, a convolutional neural network architecture, with transfer learning: I started from weights pre-trained on ImageNet and fine-tuned the network on my Nigerian food dataset."

**Architecture versus model.** EfficientNetV2-B2 is an *architecture*: a published design describing the layers and how they connect, from Google researchers in 2021. On its own it is an empty shell that knows nothing. What was downloaded is that architecture **plus its ImageNet weights**, the numbers it learned from 1.2 million photographs across 1,000 everyday categories. Architecture plus weights is what people call a pre-trained model. It had never seen Nigerian food; ImageNet contains no ogbono.

**What a convolutional neural network does.** It is built for images. Rather than reading pixels one by one, it slides small filters across the picture looking for patterns. Early layers find edges, colour changes and texture. Later layers combine those into larger patterns: a grain of rice, a leafy fleck, the gloss of palm oil. The final layer turns all of that into a score for each of the nine dishes.

**What "EfficientNet" means.** Its idea is balanced scaling: rather than only making a network deeper, it scales depth, width and input resolution together, which gives more accuracy for the same computation. The V2 version was also designed to train faster, which mattered on a free GPU. Each size has its own native input: 224 pixels for B0, 260 for B2, 300 for B3. That is why B2 runs at 260 in the comparison table — it is the size the model was designed and pre-trained for.

**What transfer learning transfers.** The early layers' features, edges and textures and patterns, are not specific to dogs or cars, and are just as useful for egusi. What is specific is the final layer, which answered ImageNet's 1,000 categories. That layer was removed and replaced with a new one with nine outputs.

**Why two stages.** The new layer starts with random values, so its first corrections are large and crude. With the whole network open, those corrections would damage the ImageNet features that are the reason for using it at all. Stage 1 freezes the network and lets the new layer settle. Stage 2 unlocks everything at a learning rate ten times smaller, so the features adapt rather than break.

**A detail worth knowing:** batch-normalisation layers stayed frozen during fine-tuning. They carry statistics learned from 1.2 million images; recomputing them on 1,640 photographs would make them noisier, not better.

**If asked "so you did not build the model":** "I did not design the architecture, and designing one takes a research team and far more data than exists for Nigerian food. Using a published architecture is standard practice; Ataguba's paper does the same with Inception-v3. What I built is the dataset, the training process, the evaluation and the system. The model that exists at the end is mine: its weights were trained on my data."

**Why not train from scratch:** a network this size needs on the order of a million labelled images. There are 2,344. From scratch it would memorise the training set and fail on anything new.

## Training, validation and test

**The three sets.** Training (1,640) is what the model learns from. Validation (352) is never learned from, only scored on. Test (352) is sealed at the start and opened once at the end.

**When each is used.** Validation is scored after *every* round of training, and that score decides when to stop and when to lower the learning rate. Across three models and about forty rounds each, it was looked at over a hundred times. It then chose between the three models. The test set influenced nothing: it was run once, on the chosen model, and nothing changed afterwards.

**Why they must be separate.** Every time you look at a set and change something because of what you saw, you bend the model towards that set. By the end, validation's 91.8% is slightly flattering. Test's 92.1% is the honest estimate. That the two are close is itself good news: the model was not over-tuned to validation.

**If asked about cross-validation:** "It would use the data more efficiently, training five times on different splits and averaging. I used a single fixed split because it is simpler to reproduce and I had three models to compare. Cross-validation would be a reasonable improvement."

## The measurements

**Precision** — when the system says "jollof", how often it is right.
**Recall** — of all the jollof photographs, how many it found.
**F1** — the two combined, leaning towards the worse of them. Formally 2 × (precision × recall) ÷ (precision + recall). For akara: precision 1.00, recall 0.727, F1 0.842.

**Why F1 rather than a plain average.** A plain average of 1.00 and 0.727 is 0.86, gentler than the truth. Consider a model that answers "ogbono" to one photograph and stays silent otherwise: precision 1.00, recall near zero, plain average 0.5, which looks respectable. F1 would be near zero, which is correct.

**Why the average across dishes.** F1 is computed per dish, then averaged, so every dish counts equally. Plain accuracy is dominated by the big dishes: ogbono and egusi have 445 and 442 photographs, edikang ikong has 90. A model could do well on the large dishes, fail the small ones, and still show high accuracy.

**The margin.** 92.1% is 324 correct out of 352. On a test set that size the margin is about ±2.8 points, so a one-point difference between two models is not a real difference.

## Reading the confusion matrix

Rows are the true dish, columns are what the system answered, and the diagonal is correct.

**Reading a row** shows what a dish was mistaken for. Akara: 16 correct, 1 moi moi, 1 okra, 4 puff puff, 22 in total, so recall is 16 ÷ 22 = 0.727.

**Reading a column** shows what the system over-claimed. Ogbono: 60 correct, plus 2 edikang, 5 egusi, 1 ewedu and 3 okra. It answered ogbono 71 times and was right 60, so precision is 0.845, the lowest in the deck. Ogbono is where the model goes when a soup is unclear.

**The shape matters.** Nearly everything sits on the diagonal and the strays cluster in two places. A model guessing badly would scatter numbers everywhere.

## The dataset numbers, and how they fit together

| Step | Count |
|---|---|
| Raw photographs, 14 dishes | 3,449 |
| Five dishes set aside, each starting under 100 | −305 |
| In the nine dishes kept | 3,144 |
| Duplicates, cross-dish conflicts and unreadable files | −718 |
| Removed after the label review (82 of 239 flagged) | −82 |
| **Final** | **2,344** |

**718 and 82 are different steps.** 718 is duplicate removal: the same picture repeated at different sizes, plus a few filed under two dishes or unreadable. 82 is the hand review: wrong labels.

**What "wrongly labelled" covered**, from `kaggle/dataset/remove.txt`: 23 were a different food entirely, 16 were raw ingredients or cooking steps, 15 were not food at all (people, street scenes, video stills), 11 were ambiguous or dominated by another dish, 7 were collages or text graphics, 2 were product packaging.

**Why the threshold looks inconsistent but is not.** The cut was applied to the *raw* counts, before cleaning. Five dishes started under 100: garri and groundnut 97, Ofe Owerri 58, nkwobi 52, banga 49, bitterleaf 49. Edikang ikong started at 107, above the line, and cleaning reduced it to 90.

**Where +2.7 comes from.** The same quick procedure was run twice: image features from a fixed network, then a simple classifier checked by 5-fold cross-validation. On the 2,426 photographs before the label review, 81.3%. On the 2,344 after, 84.0%. Same features, same classifier, same procedure, so the gain belongs to the clean-up alone.

**The challenge to expect:** "you removed hard photographs, so of course the score rose." The answer: 239 were flagged, 82 removed because they were genuinely not the dish, and **157 kept** because they were correct but difficult. Removing hard examples would make the test easier; removing wrong ones makes the measurement mean what it says.

## The 1% statistic

Food-101 (101 categories, 101,000 photographs, from ETH Zürich) and ISIA Food-500 (500 categories) are the datasets most food recognition work is built on. African dishes are about 1% and 4% of them, so the models in the literature have barely seen African food. **The gap is in the data, not the algorithms**, which is why this project spends its effort on the dataset rather than on inventing an architecture.

**Before submission:** pin a citation to this figure. It is discussed in the African food recognition literature, including Ataguba 2024. If no source can be pointed to, soften the claim to "African dishes are a very small fraction of the standard food datasets" and cite what can be defended.

## Comparing against the dataset author's model

The author of the Kaggle dataset published his own training notebook, which reached about 81–83%. **It is not a like-for-like comparison and should not be presented as one.** He covered 14 dishes to this project's nine, which is a harder task. He reported a validation score where this project reports a held-out test score, which is stricter. And he did not remove duplicates before splitting, which makes this project's number harder to achieve rather than easier.

Say it as a reference point, not a victory. The clean internal comparison is 81.3% → 84.0% from the label clean-up, where everything else was held fixed.

## Serving: why the model was converted

The trained model needs TensorFlow, about 600 MB of memory, more than a free hosting plan allows. The same network exported to ONNX gives identical answers on all 352 test photographs — 324 correct either way, matching to seven decimal places — while using 149 MB, answering in 61 milliseconds instead of about a second, and shrinking from 101 MB to 35 MB. The conversion script refuses to write the file if the outputs do not match, so this stays true after any retraining.
