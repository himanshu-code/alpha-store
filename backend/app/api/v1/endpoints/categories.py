from uuid import UUID

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import Category, Product
from app.db.session import get_db

router = APIRouter()


class CategoryResponse(BaseModel):
    id: UUID
    slug: str
    name_en: str
    name_hi: str
    icon: str | None = None
    product_count: int = 0


@router.get("", response_model=list[CategoryResponse], summary="List active categories")
async def list_categories(db: AsyncSession = Depends(get_db)) -> list[CategoryResponse]:
    stmt = (
        select(
            Category,
            func.count(Product.id).filter(Product.is_active.is_(True)).label("product_count"),
        )
        .outerjoin(Product, Product.category_id == Category.id)
        .where(Category.is_active.is_(True))
        .group_by(Category.id)
        .order_by(Category.name_en.asc())
    )
    rows = (await db.execute(stmt)).all()
    return [
        CategoryResponse(
            id=cat.id,
            slug=cat.slug,
            name_en=cat.name_en,
            name_hi=cat.name_hi,
            icon=cat.icon,
            product_count=int(count),
        )
        for cat, count in rows
    ]
