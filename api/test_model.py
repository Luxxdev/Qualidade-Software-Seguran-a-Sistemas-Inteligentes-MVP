"""Performance test for the embedded model.

A model can only be deployed if it meets the minimum metrics below on the saved test set.
To check a candidate model before replacing the current one:
    MODEL_PATH=path/to/candidate.pkl pytest -v
"""
import os
from pathlib import Path

import joblib
import pandas as pd
import pytest
from sklearn.metrics import accuracy_score, f1_score, recall_score

ML_PATH = Path(__file__).resolve().parent / "MachineLearning"
MODEL_PATH = Path(os.environ.get("MODEL_PATH", ML_PATH / "models" / "model_pipeline.pkl"))
X_TEST_PATH = ML_PATH / "data" / "X_test.csv"
Y_TEST_PATH = ML_PATH / "data" / "y_test.csv"

# Minimum requirements, justified in the notebook (section 9)
THRESHOLDS = {
    "accuracy": 0.80,
    "recall": 0.75,  # recall of class 1 (claim): main metric
    "f1": 0.72,
}

METRICS = {
    "accuracy": accuracy_score,
    "recall": recall_score,
    "f1": f1_score,
}


@pytest.fixture(scope="module")
def predictions():
    """Loads the model and the saved test set once, and returns (y_true, y_pred)."""
    model = joblib.load(MODEL_PATH)
    X_test = pd.read_csv(X_TEST_PATH)
    y_test = pd.read_csv(Y_TEST_PATH).squeeze("columns")
    return y_test, model.predict(X_test)


@pytest.mark.parametrize("metric", THRESHOLDS)
def test_model_meets_threshold(predictions, metric):
    y_true, y_pred = predictions
    score = METRICS[metric](y_true, y_pred)
    assert score >= THRESHOLDS[metric], (
        f"{metric} = {score:.3f} is below the minimum of {THRESHOLDS[metric]:.2f}")
