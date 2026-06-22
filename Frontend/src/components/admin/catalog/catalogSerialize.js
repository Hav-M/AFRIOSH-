// (De)serialisers between form text and the catalog JSON array fields.

// string[] <-> newline text
export const linesToText = (a) => (Array.isArray(a) ? a.join('\n') : '')
export const textToLines = (t) => (t || '').split('\n').map((l) => l.trim()).filter(Boolean)

// {label,value}[] <-> "Label: Value" per line
export const specsToText = (a) =>
  Array.isArray(a) ? a.map((s) => `${s.label}: ${s.value}`).join('\n') : ''

export const textToSpecs = (t) =>
  (t || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const i = l.indexOf(':')
      return i === -1
        ? { label: l, value: '' }
        : { label: l.slice(0, i).trim(), value: l.slice(i + 1).trim() }
    })
