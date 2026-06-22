import { ApiError } from './api.js';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function postForm(path, formData) {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    body: formData,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new ApiError(data.message || 'Submission failed', response.status);
    error.fieldErrors = data.errors || null;
    throw error;
  }
  return data;
}

async function postJson(path, payload) {
  const response = await fetch(`${API_BASE}${path}`, {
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

// formData: a FormData instance carrying the job-seeker fields plus cv / credentials files.
export function submitJobSeeker(formData) {
  return postForm('/networking/job-seekers', formData);
}

export function submitRecruiter(payload) {
  return postJson('/networking/recruiters', payload);
}
