import { apiRequest } from './api.js'

// ── Signed-in account (self-service) ──
export async function updateProfile(token, body) {
  const data = await apiRequest('/auth/profile', {
    token,
    method: 'PATCH',
    body: JSON.stringify(body),
  })
  return data.user
}

export async function changePassword(token, currentPassword, newPassword) {
  return apiRequest('/auth/change-password', {
    token,
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword }),
  })
}

export async function fetchMySubmissions(token) {
  const data = await apiRequest('/auth/my-submissions', { token })
  return data.submissions
}

// ── Public password reset ──
export async function forgotPassword(email) {
  return apiRequest('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  })
}

export async function resetPassword(resetToken, newPassword) {
  return apiRequest('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token: resetToken, newPassword }),
  })
}
