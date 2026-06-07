import { ApiError } from './api.js';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function adminFetch(path, token, options = {}) {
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
    throw new ApiError(data.message || 'Request failed', response.status);
  }
  return data;
}

export async function loginUser(email, password) {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new ApiError(data.message || 'Login failed', response.status)
  return data
}

export async function registerUser(firstName, lastName, email, password) {
  const response = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ firstName, lastName, email, password }),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new ApiError(data.message || 'Registration failed', response.status)
  return data
}

export async function fetchTrainingCatalog() {
  const response = await fetch(`${API_BASE}/training/catalog`);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(data.message || 'Failed to load courses', response.status);
  }
  return data.courses ?? [];
}

export async function submitEnrollment(formData) {
  const response = await fetch(`${API_BASE}/training/enrollments`, {
    method: 'POST',
    body: formData,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(data.message || 'Enrollment failed', response.status);
  }
  return data;
}

export async function submitConsultingInquiry(formData) {
  const response = await fetch(`${API_BASE}/consulting/inquiries`, {
    method: 'POST',
    body: formData,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(data.message || 'Inquiry submission failed', response.status);
  }
  return data;
}

export async function fetchDashboardStats(token) {
  return adminFetch('/training/admin/stats', token);
}

export async function fetchPaymentStats(token) {
  return adminFetch('/training/admin/payments/stats', token);
}

export async function fetchEnrollments(token, params = {}) {
  const qs = new URLSearchParams(params).toString();
  const data = await adminFetch(`/training/admin/enrollments${qs ? `?${qs}` : ''}`, token);
  return data.enrollments;
}

export async function updateEnrollment(token, id, body) {
  const data = await adminFetch(`/training/admin/enrollments/${id}`, token, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
  return data.enrollment;
}

export async function fetchAdminCourses(token) {
  const data = await adminFetch('/training/admin/courses', token);
  return data.courses;
}

export async function fetchAdminCourse(token, id) {
  const data = await adminFetch(`/training/admin/courses/${id}`, token);
  return data.course;
}

export async function createAdminCourse(token, body) {
  const data = await adminFetch('/training/admin/courses', token, {
    method: 'POST',
    body: JSON.stringify(body),
  });
  return data.course;
}

export async function updateAdminCourse(token, id, body) {
  const data = await adminFetch(`/training/admin/courses/${id}`, token, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
  return data.course;
}

export async function deleteAdminCourse(token, id) {
  return adminFetch(`/training/admin/courses/${id}`, token, { method: 'DELETE' });
}

export async function fetchAdminSessions(token, params = {}) {
  const qs = new URLSearchParams(params).toString();
  const data = await adminFetch(`/training/admin/sessions${qs ? `?${qs}` : ''}`, token);
  return data.sessions;
}

export async function createAdminSession(token, courseId, body) {
  const data = await adminFetch(`/training/admin/courses/${courseId}/sessions`, token, {
    method: 'POST',
    body: JSON.stringify(body),
  });
  return data.session;
}

export async function updateAdminSession(token, id, body) {
  const data = await adminFetch(`/training/admin/sessions/${id}`, token, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
  return data.session;
}

export async function deleteAdminSession(token, id) {
  return adminFetch(`/training/admin/sessions/${id}`, token, { method: 'DELETE' });
}

export function proofImageUrl(proofFilePath) {
  if (!proofFilePath) return null;
  const base = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const filePath = proofFilePath.replace(/\\/g, '/');
  return `${base.replace(/\/api\/?$/, '')}/uploads/${filePath}`;
}
