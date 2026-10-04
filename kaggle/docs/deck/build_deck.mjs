/**
 * Builds the defense slide deck.
 *   node build_deck.mjs
 *
 * Follows the layout of the reference deck (16:9, Trebuchet MS, capitalised titles,
 * figure captions, slide numbers) with this project's own colours and diagrams.
 * Diagrams are real PowerPoint shapes, so they stay editable and never blur.
 */
import pptxgen from "pptxgenjs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, "../../..");
const img = (p) => path.join(ROOT, p);
const asset = (f) => path.join(here, "assets", f);

// Nigerian enamelware: deep green, cream, pepper red, palm gold. Same palette as the web app.
const POT = "10342C";
const CREAM = "F7F1E3";
const INK = "16211C";
const PEPPER = "C8452C";
const PALM = "E0A32E";
const MUTED = "5C6B61";
const RULE = "D8D2C2";

const FONT = "Trebuchet MS";
const W = 13.33;
const H = 7.5;

const pres = new pptxgen();
pres.defineLayout({ name: "WIDE", width: W, height: H });
pres.layout = "WIDE";
pres.author = "Nigerian Meals Image Recognition System";
pres.title = "Development of an Image Recognition System for Nigerian Meals";

/* Speaker notes: what to say, and the answer to the question each slide invites.
   They appear in PowerPoint's Presenter View; the audience never sees them. */
/* Speaker notes: what to say, and the answer to the question each slide invites.
   They appear in PowerPoint's Presenter View; the audience never sees them. */
const NOTES = {
  1: "Good morning. My name is Ruth Effiom Ene-Okon, matric number CSC/2018/077. My project is the development of an image recognition system for Nigerian meals, supervised by Dr. Lawal. The system I will show you names a Nigerian dish from a photograph.",
  2: "I will start with the problem and the scope, then related work, then how I built it, then the results and what the system still cannot do. Keep this slide short.",
  3: "Nigerian cuisine is wide and regional, and the same dish is cooked differently from one household to the next. Food recognition systems exist and people use them to track what they eat, but they were trained on Western food. Show one a bowl of ogbono and it answers with something European. My system is trained on Nigerian dishes: nine of them, 2,344 photographs, 92.1 per cent correct.\n\nIf asked why it matters: documenting dishes supports dietary records, research datasets, and the record of the cuisine itself. If Nigerian food is not in these systems, it is not in the data either.",
  4: "The core problem is representation in the data. Food-101 is the standard dataset in food recognition and African dishes are about one per cent of it; ISIA Food-500 about four per cent. A model built on those has barely seen African food. On top of that the dishes are genuinely hard to tell apart: ogbono, okra and egusi share colour and texture and are sometimes cooked together.",
  5: "The system recognises nine dishes, shown here with their photograph counts, from 445 for ogbono down to 90 for edikang ikong. It runs as a web application, so it opens in a phone browser and uses the camera.\n\nIf asked why only nine: five more dishes were in the raw data but each started with fewer than 100 photographs, from 97 down to 49, so I set them aside. Edikang ikong started at 107, just above my line, and cleaning reduced it to 90. It is my weakest dish and I list it as a limitation.",
  6: "The aim was a system that recognises Nigerian dishes from photographs through a web application. Four objectives: clean a dataset and design the system; train a model; build the application and connect it; measure with accuracy, precision, recall, F1 and a confusion matrix. All four are done.\n\nIf asked about the change from mobile: it was approved by my supervisor. It still runs on a phone and uses the camera, but needs no installation.",
  7: "Nandy and colleagues compared supervised models and showed how much preprocessing matters, but worked on general food. GaneshGaurava and colleagues put a CNN and an SVM behind a mobile app with calorie estimation, which is the shape of system I wanted, but no Nigerian dishes. Ajala and colleagues is the closest work: Nigerian indigenous food recognition with CNNs, but a small dataset and no application.",
  8: "Madhura and colleagues concluded that dataset diversity drives accuracy, which my own results support. Ataguba and colleagues is the strongest related work: deep learning on African food, Inception-v3 at 94.5 per cent accuracy and 87 per cent precision on Nigerian jollof, but pan-African and with no deployed system. The common gap: this work either skips Nigerian dishes or stops at the model.",
  9: "This is the whole method. 3,449 photographs across 14 dishes came in. Five dishes started below 100 photographs, so nine were kept, which is 3,144. Duplicate removal took out 718. A label check flagged 239, and after looking at each one I removed 82. That leaves 2,344. The split is 70 per cent training, 15 validation, 15 test.\n\nThe sentence that matters: the test photographs were used once, at the very end. That is what makes 92.1 per cent honest.\n\nThe model is a convolutional neural network and I used transfer learning. Rather than training from nothing, which needs millions of photographs, I started from EfficientNetV2-B2 already trained on ImageNet, 1.2 million general images. Training ran in two stages: first the pre-trained network is frozen and only the new nine-dish layer learns, because its starting values are random and its early corrections would damage the features I want to keep; then everything unlocks and fine-tunes with a learning rate ten times smaller.\n\nAugmentation means each photograph is randomly flipped, rotated, zoomed and brightened during training, so the model cannot memorise pictures. Class weights make the small dishes count for more. Early stopping halts training when the validation score stops improving. I also kept batch-normalisation layers frozen, because their statistics come from 1.2 million images and updating them on 1,640 would make them noisier.",
  10: "This is the part of the work I am most confident about. Three problems. Duplicates: 718 photographs, about one in five, the same picture repeated. That matters because if one copy is in training and another in test, the model is tested on what it memorised and the accuracy is not real, so duplicates were removed before splitting. Wrong labels: a cross-validated check flagged 239 photographs whose appearance disagreed with their label; I examined each and removed 82 that were raw ingredients, cooking steps, packaging, people, collages or simply a different dish. I kept the 157 that were correct but difficult, because removing hard examples would flatter my own results. The payoff is measured: 81.3 to 84.0 per cent from the label clean-up alone, with nothing else changed.\n\nIf asked what cross-validated means: the data is split into five parts, a simple model trains on four and judges the fifth, rotated five times, so every photograph is judged by a model that never saw it.",
  11: "The final dataset: 2,344 photographs, 1,640 training, 352 validation, 352 test, split so each dish keeps its proportion in every part. I also examined a second published dataset that appeared to add 1,546 photographs. 97.5 per cent of its files were byte-for-byte identical to files I already had, so it is largely a re-upload and I left it out.",
  12: "A photograph is taken or uploaded in the browser. The interface checks it is an image and not too large. It is prepared exactly as the training photographs were: straightened if the phone saved it sideways, converted to colour, shrunk. The model reads it twice, normally and mirrored, and averages the two. The answer is the dish, a confidence score and the next two guesses.\n\nThe point to land: preparation here is identical to preparation during training. If they differ, accuracy quietly drops and nothing warns you.",
  13: "This is the class diagram. The User takes or uploads a Photo. The Photo is checked and prepared, then read by the RecognitionModel, which holds the trained weights, the list of dishes and the input size of 260 pixels. It produces a Result: the dish, the confidence, the top three and whether the system is certain. Each Dish carries its name, ingredients, preparation steps and notes, which is what the application shows after recognition.",
  14: "This is the use-case diagram. The User can take or upload a photograph, view the result and confidence, view the ingredients and preparation, and view what is good about the dish. Inside the system, the photograph is validated and the dish is recognised; the recognition model is the second actor, since those two steps depend on it.",
  15: "This is the working system. On the laptop, egusi recognised at 96 per cent confidence in 128 milliseconds. On the phone the button opens the camera directly. Below the answer it shows the next two most likely dishes, and under 50 per cent confidence it says it is not sure rather than naming a dish it does not believe. Six sample dishes are built in for demonstrating indoors.\n\nThen demonstrate live if the laptop is ready. If anything fails, carry on with these screenshots.",
  16: "My supervisor asked what happens after detection, and this is the answer. Naming the dish is not the end of the task. Once a dish is recognised the application also shows what the dish is in a sentence, its ingredients, how it is prepared step by step, what is good about it nutritionally, and what it is usually served with. So the system identifies the meal and then tells you something useful about it.",
  17: "Four kinds of testing. Unit testing checks each part of the interface on its own: the health check, rejection of a file that is not an image, and the prediction route; three tests, all passing. Integration testing checks the website, the interface and the model working together. Functional or black-box testing runs each use case the way a user would, without looking at the code. Performance evaluation is the model measured on the 352 test photographs. The unit and integration tests run from one command in seconds, so they can be repeated after any change.",
  18: "On 352 photographs the model had never seen, it names the dish correctly 92.1 per cent of the time. The correct dish is in its top three answers 100 per cent of the time, which is why the application shows three. F1 averaged across the nine dishes is 0.92, precision 0.93. For context, the author of the dataset reported 81 to 83 per cent on his own model, and my first run before the clean-up reached 87.1 per cent.\n\nIf asked whether that comparison is fair: his model covered 14 dishes to my nine, and he reported validation accuracy where I report test accuracy, so I treat it as a reference point rather than a strict comparison.\n\nIf asked how exact: 324 correct out of 352, margin about plus or minus 2.8 points.",
  19: "Three models on exactly the same data. MobileNetV2, 2.3 million parameters, 89.8 per cent. EfficientNetV2-B0, 5.9 million, 89.2 per cent. EfficientNetV2-B2, 8.8 million at 260 pixels, 92.1 per cent. I selected B2 on the validation set, not the test set, so the test numbers stay honest.\n\nEach model runs at the input size it was designed and pre-trained for: 224 pixels for the first two, 260 for B2. If asked whether that makes the comparison unfair: it compares the models as they are meant to be used, and isolating resolution alone would be a sensible extension.\n\nNote that MobileNetV2 beats B0 on test but loses on validation. A one-point difference on 352 photographs is inside the noise; only the B2 gap is a real difference.",
  20: "Accuracy alone can hide a weak dish, so here is every dish separately. Jollof is strongest at 0.99 F1. Akara is weakest at 0.73 recall: of 22 akara photographs it found 16. Its precision is 1.00, so when it does say akara it is always right; it just misses some.\n\nPrecision is: when it says jollof, how often it is right. Recall is: of all the jollof photographs, how many it found. F1 combines the two and leans towards the worse of them, so a dish cannot look good by being cautious. I average across the nine dishes so the small dishes count as much as the large ones.",
  21: "Twenty-eight of 352 were wrong, and they cluster. Ogbono read as okra five times, okra as ogbono three times, egusi as ogbono five times: these are the draw soups, similar in colour and texture and sometimes cooked together. The other cluster is akara read as puff puff four times, both fried dough balls. In every one of these cases the correct dish was still in the top three.\n\nHow to read it: rows are the true dish, columns are what the system said. The diagonal is correct. Reading across a row shows what a dish was mistaken for; reading down a column shows what the system over-claimed. The ogbono column has the most strays, which is why its precision is lowest at 0.845.",
  22: "A fair challenge to any image model is whether it reads the food or the background. Grad-CAM colours the parts of the photograph that drove the answer, red being strongest. On the jollof the heat sits on the rice, on the egusi on the soup rather than the swallow beside it, on the akara on the fried balls. The model is looking at the food.",
  23: "One engineering problem worth reporting. The trained model needs TensorFlow, about 600 MB of memory, more than a free hosting plan allows. I exported the same network to ONNX, a portable model format, and checked it on all 352 test photographs: identical answers, 324 correct either way. Memory fell from 600 MB to 149 MB, answer time from about a second to 61 milliseconds, and the file from 101 MB to 35 MB.\n\nIf asked whether conversion changed the results: no, and I verified that rather than assuming it. The outputs match to seven decimal places.",
  24: "Six honest limitations. Nine dishes only. Edikang ikong has 90 photographs, so its score rests on 14 test photographs. The draw soups are confused about one time in ten. One dish per photograph. The photographs come from the internet rather than Nigerian kitchens, so the system has not been tested on everyday phone pictures. And a few collage images remain in the test set.\n\nIf asked how to fix the main one: photograph dishes locally, twenty to thirty per dish, and test on those.",
  25: "To conclude: a system that recognises nine Nigerian dishes has been built and measured, correct 92.1 per cent of the time on photographs it has never seen, with the correct dish in the top three every time. The dataset behind it was cleaned, documented and published, which I consider a contribution in itself. Further work: photograph dishes locally, add the dishes I dropped, recognise several dishes in one photograph, and estimate portions and calories.",
  26: "My references. Do not read them aloud. The links are clickable in both the PowerPoint and the PDF.",
  27: "Thank you. I am happy to take questions. Then stop talking; silence after a presentation is normal and it is not my job to fill it.",
};

