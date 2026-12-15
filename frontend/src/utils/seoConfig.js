const FALLBACK_SITE_URL = 'https://www.propertysapphire.com';

export function getSiteUrl() {
  const envUrl =
    typeof import.meta !== 'undefined' && import.meta.env?.VITE_SITE_URL
      ? String(import.meta.env.VITE_SITE_URL).trim()
      : '';
  if (envUrl) {
    return envUrl.replace(/\/+$/, '');
  }

  if (
    typeof window !== 'undefined' &&
    window.location?.origin &&
    !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(window.location.origin)
  ) {
    return window.location.origin.replace(/\/+$/, '');
  }

  return FALLBACK_SITE_URL;
}

export function toAbsoluteUrl(pathOrUrl) {
  if (!pathOrUrl) return getSiteUrl();
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalizedPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${getSiteUrl()}${normalizedPath}`;
}

export const SEO_CONFIG = {
  brandName: 'Property Sapphire',
  defaultTitle:
    'Property Sapphire | Premium Flats, Villas, Plots & Commercial Properties in Bangalore',
  defaultDescription:
    'Discover premium flats, villas, residential plots and commercial properties in Bangalore with Property Sapphire. Explore properties and find your ideal investment.',
  defaultImage: '/assets/hero.png',
  defaultImageAlt: 'Property Sapphire Luxury Real Estate',
  defaultRobots: 'index, follow',
};
