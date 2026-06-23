export const ONLINE_DELIVERY_MODES = ['elearning', 'webinar']

export function isOnlineDeliveryMode(mode) {
  return mode === 'elearning' || mode === 'webinar'
}

export function classroomModesOnly(modes) {
  if (!Array.isArray(modes) || modes.length === 0) return null
  const classroom = modes.filter((m) => m.mode === 'classroom')
  return classroom.length > 0 ? classroom : null
}

export function buildLearnerEnrollPath({ mode, serviceId } = {}) {
  const params = new URLSearchParams()
  if (mode && isOnlineDeliveryMode(mode)) params.set('mode', mode)
  if (serviceId) params.set('course', serviceId)
  const query = params.toString()
  return query ? `/my-learning/enroll?${query}` : '/my-learning/enroll'
}

/**
 * Public-site training enrollment: classroom stays in the drawer; e-learning / webinar
 * goes to the learner dashboard enroll flow (login first if needed).
 */
export function startPublicTrainingEnrollment({
  mode = null,
  modes = null,
  serviceId = null,
  isAuthenticated,
  navigate,
  openClassroomDrawer,
}) {
  const resolvedMode = mode ?? 'classroom'

  if (isOnlineDeliveryMode(resolvedMode)) {
    const dest = buildLearnerEnrollPath({ mode: resolvedMode, serviceId })
    if (isAuthenticated) {
      navigate(dest)
    } else {
      navigate('/login', { state: { from: dest } })
    }
    return
  }

  openClassroomDrawer({
    serviceId,
    modes: classroomModesOnly(modes),
  })
}
