'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useState } from 'react'
import type { HouseData } from '@/lib/house'
import { isLiving } from '@/components/living/views'
import { SiteFrame, type SiteFrameProps } from '@/components/site-frame'
import { HouseNavigationContext, ReaderModeContext } from './house-navigation'
import { HouseShell } from './house-shell'

/**
 * Pages a visitor can see without the game: arriving on one from outside the
 * house (the landing page, a shared link, a search result) shows it as a plain
 * page. Opened from inside the house, the same page is a window over it.
 * The photography and the guides start on the living page, which moves on to its
 * other subjects without leaving this layout.
 */
function isReaderPath(pathname: string): boolean {
  return isLiving(pathname) || ['/writing', '/photography'].some((root) => pathname === root || pathname.startsWith(`${root}/`))
}

/**
 * Chooses how the (house) pages are shown. The house only boots once the
 * visitor goes in, or lands on a page that needs it; from then on every page
 * opens over it, for the rest of the visit.
 */
export function HouseFrame({
  data,
  site,
  children,
}: {
  data: HouseData
  site: SiteFrameProps
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [inHouse, setInHouse] = useState(() => !isReaderPath(pathname))
  if (!inHouse && !isReaderPath(pathname)) setInHouse(true)
  const leaveTo = useCallback((href: string) => router.push(href), [router])

  if (inHouse) {
    return (
      <>
        <HouseShell data={data}>{children}</HouseShell>
        <noscript>
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#141019] p-6 text-[#f4ecd8]">
            <div className="max-w-md text-center">
              <p className="font-pixel mb-4 text-lg">The house needs JavaScript to open its doors.</p>
              <nav className="flex flex-wrap justify-center gap-4 underline underline-offset-4">
                <Link href="/">Home</Link>
                <Link href="/photography">Photography</Link>
                <Link href="/writing">Guides</Link>
              </nav>
            </div>
          </div>
        </noscript>
      </>
    )
  }

  return (
    <ReaderModeContext.Provider value={true}>
      <HouseNavigationContext.Provider value={leaveTo}>
        <SiteFrame home={isLiving(pathname)} {...site}>
          {children}
        </SiteFrame>
      </HouseNavigationContext.Provider>
    </ReaderModeContext.Provider>
  )
}
