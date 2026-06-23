import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, Inbox } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { fetchMySubmissions } from '../../lib/accountApi.js'
import { DashboardCard, DashboardPageHeader } from '../../components/dashboard/DashboardPageHeader.jsx'

const STATUS_STYLES = {
  new: 'bg-sky-100 text-sky-700',
  reviewed: 'bg-amber-100 text-amber-700',
  contacted: 'bg-violet-100 text-violet-700',
  archived: 'bg-slate-200 text-slate-600',
  pending: 'bg-amber-100 text-amber-700',
  payment_verified: 'bg-sky-100 text-sky-700',
  approved: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-700',
  cancelled: 'bg-slate-200 text-slate-600',
}

function StatusBadge({ status }) {
  const cls = STATUS_STYLES[status] || 'bg-slate-200 text-slate-600'
  return (
    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${cls}`}>
      {String(status || '').replace('_', ' ')}
    </span>
  )
}

const fmtDate = (s) => {
  if (!s) return ''
  const d = new Date(s)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

function Section({ title, items, render }) {
  if (!items?.length) return null
  return (
    <DashboardCard className="p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-[15px] font-bold text-navy">{title}</h2>
        <span className="rounded-full bg-navy/5 px-2.5 py-0.5 text-[11px] font-bold text-navy/55">{items.length}</span>
      </div>
      <ul className="mt-4 divide-y divide-line">
        {items.map((it) => (
          <li key={it.id} className="flex items-center justify-between gap-4 py-3">
            <div className="min-w-0">
              <p className="truncate text-[14px] font-semibold text-navy">{render(it)}</p>
              <p className="mt-0.5 text-[12px] text-navy/50">{fmtDate(it.createdAt)}</p>
            </div>
            <StatusBadge status={it.status} />
          </li>
        ))}
      </ul>
    </DashboardCard>
  )
}

export function AccountSubmissionsPage() {
  const { token } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    fetchMySubmissions(token)
      .then((s) => { if (!cancelled) setData(s) })
      .catch(() => { if (!cancelled) setError('Could not load your submissions.') })
    return () => { cancelled = true }
  }, [token])

  const total = data
    ? Object.values(data).reduce((n, arr) => n + (arr?.length || 0), 0)
    : 0

  return (
    <div className="space-y-8">
      <DashboardPageHeader description="Enrollments, enquiries, and messages linked to your account." />

      {!data && !error && (
        <div className="flex items-center justify-center py-20 text-navy/50">
          <Loader2 size={22} className="animate-spin" />
        </div>
      )}
      {error && <p className="rounded-xl border border-danger/30 bg-danger/8 px-4 py-3 text-[13px] text-[#9b1420]">{error}</p>}

      {data && total === 0 && (
        <DashboardCard className="flex flex-col items-center justify-center py-20 text-center">
          <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-navy/5 text-navy/40">
            <Inbox size={28} />
          </div>
          <p className="text-lg font-bold text-navy/70">No submissions yet</p>
          <p className="mt-1 max-w-sm text-[13px] text-navy/55">
            Enrollments and enquiries you make while signed in will appear here.
          </p>
          <Link to="/my-learning/enroll" className="mt-6 rounded-xl bg-accent px-6 py-2.5 text-[13px] font-bold text-navy transition hover:brightness-105">
            Enroll in training
          </Link>
        </DashboardCard>
      )}

      {data && total > 0 && (
        <div className="space-y-6">
          <Section title="Training Enrollments" items={data.enrollments} render={(it) => it.courseTitle || it.referenceCode || `Enrollment #${it.id}`} />
          <Section title="Consulting Enquiries" items={data.consulting} render={(it) => it.serviceId ? `Service: ${it.serviceId}${it.deliveryMode ? ` · ${it.deliveryMode}` : ''}` : `Enquiry #${it.id}`} />
          <Section title="PPE Enquiries" items={data.ppe} render={(it) => [it.itemName, it.quantity && `×${it.quantity}`].filter(Boolean).join(' ') || `Enquiry #${it.id}`} />
          <Section title="Contact Messages" items={data.contact} render={(it) => it.subject || `Message #${it.id}`} />
          <Section title="Job Seeker Applications" items={data.jobSeekers} render={(it) => it.givenName || `Application #${it.id}`} />
          <Section title="Recruiter Postings" items={data.recruiters} render={(it) => [it.companyName, it.jobPosition].filter(Boolean).join(' — ') || `Posting #${it.id}`} />
        </div>
      )}
    </div>
  )
}
