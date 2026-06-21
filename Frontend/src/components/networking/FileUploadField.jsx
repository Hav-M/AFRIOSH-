import { useState, useRef, useCallback } from 'react'
import { Upload, X, FileText, CheckCircle2, AlertCircle } from 'lucide-react'

const VALID_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]
const VALID_EXT = /\.(pdf|doc|docx)$/i
const MAX_MB = 5

function formatSize(bytes) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// Parent should pass a changing `key` to remount (and thus reset) this field
// when the surrounding form is cleared.
export function FileUploadField({ label, name, required = false, file, onFileChange, externalError = '' }) {
  const [dragOver, setDragOver] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  // Internal validation error takes precedence over a submit-level "required" error.
  const shownError = error || externalError

  const validate = useCallback((f) => {
    if (!VALID_TYPES.includes(f.type) && !VALID_EXT.test(f.name)) {
      setError('Only PDF, DOC, and DOCX files are accepted.')
      return false
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      setError(`File must be under ${MAX_MB}MB.`)
      return false
    }
    setError('')
    return true
  }, [])

  const pick = useCallback((f) => {
    if (f && validate(f)) onFileChange(f)
  }, [validate, onFileChange])

  const onDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    pick(e.dataTransfer.files[0])
  }

  const onRemove = () => {
    onFileChange(null)
    setError('')
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[11px] font-bold uppercase tracking-[0.12em] text-white/50">
        {label}
        {required && <span className="ml-0.5 text-[#fa7304]">*</span>}
      </label>

      {/* Hidden file input */}
      <input
        ref={inputRef}
        type="file"
        name={name}
        accept=".pdf,.doc,.docx"
        onChange={(e) => pick(e.target.files[0])}
        className="sr-only"
        tabIndex={-1}
      />

      {file ? (
        /* ── Selected state ── */
        <div
          className="flex items-center gap-3 rounded-xl border border-emerald-500/30 p-4 transition-all"
          style={{ background: 'rgba(16,185,129,0.07)' }}
        >
          <div
            className="grid size-10 shrink-0 place-items-center rounded-lg"
            style={{ background: 'rgba(16,185,129,0.15)' }}
          >
            <FileText size={18} className="text-emerald-400" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-white">{file.name}</p>
            <p className="mt-0.5 text-[11px] text-white/35">{formatSize(file.size)}</p>
          </div>
          <CheckCircle2 size={16} className="shrink-0 text-emerald-400" />
          <button
            type="button"
            onClick={onRemove}
            aria-label="Remove file"
            className="grid size-7 shrink-0 place-items-center rounded-lg text-white/30 transition hover:bg-white/10 hover:text-white/70"
          >
            <X size={13} />
          </button>
        </div>
      ) : (
        /* ── Drop zone ── */
        <div
          onDrop={onDrop}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed p-6 text-center transition-all ${
            dragOver
              ? 'border-[#fa7304]/60'
              : shownError
                ? 'border-red-400/50 hover:border-red-400/70'
                : 'border-white/15 hover:border-white/30'
          }`}
          style={{
            background: dragOver
              ? 'rgba(250,115,4,0.07)'
              : 'rgba(255,255,255,0.04)',
          }}
        >
          <div
            className="grid size-12 place-items-center rounded-xl transition-colors"
            style={{
              background: dragOver
                ? 'rgba(250,115,4,0.18)'
                : 'rgba(255,255,255,0.08)',
            }}
          >
            <Upload size={22} className={dragOver ? 'text-[#fa7304]' : 'text-white/40'} />
          </div>

          <div>
            <p className="text-[13px] font-medium text-white/65">
              Drag &amp; drop your file here
            </p>
            <p className="mt-0.5 text-[12px] text-white/30">or</p>
          </div>

          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); inputRef.current?.click() }}
            className="rounded-lg bg-[#1d4ed8] px-5 py-2 text-[12px] font-bold text-white transition hover:bg-[#1e40af]"
          >
            Choose File
          </button>

          <p className="text-[11px] text-white/25">PDF, DOC, DOCX (Max. {MAX_MB}MB)</p>
        </div>
      )}

      {shownError && (
        <div className="flex items-center gap-1.5">
          <AlertCircle size={12} className="shrink-0 text-red-400" />
          <p className="text-[11px] font-medium text-red-400">{shownError}</p>
        </div>
      )}
    </div>
  )
}
