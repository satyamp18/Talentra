import os
import sys
import json
from datetime import datetime

BACKEND_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

from sqlalchemy.orm import Session
from app.db.base_class import Base
from app.db.session import engine, SessionLocal
from app.core.security import get_password_hash
from app.models.models import (
    User, StudentProfile, Opportunity, UserRole,
    OpportunityCategory, OpportunityMode, OpportunityFeeType, OpportunityStatus
)
from app.services.profile_service import calculate_profile_strength

SEED_JSON_PATH = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "..", "..", "data", "opportunities_seed.json")
)

def init_db(db: Session) -> None:
    # 1. Create all DB tables
    Base.metadata.create_all(bind=engine)

    # 2. Seed Admin User if not exists
    admin = db.query(User).filter(User.email == "admin@talentra.ai").first()
    if not admin:
        admin = User(
            email="admin@talentra.ai",
            full_name="Talentra Admin",
            hashed_password=get_password_hash("admin123"),
            role=UserRole.ADMIN
        )
        db.add(admin)
        db.commit()
        db.refresh(admin)

    # 3. Seed Demo Student User if not exists
    student = db.query(User).filter(User.email == "student@talentra.ai").first()
    if not student:
        student = User(
            email="student@talentra.ai",
            full_name="Alex Mercer",
            hashed_password=get_password_hash("student123"),
            role=UserRole.STUDENT
        )
        db.add(student)
        db.commit()
        db.refresh(student)

        profile = StudentProfile(
            user_id=student.id,
            college="Indian Institute of Technology",
            degree="B.Tech",
            branch="Computer Science",
            graduation_year=2027,
            cgpa=8.8,
            country="India",
            city="Bengaluru",
            skills=[
                {"name": "Python", "level": "Advanced"},
                {"name": "FastAPI", "level": "Intermediate"},
                {"name": "SQL", "level": "Intermediate"},
                {"name": "Java", "level": "Intermediate"}
            ],
            interests=["AI/ML", "Backend", "Hackathons"],
            category_preferences=["Hackathons", "Fellowships", "Research Programs"],
            goals=["Software Engineering", "AI/ML"]
        )
        profile.profile_strength = calculate_profile_strength(profile)
        db.add(profile)
        db.commit()

    # 4. Seed Opportunities from JSON if empty
    existing_count = db.query(Opportunity).count()
    if existing_count == 0 and os.path.exists(SEED_JSON_PATH):
        print(f"Loading seed opportunities from {SEED_JSON_PATH}...")
        with open(SEED_JSON_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)

        for item in data:
            cat_str = item.get("category", "Hackathons")
            # Map string to OpportunityCategory enum
            cat_enum = OpportunityCategory.HACKATHON
            for c in OpportunityCategory:
                if c.value == cat_str or c.name == cat_str:
                    cat_enum = c
                    break

            mode_str = item.get("mode", "Online")
            mode_enum = OpportunityMode.ONLINE
            for m in OpportunityMode:
                if m.value == mode_str or m.name == mode_str:
                    mode_enum = m
                    break

            opp = Opportunity(
                title=item.get("title"),
                organization=item.get("organization"),
                category=cat_enum,
                description=item.get("description"),
                requirements=item.get("requirements"),
                benefits=item.get("benefits"),
                mode=mode_enum,
                location=item.get("location", "Remote/Online"),
                deadline=item.get("deadline", "2026-10-01"),
                fee_type=OpportunityFeeType.FREE,
                amount_or_prize=item.get("amount_or_prize"),
                status=OpportunityStatus.VERIFIED,
                is_demo=True,
                url=item.get("url"),
                min_cgpa=item.get("min_cgpa", 0.0),
                allowed_degrees=item.get("allowed_degrees", []),
                allowed_branches=item.get("allowed_branches", []),
                allowed_grad_years=item.get("allowed_grad_years", []),
                required_skills=item.get("required_skills", [])
            )
            db.add(opp)
        db.commit()
        print(f"Successfully seeded {len(data)} demo opportunities.")

if __name__ == "__main__":
    db = SessionLocal()
    init_db(db)
    db.close()
