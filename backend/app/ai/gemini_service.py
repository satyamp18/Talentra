import os
import json
import hashlib
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from app.core.config import settings
from app.models.models import StudentProfile, Opportunity, AIExplanationCache
from app.schemas.schemas import AIExplanationResponse

# Try importing google.generativeai safely
try:
    import google.generativeai as genai
    HAS_GENAI = True
except ImportError:
    HAS_GENAI = False

class GeminiService:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        if self.api_key and HAS_GENAI:
            genai.configure(api_key=self.api_key)
            self.model = genai.GenerativeModel('gemini-1.5-flash')
        else:
            self.model = None

    def get_explanation(
        self,
        db: Session,
        profile: StudentProfile,
        opportunity: Opportunity,
        skill_gap_analysis: Dict[str, Any] = None,
        eligibility_analysis: Dict[str, Any] = None
    ) -> AIExplanationResponse:

        # 1. Compute profile hash
        skills_str = ",".join([s.get("name", "") if isinstance(s, dict) else str(s) for s in (profile.skills or [])])
        profile_str = f"{profile.id}-{profile.degree}-{profile.branch}-{profile.graduation_year}-{skills_str}"
        profile_hash = hashlib.md5(profile_str.encode("utf-8")).hexdigest()

        # 2. Check DB Cache
        cached = db.query(AIExplanationCache).filter(
            AIExplanationCache.opportunity_id == opportunity.id,
            AIExplanationCache.profile_hash == profile_hash
        ).first()

        if cached:
            return AIExplanationResponse(
                why_matched=cached.why_matched,
                skill_gap_insights=cached.skill_gap_summary,
                cached=True
            )

        # 3. If Gemini model available & key set, call Gemini API
        if self.model and self.api_key:
            try:
                why_matched, skill_gap_insights = self._call_gemini_api(profile, opportunity, skill_gap_analysis, eligibility_analysis)
            except Exception as e:
                print(f"Gemini API Error, falling back to deterministic template: {e}")
                why_matched, skill_gap_insights = self._generate_fallback(profile, opportunity, skill_gap_analysis)
        else:
            why_matched, skill_gap_insights = self._generate_fallback(profile, opportunity, skill_gap_analysis)

        # 4. Save to Cache
        try:
            cache_entry = AIExplanationCache(
                opportunity_id=opportunity.id,
                profile_hash=profile_hash,
                why_matched=why_matched,
                skill_gap_summary=skill_gap_insights
            )
            db.add(cache_entry)
            db.commit()
        except Exception:
            db.rollback()

        return AIExplanationResponse(
            why_matched=why_matched,
            skill_gap_insights=skill_gap_insights,
            cached=False
        )

    def _call_gemini_api(self, profile, opp, skill_gap, eligibility):
        prompt = f"""
You are Talentra's AI Opportunity Advisor.
Analyze the following student profile and opportunity match details:

STUDENT PROFILE:
- Degree: {profile.degree} in {profile.branch} (Grad Year: {profile.graduation_year}, CGPA: {profile.cgpa})
- Skills: {[s.get('name') if isinstance(s, dict) else s for s in (profile.skills or [])]}
- Interests: {profile.interests}

OPPORTUNITY:
- Title: {opp.title} ({opp.category})
- Organization: {opp.organization}
- Description: {opp.description}
- Required Skills: {opp.required_skills}

MATCH ANALYSIS:
- Matched Skills: {skill_gap.get('matched_skills', []) if skill_gap else []}
- Missing Skills: {skill_gap.get('missing_skills', []) if skill_gap else []}
- Eligibility: {eligibility.get('reasons', []) if eligibility else []}

Task:
Return a strictly valid JSON object with two keys:
"why_matched": A list of 3-4 concise, encouraging bullet points explaining why this opportunity matches the student's potential.
"skill_gap_insights": A list of 2-3 actionable advice bullet points for bridging missing skills.

JSON response:
"""
        response = self.model.generate_content(prompt)
        text = response.text.strip()
        # Clean JSON markdown fences if present
        if text.startswith("```json"):
            text = text[7:]
        if text.endswith("```"):
            text = text[:-3]
        
        parsed = json.loads(text.strip())
        return parsed.get("why_matched", []), parsed.get("skill_gap_insights", [])

    def _generate_fallback(self, profile, opp, skill_gap):
        matched_skills = skill_gap.get("matched_skills", []) if skill_gap else []
        missing_skills = skill_gap.get("missing_skills", []) if skill_gap else []

        why = []
        if matched_skills:
            why.append(f"Your proficiency in {', '.join(matched_skills[:2])} matches key requirements.")
        else:
            why.append(f"Your background in {profile.branch or 'engineering'} aligns with this role.")

        if profile.graduation_year:
            why.append(f"Your graduation year ({profile.graduation_year}) satisfies the eligibility criteria.")

        interests_matched = [i for i in (profile.interests or []) if i.lower() in (opp.description or "").lower()]
        if interests_matched:
            why.append(f"Directly intersects with your expressed interest in {interests_matched[0]}.")
        else:
            why.append(f"Offered by {opp.organization}, providing strong growth potential.")

        gaps = []
        if missing_skills:
            gaps.append(f"Learning {missing_skills[0]} will significantly boost your selection probability.")
            if len(missing_skills) > 1:
                gaps.append(f"Consider exploring hands-on projects with {missing_skills[1]}.")
        else:
            gaps.append("Your current skillset covers all explicitly required prerequisites.")

        return why, gaps

_gemini_service = None
def get_gemini_service() -> GeminiService:
    global _gemini_service
    if _gemini_service is None:
        _gemini_service = GeminiService()
    return _gemini_service
