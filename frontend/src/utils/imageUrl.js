/**
 * Utilities for requesting appropriately sized Cloudinary image URLs
 * without altering asset IDs or non-Cloudinary sources.
 */

export const CARD_FALLBACK_IMAGE_URL =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80';

/**
 * Rewrite a Cloudinary delivery URL to cap dimensions at 400x300
 * (matching the backend's "thumbnail" preset: c_limit, f_auto, q_auto:good).
 */
export function getThumbnailImageUrl(url) {
  if (!url || typeof url !== 'string') return url;

  try {
    const parsed = new URL(url);
    if (parsed.hostname !== 'res.cloudinary.com') return url;

    const marker = '/image/upload/';
    const markerIndex = parsed.pathname.indexOf(marker);
    if (markerIndex === -1) return url;

    const prefix = parsed.pathname.slice(0, markerIndex + marker.length);
    const rest = parsed.pathname.slice(markerIndex + marker.length);
    const parts = rest.split('/');
    const firstSegment = parts[0] || '';

    if (/^v\d+$/.test(firstSegment) || !/[_,]/.test(firstSegment)) {
      parts.unshift('c_limit,f_auto,h_300,q_auto:good,w_400');
    } else {
      let transform = firstSegment
        .replace(/\bw_\d+\b/g, 'w_400')
        .replace(/\bh_\d+\b/g, 'h_300');
      if (!/\bw_\d+\b/.test(transform)) transform += ',w_400';
      if (!/\bh_\d+\b/.test(transform)) transform += ',h_300';
      parts[0] = transform;
    }

    parsed.pathname = `${prefix}${parts.join('/')}`;
    return parsed.toString();
  } catch {
    return url;
  }
}
