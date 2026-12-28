import styles from '@/components/landing/landing.module.css'
import { LINKEDIN_URL } from '@/lib/site-config'
import { cn } from '@/lib/utils'

/** The end of every plain page: how to get in touch, and any links of the page's own. */
export function SiteFooter({ children }: { children?: React.ReactNode }) {
  return (
    <footer className={styles.page}>
      <div className={styles.band}>
        <div className={cn(styles.inner, styles.contact)}>
          <p className={styles.claim}>Working on something with data? Let’s talk.</p>
          <div className={styles.buttons}>
            <a href={LINKEDIN_URL} className={cn(styles.button, styles.primary)} target="_blank" rel="noopener noreferrer">
              Contact me on LinkedIn
            </a>
            {children}
          </div>
        </div>
      </div>
      <div className={styles.band}>
        <div className={cn(styles.inner, styles.end)} />
      </div>
    </footer>
  )
}
