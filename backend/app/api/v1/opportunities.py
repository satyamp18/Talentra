from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user
from app.models.models import User, Opportunity, SavedOpportunity, Application, OpportunityStatus, OpportunityCategory
from app.schemas.schemas import (
    OpportunityOut, OpportunityListResponse, EligibilityResult, SkillGapAnalysis, AIExplanationResponse
)
from app.services.eligibility import check_eligibility
from app.services.skill_gap import analyze_skill_gap
from app.ai.gemini_service import get_gemini_service

router = APIRouter()

@router.get("", response_model=OpportunityListResponse)
def get_opportunities(
    search: Optional[str] = None,
    category: Optional[str] = None,
    mode: Optional[str] = None,
    fee_type: Optional[str] = None,
    page: int = Query(1, ge=1),
    size: int = Query(12, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user)
):
    query = db.query(Opportunity).filter(Opportunity.status == OpportunityStatus.VERIFIED)

    if search:
        s = f"%{search}%"
        query = query.filter(
            (Opportunity.title.ilike(s)) |
            (Opportunity.organization.ilike(s)) |
            (Opportunity.description.ilike(s))
        )

    if category:
        # Match enum value or exact category string
        query = query.filter(Opportunity.category == category)

    if mode:
        query = query.filter(Opportunity.mode == mode)

    if fee_type:
        query = query.filter(Opportunity.fee_type == fee_type)

    total = query.count()
    total_pages = (total + size - 1) // size

    offset = (page - 1) * size
    items = query.order_by(Opportunity.created_at.desc()).offset(offset).limit(size).all()

    # Annotate with user's saved / applied state if user logged in
    user_saved_ids = set()
    user_app_statuses = {}
    if current_user:
        saved = db.query(SavedOpportunity).filter(SavedOpportunity.user_id == current_user.id).all()
        user_saved_ids = {s.opportunity_id for s in saved}

        apps = db.query(Application).filter(Application.user_id == current_user.id).all()
        user_app_statuses = {a.opportunity_id: a.status.value if hasattr(a.status, 'value') else str(a.status) for a in apps}

    result_items = []
    for item in items:
        out = OpportunityOut.model_validate(item)
        out.is_saved = item.id in user_saved_ids
        out.application_status = user_app_statuses.get(item.id, None)
        result_items.append(out)

    return OpportunityListResponse(
        total=total,
        page=page,
        size=size,
        total_pages=total_pages,
        items=result_items
    )

@router.get("/{opportunity_id}", response_model=OpportunityOut)
def get_opportunity_by_id(
    opportunity_id: int,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user)
):
    opp = db.query(Opportunity).filter(Opportunity.id == opportunity_id).first()
    if not opp:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Opportunity not found")

    out = OpportunityOut.model_validate(opp)
    if current_user:
        saved = db.query(SavedOpportunity).filter(
            SavedOpportunity.user_id == current_user.id,
            SavedOpportunity.opportunity_id == opportunity_id
        ).first()
        out.is_saved = saved is not None

        app_rec = db.query(Application).filter(
            Application.user_id == current_user.id,
            Application.opportunity_id == opportunity_id
        ).first()
        out.application_status = app_rec.status.value if app_rec and hasattr(app_rec.status, 'value') else (str(app_rec.status) if app_rec else None)

    return out

@router.get("/{opportunity_id}/eligibility", response_model=EligibilityResult)
def get_opportunity_eligibility(
    opportunity_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    opp = db.query(Opportunity).filter(Opportunity.id == opportunity_id).first()
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")
    if not current_user.profile:
        raise HTTPException(status_code=400, detail="Student profile incomplete")

    return check_eligibility(current_user.profile, opp)

@router.get("/{opportunity_id}/skill-gap", response_model=SkillGapAnalysis)
def get_opportunity_skill_gap(
    opportunity_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    opp = db.query(Opportunity).filter(Opportunity.id == opportunity_id).first()
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")
    if not current_user.profile:
        raise HTTPException(status_code=400, detail="Student profile incomplete")

    return analyze_skill_gap(current_user.profile, opp)

@router.get("/{opportunity_id}/ai-explanation", response_model=AIExplanationResponse)
def get_opportunity_ai_explanation(
    opportunity_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    opp = db.query(Opportunity).filter(Opportunity.id == opportunity_id).first()
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")
    if not current_user.profile:
        raise HTTPException(status_code=400, detail="Student profile incomplete")

    eligibility = check_eligibility(current_user.profile, opp)
    skill_gap = analyze_skill_gap(current_user.profile, opp)

    gemini_service = get_gemini_service()
    return gemini_service.get_explanation(
        db,
        current_user.profile,
        opp,
        skill_gap_analysis=skill_gap.model_dump(),
        eligibility_analysis=eligibility.model_dump()
    )
