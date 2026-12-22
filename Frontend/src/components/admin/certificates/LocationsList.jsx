import { useEffect, useState } from 'react'
import { Check, Loader2, MapPin, Pencil, Plus, X } from 'lucide-react'
import { Loading, EmptyState } from '../training/States.jsx'
import { ActiveBadge, inputCls } from './CertDrawer.jsx'
import { fetchCertLocations, createCertLocation, updateCertLocation } from '../../../lib/certificateApi.js'

export function LocationsList({ token, onError }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [newName, setNewName] = useState('')
  const [adding, setAdding] = useState(false)
  const [editId, setEditId] = useState(null)
  const [editName, setEditName] = useState('')
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    let cancelled = false
    fetchCertLocations(token)
      .then((d) => { if (!cancelled) setItems(d.items || []) })
      .catch((err) => { if (!cancelled) onError(err.message || 'Failed to load locations') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [token, onError])

  const replace = (item) => setItems((list) => list.map((l) => (l.id === item.id ? item : l)))

  const add = async (e) => {
    e.preventDefault()
    if (!newName.trim()) return
    setAdding(true)
    try {
      const res = await createCertLocation(token, { name: newName })
      setItems((list) => [res.item, ...list]); setNewName('')
    } catch (err) { onError(err.message || 'Could not add the location') } finally { setAdding(false) }
  }

  const patch = async (loc, body) => {
    setBusyId(loc.id)
    try {
      const res = await updateCertLocation(token, loc.id, body)
      replace(res.item); setEditId(null)
    } catch (err) { onError(err.message || 'Could not update the location') } finally { setBusyId(null) }
  }

  return (
    <>
      <form onSubmit={add} className="flex flex-col gap-3 sm:flex-row">
        <input aria-label="New location" className={`${inputCls} h-11 bg-white sm:max-w-md`} value={newName} maxLength={200}
          onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Addis Ababa" />
        <button type="submit" disabled={adding || !newName.trim()}
          className="flex h-11 items-center justify-center gap-2 rounded-2xl bg-navy px-5 text-[12px] font-black uppercase tracking-widest text-white transition hover:bg-navy-deep disabled:opacity-40">
          {adding ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />} Add location
        </button>
      </form>
      <div className="relative mt-4 overflow-hidden rounded-[32px] border-2 border-line/50 bg-white shadow-xl shadow-navy/5">
        <div className="absolute left-0 top-0 h-1 w-full bg-navy" />
        {loading ? <Loading label="Loading locations…" /> : items.length === 0 ? (
          <EmptyState icon={MapPin} title="No locations yet" hint="Add the places where trainings are held." />
        ) : (
          <ul className="divide-y divide-line/30">
            {items.map((l) => (
              <li key={l.id} className={`flex flex-wrap items-center justify-between gap-3 px-6 py-3 ${l.isActive ? '' : 'opacity-60'}`}>
                {editId === l.id ? (
                  <form className="flex flex-1 items-center gap-2" onSubmit={(e) => { e.preventDefault(); patch(l, { name: editName }) }}>
                    <input aria-label="Location name" autoFocus className={`${inputCls} bg-white`} value={editName} maxLength={200} onChange={(e) => setEditName(e.target.value)} />
                    <button type="submit" disabled={busyId === l.id} aria-label="Save" className="rounded-lg bg-navy p-2 text-white disabled:opacity-40"><Check size={14} /></button>
                    <button type="button" onClick={() => setEditId(null)} aria-label="Cancel" className="rounded-lg border border-line p-2 text-navy/60"><X size={14} /></button>
                  </form>
                ) : (
                  <span className="flex items-center gap-2 font-bold text-navy"><MapPin size={14} className="text-accent" /> {l.name}</span>
                )}
                <span className="flex items-center gap-3">
                  <ActiveBadge active={l.isActive} />
                  {editId !== l.id && (
                    <button type="button" onClick={() => { setEditId(l.id); setEditName(l.name) }} className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-[11px] font-bold text-navy/70 transition hover:border-navy"><Pencil size={12} /> Rename</button>
                  )}
                  <button type="button" disabled={busyId === l.id} onClick={() => patch(l, { isActive: !l.isActive })}
                    className="rounded-lg border border-line bg-white px-3 py-1.5 text-[11px] font-bold text-navy/70 transition hover:border-navy disabled:opacity-40">
                    {l.isActive ? 'Make inactive' : 'Make active'}
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}
