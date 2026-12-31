'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * An article figure: an SVG chart or diagram inlined into the page so it can react.
 *
 * The SVG files (public/images/articles/*.svg) carry hooks, and this component reads them:
 * - data-tip: text shown in a tooltip on hover, focus or tap
 * - data-id + data-edge="from to": hovering a node dims everything not connected to it
 * - data-group: hovering one element lights every element of the same group
 * - data-bar: grows in from the left when the figure scrolls into view
 * Their styles are scoped to the .af class on the SVG, so nothing leaks into the page.
 * Until the file loads (or if it fails), a plain <img> is shown.
 */
/** Keeps the tooltip (up to 18rem wide) inside the figure's box. */
function clampX(x: number, el: HTMLElement) {
  return Math.min(Math.max(x + 14, 8), Math.max(el.clientWidth - 290, 8))
}

export function ArticleFigure({ src, alt, caption }: { src: string; alt: string; caption?: string }) {
  const host = useRef<HTMLDivElement>(null)
  const [markup, setMarkup] = useState<string | null>(null)
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(null)

  useEffect(() => {
    let live = true
    fetch(src)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((t) => live && setMarkup(t))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [src])

  useEffect(() => {
    const el = host.current
    const svg = el?.querySelector<SVGSVGElement>('svg.af')
    if (!el || !svg || !markup) return
    // The SVG's own <title> makes the browser show its native tooltip on top of ours.
    // The wrapper's aria-label already names the figure for screen readers.
    svg.querySelectorAll(':scope > title, :scope > desc').forEach((n) => n.remove())
    svg.removeAttribute('aria-labelledby')
    svg.setAttribute('role', 'presentation')
    svg.removeAttribute('width')
    svg.removeAttribute('height')
    svg.style.width = '100%'
    svg.style.height = 'auto'
    svg.style.display = 'block'

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!reduce) svg.classList.add('pre')
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        svg.classList.add('in')
        // Next frame, so the collapsed starting state is painted before it grows.
        requestAnimationFrame(() => svg.classList.remove('pre'))
        io.disconnect()
      },
      { threshold: 0.3 },
    )
    io.observe(svg)

    const clear = () => {
      svg.classList.remove('hl')
      svg.querySelectorAll('.on').forEach((n) => n.classList.remove('on'))
    }
    const light = (target: Element) => {
      clear()
      const id = target.closest<SVGElement>('[data-id]')
      const group = target.closest<SVGElement>('[data-group]')
      const edgeEl = target.closest<SVGElement>('[data-edge]')
      if (id) {
        const me = id.dataset.id!
        const on = new Set<Element>([id])
        svg.querySelectorAll<SVGElement>('[data-edge]').forEach((edge) => {
          const [from, to] = edge.dataset.edge!.split(' ')
          if (from !== me && to !== me) return
          on.add(edge)
          const other = from === me ? to : from
          svg.querySelectorAll(`[data-id="${other}"]`).forEach((n) => on.add(n))
        })
        on.forEach((n) => {
          n.classList.add('on')
          if (n.hasAttribute('data-edge')) svg.appendChild(n)
        })
        svg.classList.add('hl')
      } else if (edgeEl) {
        const [from, to] = edgeEl.dataset.edge!.split(' ')
        const on = new Set<Element>([edgeEl])
        svg.querySelectorAll(`[data-id="${from}"], [data-id="${to}"]`).forEach((n) => on.add(n))
        on.forEach((n) => n.classList.add('on'))
        svg.classList.add('hl')
        svg.appendChild(edgeEl)
      } else if (group) {
        svg.querySelectorAll(`[data-group="${group.dataset.group}"]`).forEach((n) => n.classList.add('on'))
        svg.classList.add('hl')
      }
    }
    const show = (target: Element, event: PointerEvent | FocusEvent) => {
      const tipped = target.closest<SVGElement>('[data-tip]')
      if (!tipped) return setTip(null)
      const box = el.getBoundingClientRect()
      const r = tipped.getBoundingClientRect()
      const x = 'clientX' in event ? event.clientX : r.left + r.width / 2
      const y = 'clientY' in event ? event.clientY : r.top
      setTip({ text: tipped.dataset.tip!, x: clampX(x - box.left, el), y: y - box.top })
    }
    const over = (e: PointerEvent) => {
      light(e.target as Element)
      show(e.target as Element, e)
    }
    const move = (e: PointerEvent) => {
      const t = (e.target as Element).closest<SVGElement>('[data-tip]')
      if (!t) return setTip(null)
      const box = el.getBoundingClientRect()
      setTip({ text: t.dataset.tip!, x: clampX(e.clientX - box.left, el), y: e.clientY - box.top })
    }
    const out = () => {
      clear()
      setTip(null)
    }
    svg.addEventListener('pointerover', over)
    svg.addEventListener('pointermove', move)
    svg.addEventListener('pointerleave', out)
    return () => {
      io.disconnect()
      svg.removeEventListener('pointerover', over)
      svg.removeEventListener('pointermove', move)
      svg.removeEventListener('pointerleave', out)
    }
  }, [markup])

  return (
    <figure className="my-8">
      <div ref={host} className="relative overflow-hidden rounded-lg border border-[#e3d4b2] site:rounded-none site:border-(--line)" role="group" aria-label={alt}>
        {markup ? (
          <div className="[&>svg]:block [&>svg]:h-auto [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: markup }} />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={alt} className="my-0 block h-auto w-full" loading="lazy" />
        )}
        {tip && (
          <div
            role="tooltip"
            className="pointer-events-none absolute z-10 max-w-[18rem] rounded-md border border-[#2a2233] bg-[#fffdf6] px-3 py-2 text-sm leading-snug text-[#2a2233] shadow-[3px_3px_0_#e3d4b2] site:rounded-none site:border-(--ink) site:bg-white site:text-(--ink) site:shadow-none"
            style={{
              left: tip.x,
              top: tip.y + 16,
            }}
          >
            {tip.text}
          </div>
        )}
      </div>
      {caption && <figcaption className="text-muted-foreground mt-2 text-center text-sm">{caption}</figcaption>}
    </figure>
  )
}
