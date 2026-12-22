// API calls for digital training certificates (trainer area and admin pages).
import { adminFetch } from './api.js'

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
