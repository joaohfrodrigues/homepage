'use client'

import landing from '@/components/landing/landing.module.css'
import { cn } from '@/lib/utils'
import { useReaderMode } from './house-navigation'
import styles from './reader.module.css'

/** Shown only when the page is a window over the house. */
export function InHouse({ children }: { children: React.ReactNode }) {
  return useReaderMode() ? null : children
}

/** Shown only when the page is a plain page outside the house. */
export function OnSite({ children }: { children: React.ReactNode }) {
  return useReaderMode() ? children : null
}

/** On the plain pages, a full-width band of the landing page's grid; in the house, nothing around its children. */
export function Band({ className, children }: { className?: string; children: React.ReactNode }) {
  if (!useReaderMode()) return children
  return (
    <div className={landing.band}>
      <div className={cn(landing.inner, className)}>{children}</div>
    </div>
  )
}

/**
 * A titled part of a page, in both looks. `flush` lets its content run to the
 * plain page's grid lines, for rows and cells that bring their own padding.
 */
export function PageSection({
  title,
  label = title,
  flush = false,
  className,
  children,
}: {
  title: string
  /** The section's accessible name, when it says more than the title. */
  label?: string
  flush?: boolean
  /** For the house's window only. */
  className?: string
  children: React.ReactNode
}) {
  const reader = useReaderMode()
  return (
    <section aria-label={label} className={reader ? undefined : cn('mt-10', className)}>
      <Band>
        <h2 className={reader ? landing.sectionTitle : 'font-pixel mb-4 text-xl'}>{title}</h2>
        {reader && !flush ? <div className={styles.body}>{children}</div> : children}
      </Band>
    </section>
  )
}
