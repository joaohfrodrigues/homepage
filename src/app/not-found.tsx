import type { Metadata } from 'next'
import Link from 'next/link'
import landing from '@/components/landing/landing.module.css'
import styles from '@/components/house/reader.module.css'
import { SiteHeader } from '@/components/site-header'
import { cn } from '@/lib/utils'
import { getWork } from '@/lib/work'

export const metadata: Metadata = { title: 'Page not found' }

export default async function NotFound() {
  const work = await getWork()
  return (
    <div className="site min-h-dvh">
      <SiteHeader headline={work?.headline} cvUrl={work?.cvUrl} />
      <main className={landing.page}>
        <div className={landing.band}>
          <div className={cn(landing.inner, styles.header)}>
            <h1 className={styles.title}>Page not found</h1>
            <p className={styles.intro}>This address doesn’t lead anywhere. The page may have moved or been removed.</p>
            <div className={cn(landing.buttons, 'mt-8')}>
              <Link href="/" className={cn(landing.button, landing.primary)}>
                Go to the main page
              </Link>
              <Link href="/writing" className={landing.button}>
                Read the articles
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
