"""Dynamic XML sitemap endpoint for Property Sapphire."""

from __future__ import annotations

import os
import threading
import time
from datetime import datetime, timezone
from urllib.parse import quote
from xml.sax.saxutils import escape

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.category import Category
from app.models.project import Project

router = APIRouter(tags=["SEO"])

SITEMAP_NAMESPACE = "http://www.sitemaps.org/schemas/sitemap/0.9"
MAX_URLS_PER_SITEMAP = 50000
CACHE_TTL_SECONDS = 3600

STATIC_ROUTES: tuple[tuple[str, str, str], ...] = (
    ("/", "daily", "1.0"),
    ("/flats", "daily", "0.9"),
    ("/villas", "daily", "0.9"),
    ("/commercial", "daily", "0.9"),
    ("/plots", "daily", "0.9"),
    ("/emi-calculator", "monthly", "0.7"),
    ("/about", "monthly", "0.7"),
    ("/contact", "monthly", "0.7"),
)

_cache_lock = threading.Lock()
_sitemap_cache: dict[str, object] = {
    "expires_at": 0.0,
    "chunks": [],
}


def _get_site_base_url() -> str:
    raw = os.getenv("SITE_URL", "https://www.propertysapphire.com").strip()
    if not raw or "localhost" in raw.lower() or "127.0.0.1" in raw:
        return "https://www.propertysapphire.com"
    return raw.rstrip("/")


def _format_lastmod(dt: datetime | None) -> str | None:
    if dt is None:
        return None
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    else:
        dt = dt.astimezone(timezone.utc)
    return dt.strftime("%Y-%m-%dT%H:%M:%SZ")


def _build_urlset_xml(entries: list[dict[str, str | None]]) -> str:
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        f'<urlset xmlns="{SITEMAP_NAMESPACE}">',
    ]
    for entry in entries:
        loc = escape(entry["loc"] or "")
        lines.append("  <url>")
        lines.append(f"    <loc>{loc}</loc>")
        if entry.get("lastmod"):
            lines.append(f"    <lastmod>{escape(entry['lastmod'])}</lastmod>")
        if entry.get("changefreq"):
            lines.append(f"    <changefreq>{escape(entry['changefreq'])}</changefreq>")
        if entry.get("priority"):
            lines.append(f"    <priority>{escape(entry['priority'])}</priority>")
        lines.append("  </url>")
    lines.append("</urlset>")
    return "\n".join(lines)


def _build_sitemap_index_xml(base_url: str, page_count: int) -> str:
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        f'<sitemapindex xmlns="{SITEMAP_NAMESPACE}">',
    ]
    for page_num in range(1, page_count + 1):
        loc = escape(f"{base_url}/sitemap-{page_num}.xml")
        lines.append("  <sitemap>")
        lines.append(f"    <loc>{loc}</loc>")
        lines.append("  </sitemap>")
    lines.append("</sitemapindex>")
    return "\n".join(lines)


def _collect_sitemap_entries(db: Session, base_url: str) -> list[dict[str, str | None]]:
    entries: list[dict[str, str | None]] = []
    seen_urls: set[str] = set()

    def add_entry(
        path: str,
        lastmod: str | None = None,
        changefreq: str | None = None,
        priority: str | None = None,
    ) -> None:
        full_url = f"{base_url}{path}"
        if full_url in seen_urls:
            return
        seen_urls.add(full_url)
        entries.append(
            {
                "loc": full_url,
                "lastmod": lastmod,
                "changefreq": changefreq,
                "priority": priority,
            }
        )

    for path, changefreq, priority in STATIC_ROUTES:
        add_entry(path, changefreq=changefreq, priority=priority)

    category_rows = db.execute(
        select(Category.slug)
        .where(Category.status.is_(True), Category.slug.isnot(None))
        .order_by(Category.id.asc())
    ).all()

    for (raw_slug,) in category_rows:
        slug = (raw_slug or "").strip()
        if not slug:
            continue
        add_entry(
            f"/category/{quote(slug, safe='')}",
            changefreq="daily",
            priority="0.8",
        )

    project_rows = db.execute(
        select(Project.slug, Project.updated_at)
        .join(Category, Project.category_id == Category.id)
        .where(Category.status.is_(True), Project.slug.isnot(None))
        .order_by(Project.updated_at.desc(), Project.id.desc())
    ).all()

    for raw_slug, updated_at in project_rows:
        slug = (raw_slug or "").strip()
        if not slug or slug.isdigit():
            continue
        add_entry(
            f"/properties/{quote(slug, safe='')}",
            lastmod=_format_lastmod(updated_at),
            changefreq="weekly",
            priority="0.8",
        )

    return entries


def _get_cached_sitemap_chunks(db: Session) -> list[str]:
    now = time.monotonic()
    with _cache_lock:
        if _sitemap_cache["chunks"] and now < float(_sitemap_cache["expires_at"]):
            return list(_sitemap_cache["chunks"])  # type: ignore[arg-type]

    base_url = _get_site_base_url()
    entries = _collect_sitemap_entries(db, base_url)

    chunks = [
        _build_urlset_xml(entries[i : i + MAX_URLS_PER_SITEMAP])
        for i in range(0, max(len(entries), 1), MAX_URLS_PER_SITEMAP)
    ]

    with _cache_lock:
        _sitemap_cache["chunks"] = chunks
        _sitemap_cache["expires_at"] = time.monotonic() + CACHE_TTL_SECONDS

    return chunks


@router.get("/sitemap.xml", include_in_schema=False)
def get_sitemap(db: Session = Depends(get_db)) -> Response:
    """Serve the dynamic XML sitemap (or sitemap index if > 50,000 URLs)."""
    chunks = _get_cached_sitemap_chunks(db)
    if len(chunks) == 1:
        xml_body = chunks[0]
    else:
        xml_body = _build_sitemap_index_xml(_get_site_base_url(), len(chunks))

    return Response(
        content=xml_body,
        media_type="application/xml; charset=utf-8",
        headers={"Cache-Control": "public, max-age=3600"},
    )


@router.get("/sitemap-{page}.xml", include_in_schema=False)
def get_sitemap_page(page: int, db: Session = Depends(get_db)) -> Response:
    """Serve a paginated XML sitemap chunk when a sitemap index is used."""
    chunks = _get_cached_sitemap_chunks(db)
    if page < 1 or page > len(chunks):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Sitemap page not found.",
        )

    return Response(
        content=chunks[page - 1],
        media_type="application/xml; charset=utf-8",
        headers={"Cache-Control": "public, max-age=3600"},
    )
