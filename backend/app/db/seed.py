"""Idempotent seed script for Samaan categories, products, images, and inventory.

Run from backend/:
    python -m app.db.seed
"""

import asyncio

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.base import Base
from app.db.models import Category, Inventory, Product, ProductImage
from app.db.session import get_engine, get_session_factory

SEED_CATEGORIES = [
    {"slug": "electronics", "name_en": "Electronics", "name_hi": "इलेक्ट्रॉनिक्स", "icon": "devices"},
    {"slug": "home", "name_en": "Home & Kitchen", "name_hi": "घर और रसोई", "icon": "kitchen"},
    {"slug": "fashion", "name_en": "Apparel & Textiles", "name_hi": "परिधान और वस्त्र", "icon": "apparel"},
    {"slug": "workspace", "name_en": "Study & Desk", "name_hi": "अध्ययन और डेस्क", "icon": "desk"},
    {"slug": "travel", "name_en": "Bags & Travel", "name_hi": "बैग और यात्रा", "icon": "travel"},
    {"slug": "dining", "name_en": "Dining & Serve", "name_hi": "डाइनिंग और क्रॉकरी", "icon": "dining"},
]

SEED_PRODUCTS = [
    {
        "sku": "SMN-KET-001",
        "slug": "artisan-filter-coffee-kettle",
        "category_slug": "home",
        "title_en": "Artisan Filter Coffee Kettle",
        "title_hi": "आर्टिसन फ़िल्टर कॉफ़ी केतली",
        "desc_en": "Brushed stainless steel, 600 ml",
        "desc_hi": "स्टेनलेस स्टील, 600 मिली",
        "price_paise": 149900,
        "mrp_paise": 199900,
        "badge_en": "25% OFF",
        "badge_hi": "25% छूट",
        "main_image_url": "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=800&q=80",
        "quantity_available": 24,
        "attributes": {"capacity": "600 ml", "material": "Stainless Steel"},
    },
    {
        "sku": "SMN-EAR-002",
        "slug": "dhwani-wireless-earbuds-pro",
        "category_slug": "electronics",
        "title_en": "Dhwani Wireless Earbuds Pro",
        "title_hi": "ध्वनि वायरलेस ईयरबड्स प्रो",
        "desc_en": "32-hour battery, active noise cancel",
        "desc_hi": "32 घंटे बैटरी, नॉइज़ कैंसिलेशन",
        "price_paise": 229900,
        "mrp_paise": 299900,
        "badge_en": None,
        "badge_hi": None,
        "main_image_url": "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80",
        "quantity_available": 18,
        "attributes": {"battery": "32 hours", "anc": True},
    },
    {
        "sku": "SMN-KUR-003",
        "slug": "handloom-indigo-cotton-kurta",
        "category_slug": "fashion",
        "title_en": "Handloom Indigo Cotton Kurta",
        "title_hi": "हैंडलूम इंडिगो कॉटन कुर्ता",
        "desc_en": "100% breathable khadi cotton",
        "desc_hi": "100% शुद्ध खादी कॉटन",
        "price_paise": 119900,
        "mrp_paise": 159900,
        "badge_en": "NEW",
        "badge_hi": "नया",
        "main_image_url": "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80",
        "quantity_available": 32,
        "attributes": {"fabric": "100% Khadi Cotton", "color": "Indigo"},
    },
    {
        "sku": "SMN-LMP-004",
        "slug": "kiran-oak-matte-desk-lamp",
        "category_slug": "workspace",
        "title_en": "Kiran Oak & Matte Desk Lamp",
        "title_hi": "किरण ओक और मैट डेस्क लैंप",
        "desc_en": "Warm 3-step LED dimmer",
        "desc_hi": "3-स्टेप वार्म एलईडी डिमर",
        "price_paise": 129900,
        "mrp_paise": None,
        "badge_en": None,
        "badge_hi": None,
        "main_image_url": "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
        "quantity_available": 15,
        "attributes": {"dimmer": "3-step LED", "finish": "Oak & Matte"},
    },
    {
        "sku": "SMN-FLK-005",
        "slug": "neel-insulated-steel-flask",
        "category_slug": "dining",
        "title_en": "Neel Insulated Steel Flask",
        "title_hi": "नील इंसुलेटेड स्टील फ़्लास्क",
        "desc_en": "24-hr cold, 750 ml, leakproof",
        "desc_hi": "24 घंटे ठंडा, 750 मिली, लीकप्रूफ़",
        "price_paise": 64900,
        "mrp_paise": 89900,
        "badge_en": None,
        "badge_hi": None,
        "main_image_url": "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80",
        "quantity_available": 40,
        "attributes": {"capacity": "750 ml", "cold_retention": "24 hr"},
    },
    {
        "sku": "SMN-SPK-006",
        "slug": "taal-compact-bluetooth-speaker",
        "category_slug": "electronics",
        "title_en": "Taal Compact Bluetooth Speaker",
        "title_hi": "ताल कॉम्पैक्ट ब्लूटूथ स्पीकर",
        "desc_en": "16W room-filling sound, USB-C",
        "desc_hi": "16W दमदार साउंड, USB-C चार्जिंग",
        "price_paise": 189900,
        "mrp_paise": None,
        "badge_en": "TOP RATED",
        "badge_hi": "लोकप्रिय",
        "main_image_url": "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80",
        "quantity_available": 12,
        "attributes": {"output": "16W", "charging": "USB-C"},
    },
    {
        "sku": "SMN-TOT-007",
        "slug": "heavy-canvas-market-tote",
        "category_slug": "travel",
        "title_en": "Heavy Canvas Market Tote",
        "title_hi": "हेवी कैनवास मार्केट टोट बैग",
        "desc_en": "16 oz cotton, fits 15-inch laptop",
        "desc_hi": "16 औंस कॉटन, 15-इंच लैपटॉप फ़िट",
        "price_paise": 49900,
        "mrp_paise": 69900,
        "badge_en": None,
        "badge_hi": None,
        "main_image_url": "https://images.unsplash.com/photo-1597484661643-2f5fef640dd1?auto=format&fit=crop&w=800&q=80",
        "quantity_available": 50,
        "attributes": {"fabric": "16 oz Cotton Canvas", "laptop_fit": "15 inch"},
    },
    {
        "sku": "SMN-STW-008",
        "slug": "jaipur-matte-stoneware-set",
        "category_slug": "dining",
        "title_en": "Jaipur Matte Stoneware Set",
        "title_hi": "जयपुर मैट स्टोनवेयर सेट",
        "desc_en": "4-piece bowl & mug set, microwave safe",
        "desc_hi": "4-पीस कटोरी और मग सेट, माइक्रोवेव सेफ़",
        "price_paise": 124900,
        "mrp_paise": 169900,
        "badge_en": None,
        "badge_hi": None,
        "main_image_url": "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=800&q=80",
        "quantity_available": 20,
        "attributes": {"pieces": 4, "microwave_safe": True},
    },
    {
        "sku": "SMN-SHO-009",
        "slug": "vega-pace-runners",
        "category_slug": "fashion",
        "title_en": "Vega Pace Runners",
        "title_hi": "वेगा पेस रनर्स",
        "desc_en": "Lightweight EVA foam running shoes built for everyday road miles.",
        "desc_hi": "रोज़ाना दौड़ने के लिए हल्के EVA फोम रनिंग शूज़।",
        "price_paise": 249900,
        "mrp_paise": 299900,
        "badge_en": "BESTSELLER",
        "badge_hi": "लोकप्रिय",
        "main_image_url": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
        "quantity_available": 14,
        "attributes": {"type": "running shoes", "weight": "245 g", "cushion": "EVA Foam"},
    },
    {
        "sku": "SMN-SHO-010",
        "slug": "kiran-stride-lite",
        "category_slug": "fashion",
        "title_en": "Kiran Stride Lite",
        "title_hi": "किरण स्ट्राइड लाइट",
        "desc_en": "Dual-density cushioned running shoes engineered for tempo comfort.",
        "desc_hi": "तेज़ दौड़ और आराम के लिए डुअल-डेंसिटी कुशन शूज़।",
        "price_paise": 289900,
        "mrp_paise": 349900,
        "badge_en": "NEW",
        "badge_hi": "नया",
        "main_image_url": "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=800&q=80",
        "quantity_available": 9,
        "attributes": {"type": "running shoes", "weight": "210 g", "cushion": "Dual-Density"},
    },
]


