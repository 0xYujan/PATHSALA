"""Pages, lists and their history."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from ...content.schema import COLLECTIONS, PAGES
from ...core.security import current_admin
from ...database.models import AdminUser, ContentItem, ContentPage, ContentRevision
from ...database.session import get_db
from ...schemas.admin import ItemCreate, ItemSave, Order, PageSave
from ...services import content_service as service

router = APIRouter()


def item_out(item: ContentItem) -> dict:
    return {
        "id": item.id, "slug": item.slug, "data": item.data, "published": item.published, "version": item.version,
        "path": service.item_path(item.collection, item.slug), "updated_at": item.updated_at, "updated_by": item.updated_by,
    }


def page_out(page: ContentPage) -> dict:
    return {"key": page.key, "data": page.data, "version": page.version, "updated_at": page.updated_at, "updated_by": page.updated_by}


def known_list(name: str) -> str:
    if name not in COLLECTIONS:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "There is no list with this name.")
    return name


async def the_page(key: str, db: AsyncSession = Depends(get_db)) -> ContentPage:
    page = await db.get(ContentPage, key) if key in PAGES else None
    if not page:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "There is no page with this name.")
    return page


async def the_item(item_id: int, name: str = Depends(known_list), db: AsyncSession = Depends(get_db)) -> ContentItem:
    item = await db.get(ContentItem, item_id)
    if not item or item.collection != name:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "This item no longer exists.")
    return item


async def revisions(db: AsyncSession, target: str) -> list[dict]:
    found = await db.scalars(select(ContentRevision).where(ContentRevision.target == target).order_by(ContentRevision.id.desc()))
    return [{"id": r.id, "data": r.data, "saved_at": r.saved_at, "saved_by": r.saved_by} for r in found]


@router.get("/schema", summary="Everything that can be edited, and how")
async def schema(db: AsyncSession = Depends(get_db)) -> dict:
    counts = dict((await db.execute(select(ContentItem.collection, func.count()).group_by(ContentItem.collection))).all())
    return {"pages": PAGES, "collections": COLLECTIONS, "counts": counts}


@router.get("/choices", summary="Names for fields that point at another list, and pages to link to")
async def choices(db: AsyncSession = Depends(get_db)) -> dict:
    refs: dict[str, list] = {}
    links = [{"path": p["path"], "label": p["label"]} for p in PAGES.values() if p["path"] and p["group"] == "Pages"]
    for name, info in COLLECTIONS.items():
        if info["slug"]:
            items = await service.get_items(db, name)
            refs[name] = [{"value": i.slug, "label": i.data.get(info["title"], i.slug), "published": i.published} for i in items]
            links += [{"path": info["path"].format(slug=i.slug), "label": i.data.get(info["title"])} for i in items if info["path"] and i.published]
    return {"refs": refs, "links": links}


@router.get("/broken-links")
async def broken_links(db: AsyncSession = Depends(get_db)) -> list[dict]:
    return await service.broken_links(db)


@router.get("/recent", summary="Latest changes")
async def recent(db: AsyncSession = Depends(get_db)) -> list[dict]:
    pages = await db.scalars(select(ContentPage).where(ContentPage.updated_by.is_not(None)).order_by(ContentPage.updated_at.desc()).limit(8))
    items = await db.scalars(select(ContentItem).where(ContentItem.updated_by.is_not(None)).order_by(ContentItem.updated_at.desc()).limit(8))
    out = [{"kind": "page", "key": p.key, "label": PAGES[p.key]["label"], "at": p.updated_at, "by": p.updated_by} for p in pages if p.key in PAGES]
    for i in items:
        if info := COLLECTIONS.get(i.collection):
            out.append({"kind": "item", "collection": i.collection, "id": i.id, "label": f"{info['label']}: {i.data.get(info['title'], '')}", "at": i.updated_at, "by": i.updated_by})
    return sorted(out, key=lambda r: r["at"], reverse=True)[:8]


# ── Pages ────────────────────────────────────────────────────
@router.get("/pages/{key}")
async def get_page(page: ContentPage = Depends(the_page)) -> dict:
    return page_out(page)


@router.put("/pages/{key}")
async def save_page(key: str, payload: PageSave, admin: AdminUser = Depends(current_admin), page: ContentPage = Depends(the_page), db: AsyncSession = Depends(get_db)) -> dict:
    return page_out(await service.save_page(db, key, payload.data, payload.version, admin))


@router.get("/pages/{key}/history")
async def page_history(page: ContentPage = Depends(the_page), db: AsyncSession = Depends(get_db)) -> list[dict]:
    return await revisions(db, f"page:{page.key}")


# ── Lists ────────────────────────────────────────────────────
@router.get("/lists/{name}")
async def list_items(name: str = Depends(known_list), db: AsyncSession = Depends(get_db)) -> list[dict]:
    return [item_out(i) for i in await service.get_items(db, name)]


@router.post("/lists/{name}", status_code=status.HTTP_201_CREATED)
async def create_item(payload: ItemCreate, name: str = Depends(known_list), admin: AdminUser = Depends(current_admin), db: AsyncSession = Depends(get_db)) -> dict:
    return item_out(await service.create_item(db, name, payload.slug, payload.data, payload.published, admin))


@router.put("/lists/{name}/order", status_code=status.HTTP_204_NO_CONTENT)
async def reorder(payload: Order, name: str = Depends(known_list), db: AsyncSession = Depends(get_db)) -> None:
    items = {i.id: i for i in await service.get_items(db, name)}
    if set(payload.ids) != set(items):
        raise service.conflict("The list changed while you were ordering it. Reload the page and try again.")
    for position, item_id in enumerate(payload.ids):
        items[item_id].position = position
    await db.commit()


@router.get("/lists/{name}/{item_id}")
async def get_item(item: ContentItem = Depends(the_item)) -> dict:
    return item_out(item)


@router.put("/lists/{name}/{item_id}")
async def save_item(payload: ItemSave, item: ContentItem = Depends(the_item), admin: AdminUser = Depends(current_admin), db: AsyncSession = Depends(get_db)) -> dict:
    return item_out(await service.save_item(db, item, payload.slug, payload.data, payload.published, payload.version, admin))


@router.delete("/lists/{name}/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_item(item: ContentItem = Depends(the_item), db: AsyncSession = Depends(get_db)) -> None:
    await service.delete_item(db, item)


@router.get("/lists/{name}/{item_id}/uses")
async def item_uses(item: ContentItem = Depends(the_item), db: AsyncSession = Depends(get_db)) -> dict:
    return await service.uses(db, item)


@router.get("/lists/{name}/{item_id}/history")
async def item_history(item: ContentItem = Depends(the_item), db: AsyncSession = Depends(get_db)) -> list[dict]:
    return await revisions(db, f"item:{item.id}")
