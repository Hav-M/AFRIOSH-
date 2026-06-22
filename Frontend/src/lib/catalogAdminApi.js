import { adminFetch, API_BASE } from './api.js'

const qs = (params = {}) => {
  const sp = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') sp.set(k, v) })
  const s = sp.toString()
  return s ? `?${s}` : ''
}

// ── Public catalog (used by website pages; no token) ──
export async function fetchPublicServices(type) {
  const data = await fetch(`${API_BASE}/catalog/services${qs({ type })}`).then((r) => r.json())
  return data.services ?? []
}
export async function fetchPublicPpe() {
  const data = await fetch(`${API_BASE}/catalog/ppe`).then((r) => r.json())
  return data.products ?? []
}

// ── Admin: services ──
export async function fetchAdminServices(token, type) {
  const data = await adminFetch(`/catalog/admin/services${qs({ type })}`, token)
  return data.services
}
export async function createService(token, body) {
  const data = await adminFetch('/catalog/admin/services', token, { method: 'POST', body: JSON.stringify(body) })
  return data.service
}
export async function updateService(token, id, body) {
  const data = await adminFetch(`/catalog/admin/services/${id}`, token, { method: 'PATCH', body: JSON.stringify(body) })
  return data.service
}
export async function deleteService(token, id) {
  return adminFetch(`/catalog/admin/services/${id}`, token, { method: 'DELETE' })
}

// ── Admin: PPE products ──
export async function fetchAdminPpe(token) {
  const data = await adminFetch('/catalog/admin/ppe', token)
  return data.products
}
export async function createPpeProduct(token, body) {
  const data = await adminFetch('/catalog/admin/ppe', token, { method: 'POST', body: JSON.stringify(body) })
  return data.product
}
export async function updatePpeProduct(token, id, body) {
  const data = await adminFetch(`/catalog/admin/ppe/${id}`, token, { method: 'PATCH', body: JSON.stringify(body) })
  return data.product
}
export async function deletePpeProduct(token, id) {
  return adminFetch(`/catalog/admin/ppe/${id}`, token, { method: 'DELETE' })
}
