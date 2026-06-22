import { Check } from 'lucide-react'
import { cx } from './enquiryShared.js'

// Step indicator shared by the enquiry/enrollment drawers.
export function StepBar({ current, steps }) {
  return (
    <div className="flex items-center gap-0">
      {steps.map((s, i) => {
        const done = current > s.id
        const active = current === s.id
        return (
          <div key={s.id} className="flex items-center">
            <div className="flex flex-col items-center gap-[5px]">
              <div className={cx(
                'flex size-[26px] items-center justify-center rounded-full text-[11px] font-bold transition-all duration-300',
                active && 'bg-accent text-white shadow-[0_0_0_3px_rgba(250,115,4,0.22)]',
                done && 'bg-white/90 text-navy',
                !active && !done && 'bg-white/10 text-white/60',
              )}>
                {done ? <Check size={10} strokeWidth={3} /> : i + 1}
              </div>
              <span className={cx(
                'text-[10px] font-semibold tracking-wide',
                active && 'text-accent',
                done && 'text-white/65',
                !active && !done && 'text-white/28',
              )}>
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={cx(
                'mx-2 mb-4 h-px w-5 shrink-0 transition-all duration-500',
                done ? 'bg-white/45' : 'bg-white/13',
              )} />
            )}
          </div>
        )
      })}
    </div>
  )
}