let count = 0;

/** A content slide: cream ground, capitalised title, slide number. */
function slide(title, { dark = false, notes = "" } = {}) {
  const s = pres.addSlide();
  s.background = { color: dark ? POT : CREAM };
  if (title) {
    s.addText(title.toUpperCase(), {
      x: 0.6, y: 0.42, w: W - 1.2, h: 0.7, isTextBox: true, margin: 0,
      fontFace: FONT, fontSize: 30, bold: true, color: dark ? CREAM : POT, charSpacing: 0.5,
    });
  }
  count += 1;
  s.addText(String(count), {
    x: W - 0.95, y: H - 0.55, w: 0.5, h: 0.3, isTextBox: true, margin: 0,
    fontFace: FONT, fontSize: 11, color: dark ? "8FA396" : MUTED, align: "right",
  });
  s.addNotes(notes || NOTES[count] || "");
  return s;
}

/** Small bold label that sits above a diagram or figure, as in the reference deck. */
function label(s, text, { x = 0.7, y = 1.25, w = 6 } = {}) {
  s.addText(text.toUpperCase(), {
    x, y, w, h: 0.3, isTextBox: true, margin: 0,
    fontFace: FONT, fontSize: 14, bold: true, color: PEPPER, charSpacing: 0.4,
  });
}

/** "Figure 3: ..." caption. */
function caption(s, n, text, { x = 0.6, y = H - 0.95, w = W - 1.6 } = {}) {
  s.addText(
    [{ text: `Figure ${n}: `, options: { bold: true } }, { text }],
    { x, y, w, h: 0.35, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 13, color: MUTED }
  );
}

function body(s, lines, opts = {}) {
  const items = lines.map((t, i) => ({
    text: t,
    options: { bullet: { code: "2022" }, breakLine: i < lines.length - 1, paraSpaceAfter: 10 },
  }));
  s.addText(items, {
    x: 0.8, y: 1.6, w: W - 2.2, h: 4.6, isTextBox: true,
    fontFace: FONT, fontSize: 18, color: INK, lineSpacingMultiple: 1.15, ...opts,
  });
}

/** A rounded box in a diagram. */
function box(s, { x, y, w, h, text, fill = "FFFFFF", color = INK, line = RULE, size = 12, bold = false }) {
  s.addShape(pres.ShapeType.roundRect, {
    x, y, w, h, rectRadius: 0.08, fill: { color: fill }, line: { color: line, width: 1 },
  });
  s.addText(text, {
    x, y, w, h, isTextBox: true, margin: 0.06,
    fontFace: FONT, fontSize: size, bold, color, align: "center", valign: "middle",
  });
}

/** An arrow between two points. */
function arrow(s, x, y, w, h = 0) {
  s.addShape(pres.ShapeType.line, {
    x, y, w, h, line: { color: MUTED, width: 1.75, endArrowType: "triangle" },
  });
}

/** A large number with a caption under it. */
function stat(s, { x, y, w, value, caption: cap, color = PEPPER }) {
  s.addText(value, {
    x, y, w, h: 1.1, isTextBox: true, margin: 0,
    fontFace: FONT, fontSize: 54, bold: true, color, align: "center",
  });
  s.addText(cap, {
    x, y: y + 1.05, w, h: 0.8, isTextBox: true, margin: 0,
    fontFace: FONT, fontSize: 14, color: MUTED, align: "center",
  });
}

const tableStyle = {
  fontFace: FONT, fontSize: 14, color: INK, border: { type: "solid", pt: 0.5, color: RULE },
  align: "left", valign: "middle",
};
const head = (cells) => cells.map((text) => ({
  text, options: { bold: true, color: CREAM, fill: { color: POT }, fontSize: 13 },
}));

