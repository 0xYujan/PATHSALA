"""Reads and writes the website content that admins manage."""
import json
import re
from datetime import datetime, timezone
from pathlib import Path

from fastapi import HTTPException, status
from sqlalchemy import delete, func, select, text
from sqlalchemy.ext.asyncio import AsyncConnection, AsyncSession
from sqlalchemy.orm.attributes import flag_modified

from ..content.schema import COLLECTIONS, PAGES
from ..content.validate import SLUG, Checker, walk
from ..database.models import AdminUser, ContentItem, ContentPage, ContentRevision, ContentSeed

FIRST_CONTENT = Path(__file__).resolve().parents[1] / "data" / "content.json"
KEEP_REVISIONS = 30
# The website cannot work without these.
REQUIRED = {("forms", "general")}


# ── First start ──────────────────────────────────────────────
async def add_first_content(db: AsyncSession) -> None:
    """Fills in pages, lists and fields that have never been saved. Never touches existing content."""
    await db.execute(text("SELECT pg_advisory_xact_lock(7261)"))
    first = json.loads(FIRST_CONTENT.read_text(encoding="utf-8"))
    pages = {p.key: p for p in await db.scalars(select(ContentPage))}
    for key in PAGES:
        if key not in pages:
            db.add(ContentPage(key=key, data=first["pages"][key]))
            continue
        # A newer version of the website can have fields that this page was saved without.
        page = pages[key]
        for section, fields in first["pages"][key].items():
            saved = page.data.setdefault(section, {})
            missing = {k: v for k, v in fields.items() if k not in saved}
            if missing:
                saved.update(missing)
                flag_modified(page, "data")
    seeded = set(await db.scalars(select(ContentSeed.collection)))
    for name in COLLECTIONS:
        if name not in seeded:
            for i, row in enumerate(first["collections"].get(name, [])):
                data = dict(row)
                slug = data.pop("slug", None)
                db.add(ContentItem(collection=name, slug=slug, data=data, position=i))
            db.add(ContentSeed(collection=name))
    await db.commit()


async def add_new_columns(conn: AsyncConnection) -> None:
    """create_all adds missing tables but not missing columns, so older databases need these."""
    await conn.execute(text("ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'new'"))
    await conn.execute(text("ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS notes TEXT NOT NULL DEFAULT ''"))


# ── Reading ──────────────────────────────────────────────────
def in_order(name: str, items: list[ContentItem]) -> list[ContentItem]:
    sort = COLLECTIONS[name]["sort"]
    if sort == "position":
        return sorted(items, key=lambda i: (i.position, i.id))
    key = sort.lstrip("-")
    return sorted(items, key=lambda i: (str(i.data.get(key, "")).lower(), i.id), reverse=sort.startswith("-"))


async def get_items(db: AsyncSession, name: str, published_only: bool = False) -> list[ContentItem]:
    query = select(ContentItem).where(ContentItem.collection == name)
    if published_only:
        query = query.where(ContentItem.published)
    return in_order(name, list(await db.scalars(query)))


async def website_address(db: AsyncSession) -> str:
    company = await db.get(ContentPage, "company")
    return company.data["company"]["url"].rstrip("/")


async def website_content(db: AsyncSession) -> dict:
    """Everything the website shows, except the articles, which have their own address."""
    pages = {p.key: p.data for p in await db.scalars(select(ContentPage)) if p.key in PAGES}
    groups: dict[str, list[ContentItem]] = {name: [] for name in COLLECTIONS if name != "articles"}
    for item in await db.scalars(select(ContentItem).where(ContentItem.published)):
        if item.collection in groups:
            groups[item.collection].append(item)
    return {
        "pages": pages,
        "collections": {
            name: [{"id": i.id, "slug": i.slug, **i.data} for i in in_order(name, items)] for name, items in groups.items()
        },
    }


# ── Checking ─────────────────────────────────────────────────
def check_page(key: str, data: dict, known: dict) -> tuple[dict, dict]:
    checker = Checker(known)
    clean = {s["key"]: checker.fields(s["fields"], (data or {}).get(s["key"]), f"{s['key']}.") for s in PAGES[key]["sections"]}
    return clean, checker.errors


async def known_slugs(db: AsyncSession) -> dict[str, set[str]]:
    known: dict[str, set[str]] = {}
    for name, slug in await db.execute(select(ContentItem.collection, ContentItem.slug).where(ContentItem.slug.is_not(None))):
        known.setdefault(name, set()).add(slug)
    return known


def invalid(errors: dict[str, str]) -> HTTPException:
    return HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, {"message": "Some fields need your attention.", "errors": errors})


def conflict(message: str) -> HTTPException:
    return HTTPException(status.HTTP_409_CONFLICT, message)


