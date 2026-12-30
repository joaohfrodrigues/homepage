import { useLayoutEffect, useRef, type TouchEvent } from 'react'

export function usePhotoNavigation(move: (direction: -1 | 1) => void) {
  const start = useRef<{ x: number; y: number } | null>(null)

  // Before the new photo is on screen, so a quick second press moves on from it and not from the last one.
  useLayoutEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable]'))
        return
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      move(event.key === 'ArrowLeft' ? -1 : 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [move])

  return {
    onTouchStart(event: TouchEvent) {
      if (event.target instanceof Element && event.target.closest('[data-zoomed="true"]')) {
        start.current = null
        return
      }
      const touch = event.touches[0]
      start.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null
    },
    onTouchCancel() {
      start.current = null
    },
    onTouchEnd(event: TouchEvent) {
      const origin = start.current
      start.current = null
      if (!origin || event.touches.length || (window.visualViewport?.scale && window.visualViewport.scale > 1)) return
      const touch = event.changedTouches[0]
      const dx = touch.clientX - origin.x
      if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(touch.clientY - origin.y)) move(dx < 0 ? 1 : -1)
    },
  }
}