/* ------------------------------------------------------------------ 1. title */
{
  const s = pres.addSlide();
  s.background = { color: POT };
  s.addImage({ path: asset("title-jollof.jpg"), x: 7.33, y: 0, w: 6.0, h: H, sizing: { type: "cover", w: 6.0, h: H } });
  s.addText("Development of an Image Recognition System for Nigerian Meals", {
    x: 0.8, y: 1.5, w: 6.0, h: 2.6, isTextBox: true, margin: 0,
    fontFace: FONT, fontSize: 32, bold: true, color: CREAM, lineSpacingMultiple: 1.1,
  });
  s.addText("B.Sc. Computer Science · Final-year project defense", {
    x: 0.8, y: 4.2, w: 6.0, h: 0.4, isTextBox: true, margin: 0,
    fontFace: FONT, fontSize: 15, color: PALM,
  });
  s.addText("ENE-OKON, Ruth Effiom", {
    x: 0.8, y: 5.0, w: 6.0, h: 0.5, isTextBox: true, margin: 0,
    fontFace: FONT, fontSize: 22, bold: true, color: CREAM,
  });
  s.addText("CSC/2018/077", {
    x: 0.8, y: 5.52, w: 6.0, h: 0.4, isTextBox: true, margin: 0,
    fontFace: FONT, fontSize: 16, color: PALM,
  });
  s.addText("Supervised by Dr. A. R. Lawal", {
    x: 0.8, y: 6.1, w: 6.0, h: 0.4, isTextBox: true, margin: 0,
    fontFace: FONT, fontSize: 16, color: CREAM,
  });
  count += 1;
  s.addNotes(NOTES[1]);
}

/* ------------------------------------------------------------------ 2. outline */
{
  const s = slide("Presentation outline");
  const left = ["Introduction", "Statement of problem", "Scope of the project", "Aim and objectives", "Related works", "Methodology"];
  const right = ["The dataset", "System design", "Implementation", "Testing", "Results and evaluation", "Limitations and conclusion"];
  [left, right].forEach((col, c) => {
    col.forEach((text, i) => {
      const x = 1.1 + c * 5.9;
      const y = 1.75 + i * 0.78;
      s.addShape(pres.ShapeType.ellipse, { x, y, w: 0.42, h: 0.42, fill: { color: c ? PALM : PEPPER } });
      s.addText(String(c * 6 + i + 1), {
        x, y, w: 0.42, h: 0.42, isTextBox: true, margin: 0,
        fontFace: FONT, fontSize: 13, bold: true, color: "FFFFFF", align: "center", valign: "middle",
      });
      s.addText(text, {
        x: x + 0.62, y, w: 4.6, h: 0.42, isTextBox: true, margin: 0,
        fontFace: FONT, fontSize: 17, color: INK, valign: "middle",
      });
    });
  });
}

/* ------------------------------------------------------------------ 3. introduction */
{
  const s = slide("Introduction", { notes: "Nigerian cuisine is wide and regional; recognition systems are not built for it." });
  s.addText([
    { text: "Nigerian cuisine is wide and regional, and the same dish is cooked differently from one household to the next.", options: { breakLine: true, paraSpaceAfter: 14 } },
    { text: "Food recognition systems already help people identify meals, track what they eat and build food records.", options: { breakLine: true, paraSpaceAfter: 14 } },
    { text: "Those systems are trained on Western food. Shown a bowl of ogbono, they answer with something European or refuse.", options: { breakLine: true, paraSpaceAfter: 14 } },
    { text: "Recognising and recording Nigerian dishes supports dietary work, research datasets and the record of the cuisine itself." },
  ], { x: 0.8, y: 1.6, w: 7.0, h: 4.6, isTextBox: true, fontFace: FONT, fontSize: 17, color: INK, lineSpacingMultiple: 1.2 });
  s.addImage({ path: img("frontend/public/samples/egusi_soup.jpg"), x: 8.3, y: 1.6, w: 4.3, h: 3.2, sizing: { type: "cover", w: 4.3, h: 3.2 }, rounding: false });
  s.addText("Egusi soup, one of the nine dishes the system recognises", {
    x: 8.3, y: 4.9, w: 4.3, h: 0.5, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 12, color: MUTED,
  });
  const close = [["9", "dishes recognised"], ["2,344", "photographs trained on"], ["92.1%", "named correctly"]];
  close.forEach(([v, c], i) => {
    const x = 0.8 + i * 2.5;
    s.addText(v, { x: x + 0.1, y: 5.75, w: 2.3, h: 0.6, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 30, bold: true, color: PEPPER });
    s.addText(c, { x: x + 0.1, y: 6.35, w: 2.3, h: 0.4, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 13, color: MUTED });
  });
}

/* ------------------------------------------------------------------ 4. problem */
{
  const s = slide("Statement of problem");
  s.addText([
    { text: "Existing food recognition systems are built on datasets of Western dishes.", options: { bullet: { code: "2022" }, breakLine: true, paraSpaceAfter: 12 } },
    { text: "African dishes make up roughly 1% of Food-101 and 4% of ISIA Food-500, the datasets most of this work relies on.", options: { bullet: { code: "2022" }, breakLine: true, paraSpaceAfter: 12 } },
    { text: "There is no ready system that names a Nigerian dish from a photograph, so dishes go undocumented.", options: { bullet: { code: "2022" }, breakLine: true, paraSpaceAfter: 12 } },
    { text: "Dishes that look alike, such as ogbono, okra and egusi, make the task harder than general food recognition.", options: { bullet: { code: "2022" } } },
  ], { x: 0.8, y: 1.6, w: 7.3, h: 3.6, isTextBox: true, fontFace: FONT, fontSize: 17, color: INK, lineSpacingMultiple: 1.2 });
  s.addShape(pres.ShapeType.roundRect, { x: 8.7, y: 1.7, w: 3.9, h: 4.3, rectRadius: 0.1, fill: { color: POT } });
  s.addText("1%", { x: 8.7, y: 2.5, w: 3.9, h: 1.3, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 64, bold: true, color: PALM, align: "center" });
  s.addText("of Food-101, the standard food dataset, is African food", {
    x: 9.0, y: 3.8, w: 3.3, h: 1.0, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 15, color: CREAM, align: "center",
  });
  s.addText("About 4% of ISIA Food-500, the other standard dataset, is African food.", {
    x: 9.0, y: 4.9, w: 3.3, h: 0.9, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 13, color: PALM, align: "center",
  });
}

/* ------------------------------------------------------------------ 5. scope */
{
  const s = slide("Scope of the project");
  s.addText("The system recognises nine Nigerian dishes from a photograph, through a web application that works on a phone browser.", {
    x: 0.7, y: 1.3, w: 11.7, h: 0.6, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 17, color: INK,
  });
  const dishes = [
    ["jollof_rice", "Jollof rice", "339"],
    ["egusi_soup", "Egusi soup", "442"],
    ["okra_soup", "Okra soup", "393"],
    ["edikang_ikong", "Edikang Ikong", "90"],
    ["akara", "Akara", "147"],
    ["moi_moi", "Moi moi", "180"],
  ];
  dishes.forEach(([file, name, n], i) => {
    const x = 0.7 + (i % 3) * 4.1;
    const y = 2.05 + Math.floor(i / 3) * 2.3;
    s.addImage({ path: asset(`tile-${file}.jpg`), x, y, w: 3.7, h: 1.6, sizing: { type: "cover", w: 3.7, h: 1.6 } });
    s.addText(`${name} · ${n} photographs`, {
      x, y: y + 1.63, w: 3.7, h: 0.32, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 13, color: MUTED,
    });
  });
  s.addText("Also recognised: ogbono soup (445 photographs), ewedu soup (147) and puff puff (161).", {
    x: 0.7, y: 6.75, w: 11.9, h: 0.35, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 14, color: INK,
  });
}

/* ------------------------------------------------------------------ 6. aim and objectives */
{
  const s = slide("Aim and objectives");
  s.addText("Aim", { x: 0.8, y: 1.45, w: 4, h: 0.4, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 16, bold: true, color: PEPPER });
  s.addText("To build a system that recognises Nigerian dishes from photographs through a web application.", {
    x: 0.8, y: 1.85, w: 11.5, h: 0.6, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 19, color: INK,
  });
  const objectives = [
    "Assemble and clean a labelled dataset of Nigerian dish photographs, and design the system.",
    "Train a machine learning model that recognises those dishes.",
    "Build a web application and connect it to the model.",
    "Measure performance using accuracy, precision, recall, F1-score and a confusion matrix.",
  ];
  s.addText("Objectives", { x: 0.8, y: 2.8, w: 4, h: 0.4, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 16, bold: true, color: PEPPER });
  objectives.forEach((text, i) => {
    const y = 3.3 + i * 0.95;
    s.addShape(pres.ShapeType.ellipse, { x: 0.85, y, w: 0.5, h: 0.5, fill: { color: POT } });
    s.addText(["i", "ii", "iii", "iv"][i], {
      x: 0.85, y, w: 0.5, h: 0.5, isTextBox: true, margin: 0,
      fontFace: FONT, fontSize: 13, bold: true, color: CREAM, align: "center", valign: "middle",
    });
    s.addText(text, { x: 1.6, y, w: 10.8, h: 0.5, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 17, color: INK, valign: "middle" });
  });
}

