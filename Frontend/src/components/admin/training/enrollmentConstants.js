export const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'payment_verified', label: 'Payment verified' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'cancelled', label: 'Cancelled' },
]

export const STATUS_LABELS = {
  pending: 'Pending',
  payment_verified: 'Payment verified',
  approved: 'Approved',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
}

export const PAYMENT_METHOD_OPTIONS = [
  { value: '', label: 'All methods' },
  { value: 'bank', label: 'Bank transfer' },
  { value: 'mobile', label: 'Mobile wallet' },
  { value: 'chapa', label: 'Chapa' },
]

export const PAYMENT_METHOD_LABELS = {
  bank: 'Bank transfer',
  mobile: 'Mobile wallet',
  chapa: 'Chapa',
}

export const SESSION_STATUS_OPTIONS = [
  { value: 'open', label: 'Open' },
  { value: 'full', label: 'Full' },
  { value: 'cancelled', label: 'Cancelled' },
]
