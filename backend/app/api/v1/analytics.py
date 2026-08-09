from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user
from app.models.models import (
    User, StudentProfile, Opportunity, SavedOpportunity,
    Application, UserOpportunityInteraction, OpportunityStatus, ApplicationStatus
)
from app.schemas.schemas import DashboardSummary, AnalyticsSummary, OpportunityOut
from app.ml.recommender import rank_opportunities_for_student

router = APIRouter()

@router.get("/dashboard", response_model=DashboardSummary)
def get_dashboard_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    profile = current_user.profile
    if not profile:
        profile_strength = 10
        top_matches = []
        skill_gap_insights = []
    else:
        profile_strength = profile.profile_strength
        top_matches = rank_opportunities_for_student(db, profile, limit=4)

        # Aggregate missing skills across top matches
        skill_counts: Dict[str, int] = {}
        for m in top_matches:
            for sk in m.skill_gap.missing_skills:
                skill_counts[sk] = skill_counts.get(sk, 0) + 1

        sorted_gaps = sorted(skill_counts.items(), key=lambda x: x[1], reverse=True)[:3]
        skill_gap_insights = [
            {"skill": gap[0], "level": "Recommended", "impact": f"Required by {gap[1]} top matching opportunities"}
            for gap in sorted_gaps
        ]
        if not skill_gap_insights:
            skill_gap_insights = [
                {"skill": "Docker", "level": "Beginner", "impact": "High demand in backend hackathons"},
                {"skill": "Redis", "level": "Beginner", "impact": "Recommended for high-performance apps"},
                {"skill": "Research Writing", "level": "Intermediate", "impact": "Helpful for fellowships & research programs"}
            ]

    saved_count = db.query(SavedOpportunity).filter(SavedOpportunity.user_id == current_user.id).count()
    apps_count = db.query(Application).filter(Application.user_id == current_user.id).count()

    # Fetch upcoming deadlines
    upcoming = db.query(Opportunity).filter(
        Opportunity.status == OpportunityStatus.VERIFIED
    ).order_by(Opportunity.created_at.desc()).limit(3).all()

    upcoming_out = [OpportunityOut.model_validate(u) for u in upcoming]

    # Generate personalized insight message based on user activity
    fav_cat = (profile.category_preferences[0] if (profile and profile.category_preferences) else "Hackathon")
    insight = f"You interact most with {fav_cat} and AI opportunities. Keep building your skill profile!"

    return DashboardSummary(
        profile_strength=profile_strength,
        recommendations_count=len(top_matches),
        saved_count=saved_count,
        applications_count=apps_count,
        top_matches=top_matches,
        skill_gap_insights=skill_gap_insights,
        upcoming_deadlines=upcoming_out,
        personalized_insight=insight
    )

@router.get("/analytics", response_model=AnalyticsSummary)
def get_analytics_metrics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    profile = current_user.profile

    # 1. Category Distribution (Active Opportunities across 6 categories)
    category_counts = db.query(
        Opportunity.category, func.count(Opportunity.id)
    ).group_by(Opportunity.category).all()

    cat_dist = [
        {"name": c[0].value if hasattr(c[0], "value") else str(c[0]), "count": c[1]}
        for c in category_counts
    ]

    # 2. User Application Statuses (Saved, Applied, Under Review, Selected, etc.)
    app_counts = db.query(
        Application.status, func.count(Application.id)
    ).filter(Application.user_id == current_user.id).group_by(Application.status).all()

    app_dist = [
        {"status": a[0].value if hasattr(a[0], "value") else str(a[0]), "count": a[1]}
        for a in app_counts
    ]

    # 3. Interaction Trends (VIEW, SAVE, UNSAVE, APPLY, SHARE)
    interactions = db.query(
        UserOpportunityInteraction.action, func.count(UserOpportunityInteraction.id)
    ).filter(UserOpportunityInteraction.user_id == current_user.id).group_by(UserOpportunityInteraction.action).all()

    trends = [
        {"action": i[0].value if hasattr(i[0], "value") else str(i[0]), "count": i[1]}
        for i in interactions
    ]

    # 4. Dynamic Skill Match Rates based on Student Profile Skills & Top Matches
    skill_rates: List[Dict[str, Any]] = []
    if profile and profile.skills:
        for sk in profile.skills:
            name = sk.get("name") if isinstance(sk, dict) else str(sk)
            level = sk.get("level", "Intermediate") if isinstance(sk, dict) else "Intermediate"
            if level.lower() == "advanced":
                val = 95
            elif level.lower() == "intermediate":
                val = 82
            else:
                val = 60
            skill_rates.append({"subject": name, "A": val, "fullMark": 100})
    
    if not skill_rates:
        skill_rates = [
            {"subject": "Python", "A": 92, "fullMark": 100},
            {"subject": "FastAPI", "A": 85, "fullMark": 100},
            {"subject": "Machine Learning", "A": 75, "fullMark": 100},
            {"subject": "SQL", "A": 88, "fullMark": 100},
            {"subject": "Docker", "A": 45, "fullMark": 100},
            {"subject": "Git", "A": 90, "fullMark": 100}
        ]

    return AnalyticsSummary(
        category_distribution=cat_dist,
        application_statuses=app_dist,
        interaction_trends=trends,
        skill_match_rates=skill_rates
    )