/* ------------------------------------------------------------------ 7-8. related works */
{
  const s = slide("Related works (1 of 2)");
  const rows = [
    head(["Study", "What was done", "What was missing"]),
    [{ text: "Nandy et al. (2024)", options: { hyperlink: { url: "https://www.researchgate.net/publication/381107083_The_Food_Recognition_Using_Supervised_Machine_Learning", tooltip: "Open the paper" }, color: "1F5E4C", underline: true } }, "Compared supervised learning models for food recognition, with careful feature extraction and preprocessing.", "Trained on general food, not Nigerian dishes."],
    ["GaneshGaurava et al. (2021)", "CNN and SVM behind a mobile app that recognises food and estimates calories.", "Dish list does not cover Nigerian meals."],
    [{ text: "Ajala et al. (2020)", options: { hyperlink: { url: "https://ijournals.in/ijshre-volume-8-issue-12/", tooltip: "Open the journal issue" }, color: "1F5E4C", underline: true } }, "Nigerian indigenous food recognition using CNNs on a curated dataset.", "Small dataset; no application for people to use."],
  ];
  s.addTable(rows, { x: 0.7, y: 1.5, w: W - 1.4, colW: [2.8, 5.2, 3.93], rowH: [0.45, 1.35, 1.35, 1.35], ...tableStyle });
  s.addText("Each of these studies trains a model and stops there. None of them publishes a cleaned Nigerian dataset, and none leaves behind something a person can use.", {
    x: 0.7, y: 6.1, w: W - 1.4, h: 0.6, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 15, color: INK,
  });
}
{
  const s = slide("Related works (2 of 2)");
  const rows = [
    head(["Study", "What was done", "What was missing"]),
    ["Madhura et al. (2022)", "Compared models and preprocessing methods, concluding that dataset diversity drives accuracy.", "Dataset quality discussed, not addressed."],
    [{ text: "Ataguba et al. (2024)", options: { hyperlink: { url: "https://onlinelibrary.wiley.com/doi/full/10.1155/2024/4443316", tooltip: "Open the paper" }, color: "1F5E4C", underline: true } }, "Deep learning for African food; Inception-v3 reached 94.5% accuracy, 87% precision on Nigerian jollof.", "Pan-African dish list; no deployed system."],
  ];
  s.addTable(rows, { x: 0.7, y: 1.5, w: W - 1.4, colW: [2.8, 5.2, 3.93], rowH: [0.45, 1.3, 1.3], ...tableStyle });
  s.addShape(pres.ShapeType.roundRect, { x: 0.7, y: 5.2, w: W - 1.4, h: 1.2, rectRadius: 0.1, fill: { color: "EFE8D8" }, line: { color: RULE, width: 1 } });
  s.addText("Common gap: the published work either skips Nigerian dishes or stops at the model. This project cleans a Nigerian dataset, compares models on it, and ships a working application.", {
    x: 1.0, y: 5.35, w: W - 2.0, h: 0.9, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 16, color: INK, valign: "middle",
  });
}

/* ------------------------------------------------------------------ 9. methodology, one slide */
{
  const s = slide("Methodology");
  label(s, "From raw photographs to a trained model");
  const steps = [
    ["3,449 raw\nphotographs", "14 dishes, scraped"],
    ["Keep nine\ndishes", "3,144 left"],
    ["Remove\nduplicates", "718 removed"],
    ["Check\nlabels", "239 flagged"],
    ["Review\nby hand", "82 removed"],
    ["2,344\nphotographs", "9 dishes"],
  ];
  steps.forEach(([title, sub], i) => {
    const x = 0.7 + i * 2.0;
    const last = i === steps.length - 1;
    box(s, { x, y: 1.6, w: 1.72, h: 0.95, text: title, fill: last ? POT : "FFFFFF", color: last ? CREAM : INK, size: 12, bold: true });
    s.addText(sub, { x, y: 2.6, w: 1.72, h: 0.4, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 10, color: MUTED, align: "center" });
    if (i < steps.length - 1) arrow(s, x + 1.75, 2.08, 0.2);
  });
  s.addText("Five dishes started with fewer than 100 photographs and were set aside. Split 70% training, 15% validation, 15% test; the test photographs are used once, at the end.", {
    x: 0.7, y: 3.0, w: 11.9, h: 0.5, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 13, color: MUTED,
  });

  label(s, "Training the model", { y: 3.6 });
  box(s, { x: 0.7, y: 3.95, w: 3.2, h: 1.0, text: "EfficientNetV2-B2\npre-trained on ImageNet", fill: "FFFFFF", size: 12 });
  arrow(s, 4.0, 4.45, 0.35);
  box(s, { x: 4.5, y: 3.95, w: 3.4, h: 1.0, text: "Stage 1: network frozen,\nonly the new nine-dish layer learns", fill: "FFFFFF", size: 12 });
  arrow(s, 8.0, 4.45, 0.35);
  box(s, { x: 8.5, y: 3.95, w: 4.1, h: 1.0, text: "Stage 2: whole network unlocked\nand fine-tuned gently", fill: POT, color: CREAM, size: 12 });

  const settings = [
    ["Optimiser", "Adam, learning rate 0.001 then 0.0001"],
    ["Loss", "Categorical cross-entropy with label smoothing"],
    ["Augmentation", "Random flip, rotation, zoom, brightness and contrast"],
    ["Guards", "Dropout, class weights, early stopping on the validation set"],
    ["Evaluation", "Accuracy, precision, recall, F1-score, top-3 accuracy, confusion matrix, Grad-CAM"],
  ];
  settings.forEach(([k, v], i) => {
    const y = 5.15 + i * 0.4;
    s.addText(k, { x: 0.8, y, w: 2.3, h: 0.35, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 13, bold: true, color: PEPPER, valign: "middle" });
    s.addText(v, { x: 3.2, y, w: 9.3, h: 0.35, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 13, color: INK, valign: "middle" });
  });
  caption(s, 1, "Dataset preparation and training", { x: 8.3, y: 3.55, w: 4.3 });
}

/* ------------------------------------------------------------------ 10. the dataset problem */
{
  const s = slide("The dataset, and what was wrong with it", { notes: "This is the methodological contribution: the raw dataset was not usable as downloaded." });
  s.addText("The public dataset could not be used as downloaded. Three problems were found and fixed before any training.", {
    x: 0.8, y: 1.3, w: 11.7, h: 0.5, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 17, color: INK,
  });
  stat(s, { x: 0.8, y: 2.1, w: 3.6, value: "718", caption: "duplicate photographs removed, about 21% of the dataset" });
  stat(s, { x: 4.9, y: 2.1, w: 3.6, value: "82", caption: "wrongly labelled photographs removed after review by hand", color: POT });
  stat(s, { x: 9.0, y: 2.1, w: 3.6, value: "+2.7", caption: "points of accuracy gained from the label clean-up alone", color: PALM });
  s.addText([
    { text: "Why duplicates matter: ", options: { bold: true } },
    { text: "scraped collections repeat the same picture. If one copy lands in training and another in the test set, the model is tested on something it has already learned, and the reported accuracy is higher than the truth. Duplicates were removed before splitting.", },
  ], { x: 0.8, y: 4.4, w: 11.7, h: 0.9, isTextBox: true, fontFace: FONT, fontSize: 16, color: INK, lineSpacingMultiple: 1.15 });
  s.addText([
    { text: "Finding wrong labels: ", options: { bold: true } },
    { text: "a cross-validated check flagged 239 photographs whose appearance disagreed with their label. Each was examined by hand; 82 were raw ingredients, cooking steps, packaging, people, collages or simply the wrong dish.", },
  ], { x: 0.8, y: 5.4, w: 11.7, h: 0.9, isTextBox: true, fontFace: FONT, fontSize: 16, color: INK, lineSpacingMultiple: 1.15 });
}

