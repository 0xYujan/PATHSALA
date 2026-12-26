from fastapi import APIRouter, Depends

from ..core.security import current_admin, from_admin_panel
from .routes import admin_account, admin_content, admin_inbox, admin_media, blog, contact, content, subscriber

api_router = APIRouter()

# ── Website ──────────────────────────────────────────────────
api_router.include_router(content.router, tags=["Content"])
api_router.include_router(blog.router, tags=["Articles"])
api_router.include_router(contact.router, tags=["Contact"])
api_router.include_router(subscriber.router, tags=["Newsletter"])

# ── Admin panel ──────────────────────────────────────────────
admin_router = APIRouter(prefix="/admin", dependencies=[Depends(from_admin_panel)])
# Has sign-in itself, so each address there says who may use it.
admin_router.include_router(admin_account.router, tags=["Admin: accounts"])
for routes, tag in ((admin_content, "content"), (admin_inbox, "inbox"), (admin_media, "media")):
    admin_router.include_router(routes.router, tags=[f"Admin: {tag}"], dependencies=[Depends(current_admin)])
api_router.include_router(admin_router)
