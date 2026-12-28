'use client'

import { useEffect } from 'react'

const EASE_OUT = 'cubic-bezier(0.2, 0.8, 0.3, 1)'
const OVERSHOOT = 'cubic-bezier(0.3, 1.4, 0.5, 1)'

type Kind = 'drawing' | 'timeline' | 'photo'

/** What moves in each kind of element, how it starts out, and how long the pieces take to all get going. */
const KINDS: Record<Kind, { pieces: (el: Element) => Element[]; from: Keyframe; duration: number; spread: number; easing: string }> = {
  // A drawing's shapes pop in one after the other, back to front.
  drawing: {
    pieces: (el) => {
      const shapes = [...el.querySelectorAll(':scope > svg > *')]
      return shapes.length === 1 ? [...shapes[0].children] : shapes
    },
    from: { opacity: 0, transform: 'translateY(14px) scale(0.7)' },
    duration: 450,
    spread: 700,
    easing: OVERSHOOT,
  },
  // The timeline's bars grow from their start date, oldest first.
  timeline: {
    pieces: (el) => [...el.querySelectorAll('[data-bar]')],
    from: { clipPath: 'inset(0 100% 0 0)' },
    duration: 700,
    spread: 800,
    easing: EASE_OUT,
  },
  // Not with a clip-path: the observer never sees an element that is clipped away.
  photo: { pieces: (el) => [el], from: { opacity: 0, transform: 'scale(0.88)' }, duration: 800, spread: 0, easing: EASE_OUT },
}

/**
 * Animates the page's `data-animate` elements the first time each scrolls into
 * view. Only pictures move, never text. The server's HTML shows everything, so
 * nothing is missing without JavaScript or with reduced motion.
 */
export function Motion() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const waiting = new Map<Element, Animation[]>()

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue
          waiting.get(target)?.forEach((animation) => animation.play())
          waiting.delete(target)
          observer.unobserve(target)
        }
      },
      { threshold: 0.25 },
    )

    for (const el of document.querySelectorAll<HTMLElement>('[data-animate]')) {
      // Already on screen: hiding it now to bring it back in would only flicker.
      if (el.getBoundingClientRect().top < window.innerHeight) continue
      const { pieces, from, duration, spread, easing } = KINDS[el.dataset.animate as Kind]
      const parts = pieces(el)
      const animations = parts.map((part, i) => {
        const animation = part.animate([from, {}], { duration, delay: (i / parts.length) * spread, easing, fill: 'backwards' })
        animation.pause()
        return animation
      })
      waiting.set(el, animations)
      observer.observe(el)
    }

    const showAll = () => {
      waiting.forEach((animations) => animations.forEach((animation) => animation.cancel()))
      waiting.clear()
      observer.disconnect()
    }
    window.addEventListener('beforeprint', showAll)
    return () => {
      window.removeEventListener('beforeprint', showAll)
      showAll()
    }
  }, [])

  return null
}