/* ------------------------------------------------------------------ 11. dataset table */
{
  const s = slide("The dataset");
  label(s, "Final dataset, after cleaning");
  const rows = [
    head(["Dish", "Training", "Validation", "Test", "Total"]),
    ...[["Ogbono soup", 311, 67, 67, 445], ["Egusi soup", 309, 67, 66, 442], ["Okra soup", 275, 59, 59, 393],
        ["Jollof rice", 237, 51, 51, 339], ["Moi moi", 126, 27, 27, 180], ["Puff puff", 113, 24, 24, 161],
        ["Akara", 103, 22, 22, 147], ["Ewedu soup", 103, 22, 22, 147], ["Edikang Ikong", 63, 13, 14, 90]]
      .map((r) => r.map((c) => String(c))),
    [{ text: "Total", options: { bold: true } }, ...["1,640", "352", "352", "2,344"].map((t) => ({ text: t, options: { bold: true } }))],
  ];
  s.addTable(rows, { x: 0.7, y: 1.65, w: 7.6, colW: [2.6, 1.3, 1.4, 1.1, 1.2], rowH: 0.4, ...tableStyle });
  s.addShape(pres.ShapeType.roundRect, { x: 8.6, y: 1.65, w: 4.0, h: 2.3, rectRadius: 0.1, fill: { color: "EFE8D8" }, line: { color: RULE, width: 1 } });
  s.addText([
    { text: "A second dataset was checked and rejected.", options: { bold: true, breakLine: true, paraSpaceAfter: 8 } },
    { text: "A ", options: {} },
    { text: "published collection", options: { hyperlink: { url: "https://doi.org/10.17632/2vktdxfxv7.2", tooltip: "Mendeley Data, DOI 10.17632/2vktdxfxv7.2" }, color: PEPPER, underline: true } },
    { text: " appeared to add 1,546 photographs. On inspection, 97.5% of its files were identical to files already in the first dataset: it is largely a re-upload." },
  ], { x: 8.85, y: 1.85, w: 3.5, h: 2.0, isTextBox: true, fontFace: FONT, fontSize: 14, color: INK, lineSpacingMultiple: 1.15 });
  s.addText([
    { text: "Source: ", options: { bold: true } },
    { text: "Nigeria Food AI Dataset (Kaggle)", options: { hyperlink: { url: "https://www.kaggle.com/datasets/elinteerie/nigeria-food-ai-dataset", tooltip: "Open the dataset on Kaggle" }, color: PEPPER, underline: true } },
    { text: ". Five further dishes were dropped because fewer than 100 usable photographs remained, too few to learn from." },
  ], { x: 8.6, y: 4.2, w: 4.0, h: 1.6, isTextBox: true, fontFace: FONT, fontSize: 14, color: MUTED, lineSpacingMultiple: 1.15 });
  caption(s, 2, "Photograph counts per dish and per split");
}

/* ------------------------------------------------------------------ 13. system design */
{
  const s = slide("System design");
  label(s, "How a photograph becomes an answer");
  const steps = [
    ["Browser", "photograph taken\nor uploaded"],
    ["Checks", "type, size,\nreadable"],
    ["Preparation", "straighten, colour,\nshrink"],
    ["Model", "photograph and\nits mirror"],
    ["Answer", "dish, confidence,\ntop three"],
  ];
  steps.forEach(([title, sub], i) => {
    const x = 0.7 + i * 2.45;
    box(s, { x, y: 1.95, w: 2.15, h: 0.95, text: title, fill: i === 3 ? POT : "FFFFFF", color: i === 3 ? CREAM : INK, size: 14, bold: true });
    s.addText(sub, { x, y: 2.95, w: 2.15, h: 0.55, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 11, color: MUTED, align: "center" });
    if (i < steps.length - 1) arrow(s, x + 2.18, 2.42, 0.22);
  });
  const parts = [
    head(["Part", "Built with", "Responsibility"]),
    ["Website", "React", "Takes or uploads a photograph; shows the dish, the confidence and the next two guesses"],
    ["Application programming interface", "FastAPI (Python)", "Checks the upload, prepares the photograph, runs the model, returns the answer"],
    ["Model", "EfficientNetV2-B2 via ONNX Runtime", "Turns a photograph into nine probabilities"],
  ];
  s.addTable(parts, { x: 0.7, y: 4.1, w: W - 1.4, colW: [3.0, 3.2, 5.73], rowH: [0.4, 0.7, 0.7, 0.55], ...tableStyle, fontSize: 13 });
  caption(s, 3, "System architecture", { y: 3.52 });
}

/* ------------------------------------------------------------------ class diagram */
{
  const s = slide("System design (cont'd)");
  label(s, "Class diagram");

  const umlBox = (x, y, w, name, attrs, methods) => {
    const headH = 0.42, attrH = 0.26 * attrs.length + 0.16, methH = 0.26 * methods.length + 0.16;
    s.addShape(pres.ShapeType.rect, { x, y, w, h: headH + attrH + methH, fill: { color: "FFFFFF" }, line: { color: POT, width: 1.25 } });
    s.addShape(pres.ShapeType.line, { x, y: y + headH, w, h: 0, line: { color: POT, width: 1 } });
    s.addShape(pres.ShapeType.line, { x, y: y + headH + attrH, w, h: 0, line: { color: POT, width: 1 } });
    s.addText(name, { x, y, w, h: headH, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 13, bold: true, color: POT, align: "center", valign: "middle" });
    s.addText(attrs.map((t, i) => ({ text: t, options: { breakLine: i < attrs.length - 1 } })), {
      x: x + 0.12, y: y + headH + 0.06, w: w - 0.24, h: attrH, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 10.5, color: INK,
    });
    s.addText(methods.map((t, i) => ({ text: t, options: { breakLine: i < methods.length - 1 } })), {
      x: x + 0.12, y: y + headH + attrH + 0.06, w: w - 0.24, h: methH, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 10.5, color: INK,
    });
  };

  umlBox(0.7, 1.7, 2.7, "User", ["- sessionId: String"], ["+ takePhoto()", "+ uploadPhoto()", "+ viewDish()"]);
  umlBox(4.2, 1.7, 3.0, "Photo", ["- file: Image", "- width, height: int", "- format: String"], ["+ isValid(): boolean", "+ prepare(): Array"]);
  umlBox(8.0, 1.7, 3.3, "RecognitionModel", ["- weights: File", "- labels: List<Dish>", "- inputSize: int = 260"], ["+ predict(Array): Result"]);
  umlBox(4.2, 4.3, 3.0, "Result", ["- dish: Dish", "- confidence: float", "- top3: List<Dish>", "- certain: boolean"], ["+ isCertain(): boolean"]);
  umlBox(8.0, 4.3, 3.3, "Dish", ["- id, name: String", "- ingredients: List<String>", "- preparation: List<String>", "- goodToKnow: List<String>"], ["+ details(): DishInfo"]);

  const link = (x1, y1, x2, y2, text) => {
    s.addShape(pres.ShapeType.line, { x: x1, y: y1, w: x2 - x1, h: y2 - y1, line: { color: MUTED, width: 1.25, endArrowType: "triangle" } });
    if (text) s.addText(text, { x: Math.min(x1, x2), y: Math.min(y1, y2) - 0.28, w: Math.abs(x2 - x1) || 1.4, h: 0.26, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 10, color: MUTED, align: "center" });
  };
  link(3.4, 2.5, 4.2, 2.5, "takes");
  link(7.2, 2.5, 8.0, 2.5, "is read by");
  link(9.6, 3.4, 9.6, 4.3, "describes");
  link(7.2, 5.1, 8.0, 5.1, "names");
  link(5.7, 3.4, 5.7, 4.3, "produces");

  caption(s, 4, "Class diagram for the Nigerian meals recognition system");
}

