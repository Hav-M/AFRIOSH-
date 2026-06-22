// ── Networking form validation ───────────────────────────────────────────────
// Reusable, field-config-driven validators shared by the Job Seeker and
// Recruiter forms. Field definitions live in ./networkingForms.js and already
// carry the flags we need (required, type, phone).

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// 6–15 digits after stripping spaces, dashes, parentheses and a leading +.
export const PHONE_RE = /^\+?[0-9]{6,15}$/

const normalizePhone = (v) => v.replace(/[\s()-]/g, '')

// Validate a single field against its config. Returns an error string, or ''.
export function validateField(field, value) {
  const v = (value ?? '').trim()

  if (field.required && !v) return `${field.label} is required.`
  if (!v) return '' // optional and empty → valid

  if (field.type === 'email' && !EMAIL_RE.test(v)) {
    return 'Enter a valid email address.'
  }
  if (field.phone && !PHONE_RE.test(normalizePhone(v))) {
    return 'Enter a valid phone number (6–15 digits).'
  }
  return ''
}

// Validate a list of fields against a formData map. Returns { [name]: message }
// containing only the fields that failed.
export function validateFields(fields, formData) {
  const errors = {}
  for (const field of fields) {
    const message = validateField(field, formData[field.name])
    if (message) errors[field.name] = message
  }
  return errors
}

// Validate an optional, free-standing contact field (used by the anonymous
// feedback block, where nothing is required but anything filled must be valid).
export function validateOptionalContact({ email, phone }) {
  const errors = {}
  const e = (email ?? '').trim()
  const p = (phone ?? '').trim()
  if (e && !EMAIL_RE.test(e)) errors.email = 'Enter a valid email address.'
  if (p && !PHONE_RE.test(normalizePhone(p))) {
    errors.phone = 'Enter a valid phone number (6–15 digits).'
  }
  return errors
}
