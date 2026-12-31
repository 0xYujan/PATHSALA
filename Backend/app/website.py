"""
Serves the built website, so that one server runs everything.

The pages are drawn by JavaScript in the browser. Facebook, WhatsApp and some
search engines do not run it, so each answer already has the title, description
and picture of its page.
"""
import html
import re
from pathlib import Path
from xml.sax.saxutils import escape

from fastapi import FastAPI
from starlette.applications import Starlette
from starlette.middleware import Middleware
from starlette.middleware.gzip import GZipMiddleware
from starlette.requests import Request
from starlette.responses import FileResponse, HTMLResponse, PlainTextResponse, RedirectResponse, Response
from starlette.routing import Mount, Route
from starlette.staticfiles import StaticFiles

from .content.schema import COLLECTIONS, PAGES
from .core.config import settings
from .database.database import AsyncSessionLocal
from .services.content_service import get_items, item_path, website_address, website_content

HEADERS = {
    "Content-Security-Policy": "; ".join((
        "default-src 'self'",
        "img-src 'self' https: data:",
        "style-src 'self' 'unsafe-inline'",
        "font-src 'self' data:",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
    )),
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Content-Type-Options": "nosniff",
}
WEB_PAGES = {p["path"]: key for key, p in PAGES.items() if p["path"] and p["group"] == "Pages"}


class Assets(StaticFiles):
    """File names in this folder change when their content does, so browsers can keep them."""

    def file_response(self, *args, **kwargs) -> Response:
        response = super().file_response(*args, **kwargs)
        response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
        return response


# ── What each address shows ──────────────────────────────────
async def about_page(path: str) -> dict:
    """The title, description and picture of an address, or where it has moved to."""
    async with AsyncSessionLocal() as db:
        content = await website_content(db)
        company = content["pages"]["company"]["company"]

        def fill(value: str) -> str:
            return re.sub(r"\{(name|phone|email|address|replyTime)\}", lambda m: company[m[1]], value or "")

        base = company["url"].rstrip("/")
        found = {"status": 200, "url": base + path, "site": company["name"], "image": company.get("share"), "base": base}
        for r in content["collections"]["redirects"]:
            if r["from"].rstrip("/") == path:
                return {"to": r["to"]}
        if path in WEB_PAGES:
            page = content["pages"][WEB_PAGES[path]]
            top = page.get("header") or page["hero"]
            return found | {"title": fill(page["seo"]["title"] or top["title"]), "description": fill(page["seo"]["description"] or top["lead"])}
        for name, info in COLLECTIONS.items():
            if not info["path"] or not path.startswith(info["path"].format(slug="")):
                continue
            for item in await get_items(db, name, published_only=True):
                if item_path(name, item.slug) == path:
                    text = item.data.get("summary") or item.data.get("excerpt") or ""
                    return found | {
                        "title": fill(item.data[info["title"]]), "description": fill(text),
                        "image": item.data.get("cover") or item.data.get("image") or found["image"],
                    }
        missing = content["pages"]["notFound"]["header"]
        return found | {"status": 404, "title": fill(missing["title"]), "description": fill(missing["lead"])}


def with_head(shell: str, page: dict) -> str:
    def tag(kind: str, name: str, value: str) -> str:
        return f'<meta {kind}="{name}" content="{html.escape(value)}" />'

    title = f"{page['title']} | {page['site']}"
    src = page["image"]["src"] if page["image"] else "/share.png"
    if src.startswith("/media/"):
        src = settings.api_path + src
    tags = [
        f"<title>{html.escape(title)}</title>",
        tag("name", "description", page["description"]),
        tag("property", "og:title", title),
        tag("property", "og:description", page["description"]),
        tag("property", "og:type", "website"),
        tag("property", "og:site_name", page["site"]),
        tag("property", "og:url", page["url"]),
        tag("property", "og:image", src if src.startswith("http") else page["base"] + src),
        tag("name", "twitter:card", "summary_large_image"),
    ]
    if page["status"] == 200:
        tags.append(f'<link rel="canonical" href="{html.escape(page["url"])}" />')
    shell = re.sub(r"\s*<title>.*?</title>|\s*<meta name=\"description\"[^>]*>", "", shell, flags=re.S)
    return shell.replace("</head>", "    " + "\n    ".join(tags) + "\n  </head>", 1)


async def sitemap(_: Request) -> Response:
    async with AsyncSessionLocal() as db:
        base = await website_address(db)
        paths = list(WEB_PAGES)
        for name, info in COLLECTIONS.items():
            if info["path"]:
                paths += [item_path(name, item.slug) for item in await get_items(db, name, published_only=True)]
    urls = "".join(f"  <url><loc>{escape(base + path)}</loc></url>\n" for path in paths)
    return Response(
        f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}</urlset>\n',
        media_type="application/xml",
    )


async def robots(_: Request) -> Response:
    async with AsyncSessionLocal() as db:
        base = await website_address(db)
    return PlainTextResponse(f"User-agent: *\nDisallow: /admin\n\nSitemap: {base}/sitemap.xml\n")


# ── The server ───────────────────────────────────────────────
def website_with_api(api: FastAPI, folder: Path, lifespan) -> Starlette:
    shell = (folder / "index.html").read_text(encoding="utf-8")
    files = {f"/{f.name}": f for f in folder.iterdir() if f.is_file() and f.name != "index.html"}

    async def show(request: Request) -> Response:
        path = request.url.path
        if path in files:
            return FileResponse(files[path], headers=HEADERS)
        headers = HEADERS | {"Cache-Control": "no-cache"}
        path = path.rstrip("/") or "/"
        if path == "/admin" or path.startswith("/admin/"):
            return HTMLResponse(shell, headers=headers | {"X-Robots-Tag": "noindex"})
        page = await about_page(path)
        if "to" in page:
            return RedirectResponse(page["to"], status_code=302, headers=headers)
        return HTMLResponse(with_head(shell, page), status_code=page["status"], headers=headers)

    return Starlette(
        routes=[
            Mount(settings.api_path, api),
            Mount("/assets", Assets(directory=folder / "assets")),
            Route("/sitemap.xml", sitemap),
            Route("/robots.txt", robots),
            Route("/{path:path}", show),
        ],
        middleware=[Middleware(GZipMiddleware, minimum_size=1000)],
        lifespan=lifespan,
    )