/* ------------------------------------------------------------------ use case diagram */
{
  const s = slide("System design (cont'd)");
  label(s, "Use-case diagram");

  // the person on the left
  const figX = 1.5, figY = 3.0;
  s.addShape(pres.ShapeType.ellipse, { x: figX, y: figY, w: 0.5, h: 0.5, fill: { color: "FFFFFF" }, line: { color: POT, width: 1.5 } });
  s.addShape(pres.ShapeType.line, { x: figX + 0.25, y: figY + 0.5, w: 0, h: 0.8, line: { color: POT, width: 1.5 } });
  s.addShape(pres.ShapeType.line, { x: figX - 0.15, y: figY + 0.75, w: 0.8, h: 0, line: { color: POT, width: 1.5 } });
  s.addShape(pres.ShapeType.line, { x: figX + 0.25, y: figY + 1.3, w: -0.35, h: 0.6, line: { color: POT, width: 1.5 } });
  s.addShape(pres.ShapeType.line, { x: figX + 0.25, y: figY + 1.3, w: 0.35, h: 0.6, line: { color: POT, width: 1.5 } });
  s.addText("User", { x: figX - 0.5, y: figY + 2.0, w: 1.5, h: 0.3, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 14, bold: true, color: INK, align: "center" });

  // the system boundary
  s.addShape(pres.ShapeType.rect, { x: 4.0, y: 1.6, w: 5.6, h: 5.0, fill: { color: "FFFFFF" }, line: { color: POT, width: 1.25 } });
  s.addText("Nigerian Meals Recognition System", { x: 4.0, y: 1.75, w: 5.6, h: 0.3, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 12, bold: true, color: POT, align: "center" });

  const cases = ["Take or upload a photograph", "Validate the photograph", "Recognise the dish", "View the result and confidence", "View ingredients and preparation", "View what is good about the dish"];
  cases.forEach((text, i) => {
    const y = 2.3 + i * 0.68;
    s.addShape(pres.ShapeType.ellipse, { x: 4.35, y, w: 4.9, h: 0.56, fill: { color: "EFE8D8" }, line: { color: RULE, width: 1 } });
    s.addText(text, { x: 4.35, y, w: 4.9, h: 0.56, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 12, color: INK, align: "center", valign: "middle" });
    if (i === 0 || i === 3 || i === 4 || i === 5) {
      s.addShape(pres.ShapeType.line, { x: 2.1, y: figY + 0.75, w: 2.25, h: y + 0.28 - (figY + 0.75), line: { color: MUTED, width: 1 } });
    }
  });

  // the model, on the right
  s.addShape(pres.ShapeType.ellipse, { x: 10.5, y: 3.4, w: 0.5, h: 0.5, fill: { color: "FFFFFF" }, line: { color: POT, width: 1.5 } });
  s.addShape(pres.ShapeType.line, { x: 10.75, y: 3.9, w: 0, h: 0.8, line: { color: POT, width: 1.5 } });
  s.addShape(pres.ShapeType.line, { x: 10.35, y: 4.15, w: 0.8, h: 0, line: { color: POT, width: 1.5 } });
  s.addShape(pres.ShapeType.line, { x: 10.75, y: 4.7, w: -0.35, h: 0.6, line: { color: POT, width: 1.5 } });
  s.addShape(pres.ShapeType.line, { x: 10.75, y: 4.7, w: 0.35, h: 0.6, line: { color: POT, width: 1.5 } });
  s.addText("Recognition model", { x: 9.9, y: 5.4, w: 2.2, h: 0.3, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 14, bold: true, color: INK, align: "center" });
  s.addShape(pres.ShapeType.line, { x: 9.25, y: 3.26, w: 1.25, h: 0.89, line: { color: MUTED, width: 1 } });   // validate
  s.addShape(pres.ShapeType.line, { x: 9.25, y: 3.94, w: 1.25, h: 0.21, line: { color: MUTED, width: 1 } });   // recognise

  caption(s, 5, "Use-case diagram for the Nigerian meals recognition system");
}

/* ------------------------------------------------------------------ 14. implementation */
{
  const s = slide("System implementation");
  label(s, "The web application");
  s.addImage({ path: asset("app-desktop.png"), x: 0.7, y: 1.55, w: 4.3, h: 4.9, sizing: { type: "contain", w: 4.3, h: 4.9 } });
  s.addImage({ path: asset("app-phone.png"), x: 5.4, y: 1.55, w: 2.6, h: 4.9, sizing: { type: "contain", w: 2.6, h: 4.9 } });
  s.addText([
    { text: "What a person does", options: { bold: true, breakLine: true, paraSpaceAfter: 10 } },
    { text: "Take a photograph with the phone camera, or upload one. Six sample dishes are built in for demonstrating indoors.", options: { breakLine: true, paraSpaceAfter: 10 } },
    { text: "What comes back", options: { bold: true, breakLine: true, paraSpaceAfter: 10 } },
    { text: "The dish name, how confident the system is, and the next two most likely dishes. Below 50% confidence it says so rather than guessing aloud.", options: { breakLine: true, paraSpaceAfter: 10 } },
    { text: "Where it runs", options: { bold: true, breakLine: true, paraSpaceAfter: 10 } },
    { text: "Any phone or laptop browser. The answer takes under a second." },
  ], { x: 8.5, y: 1.6, w: 4.1, h: 4.7, isTextBox: true, fontFace: FONT, fontSize: 14, color: INK, lineSpacingMultiple: 1.15 });
  caption(s, 6, "The web application on a laptop and on a phone", { w: 8, y: H - 0.75 });
}

/* ------------------------------------------------------------------ after recognition */
{
  const s = slide("System implementation (cont'd)");
  label(s, "After the dish is recognised");
  s.addImage({ path: asset("detail-ingredients.png"), x: 0.7, y: 1.6, w: 5.0, h: 4.6, sizing: { type: "contain", w: 5.0, h: 4.6 } });
  s.addImage({ path: asset("detail-method.png"), x: 6.0, y: 1.6, w: 5.0, h: 4.6, sizing: { type: "contain", w: 5.0, h: 4.6 } });
  s.addText([
    { text: "Naming the dish is not the end of the task. Once the system recognises a dish it also shows:", options: { breakLine: true, paraSpaceAfter: 12 } },
    { text: "what the dish is, in a sentence", options: { bullet: { code: "2022" }, breakLine: true, paraSpaceAfter: 8 } },
    { text: "its ingredients", options: { bullet: { code: "2022" }, breakLine: true, paraSpaceAfter: 8 } },
    { text: "how it is prepared, step by step", options: { bullet: { code: "2022" }, breakLine: true, paraSpaceAfter: 8 } },
    { text: "what is good about it nutritionally", options: { bullet: { code: "2022" }, breakLine: true, paraSpaceAfter: 8 } },
    { text: "what it is usually served with", options: { bullet: { code: "2022" } } },
  ], { x: 11.2, y: 1.6, w: 1.5, h: 4.6, isTextBox: true, fontFace: FONT, fontSize: 11, color: INK, lineSpacingMultiple: 1.1 });
  caption(s, 7, "Ingredients and preparation shown after recognition", { w: 10 });
}

/* ------------------------------------------------------------------ testing */
{
  const s = slide("Testing");
  label(s, "How the system was tested");
  const rows = [
    head(["Type of testing", "What was tested", "Result"]),
    ["Unit testing", "Each part of the interface on its own: the health check, rejection of a file that is not an image, and the prediction route.", "3 of 3 pass"],
    ["Integration testing", "The website, the interface and the model working together: a photograph sent from the browser returns a named dish.", "Pass"],
    ["Functional (black-box) testing", "Each use case run as a user would: take a photograph, upload a photograph, read the result, open ingredients and preparation.", "Pass"],
    ["Performance evaluation", "The model measured on 352 test photographs with accuracy, precision, recall, F1-score, top-3 accuracy and a confusion matrix.", "92.1% accuracy"],
  ];
  s.addTable(rows, { x: 0.7, y: 1.6, w: W - 1.4, colW: [2.9, 7.0, 2.03], rowH: [0.4, 1.0, 0.9, 1.0, 0.9], ...tableStyle, fontSize: 13 });
  s.addText("Unit and integration tests run from one command and complete in seconds, so they can be repeated after any change.", {
    x: 0.7, y: 6.1, w: W - 1.4, h: 0.4, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 14, color: MUTED,
  });
}

