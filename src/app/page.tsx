import type { Metadata } from 'next'
import Link from 'next/link'
import { ScrollControls } from '@/components/landing/scroll-controls'
import { Living } from '@/components/living/living'
import styles from '@/components/living/living.module.css'
import { PersonJsonLd } from '@/components/person-jsonld'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { getLivingData } from '@/lib/living'
import { AUTHOR_NAME, buildOpenGraphMetadata, PLAIN_TEXT_PATH } from '@/lib/site-config'
import { getWork, type Work } from '@/lib/work'
import { employers } from '@/lib/work-history'

const description =
  'João Rodrigues, senior data engineer in Lisbon: data products at work, and Acultura-te and a home server on the side.'

export const metadata: Metadata = {
  description,
  ...buildOpenGraphMetadata({ type: 'website', title: AUTHOR_NAME, description, url: '/' }),
  // Every view of the page (?know=…&by=…) is this one page to a search engine.
  alternates: { canonical: '/', types: { 'text/plain': PLAIN_TEXT_PATH } },
}

/**
 * The front door: João as a living body of his own data, and under it the same
 * in words, which is what screen readers and AI agents go by. Text comes from content/work.yaml.
 */
export default async function HomePage() {
  const work = await getWork()
  const data = await getLivingData(work)

  return (
    <div className="site min-h-screen">
      <PersonJsonLd work={work} />
      <SiteHeader cvUrl={work?.cvUrl} />
      <ScrollControls />
      <main>
        <div className={styles.name}>
          <h1>{AUTHOR_NAME}</h1>
          <p>{work?.headline}</p>
        </div>
        {data.roles.length > 0 && <Living data={data} facts={factsOf(work)} />}
        {work && <Words work={work} articles={data.articles} photos={data.photos.length} />}
      </main>
      <SiteFooter cvUrl={work?.cvUrl} email={work?.email} />
    </div>
  )
}

/** The short version, for "Get to know João by facts". */
function factsOf(work: Work | null) {
  if (!work) return []
  const [now, ...before] = work.experience
  const named = ({ role, company, period }: Work['experience'][number]) => `${role} at ${company}, ${period}.`
  const added = work.experience.flatMap(({ addedRoles }) => addedRoles)
  return [
    { term: 'Now', text: named(now) },
    { term: 'Before', text: before.map(named).join(' ') },
    { term: 'Added roles', text: added.map(({ role, period }) => `${role}, ${period}.`).join(' ') },
    { term: 'Works with', text: `${work.stack.slice(0, 2).flatMap(({ items }) => items).join(', ')}.` },
    { term: 'Projects', text: `${work.projects.map(({ title }) => title).join(', ')}.` },
    { term: 'Studied', text: work.education.map(({ degree, school }) => `${degree}, ${school}.`).join(' ') },
  ].filter(({ text }) => text.length > 1)
}

/** Everything the canvas shows, as a plain list. */
function Words({
  work,
  articles,
  photos,
}: {
  work: Work
  articles: { title: string; href: string; minutes: number }[]
  photos: number
}) {
  return (
    <div id="words" className={styles.words}>
      <Section title="In words">
        {work.claim && <p className="font-semibold">{work.claim}</p>}
        <p>{work.summary}</p>
        {work.availability && <p>{work.availability}</p>}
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
            <p className={styles.note}>{tags.join(', ')}</p>
            <p className={styles.links}>
              <Link href={href}>{linkLabel}</Link>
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
        <Section title="Articles">
          <p>These articles were written with AI.</p>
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

function Section({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-label={title} className={styles.section}>
      <h2>{title}</h2>
      <div className={styles.list}>{children}</div>
    </section>
  )
}
