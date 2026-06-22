// Shared submission-status constants (no components — safe for fast refresh).
export const SUBMISSION_STATUS_STYLES = {
  new: { label: 'New', cls: 'bg-accent/10 text-accent' },
  reviewed: { label: 'Reviewed', cls: 'bg-blue-50 text-blue-600' },
  contacted: { label: 'Contacted', cls: 'bg-emerald-50 text-emerald-600' },
  archived: { label: 'Archived', cls: 'bg-navy/5 text-navy/50' },
}

export const SUBMISSION_STATUS_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'reviewed', label: 'Reviewed' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'archived', label: 'Archived' },
]
