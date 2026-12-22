import { useEffect, useState } from 'react'
import { Handshake, ImageOff, Pencil, Plus, Upload } from 'lucide-react'
import { Loading, EmptyState } from '../training/States.jsx'
import { CertDrawer, ActiveBadge, ActiveToggle, inputCls, labelCls } from './CertDrawer.jsx'
import {
  fetchCertPartners, createCertPartner, updateCertPartner, partnerLogoPath, fetchPrivateImageUrl,
} from '../../../lib/certificateApi.js'

const MAX_BYTES = 2 * 1024 * 1024

// Shows a stored partner logo (private image, fetched with the admin login).
function PartnerLogo({ token, partner, className = 'h-10 w-24' }) {
  const [src, setSrc] = useState(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!partner?.hasLogo) return undefined
    let url = null
    let cancelled = false
    fetchPrivateImageUrl(partnerLogoPath(partner.id), token)
      .then((u) => { url = u; if (!cancelled) setSrc(u) })
      .catch(() => { if (!cancelled) setFailed(true) })
    return () => { cancelled = true; if (url) URL.revokeObjectURL(url) }
  }, [token, partner?.id, partner?.hasLogo, partner?.updatedAt])
  if (!partner?.hasLogo || failed) return <span className={`flex items-center justify-center rounded-lg bg-surface text-navy/30 ${className}`}><ImageOff size={16} /></span>
  if (!src) return <span className={`block animate-pulse rounded-lg bg-surface ${className}`} />
  return <img src={src} alt={`${partner.name} logo`} className={`rounded-lg bg-white object-contain ${className}`} />
}

function PartnerForm({ token, partner, onClose, onSaved }) {
  const [name, setName] = useState(partner?.name || '')
  const [isActive, setIsActive] = useState(partner ? partner.isActive : true)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  const pick = (e) => {
    const f = e.target.files?.[0]
    setError('')
    if (!f) return
    if (!['image/png', 'image/jpeg'].includes(f.type)) { setError('The logo must be a PNG or JPG file.'); return }
    if (f.size > MAX_BYTES) { setError('The logo is too large (2 MB at most).'); return }
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const save = async () => {
    setError('')
    if (!name.trim()) { setError('Partner name is required.'); return }
    if (!partner && !file) { setError('Upload the partner logo (PNG or JPG).'); return }
    setSaving(true)
    try {
      const fields = { name, isActive: String(isActive), ...(file ? { logo: file } : {}) }
      const res = partner ? await updateCertPartner(token, partner.id, fields) : await createCertPartner(token, fields)
      onSaved(res.item)
    } catch (err) {
      setError(err.message || 'Could not save the partner')
    } finally {
      setSaving(false)
    }
  }

  return (
    <CertDrawer eyebrow="Certificate lists" title={partner ? 'Edit partner' : 'New partner'}
      onClose={onClose} onSave={save} saving={saving} error={error}>
      <div>
        <label className={labelCls} htmlFor="pt-name">Partner name *</label>
        <input id="pt-name" className={`mt-1.5 ${inputCls}`} value={name} onChange={(e) => setName(e.target.value)} maxLength={200} placeholder="e.g. TOPGEAR Driving Academy" />
        <p className="mt-1 text-[11px] text-navy/45">Printed as “Delivered by Afriosh in partnership with …”.</p>
      </div>
      <div>
        <span className={labelCls}>Logo {partner ? '' : '*'}</span>
        <div className="mt-1.5 flex items-center gap-4 rounded-xl border-2 border-line bg-white p-4">
          {preview
            ? <img src={preview} alt="New logo preview" className="h-16 w-32 rounded-lg object-contain" />
            : <PartnerLogo token={token} partner={partner} className="h-16 w-32" />}
          <label className="flex cursor-pointer items-center gap-2 rounded-xl border-2 border-line px-4 py-2.5 text-[12px] font-bold text-navy transition hover:border-navy">
            <Upload size={14} /> {partner?.hasLogo || file ? 'Replace logo' : 'Choose logo'}
            <input type="file" accept="image/png,image/jpeg" className="sr-only" onChange={pick} />
          </label>
        </div>
        <p className="mt-1 text-[11px] text-navy/45">PNG or JPG, 2 MB at most. Shown at the top right of the certificate. A transparent background looks best.</p>
      </div>
      <ActiveToggle checked={isActive} onChange={setIsActive}
        hint="Inactive partners are hidden from trainers. Certificates already issued keep their partner." />
    </CertDrawer>
  )
}

export function PartnersList({ token, onError }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)

  useEffect(() => {
    let cancelled = false
    fetchCertPartners(token)
      .then((d) => { if (!cancelled) setItems(d.items || []) })
      .catch((err) => { if (!cancelled) onError(err.message || 'Failed to load partners') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [token, onError])

  const saved = (item) => {
    setItems((list) => (list.some((p) => p.id === item.id) ? list.map((p) => (p.id === item.id ? item : p)) : [item, ...list]))
    setEditing(null)
  }

  return (
    <>
      <div className="flex justify-end">
        <button type="button" onClick={() => setEditing('new')}
          className="flex h-11 items-center gap-2 rounded-2xl bg-navy px-5 text-[12px] font-black uppercase tracking-widest text-white transition hover:bg-navy-deep">
          <Plus size={16} /> New partner
        </button>
      </div>
      <div className="relative mt-4 overflow-hidden rounded-[32px] border-2 border-line/50 bg-white shadow-xl shadow-navy/5">
        <div className="absolute left-0 top-0 h-1 w-full bg-navy" />
        {loading ? <Loading label="Loading partners…" /> : items.length === 0 ? (
          <EmptyState icon={Handshake} title="No partners yet" hint="Trainings without a partner read “Delivered by Afriosh”." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-line/50 bg-surface text-[10px] font-black uppercase tracking-[0.2em] text-navy/65">
                <tr><th className="px-6 py-5">Logo</th><th className="px-6 py-5">Partner</th><th className="px-6 py-5">Status</th><th className="px-6 py-5 text-right">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-line/30">
                {items.map((p) => (
                  <tr key={p.id} className={`transition-colors hover:bg-surface/50 ${p.isActive ? '' : 'opacity-60'}`}>
                    <td className="px-6 py-3"><PartnerLogo token={token} partner={p} /></td>
                    <td className="px-6 py-4 font-bold text-navy">{p.name}</td>
                    <td className="px-6 py-4"><ActiveBadge active={p.isActive} /></td>
                    <td className="px-6 py-4 text-right">
                      <button type="button" onClick={() => setEditing(p)} className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-[11px] font-bold text-navy/70 transition hover:border-navy"><Pencil size={12} /> Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {editing && <PartnerForm token={token} partner={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={saved} />}
    </>
  )
}
