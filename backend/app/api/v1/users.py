from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.api.deps import get_db, get_current_user
from app.models.models import User, StudentProfile
from app.schemas.schemas import UserOut, StudentProfileUpdate, StudentProfileOut
from app.services.profile_service import calculate_profile_strength

router = APIRouter()

@router.get("/me", response_model=UserOut)
def read_current_user(current_user: User = Depends(get_current_user)):
    return current_user

@router.put("/me/profile", response_model=StudentProfileOut)
def update_profile(
    profile_in: StudentProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if not profile:
        profile = StudentProfile(user_id=current_user.id)
        db.add(profile)

    update_data = profile_in.model_dump(exclude_unset=True)
    
    # Process skills format
    if "skills" in update_data and update_data["skills"]:
        skills_clean = []
        for item in update_data["skills"]:
            if isinstance(item, dict):
                skills_clean.append(item)
            elif isinstance(item, str):
                skills_clean.append({"name": item, "level": "Intermediate"})
        update_data["skills"] = skills_clean

    for field, val in update_data.items():
        setattr(profile, field, val)

    profile.profile_strength = calculate_profile_strength(profile)
    
    db.commit()
    db.refresh(profile)
    return profile
