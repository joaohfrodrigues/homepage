import type { Metadata } from 'next'
import { LivingPage } from '@/components/living/living-page'
import { SiteFrame } from '@/components/site-frame'
import { AUTHOR_NAME, buildOpenGraphMetadata, PLAIN_TEXT_PATH } from '@/lib/site-config'
import { getSiteFrame } from '@/lib/work'

/** Acultura-te's events are counted again at most once an hour. */
export const revalidate = 3600

const description =
  'João Rodrigues, senior data engineer in Lisbon: data products at work, and Acultura-te and a home server on the side.'

export const metadata: Metadata = {
  description,
  ...buildOpenGraphMetadata({ type: 'website', title: AUTHOR_NAME, description, url: '/' }),
  // Every view of the page (?know=…&by=…) is this one page to a search engine.
  alternates: { canonical: '/', types: { 'text/plain': PLAIN_TEXT_PATH } },
}

/** The front door: João as a living body of his own data. */
export default async function HomePage() {
  return (
    <SiteFrame home {...await getSiteFrame()}>
      <LivingPage />
    </SiteFrame>
  )
}
