from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user
from app.models.models import User, Opportunity
from app.schemas.schemas import RecommendationItem
from app.ml.recommender import rank_opportunities_for_student
from app.services.eligibility import check_eligibility
from app.services.skill_gap import analyze_skill_gap
from ml.inference.predictor import get_predictor

router = APIRouter()

@router.get("", response_model=List[RecommendationItem])
def get_recommendations(
    limit: int = Query(20, ge=1, le=50),
    category: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not current_user.profile:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Student profile is incomplete.")

    return rank_opportunities_for_student(
        db,
        current_user.profile,
        limit=limit,
        category_filter=category
    )

@router.get("/{opportunity_id}/match", response_model=RecommendationItem)
def get_recommendation_match_detail(
    opportunity_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not current_user.profile:
        raise HTTPException(status_code=400, detail="Student profile incomplete")

    opp = db.query(Opportunity).filter(Opportunity.id == opportunity_id).first()
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    ranks = rank_opportunities_for_student(db, current_user.profile, limit=100)
    for r in ranks:
        if r.opportunity.id == opportunity_id:
            return r

    # Fallback if not in top 100
    eligibility = check_eligibility(current_user.profile, opp)
    skill_gap = analyze_skill_gap(current_user.profile, opp)
    predictor = get_predictor()

    student_dict = {
        "skills": current_user.profile.skills or [],
        "interests": current_user.profile.interests or [],
        "degree": current_user.profile.degree,
        "branch": current_user.profile.branch,
        "graduation_year": current_user.profile.graduation_year,
        "cgpa": current_user.profile.cgpa,
        "category_preferences": current_user.profile.category_preferences or [],
        "goals": current_user.profile.goals or []
    }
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

    pred = predictor.predict_match(student_dict, opp_dict)
    from app.schemas.schemas import MatchScoreBreakdown, OpportunityOut
    scores = MatchScoreBreakdown(
        overall_match=pred["overall_match"],
        skill_alignment=pred["skill_alignment"],
        interest_alignment=pred["interest_alignment"],
        eligibility_score=eligibility.score,
        education_fit=pred["education_fit"],
        deadline_relevance=pred["deadline_relevance"]
    )

    return RecommendationItem(
        opportunity=OpportunityOut.model_validate(opp),
        match_score=pred["overall_match"],
        scores=scores,
        eligibility=eligibility,
        skill_gap=skill_gap,
        why_matched=["Matches your potential."]
    )
