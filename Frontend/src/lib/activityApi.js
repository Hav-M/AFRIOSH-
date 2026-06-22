import { adminFetch } from './api.js'

// Recent cross-channel activity for the admin notifications feed.
export async function fetchRecentActivity(token) {
  // { items, unhandled }
  return adminFetch('/admin/recent-activity', token)
}
