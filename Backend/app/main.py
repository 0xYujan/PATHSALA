from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.staticfiles import StaticFiles

from .api.router import api_router
from .core.config import settings
from .core.security import COOKIE_PATH
from .database import models  # noqa: F401  Registers the tables before create_all.
from .database.base import Base
from .database.database import AsyncSessionLocal, engine
from .services.content_service import add_first_content, add_new_columns
from .website import website_with_api


# ── Startup: create tables and add the first content ─────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        await add_new_columns(conn)
    async with AsyncSessionLocal() as db:
        await add_first_content(db)
    yield
    await engine.dispose()


# ── API ───────────────────────────────────────────────────────
api = FastAPI(
    title="A and I Pathshala Global API",
    description=(
        "Backend for aipathshalaglobal.com. The website reads its text from GET /content "
        "and GET /blogs. Everything under /admin needs a signed-in admin."
    ),
    version="1.0.0",
    lifespan=lifespan,
    # The list of addresses is only for development.
    openapi_url="/openapi.json" if settings.is_development else None,
)


# ── CORS ─────────────────────────────────────────────────────
api.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
api.add_middleware(GZipMiddleware, minimum_size=2000)


@api.middleware("http")
async def safe_headers(request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    if request.url.path.startswith(COOKIE_PATH):
        response.headers["Cache-Control"] = "no-store"
    return response


# ── Routes ───────────────────────────────────────────────────
api.include_router(api_router)

settings.MEDIA_DIR.mkdir(parents=True, exist_ok=True)
api.mount("/media", StaticFiles(directory=settings.MEDIA_DIR), name="media")


# ── Health check ─────────────────────────────────────────────
@api.get("/health", tags=["Health"])
async def health() -> dict:
    return {
        "status": "ok",
        "app": "A and I Pathshala Global API",
        "env": settings.APP_ENV,
    }


# ── What the server runs ─────────────────────────────────────
# In development, Vite serves the website and this only serves the API.
app = website_with_api(api, settings.WEBSITE_DIR, lifespan) if settings.WEBSITE_DIR else api
