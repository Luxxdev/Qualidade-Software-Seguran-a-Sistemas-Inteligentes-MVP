# Car Insurance Claim Predictor

MVP for the course **Qualidade de Software, Segurança e Sistemas Inteligentes** (PUC-Rio).

A classification model predicts whether a car insurance customer will **make a claim** during the policy period,
based on their profile and driving history. The model is trained in a Colab notebook and embedded in a simple
full stack application (Flask API + HTML/CSS/JS front-end), where new customers can be entered and the prediction is shown on screen.

## Repository structure

```
├── api/
│   ├── app.py                    # Flask API (routes)
│   ├── model/                    # database (SQLAlchemy) and model loading/prediction
│   ├── schemas/                  # request/response schemas (pydantic)
│   ├── MachineLearning/
│   │   ├── car_insurance_claim.ipynb   # notebook (in Portuguese)
│   │   ├── data/                 # dataset + saved test set (X_test.csv, y_test.csv)
│   │   └── models/               # exported pipeline (model_pipeline.pkl)
│   ├── test_model.py             # model performance test (PyTest)
│   └── requirements.txt
└── front/                        # index.html, styles.css, script.js
```

## Notebook

`api/MachineLearning/car_insurance_claim.ipynb` covers the whole process: loading the data from its raw GitHub URL,
exploratory analysis, preprocessing, stratified holdout split, KNN / Decision Tree / Naive Bayes / SVM with 10-fold
cross-validation and pipelines (original, normalized and standardized data), hyperparameter tuning with GridSearchCV,
final evaluation on the test set, model export, a reflection on secure software practices, and conclusions.
It runs from start to end in Google Colab with no setup.

**Dataset:** [Car Insurance Data (Kaggle)](https://www.kaggle.com/datasets/sagnik1511/car-insurance-data):
10,000 customers, target `OUTCOME` (1 = made a claim). The `ID`, `POSTAL_CODE` and `RACE` columns are dropped
(data minimization and sensitive data), leaving 15 features.

**Final model:** SVM (RBF kernel, `C=10`, `gamma=0.1`, balanced class weights) with median imputation and MinMax scaling,
exported as a single scikit-learn pipeline. Test set results: accuracy 0.828, recall 0.799, F1 0.744.

## How to run

Requires Python 3.12. The library versions in `requirements.txt` must be kept: the `.pkl` was exported with
`scikit-learn==1.10.0`.

### API

```bash
cd api
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
flask run --host 0.0.0.0 --port 5000
```

The API documentation is available at [http://localhost:5000/openapi](http://localhost:5000/openapi).

| Method | Route | Description |
|---|---|---|
| POST | `/claim` | Predicts the outcome for a new customer and saves the record |
| GET | `/claims` | Lists all records |
| GET | `/claim?name=` | Gets a record by name |
| DELETE | `/claim?name=` | Deletes a record by name |

### Front-end

With the API running, open `front/index.html` in the browser. Click **New prediction**, fill in the customer's data
and the result (**Claim** / **No claim**) is shown on the new card. Records can be searched and deleted by name.

### Model test

```bash
cd api
pytest -v
```

The test loads the exported pipeline and the saved test set and checks the minimum requirements for deployment:
**accuracy ≥ 0.80, recall (claim) ≥ 0.75 and F1 ≥ 0.72**. A substitute model that does not meet them fails the test.
To check a candidate model before replacing the current one: `MODEL_PATH=path/to/candidate.pkl pytest -v`.
