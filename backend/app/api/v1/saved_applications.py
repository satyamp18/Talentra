from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user
from app.models.models import (
    User, Opportunity, SavedOpportunity, Application,
    UserOpportunityInteraction, InteractionAction, ApplicationStatus
)
from app.schemas.schemas import OpportunityOut, ApplicationOut, ApplicationUpdate

router = APIRouter()

@router.post("/opportunities/{opportunity_id}/save", status_code=status.HTTP_201_CREATED)
def save_opportunity(
    opportunity_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    opp = db.query(Opportunity).filter(Opportunity.id == opportunity_id).first()
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    existing = db.query(SavedOpportunity).filter(
        SavedOpportunity.user_id == current_user.id,
        SavedOpportunity.opportunity_id == opportunity_id
    ).first()

    if not existing:
        saved = SavedOpportunity(user_id=current_user.id, opportunity_id=opportunity_id)
        db.add(saved)
        
        # Log Interaction
        interaction = UserOpportunityInteraction(
            user_id=current_user.id,
            opportunity_id=opportunity_id,
            action=InteractionAction.SAVE
        )
        db.add(interaction)
        db.commit()

    return {"message": "Opportunity saved successfully"}

@router.delete("/opportunities/{opportunity_id}/save", status_code=status.HTTP_200_OK)
def unsave_opportunity(
    opportunity_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    saved = db.query(SavedOpportunity).filter(
        SavedOpportunity.user_id == current_user.id,
        SavedOpportunity.opportunity_id == opportunity_id
    ).first()

    if saved:
        db.delete(saved)
        
        # Log Interaction
        interaction = UserOpportunityInteraction(
            user_id=current_user.id,
            opportunity_id=opportunity_id,
            action=InteractionAction.UNSAVE
        )
        db.add(interaction)
        db.commit()

    return {"message": "Opportunity removed from saved list"}

@router.get("/saved", response_model=List[OpportunityOut])
def get_saved_opportunities(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    saved_records = db.query(SavedOpportunity).filter(SavedOpportunity.user_id == current_user.id).all()
    opp_ids = [s.opportunity_id for s in saved_records]
    if not opp_ids:
        return []

    opps = db.query(Opportunity).filter(Opportunity.id.in_(opp_ids)).all()
    
    app_statuses = {
        a.opportunity_id: (a.status.value if hasattr(a.status, 'value') else str(a.status))
        for a in db.query(Application).filter(Application.user_id == current_user.id).all()
    }

    result = []
    for item in opps:
        out = OpportunityOut.model_validate(item)
        out.is_saved = True
        out.application_status = app_statuses.get(item.id, None)
        result.append(out)
    return result

@router.post("/opportunities/{opportunity_id}/apply", response_model=ApplicationOut)
def apply_to_opportunity(
    opportunity_id: int,
    notes: str = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    opp = db.query(Opportunity).filter(Opportunity.id == opportunity_id).first()
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    app_rec = db.query(Application).filter(
        Application.user_id == current_user.id,
        Application.opportunity_id == opportunity_id
    ).first()

    if not app_rec:
        app_rec = Application(
            user_id=current_user.id,
            opportunity_id=opportunity_id,
            status=ApplicationStatus.APPLIED,
            notes=notes
        )
        db.add(app_rec)
    else:
        app_rec.status = ApplicationStatus.APPLIED
        if notes:
            app_rec.notes = notes

    # Log Interaction
    interaction = UserOpportunityInteraction(
        user_id=current_user.id,
        opportunity_id=opportunity_id,
        action=InteractionAction.APPLY
    )
    db.add(interaction)
    db.commit()
    db.refresh(app_rec)

    out = ApplicationOut.model_validate(app_rec)
    return out

@router.get("/applications", response_model=List[ApplicationOut])
def get_user_applications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    apps = db.query(Application).filter(Application.user_id == current_user.id).all()
    return [ApplicationOut.model_validate(a) for a in apps]

@router.put("/applications/{application_id}/status", response_model=ApplicationOut)
def update_application_status(
    application_id: int,
    app_in: ApplicationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    app_rec = db.query(Application).filter(
        Application.id == application_id,
        Application.user_id == current_user.id
    ).first()

    if not app_rec:
        raise HTTPException(status_code=404, detail="Application record not found")

    app_rec.status = app_in.status
    if app_in.notes is not None:
        app_rec.notes = app_in.notes

    db.commit()
    db.refresh(app_rec)
    return ApplicationOut.model_validate(app_rec)
