"""
model_training.py
Trains 5 ML classifiers on the Telco Customer Churn dataset (synthetically generated),
evaluates each, and saves models + metrics to disk.
"""

import os
import json
import warnings
import numpy as np
import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC
from sklearn.neural_network import MLPClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, classification_report
from xgboost import XGBClassifier

warnings.filterwarnings("ignore")

MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")
os.makedirs(MODELS_DIR, exist_ok=True)


def generate_synthetic_data(n=5000, random_state=42):
    """Generate a realistic synthetic Telco churn dataset."""
    np.random.seed(random_state)

    tenure = np.random.exponential(scale=30, size=n).clip(1, 72).astype(int)
    monthly_charges = np.random.normal(65, 25, n).clip(18, 120)
    total_charges = tenure * monthly_charges + np.random.normal(0, 50, n)
    total_charges = total_charges.clip(0)

    contract = np.random.choice(
        ["Month-to-month", "One year", "Two year"],
        size=n,
        p=[0.55, 0.25, 0.20]
    )
    internet_service = np.random.choice(
        ["Fiber optic", "DSL", "No"],
        size=n,
        p=[0.44, 0.34, 0.22]
    )
    payment_method = np.random.choice(
        ["Electronic check", "Mailed check", "Bank transfer (automatic)", "Credit card (automatic)"],
        size=n,
        p=[0.34, 0.23, 0.22, 0.21]
    )
    tech_support = np.random.choice(["Yes", "No", "No internet service"], size=n, p=[0.29, 0.49, 0.22])
    online_security = np.random.choice(["Yes", "No", "No internet service"], size=n, p=[0.28, 0.50, 0.22])
    paperless_billing = np.random.choice([1, 0], size=n, p=[0.59, 0.41])
    senior_citizen = np.random.choice([0, 1], size=n, p=[0.84, 0.16])
    gender = np.random.choice([0, 1], size=n)
    partner = np.random.choice([0, 1], size=n, p=[0.52, 0.48])
    dependents = np.random.choice([0, 1], size=n, p=[0.70, 0.30])
    phone_service = np.random.choice([0, 1], size=n, p=[0.09, 0.91])
    multiple_lines = np.random.choice(["Yes", "No", "No phone service"], size=n, p=[0.42, 0.48, 0.10])

    # Compute churn probability based on realistic factors
    churn_prob = (
        0.40 * (contract == "Month-to-month").astype(float)
        + 0.10 * (internet_service == "Fiber optic").astype(float)
        + 0.08 * (payment_method == "Electronic check").astype(float)
        + 0.06 * (tech_support == "No").astype(float)
        + 0.05 * (online_security == "No").astype(float)
        + 0.04 * paperless_billing.astype(float)
        + 0.03 * senior_citizen.astype(float)
        - 0.01 * (tenure / 72)
        - 0.005 * (monthly_charges / 120)
        + np.random.uniform(-0.1, 0.1, n)
    )
    churn_prob = churn_prob.clip(0.02, 0.98)
    churn = (np.random.uniform(size=n) < churn_prob).astype(int)

    df = pd.DataFrame({
        "tenure": tenure,
        "monthly_charges": monthly_charges.round(2),
        "total_charges": total_charges.round(2),
        "contract": contract,
        "internet_service": internet_service,
        "payment_method": payment_method,
        "tech_support": tech_support,
        "online_security": online_security,
        "paperless_billing": paperless_billing,
        "senior_citizen": senior_citizen,
        "gender": gender,
        "partner": partner,
        "dependents": dependents,
        "phone_service": phone_service,
        "multiple_lines": multiple_lines,
        "churn": churn
    })
    return df


def preprocess(df: pd.DataFrame):
    """Encode categorical variables and scale numeric ones."""
    df = df.copy()

    cat_cols = ["contract", "internet_service", "payment_method", "tech_support",
                "online_security", "multiple_lines"]
    encoders = {}
    for col in cat_cols:
        le = LabelEncoder()
        df[col] = le.fit_transform(df[col])
        encoders[col] = le

    feature_cols = [
        "tenure", "monthly_charges", "total_charges", "contract",
        "internet_service", "payment_method", "tech_support", "online_security",
        "paperless_billing", "senior_citizen", "gender", "partner",
        "dependents", "phone_service", "multiple_lines"
    ]

    X = df[feature_cols].values
    y = df["churn"].values

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    return X_scaled, y, scaler, encoders, feature_cols


def train_and_evaluate():
    """Train all 5 models, compute metrics, save everything."""
    print("Generating synthetic data...")
    df = generate_synthetic_data(n=6000)

    print("Preprocessing...")
    X, y, scaler, encoders, feature_cols = preprocess(df)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )

    models = {
        "Logistic Regression": LogisticRegression(max_iter=500, random_state=42),
        "Random Forest": RandomForestClassifier(n_estimators=200, random_state=42, n_jobs=-1),
        "XGBoost": XGBClassifier(n_estimators=200, learning_rate=0.05, max_depth=5,
                                  use_label_encoder=False, eval_metric="logloss",
                                  random_state=42, verbosity=0),
        "SVM": SVC(kernel="rbf", probability=True, random_state=42),
        "Neural Network": MLPClassifier(
            hidden_layer_sizes=(128, 64, 32),
            activation="relu",
            max_iter=500,
            random_state=42,
            early_stopping=True
        ),
    }

    metrics_all = {}
    feature_importance_all = {}

    for name, model in models.items():
        print(f"Training {name}...")
        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)

        acc = round(accuracy_score(y_test, y_pred) * 100, 2)
        prec = round(precision_score(y_test, y_pred, zero_division=0) * 100, 2)
        rec = round(recall_score(y_test, y_pred, zero_division=0) * 100, 2)
        f1 = round(f1_score(y_test, y_pred, zero_division=0) * 100, 2)

        metrics_all[name] = {
            "accuracy": acc,
            "precision": prec,
            "recall": rec,
            "f1": f1
        }

        # Feature importance
        if hasattr(model, "feature_importances_"):
            importances = model.feature_importances_
        elif hasattr(model, "coef_"):
            importances = np.abs(model.coef_[0])
        else:
            importances = np.ones(len(feature_cols)) / len(feature_cols)

        importances = importances / importances.sum() * 100
        feature_importance_all[name] = [
            {"feature": f, "importance": round(float(imp), 2)}
            for f, imp in sorted(
                zip(feature_cols, importances),
                key=lambda x: x[1],
                reverse=True
            )
        ]

        safe_name = name.lower().replace(" ", "_")
        joblib.dump(model, os.path.join(MODELS_DIR, f"{safe_name}.pkl"))
        print(f"  -> Saved {safe_name}.pkl | Acc: {acc}%  F1: {f1}%")

    joblib.dump(scaler, os.path.join(MODELS_DIR, "scaler.pkl"))
    joblib.dump(encoders, os.path.join(MODELS_DIR, "encoders.pkl"))
    joblib.dump(feature_cols, os.path.join(MODELS_DIR, "feature_cols.pkl"))

    with open(os.path.join(MODELS_DIR, "metrics.json"), "w") as f:
        json.dump(metrics_all, f, indent=2)

    with open(os.path.join(MODELS_DIR, "feature_importance.json"), "w") as f:
        json.dump(feature_importance_all, f, indent=2)

    print("\n✅ All models trained and saved successfully!")
    print("\nModel Metrics Summary:")
    for name, m in metrics_all.items():
        print(f"  {name:20s} | Acc: {m['accuracy']}% | F1: {m['f1']}%")

    return metrics_all


if __name__ == "__main__":
    train_and_evaluate()
