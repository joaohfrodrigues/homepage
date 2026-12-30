'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useState } from 'react'
import type { HouseData } from '@/lib/house'
import { Motion } from '@/components/landing/motion'
import { ScrollControls } from '@/components/landing/scroll-controls'
import { SiteFooter } from '@/components/site-footer'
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
export function HouseFrame({ data, children, cvUrl, email }: { data: HouseData; cvUrl?: string; email?: string; children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [inHouse, setInHouse] = useState(() => !isReaderPath(pathname))
  if (!inHouse && !isReaderPath(pathname)) setInHouse(true)
  const leaveTo = useCallback((href: string) => router.push(href), [router])

  if (inHouse) return <HouseShell data={data}>{children}</HouseShell>

  return (
    <ReaderModeContext.Provider value={true}>
      <HouseNavigationContext.Provider value={leaveTo}>
        <div className="site min-h-screen">
          <SiteHeader cvUrl={cvUrl} />
          <ScrollControls />
          {/* Each page has its own pictures to animate. */}
          <Motion key={pathname} />
          <main>{children}</main>
          <SiteFooter cvUrl={cvUrl} email={email} />
        </div>
      </HouseNavigationContext.Provider>
    </ReaderModeContext.Provider>
  )
}
