'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ComponentProps } from 'react'
import { addressOf, choose, isLiving, type Choice } from './views'

/** Shows a view without loading a page, so the marks move to their new places. */
export const go = (choice: Choice) => window.history.pushState(null, '', addressOf(choice))

/** A link to a subject, which the living page follows in place. */
export function SubjectLink({ subject, ...props }: { subject: string } & Omit<ComponentProps<typeof Link>, 'href' | 'onClick'>) {
  const living = isLiving(usePathname())
  const choice = choose(subject)
  return (
    <Link
      {...props}
      href={addressOf(choice)}
      onClick={(event) => {
        if (!living || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        go(choice)
        window.scrollTo({ top: 0, behavior: 'instant' })
      }}
    />
  )
}
