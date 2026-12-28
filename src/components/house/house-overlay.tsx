'use client'

import Link from 'next/link'
import { Fragment, useCallback, useEffect, useRef } from 'react'
import { ArrowLeft, X } from 'lucide-react'
import landing from '@/components/landing/landing.module.css'
import { cn } from '@/lib/utils'
import { HOUSE_PATH } from '@/lib/site-config'
import { useLeaveTo, useReaderMode } from './house-navigation'
import { Band } from './look'
import styles from './reader.module.css'

interface Props {
  title: string
  /** Small caps line above the title, usually the room this opened from. */
  eyebrow?: string
  back?: { href: string; label: string }
  /** The pages above this one, for the plain page; the window has `back` instead. */
  trail?: { href: string; label: string }[]
  /** What the page is about, under the title. */
  intro?: React.ReactNode
  width?: 'narrow' | 'article' | 'wide'
  children: React.ReactNode
}

/**
 * A page shown as a window over the house. Pages under the (house) route group
 * render their content inside one of these, so every overlay keeps a real,
 * server-rendered URL while the game keeps running underneath. Escape steps
 * up to the `back` page when there is one; the close button and a click
 * outside go straight back to the house. Outside the house (HouseFrame's
 * reader mode) the same page renders as a plain page instead.
 */
export function HouseOverlay(props: Props) {
  return useReaderMode() ? <ReaderPage {...props} /> : <OverlayWindow {...props} />
}

/** The same page outside the house: a plain page under the site header, with no window around it. */
function ReaderPage({ title, trail = [], intro, children }: Props) {
  return (
    <article className={landing.page}>
      <Band className={styles.header}>
        {trail.length > 0 && (
          <nav aria-label="Breadcrumb" className={styles.trail}>
            {trail.map(({ href, label }, i) => (
              <Fragment key={href}>
                {i > 0 && <span aria-hidden>/</span>}
                <Link href={href}>{label}</Link>
              </Fragment>
            ))}
          </nav>
        )}
        <h1 id="overlay-title" className={cn(styles.title, title.length > 24 && styles.longTitle)}>
          {title}
        </h1>
        {intro && <div className={styles.intro}>{intro}</div>}
      </Band>
      {children}
    </article>
  )
}

function OverlayWindow({ title, eyebrow, back, width = 'wide', intro, children }: Props) {
  const leaveTo = useLeaveTo()
  const panelRef = useRef<HTMLDivElement>(null)

  const close = useCallback(() => leaveTo(HOUSE_PATH), [leaveTo])
  const backHref = back?.href

  useEffect(() => {
    panelRef.current?.focus()
  }, [title])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== 'Escape') return
      // The photo lightbox handles its own Escape; don't close the window under it.
      if (document.querySelector('[data-testid="lightbox"]')) return
      leaveTo(backHref ?? HOUSE_PATH)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [leaveTo, backHref])

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/45 sm:items-center sm:p-6" onClick={close}>
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="overlay-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'pixel-window relative flex max-h-[92dvh] w-full flex-col outline-none',
          width === 'wide' ? 'sm:max-w-6xl' : width === 'article' ? 'sm:max-w-6xl' : 'sm:max-w-2xl',
        )}
      >
        <header className="flex items-start justify-between gap-4 border-b-4 border-[#2a2233] px-5 py-4 sm:px-8">
          <div className="min-w-0">
            {back && (
              <Link
                href={back.href}
                scroll={false}
                onClick={(e) => {
                  // Let modified clicks open a new tab as usual.
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                  e.preventDefault()
                  leaveTo(back.href)
                }}
                className="font-pixel mb-1 inline-flex items-center gap-1 text-xs text-(--link) hover:underline"
              >
                <ArrowLeft size={12} />
                {back.label}
              </Link>
            )}
            {eyebrow && !back && (
              <p className="font-pixel text-xs uppercase tracking-widest text-(--link)">{eyebrow}</p>
            )}
            <h1
              id="overlay-title"
              className={cn('font-pixel text-balance', title.length > 40 ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl')}
            >
              {title}
            </h1>
          </div>
          <button type="button" onClick={close} className="pixel-button shrink-0" aria-label="Close and return to the house">
            <X size={14} />
            <span className="hidden sm:inline">Back to the house</span>
          </button>
        </header>
        <div className="overflow-y-auto px-5 py-6 sm:px-8">
          {intro}
          {children}
        </div>
      </div>
    </div>
  )
}
