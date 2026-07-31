"""
preprocessing.py
Feature engineering and preprocessing pipeline for the churn model.
Design choice: engineered features are built from domain reasoning about *why*
a telecom/subscription customer churns, not just automated interactions.
"""
import pandas as pd
import numpy as np
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler


def engineer_features(df: pd.DataFrame) -> pd.DataFrame:
    """Adds business-motivated derived features. Returns a copy."""
    df = df.copy()

    # Average charge per month over the customer's lifetime — flags customers
    # whose current MonthlyCharges is a sharp step-up from their historical average
    # (a known churn trigger: price-shock after a promo period ends).
    df["AvgHistoricalCharge"] = df["TotalCharges"] / df["Tenure"].clip(lower=1)
    df["ChargeDeltaRatio"] = (df["MonthlyCharges"] - df["AvgHistoricalCharge"]) / df["AvgHistoricalCharge"].clip(lower=1)

    # Tenure bucket — churn risk is famously non-linear with tenure (highest in
    # the first year, then drops), so binning lets tree models split on it directly
    # and lets us report risk by lifecycle stage in the business report.
    df["TenureGroup"] = pd.cut(
        df["Tenure"], bins=[0, 12, 24, 48, 72],
        labels=["0-12mo", "13-24mo", "25-48mo", "49-71mo"]
    )

    # Contract is the single strongest lever a business can pull (upsell to
    # longer contracts). Encode as ordinal risk-order in addition to one-hot,
    # since "month-to-month" > "one year" > "two year" is a genuine ordering.
    contract_risk_order = {"Month-to-month": 2, "One year": 1, "Two year": 0}
    df["ContractCommitment"] = df["Contract"].map(contract_risk_order)

    # High monthly charge + low tenure = classic "sticker shock, hasn't
    # committed yet" combination.
    df["HighCharge_LowTenure"] = ((df["MonthlyCharges"] > df["MonthlyCharges"].median()) &
                                    (df["Tenure"] < 12)).astype(int)

    return df


NUMERIC_FEATURES = [
    "Tenure", "MonthlyCharges", "TotalCharges", "SeniorCitizen",
    "AvgHistoricalCharge", "ChargeDeltaRatio", "ContractCommitment",
    "HighCharge_LowTenure",
]
CATEGORICAL_FEATURES = ["Contract", "PaymentMethod", "PaperlessBilling", "TenureGroup"]


def build_preprocessor() -> ColumnTransformer:
    """Returns an sklearn ColumnTransformer: scale numerics, one-hot encode categoricals."""
    return ColumnTransformer(
        transformers=[
            ("num", StandardScaler(), NUMERIC_FEATURES),
            ("cat", OneHotEncoder(drop="first", handle_unknown="ignore"), CATEGORICAL_FEATURES),
        ]
    )


def prepare_dataset(df: pd.DataFrame):
    """Full prep: engineer features, split X/y."""
    df = engineer_features(df)
    X = df[NUMERIC_FEATURES + CATEGORICAL_FEATURES]
    y = df["Churn"]
    return X, y
