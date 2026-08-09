from datetime import datetime
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, EmailStr, Field
from app.models.models import (
    UserRole, OpportunityCategory, OpportunityMode, OpportunityFeeType,
    OpportunityStatus, ApplicationStatus, InteractionAction
)

# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserOut"

class TokenData(BaseModel):
    sub: Optional[str] = None

# User Auth Schemas
class UserRegister(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6)

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class SkillItem(BaseModel):
    name: str
    level: str = "Intermediate"  # Beginner, Intermediate, Advanced

class StudentProfileBase(BaseModel):
    college: Optional[str] = None
    degree: Optional[str] = None
    branch: Optional[str] = None
    graduation_year: Optional[int] = None
    cgpa: Optional[float] = None
    country: Optional[str] = None
    city: Optional[str] = None
    skills: List[SkillItem] = []
    interests: List[str] = []
    category_preferences: List[str] = []
    goals: List[str] = []

class StudentProfileUpdate(StudentProfileBase):
    pass

class StudentProfileOut(StudentProfileBase):
    id: int
    user_id: int
    profile_strength: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class UserOut(BaseModel):
    id: int
    email: EmailStr
    full_name: str
    role: UserRole
    created_at: datetime
    profile: Optional[StudentProfileOut] = None

    class Config:
        from_attributes = True

# Opportunity Schemas
class OpportunityBase(BaseModel):
    title: str
    organization: str
    category: OpportunityCategory
    description: str
    requirements: str
    benefits: Optional[str] = None
    mode: OpportunityMode = OpportunityMode.ONLINE
    location: str = "Remote/Online"
    deadline: str
    deadline_date: Optional[datetime] = None
    fee_type: OpportunityFeeType = OpportunityFeeType.FREE
    amount_or_prize: Optional[str] = None
    status: OpportunityStatus = OpportunityStatus.VERIFIED
    is_demo: bool = True
    url: Optional[str] = None
    min_cgpa: float = 0.0
    allowed_degrees: List[str] = []
    allowed_branches: List[str] = []
    allowed_grad_years: List[int] = []
    required_skills: List[str] = []

class OpportunityCreate(OpportunityBase):
    pass

class OpportunityUpdate(BaseModel):
    title: Optional[str] = None
    organization: Optional[str] = None
    category: Optional[OpportunityCategory] = None
    description: Optional[str] = None
    requirements: Optional[str] = None
    benefits: Optional[str] = None
    mode: Optional[OpportunityMode] = None
    location: Optional[str] = None
    deadline: Optional[str] = None
    fee_type: Optional[OpportunityFeeType] = None
    amount_or_prize: Optional[str] = None
    status: Optional[OpportunityStatus] = None
    url: Optional[str] = None
    min_cgpa: Optional[float] = None
    allowed_degrees: Optional[List[str]] = None
    allowed_branches: Optional[List[str]] = None
    allowed_grad_years: Optional[List[int]] = None
    required_skills: Optional[List[str]] = None

class OpportunityOut(OpportunityBase):
    id: int
    created_at: datetime
    updated_at: datetime
    is_saved: Optional[bool] = False
    application_status: Optional[str] = None

    class Config:
        from_attributes = True

class OpportunityListResponse(BaseModel):
    total: int
    page: int
    size: int
    total_pages: int
    items: List[OpportunityOut]

# Eligibility & Matching Schemas
class EligibilityResult(BaseModel):
    eligible: bool
    status: str  # "eligible", "partially_eligible", "ineligible"
    score: float  # 0 to 100
    reasons: List[str]
    missing_criteria: List[str]

class SkillGapItem(BaseModel):
    skill: str
    status: str  # "MATCHED", "MISSING"
    proficiency_needed: Optional[str] = "Intermediate"

class SkillGapAnalysis(BaseModel):
    skill_alignment_score: float  # 0 to 100
    matched_skills: List[str]
    missing_skills: List[str]
    detailed_gap: List[SkillGapItem]

class MatchScoreBreakdown(BaseModel):
    overall_match: float
    skill_alignment: float
    interest_alignment: float
    eligibility_score: float
    education_fit: float
    deadline_relevance: float

class AIExplanationResponse(BaseModel):
    why_matched: List[str]
    skill_gap_insights: List[str]
    cached: bool = False

class RecommendationItem(BaseModel):
    opportunity: OpportunityOut
    match_score: float
    scores: MatchScoreBreakdown
    eligibility: EligibilityResult
    skill_gap: SkillGapAnalysis
    why_matched: List[str]

# Application & Interaction Schemas
class ApplicationCreate(BaseModel):
    opportunity_id: int
    status: ApplicationStatus = ApplicationStatus.SAVED
    notes: Optional[str] = None

class ApplicationUpdate(BaseModel):
    status: ApplicationStatus
    notes: Optional[str] = None

class ApplicationOut(BaseModel):
    id: int
    user_id: int
    opportunity_id: int
    status: ApplicationStatus
    notes: Optional[str] = None
    applied_at: datetime
    updated_at: datetime
    opportunity: OpportunityOut

    class Config:
        from_attributes = True

class InteractionCreate(BaseModel):
    opportunity_id: int
    action: InteractionAction
    extra_data: Optional[Dict[str, Any]] = None

class InteractionOut(BaseModel):
    id: int
    user_id: int
    opportunity_id: int
    action: InteractionAction
    timestamp: datetime

    class Config:
        from_attributes = True

# Dashboard & Analytics Schemas
class DashboardSummary(BaseModel):
    profile_strength: int
    recommendations_count: int
    saved_count: int
    applications_count: int
    top_matches: List[RecommendationItem]
    skill_gap_insights: List[Dict[str, str]]
    upcoming_deadlines: List[OpportunityOut]
    personalized_insight: str

class AnalyticsSummary(BaseModel):
    category_distribution: List[Dict[str, Any]]
    application_statuses: List[Dict[str, Any]]
    interaction_trends: List[Dict[str, Any]]
    skill_match_rates: List[Dict[str, Any]]

class AdminMetrics(BaseModel):
    total_opportunities: int
    active_opportunities: int
    total_users: int
    total_applications: int
    total_interactions: int
    category_counts: Dict[str, int]