/* ------------------------------------------------------------------ 15. results headline */
{
  const s = slide("Results and evaluation", { dark: true });
  s.addText("Measured on 352 photographs the model had never seen", {
    x: 0.8, y: 1.35, w: 11.7, h: 0.5, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 17, color: CREAM,
  });
  s.addText("92.1%", { x: 0.8, y: 2.1, w: 6.0, h: 2.2, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 110, bold: true, color: PALM });
  s.addText("of photographs are named correctly", {
    x: 0.9, y: 4.25, w: 6.0, h: 0.5, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 19, color: CREAM,
  });
  const marks = [["100%", "the correct dish is among the top three answers"], ["0.92", "F1-score averaged across the nine dishes"], ["0.93", "precision averaged across the nine dishes"]];
  marks.forEach(([v, c], i) => {
    const y = 2.15 + i * 1.05;
    s.addText(v, { x: 7.6, y, w: 1.8, h: 0.7, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 32, bold: true, color: CREAM });
    s.addText(c, { x: 9.5, y: y + 0.05, w: 3.2, h: 0.85, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 14, color: "CFDCD3" });
  });
  s.addShape(pres.ShapeType.line, { x: 0.8, y: 5.5, w: 11.7, h: 0, line: { color: "2A4D43", width: 1 } });
  const bench = [["81-83%", "the dataset author's own model"], ["87.1%", "this project before the dataset was cleaned"], ["92.1%", "this project, final"]];
  bench.forEach(([v, c], i) => {
    const x = 0.8 + i * 4.0;
    s.addText(v, { x, y: 5.75, w: 3.6, h: 0.6, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 26, bold: true, color: i === 2 ? PALM : CREAM });
    s.addText(c, { x, y: 6.35, w: 3.6, h: 0.5, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 13, color: "CFDCD3" });
  });
}

/* ------------------------------------------------------------------ 16. model comparison */
{
  const s = slide("Results and evaluation (cont'd)");
  label(s, "Three models compared on the same data");
  const rows = [
    head(["", "MobileNetV2", "EfficientNetV2-B0", "EfficientNetV2-B2"]),
    ["Input size", "224 px", "224 px", "260 px"],
    ["Parameters", "2.27 million", "5.93 million", "8.78 million"],
    ["Validation accuracy", "89.5%", "90.9%", "91.8%"],
    ["Test accuracy", "89.8%", "89.2%", "92.1%"],
    ["Correct dish in top three", "98.9%", "99.7%", "100%"],
    ["F1-score (average)", "0.900", "0.896", "0.920"],
    ["Time per photograph", "5.7 ms", "9.0 ms", "13.3 ms"],
  ];
  s.addTable(rows, { x: 0.7, y: 1.65, w: W - 1.4, colW: [3.5, 2.8, 3.0, 2.63], rowH: 0.45, ...tableStyle });
  s.addText("EfficientNetV2-B2 was selected on the validation set, so the test set stayed untouched until the end. Its margin on 352 photographs is about ±2.8 points.", {
    x: 0.7, y: 5.55, w: W - 1.4, h: 0.6, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 15, color: INK,
  });
  caption(s, 8, "Comparison of the three models");
}

/* ------------------------------------------------------------------ 17. per-dish */
{
  const s = slide("Results and evaluation (cont'd)");
  label(s, "Performance for each dish");
  const rows = [
    head(["Dish", "Precision", "Recall", "F1-score", "Test photographs"]),
    ...[["Jollof rice", "1.000", "0.980", "0.990", "51"], ["Moi moi", "0.964", "1.000", "0.982", "27"],
        ["Ewedu soup", "0.955", "0.955", "0.955", "22"], ["Egusi soup", "0.938", "0.909", "0.923", "66"],
        ["Puff puff", "0.857", "1.000", "0.923", "24"], ["Okra soup", "0.900", "0.915", "0.908", "59"],
        ["Edikang Ikong", "0.923", "0.857", "0.889", "14"], ["Ogbono soup", "0.845", "0.896", "0.870", "67"],
        ["Akara", "1.000", "0.727", "0.842", "22"]],
    [{ text: "Average", options: { bold: true } }, ...["0.931", "0.915", "0.920", "352"].map((t) => ({ text: t, options: { bold: true } }))],
  ];
  s.addTable(rows, { x: 0.7, y: 1.65, w: 8.0, colW: [2.4, 1.35, 1.15, 1.3, 1.8], rowH: 0.42, ...tableStyle });
  s.addText([
    { text: "Precision", options: { bold: true, breakLine: true } },
    { text: "When the system says \"jollof rice\", how often it is right.", options: { breakLine: true, paraSpaceAfter: 14 } },
    { text: "Recall", options: { bold: true, breakLine: true } },
    { text: "Of all the jollof photographs, how many it found.", options: { breakLine: true, paraSpaceAfter: 14 } },
    { text: "F1-score", options: { bold: true, breakLine: true } },
    { text: "The two balanced into one number, so a dish cannot look good by being cautious." },
  ], { x: 8.9, y: 1.7, w: 3.7, h: 4.0, isTextBox: true, fontFace: FONT, fontSize: 14, color: INK, lineSpacingMultiple: 1.2 });
  caption(s, 9, "Precision, recall and F1-score for each dish");
}

/* ------------------------------------------------------------------ 18. confusion matrix */
{
  const s = slide("Results and evaluation (cont'd)");
  label(s, "Where the system makes mistakes");
  s.addShape(pres.ShapeType.roundRect, { x: 0.7, y: 1.55, w: 5.6, h: 5.0, rectRadius: 0.06, fill: { color: "FFFFFF" }, line: { color: RULE, width: 1 } });
  s.addImage({ path: img("kaggle/results/EfficientNetV2B2/confusion_matrix.png"), x: 0.85, y: 1.65, w: 5.3, h: 4.8, sizing: { type: "contain", w: 5.3, h: 4.8 } });
  s.addText([
    { text: "28 of 352 photographs were named wrongly, and they fall into two groups.", options: { breakLine: true, paraSpaceAfter: 14 } },
    { text: "The draw soups", options: { bold: true, breakLine: true } },
    { text: "Ogbono read as okra (5), okra as ogbono (3), egusi as ogbono (5). These soups share colour and texture, and are sometimes cooked together.", options: { breakLine: true, paraSpaceAfter: 14 } },
    { text: "The fried snacks", options: { bold: true, breakLine: true } },
    { text: "Akara read as puff puff (4). Both are fried dough balls of similar colour and shape.", options: { breakLine: true, paraSpaceAfter: 14 } },
    { text: "These are the same confusions a person makes from a photograph alone, and the correct dish still appears in the top three answers every time." },
  ], { x: 6.5, y: 1.6, w: 6.1, h: 4.8, isTextBox: true, fontFace: FONT, fontSize: 15, color: INK, lineSpacingMultiple: 1.2 });
  caption(s, 10, "Confusion matrix on the test set", { w: 5.6 });
}

/* ------------------------------------------------------------------ 19. grad-cam */
{
  const s = slide("Results and evaluation (cont'd)");
  label(s, "What the model looks at");
  s.addText("A fair question is whether the model reads the food or the background. Grad-CAM colours the parts of a photograph that drove the answer: red means that area mattered most. Across all nine dishes the hot areas sit on the food itself, not on plates, cutlery or surroundings.", {
    x: 0.7, y: 1.72, w: 11.9, h: 0.8, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 16, color: INK, lineSpacingMultiple: 1.15,
  });
  s.addShape(pres.ShapeType.roundRect, { x: 1.5, y: 2.6, w: 10.3, h: 3.8, rectRadius: 0.06, fill: { color: "FFFFFF" }, line: { color: RULE, width: 1 } });
  s.addImage({ path: asset("gradcam-strip.png"), x: 1.65, y: 2.7, w: 10.0, h: 3.6, sizing: { type: "contain", w: 10.0, h: 3.6 } });
  caption(s, 11, "Grad-CAM heatmaps: each photograph above the area the model used", { x: 1.5, w: 9 });
}

/* ------------------------------------------------------------------ 20. deployment */
{
  const s = slide("System implementation (cont'd)");
  label(s, "Making the model small enough to host");
  s.addText("The trained model needs TensorFlow, which uses about 600 MB of memory: more than a free hosting plan allows. The same network was exported to ONNX, a portable model format, and checked to give the same answers on all 352 test photographs.", {
    x: 0.7, y: 1.75, w: 11.9, h: 0.8, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 16, color: INK, lineSpacingMultiple: 1.15,
  });
  const rows = [
    head(["", "TensorFlow", "ONNX Runtime"]),
    ["Correct on the test set", "324 of 352", "324 of 352, identical"],
    ["Memory used", "600 MB", "149 MB"],
    ["Time per photograph (laptop)", "about 1,000 ms", "61 ms"],
    ["Size of the model file", "101 MB", "35 MB"],
  ];
  s.addTable(rows, { x: 0.7, y: 2.7, w: 7.6, colW: [3.4, 2.1, 2.1], rowH: 0.5, ...tableStyle });
  s.addText([
    { text: "Why this matters: ", options: { bold: true } },
    { text: "the model now answers in about 60 milliseconds instead of a second, runs within the memory a free hosting plan allows, and can be downloaded in a third of the space, all without changing a single answer it gives." },
  ], { x: 0.7, y: 5.2, w: 7.6, h: 1.2, isTextBox: true, fontFace: FONT, fontSize: 15, color: INK, lineSpacingMultiple: 1.15 });
  box(s, { x: 8.7, y: 2.8, w: 3.9, h: 0.8, text: "Website (React)", fill: "FFFFFF", size: 14, bold: true });
  arrow(s, 10.65, 3.65, 0, 0.5);
  box(s, { x: 8.7, y: 4.2, w: 3.9, h: 0.8, text: "Interface (FastAPI)", fill: "FFFFFF", size: 14, bold: true });
  arrow(s, 10.65, 5.05, 0, 0.5);
  box(s, { x: 8.7, y: 5.6, w: 3.9, h: 0.8, text: "Model (35 MB, ONNX)", fill: POT, color: CREAM, size: 14, bold: true });
  caption(s, 12, "Serving arrangement", { x: 8.7, w: 3.9 });
}

