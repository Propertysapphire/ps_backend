export const HOME_PROJECTS_CACHE_KEY = 'ps_home_projects_v1';
export const HOME_PROJECTS_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

function getStorage(storageOverride) {
  if (storageOverride) return storageOverride;
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

export function readCachedHomeProjects(now = Date.now(), storageOverride = null) {
  const storage = getStorage(storageOverride);
  if (!storage) return null;

  try {
    const raw = storage.getItem(HOME_PROJECTS_CACHE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed.timestamp !== 'number' ||
      !Array.isArray(parsed.items) ||
      parsed.items.length === 0
    ) {
      storage.removeItem(HOME_PROJECTS_CACHE_KEY);
      return null;
    }

    if (now - parsed.timestamp >= HOME_PROJECTS_CACHE_TTL_MS || now < parsed.timestamp) {
      storage.removeItem(HOME_PROJECTS_CACHE_KEY);
      return null;
    }

    const hasValidShape = parsed.items.every(
      (item) => item && typeof item === 'object' && item.id !== undefined && item.name,
    );
    if (!hasValidShape) {
      storage.removeItem(HOME_PROJECTS_CACHE_KEY);
      return null;
    }

    return parsed.items;
  } catch {
    try {
      storage.removeItem(HOME_PROJECTS_CACHE_KEY);
    } catch {
      // Ignore storage cleanup errors
    }
    return null;
  }
}

export function writeCachedHomeProjects(
  items,
  now = Date.now(),
  storageOverride = null,
) {
  const storage = getStorage(storageOverride);
  if (!storage || !Array.isArray(items) || items.length === 0) return false;

  try {
    const nextPayload = JSON.stringify({ timestamp: now, items });
    const existingRaw = storage.getItem(HOME_PROJECTS_CACHE_KEY);
    if (existingRaw) {
      try {
        const existingParsed = JSON.parse(existingRaw);
        if (
          existingParsed &&
          typeof existingParsed.timestamp === 'number' &&
          now - existingParsed.timestamp < 60 * 1000 &&
          JSON.stringify(existingParsed.items) === JSON.stringify(items)
        ) {
          return false;
        }
      } catch {
        // Overwrite malformed existing cache
      }
    }

    storage.setItem(HOME_PROJECTS_CACHE_KEY, nextPayload);
    return true;
  } catch {
    return false;
  }
}
