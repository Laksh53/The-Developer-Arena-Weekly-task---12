const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell,
  WidthType, ShadingType, ImageRun, AlignmentType, BorderStyle, PageBreak
} = require("docx");

const ROOT = path.join(__dirname, "..");
const FIG = path.join(ROOT, "supplementary") + path.sep;
const OUT = path.join(ROOT, "reports", "technical_documentation.docx");

function h1(text) { return new Paragraph({ text, heading: HeadingLevel.HEADING_1, spacing: { before: 300, after: 150 } }); }
function h2(text) { return new Paragraph({ text, heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 120 } }); }
function p(text, opts = {}) { return new Paragraph({ children: [new TextRun({ text, ...opts })], spacing: { after: 120 } }); }
function bullet(text) { return new Paragraph({ text, bullet: { level: 0 }, spacing: { after: 60 } }); }
function caption(text) { return new Paragraph({ children: [new TextRun({ text, italics: true, size: 18, color: "666666" })], alignment: AlignmentType.CENTER, spacing: { after: 240 } }); }

function img(path, width, height) {
  return new Paragraph({
    children: [new ImageRun({ data: fs.readFileSync(path), transformation: { width, height }, type: "png" })],
    alignment: AlignmentType.CENTER,
    spacing: { before: 120, after: 60 },
  });
}

function cell(text, opts = {}) {
  return new TableCell({
    width: { size: opts.width || 2000, type: WidthType.DXA },
    shading: opts.header ? { type: ShadingType.CLEAR, fill: "2F5496" } : undefined,
    children: [new Paragraph({ children: [new TextRun({ text, bold: opts.header, color: opts.header ? "FFFFFF" : "000000", size: 20 })] })],
  });
}

function metricsTable() {
  const rows = [
    ["Metric", "Value"],
    ["Best model", "Random Forest (tuned)"],
    ["CV ROC-AUC (5-fold)", "0.9944"],
    ["Test ROC-AUC", "0.9888"],
    ["Test Accuracy", "0.95"],
    ["Test Precision (Churn)", "0.71"],
    ["Test Recall (Churn)", "0.91"],
    ["Test F1 (Churn)", "0.80"],
  ];
  return new Table({
    width: { size: 6000, type: WidthType.DXA },
    columnWidths: [3000, 3000],
    rows: rows.map((r, i) => new TableRow({
      children: [cell(r[0], { header: i === 0, width: 3000 }), cell(r[1], { header: i === 0, width: 3000 })],
    })),
  });
}

function featureImportanceTable() {
  const rows = [
    ["Feature", "Importance"],
    ["Tenure", "0.358"],
    ["AvgHistoricalCharge (engineered)", "0.191"],
    ["HighCharge_LowTenure (engineered)", "0.121"],
    ["ChargeDeltaRatio (engineered)", "0.110"],
    ["TenureGroup: 25-48mo (engineered)", "0.052"],
    ["MonthlyCharges", "0.035"],
    ["TotalCharges", "0.031"],
  ];
  return new Table({
    width: { size: 7000, type: WidthType.DXA },
    columnWidths: [5000, 2000],
    rows: rows.map((r, i) => new TableRow({
      children: [cell(r[0], { header: i === 0, width: 5000 }), cell(r[1], { header: i === 0, width: 2000 })],
    })),
  });
}

