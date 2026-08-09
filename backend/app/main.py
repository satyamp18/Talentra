import os
import sys

BACKEND_DIR = os.path.abspath(os.path.dirname(os.path.dirname(__file__)))
PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.v1.router import api_router
from app.db.init_db import init_db
from app.db.session import SessionLocal
from ml.training.train import train_model

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    description="Talentra AI & ML Opportunity Intelligence Platform API"
)

# CORS Setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    # 1. Initialize database & seed initial demo opportunities
    db = SessionLocal()
    try:
        init_db(db)
    finally:
        db.close()

    # 2. Train/verify ML model artifacts on startup
    try:
        train_model()
    except Exception as e:
        print(f"Startup ML model notice: {e}")

@app.get("/")
def root():
    return {
        "title": settings.PROJECT_NAME,
        "status": "online",
        "tagline": "Turn your potential into opportunities.",
        "docs": "/docs"
    }

app.include_router(api_router, prefix=settings.API_V1_STR)
