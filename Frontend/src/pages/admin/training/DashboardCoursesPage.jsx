import { useEffect, useState } from 'react'
import { Calendar, Pencil, Plus, Trash2, RefreshCw, X, GraduationCap, LayoutGrid, Award, BookOpen, Layers } from 'lucide-react'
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

  // Calculate stats dynamically from courses
  const totalCourses = courses.length
  const activeCourses = courses.filter((c) => c.isActive).length
  const draftCourses = totalCourses - activeCourses
  const totalSessions = courses.reduce((acc, c) => acc + (c.sessionCount || 0), 0)

  return (
    <div className="space-y-8 pb-16 font-sans antialiased">
      
      {/* 1. Stunning Hero Banner */}
      <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-r from-navy via-navy-light to-navy-deep p-8 text-white shadow-xl shadow-navy/15">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:32px_32px] opacity-60" />
        <div className="absolute -right-24 -top-24 size-80 rounded-full bg-accent/25 blur-3xl animate-pulse" />
        
        <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-accent backdrop-blur-md">
              <BookOpen size={12} />
              Educational Catalog
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Training Course Manager
            </h1>
            <p className="max-w-2xl text-[13px] leading-relaxed text-sky/75">
              Architect and customize your educational curriculum. Toggle course availability, manage pricing structure, and expand programs to schedule specific classroom sessions.
            </p>
          </div>
          
          <div className="flex items-center gap-3 self-start md:self-center">
            <button 
              type="button" 
              onClick={reload}
              className="group flex size-11 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white backdrop-blur-md transition-all hover:bg-white/20 hover:border-white/30 active:scale-95"
              title="Refresh Catalogue"
            >
              <RefreshCw size={16} className="transition-transform group-hover:rotate-180 duration-500" />
            </button>
            <div className="h-8 w-px bg-white/20" />
            <button 
              type="button" 
              onClick={() => setCourseModal({})}
              className="inline-flex h-11 items-center gap-2.5 rounded-2xl bg-accent px-6 text-[12px] font-black uppercase tracking-widest text-white shadow-[0_8px_20px_-6px_rgba(250,115,4,0.4)] transition-all hover:bg-accent-dark hover:shadow-[0_12px_24px_-4px_rgba(250,115,4,0.5)] active:scale-95"
            >
              <Plus size={16} strokeWidth={3} /> Add Course
            </button>
          </div>
        </div>
      </div>

      {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}

      {/* 2. dynamic metric cards */}
      {!loading && courses.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="group rounded-[24px] border-2 border-line/45 bg-white p-5 shadow-md shadow-navy/[0.01] transition-all hover:-translate-y-1 hover:border-accent/15">
            <p className="text-[10px] font-bold uppercase tracking-wider text-navy/45">Catalog Programs</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-2xl font-black text-navy">{totalCourses}</span>
              <span className="text-[11px] font-semibold text-navy/40">Total</span>
            </div>
          </div>
          <div className="group rounded-[24px] border-2 border-line/45 bg-white p-5 shadow-md shadow-navy/[0.01] transition-all hover:-translate-y-1 hover:border-accent/15">
            <p className="text-[10px] font-bold uppercase tracking-wider text-navy/45">Active Offerings</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-2xl font-black text-emerald-600">{activeCourses}</span>
              <span className="text-[11px] font-semibold text-emerald-600/70">Published</span>
            </div>
          </div>
          <div className="group rounded-[24px] border-2 border-line/45 bg-white p-5 shadow-md shadow-navy/[0.01] transition-all hover:-translate-y-1 hover:border-accent/15">
            <p className="text-[10px] font-bold uppercase tracking-wider text-navy/45">Draft Catalogs</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-2xl font-black text-amber-600">{draftCourses}</span>
              <span className="text-[11px] font-semibold text-amber-600/70">In Review</span>
            </div>
          </div>
          <div className="group rounded-[24px] border-2 border-line/45 bg-white p-5 shadow-md shadow-navy/[0.01] transition-all hover:-translate-y-1 hover:border-accent/15">
            <p className="text-[10px] font-bold uppercase tracking-wider text-navy/45">Total Sessions</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-2xl font-black text-blue">{totalSessions}</span>
              <span className="text-[11px] font-semibold text-blue/70">Scheduled</span>
            </div>
          </div>
        </div>
      )}

      {/* 3. Catalog Grid */}
      <div className="overflow-hidden rounded-[32px] border-2 border-line/45 bg-white shadow-xl shadow-navy/[0.02]">
        {loading ? (
          <Loading label="Gleaning course directory…" />
        ) : courses.length === 0 ? (
          <EmptyState icon={Plus} title="Catalog is empty" hint="Start by creating your first training program." />
        ) : (
          <ul className="divide-y divide-line/40">
            {courses.map((course) => (
              <li key={course.id} className="group/course transition-all hover:bg-surface/30">
                <div className="flex flex-wrap items-center gap-6 p-6 sm:flex-nowrap">
                  {/* index/id pill */}
                  <div className="flex size-14 shrink-0 flex-col items-center justify-center rounded-[20px] bg-navy/5 font-display text-[14px] font-black text-navy/60 transition-colors group-hover/course:bg-navy group-hover/course:text-white">
                    <span className="text-[9px] opacity-40 uppercase font-black">ID</span>
                    {course.id}
                  </div>

                  <button 
                    type="button" 
                    onClick={() => toggleExpand(course.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex items-center gap-3">
                      <p className="font-display text-[15px] font-bold text-navy group-hover/course:text-accent transition-colors">{course.title}</p>
                      {!course.isActive ? (
                        <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-amber-700">Draft</span>
                      ) : (
                        <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-emerald-700">Active</span>
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                      <p className="text-[12px] font-bold text-navy/60 uppercase tracking-wider">
                        {course.category || 'Standard'} Training
                      </p>
                      <span className="size-1 rounded-full bg-line" />
                      <p className="text-[12px] font-semibold text-navy/60">{course.durationLabel || 'Self-paced'}</p>
                      <span className="size-1 rounded-full bg-line" />
                      <p className="font-display text-[12px] font-black text-accent bg-accent/5 px-2.5 py-0.5 rounded-full">
                        {course.priceAmount != null ? `${course.priceCurrency} ${course.priceAmount.toLocaleString()}` : 'Free'}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-4">
                    <div className="hidden text-right sm:block">
                      <p className="text-[14px] font-black text-navy tracking-tight">{course.sessionCount} Sessions</p>
                      <p className="text-[11px] font-bold text-navy/45 uppercase tracking-wider">{course.enrollmentCount} Enrollments</p>
                    </div>
                    
                    <div className="h-8 w-px bg-line" />
                    
                    <div className="flex gap-2">
                       <button 
                        type="button" 
                        onClick={() => setCourseModal(course)} 
                        className="flex size-10 items-center justify-center rounded-xl bg-navy/5 text-navy/70 transition-all hover:bg-navy hover:text-white hover:scale-105"
                        title="Edit course settings"
                      >
                        <Pencil size={15} />
                      </button>
                      <button 
                        type="button" 
                        onClick={() => handleDeleteCourse(course)} 
                        className="flex size-10 items-center justify-center rounded-xl bg-rose-50 text-rose-400 transition-all hover:bg-rose-500 hover:text-white hover:scale-105"
                        title="Delete course"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>

                {expandedId === course.id && expandedCourse && (
                  <div className="relative border-t border-line/45 bg-surface/50 px-8 py-8">
                    {/* decorative connector line */}
                    <div className="absolute left-[52px] top-0 h-8 w-px bg-gradient-to-b from-navy/20 to-transparent" />
                    
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="flex size-9 items-center justify-center rounded-xl bg-white text-navy shadow-sm border border-line/30">
                          <Calendar size={16} className="text-accent" />
                        </div>
                        <div>
                          <h4 className="font-display text-[12px] font-black uppercase tracking-widest text-navy">Scheduled Sessions</h4>
                          <p className="text-[11px] font-medium text-navy/45 leading-none">Manage cohort dates and capacities for this program</p>
                        </div>
                      </div>
                      
                      <button 
                        type="button"
                        onClick={() => setSessionModal({ courseId: course.id, courseTitle: course.title })}
                        className="group inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-[11px] font-black uppercase tracking-widest text-accent shadow-sm border border-accent/15 transition-all hover:bg-accent hover:text-white hover:-translate-y-0.5">
                        <Plus size={14} strokeWidth={3} className="transition-transform group-hover:rotate-90" />
                        Schedule Date
                      </button>
                    </div>

                    {expandedCourse.sessions?.length === 0 ? (
                      <div className="rounded-[24px] border-2 border-dashed border-line/80 p-8 text-center bg-white/50">
                        <p className="text-[11px] font-black text-navy/45 uppercase tracking-widest">No cohorts scheduled yet</p>
                        <p className="text-[11px] text-navy/40 mt-1">Schedule dates for this program using the button above.</p>
                      </div>
                    ) : (
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {expandedCourse.sessions.map((s) => (
                           <div key={s.id} className="group/s relative flex flex-col justify-between overflow-hidden rounded-[24px] bg-white p-5 shadow-sm border border-line/50 transition-all hover:shadow-xl hover:shadow-navy/5 hover:-translate-y-1 hover:border-accent/10">
                            <div>
                              <div className="mb-4 flex items-center justify-between">
                                <StatusBadge status={s.status} />
                                <div className="flex gap-1 opacity-0 transition-opacity group-hover/s:opacity-100">
                                  <button onClick={() => setSessionModal({ courseId: course.id, courseTitle: course.title, session: s })}
                                    className="p-1.5 hover:bg-surface text-navy/75 hover:text-navy rounded-lg transition-colors"><Pencil size={13} /></button>
                                  <button onClick={() => handleDeleteSession(s)}
                                    className="p-1.5 hover:bg-rose-50 text-rose-300 hover:text-rose-500 rounded-lg transition-colors"><Trash2 size={13} /></button>
                                </div>
                              </div>
                              <p className="font-display text-[13px] font-bold text-navy">
                                {new Date(s.startsAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                              </p>
                              <p className="mt-1 text-[11px] font-black text-navy/40 uppercase tracking-widest">
                                {new Date(s.startsAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                              </p>
                              <div className="mt-4 flex items-center gap-2 text-[12px] font-semibold text-navy/60">
                                <div className="size-2 rounded-full bg-accent animate-pulse" />
                                {s.location || 'Online / Remote'}
                              </div>
                            </div>

                            <div className="mt-6 flex items-end justify-between border-t border-surface pt-4">
                              <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-navy/40">Reserved</p>
                                <div className="mt-1 flex items-end gap-1">
                                  <span className="font-display text-[15px] font-bold text-navy leading-none">{s.seatsReserved}</span>
                                  <span className="text-[11px] font-semibold text-navy/40">/ {s.maxSeats} seats</span>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-[10px] font-black uppercase tracking-widest text-navy/40">Registered</p>
                                <p className="mt-1 font-display text-[14px] font-black text-accent leading-none">{s.enrollmentCount}</p>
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
      <div className="absolute left-0 top-0 h-full w-1.5 bg-rose-500" />
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex size-8 items-center justify-center rounded-lg bg-rose-500 text-white shadow-lg shadow-rose-200">
            <X size={14} strokeWidth={3} />
          </div>
          <p className="text-sm font-bold text-rose-900">{message}</p>
        </div>
        {onDismiss && (
          <button 
            type="button" 
            onClick={onDismiss} 
            className="rounded-xl bg-rose-100 px-3 py-1.5 text-xs font-black uppercase tracking-widest text-rose-600 transition hover:bg-rose-200"
          >
            Dismiss
          </button>
        )}
      </div>
    </div>
  )
}
