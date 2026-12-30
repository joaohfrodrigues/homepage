import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react'

type Point = { x: number; y: number }
type View = Point & { scale: number }
const fit: View = { scale: 1, x: 0, y: 0 }
const clamp = (n: number, bound: number) => Math.min(bound, Math.max(-bound, n))

function gesture(points: Map<number, Point>) {
  const [a, b = a] = points.values()
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, distance: Math.hypot(a.x - b.x, a.y - b.y) }
}

export function usePhotoZoom() {
  const [view, setView] = useState(fit)
  const [dragging, setDragging] = useState(false)
  const points = useRef(new Map<number, Point>())
  const moved = useRef(false)
  const frame = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const element = frame.current
    if (!element) return
    const resize = new ResizeObserver(() => setView(fit))
    resize.observe(element)
    return () => resize.disconnect()
  }, [])

  // Keep the image point underneath the cursor or the midpoint of the pinch fixed.
  function change(from: Point, to: Point, factor: number) {
    const rect = frame.current!.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    setView((current) => {
      const scale = Math.min(8, Math.max(1, current.scale * factor))
      if (scale === 1) return fit
      const ratio = scale / current.scale
      return {
        scale,
        x: clamp(to.x - cx - (from.x - cx - current.x) * ratio, (rect.width * (scale - 1)) / 2),
        y: clamp(to.y - cy - (from.y - cy - current.y) * ratio, (rect.height * (scale - 1)) / 2),
      }
    })
  }

  function onPointerDown(e: PointerEvent<HTMLButtonElement>) {
    if (e.button !== 0) return
    const active = points.current
    moved.current = active.size > 0
    active.set(e.pointerId, { x: e.clientX, y: e.clientY })
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  function onPointerMove(e: PointerEvent<HTMLButtonElement>) {
    const active = points.current
    const start = active.get(e.pointerId)
    if (!start) return
    if (!moved.current && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 5) return
    moved.current = true
    const before = gesture(active)
    active.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const after = gesture(active)
    if (view.scale === 1 && active.size === 1) return
    setDragging(true)
    change(before, after, before.distance ? after.distance / before.distance : 1)
  }

  function release(e: PointerEvent<HTMLButtonElement>) {
    points.current.delete(e.pointerId)
    if (!points.current.size) setDragging(false)
  }

  function onClick(e: MouseEvent<HTMLButtonElement>) {
    if (moved.current && e.detail) return
    if (view.scale > 1) return setView(fit)
    const rect = e.currentTarget.getBoundingClientRect()
    const anchor = e.detail
      ? { x: e.clientX, y: e.clientY }
      : { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    change(anchor, anchor, 2.5)
  }

  return {
    view,
    dragging,
    controls: {
      ref: frame,
      onPointerDown,
      onPointerMove,
      onPointerUp: release,
      onPointerCancel: release,
      onLostPointerCapture: release,
      onClick,
    },
  }
}
