import math
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ...database.models import ContentItem
from ...database.session import get_db
from ...services.content_service import get_items

router = APIRouter(prefix="/blogs")

WORDS_PER_MINUTE = 200


def summary(item: ContentItem) -> dict:
    minutes = max(1, math.ceil(len(item.data["content"].split()) / WORDS_PER_MINUTE))
    fields = ("title", "category", "excerpt", "published_at", "cover")
    return {"slug": item.slug, **{f: item.data.get(f) for f in fields}, "read_time": f"{minutes} min read"}


@router.get("", summary="List articles, newest first")
async def list_posts(category: Optional[str] = None, db: AsyncSession = Depends(get_db)) -> list[dict]:
    posts = [summary(item) for item in await get_items(db, "articles", published_only=True)]
    if category:
        posts = [p for p in posts if p["category"].lower() == category.lower()]
    return posts


@router.get("/{slug}", summary="Get one article")
async def get_post(slug: str, db: AsyncSession = Depends(get_db)) -> dict:
    item = await db.scalar(
        select(ContentItem).where(ContentItem.collection == "articles", ContentItem.slug == slug, ContentItem.published)
    )
    if not item:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Article not found.")
    return {**summary(item), "content": item.data["content"]}
