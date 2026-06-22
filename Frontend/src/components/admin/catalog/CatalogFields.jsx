// Shared form fields + (de)serialisers for editing catalog records, including
// the JSON array fields. Styled to match the admin (light-surface) theme.

const inputCls =
  'h-11 w-full rounded-xl border-2 border-line bg-surface px-4 text-[13px] font-semibold text-navy outline-none transition focus:border-accent/40 focus:bg-white'
const areaCls =
  'w-full rounded-xl border-2 border-line bg-surface p-3 text-[13px] font-medium text-navy outline-none transition placeholder:text-navy/40 focus:border-accent/40 focus:bg-white'
const labelCls = 'flex items-center gap-1.5 px-0.5 text-[10px] font-[900] uppercase tracking-[0.18em] text-navy/55'

export function Field({ label, hint, children }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      <div className="mt-1.5">{children}</div>
      {hint && <p className="mt-1 text-[10px] text-navy/45">{hint}</p>}
    </div>
  )
}

export function TextField({ label, value, onChange, ...props }) {
  return (
    <Field label={label}>
      <input className={inputCls} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...props} />
    </Field>
  )
}

export function TextAreaField({ label, value, onChange, rows = 3, hint, placeholder }) {
  return (
    <Field label={label} hint={hint}>
      <textarea
        className={areaCls}
        rows={rows}
        value={value ?? ''}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </Field>
  )
}

export function SelectField({ label, value, onChange, options, disabled }) {
  return (
    <Field label={label}>
      <select
        className={`${inputCls} ${disabled ? 'opacity-60' : ''}`}
        value={value ?? ''}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </Field>
  )
}

export function CheckboxField({ label, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center gap-3">
      <div className={`relative flex h-6 w-11 items-center rounded-full transition-colors ${checked ? 'bg-accent' : 'bg-slate-200'}`}>
        <input type="checkbox" className="sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <div className={`h-4 w-4 rounded-full bg-white transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
      </div>
      <span className="text-[12px] font-bold text-navy">{label}</span>
    </label>
  )
}
