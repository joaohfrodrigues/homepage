import { ArrowDown } from 'lucide-react'
import Link from 'next/link'
import styles from '@/components/landing/landing.module.css'
import { GITHUB_URL, LINKEDIN_URL, PLAIN_TEXT_PATH } from '@/lib/site-config'
import { SITE_LINKS } from '@/lib/site-links'

export function SiteFooter({ cvUrl, email }: { cvUrl?: string; email?: string }) {
  return (
    <footer className={styles.page}>
      <div className={styles.band}>
        <div className={styles.inner}>
          <div className={styles.contact}>
            <p className={styles.claim}>Have something in mind? Let’s talk.</p>
            <div className={styles.buttons}>
              {email && (
                <a className={styles.button + ' ' + styles.primary} href={'mailto:' + email}>
                  Email me
                </a>
              )}
              <a className={styles.button} href={LINKEDIN_URL}>
                LinkedIn
              </a>
              <a className={styles.button} href={GITHUB_URL}>
                GitHub
              </a>
              {cvUrl && (
                <a className={styles.button} download href={cvUrl}>
                  CV <ArrowDown aria-hidden size="1em" className="inline-block shrink-0 align-middle" />
                </a>
              )}
            </div>
          </div>
          <nav
            aria-label="Footer"
            className="flex flex-wrap gap-x-5 border-t border-(--line) px-5 py-3 text-base sm:px-8"
          >
            <span className="mr-auto flex items-center max-lg:w-full">
              © {new Date().getFullYear()} João Rodrigues · Lisbon
            </span>
            {[
              ...SITE_LINKS,
              { href: '/projects/homelab', label: 'Home Server' },
              { href: '/house', label: 'The House' },
              { href: PLAIN_TEXT_PATH, label: 'Plain text' },
            ].map(({ href, label }) => (
              <Link key={href} href={href} className="inline-flex min-h-11 items-center hover:underline">
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  )
}
