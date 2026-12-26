import json
from pathlib import Path
from typing import List, Optional

from fastapi import APIRouter, HTTPException, status

from ...schemas.blog import BlogPost, BlogSummary

router = APIRouter(prefix="/blogs")

# Articles live in a JSON file until the site has an editor for them.
POSTS_FILE = Path(__file__).resolve().parents[2] / "data" / "blog_posts.json"
POSTS = [BlogPost(**post) for post in json.loads(POSTS_FILE.read_text(encoding="utf-8"))]
POSTS.sort(key=lambda post: post.published_at, reverse=True)


@router.get("", response_model=List[BlogSummary], summary="List blog posts, newest first")
async def list_posts(category: Optional[str] = None):
    if category:
        return [post for post in POSTS if post.category.lower() == category.lower()]
    return POSTS


@router.get("/{slug}", response_model=BlogPost, summary="Get one blog post")
async def get_post(slug: str):
    for post in POSTS:
        if post.slug == slug:
            return post
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found.")
