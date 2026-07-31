const pptxgen = require("pptxgenjs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const FIG = path.join(ROOT, "supplementary") + path.sep;
const OUT = path.join(ROOT, "presentation", "churn_capstone_deck.pptx");

const NAVY = "1F2A44";
const BLUE = "4C72B0";
const RED = "C44E52";
const ORANGE = "DD8452";
const INK = "1F2430";
const GREY = "6B7280";
const BG = "FFFFFF";
const PANEL = "F5F6F9";

function newDeck() {
  const p = new pptxgen();
  p.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
  return p;
}

function titleSlide(pres) {
  const s = pres.addSlide();
  s.background = { color: NAVY };
  s.addText("Customer Churn Prediction", {
    x: 0.7, y: 2.5, w: 11.9, h: 1.0, fontSize: 40, bold: true, color: "FFFFFF", fontFace: "Arial",
  });
  s.addText("Who's leaving, why, and a working tool to catch them first", {
    x: 0.7, y: 3.45, w: 11.9, h: 0.6, fontSize: 18, color: "C9D2E0", fontFace: "Arial",
  });
  s.addText("Sriram Kannan  ·  Data Science Capstone  ·  July 2026", {
    x: 0.7, y: 6.6, w: 11.9, h: 0.4, fontSize: 12, color: "8B95AC", fontFace: "Arial",
  });
  s.addShape("rect", { x: 0.7, y: 2.35, w: 0.9, h: 0.06, fill: { color: RED } });
}

function sectionHeader(s, kicker, title) {
  s.addText(kicker.toUpperCase(), { x: 0.6, y: 0.4, w: 8, h: 0.35, fontSize: 12, bold: true, color: RED, charSpacing: 2, fontFace: "Arial" });
  s.addText(title, { x: 0.6, y: 0.72, w: 11.5, h: 0.7, fontSize: 26, bold: true, color: INK, fontFace: "Arial" });
}

function problemSlide(pres) {
  const s = pres.addSlide();
  s.background = { color: BG };
  sectionHeader(s, "The Problem", "Retention spend is blanket, not targeted");
  s.addText(
    "There's currently no systematic way to know which customers are at risk of leaving before they leave. Every retention dollar is spent the same way, on every customer, regardless of actual risk.",
    { x: 0.6, y: 1.7, w: 6.6, h: 2.2, fontSize: 15, color: INK, fontFace: "Arial", lineSpacingMultiple: 1.3 }
  );
  s.addText("This project answers three questions:", { x: 0.6, y: 3.9, w: 6.6, h: 0.4, fontSize: 14, bold: true, color: INK, fontFace: "Arial" });
  const qs = ["Who is churning?", "Why are they churning?", "What should a data-driven retention program prioritize first?"];
  qs.forEach((q, i) => {
    s.addText(q, { x: 0.6, y: 4.35 + i * 0.5, w: 6.6, h: 0.45, fontSize: 14, color: GREY, bullet: { code: "2192" }, fontFace: "Arial" });
  });

  // Right stat panel
  s.addShape("roundRect", { x: 7.7, y: 1.7, w: 4.9, h: 4.7, rectRadius: 0.1, fill: { color: PANEL }, line: { type: "none" } });
  s.addText("500", { x: 7.7, y: 2.0, w: 4.9, h: 1.0, fontSize: 54, bold: true, color: NAVY, align: "center", fontFace: "Arial" });
  s.addText("customer records analyzed", { x: 7.7, y: 2.85, w: 4.9, h: 0.4, fontSize: 13, color: GREY, align: "center", fontFace: "Arial" });
  s.addShape("line", { x: 8.3, y: 3.5, w: 3.7, h: 0, line: { color: "D8DBE2", width: 1 } });
  s.addText("10.6%", { x: 7.7, y: 3.7, w: 4.9, h: 1.0, fontSize: 54, bold: true, color: RED, align: "center", fontFace: "Arial" });
  s.addText("overall churn rate", { x: 7.7, y: 4.55, w: 4.9, h: 0.4, fontSize: 13, color: GREY, align: "center", fontFace: "Arial" });
}

function tenureSlide(pres) {
  const s = pres.addSlide();
  s.background = { color: BG };
  sectionHeader(s, "Finding 1", "Churn is a first-year problem");

  s.addText(
    "Customers who churned had been with the business for an average of just 6 months. Customers who stayed averaged 40 months. Risk isn't spread evenly across the customer base — it's front-loaded into the first year of the relationship.",
    { x: 0.6, y: 1.65, w: 5.6, h: 2.6, fontSize: 14.5, color: INK, fontFace: "Arial", lineSpacingMultiple: 1.3 }
  );

  s.addShape("roundRect", { x: 0.6, y: 4.3, w: 2.6, h: 1.5, rectRadius: 0.08, fill: { color: "FDE8E9" }, line: { type: "none" } });
  s.addText("6.0 mo", { x: 0.6, y: 4.45, w: 2.6, h: 0.7, fontSize: 26, bold: true, color: RED, align: "center", fontFace: "Arial" });
  s.addText("avg. tenure, churned", { x: 0.6, y: 5.1, w: 2.6, h: 0.6, fontSize: 11, color: GREY, align: "center", fontFace: "Arial" });

  s.addShape("roundRect", { x: 3.4, y: 4.3, w: 2.6, h: 1.5, rectRadius: 0.08, fill: { color: "E8F0FE" }, line: { type: "none" } });
  s.addText("40.2 mo", { x: 3.4, y: 4.45, w: 2.6, h: 0.7, fontSize: 26, bold: true, color: BLUE, align: "center", fontFace: "Arial" });
  s.addText("avg. tenure, retained", { x: 3.4, y: 5.1, w: 2.6, h: 0.6, fontSize: 11, color: GREY, align: "center", fontFace: "Arial" });

  s.addImage({ path: FIG + "03_tenure_by_churn.png", x: 6.6, y: 1.4, w: 6.1, h: 4.07 });
}

function contractSlide(pres) {
  const s = pres.addSlide();
  s.background = { color: BG };
  sectionHeader(s, "Finding 2", "Contract length is the biggest lever");

  s.addText(
    "Month-to-month customers churn at more than 4x the rate of annual-contract customers. Of every factor measured, contract length has the strongest relationship with retention — and it's one the business can directly influence.",
    { x: 0.6, y: 1.65, w: 5.6, h: 2.4, fontSize: 14.5, color: INK, fontFace: "Arial", lineSpacingMultiple: 1.3 }
  );

  const rows = [
    ["Month-to-month", "20.6%", RED],
    ["Two year", "6.9%", ORANGE],
    ["One year", "4.3%", BLUE],
  ];
  let y = 4.1;
  rows.forEach(([label, val, color]) => {
    s.addText(label, { x: 0.6, y, w: 2.6, h: 0.5, fontSize: 13, color: INK, fontFace: "Arial", valign: "middle" });
    s.addShape("rect", { x: 3.1, y: y + 0.07, w: 3.0 * (parseFloat(val) / 20.6), h: 0.36, fill: { color } });
    s.addText(val, { x: 6.3, y, w: 1.0, h: 0.5, fontSize: 13, bold: true, color: INK, fontFace: "Arial", valign: "middle" });
    y += 0.62;
  });

  s.addImage({ path: FIG + "02_churn_by_contract.png", x: 6.6, y: 1.4, w: 6.1, h: 4.07 });
}

function priceSlide(pres) {
  const s = pres.addSlide();
  s.background = { color: BG };
  sectionHeader(s, "Finding 3", "Price shock matters more than price level");

  s.addText(
    "A customer whose bill recently jumped relative to their own billing history is a stronger churn signal than a customer who simply pays a high monthly amount. Retention teams should watch for recent price changes on an account, not just flag \"expensive\" customers.",
    { x: 0.6, y: 1.7, w: 6.6, h: 2.6, fontSize: 15, color: INK, fontFace: "Arial", lineSpacingMultiple: 1.3 }
  );
  s.addText("₹129.8", { x: 0.6, y: 4.3, w: 2.9, h: 0.7, fontSize: 26, bold: true, color: RED, fontFace: "Arial" });
  s.addText("avg. monthly charge — churned", { x: 0.6, y: 4.95, w: 2.9, h: 0.5, fontSize: 11, color: GREY, fontFace: "Arial" });
  s.addText("₹111.7", { x: 3.7, y: 4.3, w: 2.9, h: 0.7, fontSize: 26, bold: true, color: BLUE, fontFace: "Arial" });
  s.addText("avg. monthly charge — retained", { x: 3.7, y: 4.95, w: 2.9, h: 0.5, fontSize: 11, color: GREY, fontFace: "Arial" });

  s.addImage({ path: FIG + "04_monthlycharges_by_churn.png", x: 7.7, y: 1.4, w: 5.0, h: 3.33 });
}

function modelSlide(pres) {
  const s = pres.addSlide();
  s.background = { color: BG };
  sectionHeader(s, "The Model", "A tuned Random Forest scores every customer");

  s.addText(
    "Three model families were compared via 5-fold cross-validation and grid search tuning, selected on ROC-AUC (not accuracy — churn is only 10.6% of the data, so accuracy alone is misleading).",
    { x: 0.6, y: 1.65, w: 11.5, h: 0.9, fontSize: 14, color: INK, fontFace: "Arial", lineSpacingMultiple: 1.25 }
  );

  const stats = [
    ["0.989", "Test ROC-AUC"],
    ["91%", "Recall (churn class)"],
    ["71%", "Precision (churn class)"],
    ["95%", "Test accuracy"],
  ];
  const cw = 2.85, gap = 0.25, startX = 0.6;
  stats.forEach((st, i) => {
    const x = startX + i * (cw + gap);
    s.addShape("roundRect", { x, y: 2.8, w: cw, h: 1.7, rectRadius: 0.08, fill: { color: PANEL }, line: { type: "none" } });
    s.addText(st[0], { x, y: 2.95, w: cw, h: 0.85, fontSize: 30, bold: true, color: NAVY, align: "center", fontFace: "Arial" });
    s.addText(st[1], { x, y: 3.75, w: cw, h: 0.55, fontSize: 12, color: GREY, align: "center", fontFace: "Arial" });
  });

  s.addText(
    "Best model: Random Forest, class_weight='balanced' (not SMOTE — with only 500 rows, synthetic oversampling risks manufacturing near-duplicate samples rather than adding real signal).",
    { x: 0.6, y: 4.85, w: 11.5, h: 0.6, fontSize: 12.5, italic: true, color: GREY, fontFace: "Arial" }
  );

  s.addText(
    "⚠ Caveat: 0.989 ROC-AUC is unusually high — this dataset is simulated with clean signal-to-noise. Real production churn models typically land in the 0.75–0.85 range. Treat this as a proof of concept pending validation on real data.",
    { x: 0.6, y: 5.6, w: 11.5, h: 0.9, fontSize: 12.5, color: RED, fontFace: "Arial", lineSpacingMultiple: 1.25 }
  );
}

function featureSlide(pres) {
  const s = pres.addSlide();
  s.background = { color: BG };
  sectionHeader(s, "What Drives The Model", "Engineered features carry real weight");

  s.addText(
    "Rather than feeding raw fields straight in, features were built from a hypothesis about why customers churn — price-shock ratio, tenure lifecycle stage, contract commitment. Combined, these engineered features account for ~42% of the model's decisions, ahead of raw billing fields.",
    { x: 0.6, y: 1.65, w: 5.6, h: 2.9, fontSize: 14, color: INK, fontFace: "Arial", lineSpacingMultiple: 1.3 }
  );
  s.addImage({ path: FIG + "07_feature_importance.png", x: 6.4, y: 1.3, w: 6.3, h: 4.5 });
}

function toolSlide(pres) {
  const s = pres.addSlide();
  s.background = { color: BG };
  sectionHeader(s, "The Deliverable", "A live risk-scoring tool, not just a notebook");

  s.addText(
    "The trained model is deployed behind a Flask API with a simple web interface. Enter a customer's tenure, billing, and contract details — get back a churn probability and a Low / Medium / High risk tier for workflow routing.",
    { x: 0.6, y: 1.7, w: 11.5, h: 1.1, fontSize: 15, color: INK, fontFace: "Arial", lineSpacingMultiple: 1.3 }
  );

  const tiers = [
    ["Low", BLUE, "No action — monitor as usual"],
    ["Medium", ORANGE, "Automated retention offer"],
    ["High", RED, "Route to retention specialist"],
  ];
  let x = 0.6;
  tiers.forEach(([label, color, desc]) => {
    s.addShape("roundRect", { x, y: 3.1, w: 3.9, h: 2.1, rectRadius: 0.08, fill: { color: PANEL }, line: { type: "none" } });
    s.addShape("rect", { x, y: 3.1, w: 3.9, h: 0.12, fill: { color } });
    s.addText(label + " Risk", { x, y: 3.45, w: 3.9, h: 0.5, fontSize: 18, bold: true, color, align: "center", fontFace: "Arial" });
    s.addText(desc, { x: x + 0.3, y: 4.0, w: 3.3, h: 0.9, fontSize: 12.5, color: INK, align: "center", fontFace: "Arial" });
    x += 4.15;
  });

  s.addText("POST /api/predict   ·   GET /api/health   ·   deployment/app.py", {
    x: 0.6, y: 5.55, w: 11.5, h: 0.4, fontSize: 12, color: GREY, fontFace: "Arial",
  });
}

function recSlide(pres) {
  const s = pres.addSlide();
  s.background = { color: BG };
  sectionHeader(s, "Recommendations", "Four moves, ranked by leverage");

  const recs = [
    ["1", "Front-load retention into months 0–12", "Targets the window where churn risk actually concentrates"],
    ["2", "Incentivize annual over month-to-month contracts", "The single largest lever available — cheaper than most win-back discounts"],
    ["3", "Flag price-shock, not just high prices", "A bill jump predicts churn better than an absolute price level"],
    ["4", "Route model output into the 3-tier workflow", "Turns a probability into an action instead of a number nobody uses"],
  ];
  let y = 1.7;
  recs.forEach(([num, title, sub]) => {
    s.addShape("ellipse", { x: 0.6, y: y + 0.05, w: 0.55, h: 0.55, fill: { color: NAVY }, line: { type: "none" } });
    s.addText(num, { x: 0.6, y: y + 0.05, w: 0.55, h: 0.55, fontSize: 16, bold: true, color: "FFFFFF", align: "center", valign: "middle", fontFace: "Arial" });
    s.addText(title, { x: 1.4, y, w: 10.5, h: 0.45, fontSize: 16, bold: true, color: INK, fontFace: "Arial" });
    s.addText(sub, { x: 1.4, y: y + 0.42, w: 10.5, h: 0.4, fontSize: 12.5, color: GREY, fontFace: "Arial" });
    y += 1.15;
  });
}

function limitationsSlide(pres) {
  const s = pres.addSlide();
  s.background = { color: BG };
  sectionHeader(s, "Before You Act On This", "Limitations worth stating plainly");

  const items = [
    "500 records is a modest sample — treat specific percentages as directional, not precise.",
    "This model predicts who looks at risk right now, not when a customer will actually leave — it's a snapshot classifier, not a time-to-churn model.",
    "Not yet validated against real production data — pilot before scaling retention spend against it.",
    "Test-set ROC-AUC (0.989) reflects a clean simulated dataset; expect materially lower performance in production.",
  ];
  let y = 1.8;
  items.forEach((it) => {
    s.addShape("rect", { x: 0.6, y: y + 0.08, w: 0.12, h: 0.12, fill: { color: RED } });
    s.addText(it, { x: 0.95, y, w: 11.2, h: 0.7, fontSize: 15, color: INK, fontFace: "Arial", lineSpacingMultiple: 1.25 });
    y += 0.95;
  });
}

function closingSlide(pres) {
  const s = pres.addSlide();
  s.background = { color: NAVY };
  s.addText("Pilot it. Measure it. Then scale it.", {
    x: 0.7, y: 2.9, w: 11.9, h: 1.0, fontSize: 32, bold: true, color: "FFFFFF", fontFace: "Arial",
  });
  s.addText("Next: pilot the risk tiers on 50–100 accounts and validate against real outcomes before committing retention budget.", {
    x: 0.7, y: 3.75, w: 10.5, h: 0.7, fontSize: 15, color: "C9D2E0", fontFace: "Arial",
  });
  s.addText("Sriram Kannan  ·  github.com/SriramKannan2005", { x: 0.7, y: 6.6, w: 11.9, h: 0.4, fontSize: 12, color: "8B95AC", fontFace: "Arial" });
}

const pres = newDeck();
titleSlide(pres);
problemSlide(pres);
tenureSlide(pres);
contractSlide(pres);
priceSlide(pres);
modelSlide(pres);
featureSlide(pres);
toolSlide(pres);
recSlide(pres);
limitationsSlide(pres);
closingSlide(pres);

pres.writeFile({ fileName: OUT }).then(() => console.log("done"));
