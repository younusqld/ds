# ChurnGuard — ML Customer Churn Prediction Dashboard

A full-stack ML dashboard predicting customer churn using 5 classifiers. The built frontend is bundled with the repo — **no Node.js required** to run.

## Quick Start (After `git clone`)

### Requirements
- Python 3.8+
- pip

### 1. Install Python dependencies

**Windows (double-click):**
```
setup.bat
```

**Or manually:**
```bash
pip install -r backend/requirements.txt
```

### 2. Run the app

```bash
cd backend
python app.py
```

### 3. Open in browser

➜ **http://localhost:5001**

That's it. No npm, no Vite, no second terminal needed.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19 + Vite (pre-built, committed to repo) |
| **Styling** | Tailwind CSS v4, Framer Motion |
| **Charts** | Recharts |
| **Backend** | Python 3, Flask |
| **ML Models** | Scikit-Learn, XGBoost |

## ML Models

1. **Logistic Regression** — Baseline linear classifier
2. **Random Forest** — Ensemble of decision trees
3. **XGBoost** — Gradient boosted trees
4. **SVM** — Support Vector Machine (RBF kernel)
5. **Neural Network** — Multi-Layer Perceptron (128→64→32)

## Project Structure

```
churn-dashboard/
├── backend/
│   ├── app.py                  # Flask API + serves frontend
│   ├── model_training.py       # Trains all 5 models
│   ├── prediction_pipeline.py  # Preprocessing + inference
│   ├── requirements.txt
│   └── models/                 # Pre-trained .pkl models (committed)
├── frontend/
│   ├── dist/                   # Pre-built React app (committed)
│   └── src/                    # React source (for development)
├── setup.bat                   # Windows one-click setup
└── .gitignore
```

## API Endpoints

| Method | Endpoint | Description |
|--------|---------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/metrics` | All 5 model metrics |
| `GET` | `/api/feature-importance?model=<name>` | Feature importance |
| `GET` | `/api/models` | List available models |
| `POST` | `/api/predict` | Predict churn for a customer |

## Features

- **Dashboard** — KPI cards, radar chart comparing models, churn risk distribution
- **Predict Churn** — Multi-step form → animated gauge chart + feature importance
- **Model Performance** — Side-by-side metrics, comparison table, per-model feature importance

## Rebuilding the Frontend (Development Only)

Only needed if you modify the React source code:

```bash
cd frontend
npm install
npm run build   # outputs to frontend/dist/
```
