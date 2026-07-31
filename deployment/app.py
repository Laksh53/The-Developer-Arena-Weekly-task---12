"""
app.py — Churn Prediction API + demo frontend.

Run: python deployment/app.py
Then open http://localhost:5000
"""
from flask import Flask, request, jsonify, render_template
import joblib
import pandas as pd
from pathlib import Path
import sys

sys.path.append(str(Path(__file__).parent.parent / "src"))
from preprocessing import engineer_features, NUMERIC_FEATURES, CATEGORICAL_FEATURES

app = Flask(__name__)

MODEL_PATH = Path(__file__).parent.parent / "models" / "churn_model.pkl"
model = joblib.load(MODEL_PATH)


def build_row(payload: dict) -> pd.DataFrame:
    """Turns a JSON payload into a single-row DataFrame matching training schema."""
    row = pd.DataFrame([{
        "Tenure": int(payload["tenure"]),
        "MonthlyCharges": float(payload["monthly_charges"]),
        "TotalCharges": float(payload["total_charges"]),
        "Contract": payload["contract"],
        "PaymentMethod": payload["payment_method"],
        "PaperlessBilling": payload["paperless_billing"],
        "SeniorCitizen": int(payload["senior_citizen"]),
    }])
    row = engineer_features(row)
    return row[NUMERIC_FEATURES + CATEGORICAL_FEATURES]


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/predict", methods=["POST"])
def predict():
    try:
        payload = request.get_json(force=True)
        X = build_row(payload)
        proba = float(model.predict_proba(X)[0, 1])
        pred = int(proba >= 0.5)

        if proba >= 0.7:
            risk_tier = "High"
        elif proba >= 0.35:
            risk_tier = "Medium"
        else:
            risk_tier = "Low"

        return jsonify({
            "churn_prediction": pred,
            "churn_probability": round(proba, 4),
            "risk_tier": risk_tier,
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@app.route("/api/health")
def health():
    return jsonify({"status": "ok", "model_loaded": model is not None})


if __name__ == "__main__":
    app.run(debug=True, port=5000)
