import { SUBMISSION_STATUS_STYLES } from './submissionStatus.js'

export function SubmissionStatusBadge({ status }) {
  const s = SUBMISSION_STATUS_STYLES[status] ?? SUBMISSION_STATUS_STYLES.new
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${s.cls}`}>
      {s.label}
    </span>
  )
}
