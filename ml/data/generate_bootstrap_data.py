import random
import pandas as pd
import numpy as np

def generate_synthetic_dataset(num_samples=1000, random_seed=42):
    """
    Generates synthetic bootstrap student-opportunity interaction features
    and ground truth relevance labels for training the XGBoost / RandomForest model.
    """
    np.random.seed(random_seed)
    random.seed(random_seed)

    data = []
    for _ in range(num_samples):
        skill_sim = np.random.beta(2, 2)
        interest_sim = np.random.beta(2, 2)
        degree_match = np.random.choice([0.0, 1.0], p=[0.2, 0.8])
        grad_match = np.random.choice([0.0, 1.0], p=[0.25, 0.75])
        cgpa_match = np.random.uniform(0.5, 1.0)
        
        education_match = (degree_match * 0.4) + (grad_match * 0.4) + (cgpa_match * 0.2)
        category_pref = np.random.choice([0.2, 0.5, 1.0], p=[0.2, 0.3, 0.5])
        location_match = np.random.choice([0.8, 1.0], p=[0.3, 0.7])
        deadline_rel = np.random.uniform(0.6, 1.0)
        semantic_sim = np.random.beta(3, 2)
        keyword_sim = semantic_sim * np.random.uniform(0.8, 1.1)
        interaction_score = np.random.choice([0.0, 0.2, 0.6, 1.0, -0.5], p=[0.5, 0.2, 0.15, 0.1, 0.05])

        # Formula for synthetic relevance ground truth
        weighted_score = (
            0.30 * skill_sim +
            0.20 * interest_sim +
            0.20 * education_match +
            0.15 * category_pref +
            0.15 * semantic_sim +
            0.10 * interaction_score
        )
        
        # Label 1 if score >= 0.55 else 0
        relevant = 1 if weighted_score >= 0.55 else 0

        data.append({
            "skill_similarity": skill_sim,
            "interest_similarity": interest_sim,
            "education_match": education_match,
            "degree_match": degree_match,
            "graduation_match": grad_match,
            "cgpa_match": cgpa_match,
            "category_preference": category_pref,
            "location_match": location_match,
            "deadline_relevance": deadline_rel,
            "semantic_similarity": semantic_sim,
            "keyword_similarity": keyword_sim,
            "interaction_score": interaction_score,
            "relevant": relevant
        })

    df = pd.DataFrame(data)
    return df

if __name__ == "__main__":
    df = generate_synthetic_dataset(1500)
    df.to_csv("ml/data/synthetic_train.csv", index=False)
    print(f"Generated bootstrap dataset with {len(df)} samples.")
