import Link from 'next/link'
import { HOUSE_PATH } from '@/lib/site-config'

const BUTTON = 'pixel-button pointer-coarse:min-h-11'

/** The plain pages' header: the name back to the landing page, the work, and the way into the house. */
export function SiteHeader() {
  return (
    <header className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
      <Link href="/" className="font-pixel text-lg hover:underline underline-offset-4">
        João Rodrigues
      </Link>
      <nav aria-label="Site" className="flex items-center gap-4 text-sm">
        <Link href="/about" className="hidden hover:underline underline-offset-4 sm:inline">
          About
        </Link>
        <Link href="/writing" className="hidden hover:underline underline-offset-4 sm:inline">
          Writing
        </Link>
        <Link href="/photography" className="hidden hover:underline underline-offset-4 sm:inline">
          Photography
        </Link>
        <Link href={HOUSE_PATH} className={BUTTON}>
          Enter the house
        </Link>
      </nav>
    </header>
  )
}
