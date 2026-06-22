import { adminFetch } from './api.js'

const qs = (params = {}) => {
  const sp = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') sp.set(k, v) })
  const s = sp.toString()
  return s ? `?${s}` : ''
}

export async function fetchUsers(token, params = {}) {
  // { items, total, page, pageSize }
  return adminFetch(`/auth/admin/users${qs(params)}`, token)
}

export async function createUser(token, body) {
  const data = await adminFetch('/auth/admin/users', token, { method: 'POST', body: JSON.stringify(body) })
  return data.user
}

export async function updateUser(token, id, body) {
  const data = await adminFetch(`/auth/admin/users/${id}`, token, { method: 'PATCH', body: JSON.stringify(body) })
  return data.user
}

export async function resetUserPassword(token, id, newPassword) {
  // Omit newPassword to have the server generate a temporary one (returned).
  const body = newPassword ? { newPassword } : {}
  return adminFetch(`/auth/admin/users/${id}/reset-password`, token, { method: 'POST', body: JSON.stringify(body) })
}
