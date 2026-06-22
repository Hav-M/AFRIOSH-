import { useEffect, useState } from 'react'
import { Calendar, Pencil, Plus, Trash2, RefreshCw, X } from 'lucide-react'
import { useAuth } from '../../../context/AuthContext.jsx'
import {
  createAdminCourse,
  createAdminSession,
  deleteAdminCourse,
  deleteAdminSession,
  fetchAdminCourse,
  fetchAdminCourses,
  updateAdminCourse,
  updateAdminSession,
} from '../../../lib/trainingApi.js'
import { CourseFormModal } from '../../../components/admin/training/CourseFormModal.jsx'
import { SessionFormModal } from '../../../components/admin/training/SessionFormModal.jsx'
import { StatusBadge } from '../../../components/admin/training/StatusBadge.jsx'
import { Loading, EmptyState } from '../../../components/admin/training/States.jsx'

export function DashboardCoursesPage() {
  const { token } = useAuth()
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [courseModal, setCourseModal] = useState(null)
  const [sessionModal, setSessionModal] = useState(null)
  const [expandedId, setExpandedId] = useState(null)
  const [expandedCourse, setExpandedCourse] = useState(null)
  const [saving, setSaving] = useState(false)

  const [reloadKey, setReloadKey] = useState(0)

  // Cancellable fetch — ignores a stale response if the component unmounts or reloads.
  useEffect(() => {
    if (!token) return
    let cancelled = false
    fetchAdminCourses(token)
      .then((rows) => { if (!cancelled) { setCourses(rows); setError('') } })
      .catch((err) => { if (!cancelled) setError(err.message || 'Failed to load courses') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [token, reloadKey])

  const reload = () => { setLoading(true); setReloadKey((k) => k + 1) }

  const loadCourseDetail = async (id) => {
    if (!token) return
    try {
      const course = await fetchAdminCourse(token, id)
      setExpandedCourse(course)
      setExpandedId(id)
    } catch (err) {
      setError(err.message)
    }
  }

  const toggleExpand = (id) => {
    if (expandedId === id) {
      setExpandedId(null)
      setExpandedCourse(null)
    } else {
      loadCourseDetail(id)
    }
  }

  const handleSaveCourse = async (body) => {
    setSaving(true)
    try {
      if (courseModal?.id) {
        await updateAdminCourse(token, courseModal.id, body)
      } else {
        await createAdminCourse(token, body)
      }
      setCourseModal(null)
      reload()
      if (expandedId) await loadCourseDetail(expandedId)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteCourse = async (course) => {
    if (!confirm(`Delete or deactivate "${course.title}"?`)) return
    try {
      await deleteAdminCourse(token, course.id)
      if (expandedId === course.id) {
        setExpandedId(null)
        setExpandedCourse(null)
      }
      reload()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleSaveSession = async (body) => {
    setSaving(true)
    try {
      if (sessionModal?.session?.id) {
        await updateAdminSession(token, sessionModal.session.id, body)
      } else {
        await createAdminSession(token, sessionModal.courseId, body)
      }
      setSessionModal(null)
      reload()
      if (expandedId) await loadCourseDetail(expandedId)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteSession = async (session) => {
    if (!confirm('Remove or cancel this session?')) return
    try {
      await deleteAdminSession(token, session.id)
      if (expandedId) await loadCourseDetail(expandedId)
      reload()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Training Courses"
        subtitle="Architect and manage your educational catalog. Expand courses to schedule specific teaching sessions."
        onRefresh={reload}
        action={
          <button type="button" onClick={() => setCourseModal({})}
            className="inline-flex items-center gap-2.5 rounded-2xl bg-accent px-6 py-3 text-[13px] font-black uppercase tracking-widest text-white shadow-[0_8px_20px_-6px_rgba(250,115,4,0.4)] transition-all hover:bg-accent-dark hover:shadow-[0_12px_24px_-4px_rgba(250,115,4,0.5)] active:scale-95">
            <Plus size={18} strokeWidth={3} /> Add course
          </button>
        }
      />

      {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}

      <div className="overflow-hidden rounded-[32px] border-2 border-line/50 bg-white shadow-xl shadow-navy/5">
        {loading ? (
          <Loading label="Loading courses…" />
        ) : courses.length === 0 ? (
          <EmptyState icon={Plus} title="Catalogue is empty" hint="Start by creating your first training program." />
        ) : (
          <ul className="divide-y divide-line/40">
            {courses.map((course) => (
              <li key={course.id} className="group transition-colors hover:bg-surface/40">
                <div className="flex flex-wrap items-center gap-6 p-6 sm:flex-nowrap">
                  {/* index/id pill */}
                  <div className="flex size-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-navy/5 font-display text-[14px] font-bold text-navy/60 transition-colors group-hover:bg-navy group-hover:text-white">
                    <span className="text-[10px] opacity-50">#</span>
                    {course.id}
                  </div>

                  <button type="button" onClick={() => toggleExpand(course.id)}
                    className="min-w-0 flex-1 text-left">
                    <div className="flex items-center gap-3">
                      <p className="font-display text-[15px] font-bold text-navy">{course.title}</p>
                      {!course.isActive && (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-slate-500">Draft</span>
                      )}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1">
                      <p className="text-[12px] font-semibold text-navy/70">
                        {course.category || 'Standard'} Training
                      </p>
                      <span className="size-1 rounded-full bg-line" />
                      <p className="text-[12px] font-semibold text-navy/70">{course.durationLabel || 'Self-paced'}</p>
                      <span className="size-1 rounded-full bg-line" />
                      <p className="font-display text-[11px] font-bold text-accent">
                        {course.priceAmount != null ? `${course.priceCurrency} ${course.priceAmount.toLocaleString()}` : 'Free'}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-4">
                    <div className="hidden text-right sm:block">
                      <p className="text-[14px] font-bold text-navy">{course.sessionCount} Sessions</p>
                      <p className="text-[11px] font-semibold text-navy/60">{course.enrollmentCount} Enrollments</p>
                    </div>
                    <div className="flex gap-2">
                       <button 
                        type="button" 
                        onClick={() => setCourseModal(course)} 
                        className="flex size-10 items-center justify-center rounded-xl bg-navy/5 text-navy/70 transition-all hover:bg-navy hover:text-white"
                        title="Edit course"
                      >
                        <Pencil size={16} />
                      </button>
                      <button 
                        type="button" 
                        onClick={() => handleDeleteCourse(course)} 
                        className="flex size-10 items-center justify-center rounded-xl bg-rose-50 text-rose-400 transition-all hover:bg-rose-500 hover:text-white"
                        title="Archive/Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>

                {expandedId === course.id && expandedCourse && (
                  <div className="relative border-t border-line/40 bg-surface/60 px-8 py-8">
                    {/* decorative connector line */}
                    <div className="absolute left-12 top-0 h-8 w-px bg-gradient-to-b from-navy/10 to-transparent" />
                    
                    <div className="mb-6 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex size-9 items-center justify-center rounded-xl bg-white text-navy shadow-sm">
                          <Calendar size={18} />
                        </div>
                        <h4 className="font-display text-[14px] font-black uppercase tracking-wider text-navy">Scheduled Sessions</h4>
                      </div>
                      <button 
                        type="button"
                        onClick={() => setSessionModal({ courseId: course.id, courseTitle: course.title })}
                        className="group inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-[11px] font-black uppercase tracking-widest text-accent shadow-sm border border-accent/10 transition-all hover:bg-accent hover:text-white">
                        <Plus size={14} strokeWidth={3} className="transition-transform group-hover:rotate-90" />
                        Add new session
                      </button>
                    </div>

                    {expandedCourse.sessions?.length === 0 ? (
                      <div className="rounded-2xl border-2 border-dashed border-line p-8 text-center bg-white/50">
                        <p className="text-[12px] font-bold text-navy/60 uppercase tracking-[0.2em]">No dates scheduled</p>
                      </div>
                    ) : (
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {expandedCourse.sessions.map((s) => (
                           <div key={s.id} className="group/s relative flex flex-col justify-between overflow-hidden rounded-[24px] bg-white p-5 shadow-sm border border-line/50 transition-all hover:shadow-xl hover:shadow-navy/5 hover:-translate-y-1">
                            <div>
                              <div className="mb-4 flex items-center justify-between">
                                <StatusBadge status={s.status} />
                                <div className="flex gap-1 opacity-0 transition-opacity group-hover/s:opacity-100">
                                  <button onClick={() => setSessionModal({ courseId: course.id, courseTitle: course.title, session: s })}
                                    className="p-1.5 hover:bg-surface-alt text-navy/70 hover:text-navy rounded-lg transition-colors"><Pencil size={14} /></button>
                                  <button onClick={() => handleDeleteSession(s)}
                                    className="p-1.5 hover:bg-rose-50 text-rose-300 hover:text-rose-500 rounded-lg transition-colors"><Trash2 size={14} /></button>
                                </div>
                              </div>
                              <p className="font-display text-[13px] font-bold text-navy">
                                {new Date(s.startsAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                              </p>
                              <p className="mt-1 text-[11px] font-bold text-navy/70 uppercase tracking-widest">
                                {new Date(s.startsAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                              </p>
                              <div className="mt-4 flex items-center gap-2 text-[12px] font-semibold text-navy/60">
                                <div className="size-2 rounded-full bg-accent" />
                                {s.location || 'Online / Remote'}
                              </div>
                            </div>

                            <div className="mt-6 flex items-end justify-between border-t border-surface-alt pt-4">
                              <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-navy/60">Reserved</p>
                                <div className="mt-1 flex items-end gap-1.5">
                                  <span className="font-display text-[16px] font-bold text-navy">{s.seatsReserved}</span>
                                  <span className="pb-0.5 text-[11px] font-bold text-navy/60">/ {s.maxSeats} seats</span>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-[10px] font-black uppercase tracking-widest text-navy/60">Enrollments</p>
                                <p className="mt-1 font-display text-[14px] font-bold text-accent">{s.enrollmentCount}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <CourseFormModal
        open={Boolean(courseModal)}
        course={courseModal?.id ? courseModal : null}
        onClose={() => setCourseModal(null)}
        onSave={handleSaveCourse}
        saving={saving}
      />

      <SessionFormModal
        open={Boolean(sessionModal)}
        session={sessionModal?.session}
        courseTitle={sessionModal?.courseTitle}
        onClose={() => setSessionModal(null)}
        onSave={handleSaveSession}
        saving={saving}
      />
    </div>
  )
}

export function PageHeader({ title, subtitle, onRefresh, action }) {
  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1">
        <div className="flex items-center gap-3">
          <div className="h-8 w-1.5 rounded-full bg-accent" />
          <h2 className="font-display text-2xl font-bold tracking-tight text-navy sm:text-3xl">{title}</h2>
        </div>
        {subtitle && <p className="text-[13px] font-medium leading-relaxed text-navy/50 max-w-lg">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        {onRefresh && (
          <button 
            type="button" 
            onClick={onRefresh}
            className="group flex size-11 items-center justify-center rounded-2xl border-2 border-line bg-white text-navy transition-all hover:border-navy hover:shadow-lg active:scale-95"
            title="Refresh data"
          >
            <RefreshCw size={18} className="transition-transform group-hover:rotate-180 duration-500" />
          </button>
        )}
        <div className="h-8 w-px bg-line" />
        {action}
      </div>
    </div>
  )
}

export function ErrorBanner({ message, onDismiss }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border-2 border-rose-100 bg-rose-50/50 p-4 backdrop-blur-sm">
      <div className="absolute left-0 top-0 h-full w-1 bg-rose-500" />
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex size-8 items-center justify-center rounded-lg bg-rose-500 text-white shadow-lg shadow-rose-200">
            <X size={16} strokeWidth={3} />
          </div>
          <p className="text-sm font-bold text-rose-900">{message}</p>
        </div>
        {onDismiss && (
          <button 
            type="button" 
            onClick={onDismiss} 
            className="rounded-lg bg-rose-100 px-3 py-1.5 text-xs font-black uppercase tracking-widest text-rose-600 transition hover:bg-rose-200"
          >
            Dismiss
          </button>
        )}
      </div>
    </div>
  )
}
