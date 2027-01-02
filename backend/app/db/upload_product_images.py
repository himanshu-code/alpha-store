"""Upload local product images from assets/products/ to Neon Object Storage
and update main_image_url + product_images in Neon Postgres.

Run from backend/:
    python -m app.db.upload_product_images
"""

import asyncio
import mimetypes
from pathlib import Path

import boto3
from botocore.client import Config
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.db.models import Product, ProductImage
from app.db.session import get_engine, get_session_factory

ASSETS_DIR = Path(__file__).resolve().parents[3] / "assets" / "products"
SUPPORTED_EXTS = {".png", ".jpg", ".jpeg", ".webp"}


def _build_s3_client():
    if not (
        settings.aws_endpoint_url_s3
        and settings.aws_access_key_id
        and settings.aws_secret_access_key
        and settings.s3_bucket
    ):
        raise RuntimeError(
            "Missing Neon Object Storage env vars. Set AWS_ENDPOINT_URL_S3, "
            "AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, and S3_BUCKET in backend/.env."
        )

    return boto3.client(
        "s3",
        region_name=settings.aws_region or "us-east-2",
        endpoint_url=settings.aws_endpoint_url_s3,
        aws_access_key_id=settings.aws_access_key_id,
        aws_secret_access_key=settings.aws_secret_access_key,
        config=Config(s3={"addressing_style": "path"}),
    )


def _object_url(key: str) -> str:
    if settings.neon_storage_public_base_url:
        return f"{settings.neon_storage_public_base_url.rstrip('/')}/{key}"
    endpoint = settings.aws_endpoint_url_s3.rstrip("/")
    return f"{endpoint}/{settings.s3_bucket}/{key}"


async def upload_and_link_images(session: AsyncSession) -> None:
    if not ASSETS_DIR.exists():
        raise FileNotFoundError(f"Assets directory not found: {ASSETS_DIR}")

    image_files = sorted(
        p for p in ASSETS_DIR.iterdir() if p.is_file() and p.suffix.lower() in SUPPORTED_EXTS
    )
    if not image_files:
        print(f"No images found in {ASSETS_DIR}")
        return

    s3 = _build_s3_client()
    updated = 0

    for img_path in image_files:
        slug = img_path.stem
        result = await session.execute(select(Product).where(Product.slug == slug))
        product = result.scalar_one_or_none()
        if product is None:
            print(f"[SKIP] No product found with slug '{slug}' for {img_path.name}")
            continue

        key = f"products/{img_path.name}"
        content_type, _ = mimetypes.guess_type(img_path.name)
        s3.upload_file(
            str(img_path),
            settings.s3_bucket,
            key,
            ExtraArgs={"ContentType": content_type or "application/octet-stream"},
        )

        url = _object_url(key)
        product.main_image_url = url

        img_result = await session.execute(
            select(ProductImage).where(
                ProductImage.product_id == product.id,
                ProductImage.is_primary.is_(True),
            )
        )
        primary_img = img_result.scalar_one_or_none()
        if primary_img is not None:
            primary_img.url = url
            primary_img.alt_text = product.title_en
        else:
            session.add(
                ProductImage(
                    product_id=product.id,
                    url=url,
                    alt_text=product.title_en,
                    is_primary=True,
                    sort_order=0,
                )
            )

        updated += 1
        print(f"[OK] {slug} -> {url}")

    await session.commit()
    print(f"Done. Uploaded and linked {updated} product image(s).")


async def main() -> None:
    session_factory = get_session_factory()
    async with session_factory() as session:
        await upload_and_link_images(session)
    await get_engine().dispose()


if __name__ == "__main__":
    asyncio.run(main())
