from pathlib import Path
from typing import List, Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # Database
    DATABASE_URL: str = "postgresql+asyncpg://postgres:password@localhost:5432/aipathsala"

    # App
    APP_ENV: str  = "development"
    APP_HOST: str = "0.0.0.0"
    APP_PORT: int = 8000

    # CORS
    CORS_ORIGINS: str = "http://localhost:5173"

    @property
    def cors_origins_list(self) -> List[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]

    # The folder with the built website. When it is set, the backend also serves the
    # website, and the API moves to /api. The Dockerfile sets it.
    WEBSITE_DIR: Path | None = None

    @property
    def api_path(self) -> str:
        return "/api" if self.WEBSITE_DIR else ""

    # Admin panel
    # Needed to create the first account unless APP_ENV is "development".
    SETUP_CODE: str = ""
    # Use "none" if the website and this API are on unrelated domains.
    COOKIE_SAMESITE: Literal["lax", "strict", "none"] = "lax"
    # Uploaded pictures and PDFs. Keep this folder when you redeploy.
    MEDIA_DIR: Path = Path(__file__).resolve().parents[2] / "uploads"

    @property
    def is_development(self) -> bool:
        return self.APP_ENV == "development"

    @property
    def cookie_secure(self) -> bool:
        return not self.is_development or self.COOKIE_SAMESITE == "none"

    # Email
    SMTP_HOST: str    = "smtp.gmail.com"
    SMTP_PORT: int    = 587
    SMTP_USER: str    = ""
    SMTP_PASS: str    = ""
    NOTIFY_EMAIL: str = ""

    @property
    def email_enabled(self) -> bool:
        return bool(self.SMTP_USER and self.SMTP_PASS and self.NOTIFY_EMAIL)


settings = Settings()
