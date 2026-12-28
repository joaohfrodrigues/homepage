import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import houseSnapshot from '@/assets/og-image.png'
import { articleHref } from '@/components/house/writing-centerpieces'
import { Picture, type PictureName } from '@/components/landing/pictures'
import { Sorter } from '@/components/landing/sorter'
import styles from '@/components/landing/landing.module.css'
import { PersonJsonLd } from '@/components/person-jsonld'
import { SiteHeader } from '@/components/site-header'
import { getPublishedArticles, type ArticleSummary } from '@/lib/articles'
import { getPhotosByIds } from '@/lib/photos'
import { AUTHOR_NAME, buildOpenGraphMetadata, GITHUB_URL, LINKEDIN_URL, PLAIN_TEXT_PATH } from '@/lib/site-config'
import { cn } from '@/lib/utils'
import { getWork, type Work } from '@/lib/work'
import { timeline } from '@/lib/work-history'

const description =
  'João Rodrigues, senior data engineer in Lisbon: data products at work, and Acultura-te and a home server on the side.'

export const metadata: Metadata = {
  description,
  ...buildOpenGraphMetadata({ type: 'website', title: AUTHOR_NAME, description, url: '/' }),
  alternates: { types: { 'text/plain': PLAIN_TEXT_PATH } },
}

const LATEST_ARTICLES = 3
/** The two photos beside the gallery link: boats in Venice, and Mount Pico. */
const PHOTO_IDS = ['u8DwxjnviiA', 'bXTqi9Cm0k0']

const articlePicture = ({ project }: ArticleSummary): PictureName =>
  project === 'acultura-te' ? 'network' : project === 'raspberry-pi' ? 'tunnel' : 'pixel-house'

const external = { target: '_blank', rel: 'noopener noreferrer' }

