import { Mail, Briefcase, HardHat, UserSearch, Building2 } from 'lucide-react'
import {
  fetchContactMessages, updateContactMessage,
  fetchConsultingInquiries, updateConsultingInquiry,
  fetchPpeInquiries, updatePpeInquiry,
  fetchJobSeekers, updateJobSeeker,
  fetchRecruiters, updateRecruiter,
  fetchJobSeekerFileUrl,
} from '../../../lib/adminSubmissionsApi.js'

// Small reusable name+email cell (lowercase: a render helper, not a component).
const nameCell = (name, sub) => (
  <div>
    <p className="font-display text-[13px] font-bold text-navy">{name}</p>
    {sub && <p className="mt-0.5 text-[11px] font-semibold text-navy/60">{sub}</p>}
  </div>
)

export const SUBMISSION_CONFIGS = {
  contact: {
    key: 'contact',
    icon: Mail,
    title: 'Contact Messages',
    subtitle: 'Messages submitted through the website contact form.',
    singular: 'Message',
    heading: (r) => r.name,
    fetchFn: fetchContactMessages,
    updateFn: updateContactMessage,
    searchPlaceholder: 'Search by name, email, or subject…',
    columns: [
      { header: 'From', render: (r) => nameCell(r.name, r.email) },
      { header: 'Subject', render: (r) => <span className="font-semibold text-navy">{r.subject}</span> },
      { header: 'Company', render: (r) => <span className="text-navy/70">{r.company || '—'}</span> },
    ],
    detail: [
      { label: 'Name', get: (r) => r.name },
      { label: 'Email', get: (r) => r.email },
      { label: 'Phone', get: (r) => r.phone },
      { label: 'Company', get: (r) => r.company },
      { label: 'Subject', get: (r) => r.subject },
      { label: 'Message', get: (r) => r.message },
    ],
  },

  consulting: {
    key: 'consulting',
    icon: Briefcase,
    title: 'Consultancy Inquiries',
    subtitle: 'Consultancy service inquiries from the website.',
    singular: 'Inquiry',
    heading: (r) => [r.firstName, r.middleName, r.lastName].filter(Boolean).join(' '),
    fetchFn: fetchConsultingInquiries,
    updateFn: updateConsultingInquiry,
    searchPlaceholder: 'Search by name or email…',
    columns: [
      { header: 'From', render: (r) => nameCell([r.firstName, r.middleName, r.lastName].filter(Boolean).join(' '), r.email) },
      { header: 'Service', render: (r) => <span className="font-semibold text-navy">{r.serviceId || '—'}</span> },
      { header: 'Location', render: (r) => <span className="text-navy/70">{r.location || '—'}</span> },
    ],
    detail: [
      { label: 'First name', get: (r) => r.firstName },
      { label: 'Middle name', get: (r) => r.middleName },
      { label: 'Last name', get: (r) => r.lastName },
      { label: 'Email', get: (r) => r.email },
      { label: 'Phone', get: (r) => r.phone },
      { label: 'Organisation', get: (r) => r.organization },
      { label: 'Role / title', get: (r) => r.roleTitle },
      { label: 'Location', get: (r) => r.location },
      { label: 'Service', get: (r) => r.serviceId },
      { label: 'Project description', get: (r) => r.projectDescription },
      { label: 'Preferred timeline', get: (r) => r.preferredTimeline },
    ],
  },

  ppe: {
    key: 'ppe',
    icon: HardHat,
    title: 'PPE Enquiries',
    subtitle: 'Product enquiries from the PPE catalogue.',
    singular: 'Enquiry',
    heading: (r) => r.fullName,
    fetchFn: fetchPpeInquiries,
    updateFn: updatePpeInquiry,
    searchPlaceholder: 'Search by name, email, or item…',
    columns: [
      { header: 'From', render: (r) => nameCell(r.fullName, r.email) },
      { header: 'Item', render: (r) => <span className="font-semibold text-navy">{r.itemName || '—'}</span> },
      { header: 'Quantity', render: (r) => <span className="text-navy/70">{r.quantity || '—'}</span> },
    ],
    detail: [
      { label: 'Full name', get: (r) => r.fullName },
      { label: 'Email', get: (r) => r.email },
      { label: 'Phone', get: (r) => r.phone },
      { label: 'Company', get: (r) => r.company },
      { label: 'Item', get: (r) => r.itemName },
      { label: 'Category', get: (r) => r.itemCategory },
      { label: 'Quantity', get: (r) => r.quantity },
      { label: 'Message', get: (r) => r.message },
    ],
  },

  'job-seekers': {
    key: 'job-seekers',
    icon: UserSearch,
    title: 'Job Seekers',
    subtitle: 'HSE job-seeker profiles with CV & credentials.',
    singular: 'Profile',
    heading: (r) => r.givenName,
    fetchFn: fetchJobSeekers,
    updateFn: updateJobSeeker,
    searchPlaceholder: 'Search by name, email, or citizenship…',
    columns: [
      { header: 'Name', render: (r) => nameCell(r.givenName, r.email) },
      { header: 'Citizenship', render: (r) => <span className="text-navy/70">{r.citizenship}</span> },
      { header: 'Authorized in', render: (r) => <span className="text-navy/70">{r.authorizedCountries}</span> },
    ],
    detail: [
      { label: 'Given name', get: (r) => r.givenName },
      { label: 'Citizenship', get: (r) => r.citizenship },
      { label: 'Authorized countries', get: (r) => r.authorizedCountries },
      { label: 'Email', get: (r) => r.email },
      { label: 'Telephone', get: (r) => r.telephone },
      { label: 'HSE experience', get: (r) => r.hseExperience },
      { label: 'Advertisement', get: (r) => r.advertiseText },
      { label: 'Feedback', get: (r) => r.feedbackText },
      { label: 'Feedback contact', get: (r) => [r.feedbackName, r.feedbackEmail, r.feedbackPhone].filter(Boolean).join(' · ') },
    ],
    files: [
      { label: 'Download CV', kind: 'cv', has: (r) => !!r.cvFilePath },
      { label: 'Download Credentials', kind: 'credentials', has: (r) => !!r.credentialsFilePath },
    ],
    fetchFileUrl: fetchJobSeekerFileUrl,
  },

  recruiters: {
    key: 'recruiters',
    icon: Building2,
    title: 'Recruiters',
    subtitle: 'Job-opening submissions from recruiting companies.',
    singular: 'Job opening',
    heading: (r) => r.companyName,
    fetchFn: fetchRecruiters,
    updateFn: updateRecruiter,
    searchPlaceholder: 'Search by company, contact, or email…',
    columns: [
      { header: 'Company', render: (r) => nameCell(r.companyName, r.contactPerson) },
      { header: 'Position', render: (r) => <span className="font-semibold text-navy">{r.jobPosition}</span> },
      { header: 'Location', render: (r) => <span className="text-navy/70">{r.jobLocation}</span> },
    ],
    detail: [
      { label: 'Company', get: (r) => r.companyName },
      { label: 'Contact person', get: (r) => r.contactPerson },
      { label: 'Email', get: (r) => r.email },
      { label: 'Telephone', get: (r) => r.telephone },
      { label: 'Job position', get: (r) => r.jobPosition },
      { label: 'Duration', get: (r) => r.duration },
      { label: 'Job location / country', get: (r) => r.jobLocation },
      { label: 'Province / city', get: (r) => r.provinceCity },
      { label: 'Job description', get: (r) => r.jobDescription },
      { label: 'Requirement', get: (r) => r.requirement },
    ],
  },
}