async def seed_database(session: AsyncSession) -> None:
    category_map: dict[str, Category] = {}

    for cat_data in SEED_CATEGORIES:
        result = await session.execute(
            select(Category).where(Category.slug == cat_data["slug"])
        )
        category = result.scalar_one_or_none()
        if category is None:
            category = Category(**cat_data)
            session.add(category)
            await session.flush()
        category_map[cat_data["slug"]] = category

    for prod_data in SEED_PRODUCTS:
        result = await session.execute(
            select(Product).where(Product.sku == prod_data["sku"])
        )
        if result.scalar_one_or_none() is not None:
            continue

        category = category_map[prod_data["category_slug"]]
        product = Product(
            sku=prod_data["sku"],
            slug=prod_data["slug"],
            category_id=category.id,
            title_en=prod_data["title_en"],
            title_hi=prod_data["title_hi"],
            desc_en=prod_data["desc_en"],
            desc_hi=prod_data["desc_hi"],
            price_paise=prod_data["price_paise"],
            mrp_paise=prod_data["mrp_paise"],
            badge_en=prod_data["badge_en"],
            badge_hi=prod_data["badge_hi"],
            main_image_url=prod_data["main_image_url"],
            attributes=prod_data["attributes"],
        )
        session.add(product)
        await session.flush()

        session.add(
            ProductImage(
                product_id=product.id,
                url=prod_data["main_image_url"],
                alt_text=prod_data["title_en"],
                is_primary=True,
                sort_order=0,
            )
        )
        session.add(
            Inventory(
                product_id=product.id,
                quantity_available=prod_data["quantity_available"],
                quantity_reserved=0,
                low_stock_threshold=5,
            )
        )

    await session.commit()


async def main() -> None:
    engine = get_engine()
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    session_factory = get_session_factory()
    async with session_factory() as session:
        await seed_database(session)

    await engine.dispose()
    print("Seed completed successfully.")


if __name__ == "__main__":
    asyncio.run(main())
