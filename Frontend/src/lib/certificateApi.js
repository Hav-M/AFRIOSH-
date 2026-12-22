// API calls for digital training certificates (trainer area and admin pages).
import { adminFetch, API_BASE, ApiError } from './api.js'

// Private images (partner logos, signature) need the login header, so they
// are fetched and shown from memory. Returns an object URL; revoke it when done.
export async function fetchPrivateImageUrl(path, token) {
  const res = await fetch(`${API_BASE}${path}`, { headers: { Authorization: `Bearer ${token}` } })
  if (!res.ok) throw new ApiError('Could not load the image', res.status)
  return URL.createObjectURL(await res.blob())
}

const sendJson = (method, body) => ({ method, body: JSON.stringify(body) })

const qs = (params = {}) => {
  const sp = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') sp.set(k, v) })
  const s = sp.toString()
  return s ? `?${s}` : ''
}

// ── Trainer ──
export function fetchMyTrainerStatus(token) {
  // { trainerStatus: 'pending' | 'approved' | 'rejected', contactEmail }
  return adminFetch('/certificates/trainer/status', token)
}

export function fetchMyTrainerSummary(token) {
  // { trainings, records: { submitted, returned, approved } }
  return adminFetch('/certificates/trainer/summary', token)
}

// ── Admin: trainer accounts ──
export function fetchTrainers(token, params = {}) {
  // { items, total, page, pageSize, counts: { pending, approved, rejected } }
  return adminFetch(`/certificates/admin/trainers${qs(params)}`, token)
}

export function approveTrainer(token, id) {
  return adminFetch(`/certificates/admin/trainers/${id}/approve`, token, { method: 'POST' })
}

export function rejectTrainer(token, id) {
  return adminFetch(`/certificates/admin/trainers/${id}/reject`, token, { method: 'POST' })
}

// ── Admin: lists ──
export const fetchCertTrainings = (token) => adminFetch('/certificates/admin/trainings', token)
export const createCertTraining = (token, body) => adminFetch('/certificates/admin/trainings', token, sendJson('POST', body))
export const updateCertTraining = (token, id, body) => adminFetch(`/certificates/admin/trainings/${id}`, token, sendJson('PATCH', body))

export const fetchCertPartners = (token) => adminFetch('/certificates/admin/partners', token)
// fields: { name, isActive, logo (File) } — sent as a form so the logo can be included
const partnerForm = (fields) => {
  const fd = new FormData()
  Object.entries(fields).forEach(([k, v]) => { if (v !== undefined && v !== null) fd.append(k, v) })
  return fd
}
export const createCertPartner = (token, fields) => adminFetch('/certificates/admin/partners', token, { method: 'POST', body: partnerForm(fields) })
export const updateCertPartner = (token, id, fields) => adminFetch(`/certificates/admin/partners/${id}`, token, { method: 'PATCH', body: partnerForm(fields) })
export const partnerLogoPath = (id) => `/certificates/admin/partners/${id}/logo`

export const fetchCertLocations = (token) => adminFetch('/certificates/admin/locations', token)
export const createCertLocation = (token, body) => adminFetch('/certificates/admin/locations', token, sendJson('POST', body))
export const updateCertLocation = (token, id, body) => adminFetch(`/certificates/admin/locations/${id}`, token, sendJson('PATCH', body))

// ── Trainer: submissions ──
export const fetchTrainerOptions = (token) => adminFetch('/certificates/trainer/options', token)
export const fetchMyBatches = (token) => adminFetch('/certificates/trainer/batches', token)
export const createMyBatch = (token, body) => adminFetch('/certificates/trainer/batches', token, sendJson('POST', body))
export const fetchMyBatch = (token, id) => adminFetch(`/certificates/trainer/batches/${id}`, token)
export const updateMyBatch = (token, id, body) => adminFetch(`/certificates/trainer/batches/${id}`, token, sendJson('PATCH', body))
export const addMyTrainees = (token, id, trainees) => adminFetch(`/certificates/trainer/batches/${id}/trainees`, token, sendJson('POST', { trainees }))
export const resubmitMyRecord = (token, id, body) => adminFetch(`/certificates/trainer/records/${id}`, token, sendJson('PATCH', body))

// ── Admin: review ──
export const fetchCertRecords = (token, params = {}) => adminFetch(`/certificates/admin/records${qs(params)}`, token)
export const fetchCertRecord = (token, id) => adminFetch(`/certificates/admin/records/${id}`, token)
export const updateCertRecord = (token, id, body) => adminFetch(`/certificates/admin/records/${id}`, token, sendJson('PATCH', body))
export const returnCertRecord = (token, id, comment) => adminFetch(`/certificates/admin/records/${id}/return`, token, sendJson('POST', { comment }))
export const updateCertBatch = (token, id, body) => adminFetch(`/certificates/admin/batches/${id}`, token, sendJson('PATCH', body))
