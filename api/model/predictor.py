from pathlib import Path

import joblib
import pandas as pd

ML_PATH = Path(__file__).resolve().parent.parent / "MachineLearning"
MODEL_PATH = ML_PATH / "models" / "model_pipeline.pkl"

# Same column order used to train the pipeline in the notebook
FEATURES = [
    "age", "gender", "driving_experience", "education", "income",
    "credit_score", "vehicle_ownership", "vehicle_year", "married", "children",
    "annual_mileage", "vehicle_type", "speeding_violations", "duis", "past_accidents",
]


def load_pipeline(path=MODEL_PATH):
    """Loads the exported pipeline (imputer + scaler + classifier).

    Only trusted files should be loaded: unpickling can execute code."""
    return joblib.load(path)


def predict_outcome(pipeline, features: dict) -> int:
    """Returns the predicted class (0 = no claim, 1 = claim) for one customer."""
    data = pd.DataFrame([features], columns=FEATURES)
    return int(pipeline.predict(data)[0])
