from fastapi import APIRouter
from app.api.v1.auth import router as auth_router
from app.api.v1.users import router as users_router
from app.api.v1.opportunities import router as opportunities_router
from app.api.v1.recommendations import router as recommendations_router
from app.api.v1.saved_applications import router as saved_apps_router
from app.api.v1.interactions import router as interactions_router
from app.api.v1.analytics import router as analytics_router
from app.api.v1.admin import router as admin_router

api_router = APIRouter()

api_router.include_router(auth_router, prefix="/auth", tags=["Auth"])
api_router.include_router(users_router, prefix="/users", tags=["Users & Profiles"])
api_router.include_router(opportunities_router, prefix="/opportunities", tags=["Opportunities"])
api_router.include_router(recommendations_router, prefix="/recommendations", tags=["Recommendations"])
api_router.include_router(saved_apps_router, tags=["Saved & Applications"])
api_router.include_router(interactions_router, prefix="/interactions", tags=["Interactions"])
api_router.include_router(analytics_router, tags=["Dashboard & Analytics"])
api_router.include_router(admin_router, prefix="/admin", tags=["Admin"])
