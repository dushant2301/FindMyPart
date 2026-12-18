const API_BASE_URL = (
  import.meta.env?.VITE_API_BASE_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

export async function fetchHealthStatus(signal) {
  const response = await fetch(`${API_BASE_URL}/api/health`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    signal,
  });

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(`Invalid response received from backend (HTTP ${response.status}).`);
  }

  if (!data || typeof data !== 'object' || !('backend' in data) || !('database' in data)) {
    throw new Error(`Unexpected health-check payload (HTTP ${response.status}).`);
  }

  return {
    httpStatus: response.status,
    ok: response.ok,
    data,
  };
}

async function parseJsonResponse(response) {
  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const err = new Error(data?.message || `Request failed with HTTP ${response.status}.`);
    err.status = response.status;
    err.errors = data?.errors || null;
    err.payload = data;
    throw err;
  }

  return data;
}

export async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {}),
    },
  });

  return parseJsonResponse(response);
}

// Local SQLite Auth APIs (httpOnly session cookie)
export function loginAccount(payload) {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function registerAccount(payload) {
  return apiRequest('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function logoutAccount() {
  return apiRequest('/api/auth/logout', { method: 'POST' });
}

export function fetchAuthSession() {
  return apiRequest('/api/auth/me', { method: 'GET' });
}

export function fetchCurrentUser() {
  return apiRequest('/api/users/me', { method: 'GET' });
}

export function updateCurrentUser(payload) {
  return apiRequest('/api/users/me', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function fetchBusinessProfile() {
  return apiRequest('/api/business/profile', { method: 'GET' });
}

export function updateBusinessProfile(payload) {
  return apiRequest('/api/business/profile', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function checkRoleAccess(resource) {
  return apiRequest(`/api/access/${resource}`, { method: 'GET' });
}

// Spare-Part Catalogue & Unique ID APIs
export async function fetchPartCategories() {
  const response = await fetch(`${API_BASE_URL}/api/parts/categories`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  return parseJsonResponse(response);
}

export async function fetchParts({ q = '', category = 'All' } = {}) {
  const params = new URLSearchParams();
  if (q.trim()) params.set('q', q.trim());
  if (category && category !== 'All') params.set('category', category);
  const qs = params.toString();
  const response = await fetch(`${API_BASE_URL}/api/parts${qs ? `?${qs}` : ''}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  return parseJsonResponse(response);
}

export async function fetchPartDetails(partCode) {
  const response = await fetch(
    `${API_BASE_URL}/api/parts/${encodeURIComponent(partCode)}`,
    {
      method: 'GET',
      headers: { Accept: 'application/json' },
    }
  );
  return parseJsonResponse(response);
}

export function createCataloguePart(payload) {
  return apiRequest('/api/parts', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateCataloguePart(partCode, payload) {
  return apiRequest(`/api/parts/${encodeURIComponent(partCode)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export { API_BASE_URL };
