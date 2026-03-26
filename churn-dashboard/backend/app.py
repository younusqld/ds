"""
app.py — Flask REST API + Static Frontend Server for Customer Churn Prediction Dashboard
Run:  python app.py
Then open:  http://localhost:5001
"""

import os
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
import traceback
from prediction_pipeline import predict, get_metrics, get_feature_importance

# Resolve path to the built React app (frontend/dist from backend folder)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIST = os.path.join(BASE_DIR, "..", "frontend", "dist")

app = Flask(__name__, static_folder=FRONTEND_DIST, static_url_path="")
CORS(app)


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "message": "Churn Prediction API is running"})


@app.route("/api/metrics", methods=["GET"])
def metrics():
    """Return evaluation metrics for all 5 models."""
    try:
        data = get_metrics()
        return jsonify({"success": True, "metrics": data})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/feature-importance", methods=["GET"])
def feature_importance():
    """Return feature importance for a specific model."""
    model_name = request.args.get("model", "Random Forest")
    try:
        data = get_feature_importance(model_name)
        return jsonify({"success": True, "feature_importance": data, "model": model_name})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/predict", methods=["POST"])
def predict_churn():
    """Predict churn for a given customer payload."""
    try:
        body = request.get_json(force=True)
        customer_data = body.get("customer", {})
        model_name = body.get("model", "Random Forest")

        required = [
            "tenure", "monthly_charges", "total_charges", "contract",
            "internet_service", "payment_method", "tech_support",
            "online_security", "paperless_billing", "senior_citizen",
            "gender", "partner", "dependents", "phone_service", "multiple_lines"
        ]
        missing = [k for k in required if k not in customer_data]
        if missing:
            return jsonify({"success": False, "error": f"Missing fields: {missing}"}), 400

        # Type coercion
        customer_data["tenure"] = int(customer_data["tenure"])
        customer_data["monthly_charges"] = float(customer_data["monthly_charges"])
        customer_data["total_charges"] = float(customer_data["total_charges"])
        customer_data["paperless_billing"] = int(customer_data["paperless_billing"])
        customer_data["senior_citizen"] = int(customer_data["senior_citizen"])
        customer_data["gender"] = int(customer_data["gender"])
        customer_data["partner"] = int(customer_data["partner"])
        customer_data["dependents"] = int(customer_data["dependents"])
        customer_data["phone_service"] = int(customer_data["phone_service"])

        result = predict(customer_data, model_name)
        fi = get_feature_importance(model_name)[:8]

        return jsonify({
            "success": True,
            "prediction": result,
            "feature_importance": fi
        })
    except Exception as e:
        traceback.print_exc()
        return jsonify({"success": False, "error": str(e)}), 500



@app.route("/api/models", methods=["GET"])
def available_models():
    return jsonify({
        "models": [
            "Logistic Regression",
            "Random Forest",
            "XGBoost",
            "SVM",
            "Neural Network"
        ]
    })


# ── Serve React SPA ──────────────────────────────────────────────────────────
@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_frontend(path):
    """Serve the built React app. Falls back to index.html for SPA routing."""
    if path and os.path.exists(os.path.join(FRONTEND_DIST, path)):
        return send_from_directory(FRONTEND_DIST, path)
    return send_from_directory(FRONTEND_DIST, "index.html")


if __name__ == "__main__":
    dist_exists = os.path.isdir(FRONTEND_DIST)
    if not dist_exists:
        print("⚠️  Frontend build not found. Run: cd frontend && npm run build")
    print("🚀 Churn Dashboard running at http://localhost:5001")
    app.run(host="0.0.0.0", port=5001, debug=False)
