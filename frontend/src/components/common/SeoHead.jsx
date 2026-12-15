import { useEffect } from 'react';
import { SEO_CONFIG, toAbsoluteUrl } from '../../utils/seoConfig';

function upsertMetaTag(attrName, attrKey, content) {
  if (typeof document === 'undefined') return;
  const selector = `meta[${attrName}="${attrKey}"]`;
  const existing = document.head.querySelectorAll(selector);

  if (!content) {
    existing.forEach((node) => node.remove());
    return;
  }

  let target = existing[0];
  if (!target) {
    target = document.createElement('meta');
    target.setAttribute(attrName, attrKey);
    document.head.appendChild(target);
  }
  target.setAttribute('content', content);

  // Remove any accidental duplicate tags
  for (let i = 1; i < existing.length; i += 1) {
    existing[i].remove();
  }
}

function upsertCanonicalLink(href) {
  if (typeof document === 'undefined') return;
  const existing = document.head.querySelectorAll('link[rel="canonical"]');

  if (!href) {
    existing.forEach((node) => node.remove());
    return;
  }

  let target = existing[0];
  if (!target) {
    target = document.createElement('link');
    target.setAttribute('rel', 'canonical');
    document.head.appendChild(target);
  }
  target.setAttribute('href', href);

  // Guarantee exactly one canonical link in document.head
  for (let i = 1; i < existing.length; i += 1) {
    existing[i].remove();
  }
}

function syncJsonLdScripts(structuredData) {
  if (typeof document === 'undefined') return;
  document.head
    .querySelectorAll('script[type="application/ld+json"][data-seo-jsonld="true"]')
    .forEach((node) => node.remove());

  if (!structuredData) return;

  const items = (Array.isArray(structuredData) ? structuredData : [structuredData]).filter(
    Boolean,
  );

  for (const item of items) {
    const script = document.createElement('script');
    script.setAttribute('type', 'application/ld+json');
    script.setAttribute('data-seo-jsonld', 'true');
    script.textContent = JSON.stringify(item)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026');
    document.head.appendChild(script);
  }
}

export const SeoHead = ({
  title,
  description,
  canonicalUrl,
  image,
  imageAlt,
  robots,
  type = 'website',
  structuredData = null,
}) => {
  const resolvedTitle = title || SEO_CONFIG.defaultTitle;
  const resolvedDescription = description || SEO_CONFIG.defaultDescription;
  const resolvedRobots = robots || SEO_CONFIG.defaultRobots;
  const resolvedCanonical = canonicalUrl
    ? toAbsoluteUrl(canonicalUrl)
    : typeof window !== 'undefined'
      ? toAbsoluteUrl(window.location.pathname)
      : toAbsoluteUrl('/');
  const resolvedImage = toAbsoluteUrl(image || SEO_CONFIG.defaultImage);
  const resolvedImageAlt = imageAlt || resolvedTitle || SEO_CONFIG.defaultImageAlt;

  useEffect(() => {
    if (typeof document === 'undefined') return;

    document.title = resolvedTitle;

    upsertMetaTag('name', 'description', resolvedDescription);
    upsertMetaTag('name', 'robots', resolvedRobots);
    upsertCanonicalLink(resolvedCanonical);

    // Open Graph
    upsertMetaTag('property', 'og:title', resolvedTitle);
    upsertMetaTag('property', 'og:description', resolvedDescription);
    upsertMetaTag('property', 'og:type', type);
    upsertMetaTag('property', 'og:url', resolvedCanonical);
    upsertMetaTag('property', 'og:image', resolvedImage);
    upsertMetaTag('property', 'og:image:alt', resolvedImageAlt);
    upsertMetaTag('property', 'og:site_name', SEO_CONFIG.brandName);

    // Twitter
    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', resolvedTitle);
    upsertMetaTag('name', 'twitter:description', resolvedDescription);
    upsertMetaTag('name', 'twitter:image', resolvedImage);

    // JSON-LD Structured Data
    syncJsonLdScripts(structuredData);

    return () => {
      document.head
        .querySelectorAll('script[type="application/ld+json"][data-seo-jsonld="true"]')
        .forEach((node) => node.remove());
    };
  }, [
    resolvedTitle,
    resolvedDescription,
    resolvedRobots,
    resolvedCanonical,
    resolvedImage,
    resolvedImageAlt,
    type,
    structuredData,
  ]);

  return null;
};

export default SeoHead;
