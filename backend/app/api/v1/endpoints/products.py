from math import ceil
from typing import Any, Literal
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.storage import resolve_image_url
from app.db.models import Category, Inventory, Product
from app.db.session import get_db

router = APIRouter()


class ProductImageResponse(BaseModel):
    id: UUID
    url: str
    alt_text: str | None = None
    is_primary: bool = False
    sort_order: int = 0


class ProductResponse(BaseModel):
    id: UUID
    sku: str
    slug: str
    category_slug: str
    category_name_en: str
    category_name_hi: str
    title_en: str
    title_hi: str
    desc_en: str
    desc_hi: str
    price: int
    price_paise: int
    mrp: int | None = None
    mrp_paise: int | None = None
    badge_en: str | None = None
    badge_hi: str | None = None
    main_image_url: str | None = None
    images: list[ProductImageResponse] = Field(default_factory=list)
    quantity_available: int = 0
    in_stock: bool = False
    attributes: dict[str, Any] = Field(default_factory=dict)


class PaginatedProductsResponse(BaseModel):
    products: list[ProductResponse]
    total_products: int
    page: int
    limit: int
    total_pages: int


def _to_product_response(product: Product) -> ProductResponse:
    qty = product.inventory.quantity_available if product.inventory else 0
    return ProductResponse(
        id=product.id,
        sku=product.sku,
        slug=product.slug,
        category_slug=product.category.slug,
        category_name_en=product.category.name_en,
        category_name_hi=product.category.name_hi,
        title_en=product.title_en,
        title_hi=product.title_hi,
        desc_en=product.desc_en,
        desc_hi=product.desc_hi,
        price=product.price_paise // 100,
        price_paise=product.price_paise,
        mrp=product.mrp_paise // 100 if product.mrp_paise is not None else None,
        mrp_paise=product.mrp_paise,
        badge_en=product.badge_en,
        badge_hi=product.badge_hi,
        main_image_url=resolve_image_url(product.main_image_url),
        images=[
            ProductImageResponse(
                id=img.id,
                url=resolve_image_url(img.url) or img.url,
                alt_text=img.alt_text,
                is_primary=img.is_primary,
                sort_order=img.sort_order,
            )
            for img in product.images
        ],
        quantity_available=qty,
        in_stock=qty > 0,
        attributes=product.attributes or {},
    )


@router.get("", response_model=PaginatedProductsResponse, summary="List products")
async def list_products(
    q: str | None = Query(default=None, max_length=120),
    category: str | None = Query(default=None, max_length=80),
    min_price: int | None = Query(default=None, ge=0, description="Minimum price in INR"),
    max_price: int | None = Query(default=None, ge=0, description="Maximum price in INR"),
    in_stock: bool | None = Query(default=None),
    sort: Literal["relevance", "price-asc", "price-desc", "newest"] = "relevance",
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=12, ge=1, le=48),
    db: AsyncSession = Depends(get_db),
) -> PaginatedProductsResponse:
    conditions = [Product.is_active.is_(True)]

    if q and q.strip():
        pattern = f"%{q.strip()}%"
        conditions.append(
            or_(
                Product.title_en.ilike(pattern),
                Product.title_hi.ilike(pattern),
                Product.desc_en.ilike(pattern),
                Product.desc_hi.ilike(pattern),
                Product.sku.ilike(pattern),
            )
        )

    if category and category.strip():
        conditions.append(Category.slug == category.strip().lower())

    if min_price is not None:
        conditions.append(Product.price_paise >= min_price * 100)

    if max_price is not None:
        conditions.append(Product.price_paise <= max_price * 100)

    if in_stock is True:
        conditions.append(Inventory.quantity_available > 0)
    elif in_stock is False:
        conditions.append(func.coalesce(Inventory.quantity_available, 0) == 0)

    count_stmt = (
        select(func.count(Product.id))
        .join(Category, Category.id == Product.category_id)
        .outerjoin(Inventory, Inventory.product_id == Product.id)
        .where(*conditions)
    )
    total = int((await db.execute(count_stmt)).scalar_one())

    order_clause = Product.created_at.desc()
    if sort == "price-asc":
        order_clause = Product.price_paise.asc()
    elif sort == "price-desc":
        order_clause = Product.price_paise.desc()
    elif sort == "newest":
        order_clause = Product.created_at.desc()

    stmt = (
        select(Product)
        .join(Category, Category.id == Product.category_id)
        .outerjoin(Inventory, Inventory.product_id == Product.id)
        .options(
            selectinload(Product.category),
            selectinload(Product.images),
            selectinload(Product.inventory),
        )
        .where(*conditions)
        .order_by(order_clause)
        .offset((page - 1) * limit)
        .limit(limit)
    )
    products = (await db.execute(stmt)).scalars().all()
    total_pages = ceil(total / limit) if total > 0 else 0

    return PaginatedProductsResponse(
        products=[_to_product_response(p) for p in products],
        total_products=total,
        page=page,
        limit=limit,
        total_pages=total_pages,
    )


@router.get("/{slug_or_id}", response_model=ProductResponse, summary="Get product detail")
async def get_product(
    slug_or_id: str,
    db: AsyncSession = Depends(get_db),
) -> ProductResponse:
    identifier = slug_or_id.strip()
    predicate = Product.slug == identifier
    try:
        parsed_id = UUID(identifier)
        predicate = or_(Product.id == parsed_id, Product.slug == identifier)
    except ValueError:
        pass

    stmt = (
        select(Product)
        .options(
            selectinload(Product.category),
            selectinload(Product.images),
            selectinload(Product.inventory),
        )
        .where(Product.is_active.is_(True), predicate)
    )
    product = (await db.execute(stmt)).scalar_one_or_none()
    if product is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found.",
        )
    return _to_product_response(product)
