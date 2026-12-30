import Link from 'next/link'
import { AUTHOR_NAME } from '@/lib/site-config'
import { SubjectNav } from '@/components/living/subject-nav'
import styles from './site-header.module.css'

interface Props {
  headline?: string
  cvUrl?: string
  /** On the home page itself, where the name is the heading. */
  home?: boolean
}

/** The bar at the top of every page outside the house, the same on each. */
export function SiteHeader({ headline, cvUrl, home = false }: Props) {
  return (
    <header className={styles.bar}>
      <div>
        <div className={styles.name}>
          {home ? (
            <h1>{AUTHOR_NAME}</h1>
          ) : (
            <Link href="/">
              <strong>{AUTHOR_NAME}</strong>
            </Link>
          )}
          {headline && <p>{headline}</p>}
        </div>
        <Link href="/#words">Plain list</Link>
        {cvUrl && (
          <a download href={cvUrl} aria-label="Download CV (PDF)" className="font-semibold text-(--link)">
            CV
          </a>
        )}
      </div>
      <SubjectNav />
    </header>
  )
}
