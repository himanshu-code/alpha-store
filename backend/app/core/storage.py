from functools import lru_cache
from urllib.parse import urlparse

import boto3
from botocore.client import Config

from app.core.config import settings


@lru_cache(maxsize=1)
def _get_s3_client():
    return boto3.client(
        "s3",
        region_name=settings.aws_region or "us-east-2",
        endpoint_url=settings.aws_endpoint_url_s3,
        aws_access_key_id=settings.aws_access_key_id,
        aws_secret_access_key=settings.aws_secret_access_key,
        config=Config(s3={"addressing_style": "path"}, signature_version="s3v4"),
    )


def _extract_object_key(url: str) -> str | None:
    """Extract S3 object key if url belongs to our configured Neon Object Storage bucket."""
    if not (settings.aws_endpoint_url_s3 and settings.s3_bucket):
        return None

    endpoint_host = urlparse(settings.aws_endpoint_url_s3).netloc.lower()
    parsed = urlparse(url)
    if parsed.netloc.lower() != endpoint_host:
        return None

    prefix = f"/{settings.s3_bucket}/"
    if parsed.path.startswith(prefix):
        return parsed.path[len(prefix) :]
    return None


def resolve_image_url(url: str | None, expires_in: int = 3600) -> str | None:
    """Return a presigned GET URL for private Neon Object Storage objects."""
    if not url:
        return url

    if settings.neon_storage_public_base_url:
        return url

    if not (
        settings.aws_endpoint_url_s3
        and settings.aws_access_key_id
        and settings.aws_secret_access_key
        and settings.s3_bucket
    ):
        return url

    key = _extract_object_key(url)
    if not key:
        return url

    return _get_s3_client().generate_presigned_url(
        "get_object",
        Params={"Bucket": settings.s3_bucket, "Key": key},
        ExpiresIn=expires_in,
    )
