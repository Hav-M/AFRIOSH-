import { useEffect, useRef, useState } from 'react'

// Directional offsets — punchy enough to be noticeable, still overflow-safe.
const HIDDEN_OFFSET = {
  up: 'translate-y-11',
  down: '-translate-y-11',
  left: 'translate-x-14',
  right: '-translate-x-14',
  scale: '',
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

/**
 * Scroll-triggered entrance animation.
 * - `onMount` → plays immediately (hero / above-the-fold).
 * - `sectionId` → plays when `#sectionId` scrolls into view.
 * - default → plays when this element scrolls into view.
 *
 * Uses IntersectionObserver only (no per-element scroll listeners), so it stays
 * smooth even with many instances on a page.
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
  duration = 720,
}) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)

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

    const target = sectionId ? document.getElementById(sectionId) : ref.current
    if (!target) return

    let revealed = false
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          if (revealed) break
          revealed = true
          setVisible(true)
          if (once) observer.disconnect()
        }
      },
      // Trigger as the element rises into the lower ~92% of the viewport.
      { root: null, rootMargin: '0px 0px -8% 0px', threshold: [0, 0.05, 0.15] },
    )
    observer.observe(target)

    return () => observer.disconnect()
  }, [once, reducedMotion, onMount, delay, sectionId])

  // A whisper of scale on top of the slide+fade gives the motion a premium feel.
  const hidden = reducedMotion
    ? ''
    : `opacity-0 scale-[0.94] ${HIDDEN_OFFSET[direction] ?? HIDDEN_OFFSET.up}`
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
  step = 80,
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
