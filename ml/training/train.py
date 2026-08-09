import os
import joblib
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score
from xgboost import XGBClassifier
from ml.data.generate_bootstrap_data import generate_synthetic_dataset

MODEL_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "models")

def train_model():
    os.makedirs(MODEL_DIR, exist_ok=True)
    
    print("Generating synthetic bootstrap training data...")
    df = generate_synthetic_dataset(2000)
    
    feature_cols = [
        "skill_similarity", "interest_similarity", "education_match",
        "degree_match", "graduation_match", "cgpa_match",
        "category_preference", "location_match", "deadline_relevance",
        "semantic_similarity", "keyword_similarity", "interaction_score"
    ]
    
    X = df[feature_cols]
    y = df["relevant"]

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    print("Training XGBoost Recommendation Model...")
    model = XGBClassifier(
        n_estimators=100,
        max_depth=4,
        learning_rate=0.05,
        random_state=42,
        eval_metric="logloss"
    )
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    y_proba = model.predict_proba(X_test)[:, 1]

    acc = accuracy_score(y_test, y_pred)
    prec = precision_score(y_test, y_pred)
    rec = recall_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred)
    auc = roc_auc_score(y_test, y_proba)

    print("\n--- MODEL EVALUATION METRICS ---")
    print(f"Accuracy:  {acc:.4f}")
    print(f"Precision: {prec:.4f}")
    print(f"Recall:    {rec:.4f}")
    print(f"F1 Score:  {f1:.4f}")
    print(f"ROC-AUC:   {auc:.4f}\n")

    model_path = os.path.join(MODEL_DIR, "xgb_recommender.joblib")
    joblib.dump(model, model_path)
    print(f"Model saved successfully to {model_path}")
    return model

if __name__ == "__main__":
    train_model()
