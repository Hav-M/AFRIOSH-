import { ArrowRight } from 'lucide-react'

export function FormActions({
  onClear,
  submitLabel = 'Submit',
  // legacy variant prop — ignored, always dark now
  variant: _variant,
}) {
  return (
    <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-white/10 pt-6">
      <button
        type="button"
        onClick={onClear}
        className="h-11 rounded-xl border border-white/20 px-6 text-[13px] font-semibold text-white/65 transition hover:border-white/40 hover:text-white"
        style={{ background: 'rgba(255,255,255,0.05)' }}
      >
        Clear
      </button>
      <button
        type="submit"
        className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#fa7304] px-8 text-[13px] font-bold text-white shadow-[0_4px_20px_rgba(250,115,4,0.35)] transition hover:bg-[#e86600]"
      >
        {submitLabel}
        <ArrowRight size={14} />
      </button>
    </div>
  )
}
