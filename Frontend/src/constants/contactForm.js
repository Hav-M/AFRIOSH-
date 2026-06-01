export const contactFields = [
  { name: 'fullName', label: 'Full Name', placeholder: 'Enter your full name', required: true },
  { name: 'email', label: 'Email Address', placeholder: 'you@company.com', type: 'email', required: true },
  { name: 'phone', label: 'Phone Number', placeholder: '9XX XXX XXX', phone: true },
  { name: 'company', label: 'Company / Organization', placeholder: 'Optional' },
  { name: 'subject', label: 'Subject', placeholder: 'How can we help?', required: true },
  {
    name: 'message',
    label: 'Message',
    placeholder: 'Tell us about your training or consulting needs...',
    multiline: true,
    rows: 5,
    required: true,
  },
]
