import { ArrowRight } from 'lucide-react'

export function FormActions({ onClear, submitLabel = 'Submit Job', variant = 'dark' }) {
  const clearTextClass = variant === 'light' ? 'text-[#060e67]' : 'text-[#e2eaf4]'
  const dividerClass =
    variant === 'light'
      ? 'border-t border-[rgba(6,14,103,0.15)]'
      : 'border-t border-[rgba(72,81,185,0.35)]'

  return (
    <div className={`flex flex-wrap items-center justify-end gap-4 pt-8 ${dividerClass}`}>
      <button
        type="button"
        onClick={onClear}
        className={`inline-flex h-[60px] min-w-[173px] items-center justify-center rounded-[8px] border border-[#fa7304] px-8 text-lg font-semibold transition hover:bg-[#fa7304]/10 ${clearTextClass}`}
      >
        Clear All
      </button>
      <button
        type="submit"
        className="inline-flex h-[60px] min-w-[193px] items-center justify-center gap-2 rounded-[8px] bg-[#fa7304] px-8 text-lg font-semibold text-[#060e67] transition hover:bg-[#e86600]"
      >
        {submitLabel}
        <ArrowRight size={22} className="text-[#060e67]" />
      </button>
    </div>
  )
}
