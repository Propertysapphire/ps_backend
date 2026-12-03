export const VITE_API_BASE_URL = "https://property-sapphire-backend.onrender.com/";

const BASE_URL = (
  import.meta.env?.VITE_API_BASE_URL || VITE_API_BASE_URL
).replace(/\/+$/, "");

async function request(path, { params = {}, signal } = {}) {
  const url = new URL(`${BASE_URL}${path}`);

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    signal,
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const data = await response.json();
      if (data?.detail) {
        message =
          typeof data.detail === "string"
            ? data.detail
            : JSON.stringify(data.detail);
      }
    } catch {
      // Keep default status message
    }
    throw new Error(message);
  }

  return response.json();
}

export function fetchProjects(
  { skip = 0, limit = 20, status, sortBy = "newest" } = {},
  options = {},
) {
  return request("/api/projects", {
    params: { skip, limit, status, sort_by: sortBy },
    signal: options.signal,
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

export function fetchEnquiries(
  { skip = 0, limit = 20, status, projectId, search } = {},
  options = {},
) {
  return request("/api/enquiries", {
    params: { skip, limit, status, project_id: projectId, search },
    signal: options.signal,
  });
}
