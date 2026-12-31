import Link from 'next/link'
import { Fragment } from 'react'
import styles from './site.module.css'

interface Props {
  title: string
  /** What the page is about, under the title. */
  intro?: React.ReactNode
  /** The pages above this one. */
  trail?: { href: string; label: string }[]
  /** The page's sections. */
  children?: React.ReactNode
}

/** A page outside the house that isn't one of the living page's views: the same skeleton, without a drawing. */
export function SitePage({ title, intro, trail = [], children }: Props) {
  return (
    <article>
      <div className={styles.head}>
        <h1 className={styles.title}>{title}</h1>
        <div className={styles.text}>
          {intro}
          {trail.length > 0 && (
            <nav aria-label="Breadcrumb" className={styles.trail}>
              {trail.map(({ href, label }, i) => (
                <Fragment key={href}>
                  {i > 0 && <span aria-hidden>/</span>}
                  <Link href={href}>{label}</Link>
                </Fragment>
              ))}
            </nav>
          )}
        </div>
      </div>
      {children && <div className={styles.words}>{children}</div>}
    </article>
  )
}

/** A part of a page: its name in the first quarter, and what it holds in the rest. */
export function Section({
  title,
  label = typeof title === 'string' ? title : undefined,
  id,
  wide,
  facts,
  factsLast,
  children,
}: {
  title?: React.ReactNode
  /** The section's accessible name, when the title is more than text. */
  label?: string
  id?: string
  /** For pictures, which need more room than text. */
  wide?: boolean
  /** What takes the title's place, for a part that needs no name. */
  facts?: React.ReactNode
  /** On a phone, puts the facts after the part instead of before it. */
  factsLast?: boolean
  children: React.ReactNode
}) {
  return (
    <section id={id} aria-label={label} className={styles.section} data-facts-last={factsLast ? '' : undefined}>
      {facts ? <div>{facts}</div> : <h2>{title}</h2>}
      <div className={styles.list} data-wide={wide && ''}>
        {children}
      </div>
    </section>
  )
}
