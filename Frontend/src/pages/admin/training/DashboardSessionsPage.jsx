import { useEffect, useState } from 'react'
import { Pencil, Plus, Trash2, Calendar, MapPin, Filter, RefreshCw, Layers, Users, Sliders, CheckCircle2, ChevronDown, X, Check, ListChecks } from 'lucide-react'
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
  // Ids of the sessions ticked for "Delete selected".
  const [selected, setSelected] = useState(() => new Set())
  const [bulkDeleting, setBulkDeleting] = useState(false)
  // "Select" mode: rows become clickable to pick them for bulk delete.
  const [selectMode, setSelectMode] = useState(false)
  // Green success message shown after a bulk delete.
  const [notice, setNotice] = useState('')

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
        setSelected(new Set())
        setTotal(data.total || 0)
        setCourses(courseRows)
        setError('')
      })
      .catch((err) => { if (!cancelled) setError(err.message || 'Failed to load sessions') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [token, courseFilter, page, reloadKey])

  const reload = () => { setLoading(true); setReloadKey((k) => k + 1) }

  const changeCourseFilter = (value) => { setSelected(new Set()); setCourseFilter(value); setPage(1) }
  const changePage = (value) => { setSelected(new Set()); setPage(value) }

  const toggleSelected = (id) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }
  const exitSelectMode = () => { setSelected(new Set()); setSelectMode(false) }
  const allOnPageSelected = sessions.length > 0 && sessions.every((s) => selected.has(s.id))
  const toggleSelectAll = () => {
    setSelected(allOnPageSelected ? new Set() : new Set(sessions.map((s) => s.id)))
  }

  // Deletes the ticked sessions one by one using the normal delete action.
  // Sessions with bookings are cancelled instead (same rule as the single delete).
  const handleBulkDelete = async () => {
    const ids = sessions.filter((s) => selected.has(s.id)).map((s) => s.id)
    if (ids.length === 0) return
    if (!confirm(`Delete ${ids.length} selected session${ids.length === 1 ? '' : 's'}? Sessions that already have bookings will be cancelled instead of deleted.`)) return
    setBulkDeleting(true)
    setNotice('')
    let deleted = 0
    let cancelled = 0
    let failed = 0
    for (const id of ids) {
      try {
        const res = await deleteAdminSession(token, id)
        if (/cancel/i.test(res?.message || '')) cancelled += 1
        else deleted += 1
      } catch {
        failed += 1
      }
    }
    setBulkDeleting(false)
    reload()
    const parts = [`${deleted} session${deleted === 1 ? '' : 's'} deleted`]
    if (cancelled) parts.push(`${cancelled} cancelled because they have bookings`)
    setNotice(`${parts.join(', ')}.`)
    if (failed) setError(`${failed} session${failed === 1 ? '' : 's'} could not be removed. Please try again.`)
  }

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
  const totalBookedSessions = sessions.filter((s) => s.status === 'full').length
  const totalClassroomSessions = sessions.filter((s) => s.location && s.location.toLowerCase() !== 'online').length
  const totalOnlineSessions = sessions.length - totalClassroomSessions

  return (
    <div className={`space-y-8 font-sans antialiased ${selected.size > 0 ? 'pb-32' : 'pb-16'}`}>
      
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
              Coordinate learning schedules, check room bookings, and publish new teaching slots. Expand details to manage each session's status.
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

      {notice && (
        <div className="flex items-center gap-3 rounded-2xl border-2 border-emerald-100 bg-emerald-50 px-5 py-3.5 text-emerald-800 shadow-sm" role="status">
          <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
          <p className="flex-1 text-[13px] font-semibold">{notice}</p>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="flex size-8 items-center justify-center rounded-lg text-emerald-700/70 transition hover:bg-emerald-100 hover:text-emerald-800"
            aria-label="Close message"
          >
            <X size={15} />
          </button>
        </div>
      )}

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
        
        {!loading && sessions.length > 0 && (
          <div className="flex shrink-0 items-center gap-2 sm:ml-auto">
            {selectMode ? (
              <>
                <button
                  type="button"
                  onClick={toggleSelectAll}
                  className="h-10 rounded-xl border-2 border-line/40 px-4 text-[12px] font-bold text-navy/70 transition hover:border-accent/40 hover:text-navy"
                >
                  {allOnPageSelected ? 'Unselect all' : 'Select all'}
                </button>
                <button
                  type="button"
                  onClick={exitSelectMode}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-navy px-4 text-[12px] font-bold text-white transition hover:bg-navy-light active:scale-95"
                >
                  <Check size={14} strokeWidth={3} /> Done
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setSelectMode(true)}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border-2 border-line/40 px-4 text-[12px] font-bold text-navy/70 transition hover:border-accent/40 hover:text-navy"
              >
                <ListChecks size={15} /> Select
              </button>
            )}
          </div>
        )}

        {!loading && (
          <div className={`shrink-0 rounded-xl bg-navy/5 px-4 py-2 ${sessions.length > 0 ? '' : 'sm:ml-auto'}`}>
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
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4" aria-label="Actions" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line/30">
                {sessions.map((s) => {
                  const isSelected = selected.has(s.id)
                  return (
                    <tr
                      key={s.id}
                      {...(selectMode ? {
                        onClick: () => toggleSelected(s.id),
                        onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleSelected(s.id) } },
                        tabIndex: 0,
                        'aria-selected': isSelected,
                      } : {})}
                      className={`group transition-all ${selectMode ? 'cursor-pointer select-none outline-none focus-visible:bg-accent/[0.06]' : ''} ${isSelected ? 'bg-accent/[0.06] hover:bg-accent/[0.09]' : 'hover:bg-surface/50'}`}
                    >
                      <td className={`border-l-[3px] px-6 py-5 font-display text-[13px] font-black text-navy max-w-sm transition-colors ${isSelected ? 'border-accent' : 'border-transparent'}`}>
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
                      <td className="px-6 py-5"><StatusBadge status={s.status} /></td>
                      <td className="px-6 py-5">
                        {selectMode ? (
                          <div className="flex justify-end pr-1">
                            {isSelected ? (
                              <CheckCircle2 size={24} className="text-white fill-accent" aria-hidden />
                            ) : (
                              <span className="block size-6 rounded-full border-2 border-navy/20 transition-colors group-hover:border-accent/60" aria-hidden />
                            )}
                          </div>
                        ) : (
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
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <div className="border-t-2 border-line/45 bg-surface/30">
              <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={changePage} />
            </div>
          </div>
          </>
        )}
      </div>

      {/* Floating action bar — slides up when sessions are ticked */}
      <div
        className={`fixed bottom-6 left-1/2 z-40 -translate-x-1/2 transition-all duration-300 ease-out ${
          selected.size > 0 ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0'
        }`}
        aria-hidden={selected.size === 0}
      >
        <div className="flex items-center gap-2 rounded-2xl bg-navy p-2 pl-5 text-white shadow-[0_18px_40px_-10px_rgba(15,23,42,0.55)] ring-1 ring-white/10">
          <span className="flex items-center gap-2 whitespace-nowrap text-[13px] font-bold">
            <span className="flex size-6 items-center justify-center rounded-full bg-accent text-[11px] font-black tabular-nums">
              {selected.size}
            </span>
            selected
          </span>
          <span className="mx-2 h-6 w-px bg-white/15" />
          <button
            type="button"
            onClick={() => setSelected(new Set())}
            disabled={bulkDeleting}
            tabIndex={selected.size > 0 ? 0 : -1}
            className="h-10 whitespace-nowrap rounded-xl px-4 text-[12px] font-bold text-white/75 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={handleBulkDelete}
            disabled={bulkDeleting}
            tabIndex={selected.size > 0 ? 0 : -1}
            className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-xl bg-rose-500/90 px-4 text-[12px] font-black uppercase tracking-wider text-white transition hover:bg-rose-500 active:scale-95 disabled:opacity-60"
          >
            <Trash2 size={14} />
            {bulkDeleting ? 'Deleting…' : `Delete ${selected.size}`}
          </button>
        </div>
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
