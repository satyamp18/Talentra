from typing import List
from app.models.models import StudentProfile, Opportunity
from app.schemas.schemas import EligibilityResult

def check_eligibility(profile: StudentProfile, opportunity: Opportunity) -> EligibilityResult:
    reasons: List[str] = []
    missing_criteria: List[str] = []
    total_checks = 0
    passed_checks = 0

    # 1. Degree Check
    allowed_degrees = [d.lower() for d in (opportunity.allowed_degrees or [])]
    if allowed_degrees and "all" not in allowed_degrees and "any" not in allowed_degrees:
        total_checks += 1
        student_degree = (profile.degree or "").lower()
        if any(d in student_degree or student_degree in d for d in allowed_degrees):
            passed_checks += 1
            reasons.append(f"Degree requirement satisfied ({profile.degree or 'N/A'})")
        else:
            missing_criteria.append(f"Degree '{profile.degree or 'Not specified'}' does not match required: {', '.join(opportunity.allowed_degrees)}")
    else:
        reasons.append("Open to all academic degrees")

    # 2. Branch Check
    allowed_branches = [b.lower() for b in (opportunity.allowed_branches or [])]
    if allowed_branches and "all" not in allowed_branches and "any" not in allowed_branches:
        total_checks += 1
        student_branch = (profile.branch or "").lower()
        if any(b in student_branch or student_branch in b for b in allowed_branches):
            passed_checks += 1
            reasons.append(f"Branch/Major requirement satisfied ({profile.branch or 'N/A'})")
        else:
            missing_criteria.append(f"Branch '{profile.branch or 'Not specified'}' does not match required: {', '.join(opportunity.allowed_branches)}")
    else:
        reasons.append("Open to all engineering and academic branches")

    # 3. Graduation Year Check
    allowed_years = opportunity.allowed_grad_years or []
    if allowed_years:
        total_checks += 1
        if profile.graduation_year in allowed_years:
            passed_checks += 1
            reasons.append(f"Graduation year {profile.graduation_year} is eligible")
        else:
            missing_criteria.append(f"Graduation year {profile.graduation_year or 'Not specified'} not in eligible range ({', '.join(map(str, allowed_years))})")
    else:
        reasons.append("Open to all graduation batches")

    # 4. CGPA Requirement Check
    if opportunity.min_cgpa and opportunity.min_cgpa > 0:
        total_checks += 1
        student_cgpa = profile.cgpa or 0.0
        if student_cgpa >= opportunity.min_cgpa:
            passed_checks += 1
            reasons.append(f"CGPA requirement satisfied ({student_cgpa:.2f} >= {opportunity.min_cgpa:.2f})")
        else:
            missing_criteria.append(f"Minimum CGPA required is {opportunity.min_cgpa:.2f} (Your CGPA: {student_cgpa:.2f})")

    # Calculate overall eligibility score
    if total_checks == 0:
        score = 100.0
        status = "eligible"
        is_eligible = True
    else:
        score = round((passed_checks / total_checks) * 100, 1)
        if score == 100.0:
            status = "eligible"
            is_eligible = True
        elif score >= 50.0:
            status = "partially_eligible"
            is_eligible = True
        else:
            status = "ineligible"
            is_eligible = False

    return EligibilityResult(
        eligible=is_eligible,
        status=status,
        score=score,
        reasons=reasons,
        missing_criteria=missing_criteria
    )
