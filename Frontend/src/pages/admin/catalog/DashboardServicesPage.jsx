import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Filter, BookOpen } from 'lucide-react'
import { useAuth } from '../../../context/AuthContext.jsx'
import { fetchAdminServices, createService, updateService, deleteService } from '../../../lib/catalogAdminApi.js'
import { Loading, EmptyState } from '../../../components/admin/training/States.jsx'
import { PageHeader, ErrorBanner } from '../training/DashboardCoursesPage.jsx'
import { ServiceFormModal } from '../../../components/admin/catalog/ServiceFormModal.jsx'

export function DashboardServicesPage() {
  const { token } = useAuth()
  const [services, setServices] = useState([])
  const [typeFilter, setTypeFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [modal, setModal] = useState(null) // null | 'new' | service

  useEffect(() => {
    if (!token) return
    let cancelled = false
    fetchAdminServices(token, typeFilter)
      .then((rows) => { if (!cancelled) { setServices(rows); setError('') } })
      .catch((err) => { if (!cancelled) setError(err.message || 'Failed to load services') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [token, typeFilter, reloadKey])

  const reload = () => { setLoading(true); setReloadKey((k) => k + 1) }
  const changeType = (v) => { setLoading(true); setTypeFilter(v) }

  const handleDelete = async (svc) => {
    if (!confirm(`Delete "${svc.title}"? This removes it from the website.`)) return
    try {
      await deleteService(token, svc.dbId)
      reload()
    } catch (err) {
      setError(err.message || 'Delete failed')
    }
  }

  return (
    <div className="space-y-8 pb-20">
      <PageHeader
        title="Services Catalog"
        subtitle="Training & consultancy services shown on the public website."
        onRefresh={reload}
        action={
          <button
            type="button"
            onClick={() => setModal('new')}
            className="flex h-11 items-center gap-2 rounded-2xl bg-accent px-5 text-[12px] font-black uppercase tracking-widest text-white shadow-lg shadow-accent/20 transition hover:bg-accent-hover"
          >
            <Plus size={16} strokeWidth={3} /> New Service
          </button>
        }
      />

      {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}

      <div className="w-full sm:w-64">
        <label className="mb-2 block text-[10px] font-black uppercase tracking-widest text-navy/55">Filter by type</label>
        <div className="relative">
          <Filter size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy/30" />
          <select
            value={typeFilter}
            onChange={(e) => changeType(e.target.value)}
            className="h-12 w-full appearance-none rounded-2xl border-2 border-line bg-white pl-11 pr-4 text-sm font-bold text-navy outline-none transition focus:border-accent/40"
          >
            <option value="">All types</option>
            <option value="training">Training</option>
            <option value="consulting">Consulting</option>
          </select>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-[32px] border-2 border-line/50 bg-white shadow-xl shadow-navy/5">
        <div className="absolute left-0 top-0 h-1 w-full bg-navy" />
        {loading ? (
          <Loading label="Loading services…" />
        ) : services.length === 0 ? (
          <EmptyState icon={BookOpen} title="No services yet" hint="Create your first catalog service." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-line/50 bg-surface text-[10px] font-black uppercase tracking-[0.2em] text-navy/65">
                <tr>
                  <th className="px-6 py-5">Service</th>
                  <th className="px-6 py-5">Type</th>
                  <th className="px-6 py-5">Visible</th>
                  <th className="px-6 py-5">Sort</th>
                  <th className="px-6 py-5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line/30">
                {services.map((s) => (
                  <tr key={s.dbId} className="group transition-colors hover:bg-surface/50">
                    <td className="px-6 py-5">
                      <p className="font-display text-[13px] font-bold text-navy">{s.title}</p>
                      <p className="mt-0.5 text-[11px] font-semibold text-navy/55">{s.slug}</p>
                    </td>
                    <td className="px-6 py-5">
                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase ${s.type === 'training' ? 'bg-accent/10 text-accent' : 'bg-blue-50 text-blue-600'}`}>{s.type}</span>
                    </td>
                    <td className="px-6 py-5">
                      <span className={`text-[12px] font-bold ${s.isActive ? 'text-emerald-600' : 'text-navy/40'}`}>{s.isActive ? 'Visible' : 'Hidden'}</span>
                    </td>
                    <td className="px-6 py-5 text-navy/60">{s.sortOrder}</td>
                    <td className="px-6 py-5">
                      <div className="flex items-center justify-end gap-2">
                        <button type="button" onClick={() => setModal(s)} className="flex size-10 items-center justify-center rounded-xl bg-navy/5 text-navy/70 transition hover:bg-navy hover:text-white" title="Edit">
                          <Pencil size={16} />
                        </button>
                        <button type="button" onClick={() => handleDelete(s)} className="flex size-10 items-center justify-center rounded-xl bg-rose-50 text-rose-400 transition hover:bg-rose-500 hover:text-white" title="Delete">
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

      {modal && (
        <ServiceFormModal
          key={modal === 'new' ? 'new' : modal.dbId}
          service={modal === 'new' ? null : modal}
          token={token}
          createFn={createService}
          updateFn={updateService}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); reload() }}
        />
      )}
    </div>
  )
}
