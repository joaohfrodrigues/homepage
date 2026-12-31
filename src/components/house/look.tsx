'use client'

import { Section } from '@/components/site-page'
import { useReaderMode } from './house-navigation'

/** Shown only when the page is a window over the house. */
export function InHouse({ children }: { children: React.ReactNode }) {
  return useReaderMode() ? null : children
}

/** Shown only when the page is a plain page outside the house. */
export function OnSite({ children }: { children: React.ReactNode }) {
  return useReaderMode() ? children : null
}

/** A titled part of a page, in both looks. */
export function PageSection({
  title,
  label = typeof title === 'string' ? title : undefined,
  children,
}: {
  title: React.ReactNode
  /** The section's accessible name, when it says more than the title. */
  label?: string
  children: React.ReactNode
}) {
  if (useReaderMode()) {
    return (
      <Section title={title} label={label}>
        {children}
      </Section>
    )
  }
  return (
    <section aria-label={label} className="mt-10">
      <h2 className="font-pixel mb-4 text-xl">{title}</h2>
      {children}
    </section>
  )
}
