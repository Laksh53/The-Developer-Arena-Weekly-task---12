"""
eda.py
Generates the exploratory analysis figures used in the notebook and business report.
"""
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import seaborn as sns
import pandas as pd
from pathlib import Path

sns.set_style("whitegrid")
PALETTE = {"0": "#4C72B0", "1": "#C44E52"}


def run_eda(df: pd.DataFrame, out_dir: Path):
    out_dir.mkdir(parents=True, exist_ok=True)
    df = df.copy()
    df["ChurnLabel"] = df["Churn"].map({0: "Retained", 1: "Churned"})

    # 1. Churn distribution
    fig, ax = plt.subplots(figsize=(5, 4))
    df["ChurnLabel"].value_counts().plot(kind="bar", color=["#4C72B0", "#C44E52"], ax=ax)
    ax.set_title("Churn Distribution (n=500)")
    ax.set_ylabel("Customers")
    for i, v in enumerate(df["ChurnLabel"].value_counts()):
        ax.text(i, v + 5, str(v), ha="center", fontweight="bold")
    plt.tight_layout()
    fig.savefig(out_dir / "01_churn_distribution.png", dpi=120)
    plt.close(fig)

    # 2. Churn rate by contract type
    fig, ax = plt.subplots(figsize=(6, 4))
    rate = df.groupby("Contract")["Churn"].mean().sort_values(ascending=False) * 100
    rate.plot(kind="bar", color="#C44E52", ax=ax)
    ax.set_title("Churn Rate by Contract Type")
    ax.set_ylabel("Churn Rate (%)")
    plt.xticks(rotation=20)
    plt.tight_layout()
    fig.savefig(out_dir / "02_churn_by_contract.png", dpi=120)
    plt.close(fig)

    # 3. Tenure distribution by churn
    fig, ax = plt.subplots(figsize=(6, 4))
    sns.kdeplot(data=df, x="Tenure", hue="ChurnLabel", fill=True, common_norm=False, ax=ax,
                palette=["#4C72B0", "#C44E52"])
    ax.set_title("Tenure Distribution: Churned vs Retained")
    plt.tight_layout()
    fig.savefig(out_dir / "03_tenure_by_churn.png", dpi=120)
    plt.close(fig)

    # 4. Monthly charges by churn
    fig, ax = plt.subplots(figsize=(6, 4))
    sns.boxplot(data=df, x="ChurnLabel", y="MonthlyCharges", ax=ax,
                palette=["#4C72B0", "#C44E52"])
    ax.set_title("Monthly Charges: Churned vs Retained")
    plt.tight_layout()
    fig.savefig(out_dir / "04_monthlycharges_by_churn.png", dpi=120)
    plt.close(fig)

    # 5. Churn rate by payment method
    fig, ax = plt.subplots(figsize=(6, 4))
    rate2 = df.groupby("PaymentMethod")["Churn"].mean().sort_values(ascending=False) * 100
    rate2.plot(kind="bar", color="#DD8452", ax=ax)
    ax.set_title("Churn Rate by Payment Method")
    ax.set_ylabel("Churn Rate (%)")
    plt.xticks(rotation=20)
    plt.tight_layout()
    fig.savefig(out_dir / "05_churn_by_payment.png", dpi=120)
    plt.close(fig)

    # 6. Correlation heatmap (numeric)
    fig, ax = plt.subplots(figsize=(6, 5))
    numeric = df[["Tenure", "MonthlyCharges", "TotalCharges", "SeniorCitizen", "Churn"]]
    sns.heatmap(numeric.corr(), annot=True, cmap="coolwarm", center=0, ax=ax, fmt=".2f")
    ax.set_title("Correlation Matrix (Numeric Features)")
    plt.tight_layout()
    fig.savefig(out_dir / "06_correlation_heatmap.png", dpi=120)
    plt.close(fig)

    # Summary stats for narrative
    summary = {
        "churn_rate_overall": float(df["Churn"].mean()),
        "churn_rate_by_contract": df.groupby("Contract")["Churn"].mean().to_dict(),
        "churn_rate_by_payment": df.groupby("PaymentMethod")["Churn"].mean().to_dict(),
        "avg_tenure_churned": float(df[df.Churn == 1]["Tenure"].mean()),
        "avg_tenure_retained": float(df[df.Churn == 0]["Tenure"].mean()),
        "avg_monthlycharges_churned": float(df[df.Churn == 1]["MonthlyCharges"].mean()),
        "avg_monthlycharges_retained": float(df[df.Churn == 0]["MonthlyCharges"].mean()),
    }
    return summary


if __name__ == "__main__":
    import json
    root = Path(__file__).parent.parent
    df = pd.read_csv(root / "data" / "customer_churn.csv")
    summary = run_eda(df, root / "supplementary")
    with open(root / "reports" / "eda_summary.json", "w") as f:
        json.dump(summary, f, indent=2)
    print(json.dumps(summary, indent=2))
