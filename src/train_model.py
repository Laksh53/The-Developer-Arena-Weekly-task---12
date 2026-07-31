"""
train_model.py
Trains and tunes churn classifiers, selects the best by cross-validated ROC-AUC,
and saves the fitted pipeline + metrics to disk.

Why ROC-AUC as the selection metric, not accuracy:
with 500 rows and only 53 churners, accuracy is misleading (predicting "no churn"
for everyone scores 89.4%). ROC-AUC evaluates ranking quality across all thresholds,
which matters here because the business will pick an operating threshold based on
retention-campaign capacity, not a fixed 0.5 cutoff.

Why class_weight='balanced' instead of SMOTE:
with only 500 rows, synthetic oversampling (SMOTE) risks manufacturing near-duplicate
minority samples that inflate CV scores without adding real signal. class_weight
re-weights the existing 53 churn cases without fabricating data — the more honest
choice at this sample size.
"""
import json
import joblib
import numpy as np
import pandas as pd
from pathlib import Path
from sklearn.model_selection import train_test_split, GridSearchCV, StratifiedKFold
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.pipeline import Pipeline
from sklearn.metrics import (
    roc_auc_score, f1_score, precision_score, recall_score,
    accuracy_score, classification_report, confusion_matrix
)

import sys
sys.path.append(str(Path(__file__).parent))
from preprocessing import build_preprocessor, prepare_dataset, engineer_features
from data_validation import load_and_validate

RANDOM_STATE = 42


def get_model_grid():
    """Returns {name: (estimator, param_grid)} for the models we compare."""
    return {
        "logistic_regression": (
            LogisticRegression(class_weight="balanced", random_state=RANDOM_STATE, max_iter=2000),
            {"clf__C": [0.01, 0.1, 1, 10]},
        ),
        "random_forest": (
            RandomForestClassifier(class_weight="balanced", random_state=RANDOM_STATE),
            {
                "clf__n_estimators": [100, 200],
                "clf__max_depth": [3, 5, 8, None],
                "clf__min_samples_leaf": [1, 3, 5],
            },
        ),
        "gradient_boosting": (
            GradientBoostingClassifier(random_state=RANDOM_STATE),
            {
                "clf__n_estimators": [100, 200],
                "clf__max_depth": [2, 3, 4],
                "clf__learning_rate": [0.05, 0.1],
            },
        ),
    }


def train_and_select(X_train, y_train, cv_folds=5):
    preprocessor = build_preprocessor()
    cv = StratifiedKFold(n_splits=cv_folds, shuffle=True, random_state=RANDOM_STATE)

    results = {}
    best_score, best_name, best_model = -1, None, None

    for name, (estimator, param_grid) in get_model_grid().items():
        pipe = Pipeline([("prep", preprocessor), ("clf", estimator)])
        search = GridSearchCV(pipe, param_grid, cv=cv, scoring="roc_auc", n_jobs=-1)
        search.fit(X_train, y_train)
        results[name] = {
            "best_params": search.best_params_,
            "cv_roc_auc": search.best_score_,
        }
        print(f"{name}: CV ROC-AUC = {search.best_score_:.4f}  params={search.best_params_}")
        if search.best_score_ > best_score:
            best_score, best_name, best_model = search.best_score_, name, search.best_estimator_

    return best_name, best_model, results


def evaluate(model, X_test, y_test) -> dict:
    y_pred = model.predict(X_test)
    y_proba = model.predict_proba(X_test)[:, 1]
    metrics = {
        "accuracy": accuracy_score(y_test, y_pred),
        "precision": precision_score(y_test, y_pred, zero_division=0),
        "recall": recall_score(y_test, y_pred, zero_division=0),
        "f1": f1_score(y_test, y_pred, zero_division=0),
        "roc_auc": roc_auc_score(y_test, y_proba),
        "confusion_matrix": confusion_matrix(y_test, y_pred).tolist(),
    }
    print(classification_report(y_test, y_pred, target_names=["No Churn", "Churn"]))
    return metrics


def main():
    root = Path(__file__).parent.parent
    df = load_and_validate(str(root / "data" / "customer_churn.csv"))
    X, y = prepare_dataset(df)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, stratify=y, random_state=RANDOM_STATE
    )
    print(f"\nTrain: {X_train.shape[0]} rows ({y_train.sum()} churners) | "
          f"Test: {X_test.shape[0]} rows ({y_test.sum()} churners)\n")

    best_name, best_model, cv_results = train_and_select(X_train, y_train)
    print(f"\n=== Best model: {best_name} ===")

    test_metrics = evaluate(best_model, X_test, y_test)
    print(f"Test ROC-AUC: {test_metrics['roc_auc']:.4f}")

    # Persist model + metrics
    models_dir = root / "models"
    models_dir.mkdir(exist_ok=True)
    joblib.dump(best_model, models_dir / "churn_model.pkl")

    reports_dir = root / "reports"
    reports_dir.mkdir(exist_ok=True)
    with open(reports_dir / "model_metrics.json", "w") as f:
        json.dump({
            "best_model": best_name,
            "cv_results": cv_results,
            "test_metrics": test_metrics,
        }, f, indent=2)

    print(f"\nModel saved to {models_dir / 'churn_model.pkl'}")
    print(f"Metrics saved to {reports_dir / 'model_metrics.json'}")
    return best_name, best_model, test_metrics


if __name__ == "__main__":
    main()
