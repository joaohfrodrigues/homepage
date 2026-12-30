'use client'

import { useEffect } from 'react'

const EASE_OUT = 'cubic-bezier(0.2, 0.8, 0.3, 1)'
const OVERSHOOT = 'cubic-bezier(0.25, 1.08, 0.4, 1)'

type Kind = 'drawing' | 'timeline' | 'photo'

/** What moves in each kind of element, how it starts out, and how long the pieces take to all get going. */
const KINDS: Record<
  Kind,
  { pieces: (el: Element) => Element[]; from: Keyframe; duration: number; spread: number; easing: string }
> = {
  // A drawing's shapes pop in one after the other, back to front.
  drawing: {
    pieces: (el) => {
      const shapes = [...el.querySelectorAll(':scope > svg > *')]
      return shapes.length === 1 ? [...shapes[0].children] : shapes
    },
    from: { opacity: 0, transform: 'translateY(8px) scale(0.94)' },
    duration: 360,
    spread: 160,
    easing: OVERSHOOT,
  },
  // The timeline's bars grow from their start date, oldest first.
  timeline: {
    pieces: (el) => [...el.querySelectorAll('[data-bar]')],
    from: { clipPath: 'inset(0 100% 0 0)' },
    duration: 480,
    spread: 240,
    easing: EASE_OUT,
  },
  // Not with a clip-path: the observer never sees an element that is clipped away.
  photo: {
    pieces: (el) => [el],
    from: { opacity: 0, transform: 'scale(0.98)' },
    duration: 420,
    spread: 0,
    easing: EASE_OUT,
  },
}

/**
 * Animates the page's `data-animate` elements the first time each scrolls into
 * view. Only pictures move, never text. The server's HTML shows everything, so
 * nothing is missing without JavaScript or with reduced motion.
 */
export function Motion() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reduced.matches) return
    const active = new Set<Animation>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue
          observer.unobserve(target)
          if (target.getBoundingClientRect().top < 0 || reduced.matches) continue
          const { pieces, from, duration, spread, easing } = KINDS[target.getAttribute('data-animate') as Kind]
          const parts = pieces(target)
          parts.forEach((part, i) => {
            const animation = part.animate([from, {}], {
              duration,
              delay: (i / parts.length) * spread,
              easing,
              fill: 'backwards',
            })
            active.add(animation)
            animation.onfinish = () => active.delete(animation)
          })
        }
      },
      { rootMargin: '0px 0px 96px' },
    )
    for (const el of document.querySelectorAll('[data-animate]')) {
      if (el.getBoundingClientRect().top >= window.innerHeight) observer.observe(el)
    }
    const stop = () => {
      observer.disconnect()
      active.forEach(animation => animation.cancel())
      active.clear()
    }
    reduced.addEventListener('change', stop)
    return () => {
      reduced.removeEventListener('change', stop)
      stop()
    }
  }, [])

  return null
}