def make_slug(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")[:100].strip("-")


# ── Where things are used ────────────────────────────────────
async def every_value(db: AsyncSession):
    """Yields (row, name for people, field, container, key) for every value on the website."""
    for page in await db.scalars(select(ContentPage)):
        if page.key in PAGES:
            for section in PAGES[page.key]["sections"]:
                for f, box, key in walk(section["fields"], page.data.get(section["key"])):
                    yield page, PAGES[page.key]["label"], f, box, key
    for item in await db.scalars(select(ContentItem)):
        info = COLLECTIONS.get(item.collection)
        if info:
            label = f"{info['label']}: {item.data.get(info['title'], '')}"
            for f, box, key in walk(info["fields"], item.data):
                yield item, label, f, box, key


def link_of(f: dict, value):
    if f["type"] == "link":
        return value or None
    if f["type"] == "button" and value:
        return value["to"]
    return None


def item_path(name: str, slug: str | None) -> str | None:
    pattern = COLLECTIONS[name]["path"]
    return pattern.format(slug=slug) if pattern and slug else None


async def uses(db: AsyncSession, item: ContentItem) -> dict[str, list[str]]:
    """`needed_by` stops working without the item. `linked_from` only has a link to it."""
    needed, linked = set(), set()
    path = item_path(item.collection, item.slug)
    async for row, label, f, box, key in every_value(db):
        if row is item:
            continue
        value = box[key]
        if item.slug and f["type"] in ("ref", "refs") and f["collection"] == item.collection:
            if item.slug == value or (isinstance(value, list) and item.slug in value):
                needed.add(label)
        elif path and (link_of(f, value) or "").split("#")[0] == path:
            linked.add(label)
        elif path and f["type"] in ("markdown", "textarea") and f"]({path})" in (value or ""):
            linked.add(label)
    return {"needed_by": sorted(needed), "linked_from": sorted(linked)}


async def broken_links(db: AsyncSession) -> list[dict]:
    """Links to pages of this website that do not exist or are hidden."""
    good = {p["path"] for p in PAGES.values() if p["path"]}
    for item in await db.scalars(select(ContentItem).where(ContentItem.published)):
        if item.collection == "redirects":
            good.add(item.data.get("from"))
        elif item.collection in COLLECTIONS and (path := item_path(item.collection, item.slug)):
            good.add(path)
    found = []
    async for row, label, f, box, key in every_value(db):
        hidden = isinstance(row, ContentItem) and not row.published
        if hidden or (isinstance(row, ContentItem) and row.collection == "redirects" and key == "from"):
            continue
        links = [link_of(f, box[key])]
        if f["type"] in ("markdown", "textarea"):
            links = re.findall(r"\]\((/[^)\s]*)\)", box[key] or "")
        for link in links:
            path = re.split(r"[#?]", link or "")[0]
            if path.startswith("/") and not path.startswith("/media/") and (path.rstrip("/") or "/") not in good:
                target = {"kind": "page", "key": row.key} if isinstance(row, ContentPage) else {"kind": "item", "collection": row.collection, "id": row.id}
                entry = {"link": link, "where": label, **target}
                if entry not in found:
                    found.append(entry)
    return found


# ── Saving ───────────────────────────────────────────────────
def keep_revision(db: AsyncSession, target: str, row: ContentPage | ContentItem) -> None:
    db.add(ContentRevision(target=target, data=row.data, saved_at=row.updated_at, saved_by=row.updated_by))


async def trim_revisions(db: AsyncSession, target: str) -> None:
    keep = select(ContentRevision.id).where(ContentRevision.target == target).order_by(ContentRevision.id.desc()).limit(KEEP_REVISIONS)
    await db.execute(delete(ContentRevision).where(ContentRevision.target == target, ContentRevision.id.not_in(keep)))


def stamp(row: ContentPage | ContentItem, admin: AdminUser) -> None:
    row.version += 1
    row.updated_at = datetime.now(timezone.utc)
    row.updated_by = admin.name


def check_version(row: ContentPage | ContentItem, version: int) -> None:
    if row.version != version:
        raise conflict(f"{row.updated_by or 'Someone'} saved this while you were editing. Copy your changes, then reload the page.")


async def save_page(db: AsyncSession, key: str, data: dict, version: int, admin: AdminUser) -> ContentPage:
    page = await db.get(ContentPage, key, with_for_update=True)
    check_version(page, version)
    clean, errors = check_page(key, data, await known_slugs(db))
    if errors:
        raise invalid(errors)
    if clean != page.data:
        keep_revision(db, f"page:{key}", page)
        page.data = clean
        stamp(page, admin)
        await db.flush()
        await trim_revisions(db, f"page:{key}")
    await db.commit()
    return page


async def check_item(db: AsyncSession, name: str, slug: str | None, data: dict, item: ContentItem | None) -> tuple[str | None, dict]:
    info = COLLECTIONS[name]
    checker = Checker(await known_slugs(db))
    clean = checker.fields(info["fields"], data)
    errors = checker.errors
    if info["slug"]:
        slug = (slug or "").strip().lower() or make_slug(clean.get(info["title"], ""))
        if not slug or not SLUG.match(slug) or len(slug) > 100:
            errors["slug"] = "Use English letters, numbers and hyphens, for example web-design."
        else:
            taken = await db.scalar(select(ContentItem.id).where(ContentItem.collection == name, ContentItem.slug == slug))
            if taken and (item is None or taken != item.id):
                errors["slug"] = "Another item already uses this address. Choose a different one."
    else:
        slug = None
    if name == "redirects" and not errors:
        if not clean["from"].startswith("/") or "#" in clean["from"] or clean["from"] == "/":
            errors["from"] = "Start with / and name a page on this website, for example /old-page."
        elif clean["from"].startswith("/admin"):
            errors["from"] = "Admin pages cannot be redirected."
        elif clean["from"] == clean["to"].split("#")[0]:
            errors["to"] = "Choose a different address from the old one."
        else:
            for other in await get_items(db, "redirects"):
                if (item is None or other.id != item.id) and other.data["from"] == clean["from"]:
                    errors["from"] = "There is already a redirect from this address."
    if errors:
        raise invalid(errors)
    return slug, clean


async def create_item(db: AsyncSession, name: str, slug: str | None, data: dict, published: bool, admin: AdminUser) -> ContentItem:
    slug, clean = await check_item(db, name, slug, data, None)
    last = await db.scalar(select(func.max(ContentItem.position)).where(ContentItem.collection == name))
    item = ContentItem(collection=name, slug=slug, data=clean, published=published, position=(last or 0) + 1, updated_by=admin.name)
    db.add(item)
    if path := item_path(name, slug):
        await drop_redirect(db, path)
    await db.commit()
    await db.refresh(item)
    return item


async def save_item(db: AsyncSession, item: ContentItem, slug: str | None, data: dict, published: bool, version: int, admin: AdminUser) -> ContentItem:
    check_version(item, version)
    name, old_slug = item.collection, item.slug
    if (name, old_slug) in REQUIRED:
        if slug and slug != old_slug:
            raise invalid({"slug": "The website needs this name, so it cannot be changed."})
        if not published:
            raise conflict("The website needs this form, so it cannot be hidden.")
    if name == "forms" and item.published and not published and (used := (await uses(db, item))["needed_by"]):
        raise conflict(f"Choose another form first. This one is used by {', '.join(used)}.")
    slug, clean = await check_item(db, name, slug or old_slug, data, item)
    if clean != item.data or slug != old_slug or published != item.published:
        if clean != item.data:
            keep_revision(db, f"item:{item.id}", item)
        item.data, item.slug, item.published = clean, slug, published
        stamp(item, admin)
        await db.flush()
        if slug != old_slug:
            await follow_new_slug(db, name, old_slug, slug, admin)
        await trim_revisions(db, f"item:{item.id}")
    await db.commit()
    return item


async def drop_redirect(db: AsyncSession, path: str) -> None:
    """A page that exists again must not be redirected away from."""
    for r in await get_items(db, "redirects"):
        if r.data["from"] == path:
            await db.delete(r)


async def follow_new_slug(db: AsyncSession, name: str, old: str, new: str, admin: AdminUser) -> None:
    """Points everything that used the old address at the new one, and redirects old links."""
    old_path, new_path = item_path(name, old), item_path(name, new)
    async for row, _, f, box, key in every_value(db):
        value, changed = box[key], None
        if f["type"] == "ref" and f["collection"] == name and value == old:
            changed = new
        elif f["type"] == "refs" and f["collection"] == name and old in (value or []):
            changed = [new if v == old else v for v in value]
        elif old_path and (link := link_of(f, value)) and link.split("#")[0] == old_path:
            link = new_path + link[len(old_path):]
            changed = link if f["type"] == "link" else {**value, "to": link}
        elif old_path and f["type"] in ("markdown", "textarea") and f"]({old_path})" in (value or ""):
            changed = value.replace(f"]({old_path})", f"]({new_path})")
        if changed is not None:
            box[key] = changed
            flag_modified(row, "data")
            row.version += 1
    if old_path:
        await drop_redirect(db, new_path)
        db.add(ContentItem(collection="redirects", data={"from": old_path, "to": new_path}, updated_by=admin.name))


async def delete_item(db: AsyncSession, item: ContentItem) -> None:
    if (item.collection, item.slug) in REQUIRED:
        raise conflict("The website needs this form, so it cannot be deleted.")
    if used := (await uses(db, item))["needed_by"]:
        raise conflict(f"This cannot be deleted because it is used by {', '.join(used)}. Change that first.")
    if path := item_path(item.collection, item.slug):
        for r in await get_items(db, "redirects"):
            if r.data["to"].split("#")[0] == path:
                await db.delete(r)
    await db.execute(delete(ContentRevision).where(ContentRevision.target == f"item:{item.id}"))
    await db.delete(item)
    await db.commit()
