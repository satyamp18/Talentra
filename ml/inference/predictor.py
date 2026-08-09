import os
import joblib
import pandas as pd
import numpy as np
from typing import Dict, Any, List
from ml.preprocessing.feature_extractor import FeatureExtractor

MODEL_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "models", "xgb_recommender.joblib")

class Predictor:
    def __init__(self):
        self.extractor = FeatureExtractor()
        self.model = None
        self._load_model()

    def _load_model(self):
        if os.path.exists(MODEL_PATH):
            try:
                self.model = joblib.load(MODEL_PATH)
            except Exception as e:
                print(f"Warning: Could not load trained ML model from {MODEL_PATH}: {e}")
                self.model = None

    def predict_match(
        self,
        student_profile: Dict[str, Any],
        opportunity: Dict[str, Any],
        interaction_history: List[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Calculates feature vector and outputs ML relevance probability & score breakdown.
        """
        features = self.extractor.extract_features(student_profile, opportunity, interaction_history)

        if self.model is not None:
            df_feat = pd.DataFrame([features])
            try:
                prob = float(self.model.predict_proba(df_feat)[0][1])
            except Exception:
                prob = self._heuristic_blend(features)
        else:
            prob = self._heuristic_blend(features)

        # Configurable initial weighting rules:
        # 30% Skill, 20% Interest, 20% Eligibility, 10% Education, 10% Category, 10% Deadline
        skill_score = features["skill_similarity"] * 100.0
        interest_score = features["interest_similarity"] * 100.0
        education_score = features["education_match"] * 100.0
        deadline_score = features["deadline_relevance"] * 100.0
        
        # Calculate ensemble match score
        raw_blend = (
            0.35 * prob * 100.0 +
            0.25 * skill_score +
            0.20 * interest_score +
            0.10 * education_score +
            0.10 * deadline_score +
            (features["interaction_score"] * 5.0)
        )
        
        final_match_score = round(min(max(raw_blend, 15.0), 99.0), 1)

        return {
            "overall_match": final_match_score,
            "ml_probability": round(prob, 4),
            "skill_alignment": round(skill_score, 1),
            "interest_alignment": round(interest_score, 1),
            "education_fit": round(education_score, 1),
            "deadline_relevance": round(deadline_score, 1),
            "features": features
        }

    def _heuristic_blend(self, f: Dict[str, float]) -> float:
        return (
            0.30 * f["skill_similarity"] +
            0.25 * f["interest_similarity"] +
            0.20 * f["education_match"] +
            0.15 * f["semantic_similarity"] +
            0.10 * f["category_preference"]
        )

_predictor_instance = None

def get_predictor() -> Predictor:
    global _predictor_instance
    if _predictor_instance is None:
        _predictor_instance = Predictor()
    return _predictor_instance
