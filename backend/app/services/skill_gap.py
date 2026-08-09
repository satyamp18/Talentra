from typing import List, Dict, Any
from app.models.models import StudentProfile, Opportunity
from app.schemas.schemas import SkillGapAnalysis, SkillGapItem

def analyze_skill_gap(profile: StudentProfile, opportunity: Opportunity) -> SkillGapAnalysis:
    # Extract student skill names normalized
    student_skills_raw = profile.skills or []
    student_skill_names = set()
    for item in student_skills_raw:
        if isinstance(item, dict) and "name" in item:
            student_skill_names.add(item["name"].strip().lower())
        elif isinstance(item, str):
            student_skill_names.add(item.strip().lower())

    required_skills = opportunity.required_skills or []
    if not required_skills:
        return SkillGapAnalysis(
            skill_alignment_score=100.0,
            matched_skills=[],
            missing_skills=[],
            detailed_gap=[]
        )

    matched: List[str] = []
    missing: List[str] = []
    detailed_gap: List[SkillGapItem] = []

    for req_skill in required_skills:
        req_norm = req_skill.strip().lower()
        # Check direct or partial match
        is_matched = any(
            req_norm == sk or req_norm in sk or sk in req_norm
            for sk in student_skill_names
        )

        if is_matched:
            matched.append(req_skill)
            detailed_gap.append(SkillGapItem(
                skill=req_skill,
                status="MATCHED",
                proficiency_needed="Intermediate"
            ))
        else:
            missing.append(req_skill)
            detailed_gap.append(SkillGapItem(
                skill=req_skill,
                status="MISSING",
                proficiency_needed="Beginner to Intermediate"
            ))

    score = round((len(matched) / len(required_skills)) * 100.0, 1)

    return SkillGapAnalysis(
        skill_alignment_score=score,
        matched_skills=matched,
        missing_skills=missing,
        detailed_gap=detailed_gap
    )
