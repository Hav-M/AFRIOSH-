export const contactFields = [
  { name: 'firstName', label: 'First Name', placeholder: 'e.g. Abebe', required: true },
  { name: 'middleName', label: 'Middle Name', placeholder: 'e.g. Kebede', required: true },
  { name: 'lastName', label: 'Last Name', placeholder: 'e.g. Lemma', required: true },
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
