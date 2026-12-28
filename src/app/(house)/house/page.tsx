import type { Metadata } from 'next'
import Link from 'next/link'
import { PersonJsonLd } from '@/components/person-jsonld'
import { buildOpenGraphMetadata, HOUSE_PATH } from '@/lib/site-config'

const description =
  'A pixel-art Lisbon flat to walk around in the browser: a small game built with Next.js and Phaser by João Rodrigues.'

export const metadata: Metadata = {
  title: 'The house',
  description,
  ...buildOpenGraphMetadata({
    type: 'website',
    title: 'The house',
    description,
    url: HOUSE_PATH,
  }),
}

/**
 * The house itself is drawn by the (house) layout; the page only carries the
 * text version for screen readers and crawlers.
 */
export default function HomePage() {
  return (
    <div className="sr-only">
      <PersonJsonLd />
      <h1>The house</h1>
      <p>{description}</p>
      <nav aria-label="Rooms">
        <ul>
          <li>
            <Link href="/">Home — work and writing</Link>
          </li>
          <li>
            <Link href="/photography">Photography</Link>
          </li>
          <li>
            <Link href="/about">About João</Link>
          </li>
          <li>
            <Link href="/writing">Writing</Link>
          </li>
        </ul>
      </nav>
    </div>
  )
}
