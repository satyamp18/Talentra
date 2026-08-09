from typing import Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_admin
from app.models.models import (
    User, Opportunity, Application, UserOpportunityInteraction, OpportunityStatus
)
from app.schemas.schemas import OpportunityCreate, OpportunityUpdate, OpportunityOut, AdminMetrics

router = APIRouter()

@router.get("/metrics", response_model=AdminMetrics)
def get_admin_metrics(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    total_opps = db.query(Opportunity).count()
    active_opps = db.query(Opportunity).filter(Opportunity.status == OpportunityStatus.VERIFIED).count()
    total_users = db.query(User).count()
    total_apps = db.query(Application).count()
    total_interactions = db.query(UserOpportunityInteraction).count()

    cat_counts_query = db.query(
        Opportunity.category, func.count(Opportunity.id)
    ).group_by(Opportunity.category).all()

    cat_counts = {
        (c[0].value if hasattr(c[0], "value") else str(c[0])): c[1]
        for c in cat_counts_query
    }

    return AdminMetrics(
        total_opportunities=total_opps,
        active_opportunities=active_opps,
        total_users=total_users,
        total_applications=total_apps,
        total_interactions=total_interactions,
        category_counts=cat_counts
    )

@router.post("/opportunities", response_model=OpportunityOut, status_code=status.HTTP_201_CREATED)
def create_opportunity(
    opp_in: OpportunityCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    opp = Opportunity(**opp_in.model_dump())
    db.add(opp)
    db.commit()
    db.refresh(opp)
    return OpportunityOut.model_validate(opp)

@router.put("/opportunities/{opportunity_id}", response_model=OpportunityOut)
def update_opportunity(
    opportunity_id: int,
    opp_in: OpportunityUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    opp = db.query(Opportunity).filter(Opportunity.id == opportunity_id).first()
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    update_data = opp_in.model_dump(exclude_unset=True)
    for field, val in update_data.items():
        setattr(opp, field, val)

    db.commit()
    db.refresh(opp)
    return OpportunityOut.model_validate(opp)

@router.delete("/opportunities/{opportunity_id}", status_code=status.HTTP_200_OK)
def delete_opportunity(
    opportunity_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    opp = db.query(Opportunity).filter(Opportunity.id == opportunity_id).first()
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    db.delete(opp)
    db.commit()
    return {"message": "Opportunity deleted successfully"}

@router.patch("/opportunities/{opportunity_id}/verify", response_model=OpportunityOut)
def toggle_opportunity_verification(
    opportunity_id: int,
    status_value: OpportunityStatus = OpportunityStatus.VERIFIED,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    opp = db.query(Opportunity).filter(Opportunity.id == opportunity_id).first()
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    opp.status = status_value
    db.commit()
    db.refresh(opp)
    return OpportunityOut.model_validate(opp)
