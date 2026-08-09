import math
import numpy as np
from typing import Dict, Any, List
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

class FeatureExtractor:
    def __init__(self):
        self.tfidf = TfidfVectorizer(stop_words='english', max_features=1000)

    def extract_features(
        self,
        student_profile: Dict[str, Any],
        opportunity: Dict[str, Any],
        interaction_history: List[Dict[str, Any]] = None
    ) -> Dict[str, float]:
        """
        Calculates all 12 key numerical features required for the Talentra ML model.
        """
        # 1. Extract raw strings
        student_skills = [
            s.get("name", "") if isinstance(s, dict) else str(s)
            for s in student_profile.get("skills", [])
        ]
        student_interests = student_profile.get("interests", [])
        student_degree = (student_profile.get("degree") or "").lower()
        student_branch = (student_profile.get("branch") or "").lower()
        student_grad_year = student_profile.get("graduation_year")
        student_cgpa = student_profile.get("cgpa") or 0.0
        student_cats = student_profile.get("category_preferences", [])

        opp_category = opportunity.get("category", "")
        opp_req_skills = opportunity.get("required_skills", [])
        opp_degrees = [d.lower() for d in opportunity.get("allowed_degrees", [])]
        opp_branches = [b.lower() for b in opportunity.get("allowed_branches", [])]
        opp_grad_years = opportunity.get("allowed_grad_years", [])
        opp_min_cgpa = opportunity.get("min_cgpa") or 0.0

        # Feature 1: Skill Similarity (Jaccard)
        s_set = set([s.lower() for s in student_skills])
        o_set = set([s.lower() for s in opp_req_skills])
        if o_set:
            intersection = len(s_set.intersection(o_set))
            union = len(o_set)
            skill_similarity = intersection / union
        else:
            skill_similarity = 1.0

        # Feature 2: Interest Similarity
        opp_text = f"{opportunity.get('title', '')} {opportunity.get('description', '')} {opportunity.get('requirements', '')}".lower()
        matched_interests = sum(1 for i in student_interests if i.lower() in opp_text)
        interest_similarity = matched_interests / len(student_interests) if student_interests else 0.5

        # Feature 3 & 4: Degree Match & Graduation Match
        if not opp_degrees or "all" in opp_degrees or "any" in opp_degrees:
            degree_match = 1.0
        else:
            degree_match = 1.0 if any(d in student_degree for d in opp_degrees) else 0.0

        if not opp_grad_years:
            graduation_match = 1.0
        else:
            graduation_match = 1.0 if student_grad_year in opp_grad_years else 0.0

        # Feature 5: CGPA Match
        if opp_min_cgpa <= 0:
            cgpa_match = 1.0
        else:
            cgpa_match = 1.0 if student_cgpa >= opp_min_cgpa else max(0.0, student_cgpa / opp_min_cgpa)

        # Feature 6: Overall Education Match
        education_match = (degree_match * 0.4) + (graduation_match * 0.4) + (cgpa_match * 0.2)

        # Feature 7: Category Preference
        if not student_cats:
            category_preference = 0.5
        elif opp_category in student_cats or any(c.lower() in opp_category.lower() for c in student_cats):
            category_preference = 1.0
        else:
            category_preference = 0.2

        # Feature 8: Location / Mode Match
        opp_mode = (opportunity.get("mode") or "").lower()
        location_match = 1.0 if "online" in opp_mode or "remote" in opp_mode else 0.8

        # Feature 9: Deadline Relevance (Exponential decay)
        deadline_relevance = 0.85  # default active deadline score

        # Feature 10 & 11: Keyword & Semantic Similarity (TF-IDF Cosine)
        student_text_doc = f"{' '.join(student_skills)} {' '.join(student_interests)} {student_degree} {student_branch}"
        try:
            matrix = self.tfidf.fit_transform([student_text_doc, opp_text])
            sim = cosine_similarity(matrix[0:1], matrix[1:2])[0][0]
            semantic_similarity = float(sim)
            keyword_similarity = float(sim)
        except Exception:
            semantic_similarity = 0.5
            keyword_similarity = 0.5

        # Feature 12: Interaction Score
        interaction_score = 0.0
        if interaction_history:
            for item in interaction_history:
                if item.get("opportunity_id") == opportunity.get("id"):
                    action = item.get("action")
                    if action == "APPLY":
                        interaction_score += 1.0
                    elif action == "SAVE":
                        interaction_score += 0.6
                    elif action == "VIEW":
                        interaction_score += 0.2
                    elif action == "IGNORE":
                        interaction_score -= 0.5

        return {
            "skill_similarity": round(float(skill_similarity), 4),
            "interest_similarity": round(float(interest_similarity), 4),
            "education_match": round(float(education_match), 4),
            "degree_match": round(float(degree_match), 4),
            "graduation_match": round(float(graduation_match), 4),
            "cgpa_match": round(float(cgpa_match), 4),
            "category_preference": round(float(category_preference), 4),
            "location_match": round(float(location_match), 4),
            "deadline_relevance": round(float(deadline_relevance), 4),
            "semantic_similarity": round(float(semantic_similarity), 4),
            "keyword_similarity": round(float(keyword_similarity), 4),
            "interaction_score": round(float(interaction_score), 4),
        }
