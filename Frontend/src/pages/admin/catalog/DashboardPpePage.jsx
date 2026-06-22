import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, HardHat } from 'lucide-react'
import { useAuth } from '../../../context/AuthContext.jsx'
import { fetchAdminPpe, createPpeProduct, updatePpeProduct, deletePpeProduct } from '../../../lib/catalogAdminApi.js'
import { Loading, EmptyState } from '../../../components/admin/training/States.jsx'
import { PageHeader, ErrorBanner } from '../training/DashboardCoursesPage.jsx'
import { PpeFormModal } from '../../../components/admin/catalog/PpeFormModal.jsx'

export function DashboardPpePage() {
  const { token } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [modal, setModal] = useState(null)

  useEffect(() => {
    if (!token) return
    let cancelled = false
    fetchAdminPpe(token)
      .then((rows) => { if (!cancelled) { setProducts(rows); setError('') } })
      .catch((err) => { if (!cancelled) setError(err.message || 'Failed to load products') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [token, reloadKey])

  const reload = () => { setLoading(true); setReloadKey((k) => k + 1) }

  const handleDelete = async (p) => {
    if (!confirm(`Delete "${p.name}"? This removes it from the website.`)) return
    try {
      await deletePpeProduct(token, p.dbId)
      reload()
    } catch (err) {
      setError(err.message || 'Delete failed')
    }
  }

  return (
    <div className="space-y-8 pb-20">
      <PageHeader
        title="PPE Products"
        subtitle="Personal protective equipment shown in the public PPE catalogue."
        onRefresh={reload}
        action={
          <button
            type="button"
            onClick={() => setModal('new')}
            className="flex h-11 items-center gap-2 rounded-2xl bg-accent px-5 text-[12px] font-black uppercase tracking-widest text-white shadow-lg shadow-accent/20 transition hover:bg-accent-hover"
          >
            <Plus size={16} strokeWidth={3} /> New Product
          </button>
        }
      />

      {error && <ErrorBanner message={error} onDismiss={() => setError('')} />}

      <div className="relative overflow-hidden rounded-[32px] border-2 border-line/50 bg-white shadow-xl shadow-navy/5">
        <div className="absolute left-0 top-0 h-1 w-full bg-navy" />
        {loading ? (
          <Loading label="Loading products…" />
        ) : products.length === 0 ? (
          <EmptyState icon={HardHat} title="No products yet" hint="Create your first PPE product." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-line/50 bg-surface text-[10px] font-black uppercase tracking-[0.2em] text-navy/65">
                <tr>
                  <th className="px-6 py-5">Product</th>
                  <th className="px-6 py-5">Category</th>
                  <th className="px-6 py-5">Stock</th>
                  <th className="px-6 py-5">Featured</th>
                  <th className="px-6 py-5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line/30">
                {products.map((p) => (
                  <tr key={p.dbId} className="group transition-colors hover:bg-surface/50">
                    <td className="px-6 py-5">
                      <p className="font-display text-[13px] font-bold text-navy">{p.name}</p>
                      <p className="mt-0.5 text-[11px] font-semibold text-navy/55">{p.slug}{p.standard ? ` · ${p.standard}` : ''}</p>
                    </td>
                    <td className="px-6 py-5"><span className="text-navy/70">{p.category}</span></td>
                    <td className="px-6 py-5">
                      <span className={`text-[12px] font-bold ${p.inStock ? 'text-emerald-600' : 'text-rose-500'}`}>{p.inStock ? 'In stock' : 'Out'}</span>
                    </td>
                    <td className="px-6 py-5">{p.featured ? <span className="rounded-full bg-accent/10 px-2.5 py-1 text-[10px] font-black uppercase text-accent">Featured</span> : <span className="text-navy/30">—</span>}</td>
                    <td className="px-6 py-5">
                      <div className="flex items-center justify-end gap-2">
                        <button type="button" onClick={() => setModal(p)} className="flex size-10 items-center justify-center rounded-xl bg-navy/5 text-navy/70 transition hover:bg-navy hover:text-white" title="Edit">
                          <Pencil size={16} />
                        </button>
                        <button type="button" onClick={() => handleDelete(p)} className="flex size-10 items-center justify-center rounded-xl bg-rose-50 text-rose-400 transition hover:bg-rose-500 hover:text-white" title="Delete">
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
        <PpeFormModal
          key={modal === 'new' ? 'new' : modal.dbId}
          product={modal === 'new' ? null : modal}
          token={token}
          createFn={createPpeProduct}
          updateFn={updatePpeProduct}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); reload() }}
        />
      )}
    </div>
  )
}
