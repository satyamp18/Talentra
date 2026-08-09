import enum
from datetime import datetime
from typing import List, Optional
from sqlalchemy import (
    Column, Integer, String, Text, Float, Boolean, Enum as SQLEnum,
    ForeignKey, DateTime, JSON, UniqueConstraint
)
from sqlalchemy.orm import relationship
from app.db.base_class import Base

class UserRole(str, enum.Enum):
    STUDENT = "STUDENT"
    ADMIN = "ADMIN"

class OpportunityCategory(str, enum.Enum):
    HACKATHON = "Hackathons"
    SCHOLARSHIP = "Scholarships"
    CODING_CONTEST = "Coding Contests"
    RESEARCH_PROGRAM = "Research Programs"
    FELLOWSHIP = "Fellowships"
    CERTIFICATION = "Certifications"

class OpportunityMode(str, enum.Enum):
    ONLINE = "Online"
    HYBRID = "Hybrid"
    IN_PERSON = "In-Person"

class OpportunityFeeType(str, enum.Enum):
    FREE = "Free"
    PAID = "Paid"

class OpportunityStatus(str, enum.Enum):
    PENDING = "PENDING"
    VERIFIED = "VERIFIED"
    EXPIRED = "EXPIRED"

class ApplicationStatus(str, enum.Enum):
    SAVED = "Saved"
    APPLIED = "Applied"
    UNDER_REVIEW = "Under Review"
    SELECTED = "Selected"
    REJECTED = "Rejected"
    COMPLETED = "Completed"

class InteractionAction(str, enum.Enum):
    VIEW = "VIEW"
    SAVE = "SAVE"
    UNSAVE = "UNSAVE"
    APPLY = "APPLY"
    IGNORE = "IGNORE"
    SHARE = "SHARE"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    role = Column(SQLEnum(UserRole), default=UserRole.STUDENT, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    profile = relationship("StudentProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    saved_opportunities = relationship("SavedOpportunity", back_populates="user", cascade="all, delete-orphan")
    applications = relationship("Application", back_populates="user", cascade="all, delete-orphan")
    interactions = relationship("UserOpportunityInteraction", back_populates="user", cascade="all, delete-orphan")

class StudentProfile(Base):
    __tablename__ = "student_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    college = Column(String(255), nullable=True)
    degree = Column(String(100), nullable=True)
    branch = Column(String(100), nullable=True)
    graduation_year = Column(Integer, nullable=True)
    cgpa = Column(Float, nullable=True)
    country = Column(String(100), nullable=True)
    city = Column(String(100), nullable=True)
    
    # Store skills with proficiency as JSON e.g. [{"name": "Python", "level": "Intermediate"}]
    skills = Column(JSON, default=list, nullable=False)
    # Store interests e.g. ["AI/ML", "Backend"]
    interests = Column(JSON, default=list, nullable=False)
    # Category preferences e.g. ["Hackathons", "Fellowships"]
    category_preferences = Column(JSON, default=list, nullable=False)
    # Career goals e.g. ["Software Engineering", "Research"]
    goals = Column(JSON, default=list, nullable=False)

    profile_strength = Column(Integer, default=0, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="profile")

class Opportunity(Base):
    __tablename__ = "opportunities"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False, index=True)
    organization = Column(String(255), nullable=False, index=True)
    category = Column(SQLEnum(OpportunityCategory), nullable=False, index=True)
    description = Column(Text, nullable=False)
    requirements = Column(Text, nullable=False)
    benefits = Column(Text, nullable=True)
    mode = Column(SQLEnum(OpportunityMode), default=OpportunityMode.ONLINE, nullable=False)
    location = Column(String(255), default="Remote/Online", nullable=False)
    deadline = Column(String(50), nullable=False)  # ISO string or date
    deadline_date = Column(DateTime, nullable=True)
    fee_type = Column(SQLEnum(OpportunityFeeType), default=OpportunityFeeType.FREE, nullable=False)
    amount_or_prize = Column(String(255), nullable=True)
    status = Column(SQLEnum(OpportunityStatus), default=OpportunityStatus.VERIFIED, nullable=False)
    is_demo = Column(Boolean, default=True, nullable=False)
    url = Column(String(500), nullable=True)
    
    # Matching Criteria Rules
    min_cgpa = Column(Float, default=0.0, nullable=False)
    allowed_degrees = Column(JSON, default=list, nullable=False)
    allowed_branches = Column(JSON, default=list, nullable=False)
    allowed_grad_years = Column(JSON, default=list, nullable=False)
    required_skills = Column(JSON, default=list, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    saved_by = relationship("SavedOpportunity", back_populates="opportunity", cascade="all, delete-orphan")
    applications = relationship("Application", back_populates="opportunity", cascade="all, delete-orphan")
    interactions = relationship("UserOpportunityInteraction", back_populates="opportunity", cascade="all, delete-orphan")

class SavedOpportunity(Base):
    __tablename__ = "saved_opportunities"
    __table_args__ = (UniqueConstraint('user_id', 'opportunity_id', name='_user_opportunity_uc'),)

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    opportunity_id = Column(Integer, ForeignKey("opportunities.id", ondelete="CASCADE"), nullable=False)
    saved_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="saved_opportunities")
    opportunity = relationship("Opportunity", back_populates="saved_by")

class Application(Base):
    __tablename__ = "applications"
    __table_args__ = (UniqueConstraint('user_id', 'opportunity_id', name='_user_app_uc'),)

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    opportunity_id = Column(Integer, ForeignKey("opportunities.id", ondelete="CASCADE"), nullable=False)
    status = Column(SQLEnum(ApplicationStatus), default=ApplicationStatus.SAVED, nullable=False)
    notes = Column(Text, nullable=True)
    applied_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="applications")
    opportunity = relationship("Opportunity", back_populates="applications")

class UserOpportunityInteraction(Base):
    __tablename__ = "user_opportunity_interactions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    opportunity_id = Column(Integer, ForeignKey("opportunities.id", ondelete="CASCADE"), nullable=False)
    action = Column(SQLEnum(InteractionAction), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False)
    extra_data = Column(JSON, default=dict, nullable=True)

    user = relationship("User", back_populates="interactions")
    opportunity = relationship("Opportunity", back_populates="interactions")

class AIExplanationCache(Base):
    __tablename__ = "ai_explanations_cache"

    id = Column(Integer, primary_key=True, index=True)
    opportunity_id = Column(Integer, ForeignKey("opportunities.id", ondelete="CASCADE"), nullable=False)
    profile_hash = Column(String(255), nullable=False, index=True)
    why_matched = Column(JSON, nullable=False)
    skill_gap_summary = Column(JSON, nullable=False)
    cached_at = Column(DateTime, default=datetime.utcnow, nullable=False)
