"""
feature_importance.py
Extracts and plots feature importances from the trained model.
Image output goes to supplementary/ — same convention as eda.py.
Run standalone: python src/feature_importance.py
"""
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import joblib
import pandas as pd
from pathlib import Path


def get_importances(model) -> pd.DataFrame:
    prep = model.named_steps["prep"]
    clf = model.named_steps["clf"]

    num_features = prep.transformers_[0][2]
    cat_encoder = prep.transformers_[1][1]
    cat_features_raw = prep.transformers_[1][2]
    cat_names = list(cat_encoder.get_feature_names_out(cat_features_raw))
    all_names = list(num_features) + cat_names

    return pd.DataFrame(
        {"feature": all_names, "importance": clf.feature_importances_}
    ).sort_values("importance", ascending=False)


def plot_importances(imp_df: pd.DataFrame, out_path: Path, top_n: int = 10):
    fig, ax = plt.subplots(figsize=(7, 5))
    top = imp_df.head(top_n).iloc[::-1]
    ax.barh(top["feature"], top["importance"], color="#4C72B0")
    ax.set_title(f"Top {top_n} Feature Importances (Random Forest)")
    plt.tight_layout()
    fig.savefig(out_path, dpi=120)
    plt.close(fig)


if __name__ == "__main__":
    root = Path(__file__).parent.parent
    model = joblib.load(root / "models" / "churn_model.pkl")

    imp_df = get_importances(model)
    print(imp_df.to_string(index=False))

    supplementary_dir = root / "supplementary"
    supplementary_dir.mkdir(exist_ok=True)
    plot_importances(imp_df, supplementary_dir / "07_feature_importance.png")

    reports_dir = root / "reports"
    reports_dir.mkdir(exist_ok=True)
    imp_df.to_csv(reports_dir / "feature_importance.csv", index=False)

    print(f"\nPlot saved to {supplementary_dir / '07_feature_importance.png'}")
    print(f"Table saved to {reports_dir / 'feature_importance.csv'}")