/* ------------------------------------------------------------------ 21. limitations */
{
  const s = slide("Limitations");
  body(s, [
    "The system knows nine dishes. It names only what it was taught, and answers for anything else will be wrong.",
    "Edikang Ikong has 90 photographs, fewer than the others, so its score rests on 14 test photographs.",
    "Dishes that look alike, particularly ogbono, okra and egusi, are confused about one time in ten.",
    "One dish per photograph. A tray holding several dishes returns only the main one.",
    "The photographs come from the internet rather than from Nigerian kitchens, so the system has not yet been tested on everyday phone photographs.",
    "A small number of collage images remain in the test set, which the review did not catch.",
  ], { fontSize: 18, y: 1.45, h: 5.4, lineSpacingMultiple: 1.2 });
}

/* ------------------------------------------------------------------ 22. conclusion */
{
  const s = slide("Conclusion and further work", { dark: true });
  s.addText([
    { text: "A system that recognises nine Nigerian dishes from a photograph has been built and measured. It is correct 92.1% of the time on photographs it has never seen, and the correct dish is among its top three answers every time.", options: { breakLine: true, paraSpaceAfter: 16 } },
    { text: "The dataset behind it was cleaned, documented and published, which is a contribution in itself: 718 duplicates and 82 wrongly labelled photographs were removed, and a second public dataset was examined and rejected as a near-copy.", options: { breakLine: true, paraSpaceAfter: 16 } },
    { text: "The model is served through a web application that runs on an ordinary phone browser." },
  ], { x: 0.8, y: 1.5, w: 7.2, h: 4.2, isTextBox: true, fontFace: FONT, fontSize: 17, color: CREAM, lineSpacingMultiple: 1.25 });
  s.addText("Further work", { x: 8.6, y: 1.5, w: 4, h: 0.4, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 16, bold: true, color: PALM });
  s.addText([
    { text: "Photograph dishes locally, in kitchens and bukas, and test the system on them.", options: { bullet: { code: "2022" }, breakLine: true, paraSpaceAfter: 12 } },
    { text: "Add the dishes that were dropped, once enough photographs exist for each.", options: { bullet: { code: "2022" }, breakLine: true, paraSpaceAfter: 12 } },
    { text: "Recognise several dishes in one photograph.", options: { bullet: { code: "2022" }, breakLine: true, paraSpaceAfter: 12 } },
    { text: "Estimate portions and calories, the direction the related work points towards.", options: { bullet: { code: "2022" } } },
  ], { x: 8.6, y: 2.0, w: 4.0, h: 3.6, isTextBox: true, fontFace: FONT, fontSize: 14, color: CREAM, lineSpacingMultiple: 1.15 });
}

/* ------------------------------------------------------------------ 23. references */
{
  const s = slide("References");
  // [text, link]. Only addresses that are certain are linked; the rest stay plain.
  const refs = [
    ["Ajala, F.A., Folowosele, A.O., Jeremiah, Y.S., Atanda, O.G., Adigun, E.B. & Abdulkareem, Q.B. (2020). Implementation of Nigerian Indigenous Food Image Recognition System. International Journal of Software and Hardware Research in Engineering, 8(12), 41-49.", "https://ijournals.in/ijshre-volume-8-issue-12/"],
    ["Ataguba, G. et al. (2024). Exploring Deep Learning-Based Models for Sociocultural African Food Recognition System. Human Behavior and Emerging Technologies.", "https://onlinelibrary.wiley.com/doi/full/10.1155/2024/4443316"],
    ["Ahmed Ayon, S., Ayon, M. & Rahman, M.M. (2021). FoodieCal: A convolutional neural network based food detection and calorie estimation system. ICCA 2021.", "https://ieeexplore.ieee.org/document/9428820/"],
    ["Ciocca, G., Napoletano, P. & Schettini, R. (2018). Food-475: A new database for food recognition. Multimedia Tools and Applications, 77(18), 24047-24070.", "http://www.ivl.disco.unimib.it/activities/food475db/"],
    ["Nandy, S., Ghosh, A. & Gupta, S.D. (2024). The Food Recognition Using Supervised Machine Learning. YMER Digital, 23(05).", "https://www.researchgate.net/publication/381107083_The_Food_Recognition_Using_Supervised_Machine_Learning"],
    ["Salim, N.O.M. et al. (2021). Study for food recognition system using deep learning. Journal of Physics: Conference Series, 1963, 012014.", "https://doi.org/10.1088/1742-6596/1963/1/012014"],
    ["Tan, M. & Le, Q. (2021). EfficientNetV2: Smaller Models and Faster Training. International Conference on Machine Learning.", "https://arxiv.org/abs/2104.00298"],
    ["Sandler, M., Howard, A., Zhu, M., Zhmoginov, A. & Chen, L. (2018). MobileNetV2: Inverted Residuals and Linear Bottlenecks. CVPR.", "https://arxiv.org/abs/1801.04381"],
    ["Selvaraju, R.R. et al. (2017). Grad-CAM: Visual Explanations from Deep Networks via Gradient-based Localization. ICCV.", "https://arxiv.org/abs/1610.02391"],
    ["Igwe, U. (2022). Nigeria Food AI Dataset. Kaggle.", "https://www.kaggle.com/datasets/elinteerie/nigeria-food-ai-dataset"],
  ];
  s.addText(refs.map(([t, url], i) => ({
    text: t,
    options: {
      breakLine: i < refs.length - 1, paraSpaceAfter: 8,
      ...(url ? { hyperlink: { url, tooltip: url }, color: "1F5E4C", underline: true } : {}),
    },
  })), {
    x: 0.7, y: 1.25, w: 11.9, h: 5.8, isTextBox: true, fontFace: FONT, fontSize: 13.5, color: INK, lineSpacingMultiple: 1.2,
  });
}

/* ------------------------------------------------------------------ 24. thank you */
{
  const s = pres.addSlide();
  s.background = { color: POT };
  s.addImage({ path: asset("thanks-akara.jpg"), x: 0, y: 0, w: 5.6, h: H, sizing: { type: "cover", w: 5.6, h: H } });
  s.addText("Thank you", {
    x: 6.4, y: 2.7, w: 6.2, h: 1.2, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 48, bold: true, color: CREAM,
  });
  s.addText("Questions are welcome.", {
    x: 6.4, y: 4.0, w: 6.2, h: 0.5, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 18, color: PALM,
  });
  s.addText("ENE-OKON, Ruth Effiom  ·  CSC/2018/077", {
    x: 6.4, y: 5.1, w: 6.2, h: 0.4, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 14, color: "9FB3A6",
  });
  s.addText([
    { text: "Dataset: ", options: { color: "9FB3A6" } },
    { text: "Nigeria Food AI Dataset on Kaggle", options: { hyperlink: { url: "https://www.kaggle.com/datasets/elinteerie/nigeria-food-ai-dataset", tooltip: "Open the dataset" }, color: PALM, underline: true } },
  ], { x: 6.4, y: 5.6, w: 6.2, h: 0.4, isTextBox: true, margin: 0, fontFace: FONT, fontSize: 14 });
  count += 1;
  s.addNotes(NOTES[27]);
}

const out = path.join(here, "Nigerian-Meals-Image-Recognition-Defense.pptx");
await pres.writeFile({ fileName: out });
console.log(`wrote ${out} (${count} slides)`);
