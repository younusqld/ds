"""
prediction_pipeline.py
Loads trained models and provides prediction + feature importance for a single customer.
"""

import os
import json
import numpy as np
import joblib

MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")

MODEL_FILES = {
    "Logistic Regression": "logistic_regression.pkl",
    "Random Forest": "random_forest.pkl",
    "XGBoost": "xgboost.pkl",
    "SVM": "svm.pkl",
    "Neural Network": "neural_network.pkl",
}

_cache = {}


def _load_resources():
    if _cache:
        return _cache
    _cache["scaler"] = joblib.load(os.path.join(MODELS_DIR, "scaler.pkl"))
    _cache["encoders"] = joblib.load(os.path.join(MODELS_DIR, "encoders.pkl"))
    _cache["feature_cols"] = joblib.load(os.path.join(MODELS_DIR, "feature_cols.pkl"))
    _cache["models"] = {
        name: joblib.load(os.path.join(MODELS_DIR, fname))
        for name, fname in MODEL_FILES.items()
    }
    with open(os.path.join(MODELS_DIR, "metrics.json")) as f:
        _cache["metrics"] = json.load(f)
    with open(os.path.join(MODELS_DIR, "feature_importance.json")) as f:
        _cache["feature_importance"] = json.load(f)
    return _cache


def get_metrics():
    return _load_resources()["metrics"]


def get_feature_importance(model_name: str):
    fi = _load_resources()["feature_importance"]
    return fi.get(model_name, [])


def predict(customer_data: dict, model_name: str = "Random Forest"):
    """
    customer_data keys:
        tenure (int), monthly_charges (float), total_charges (float),
        contract (str), internet_service (str), payment_method (str),
        tech_support (str), online_security (str), paperless_billing (int/bool),
        senior_citizen (int/bool), gender (int), partner (int/bool),
        dependents (int/bool), phone_service (int/bool), multiple_lines (str)
    """
    cache = _load_resources()
    scaler = cache["scaler"]
    encoders = cache["encoders"]
    feature_cols = cache["feature_cols"]
    model = cache["models"][model_name]

    # Build feature vector
    cd = customer_data.copy()
    cat_cols = ["contract", "internet_service", "payment_method",
                "tech_support", "online_security", "multiple_lines"]
    for col in cat_cols:
        le = encoders[col]
        val = cd[col]
        if val in le.classes_:
            cd[col] = int(le.transform([val])[0])
        else:
            cd[col] = 0  # fallback

    row = [cd[c] for c in feature_cols]
    X = np.array(row).reshape(1, -1)
    X_scaled = scaler.transform(X)

    if hasattr(model, "predict_proba"):
        proba = model.predict_proba(X_scaled)[0]
        churn_prob = float(proba[1])
    else:
        pred = model.predict(X_scaled)[0]
        churn_prob = float(pred)

    predicted_class = int(churn_prob >= 0.5)
    risk_level = (
        "High" if churn_prob >= 0.70
        else "Medium" if churn_prob >= 0.40
        else "Low"
    )

    return {
        "churn_probability": round(churn_prob * 100, 1),
        "predicted_class": predicted_class,
        "risk_level": risk_level,
        "model_used": model_name,
    }
