from app.models.models import StudentProfile, Opportunity, OpportunityCategory, OpportunityMode
from app.services.eligibility import check_eligibility

def test_eligibility_engine_rules():
    profile = StudentProfile(
        degree="B.Tech",
        branch="Computer Science",
        graduation_year=2027,
        cgpa=8.5
    )

    opp = Opportunity(
        title="AI Hackathon",
        organization="Test Org",
        category=OpportunityCategory.HACKATHON,
        description="Desc",
        requirements="Req",
        mode=OpportunityMode.ONLINE,
        deadline="2026-12-31",
        min_cgpa=8.0,
        allowed_degrees=["B.Tech"],
        allowed_branches=["Computer Science"],
        allowed_grad_years=[2027]
    )

    res = check_eligibility(profile, opp)
    assert res.eligible is True
    assert res.score == 100.0
    assert len(res.reasons) >= 3
    assert len(res.missing_criteria) == 0

def test_eligibility_engine_ineligible():
    profile = StudentProfile(
        degree="B.Sc",
        branch="History",
        graduation_year=2025,
        cgpa=6.0
    )

    opp = Opportunity(
        title="Exclusive Hackathon",
        organization="Test Org",
        category=OpportunityCategory.HACKATHON,
        description="Desc",
        requirements="Req",
        mode=OpportunityMode.ONLINE,
        deadline="2026-12-31",
        min_cgpa=8.0,
        allowed_degrees=["B.Tech"],
        allowed_branches=["Computer Science"],
        allowed_grad_years=[2027]
    )

    res = check_eligibility(profile, opp)
    assert res.eligible is False
    assert res.score < 50.0
    assert len(res.missing_criteria) > 0
