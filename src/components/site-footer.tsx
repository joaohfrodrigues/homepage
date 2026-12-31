import { ArrowDown } from 'lucide-react'
import Link from 'next/link'
import { SubjectLink } from '@/components/living/subject-link'
import { SUBJECTS } from '@/components/living/views'
import { CHANGELOG_PATH, GITHUB_URL, LINKEDIN_URL, PLAIN_TEXT_PATH } from '@/lib/site-config'
import styles from './site-footer.module.css'
import site from './site.module.css'

/** The foot of every page outside the house, with the same subjects as the bar. */
export function SiteFooter({ cvUrl, email }: { cvUrl?: string; email?: string }) {
  return (
    <footer className={styles.footer}>
      <div className={styles.contact}>
        <p>Have something in mind? Let’s talk.</p>
        <div className={styles.buttons}>
          {email && (
            <a className={site.button} href={'mailto:' + email}>
              Email me
            </a>
          )}
          <a className={site.button} href={LINKEDIN_URL}>
            LinkedIn
          </a>
          <a className={site.button} href={GITHUB_URL}>
            GitHub
          </a>
          {cvUrl && (
            <a className={site.button} download href={cvUrl}>
              CV <ArrowDown aria-hidden size="1em" />
            </a>
          )}
        </div>
      </div>
      <nav aria-label="Footer" className={styles.nav}>
        <span>© {new Date().getFullYear()} João Rodrigues, Lisbon</span>
        {SUBJECTS.map(({ key, short }) => (
          <SubjectLink key={key} subject={key}>
            {short}
          </SubjectLink>
        ))}
        <Link href={CHANGELOG_PATH}>Changelog</Link>
        <Link href={PLAIN_TEXT_PATH}>Plain text</Link>
      </nav>
    </footer>
  )
}
