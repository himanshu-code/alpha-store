import re
from typing import Literal
from uuid import uuid4

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.auth import AuthenticatedUser, get_current_user
from app.core.storage import resolve_image_url
from app.db.models import Category, Inventory, Product
from app.db.session import get_db

router = APIRouter()


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    lang: Literal["en", "hi"] = "en"
    conversation_id: str | None = None


class ChatProductRecommendation(BaseModel):
    id: str
    sku: str
    slug: str
    title_en: str
    title_hi: str
    price: int
    image_url: str | None = None
    quantity_available: int = 0
    in_stock: bool = False


class ChatOrderStatus(BaseModel):
    order_id: str
    status: str
    expected_delivery: str


class ChatResponse(BaseModel):
    conversation_id: str
    reply: str
    suggestions: list[str] = Field(default_factory=list)
    products: list[ChatProductRecommendation] = Field(default_factory=list)
    order: ChatOrderStatus | None = None


_PRICE_UNDER_RE = re.compile(r"(?:under|below|less than|से कम)\s*₹?\s*([\d,]+)", re.IGNORECASE)


def _extract_max_price_paise(text: str) -> int | None:
    match = _PRICE_UNDER_RE.search(text)
    if not match:
        return None
    raw = match.group(1).replace(",", "")
    if raw.isdigit():
        return int(raw) * 100
    return None


def _to_chat_product(product: Product) -> ChatProductRecommendation:
    qty = product.inventory.quantity_available if product.inventory else 0
    return ChatProductRecommendation(
        id=str(product.id),
        sku=product.sku,
        slug=product.slug,
        title_en=product.title_en,
        title_hi=product.title_hi,
        price=product.price_paise // 100,
        image_url=resolve_image_url(product.main_image_url),
        quantity_available=qty,
        in_stock=qty > 0,
    )


async def _search_products(
    db: AsyncSession,
    query: str,
    max_price_paise: int | None = None,
    limit: int = 4,
) -> list[Product]:
    conditions = [Product.is_active.is_(True), Inventory.quantity_available > 0]

    if max_price_paise is not None:
        conditions.append(Product.price_paise <= max_price_paise)

    tokens = [
        tok
        for tok in re.split(r"[\s,₹.?!/]+", query.lower())
        if len(tok) >= 3 and tok not in {"under", "below", "less", "than", "show", "find", "give", "the", "for", "with"}
    ]
    if tokens:
        token_clauses = []
        for tok in tokens:
            pattern = f"%{tok}%"
            token_clauses.append(
                or_(
                    Product.title_en.ilike(pattern),
                    Product.title_hi.ilike(pattern),
                    Product.desc_en.ilike(pattern),
                    Product.desc_hi.ilike(pattern),
                    Category.slug.ilike(pattern),
                )
            )
        conditions.append(or_(*token_clauses))

    stmt = (
        select(Product)
        .join(Category, Category.id == Product.category_id)
        .outerjoin(Inventory, Inventory.product_id == Product.id)
        .options(selectinload(Product.inventory))
        .where(*conditions)
        .order_by(Product.price_paise.asc())
        .limit(limit)
    )
    return list((await db.execute(stmt)).scalars().all())


@router.post("", response_model=ChatResponse, summary="Shopping assistant chat")
async def chat(
    payload: ChatRequest,
    current_user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> ChatResponse:
    _ = current_user
    conversation_id = payload.conversation_id or f"conv-{uuid4().hex[:12]}"
    text = payload.message.strip().lower()
    is_hi = payload.lang == "hi"

    if any(k in text for k in ("order", "track", "ऑर्डर", "ट्रैक")):
        reply = (
            "आपका पैकेज आज सुबह 06:30 बजे बेंगलुरु हब से निकला है और कल समय पर पहुंचेगा।"
            if is_hi
            else "Your package left the Bengaluru hub at 06:30 AM today and is on schedule for tomorrow."
        )
        order = ChatOrderStatus(
            order_id="#SMN-2026-8419",
            status="भेज दिया गया" if is_hi else "Shipped",
            expected_delivery=(
                "शनिवार, 2 जन 2027 • बेंगलुरु"
                if is_hi
                else "Sat, 2 Jan 2027 • Bengaluru"
            ),
        )
        return ChatResponse(
            conversation_id=conversation_id,
            reply=reply,
            order=order,
        )

    if any(k in text for k in ("cart", "कार्ट")):
        reply = (
            "आपके कार्ट की लाइव जानकारी अभी फ्रंटएंड से दिखाई जा रही है।"
            if is_hi
            else "Live cart details are currently read from your browser cart."
        )
        return ChatResponse(conversation_id=conversation_id, reply=reply)

    max_price_paise = _extract_max_price_paise(payload.message)
    matches = await _search_products(db, payload.message, max_price_paise=max_price_paise, limit=4)

    if matches:
        budget_note_en = (
            f" under ₹{max_price_paise // 100:,}" if max_price_paise is not None else ""
        )
        budget_note_hi = (
            f" ₹{max_price_paise // 100:,} से कम के" if max_price_paise is not None else ""
        )
        reply = (
            f"स्टॉक में{budget_note_hi} {len(matches)} बेहतरीन उत्पाद मिले:"
            if is_hi
            else f"Here are {len(matches)} in-stock pick{'s' if len(matches) != 1 else ''}{budget_note_en}:"
        )
        suggestions = (
            ["इन दोनों की तुलना करें", "मेरे कार्ट में क्या है?"]
            if is_hi
            else ["Compare these two", "What's in my cart?"]
        )
        return ChatResponse(
            conversation_id=conversation_id,
            reply=reply,
            suggestions=suggestions,
            products=[_to_chat_product(p) for p in matches],
        )

    reply = (
        "कोई मिलता-जुलता उत्पाद स्टॉक में नहीं मिला। कृपया अलग बजट या श्रेणी आज़माएं।"
        if is_hi
        else "No in-stock products matched your query. Try a broader budget or different category."
    )
    suggestions = (
        ["₹3,000 से कम के रनिंग शूज़", "मेरा ऑर्डर कहाँ है?", "मेरे कार्ट में क्या है?"]
        if is_hi
        else ["Running shoes under ₹3,000", "Where is my order?", "What's in my cart?"]
    )
    return ChatResponse(
        conversation_id=conversation_id,
        reply=reply,
        suggestions=suggestions,
    )