const doc = new Document({
  sections: [{
    properties: { page: { size: { width: 12240, height: 15840 } } },
    children: [
      new Paragraph({ children: [new TextRun({ text: "Technical Documentation", bold: true, size: 40 })], spacing: { after: 80 } }),
      new Paragraph({ children: [new TextRun({ text: "Customer Churn Prediction — Capstone Project", size: 26, color: "444444" })], spacing: { after: 40 } }),
      new Paragraph({ children: [new TextRun({ text: "Sriram Kannan  |  July 2026", size: 20, color: "666666" })], spacing: { after: 400 } }),

      h1("1. Objective"),
      p("Build an end-to-end classification pipeline that predicts customer churn risk from account and billing attributes, and ship it as a queryable prediction API. Success is defined technically (ROC-AUC \u2265 0.80 on held-out data, chosen over accuracy given class imbalance) and operationally (the model's output must map to a concrete retention workflow, not just a score)."),

      h1("2. Data"),
      p("Source: customer_churn.csv \u2014 500 customers, 9 fields, no missing values. Full schema in data/data_dictionary.md."),
      h2("2.1 Validation"),
      p("A rule-based validation module (src/data_validation.py) checks schema conformity, null rates, duplicate IDs, value ranges, categorical domains, and target sanity before any modeling begins. It flagged one issue: 2 rows (0.4%) where TotalCharges is less than MonthlyCharges, which is implausible for tenure \u2265 1 month. This was documented rather than silently corrected or dropped, since the underlying cause (data entry error vs. legitimate mid-cycle billing) is unknown."),
      h2("2.2 Class Balance"),
      p("Churn rate is 10.6% (53/500) \u2014 a meaningful imbalance that rules out accuracy as a primary metric (a trivial all-negative classifier scores 89.4% accuracy while being useless). This shaped both the evaluation metric (ROC-AUC / F1 / recall on the minority class) and the modeling strategy (class_weight='balanced' rather than accuracy-optimized defaults)."),

      h1("3. Exploratory Data Analysis"),
      p("Full analysis in capstone_project.ipynb, Section 2. Headline findings:"),
      bullet("Churned customers average 6.0 months tenure vs. 40.2 months for retained customers \u2014 churn concentrates heavily in the first year."),
      bullet("Month-to-month contracts churn at 20.6%, vs. 4.3% (one-year) and 6.9% (two-year) \u2014 contract length is the strongest single retention lever."),
      bullet("Churned customers pay slightly more on average (\u20b9129.8 vs. \u20b9111.7 monthly)."),
      img(FIG + "02_churn_by_contract.png", 380, 253),
      caption("Figure 1. Churn rate by contract type."),
      img(FIG + "03_tenure_by_churn.png", 380, 253),
      caption("Figure 2. Tenure distribution, churned vs. retained."),

      new Paragraph({ children: [new PageBreak()] }),

      h1("4. Feature Engineering"),
      p("Features were engineered from an explicit hypothesis about churn drivers rather than fed in raw (src/preprocessing.py):"),
      bullet("AvgHistoricalCharge / ChargeDeltaRatio \u2014 flags customers whose current bill has jumped relative to their own historical average (price-shock is a documented churn trigger in subscription businesses)."),
      bullet("TenureGroup \u2014 bins tenure into lifecycle stages (0-12mo, 13-24mo, 25-48mo, 49-71mo), since churn risk is non-linear with tenure."),
      bullet("ContractCommitment \u2014 ordinal encoding of contract length (Month-to-month=2, One year=1, Two year=0), since this is a genuine ordering, not just a category."),
      bullet("HighCharge_LowTenure \u2014 binary flag for the specific 'paying above median, under 12 months tenure' combination."),
      p("Numeric features were standardized (StandardScaler); categoricals one-hot encoded (drop-first) via an sklearn ColumnTransformer, wrapped in the same Pipeline used at inference time \u2014 preprocessing logic is never duplicated between training and serving."),

      h1("5. Modeling"),
      h2("5.1 Models Compared"),
      p("Three model families were compared via 5-fold stratified cross-validation with grid search hyperparameter tuning, all selected on CV ROC-AUC:"),
      bullet("Logistic Regression (baseline, class_weight='balanced')"),
      bullet("Random Forest (class_weight='balanced') \u2014 selected as best"),
      bullet("Gradient Boosting"),
      h2("5.2 Handling Class Imbalance"),
      p("class_weight='balanced' was used instead of SMOTE oversampling. With only 500 rows and 53 positive cases, synthetic oversampling risks manufacturing near-duplicate minority samples that inflate cross-validated scores without adding genuine signal \u2014 re-weighting the loss function against the real, existing cases is the more defensible choice at this sample size."),
      h2("5.3 Results"),
      metricsTable(),
      p(""),
      p("Confusion matrix (test set, n=100): the model correctly identified 10 of 11 actual churners (91% recall) at the cost of 4 false positives \u2014 an appropriate trade-off for a retention use case, where missing an at-risk customer is costlier than an unnecessary retention offer to a loyal one."),

      h1("6. Feature Importance"),
      p("Tenure alone accounts for ~36% of the trained Random Forest's decisions, consistent with the EDA finding that churn concentrates early. The four engineered features collectively account for ~42% of total importance \u2014 ahead of the raw MonthlyCharges and TotalCharges fields \u2014 indicating the domain-driven feature engineering added real predictive signal rather than being decorative."),
      img(FIG + "07_feature_importance.png", 420, 300),
      caption("Figure 3. Top feature importances, Random Forest."),
      featureImportanceTable(),

      new Paragraph({ children: [new PageBreak()] }),

      h1("7. Evaluation Caveats"),
      p("A 0.989 test ROC-AUC is unusually high for a real-world churn problem and almost certainly reflects that this dataset is simulated with clean signal-to-noise \u2014 tenure alone nearly separates the classes \u2014 rather than churn genuinely being this predictable. Production churn models typically land in the 0.75\u20130.85 ROC-AUC range. This model has not been validated against real production data and should not be treated as production-ready without that step."),

      h1("8. Deployment Architecture"),
      p("The fitted sklearn Pipeline (preprocessing + classifier) is serialized with joblib and served behind a Flask REST API (deployment/app.py):"),
      bullet("POST /api/predict \u2014 accepts a single customer's raw attributes as JSON, returns churn probability, binary prediction, and a risk tier (Low / Medium / High) for workflow routing."),
      bullet("GET /api/health \u2014 model load status, for basic uptime checks."),
      p("A minimal HTML/JS frontend (deployment/templates/index.html) demonstrates the API for non-technical stakeholders without requiring a REST client."),

      h1("9. Repository Structure"),
      p("See README.md for the full directory layout. Code is organized so each pipeline stage (validation \u2192 EDA \u2192 preprocessing \u2192 training \u2192 deployment) is an independently runnable, testable module rather than notebook-only logic \u2014 the notebook (capstone_project.ipynb) imports from src/ rather than duplicating implementation."),

      h1("10. Known Limitations"),
      bullet("500-row dataset \u2014 cross-validation and test-set metrics carry real sampling variance; a larger dataset would tighten confidence in the reported numbers."),
      bullet("No time dimension in the data \u2014 this is a point-in-time classifier (who looks at risk now), not a survival/time-to-event model (when they'll leave)."),
      bullet("Not validated against real production data \u2014 see Section 7."),
      bullet("2 rows with TotalCharges < MonthlyCharges remain unresolved in the source data (documented, not corrected)."),
    ],
  }],
});

Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync(OUT, buf);
  console.log("done");
});
