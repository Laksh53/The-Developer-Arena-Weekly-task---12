const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell,
  WidthType, ShadingType, ImageRun, AlignmentType, PageBreak
} = require("docx");

const ROOT = path.join(__dirname, "..");
const FIG = path.join(ROOT, "supplementary") + path.sep;
const OUT = path.join(ROOT, "reports", "business_report.docx");

function h1(text) { return new Paragraph({ text, heading: HeadingLevel.HEADING_1, spacing: { before: 300, after: 150 } }); }
function h2(text) { return new Paragraph({ text, heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 120 } }); }
function p(text, opts = {}) { return new Paragraph({ children: [new TextRun({ text, ...opts })], spacing: { after: 140 } }); }
function bullet(text) { return new Paragraph({ text, bullet: { level: 0 }, spacing: { after: 80 } }); }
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
    shading: opts.header ? { type: ShadingType.CLEAR, fill: "C44E52" } : undefined,
    children: [new Paragraph({ children: [new TextRun({ text, bold: opts.header, color: opts.header ? "FFFFFF" : "000000", size: 20 })] })],
  });
}

function recTable() {
  const rows = [
    ["Recommendation", "Why", "Expected Impact"],
    ["Front-load retention outreach into months 0-12", "Churned customers leave at 6 months avg. tenure vs. 40 for retained", "Targets the window where ~80% of churn risk sits"],
    ["Incentivize month-to-month \u2192 annual contract upgrades", "20.6% churn on month-to-month vs. 4.3% on one-year contracts", "Single largest available lever; cheaper than most win-back discounts"],
    ["Flag price-shock, not just high prices", "Bill jump relative to own history predicts churn better than absolute price level", "Enables proactive outreach before the customer decides to leave"],
    ["Route model output into a 3-tier workflow", "Risk tiers (Low/Medium/High) are already built into the prediction API", "Turns a probability score into an action, not just a number"],
  ];
  return new Table({
    width: { size: 9000, type: WidthType.DXA },
    columnWidths: [2800, 3200, 3000],
    rows: rows.map((r, i) => new TableRow({
      children: [cell(r[0], { header: i === 0, width: 2800 }), cell(r[1], { header: i === 0, width: 3200 }), cell(r[2], { header: i === 0, width: 3000 })],
    })),
  });
}

const doc = new Document({
  sections: [{
    properties: { page: { size: { width: 12240, height: 15840 } } },
    children: [
      new Paragraph({ children: [new TextRun({ text: "Business Report", bold: true, size: 40 })], spacing: { after: 80 } }),
      new Paragraph({ children: [new TextRun({ text: "Customer Churn: Who's at Risk, and What to Do About It", size: 26, color: "444444" })], spacing: { after: 40 } }),
      new Paragraph({ children: [new TextRun({ text: "Sriram Kannan  |  July 2026", size: 20, color: "666666" })], spacing: { after: 400 } }),

      h1("Executive Summary"),
      p("This project analyzed 500 customer records to identify who is likely to churn and why, then built a working prediction tool so retention effort can be targeted instead of blanket. Two findings should reshape retention strategy immediately: churn is concentrated in a customer's first year, and contract length is the single strongest lever the business controls. A prediction model (89% test accuracy, 91% recall on churners) is deployed as a live tool that scores any customer's risk in real time."),

      h1("The Problem"),
      p("Losing customers is expensive, and right now retention spend isn't targeted \u2014 there's no systematic way to know which customers are at risk before they leave. This report answers three questions: who is churning, why, and what a data-driven retention program should prioritize first."),

      h1("What the Data Shows"),
      h2("Finding 1: Churn is a first-year problem"),
      p("Customers who churned had been with the business for an average of 6.0 months. Customers who stayed had been around for an average of 40.2 months. The risk isn't evenly spread across the customer base \u2014 it's front-loaded."),
      img(FIG + "03_tenure_by_churn.png", 380, 253),
      caption("Tenure distribution: churned customers cluster near the start of the relationship."),

      h2("Finding 2: Contract type is the biggest lever"),
      p("Month-to-month customers churn at 20.6%. One-year contract customers churn at 4.3%. Two-year customers churn at 6.9%. Getting a customer onto a longer contract is, on this data, worth roughly a 3-5x reduction in churn risk \u2014 more than any other single factor measured."),
      img(FIG + "02_churn_by_contract.png", 380, 253),
      caption("Churn rate by contract type."),

      h2("Finding 3: Price increases matter more than price levels"),
      p("Customers whose current bill has jumped relative to their own billing history are a stronger churn signal than customers who simply pay a high monthly amount. This means retention teams should watch for recent price changes on an account, not just flag \"expensive\" customers."),

      new Paragraph({ children: [new PageBreak()] }),

      h1("The Prediction Tool"),
      p("A machine learning model (Random Forest) was trained to score churn risk from account and billing data. In testing, it correctly flagged 10 of 11 actual churners (91% recall) with a manageable false-positive rate. It's deployed as a simple web tool: enter a customer's tenure, billing, and contract details, and it returns a risk score and a Low/Medium/High tier."),
      p("Important caveat: this model was trained on a clean, simulated dataset, and the very high accuracy reported (98.9% on one measure) is a product of that clean signal, not a guarantee of real-world performance. Before using it to drive retention spend, it should be tested against real customer data and its accuracy re-measured on a live cohort. Treat the current version as a proof of concept, not a finished production system."),

      h1("Recommendations"),
      recTable(),

      h1("Suggested Next Steps"),
      bullet("Pilot the risk tiers on a live cohort of 50-100 at-risk customers before scaling retention spend against the model's predictions."),
      bullet("Track actual outcomes (did flagged customers churn or not) to validate the model against real behavior, not just the historical test set."),
      bullet("Design a specific 90-day onboarding/check-in program targeting the 0-12 month tenure window, where the data shows churn risk is highest."),
      bullet("Test a modest incentive for month-to-month \u2192 annual contract conversion and measure whether it actually moves the churn rate the way this historical pattern suggests it should."),

      h1("Limitations to Keep in Mind"),
      bullet("500 customer records is a modest sample \u2014 treat specific percentages as directional, not precise."),
      bullet("The model predicts who looks at risk right now, not when a customer will actually leave."),
      bullet("Not yet validated on real production data \u2014 see caveat above."),
    ],
  }],
});

Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync(OUT, buf);
  console.log("done");
});
