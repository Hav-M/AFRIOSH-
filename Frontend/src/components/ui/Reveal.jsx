import { useEffect, useRef, useState } from 'react'

const HIDDEN_OFFSET = {
  up: 'translate-y-12',
  down: '-translate-y-12',
  left: 'translate-x-16',
  right: '-translate-x-16',
  scale: 'scale-[0.92]',
  none: '',
}

const SHOWN = 'opacity-100 translate-x-0 translate-y-0 scale-100'

/** Alternate left / right / up for card grids. */
export function revealDirection(index, pattern = 'alternate-x') {
  if (pattern === 'alternate-x') return index % 2 === 0 ? 'left' : 'right'
  if (pattern === 'alternate-y') return index % 2 === 0 ? 'up' : 'down'
  const cycle = ['left', 'right', 'up', 'down']
  return cycle[index % cycle.length]
}

/** Section / banner has scrolled into the active viewport band. */
function isSectionReached(entry) {
  if (!entry.isIntersecting) return false
  const { top, bottom } = entry.boundingClientRect
  const vh = window.innerHeight
  if (bottom <= 0 || top >= vh) return false
  return top < vh * 0.82
}

/** Individual element has scrolled into view. */
function isElementReached(entry) {
  if (!entry.isIntersecting) return false
  const { top, bottom } = entry.boundingClientRect
  const vh = window.innerHeight
  if (bottom <= 0 || top >= vh) return false
  const visibleHeight = Math.min(bottom, vh) - Math.max(top, 0)
  const ratio = visibleHeight / Math.max(entry.target.offsetHeight, 1)
  return ratio >= 0.08 && top < vh * 0.88
}

/**
 * Scroll-triggered entrance animation.
 * - `onMount` → plays immediately (hero only).
 * - `sectionId` → plays when `#sectionId` scrolls into view (banner blocks).
 * - default → plays when this element scrolls into view.
 */
export function Reveal({
  children,
  className = '',
  delay = 0,
  direction = 'up',
  as: Tag = 'div',
  once = true,
  onMount = false,
  sectionId = null,
  duration = 700,
}) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const revealedRef = useRef(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const apply = () => setReducedMotion(mq.matches)
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [])

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true)
      return
    }

    if (onMount) {
      const t = window.setTimeout(() => setVisible(true), Math.max(0, delay))
      return () => clearTimeout(t)
    }

    let observer
    let cancelled = false
    let delayTimer

    const reveal = () => {
      if (revealedRef.current || cancelled) return
      revealedRef.current = true
      delayTimer = window.setTimeout(() => {
        if (!cancelled) setVisible(true)
      }, delay)
      if (once && observer) observer.disconnect()
    }

    const checkEntry = (entry, mode) => {
      const reached = mode === 'section' ? isSectionReached(entry) : isElementReached(entry)
      if (reached) reveal()
    }

    const observeTarget = (target, mode) => {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) checkEntry(entry, mode)
        },
        {
          root: null,
          rootMargin: '0px 0px -6% 0px',
          threshold: [0, 0.05, 0.1, 0.2, 0.35],
        },
      )
      observer.observe(target)

      const onScroll = () => {
        if (revealedRef.current || cancelled) return
        const rect = target.getBoundingClientRect()
        const vh = window.innerHeight
        const fakeEntry = {
          isIntersecting: rect.bottom > 0 && rect.top < vh,
          boundingClientRect: rect,
          target,
        }
        checkEntry(fakeEntry, mode)
      }
      window.addEventListener('scroll', onScroll, { passive: true })

      return () => window.removeEventListener('scroll', onScroll)
    }

    let removeScroll
    const startTimer = window.setTimeout(() => {
      if (cancelled) return

      if (sectionId) {
        const sectionEl = document.getElementById(sectionId)
        if (sectionEl) removeScroll = observeTarget(sectionEl, 'section')
        return
      }

      const el = ref.current
      if (el) removeScroll = observeTarget(el, 'element')
    }, 120)

    return () => {
      cancelled = true
      clearTimeout(startTimer)
      clearTimeout(delayTimer)
      removeScroll?.()
      observer?.disconnect()
    }
  }, [once, reducedMotion, onMount, delay, sectionId])

  const hidden = reducedMotion ? '' : `opacity-0 ${HIDDEN_OFFSET[direction] ?? HIDDEN_OFFSET.up}`
  const shown = reducedMotion ? '' : SHOWN

  return (
    <Tag
      ref={ref}
      style={{ transitionDelay: `${delay}ms`, transitionDuration: `${duration}ms` }}
      className={`transition-all ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[transform,opacity] ${className} ${
        visible ? shown : hidden
      }`}
    >
      {children}
    </Tag>
  )
}

/** Stagger children with incremental delay and optional alternating direction. */
export function RevealStagger({
  children,
  className = '',
  baseDelay = 0,
  step = 90,
  direction = 'up',
  alternate = false,
}) {
  const items = Array.isArray(children) ? children : [children]
  return (
    <div className={className}>
      {items.map((child, i) => (
        <Reveal
          key={child?.key ?? i}
          delay={baseDelay + i * step}
          direction={alternate ? revealDirection(i) : direction}
        >
          {child}
        </Reveal>
      ))}
    </div>
  )
}
