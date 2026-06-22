import { adminFetch, API_BASE } from './api.js';

const qs = (params = {}) => {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') sp.set(k, v);
  });
  const s = sp.toString();
  return s ? `?${s}` : '';
};

// List helper → returns { items, total, page, pageSize }.
const makeList = (path) => (token, params = {}) => adminFetch(`${path}${qs(params)}`, token);
// Update helper (status / adminNotes) → returns { item }.
const makeUpdate = (path) => (token, id, body) =>
  adminFetch(`${path}/${id}`, token, { method: 'PATCH', body: JSON.stringify(body) });

export const fetchContactMessages = makeList('/contact/admin/messages');
export const updateContactMessage = makeUpdate('/contact/admin/messages');

export const fetchConsultingInquiries = makeList('/consulting/admin/inquiries');
export const updateConsultingInquiry = makeUpdate('/consulting/admin/inquiries');

export const fetchPpeInquiries = makeList('/ppe/admin/inquiries');
export const updatePpeInquiry = makeUpdate('/ppe/admin/inquiries');

export const fetchJobSeekers = makeList('/networking/admin/job-seekers');
export const updateJobSeeker = makeUpdate('/networking/admin/job-seekers');

export const fetchRecruiters = makeList('/networking/admin/recruiters');
export const updateRecruiter = makeUpdate('/networking/admin/recruiters');

// Signed, short-lived download URL for a job-seeker's CV or credentials file.
export async function fetchJobSeekerFileUrl(token, id, kind) {
  const data = await adminFetch(
    `/networking/admin/job-seekers/${id}/file-url?kind=${encodeURIComponent(kind)}`,
    token
  );
  return `${API_BASE}/files/download?token=${encodeURIComponent(data.token)}`;
}
