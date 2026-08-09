import os
import sys
from typing import List, Dict, Any

BACKEND_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

from sqlalchemy.orm import Session
from app.models.models import StudentProfile, Opportunity, UserOpportunityInteraction, OpportunityStatus
from app.services.eligibility import check_eligibility
from app.services.skill_gap import analyze_skill_gap
from app.schemas.schemas import RecommendationItem, MatchScoreBreakdown, OpportunityOut
from ml.inference.predictor import get_predictor

def rank_opportunities_for_student(
    db: Session,
    profile: StudentProfile,
    limit: int = 20,
    category_filter: str = None
) -> List[RecommendationItem]:

    # 1. Fetch active verified opportunities
    query = db.query(Opportunity).filter(Opportunity.status == OpportunityStatus.VERIFIED)
    
    opportunities = query.all()

    # Filter category safely in Python if requested
    if category_filter:
        cat_lower = category_filter.lower()
        opportunities = [
            opp for opp in opportunities
            if (opp.category.value.lower() if hasattr(opp.category, "value") else str(opp.category).lower()) == cat_lower
        ]

    # 2. Fetch interaction history for dynamic personalization feedback loop
    interactions = db.query(UserOpportunityInteraction).filter(
        UserOpportunityInteraction.user_id == profile.user_id
    ).all() if profile and profile.user_id else []
    
    interaction_history = [
        {
            "opportunity_id": i.opportunity_id,
            "action": i.action.value if hasattr(i.action, "value") else str(i.action)
        }
        for i in interactions
    ]

    # Convert student profile to dict for ML predictor
    student_dict = {
        "skills": profile.skills if profile else [],
        "interests": profile.interests if profile else [],
        "degree": profile.degree if profile else None,
        "branch": profile.branch if profile else None,
        "graduation_year": profile.graduation_year if profile else None,
        "cgpa": profile.cgpa if profile else None,
        "category_preferences": profile.category_preferences if profile else [],
        "goals": profile.goals if profile else []
    }

    predictor = get_predictor()
    results: List[RecommendationItem] = []

    # Check if student profile is empty or partial
    has_profile_details = profile and (profile.degree or profile.branch or (profile.skills and len(profile.skills) > 0))

    for opp in opportunities:
        # Check Eligibility
        eligibility = check_eligibility(profile, opp) if profile else None
        
        if not eligibility:
            from app.schemas.schemas import EligibilityResult
            eligibility = EligibilityResult(
                eligible=True,
                status="eligible",
                score=100.0,
                reasons=["Open for discovery"],
                missing_criteria=[]
            )

        # Skill Gap Analysis
        skill_gap = analyze_skill_gap(profile, opp) if profile else None
        if not skill_gap:
            from app.schemas.schemas import SkillGapAnalysis
            skill_gap = SkillGapAnalysis(
                skill_alignment_score=80.0,
                matched_skills=[],
                missing_skills=opp.required_skills or [],
                detailed_gap=[]
            )

        # Convert opportunity to dict
        opp_dict = {
            "id": opp.id,
            "title": opp.title,
            "category": opp.category.value if hasattr(opp.category, "value") else str(opp.category),
            "description": opp.description,
            "requirements": opp.requirements,
            "required_skills": opp.required_skills or [],
            "allowed_degrees": opp.allowed_degrees or [],
            "allowed_branches": opp.allowed_branches or [],
            "allowed_grad_years": opp.allowed_grad_years or [],
            "min_cgpa": opp.min_cgpa,
            "mode": opp.mode.value if hasattr(opp.mode, "value") else str(opp.mode)
        }

        # Predict ML Match Scores
        prediction = predictor.predict_match(student_dict, opp_dict, interaction_history)

        # Combine ML Score with Eligibility Score
        # If student has filled profile and is strictly ineligible (< 30%), lower match score instead of hiding
        eligibility_weight = eligibility.score if has_profile_details else 85.0
        overall_match = round(
            (prediction["overall_match"] * 0.65) + (eligibility_weight * 0.35), 1
        )

        scores_breakdown = MatchScoreBreakdown(
            overall_match=overall_match,
            skill_alignment=prediction["skill_alignment"],
            interest_alignment=prediction["interest_alignment"],
            eligibility_score=eligibility.score,
            education_fit=prediction["education_fit"],
            deadline_relevance=prediction["deadline_relevance"]
        )

        # Why Matched bullet points
        why_matched = []
        if skill_gap.matched_skills:
            why_matched.append(f"Matches your {', '.join(skill_gap.matched_skills[:2])} skills.")
        if eligibility.eligible:
            why_matched.append(f"Your {profile.degree if profile and profile.degree else 'academic'} profile satisfies eligibility.")
        if profile and profile.interests and any(i.lower() in opp.description.lower() for i in profile.interests):
            why_matched.append("Aligns directly with your selected learning interests.")
        if not why_matched:
            why_matched.append("High overall skill and domain alignment for your profile.")

        opp_out = OpportunityOut.model_validate(opp)

        item = RecommendationItem(
            opportunity=opp_out,
            match_score=overall_match,
            scores=scores_breakdown,
            eligibility=eligibility,
            skill_gap=skill_gap,
            why_matched=why_matched
        )
        results.append(item)

    # Sort descending by match score
    results.sort(key=lambda x: x.match_score, reverse=True)
    return results[:limit]
