import { ApiError, API_BASE } from './api.js';

async function adminFetch(path, token, options = {}) {
  const isForm = options.body instanceof FormData;
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(isForm ? {} : { 'Content-Type': 'application/json' }),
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

export async function fetchPublicPaymentMethods() {
  const response = await fetch(`${API_BASE}/payments/methods`);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(data.message || 'Failed to load payment methods', response.status);
  }
  return data.methods;
}

export async function fetchAdminPaymentMethods(token) {
  const data = await adminFetch('/payments/admin/methods', token);
  return data.methods;
}

export async function createPaymentMethod(token, formData) {
  const data = await adminFetch('/payments/admin/methods', token, {
    method: 'POST',
    body: formData,
  });
  return data.method;
}

export async function updatePaymentMethod(token, id, formData) {
  const data = await adminFetch(`/payments/admin/methods/${id}`, token, {
    method: 'PATCH',
    body: formData,
  });
  return data.method;
}

export async function deletePaymentMethod(token, id) {
  return adminFetch(`/payments/admin/methods/${id}`, token, { method: 'DELETE' });
}

export function paymentLogoUrl(logoUrl) {
  if (!logoUrl) return null;
  if (logoUrl.startsWith('http')) return logoUrl;
  return logoUrl;
}
