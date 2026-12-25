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

// Opens a private PDF (sample or preview) in a new tab. The tab is opened
// first, so the browser does not block it as a pop-up.
export async function openPrivatePdf(path, token) {
  const tab = window.open('', '_blank')
  try {
    const url = await fetchPrivateImageUrl(path, token)
    if (tab) tab.location.href = url
    else window.location.href = url
    setTimeout(() => URL.revokeObjectURL(url), 60_000)
  } catch (err) {
    if (tab) tab.close()
    throw err
  }
}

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

// ── Admin: certificate settings and previews ──
export const fetchCertSettings = (token) => adminFetch('/certificates/admin/settings', token)
export const updateCertSettings = (token, body) => adminFetch('/certificates/admin/settings', token, sendJson('PATCH', body))
export const uploadCertSignature = (token, file) => {
  const fd = new FormData(); fd.append('signature', file)
  return adminFetch('/certificates/admin/settings/signature', token, { method: 'POST', body: fd })
}
export const signatureImagePath = '/certificates/admin/settings/signature'
export const certificateSamplePath = (variant = 'standard') => `/certificates/admin/certificate-sample?variant=${variant}`
export const recordPreviewPath = (id, params = {}) => `/certificates/admin/records/${id}/preview${qs(params)}`

// ── Admin: approval and issued certificates ──
export const approveCertRecord = (token, id, body) => adminFetch(`/certificates/admin/records/${id}/approve`, token, sendJson('POST', body))
export const resendCertEmail = (token, id) => adminFetch(`/certificates/admin/records/${id}/resend-email`, token, { method: 'POST' })
export const correctCertificate = (token, id, body) => adminFetch(`/certificates/admin/records/${id}/correct`, token, sendJson('POST', body))
export const revokeCertificate = (token, id, reason) => adminFetch(`/certificates/admin/records/${id}/revoke`, token, sendJson('POST', { reason }))
export const issuedCertificatePath = (id) => `/certificates/admin/records/${id}/certificate`

// ── Admin: emails to trainees ──
export const fetchEmailTemplates = (token) => adminFetch('/certificates/admin/email-templates', token)
export const saveEmailTemplate = (token, type, body) => adminFetch(`/certificates/admin/email-templates/${type}`, token, sendJson('PUT', body))
export const previewEmailTemplate = (token, type, body) => adminFetch(`/certificates/admin/email-templates/${type}/preview`, token, sendJson('POST', body))

// ── Admin: add a trainer (approved at once; emailed a set-password link) ──
export const createTrainer = (token, body) => adminFetch('/certificates/admin/trainers', token, sendJson('POST', body))
export const resendTrainerInvite = (token, id) => adminFetch(`/certificates/admin/trainers/${id}/invite`, token, { method: 'POST' })

// ── Admin: certificate design and wording ──
export const uploadCertDesign = (token, file) => {
  const fd = new FormData(); fd.append('design', file)
  return adminFetch('/certificates/admin/settings/design', token, { method: 'POST', body: fd })
}
export const removeCertDesign = (token) => adminFetch('/certificates/admin/settings/design', token, { method: 'DELETE' })
export const designImagePath = '/certificates/admin/settings/design'
export const layoutGuidePath = '/certificates/admin/certificate-layout-guide'
export const fetchCertWording = (token) => adminFetch('/certificates/admin/settings/wording', token)
export const saveCertWording = (token, changes) => adminFetch('/certificates/admin/settings/wording', token, sendJson('PATCH', changes))
