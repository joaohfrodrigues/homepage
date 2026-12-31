import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteFrame } from '@/components/site-frame'
import { SitePage } from '@/components/site-page'
import { getSiteFrame } from '@/lib/work'

export const metadata: Metadata = { title: 'Page not found' }

export default async function NotFound() {
  return (
    <SiteFrame {...await getSiteFrame()}>
      <SitePage
        title="Page not found"
        intro={
          <>
            <p className="w-full">This address doesn’t lead anywhere. The page may have moved or been removed.</p>
            <Link href="/">Go to the main page</Link>
            <Link href="/writing">Read the guides</Link>
          </>
        }
      />
    </SiteFrame>
  )
}
