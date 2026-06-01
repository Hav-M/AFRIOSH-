import { assets } from './figmaAssets.js'

/** Consulting service cards — matches Figma Consulting Services page grid */
export const consultingServices = [
  {
    id: 'hazop',
    title: 'HAZOP/CHAZOP',
    image: assets.consultingPage.hazop,
  },
  {
    id: 'health-safety',
    titleLines: ['HEALTH AND SAFETY', 'MANAGEMNT'],
    image: assets.consultingPage.health,
    showHazardIcon: true,
  },
  {
    id: 'fire-risk',
    title: 'FIRE RISK MANAGEMNT',
    image: assets.consultingPage.fireRisk,
    overlayOpacity: 0.58,
  },
  {
    id: 'fire-equipment',
    titleLines: ['FIRE EQUIPMENT INSPECTION', 'AND MAINTENANCE'],
    image: assets.consultingPage.fireEquip,
  },
  {
    id: 'hazop-2',
    title: 'HAZOP/CHAZOP',
    image: assets.consultingPage.hazop,
  },
  {
    id: 'health-safety-2',
    titleLines: ['HEALTH AND SAFETY', 'MANAGEMNT'],
    image: assets.consultingPage.health,
    showHazardIcon: true,
  },
  {
    id: 'fire-risk-2',
    title: 'FIRE RISK MANAGEMNT',
    image: assets.consultingPage.fireRisk,
    overlayOpacity: 0.58,
  },
  {
    id: 'fire-equipment-2',
    titleLines: ['FIRE EQUIPMENT INSPECTION', 'AND MAINTENANCE'],
    image: assets.consultingPage.fireEquip,
  },
]
