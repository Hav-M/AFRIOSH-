import { useEffect, useState } from 'react'
import { Pencil, Plus, Trash2, Calendar, MapPin, Filter, RefreshCw, Layers, Users, Sliders, CheckCircle2, ChevronDown } from 'lucide-react'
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
import { ErrorBanner } from './DashboardCoursesPage.jsx'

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

  // Session analytics calculations
  const totalBookedSessions = sessions.filter((s) => s.seatsReserved >= s.maxSeats).length
  const totalClassroomSessions = sessions.filter((s) => s.location && s.location.toLowerCase() !== 'online').length
  const totalOnlineSessions = sessions.length - totalClassroomSessions

  return (
    <div className="space-y-8 pb-16 font-sans antialiased">
      
      {/* 1. Stunning Hero Banner */}
      <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-r from-navy via-navy-light to-navy-deep p-8 text-white shadow-xl shadow-navy/15">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:32px_32px] opacity-60" />
        <div className="absolute -right-20 -top-20 size-72 rounded-full bg-accent/25 blur-3xl" />
        
        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-accent backdrop-blur-md">
              <Calendar size={12} />
              Scheduling Deck
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Session Scheduler
            </h1>
            <p className="max-w-2xl text-[13px] leading-relaxed text-sky/75">
              Coordinate learning schedules, monitor classroom capacities, check room bookings, and publish new teaching slots. Expand details to edit individual student seat counts.
            </p>
          </div>
          
          <div className="flex items-center gap-3 self-start md:self-center">
            <button 
              type="button" 
              onClick={reload}
              className="group flex size-11 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white backdrop-blur-md transition-all hover:bg-white/20 hover:border-white/30 active:scale-95"
              title="Refresh Slots"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : 'transition-transform hover:rotate-180 duration-500'} />
            </button>
            <div className="h-8 w-px bg-white/20" />
            <button 
              type="button" 
              onClick={openNew}
              className="inline-flex h-11 items-center gap-2.5 rounded-2xl bg-accent px-6 text-[12px] font-black uppercase tracking-widest text-white shadow-[0_8px_20px_-6px_rgba(250,115,4,0.4)] transition-all hover:bg-accent-dark hover:shadow-[0_12px_24px_-4px_rgba(250,115,4,0.5)] active:scale-95"
            >
              <Plus size={16} strokeWidth={3} /> New Cohort
            </button>
          </div>
        </div>
      </div>

      {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}

      {/* 2. Micro Stats Deck */}
      {!loading && sessions.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-[20px] border-2 border-line/45 bg-white p-4 shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-navy/40">Active Cohorts</p>
            <p className="font-display text-xl font-black text-navy mt-1">{total}</p>
          </div>
          <div className="rounded-[20px] border-2 border-line/45 bg-white p-4 shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-navy/40">Fully Booked</p>
            <p className="font-display text-xl font-black text-emerald-600 mt-1">{totalBookedSessions}</p>
          </div>
          <div className="rounded-[20px] border-2 border-line/45 bg-white p-4 shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-navy/40">Onsite / Physical</p>
            <p className="font-display text-xl font-black text-blue mt-1">{totalClassroomSessions}</p>
          </div>
          <div className="rounded-[20px] border-2 border-line/45 bg-white p-4 shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-navy/40">Online Slots</p>
            <p className="font-display text-xl font-black text-violet-600 mt-1">{totalOnlineSessions}</p>
          </div>
        </div>
      )}

      {/* 3. Filter Controls */}
      <div className="flex flex-col gap-4 rounded-[24px] border-2 border-line/45 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="relative w-full sm:w-96">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-navy/40">
            <Filter size={15} />
          </span>
          <select
            value={courseFilter}
            onChange={(e) => changeCourseFilter(e.target.value)}
            className="h-12 w-full appearance-none rounded-2xl border-2 border-line/40 bg-surface/50 pl-11 pr-10 text-sm font-semibold text-navy outline-none transition focus:border-accent/40 focus:bg-white"
          >
            <option value="">All Active Programs</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-navy/40">
            <ChevronDown size={14} />
          </span>
        </div>
        
        {!loading && (
          <div className="shrink-0 rounded-xl bg-navy/5 px-4 py-2 sm:ml-auto">
            <p className="text-[12px] font-black uppercase tracking-wider tabular-nums text-navy/60">
              {total} Live Session{total === 1 ? '' : 's'}
            </p>
          </div>
        )}
      </div>

      {/* 4. Elegant Sessions Grid */}
      <div className="relative overflow-hidden rounded-[28px] border-2 border-line/45 bg-white shadow-xl shadow-navy/[0.02]">
        
        {loading ? (
          <Loading label="Re-indexing live slots…" />
        ) : sessions.length === 0 ? (
          <EmptyState icon={Calendar} title="No sessions scheduled for this program" />
        ) : (
          <>
          <p className="border-b border-line bg-surface/80 px-5 py-2.5 text-[11px] text-navy/45 lg:hidden">
            Swipe sideways to see all columns →
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-line bg-surface/80 text-[11px] font-bold uppercase tracking-wider text-navy/55">
                  <th className="px-6 py-4">Program Details</th>
                  <th className="px-6 py-4">Timing</th>
                  <th className="px-6 py-4">Venue / Location</th>
                  <th className="px-6 py-4">Occupancy</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4" aria-label="Actions" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line/30">
                {sessions.map((s) => {
                  const percent = Math.round((s.seatsReserved / s.maxSeats) * 100) || 0
                  const isFull = s.seatsReserved >= s.maxSeats
                  const isNearLimit = percent >= 85 && !isFull
                  const progressColor = isFull ? 'bg-rose-500' : isNearLimit ? 'bg-amber-500' : 'bg-accent'

                  return (
                    <tr key={s.id} className="group transition-all hover:bg-surface/50">
                      <td className="px-6 py-5 font-display text-[13px] font-black text-navy max-w-sm">
                        {s.courseTitle}
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          <Calendar size={14} className="text-accent" />
                          <span className="font-semibold text-navy/85">{new Date(s.startsAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        </div>
                        <p className="mt-1 text-[11px] font-bold text-navy/45 pl-6 uppercase tracking-wider">
                          {new Date(s.startsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          <MapPin size={14} className="text-navy/50" />
                          <span className="text-[12px] font-bold text-navy/85">{s.location || 'Distributed / Remote'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="w-36 space-y-1.5">
                          <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-navy/70">
                            <span>{s.seatsReserved} / {s.maxSeats} slots</span>
                            <span className={isFull ? 'text-rose-600' : isNearLimit ? 'text-amber-600' : 'text-accent'}>{percent}%</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-line">
                            <div 
                              className={`h-full ${progressColor} transition-all duration-1000`} 
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5"><StatusBadge status={s.status} /></td>
                      <td className="px-6 py-5">
                        <div className="flex justify-end gap-2">
                          <button 
                            type="button" 
                            onClick={() => setModal({ courseId: s.courseId, courseTitle: s.courseTitle, session: s })}
                            className="flex size-9 items-center justify-center rounded-xl bg-navy/5 text-navy/70 transition-all hover:bg-navy hover:text-white"
                            title="Edit cohort settings"
                          >
                            <Pencil size={14} />
                          </button>
                          <button 
                            type="button" 
                            onClick={() => handleDelete(s)}
                            className="flex size-9 items-center justify-center rounded-xl bg-rose-50 text-rose-300 transition-all hover:bg-rose-500 hover:text-white"
                            title="Cancel slot"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <div className="border-t-2 border-line/45 bg-surface/30">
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
