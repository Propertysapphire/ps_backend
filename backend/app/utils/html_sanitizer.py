"""Allowlist-based HTML sanitizer for rich-text property descriptions."""

from __future__ import annotations

import html
import re
from html.parser import HTMLParser
from urllib.parse import urlparse

ALLOWED_TAGS = {
    "p",
    "br",
    "div",
    "span",
    "h1",
    "h2",
    "h3",
    "h4",
    "strong",
    "b",
    "em",
    "i",
    "u",
    "s",
    "strike",
    "del",
    "ul",
    "ol",
    "li",
    "blockquote",
    "a",
    "font",
}

DROP_CONTENT_TAGS = {"script", "style", "iframe", "object", "embed", "svg"}

VOID_TAGS = {"br"}

ALLOWED_STYLE_PROPS = {
    "text-align",
    "color",
    "background-color",
    "font-size",
    "margin-left",
    "padding-left",
}

SAFE_URL_SCHEMES = {"http", "https", "mailto", "tel", ""}
UNSAFE_CSS_RE = re.compile(r"(expression|javascript:|vbscript:|url\s*\()", re.IGNORECASE)


def _sanitize_style(raw_style: str) -> str:
    safe_parts: list[str] = []
    for decl in raw_style.split(";"):
        if ":" not in decl:
            continue
        prop, val = decl.split(":", 1)
        prop_clean = prop.strip().lower()
        val_clean = val.strip()
        if (
            prop_clean in ALLOWED_STYLE_PROPS
            and val_clean
            and not UNSAFE_CSS_RE.search(val_clean)
        ):
            safe_parts.append(f"{prop_clean}: {val_clean}")
    return "; ".join(safe_parts)


def _is_safe_href(raw_href: str) -> bool:
    cleaned = raw_href.strip()
    if not cleaned:
        return False
    parsed = urlparse(cleaned)
    return parsed.scheme.lower() in SAFE_URL_SCHEMES


class _RichTextSanitizer(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=False)
        self._chunks: list[str] = []
        self._drop_depth = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        tag_lower = tag.lower()
        if tag_lower in DROP_CONTENT_TAGS:
            self._drop_depth += 1
            return
        if self._drop_depth > 0 or tag_lower not in ALLOWED_TAGS:
            return

        safe_attrs: list[str] = []
        has_href = False

        for attr_name, attr_val in attrs:
            name_lower = attr_name.lower()
            val = attr_val or ""

            if name_lower == "style":
                cleaned_style = _sanitize_style(val)
                if cleaned_style:
                    safe_attrs.append(f'style="{html.escape(cleaned_style, quote=True)}"')
            elif tag_lower == "a" and name_lower == "href":
                if _is_safe_href(val):
                    has_href = True
                    safe_attrs.append(f'href="{html.escape(val.strip(), quote=True)}"')
            elif tag_lower == "a" and name_lower == "target" and val == "_blank":
                safe_attrs.append('target="_blank"')
            elif tag_lower == "font" and name_lower in {"color", "size", "face"}:
                if not UNSAFE_CSS_RE.search(val):
                    safe_attrs.append(f'{name_lower}="{html.escape(val.strip(), quote=True)}"')

        if tag_lower == "a" and has_href:
            safe_attrs.append('rel="noopener noreferrer"')

        attr_str = f" {' '.join(safe_attrs)}" if safe_attrs else ""
        if tag_lower in VOID_TAGS:
            self._chunks.append(f"<{tag_lower}{attr_str} />")
        else:
            self._chunks.append(f"<{tag_lower}{attr_str}>")

    def handle_endtag(self, tag: str) -> None:
        tag_lower = tag.lower()
        if tag_lower in DROP_CONTENT_TAGS:
            if self._drop_depth > 0:
                self._drop_depth -= 1
            return
        if self._drop_depth > 0 or tag_lower not in ALLOWED_TAGS or tag_lower in VOID_TAGS:
            return
        self._chunks.append(f"</{tag_lower}>")

    def handle_data(self, data: str) -> None:
        if self._drop_depth > 0:
            return
        self._chunks.append(html.escape(data, quote=False))

    def handle_entityref(self, name: str) -> None:
        if self._drop_depth > 0:
            return
        self._chunks.append(f"&{name};")

    def handle_charref(self, name: str) -> None:
        if self._drop_depth > 0:
            return
        self._chunks.append(f"&#{name};")

    def get_html(self) -> str:
        return "".join(self._chunks).strip()


def sanitize_rich_html(value: str | None) -> str | None:
    """Sanitize rich HTML descriptions while preserving plain-text values."""
    if value is None:
        return None
    cleaned = value.strip()
    if not cleaned:
        return None

    # Plain-text descriptions without HTML tags are returned as-is.
    if "<" not in cleaned and ">" not in cleaned:
        return cleaned

    parser = _RichTextSanitizer()
    parser.feed(cleaned)
    parser.close()
    sanitized = parser.get_html()
    return sanitized or None
