import { useEffect, useState } from 'react'
import { Pencil, Plus, Trash2, Calendar, MapPin, Filter } from 'lucide-react'
import { useAuth } from '../../../context/AuthContext.jsx'
import {
  createAdminSession,
  deleteAdminSession,
  fetchAdminCourses,
  fetchAdminSessions,
  updateAdminSession,
} from '../../../lib/trainingApi.js'
import { SessionFormModal } from '../../../components/admin/training/SessionFormModal.jsx'
import { StatusBadge } from '../../../components/admin/training/StatusBadge.jsx'
import { Pagination } from '../../../components/admin/training/Pagination.jsx'
import { Loading, EmptyState } from '../../../components/admin/training/States.jsx'
import { PageHeader, ErrorBanner } from './DashboardCoursesPage.jsx'

const PAGE_SIZE = 25

export function DashboardSessionsPage() {
  const { token } = useAuth()
  const [sessions, setSessions] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [courses, setCourses] = useState([])
  const [courseFilter, setCourseFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modal, setModal] = useState(null)
  const [saving, setSaving] = useState(false)

  const [reloadKey, setReloadKey] = useState(0)

  // Cancellable fetch — stale responses from rapid filter/page changes are ignored.
  useEffect(() => {
    if (!token) return
    let cancelled = false
    Promise.all([
      fetchAdminSessions(token, {
        page,
        pageSize: PAGE_SIZE,
        ...(courseFilter ? { courseId: courseFilter } : {}),
      }),
      fetchAdminCourses(token),
    ])
      .then(([data, courseRows]) => {
        if (cancelled) return
        setSessions(data.sessions || [])
        setTotal(data.total || 0)
        setCourses(courseRows)
        setError('')
      })
      .catch((err) => { if (!cancelled) setError(err.message || 'Failed to load sessions') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [token, courseFilter, page, reloadKey])

  const reload = () => { setLoading(true); setReloadKey((k) => k + 1) }

  const changeCourseFilter = (value) => { setCourseFilter(value); setPage(1) }

  const handleSave = async (body) => {
    setSaving(true)
    try {
      if (modal?.session?.id) {
        await updateAdminSession(token, modal.session.id, body)
      } else {
        await createAdminSession(token, modal.courseId, body)
      }
      setModal(null)
      reload()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (session) => {
    if (!confirm('Remove or cancel this session?')) return
    try {
      await deleteAdminSession(token, session.id)
      reload()
    } catch (err) {
      setError(err.message)
    }
  }

  const openNew = () => {
    const courseId = courseFilter || courses[0]?.id
    if (!courseId) {
      setError('Create a course first')
      return
    }
    const course = courses.find((c) => String(c.id) === String(courseId))
    setModal({ courseId, courseTitle: course?.title })
  }

  return (
    <div className="space-y-10 pb-20">
      <PageHeader
        title="Session Scheduler"
        subtitle="Manage live training dates, venue logistics, and real-time attendance capacity."
        onRefresh={reload}
        action={
          <button 
            type="button" 
            onClick={openNew}
            className="group flex items-center gap-3 rounded-2xl bg-accent px-6 py-4 text-[11px] font-black uppercase tracking-widest text-white shadow-xl shadow-accent/30 transition-all hover:bg-accent-dark hover:shadow-accent/40"
          >
            <Plus size={18} strokeWidth={3} /> Post New Session
          </button>
        }
      />

      {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}

      {/* Modern Filter Bar */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
        <div className="relative w-full lg:w-96">
          <label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-navy/60">Target Program</label>
          <div className="relative">
            <Filter size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy/60" />
            <select
              value={courseFilter}
              onChange={(e) => changeCourseFilter(e.target.value)}
              className="h-14 w-full appearance-none rounded-2xl border-2 border-line bg-white pl-11 pr-4 text-sm font-bold text-navy outline-none transition-all focus:border-accent/40"
            >
              <option value="">All active programs</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="flex flex-1 items-center gap-4 lg:mt-6">
          <div className="flex items-center gap-2 rounded-2xl bg-navy/5 px-4 py-2">
            <div className="size-2 rounded-full bg-accent animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-wider text-navy/60">{total} Live Sessions</span>
          </div>
        </div>
      </div>

      {/* Sessions Grid / Table */}
      <div className="relative overflow-hidden rounded-[32px] border-2 border-line/50 bg-white shadow-xl shadow-navy/5">
        <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-accent to-navy/10" />
        
        {loading ? (
          <Loading label="Loading sessions…" />
        ) : sessions.length === 0 ? (
          <EmptyState icon={Calendar} title="No sessions scheduled for this program" />
        ) : (
          <>
          <p className="px-6 pt-3 text-[10px] font-bold uppercase tracking-wider text-navy/55 lg:hidden">
            Swipe sideways to see all columns →
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-line/50 bg-surface text-[10px] font-black uppercase tracking-[0.2em] text-navy/65">
                <tr>
                  <th className="px-6 py-5">Program Details</th>
                  <th className="px-6 py-5">Timing</th>
                  <th className="px-6 py-5">Venue</th>
                  <th className="px-6 py-5">Occupancy</th>
                  <th className="px-6 py-5">Status</th>
                  <th className="px-6 py-5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line/30">
                {sessions.map((s) => (
                  <tr key={s.id} className="group transition-colors hover:bg-surface/50">
                    <td className="px-6 py-6 font-display text-[13px] font-bold text-navy">
                      {s.courseTitle}
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-accent" />
                        <span className="font-semibold">{new Date(s.startsAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      </div>
                      <p className="mt-1 text-[11px] font-semibold text-navy/70 pl-6">
                        {new Date(s.startsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-navy/60" />
                        <span className="text-[12px] font-bold text-navy">{s.location || 'Distributed / Remote'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="w-32">
                        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-navy/70 mb-1.5">
                          <span>{s.seatsReserved} / {s.maxSeats}</span>
                          <span>{Math.round((s.seatsReserved / s.maxSeats) * 100)}%</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-line">
                          <div 
                            className="h-full bg-accent transition-all duration-1000" 
                            style={{ width: `${(s.seatsReserved / s.maxSeats) * 100}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-6"><StatusBadge status={s.status} /></td>
                    <td className="px-6 py-6 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          type="button" 
                          onClick={() => setModal({ courseId: s.courseId, courseTitle: s.courseTitle, session: s })}
                          className="flex size-10 items-center justify-center rounded-xl bg-navy/5 text-navy/70 transition-all hover:bg-navy hover:text-white"
                        >
                          <Pencil size={16} />
                        </button>
                        <button 
                          type="button" 
                          onClick={() => handleDelete(s)}
                          className="flex size-10 items-center justify-center rounded-xl bg-rose-50 text-rose-300 transition-all hover:bg-rose-500 hover:text-white"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="border-t-2 border-line/50">
              <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
            </div>
          </div>
          </>
        )}
      </div>

      <SessionFormModal
        open={Boolean(modal)}
        session={modal?.session}
        courseTitle={modal?.courseTitle}
        onClose={() => setModal(null)}
        onSave={handleSave}
        saving={saving}
      />
    </div>
  )
}
  
