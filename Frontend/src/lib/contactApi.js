import { ApiError, API_BASE } from './api.js';

export async function submitContactMessage(payload) {
  const response = await fetch(`${API_BASE}/contact/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new ApiError(data.message || 'Submission failed', response.status);
    error.fieldErrors = data.errors || null;
    throw error;
  }
  return data;
}
