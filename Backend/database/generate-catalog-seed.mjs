// One-time generator: imports the frontend catalog constants and writes
// catalog_seed.json (committed), so the DB seed mirrors the existing content
// without error-prone hand-porting. Re-run if the source constants change.
import { writeFileSync } from 'fs'
import { fileURLToPath, pathToFileURL } from 'url'
import { dirname, join } from 'path'

const here = dirname(fileURLToPath(import.meta.url))
const constants = join(here, '../../Frontend/src/constants')
const url = (p) => pathToFileURL(join(constants, p)).href

const { trainingCatalog, consultingCatalog } = await import(url('serviceCatalog.js'))
const { ppeCatalog } = await import(url('ppeCatalog.js'))

const mapService = (item, index) => ({
  slug: item.id,
  type: item.type,
  title: item.title,
  titleLines: item.titleLines ?? null,
  imageUrl: item.image ?? null,
  showHazardIcon: Boolean(item.showHazardIcon),
  tagline: item.tagline ?? null,
  duration: item.duration ?? null,
  format: item.format ?? null,
  level: item.level ?? null,
  certificate: item.certificate ?? null,
  language: item.language ?? null,
  targetAudience: item.targetAudience ?? null,
  deliveryModes: item.deliveryModes ?? [],
  keyPoints: item.keyPoints ?? [],
  overview: item.overview ?? [],
  objectives: item.objectives ?? [],
  modules: item.modules ?? [],
  includes: item.includes ?? [],
  sortOrder: index,
})

const services = [
  ...trainingCatalog.map(mapService),
  ...consultingCatalog.map(mapService),
]

const ppe = ppeCatalog.map((item, index) => ({
  slug: item.id,
  category: item.category,
  name: item.name,
  subtitle: item.subtitle ?? null,
  standard: item.standard ?? null,
  description: item.description ?? null,
  imageUrl: item.image ?? null,
  specs: item.specs ?? [],
  featured: Boolean(item.featured),
  inStock: item.inStock !== false,
  sortOrder: index,
}))

writeFileSync(
  join(here, 'catalog_seed.json'),
  JSON.stringify({ services, ppe }, null, 2)
)

console.log(`Wrote catalog_seed.json — services: ${services.length}, ppe: ${ppe.length}`)
