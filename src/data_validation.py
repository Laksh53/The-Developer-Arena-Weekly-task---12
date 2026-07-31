"""
data_validation.py
Validates raw customer churn data against expected schema, ranges, and business rules.
Run standalone: python src/data_validation.py
"""
import pandas as pd
import sys

EXPECTED_COLUMNS = {
    "CustomerID": "object",
    "Tenure": "int64",
    "MonthlyCharges": "int64",
    "TotalCharges": "int64",
    "Contract": "object",
    "PaymentMethod": "object",
    "PaperlessBilling": "object",
    "SeniorCitizen": "int64",
    "Churn": "int64",
}

VALID_CONTRACTS = {"Month-to-month", "One year", "Two year"}
VALID_PAYMENT_METHODS = {"Credit Card", "Electronic Check", "Bank Transfer"}
VALID_BINARY = {"Yes", "No"}


def validate(df: pd.DataFrame) -> list[str]:
    """Returns a list of validation issues found. Empty list = clean data."""
    issues = []

    # Schema check
    missing_cols = set(EXPECTED_COLUMNS) - set(df.columns)
    if missing_cols:
        issues.append(f"Missing expected columns: {missing_cols}")

    # Nulls
    null_counts = df.isnull().sum()
    for col, n in null_counts.items():
        if n > 0:
            issues.append(f"Column '{col}' has {n} null values")

    # Duplicates
    dup_ids = df["CustomerID"].duplicated().sum()
    if dup_ids > 0:
        issues.append(f"{dup_ids} duplicate CustomerID values found")

    # Range checks
    if (df["Tenure"] < 0).any():
        issues.append("Negative Tenure values found")
    if (df["MonthlyCharges"] <= 0).any():
        issues.append("Non-positive MonthlyCharges values found")
    if (df["TotalCharges"] < df["MonthlyCharges"]).any():
        n = (df["TotalCharges"] < df["MonthlyCharges"]).sum()
        issues.append(f"{n} rows where TotalCharges < MonthlyCharges (implausible for tenure >= 1 month)")

    # Categorical domain checks
    bad_contract = set(df["Contract"].unique()) - VALID_CONTRACTS
    if bad_contract:
        issues.append(f"Unexpected Contract values: {bad_contract}")
    bad_payment = set(df["PaymentMethod"].unique()) - VALID_PAYMENT_METHODS
    if bad_payment:
        issues.append(f"Unexpected PaymentMethod values: {bad_payment}")
    bad_paperless = set(df["PaperlessBilling"].unique()) - VALID_BINARY
    if bad_paperless:
        issues.append(f"Unexpected PaperlessBilling values: {bad_paperless}")

    # Target checks
    bad_churn = set(df["Churn"].unique()) - {0, 1}
    if bad_churn:
        issues.append(f"Churn column contains non-binary values: {bad_churn}")

    churn_rate = df["Churn"].mean()
    if churn_rate < 0.02 or churn_rate > 0.5:
        issues.append(f"Churn rate ({churn_rate:.1%}) is outside typical business range — verify label correctness")

    return issues


def load_and_validate(path: str) -> pd.DataFrame:
    df = pd.read_csv(path)
    issues = validate(df)
    if issues:
        print(f"⚠ {len(issues)} data quality issue(s) found:")
        for i in issues:
            print(f"  - {i}")
    else:
        print("✓ Data validation passed — no issues found.")
    return df


if __name__ == "__main__":
    path = sys.argv[1] if len(sys.argv) > 1 else "data/customer_churn.csv"
    df = load_and_validate(path)
    print(f"\nDataset: {df.shape[0]} rows, {df.shape[1]} columns")
    print(f"Churn rate: {df['Churn'].mean():.1%}")
