import Link from 'next/link'
import { AUTHOR_NAME } from '@/lib/site-config'

export const SITE_LINKS = [
  { href: '/#experience', label: 'Experience' },
  { href: '/#projects', label: 'Projects' },
  { href: '/writing', label: 'Writing' },
  { href: '/photography', label: 'Photography' },
]

const LINK = 'inline-flex min-h-11 items-center underline-offset-4 hover:underline'

/** The plain pages' header: the name back to the landing page, and the site's sections. */
export function SiteHeader() {
  return (
    <header className="border-b border-(--line) px-3.5 sm:px-10">
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between border-x border-(--line) px-4.5 py-2 sm:px-8 sm:py-3">
        <Link href="/" className={`${LINK} text-lg font-bold`}>
          {AUTHOR_NAME}
        </Link>
        <nav aria-label="Site" className="flex flex-wrap gap-x-3.5 sm:gap-x-7 sm:text-lg">
          {SITE_LINKS.map(({ href, label }) => (
            <Link key={href} href={href} className={LINK}>
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}
