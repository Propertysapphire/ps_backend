import React, { useMemo } from 'react';

const ALLOWED_TAGS = new Set([
  'P',
  'BR',
  'DIV',
  'SPAN',
  'H1',
  'H2',
  'H3',
  'H4',
  'STRONG',
  'B',
  'EM',
  'I',
  'U',
  'S',
  'STRIKE',
  'DEL',
  'UL',
  'OL',
  'LI',
  'BLOCKQUOTE',
  'A',
  'FONT',
]);

const DROP_TAGS = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'SVG']);
const ALLOWED_STYLE_PROPS = new Set([
  'text-align',
  'color',
  'background-color',
  'font-size',
  'margin-left',
  'padding-left',
]);

function isSafeUrl(href = '') {
  const trimmed = href.trim().toLowerCase();
  if (!trimmed) return false;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('#')
  );
}

function sanitizeStyle(rawStyle = '') {
  const safe = [];
  for (const decl of rawStyle.split(';')) {
    const colonIdx = decl.indexOf(':');
    if (colonIdx === -1) continue;
    const prop = decl.slice(0, colonIdx).trim().toLowerCase();
    const val = decl.slice(colonIdx + 1).trim();
    if (
      ALLOWED_STYLE_PROPS.has(prop) &&
      val &&
      !/(expression|javascript:|vbscript:|url\s*\()/i.test(val)
    ) {
      safe.push(`${prop}: ${val}`);
    }
  }
  return safe.join('; ');
}

function sanitizeNode(node, doc) {
  if (node.nodeType === Node.TEXT_NODE) {
    return doc.createTextNode(node.textContent || '');
  }
  if (node.nodeType !== Node.ELEMENT_NODE) {
    return null;
  }

  const tag = node.tagName.toUpperCase();
  if (DROP_TAGS.has(tag)) {
    return null;
  }

  const children = [];
  node.childNodes.forEach((child) => {
    const cleanChild = sanitizeNode(child, doc);
    if (cleanChild) children.push(cleanChild);
  });

  if (!ALLOWED_TAGS.has(tag)) {
    const frag = doc.createDocumentFragment();
    children.forEach((c) => frag.appendChild(c));
    return frag;
  }

  const el = doc.createElement(tag.toLowerCase());

  if (node.hasAttribute('style')) {
    const cleanStyle = sanitizeStyle(node.getAttribute('style') || '');
    if (cleanStyle) el.setAttribute('style', cleanStyle);
  }

  if (tag === 'A') {
    const href = node.getAttribute('href') || '';
    if (isSafeUrl(href)) {
      el.setAttribute('href', href.trim());
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');
    }
  }

  if (tag === 'FONT') {
    for (const attr of ['color', 'size', 'face']) {
      const val = node.getAttribute(attr);
      if (val && !/(expression|javascript:|url\s*\()/i.test(val)) {
        el.setAttribute(attr, val);
      }
    }
  }

  children.forEach((c) => el.appendChild(c));
  return el;
}

function sanitizeHtml(rawHtml) {
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return rawHtml;
  }
  const parser = new DOMParser();
  const parsed = parser.parseFromString(rawHtml, 'text/html');
  const container = parsed.createElement('div');
  parsed.body.childNodes.forEach((child) => {
    const clean = sanitizeNode(child, parsed);
    if (clean) container.appendChild(clean);
  });
  return container.innerHTML;
}

const HAS_HTML_TAG_RE = /<\/?[a-z][\s\S]*>/i;

export const RichTextContent = ({ content, className = '' }) => {
  const { isHtml, sanitizedHtml } = useMemo(() => {
    const raw = typeof content === 'string' ? content.trim() : '';
    if (!raw) return { isHtml: false, sanitizedHtml: '' };
    if (!HAS_HTML_TAG_RE.test(raw)) {
      return { isHtml: false, sanitizedHtml: raw };
    }
    return { isHtml: true, sanitizedHtml: sanitizeHtml(raw) };
  }, [content]);

  if (!sanitizedHtml) return null;

  if (!isHtml) {
    return (
      <p className={`text-sm text-slate-600 leading-relaxed font-sans whitespace-pre-line ${className}`}>
        {sanitizedHtml}
      </p>
    );
  }

  return (
    <div
      className={`rich-text-content text-sm text-slate-600 leading-relaxed font-sans wrap-anywhere ${className}`}
      dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
    />
  );
};

export default RichTextContent;
