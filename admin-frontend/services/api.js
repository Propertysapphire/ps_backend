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

let inMemoryCsrfToken = "";
let refreshInFlight = null;
let unauthorizedHandler = null;

const MUTATION_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const NO_REFRESH_PATHS = new Set([
  "/api/auth/login",
  "/api/auth/refresh",
  "/api/auth/logout",
  "/api/auth/forgot-password",
  "/api/auth/verify-otp",
  "/api/auth/reset-password",
]);

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === "function" ? handler : null;
}

export function clearInMemoryAuth() {
  inMemoryCsrfToken = "";
}

function getCookieValue(name) {
  if (typeof document === "undefined") return "";
  const prefix = `${name}=`;
  const parts = document.cookie ? document.cookie.split(";") : [];
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length));
    }
  }
  return "";
}

function getCsrfToken() {
  return inMemoryCsrfToken || getCookieValue("ps_csrf_token");
}

function syncCsrfFromResponseData(data) {
  if (data && typeof data.csrf_token === "string" && data.csrf_token) {
    inMemoryCsrfToken = data.csrf_token;
  }
}

async function performRefresh() {
  if (refreshInFlight) {
    return refreshInFlight;
  }

  refreshInFlight = (async () => {
    const headers = { Accept: "application/json" };
    const csrf = getCsrfToken();
    if (csrf) {
      headers["X-CSRF-Token"] = csrf;
    }

    const res = await fetch(`${BASE_URL}/api/auth/refresh`, {
      method: "POST",
      credentials: "include",
      cache: "no-store",
      headers,
    });

    if (!res.ok) {
      clearInMemoryAuth();
      throw new Error("Session expired");
    }

    const data = await res.json();
    syncCsrfFromResponseData(data);
    return data;
  })().finally(() => {
    refreshInFlight = null;
  });

  return refreshInFlight;
}

async function request(
  path,
  { method = "GET", params = {}, body, signal, _retried = false } = {},
) {
  const url = new URL(`${BASE_URL}${path}`);

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  const upperMethod = method.toUpperCase();
  const headers = {
    Accept: "application/json",
  };

  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  if (body !== undefined && !isFormData) {
    headers["Content-Type"] = "application/json";
  }

  if (MUTATION_METHODS.has(upperMethod)) {
    const csrf = getCsrfToken();
    if (csrf) {
      headers["X-CSRF-Token"] = csrf;
    }
  }

  const response = await fetch(url.toString(), {
    method: upperMethod,
    credentials: "include",
    cache: "no-store",
    headers,
    body:
      body === undefined
        ? undefined
        : isFormData
          ? body
          : JSON.stringify(body),
    signal,
  });

  if (
    response.status === 401 &&
    !_retried &&
    !NO_REFRESH_PATHS.has(path)
  ) {
    try {
      await performRefresh();
      return request(path, { method, params, body, signal, _retried: true });
    } catch {
      clearInMemoryAuth();
      if (unauthorizedHandler) {
        unauthorizedHandler();
      }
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

  const data = await response.json();
  syncCsrfFromResponseData(data);
  return data;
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

export function fetchCategories(
  { skip = 0, limit = 20, status } = {},
  options = {},
) {
  return request("/api/categories", {
    params: { skip, limit, status },
    signal: options.signal,
  });
}

export function getCategoryById(categoryId, options = {}) {
  return request(`/api/categories/${categoryId}`, {
    signal: options.signal,
  });
}

export function createCategory({ name, status = true }) {
  return request("/api/categories", {
    method: "POST",
    body: { name, status },
  });
}

export function updateCategory(categoryId, payload) {
  return request(`/api/categories/${categoryId}`, {
    method: "PUT",
    body: payload,
  });
}

export function deleteCategory(categoryId) {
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

export function fetchDashboardStats(options = {}) {
  return request("/api/dashboard/stats", {
    signal: options.signal,
  });
}

export function fetchBuilders(
  { skip = 0, limit = 50, status, search } = {},
  options = {},
) {
  return request("/api/builders", {
    params: { skip, limit, status, search },
    signal: options.signal,
  });
}

export function getBuilderById(builderId, options = {}) {
  return request(`/api/builders/${builderId}`, {
    signal: options.signal,
  });
}

export function createBuilder(payload) {
  return request("/api/builders", {
    method: "POST",
    body: payload,
  });
}

export function updateBuilder(builderId, payload) {
  return request(`/api/builders/${builderId}`, {
    method: "PUT",
    body: payload,
  });
}

export function deleteBuilder(builderId) {
  return request(`/api/builders/${builderId}`, {
    method: "DELETE",
  });
}

export function fetchTestimonials(
  { skip = 0, limit = 20, status } = {},
  options = {},
) {
  return request("/api/testimonials", {
    params: { skip, limit, status },
    signal: options.signal,
  });
}

export function getTestimonialById(testimonialId, options = {}) {
  return request(`/api/testimonials/${testimonialId}`, {
    signal: options.signal,
  });
}

export function createTestimonial(payload) {
  return request("/api/testimonials", {
    method: "POST",
    body: payload,
  });
}

export function updateTestimonial(testimonialId, payload) {
  return request(`/api/testimonials/${testimonialId}`, {
    method: "PUT",
    body: payload,
  });
}

export function deleteTestimonial(testimonialId) {
  return request(`/api/testimonials/${testimonialId}`, {
    method: "DELETE",
  });
}

// ---------------------------------------------------------------------------
// Authentication & Password Reset
// ---------------------------------------------------------------------------

export function loginAdmin({ email, password }) {
  return request("/api/auth/login", {
    method: "POST",
    body: { email, password },
  });
}

export async function logoutAdmin() {
  try {
    return await request("/api/auth/logout", {
      method: "POST",
    });
  } finally {
    clearInMemoryAuth();
  }
}

export function refreshSession() {
  return performRefresh();
}

export function fetchCurrentUser(options = {}) {
  return request("/api/auth/me", {
    signal: options.signal,
  });
}

export function forgotPassword({ email }) {
  return request("/api/auth/forgot-password", {
    method: "POST",
    body: { email },
  });
}

export function verifyPasswordResetOtp({ email, otp }) {
  return request("/api/auth/verify-otp", {
    method: "POST",
    body: { email, otp },
  });
}

export function resetPasswordWithOtp({
  email,
  otp,
  newPassword,
  confirmPassword,
}) {
  return request("/api/auth/reset-password", {
    method: "POST",
    body: {
      email,
      otp,
      new_password: newPassword,
      confirm_password: confirmPassword,
    },
  });
}

// ---------------------------------------------------------------------------
// Admin User & Supervisor Management (Admin-only)
// ---------------------------------------------------------------------------

export function fetchAdminUsers({ skip = 0, limit = 50 } = {}, options = {}) {
  return request("/api/auth/users", {
    params: { skip, limit },
    signal: options.signal,
  });
}

export function createAdminUser(payload) {
  return request("/api/auth/users", {
    method: "POST",
    body: payload,
  });
}

export function updateAdminUser(userId, payload) {
  return request(`/api/auth/users/${userId}`, {
    method: "PUT",
    body: payload,
  });
}

export function updateAdminUserStatus(userId, isActive) {
  return request(`/api/auth/users/${userId}/status`, {
    method: "PATCH",
    body: { is_active: isActive },
  });
}
