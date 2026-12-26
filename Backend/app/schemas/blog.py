from datetime import date

from pydantic import BaseModel


class BlogSummary(BaseModel):
    slug: str
    title: str
    category: str
    excerpt: str
    published_at: date
    read_time: str


class BlogPost(BlogSummary):
    content: str
