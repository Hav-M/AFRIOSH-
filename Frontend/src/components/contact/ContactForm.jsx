import { useState } from 'react'
import { FormField } from '../networking/FormField.jsx'
import { FormActions } from '../networking/FormActions.jsx'
import { contactFields } from '../../constants/contactForm.js'

export function ContactForm() {
  const initialState = Object.fromEntries(contactFields.map((f) => [f.name, '']))
  const [formData, setFormData] = useState(initialState)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleClear = () => setFormData(initialState)

  const handleSubmit = (e) => {
    e.preventDefault()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="relative overflow-hidden rounded-[20px] border-2 border-[rgba(8,18,132,0.46)] bg-[rgba(226,234,244,0.66)] p-6 backdrop-blur-md sm:p-8 lg:p-10"
    >
      <h3 className="font-['Unbounded'] text-lg font-semibold text-[#060e67]">
        Send us a message
      </h3>
      <p className="mt-2 text-sm text-[#060e67]/80">
        Fill in the form below and we will get back to you shortly.
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        {contactFields.map((field) => (
          <div
            key={field.name}
            className={field.multiline ? 'sm:col-span-2' : ''}
          >
            <FormField
              {...field}
              variant="light"
              value={formData[field.name]}
              onChange={handleChange}
            />
          </div>
        ))}
      </div>

      <div className="mt-8">
        <FormActions
          variant="light"
          onClear={handleClear}
          submitLabel="Send Message"
        />
      </div>
    </form>
  )
}
