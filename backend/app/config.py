"""Application configuration settings for FindMyPart backend."""

import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent


def _parse_csv(raw_value: str) -> list[str]:
    """Parse comma-separated values into a clean list."""
    return [item.strip() for item in raw_value.split(",") if item.strip()]


class Config:
    """Base configuration loaded from environment variables."""

    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key-change-in-production")
    SQLALCHEMY_DATABASE_URI = os.getenv(
        "DATABASE_URL",
        f"sqlite:///{(BASE_DIR / 'findmypart.db').as_posix()}",
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    CORS_ORIGINS = _parse_csv(
        os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
    )

    SESSION_COOKIE_NAME = os.getenv("SESSION_COOKIE_NAME", "findmypart_session")
    SESSION_MAX_AGE_SECONDS = int(os.getenv("SESSION_MAX_AGE_SECONDS", str(7 * 24 * 3600)))
    SESSION_COOKIE_SECURE = os.getenv("SESSION_COOKIE_SECURE", "False").lower() in (
        "true",
        "1",
        "yes",
    )
    SESSION_COOKIE_SAMESITE = os.getenv("SESSION_COOKIE_SAMESITE", "Lax")
