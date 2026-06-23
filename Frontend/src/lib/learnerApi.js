import { ApiError, API_BASE } from './api.js';

async function authFetch(path, token) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(data.message || 'Request failed', response.status);
  }
  return data;
}

export async function fetchMyEnrollments(token) {
  const data = await authFetch('/training/my-enrollments', token);
  return data.enrollments ?? [];
}

export async function fetchMyEnrollment(token, id) {
  const data = await authFetch(`/training/my-enrollments/${id}`, token);
  return data.enrollment;
}
