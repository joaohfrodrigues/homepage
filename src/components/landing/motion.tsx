'use client'

import { useEffect } from 'react'

const EASING = 'cubic-bezier(0.25, 1.08, 0.4, 1)'
const DURATION = 360
/** How long a drawing's pieces take to all get going. */
const SPREAD = 160

/** A drawing's shapes, which pop in one after the other, back to front. */
function piecesOf(drawing: Element) {
  const shapes = [...drawing.querySelectorAll(':scope > svg > *')]
  return shapes.length === 1 ? [...shapes[0].children] : shapes
}

/**
 * Animates the page's drawings (`data-animate`) the first time each scrolls into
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
          const parts = piecesOf(target)
          parts.forEach((part, i) => {
            const animation = part.animate([{ opacity: 0, transform: 'translateY(8px) scale(0.94)' }, {}], {
              duration: DURATION,
              delay: (i / parts.length) * SPREAD,
              easing: EASING,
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
