from app.models.models import StudentProfile, Opportunity, OpportunityCategory
from app.services.skill_gap import analyze_skill_gap

def test_skill_gap_analysis():
    profile = StudentProfile(
        skills=[
            {"name": "Python", "level": "Advanced"},
            {"name": "FastAPI", "level": "Intermediate"}
        ]
    )

    opp = Opportunity(
        title="Backend Opportunity",
        organization="Org",
        category=OpportunityCategory.HACKATHON,
        description="Desc",
        requirements="Req",
        deadline="2026-12-31",
        required_skills=["Python", "FastAPI", "Docker", "Redis"]
    )

    res = analyze_skill_gap(profile, opp)
    assert res.skill_alignment_score == 50.0
    assert "Python" in res.matched_skills
    assert "FastAPI" in res.matched_skills
    assert "Docker" in res.missing_skills
    assert "Redis" in res.missing_skills
