'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useState } from 'react'
import type { HouseData } from '@/lib/house'
import { SiteHeader } from '@/components/site-header'
import { HouseNavigationContext, ReaderModeContext } from './house-navigation'
import { HouseShell } from './house-shell'

/**
 * Pages a visitor can read without the game: arriving on one from outside the
 * house (the landing page, a shared link, a search result) shows it as a plain
 * page. Opened from inside the house, the same page is a window over it.
 */
export function isReaderPath(pathname: string): boolean {
  return pathname === '/about' || ['/writing', '/photography'].some((root) => pathname === root || pathname.startsWith(`${root}/`))
}

/**
 * Chooses how the (house) pages are shown. The house only boots once the
 * visitor goes in, or lands on a page that needs it; from then on every page
 * opens over it, for the rest of the visit.
 */
export function HouseFrame({ data, children }: { data: HouseData; children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [inHouse, setInHouse] = useState(() => !isReaderPath(pathname))
  if (!inHouse && !isReaderPath(pathname)) setInHouse(true)
  const leaveTo = useCallback((href: string) => router.push(href), [router])

  if (inHouse) return <HouseShell data={data}>{children}</HouseShell>

  return (
    <ReaderModeContext.Provider value={true}>
      <HouseNavigationContext.Provider value={leaveTo}>
        <div className="min-h-screen bg-[#f6efdf] text-[#2a2233]">
          <SiteHeader />
          <main className="mx-auto max-w-5xl px-5 pb-16 sm:px-8">{children}</main>
        </div>
      </HouseNavigationContext.Provider>
    </ReaderModeContext.Provider>
  )
}
