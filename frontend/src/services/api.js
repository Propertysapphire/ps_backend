export const VITE_API_BASE_URL = "https://property-sapphire-backend.onrender.com/";

const BASE_URL = (
  import.meta.env?.VITE_API_BASE_URL || VITE_API_BASE_URL
).replace(/\/+$/, "");

function extractErrorMessage(data, fallback) {
  if (!data) return fallback;
  if (typeof data.detail === "string") return data.detail;
  if (Array.isArray(data.detail)) {
    const messages = data.detail
      .map((item) => item?.msg || (typeof item === "string" ? item : ""))
      .filter(Boolean);
    if (messages.length > 0) return messages.join(" ");
  }
  if (typeof data.message === "string") return data.message;
  return fallback;
}

async function request(
  path,
  { method = "GET", params = {}, body, signal } = {},
) {
  const url = new URL(`${BASE_URL}${path}`);

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  const headers = {
    Accept: "application/json",
  };

  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  if (body !== undefined && !isFormData) {
    headers["Content-Type"] = "application/json";
  }

  const fetchOptions = {
    method,
    headers,
    body:
      body === undefined
        ? undefined
        : isFormData
          ? body
          : JSON.stringify(body),
    signal,
  };

  let response;
  try {
    response = await fetch(url.toString(), fetchOptions);
  } catch (err) {
    if (err?.name === "AbortError") {
      throw err;
    }

    if (import.meta.env?.DEV && typeof window !== "undefined") {
      const proxyUrl = new URL(path, window.location.origin);
      url.searchParams.forEach((value, key) => {
        proxyUrl.searchParams.set(key, value);
      });
      try {
        response = await fetch(proxyUrl.toString(), fetchOptions);
      } catch {
        throw new Error(
          "Unable to connect to the server. Please check your internet connection and try again.",
        );
      }
    } else {
      throw new Error(
        "Unable to connect to the server. Please check your internet connection and try again.",
      );
    }
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const data = await response.json();
      message = extractErrorMessage(data, message);
    } catch {
      // Keep default status message
    }
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export function fetchProjects(
  {
    skip = 0,
    limit = 20,
    categoryId,
    builderId,
    location,
    city,
    status,
    isFeatured,
    search,
    sortBy = "newest",
  } = {},
  options = {},
) {
  return request("/api/projects", {
    params: {
      skip,
      limit,
      category_id: categoryId,
      builder_id: builderId,
      location,
      city,
      status,
      is_featured: isFeatured,
      search,
      sort_by: sortBy,
    },
    signal: options.signal,
  });
}

export function getProjectById(projectId, options = {}) {
  return request(`/api/projects/${projectId}`, {
    signal: options.signal,
  });
}

export function getProjectBySlug(slug, options = {}) {
  return request(`/api/projects/slug/${encodeURIComponent(slug)}`, {
    signal: options.signal,
  });
}

export function createProject(payload) {
  return request("/api/projects", {
    method: "POST",
    body: payload,
  });
}

export function updateProject(projectId, payload) {
  return request(`/api/projects/${projectId}`, {
    method: "PUT",
    body: payload,
  });
}

export function deleteProject(projectId) {
  return request(`/api/projects/${projectId}`, {
    method: "DELETE",
  });
}

export function uploadSingleImage(file) {
  const formData = new FormData();
  formData.append("file", file);
  return request("/api/uploads/image", {
    method: "POST",
    body: formData,
  });
}

export function deleteUploadedImage(publicId) {
  return request("/api/uploads/image", {
    method: "DELETE",
    params: { public_id: publicId },
  });
}

export function listProjectImages(projectId, options = {}) {
  return request(`/api/projects/${projectId}/images`, {
    signal: options.signal,
  });
}

export function uploadProjectGalleryImages(projectId, files) {
  const formData = new FormData();
  files.forEach((file) => {
    formData.append("files", file);
  });
  return request(`/api/projects/${projectId}/images`, {
    method: "POST",
    body: formData,
  });
}

export function deleteProjectGalleryImage(projectId, imageId) {
  return request(`/api/projects/${projectId}/images/${imageId}`, {
    method: "DELETE",
  });
}

export function updateProjectImageOrder(projectId, imageId, displayOrder) {
  return request(`/api/projects/${projectId}/images/${imageId}/order`, {
    method: "PUT",
    body: { display_order: displayOrder },
  });
}

export function setProjectMainImage(projectId, payload) {
  return request(`/api/projects/${projectId}/main-image`, {
    method: "PUT",
    body: payload,
  });
}

const CATEGORIES_CACHE_TTL_MS = 60 * 1000;
const categoriesCache = new Map();
const categoriesInFlight = new Map();

export function invalidateCategoriesCache() {
  categoriesCache.clear();
}

export function fetchCategories(
  { skip = 0, limit = 20, status } = {},
  options = {},
) {
  const cacheKey = `${skip}:${limit}:${status ?? "all"}`;
  const now = Date.now();

  if (!options.forceRefresh) {
    const cached = categoriesCache.get(cacheKey);
    if (cached && now - cached.timestamp < CATEGORIES_CACHE_TTL_MS) {
      return Promise.resolve(cached.data);
    }
  }

  let pending = categoriesInFlight.get(cacheKey);
  if (!pending) {
    pending = request("/api/categories", {
      params: { skip, limit, status },
    })
      .then((data) => {
        categoriesCache.set(cacheKey, { data, timestamp: Date.now() });
        return data;
      })
      .finally(() => {
        categoriesInFlight.delete(cacheKey);
      });
    categoriesInFlight.set(cacheKey, pending);
  }

  if (!options.signal) {
    return pending;
  }

  return new Promise((resolve, reject) => {
    if (options.signal.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const onAbort = () => reject(new DOMException("Aborted", "AbortError"));
    options.signal.addEventListener("abort", onAbort, { once: true });
    pending.then(
      (data) => {
        options.signal.removeEventListener("abort", onAbort);
        resolve(data);
      },
      (err) => {
        options.signal.removeEventListener("abort", onAbort);
        reject(err);
      },
    );
  });
}

export function getCategoryById(categoryId, options = {}) {
  return request(`/api/categories/${categoryId}`, {
    signal: options.signal,
  });
}

export function createCategory({ name, status = true }) {
  invalidateCategoriesCache();
  return request("/api/categories", {
    method: "POST",
    body: { name, status },
  });
}

export function updateCategory(categoryId, payload) {
  invalidateCategoriesCache();
  return request(`/api/categories/${categoryId}`, {
    method: "PUT",
    body: payload,
  });
}

export function deleteCategory(categoryId) {
  invalidateCategoriesCache();
  return request(`/api/categories/${categoryId}`, {
    method: "DELETE",
  });
}

export function fetchEnquiries(
  { skip = 0, limit = 20, status, propertyName, propertyCategory, search } = {},
  options = {},
) {
  return request("/api/enquiries", {
    params: {
      skip,
      limit,
      status,
      property_name: propertyName,
      property_category: propertyCategory,
      search,
    },
    signal: options.signal,
  });
}

export function submitEnquiry(payload) {
  return request("/api/enquiries", {
    method: "POST",
    body: payload,
  });
}

export function getEnquiryById(enquiryId, options = {}) {
  return request(`/api/enquiries/${enquiryId}`, {
    signal: options.signal,
  });
}

export function updateEnquiryStatus(enquiryId, status) {
  return request(`/api/enquiries/${enquiryId}/status`, {
    method: "PATCH",
    body: { status },
  });
}

export function deleteEnquiry(enquiryId) {
  return request(`/api/enquiries/${enquiryId}`, {
    method: "DELETE",
  });
}

export function fetchBuilders(
  { skip = 0, limit = 100, status = true, search } = {},
  options = {},
) {
  return request("/api/builders", {
    params: { skip, limit, status, search },
    signal: options.signal,
  });
}

export function fetchTestimonials(
  { skip = 0, limit = 20, status = true } = {},
  options = {},
) {
  return request("/api/testimonials", {
    params: { skip, limit, status },
    signal: options.signal,
  });
}
