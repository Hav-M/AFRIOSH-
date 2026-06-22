/* eslint-disable react-refresh/only-export-components -- context + useCatalog hook intentionally colocated */
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  trainingCatalog as fallbackTraining,
  consultingCatalog as fallbackConsulting,
} from '../constants/serviceCatalog.js'
import { ppeCatalog as fallbackPpe } from '../constants/ppeCatalog.js'
import { fetchPublicServices, fetchPublicPpe } from '../lib/catalogAdminApi.js'

const CatalogContext = createContext(null)

// Provides the live (admin-managed) catalog to the public site. Renders the
// bundled constants instantly, then swaps in DB data once the fetch resolves.
// On error/empty it keeps the constants, so the site never breaks if the API
// is unreachable. One fetch serves every consumer (navbar, listings, drawers).
export function CatalogProvider({ children }) {
  const [services, setServices] = useState(null) // null until the first load resolves
  const [ppe, setPpe] = useState(null)

  useEffect(() => {
    let cancelled = false
    fetchPublicServices()
      .then((list) => { if (!cancelled && Array.isArray(list) && list.length) setServices(list) })
      .catch(() => {})
    fetchPublicPpe()
      .then((list) => { if (!cancelled && Array.isArray(list) && list.length) setPpe(list) })
      .catch(() => {})
    return () => { cancelled = true }
  }, [])

  const training = useMemo(
    () => (services ? services.filter((s) => s.type === 'training') : fallbackTraining),
    [services],
  )
  const consulting = useMemo(
    () => (services ? services.filter((s) => s.type === 'consulting') : fallbackConsulting),
    [services],
  )
  const ppeProducts = ppe ?? fallbackPpe

  const value = useMemo(
    () => ({
      training,
      consulting,
      ppe: ppeProducts,
      getService: (type, id) =>
        (type === 'training' ? training : consulting).find((s) => s.id === id) ?? null,
    }),
    [training, consulting, ppeProducts],
  )

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

export function useCatalog() {
  const ctx = useContext(CatalogContext)
  if (!ctx) throw new Error('useCatalog must be used within CatalogProvider')
  return ctx
}
