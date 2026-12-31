import Link from 'next/link'
import { eventsInWords, type EventCounts } from '@/lib/events'
import type { Work } from '@/lib/work'
import { CHANGELOG_PATH } from '@/lib/site-config'
import { employers } from '@/lib/work-history'
import styles from './living.module.css'
import { SubjectLink } from './subject-link'
import { SUBJECTS } from './views'

/** Everything the canvas shows, as a plain list. */
export function Words({
  work,
  articles,
  photos,
  events,
}: {
  work: Work
  articles: { title: string; href: string; minutes: number }[]
  photos: number
  events: EventCounts | null
}) {
  return (
    <div id="words" className={styles.words}>
      <Section title="In words">
        {work.claim && <p className="font-semibold">{work.claim}</p>}
        <p>{work.summary}</p>
        {work.availability && <p>{work.availability}</p>}
      </Section>

      <Section title="In João’s own words">
        {SUBJECTS.flatMap(({ key, short, words }) =>
          words
            ? [
                <figure key={key}>
                  <figcaption className={styles.note}>{key === 'joao' ? 'What drives him' : short}</figcaption>
                  <blockquote>{words}</blockquote>
                </figure>,
              ]
            : [],
        )}
      </Section>

      <Section title="Experience" id="experience">
        {employers(work.experience).flatMap(({ roles }) =>
          roles.map(({ role, company, period, outcome, tags, addedRoles }) => (
            <article key={role + period}>
              <h3>{role}</h3>
              <p className={styles.note}>
                {company}, {period}
              </p>
              <p>{outcome}</p>
              {addedRoles.map((added) => (
                <p key={added.role} className="mt-2">
                  <strong className="font-semibold">Also {added.role}</strong>, {added.period}. {added.outcome}
                </p>
              ))}
              <p className={styles.note}>{tags.join(', ')}</p>
            </article>
          )),
        )}
      </Section>

      <Section title="Projects" id="projects">
        {work.projects.map(({ title, blurb, href, linkLabel, siteUrl, picture, tags }) => (
          <article key={title}>
            <h3>{title}</h3>
            <p>{blurb}</p>
            {picture === 'posters' && events && <p>{eventsInWords(events)}</p>}
            <p className={styles.note}>{tags.join(', ')}</p>
            <p className={styles.links}>
              <SubjectLink subject={SUBJECTS.find(({ slug }) => href === `/projects/${slug}`)!.key}>{linkLabel}</SubjectLink>
              {siteUrl && <a href={siteUrl}>Visit {title}</a>}
              {picture === 'house' && <Link href="/house">Play the game</Link>}
            </p>
          </article>
        ))}
      </Section>

      <Section title="Skills">
        <dl className="grid gap-2">
          {work.stack.map(({ group, items }) => (
            <div key={group}>
              <dt className="inline font-semibold">{group}: </dt>
              <dd className="inline">{items.join(', ')}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {articles.length > 0 && (
        <Section title="Guides">
          <p>
            How each project works today, written with AI. <Link href={CHANGELOG_PATH}>See the changelog</Link>
          </p>
          <ul className="grid gap-2">
            {articles.map(({ title, href, minutes }) => (
              <li key={href}>
                <Link href={href}>{title}</Link>, {minutes} min read
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Photography">
        <p>
          Street and travel photography, {photos} pictures. <Link href="/photography">See the gallery</Link>
        </p>
      </Section>

      <Section title="Education">
        <ul className="grid gap-2">
          {work.education.map(({ degree, school, period }) => (
            <li key={degree}>
              {degree}, {school}, {period}
            </li>
          ))}
          {work.certifications.map((certification) => (
            <li key={certification}>{certification}</li>
          ))}
        </ul>
      </Section>
    </div>
  )
}

export function Section({
  title,
  id,
  wide,
  children,
}: {
  title: string
  id?: string
  /** For a picture, which needs more room than text. */
  wide?: boolean
  children: React.ReactNode
}) {
  return (
    <section id={id} aria-label={title} className={styles.section}>
      <h2>{title}</h2>
      <div className={styles.list} data-wide={wide && ''}>
        {children}
      </div>
    </section>
  )
}