/** The front door: who João is, his work, projects and writing, on one page (text in content/work.yaml). */
export default async function LandingPage() {
  const [work, articles] = await Promise.all([getWork(), getPublishedArticles()])
  const [largePhoto, smallPhoto] = getPhotosByIds(PHOTO_IDS)
  const [firstName, lastName] = AUTHOR_NAME.split(' ')

  return (
    <div className="site min-h-screen">
      <PersonJsonLd work={work} />
      <SiteHeader />

      <main className={styles.page}>
        <section className={styles.band} aria-labelledby="name">
          <div className={cn(styles.inner, styles.hero)}>
            <h1 id="name" className={styles.name}>
              <span>{firstName} </span>
              <span>{lastName}</span>
            </h1>
            {work?.claim && <p className={styles.claim}>{work.claim}</p>}
          </div>
        </section>

        <section className={styles.band} aria-label="Introduction">
          <div className={cn(styles.inner, styles.intro)}>
            <Sorter />
            <div className={cn(styles.cell, styles.introText)}>
              <div className="space-y-4">
                {work?.availability && <p className="font-semibold">{work.availability}</p>}
                <p>{work?.summary}</p>
              </div>
              <div className={styles.buttons}>
                <a href={LINKEDIN_URL} className={cn(styles.button, styles.primary)} {...external}>
                  Contact me on LinkedIn
                </a>
                <a href={GITHUB_URL} className={styles.button} {...external}>
                  See my code on GitHub
                </a>
                {/* Both are off by default (content/work.yaml), to keep them from scrapers. */}
                {work?.cvUrl && (
                  <a href={work.cvUrl} className={styles.button} {...external}>
                    Read my CV
                  </a>
                )}
                {work?.email && (
                  <a href={`mailto:${work.email}`} className={styles.button}>
                    Email me
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        {work && work.strengths.length > 0 && (
          <section className={styles.band} aria-labelledby="strengths">
            <div className={styles.inner}>
              <h2 id="strengths" className={styles.sectionTitle}>
                What I bring
              </h2>
              <ul className={styles.columns}>
                {work.strengths.map(({ title, text, picture }) => (
                  <li key={title} className={styles.cell}>
                    <span className={styles.picture}>
                      <Picture name={picture} />
                    </span>
                    <h3 className={styles.itemTitle}>{title}</h3>
                    <p>{text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {work && work.experience.length > 0 && <Experience work={work} />}
        {work && work.projects.length > 0 && <Projects projects={work.projects} />}

        {articles.length > 0 && (
          <section className={styles.band} aria-labelledby="writing">
            <div className={styles.inner}>
              <h2 id="writing" className={styles.sectionTitle}>
                Latest writing
              </h2>
              <ul className={styles.columns} style={{ '--columns': 3 } as React.CSSProperties}>
                {articles.slice(0, LATEST_ARTICLES).map((article) => (
                  <li key={article.slug} className={styles.cell}>
                    <Link href={articleHref(article)} className="group">
                      <span className={cn(styles.picture, styles.articlePicture)}>
                        <Picture name={articlePicture(article)} />
                      </span>
                      <h3 className={cn(styles.itemTitle, 'underline-offset-4 group-hover:underline')}>{article.title}</h3>
                    </Link>
                    <p>{article.description}</p>
                  </li>
                ))}
              </ul>
              <div className={styles.more}>
                <Link href="/writing" className={styles.button}>
                  Read all writing
                </Link>
              </div>
            </div>
          </section>
        )}

        <section className={styles.band} aria-labelledby="photography">
          <div className={cn(styles.inner, styles.photography)}>
            {largePhoto && (
              <Image
                src={largePhoto.url}
                alt={largePhoto.altDescription}
                width={1080}
                height={720}
                sizes="(min-width: 720px) 50vw, 100vw"
                className={styles.largePhoto}
              />
            )}
            <div className={styles.photographyText}>
              <h2 id="photography" className={styles.sectionTitle}>
                Photography
              </h2>
              <p>Street and travel photos, taken along the way.</p>
              <Link href="/photography" className={styles.button}>
                See the gallery
              </Link>
            </div>
            {smallPhoto && (
              <Image
                src={smallPhoto.url}
                alt={smallPhoto.altDescription}
                width={640}
                height={512}
                sizes="(min-width: 720px) 25vw, 50vw"
                className={styles.smallPhoto}
              />
            )}
          </div>
        </section>
      </main>

      <footer className={styles.page}>
        <div className={styles.band}>
          <div className={cn(styles.inner, styles.contact)}>
            <p className={styles.claim}>Working on something with data? Let’s talk.</p>
            <div className={styles.buttons}>
              <a href={LINKEDIN_URL} className={cn(styles.button, styles.primary)} {...external}>
                Contact me on LinkedIn
              </a>
              <a href={PLAIN_TEXT_PATH} className={styles.button}>
                Read this page as plain text
              </a>
            </div>
          </div>
        </div>
        <div className={styles.band}>
          <div className={cn(styles.inner, styles.end)} />
        </div>
      </footer>
    </div>
  )
}

function Experience({ work }: { work: Work }) {
  const { years, bars, rows } = timeline(work.experience, new Date().getFullYear())
  const across = (n: number) => `${(n / years.length) * 100}%`
  const stack = work.stack.filter(({ group }) => group === 'Data' || group === 'Cloud')
  const facts = [
    ...stack.map(({ group, items }) => ({ label: group, value: items.slice(0, 5).join(', ') })),
    ...work.education.slice(0, 1).map(({ degree, school }) => ({ label: 'Education', value: `${degree}, ${school}` })),
    ...work.certifications.slice(0, 1).map((certification) => ({ label: 'Certification', value: certification })),
  ]

  return (
    <section id="experience" className={styles.band} aria-labelledby="experience-title">
      <div className={styles.inner}>
        <h2 id="experience-title" className={styles.sectionTitle}>
          Experience
        </h2>
        {/* The list below says the same in words. */}
        <div className={styles.timeline} style={{ '--rows': rows } as React.CSSProperties} aria-hidden>
          {years.map((year, i) => (
            <span key={year} className={styles.year} style={{ left: across(i) }}>
              {year}
            </span>
          ))}
          {bars.map(({ label, start, end, added, current, earlier, row }) => (
            <span
              key={`${label}-${start}`}
              className={cn(styles.bar, earlier && styles.earlierBar, current && styles.currentBar, added && styles.addedBar)}
              style={{ left: across(start - years[0]), width: across(end - start), top: 44 + row * 48 }}
            >
              {added ? `+ ${label}` : label}
            </span>
          ))}
        </div>
        <ol className={styles.columns}>
          {work.experience.map(({ role, company, period, outcome, addedRoles }, i) => (
            <li
              key={`${role}-${period}`}
              className={cn(styles.cell, styles.job, addedRoles.length > 0 && styles.jobWithRoles)}
              style={{ '--order': -i } as React.CSSProperties}
            >
              <h3 className={styles.itemTitle}>{role}</h3>
              <p className={styles.when}>
                {company}
                <br />
                {period}
              </p>
              <p>{outcome}</p>
              {addedRoles.length > 0 && (
                <ul className={styles.addedRoles}>
                  {addedRoles.map((added) => (
                    <li key={added.role}>
                      <h4>Also {added.role}</h4>
                      <p className={styles.when}>{added.period}</p>
                      <p>{added.outcome}</p>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
        <dl className={cn(styles.columns, styles.facts)}>
          {facts.map(({ label, value }) => (
            <div key={label}>
              <dt className={styles.when}>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className={styles.more}>
          <Link href="/about" className={styles.button}>
            See all skills and education
          </Link>
        </div>
      </div>
    </section>
  )
}

function Projects({ projects }: { projects: Work['projects'] }) {
  const [lead, ...others] = projects
  return (
    <section id="projects" className={styles.band} aria-labelledby="projects-title">
      <div className={styles.inner}>
        <h2 id="projects-title" className={styles.sectionTitle}>
          Projects
        </h2>
        <article className={styles.lead}>
          <div className={styles.leadPicture}>
            <ProjectPicture picture={lead.picture} />
          </div>
          <div className={styles.cell}>
            <h3 className={styles.wideTitle}>{lead.title}</h3>
            <p>{lead.blurb}</p>
            <ProjectLinks project={lead} />
          </div>
        </article>
        <div className={styles.columns} style={{ '--columns': 2 } as React.CSSProperties}>
          {others.map((project) => (
            <article key={project.title} className={cn(styles.cell, styles.project)}>
              <div className={styles.shot}>
                <ProjectPicture picture={project.picture} />
              </div>
              <h3 className={styles.wideTitle}>{project.title}</h3>
              <p>{project.blurb}</p>
              <ProjectLinks project={project} />
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function ProjectPicture({ picture }: { picture: Work['projects'][number]['picture'] }) {
  if (picture !== 'house') return <Picture name={picture} />
  return <Image src={houseSnapshot} alt="The living room of a pixel-art house" sizes="1200px" className={styles.houseShot} />
}

function ProjectLinks({ project }: { project: Work['projects'][number] }) {
  return (
    <div className={styles.buttons}>
      {project.siteUrl && (
        <a href={project.siteUrl} className={cn(styles.button, styles.primary)} {...external}>
          Visit {new URL(project.siteUrl).hostname}
        </a>
      )}
      <Link href={project.href} className={styles.button}>
        {project.linkLabel || 'Read more'}
      </Link>
    </div>
  )
}
