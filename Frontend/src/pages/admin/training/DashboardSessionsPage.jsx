import { useCallback, useEffect, useState } from 'react'
import { Pencil, Plus, Trash2, Calendar, MapPin, Users, Filter, Hash, Bell, ArrowRight } from 'lucide-react'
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
import { PageHeader, ErrorBanner } from './DashboardCoursesPage.jsx'

export function DashboardSessionsPage() {
  const { token } = useAuth()
  const [sessions, setSessions] = useState([])
  const [courses, setCourses] = useState([])
  const [courseFilter, setCourseFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modal, setModal] = useState(null)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError('')
    try {
      const [sessionRows, courseRows] = await Promise.all([
        fetchAdminSessions(token, courseFilter ? { courseId: courseFilter } : {}),
        fetchAdminCourses(token),
      ])
      setSessions(sessionRows)
      setCourses(courseRows)
    } catch (err) {
      setError(err.message || 'Failed to load sessions')
    } finally {
      setLoading(false)
    }
  }, [token, courseFilter])

  useEffect(() => { load() }, [load])

  const handleSave = async (body) => {
    setSaving(true)
    try {
      if (modal?.session?.id) {
        await updateAdminSession(token, modal.session.id, body)
      } else {
        await createAdminSession(token, modal.courseId, body)
      }
      setModal(null)
      await load()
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
      await load()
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
        onRefresh={load}
        action={
          <button 
            type="button" 
            onClick={openNew}
            className="group flex items-center gap-3 rounded-2xl bg-[#fa7304] px-6 py-4 text-[11px] font-black uppercase tracking-widest text-white shadow-xl shadow-[#fa7304]/30 transition-all hover:bg-[#e56800] hover:shadow-[#fa7304]/40"
          >
            <Plus size={18} strokeWidth={3} /> Post New Session
          </button>
        }
      />

      {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}

      {/* Modern Filter Bar */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
        <div className="relative w-full lg:w-96">
          <label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-[#060e67]/30">Target Program</label>
          <div className="relative">
            <Filter size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#060e67]/30" />
            <select 
              value={courseFilter} 
              onChange={(e) => setCourseFilter(e.target.value)}
              className="h-14 w-full appearance-none rounded-2xl border-2 border-[#dde5f0] bg-white pl-11 pr-4 text-sm font-bold text-[#060e67] outline-none transition-all focus:border-[#fa7304]/40"
            >
              <option value="">All active programs</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="flex flex-1 items-center gap-4 lg:mt-6">
          <div className="flex items-center gap-2 rounded-2xl bg-[#060e67]/5 px-4 py-2">
            <div className="size-2 rounded-full bg-[#fa7304] animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-wider text-[#060e67]/60">{sessions.length} Live Sessions</span>
          </div>
        </div>
      </div>

      {/* Sessions Grid / Table */}
      <div className="relative overflow-hidden rounded-[32px] border-2 border-[#dde5f0]/50 bg-white shadow-xl shadow-[#060e67]/5">
        <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-[#fa7304] to-[#060e67]/10" />
        
        {loading ? (
          <div className="flex flex-col items-center justify-center p-20 text-center">
            <div className="mb-4 size-10 animate-spin rounded-full border-4 border-[#060e67]/10 border-t-[#fa7304]" />
            <p className="text-[11px] font-black uppercase tracking-widest text-[#060e67]/30">Syncing schedule...</p>
          </div>
        ) : sessions.length === 0 ? (
          <div className="p-20 text-center">
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-[#f4f7fc] text-[#060e67]/20">
              <Calendar size={28} />
            </div>
            <p className="text-sm font-bold text-[#060e67]/50 uppercase tracking-widest">No sessions scheduled for this program</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-[#dde5f0]/50 bg-[#f8faff] text-[10px] font-black uppercase tracking-[0.2em] text-[#060e67]/35">
                <tr>
                  <th className="px-6 py-5">Program Details</th>
                  <th className="px-6 py-5">Timing</th>
                  <th className="px-6 py-5">Venue</th>
                  <th className="px-6 py-5">Occupancy</th>
                  <th className="px-6 py-5">Status</th>
                  <th className="px-6 py-5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dde5f0]/30">
                {sessions.map((s) => (
                  <tr key={s.id} className="group transition-colors hover:bg-[#f8faff]/50">
                    <td className="px-6 py-6 font-['Unbounded'] text-[13px] font-bold text-[#060e67]">
                      {s.courseTitle}
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-[#fa7304]" />
                        <span className="font-semibold">{new Date(s.startsAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      </div>
                      <p className="mt-1 text-[11px] font-semibold text-[#060e67]/40 pl-6">
                        {new Date(s.startsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-[#060e67]/30" />
                        <span className="text-[12px] font-bold text-[#060e67]">{s.location || 'Distributed / Remote'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="w-32">
                        <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-[#060e67]/40 mb-1.5">
                          <span>{s.seatsReserved} / {s.maxSeats}</span>
                          <span>{Math.round((s.seatsReserved / s.maxSeats) * 100)}%</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#dde5f0]">
                          <div 
                            className="h-full bg-[#fa7304] transition-all duration-1000" 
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
                          className="flex size-10 items-center justify-center rounded-xl bg-[#060e67]/5 text-[#060e67]/40 transition-all hover:bg-[#060e67] hover:text-white"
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
          </div>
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
  
