// Default to /api so Vite dev proxy handles requests (avoids CORS on localhost vs 127.0.0.1).
export const API_BASE = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export async function apiRequest(path, options = {}) {
  const { token, ...fetchOptions } = options;
  const headers = {
    'Content-Type': 'application/json',
    ...fetchOptions.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...fetchOptions,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(data.message || data.error?.message || 'Request failed', response.status);
  }

  return data;
}

// Canonical authenticated admin fetch (Bearer token). Attaches server field
// errors to the thrown ApiError and skips the JSON content-type for FormData.
export async function adminFetch(path, token, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new ApiError(data.message || 'Request failed', response.status);
    error.fieldErrors = data.errors || null;
    throw error;
  }
  return data;
}

// portal: 'learner' | 'trainer' | 'admin' — the server refuses other accounts.
export function loginRequest(email, password, portal) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password, portal }),
  });
}

export function registerRequest(firstName, middleName, lastName, email, password) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ firstName, middleName, lastName, email, password }),
  });
}

export function registerTrainerRequest(firstName, middleName, lastName, email, password) {
  return apiRequest('/auth/register-trainer', {
    method: 'POST',
    body: JSON.stringify({ firstName, middleName, lastName, email, password }),
  });
}

export function meRequest(token) {
  return apiRequest('/auth/me', { token });
}
