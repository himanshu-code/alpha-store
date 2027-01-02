from fastapi import APIRouter

from app.api.v1.endpoints.auth import router as auth_router
from app.api.v1.endpoints.categories import router as categories_router
from app.api.v1.endpoints.chat import router as chat_router
from app.api.v1.endpoints.products import router as products_router

api_router = APIRouter()
api_router.include_router(auth_router, prefix="/auth", tags=["auth"])
api_router.include_router(categories_router, prefix="/categories", tags=["catalog"])
api_router.include_router(products_router, prefix="/products", tags=["catalog"])
api_router.include_router(chat_router, prefix="/chat", tags=["chat"])


@api_router.get("/ping", tags=["health"])
def ping() -> dict[str, str]:
    return {"message": "pong"}
