from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user
from app.models.models import User, Opportunity, UserOpportunityInteraction
from app.schemas.schemas import InteractionCreate, InteractionOut

router = APIRouter()

@router.post("", response_model=InteractionOut, status_code=status.HTTP_201_CREATED)
def record_interaction(
    interaction_in: InteractionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    opp = db.query(Opportunity).filter(Opportunity.id == interaction_in.opportunity_id).first()
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    interaction = UserOpportunityInteraction(
        user_id=current_user.id,
        opportunity_id=interaction_in.opportunity_id,
        action=interaction_in.action,
        extra_data=interaction_in.extra_data
    )

    db.add(interaction)
    db.commit()
    db.refresh(interaction)

    return InteractionOut.model_validate(interaction)
