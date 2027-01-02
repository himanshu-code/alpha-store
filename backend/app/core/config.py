from urllib.parse import parse_qs, urlencode, urlparse, urlunparse

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "Alpha Store API"
    app_version: str = "0.1.0"
    debug: bool = True
    api_v1_prefix: str = "/api/v1"
    cors_origins: list[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]

    neon_auth_base_url: str = ""
    neon_auth_jwks_url: str | None = None
    neon_auth_audience: str | None = None
    jwt_algorithms: list[str] = ["EdDSA", "RS256"]

    database_url: str = ""

    # Neon Object Storage (S3-compatible)
    aws_endpoint_url_s3: str = ""
    aws_access_key_id: str = ""
    aws_secret_access_key: str = ""
    aws_region: str = "us-east-2"
    s3_bucket: str = ""
    neon_storage_public_base_url: str | None = None

    @property
    def jwks_url(self) -> str:
        if self.neon_auth_jwks_url:
            return self.neon_auth_jwks_url
        base = self.neon_auth_base_url.rstrip("/")
        if not base:
            return ""
        return f"{base}/.well-known/jwks.json"

    @property
    def jwt_issuer(self) -> str:
        return self.neon_auth_base_url.rstrip("/")

    @property
    def async_database_url(self) -> tuple[str, dict[str, object]]:
        """Normalize a Neon Postgres URL for SQLAlchemy + asyncpg."""
        raw = self.database_url.strip()
        if not raw:
            return "", {}

        parsed = urlparse(raw)
        scheme = parsed.scheme
        if scheme == "postgres":
            scheme = "postgresql+asyncpg"
        elif scheme == "postgresql":
            scheme = "postgresql+asyncpg"

        query = parse_qs(parsed.query, keep_blank_values=True)
        connect_args: dict[str, object] = {}

        sslmode = query.pop("sslmode", [None])[0]
        query.pop("channel_binding", None)
        if sslmode and sslmode.lower() in {"require", "verify-ca", "verify-full"}:
            connect_args["ssl"] = True

        new_query = urlencode(query, doseq=True)
        normalized = urlunparse(parsed._replace(scheme=scheme, query=new_query))
        return normalized, connect_args


settings = Settings()
