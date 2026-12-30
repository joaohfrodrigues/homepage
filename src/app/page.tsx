import { ArrowDown, ArrowRight } from 'lucide-react'
import { getPublishedArticles } from '@/lib/articles'
import { ArticleListItem } from '@/components/writing/article-list-item'
import { articleHref } from '@/components/house/writing-centerpieces'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import portrait from '@/assets/portrait.jpg'
import houseSnapshot from '@/assets/og-image.png'
import { Motion } from '@/components/landing/motion'
import { Picture } from '@/components/landing/pictures'
import { ScrollControls } from '@/components/landing/scroll-controls'
import { HeroGraphic } from '@/components/landing/hero-graphic'
import styles from '@/components/landing/landing.module.css'
import { PersonJsonLd } from '@/components/person-jsonld'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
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

/** The two photos beside the gallery link: boats in Venice, and Mount Pico. */
const PHOTO_IDS = ['u8DwxjnviiA', 'bXTqi9Cm0k0']

const external = { target: '_blank', rel: 'noopener noreferrer' }

/** The front door: who João is, his work and projects, on one page (text in content/work.yaml). */
export default async function LandingPage() {
  const [work, articles] = await Promise.all([getWork(), getPublishedArticles()])
  const [largePhoto, smallPhoto] = getPhotosByIds(PHOTO_IDS)
  const [role, location] = work?.headline.split(' · ') ?? []
  const [firstName, lastName] = AUTHOR_NAME.split(' ')

  return (
    <div className="site min-h-screen">
      <PersonJsonLd work={work} />
      <SiteHeader cvUrl={work?.cvUrl} />
      <ScrollControls />
      <Motion />

      <main className={cn(styles.page, 'relative')}>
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
            <div className={cn(styles.cell, styles.introText)}>
              <div className="space-y-4">
                {work?.availability && <p className="font-semibold">{work.availability}</p>}
                <p className="text-xl font-bold">
                  {role}
                  {location && <span className={styles.location}>{location}</span>}
                </p>
                <p>{work?.summary}</p>
              </div>
              <div className={styles.buttons}>
                {work?.cvUrl && (
                  <a download href={work.cvUrl} className={cn(styles.button, styles.primary)}>
                    <span><span className="max-[370px]:sr-only">Download </span>CV</span> <ArrowDown aria-hidden size="1em" className="inline-block shrink-0 align-middle" />
                  </a>
                )}
                <a href={LINKEDIN_URL} className={styles.button} {...external}>
                  LinkedIn
                </a>
                <a href={GITHUB_URL} className={styles.button} {...external}>
                  GitHub
                </a>
              </div>
            </div>
            <HeroGraphic />
          </div>
        </section>

        {work && work.projects.length > 0 && <Projects projects={work.projects} />}
        {work && work.experience.length > 0 && <Experience work={work} />}

        {articles.length > 0 && (
          <section className={styles.band} aria-labelledby="latest">
            <div className={styles.inner}>
              <h2 className={styles.sectionTitle} id="latest">
                Latest writing
              </h2>
              <ul>
                {articles.slice(0, 3).map((article) => (
                  <ArticleListItem
                    key={article.slug}
                    title={article.title}
                    href={articleHref(article)}
                    publishedAt={article.publishedAt}
                  />
                ))}
              </ul>
              <div className={styles.more}>
                <Link className={styles.button} href="/writing">
                  All writing <ArrowRight aria-hidden size="1em" className="inline-block shrink-0 align-middle" />
                </Link>
              </div>
            </div>
          </section>
        )}

        <section className={styles.band} aria-labelledby="photography">
          <div className={cn(styles.inner, styles.photography)}>
            {largePhoto && (
              <Link
                href={'/photography/photo/' + largePhoto.id}
                aria-label={largePhoto.title || largePhoto.altDescription}
              >
                <Image
                  src={largePhoto.url}
                  alt={largePhoto.altDescription}
                  width={1080}
                  height={720}
                  sizes="(min-width: 720px) 50vw, 100vw"
                  data-animate="photo"
                  className={styles.largePhoto}
                />
              </Link>
            )}
            <div className={styles.photographyText}>
              <h2 id="photography" className={styles.sectionTitle}>
                Photography
              </h2>
              <p>Venice and Mount Pico, two stops in my street and travel photography.</p>
              <Link href="/photography" className={styles.button}>
                See the gallery
              </Link>
            </div>
            {smallPhoto && (
              <Link
                href={'/photography/photo/' + smallPhoto.id}
                aria-label={smallPhoto.title || smallPhoto.altDescription}
              >
                <Image
                  src={smallPhoto.url}
                  alt={smallPhoto.altDescription}
                  width={640}
                  height={512}
                  sizes="(min-width: 720px) 25vw, 100vw"
                  data-animate="photo"
                  className={styles.smallPhoto}
                />
              </Link>
            )}
          </div>
        </section>
      </main>

      <SiteFooter cvUrl={work?.cvUrl} email={work?.email} />
    </div>
  )
}

function Experience({ work }: { work: Work }) {
  const { years, bars, rows } = timeline(work.experience, new Date().getFullYear())
  const across = (n: number) => `${(n / years.length) * 100}%`

  return (
    <section id="experience" className={styles.band} aria-labelledby="experience-title">
      <div className={styles.inner}>
        <h2 id="experience-title" className={styles.sectionTitle}>
          Experience
        </h2>
        {/* The list below says the same in words. */}
        <div
          data-animate="timeline"
          className={styles.timeline}
          style={{ '--rows': rows } as React.CSSProperties}
          aria-hidden
        >
          {years.map((year, i) => (
            <span key={year} className={styles.year} style={{ left: across(i) }}>
              {year}
            </span>
          ))}
          {bars.map(({ label, start, end, added, current, earlier, row }) => (
            <span
              key={`${label}-${start}`}
              data-bar
              className={cn(
                styles.bar,
                earlier && styles.earlierBar,
                current && styles.currentBar,
                added && styles.addedBar,
              )}
              style={
                {
                  left: across(start - years[0]),
                  width: across(end - start),
                  '--row': row,
                } as React.CSSProperties
              }
            >
              {added ? `+ ${label}` : label}
            </span>
          ))}
        </div>
        <ol className={cn(styles.columns, styles.jobs)}>
          {work.experience.map(({ role, company, period, outcome, addedRoles, tags }, index) => (
            <li
              key={`${role}-${period}`}
              className={cn(styles.cell, styles.job)}
              style={{ '--timeline-order': -index } as React.CSSProperties}
            >
              <h3 className={styles.itemTitle}>{role}</h3>
              <p className={styles.when}>
                {company}
                <br />
                {period}
              </p>
              <Tags items={tags} />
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
        <div className={styles.more}>
          <Link href="/about" className="group inline-flex items-center gap-4">
            <Image src={portrait} width={64} height={64} alt="" className="size-16 object-cover" />
            <span>
              <span className="flex items-center gap-2 font-bold text-(--link) underline-offset-4 group-hover:underline">
                About João <ArrowRight size={20} aria-hidden />
              </span>
              <span className="text-base">Full experience, skills and education</span>
            </span>
          </Link>
        </div>
      </div>
    </section>
  )
}

function Tags({ items }: { items: readonly string[] }) {
  if (!items.length) return null
  return (
    <ul className={styles.tags}>
      {items.map(item => <li key={item}>{item}</li>)}
    </ul>
  )
}

function Projects({ projects }: { projects: Work['projects'] }) {
  const side = projects.find((project) => project.picture === 'house')
  return (
    <section id="projects" className={styles.band} aria-labelledby="projects-title">
      <div className={styles.inner}>
        <h2 id="projects-title" className={styles.sectionTitle}>
          Selected projects
        </h2>
        <div className={cn(styles.columns, styles.otherProjects)}>
          {projects
            .filter((project) => project !== side)
            .map((project) => (
              <article key={project.title} className={cn(styles.cell, styles.project)}>
                <Link
                  href={project.href}
                  aria-label={project.title}
                  className={cn(styles.shot, project.picture === 'posters' && styles.posterShot)}
                >
                  <ProjectPicture picture={project.picture} />
                </Link>
                <h3 className={styles.wideTitle}>{project.title}</h3>
                <Tags items={project.tags} />
                <p className="grow">{project.blurb}</p>
                <ProjectLinks project={project} />
              </article>
            ))}
        </div>
        {side && (
          <article className={styles.sideProject}>
            <div className={styles.shot}>
              <ProjectPicture picture={side.picture} />
            </div>
            <div className={styles.cell}>
              <h3 className={styles.wideTitle}>{side.title}</h3>
              <p>{side.blurb}</p>
              <ProjectLinks project={side} />
            </div>
          </article>
        )}
      </div>
    </section>
  )
}

function ProjectPicture({ picture }: { picture: Work['projects'][number]['picture'] }) {
  if (picture !== 'house') return <Picture name={picture} />
  return (
    <Image src={houseSnapshot} alt="The living room of a pixel-art house" sizes="1200px" className={styles.houseShot} />
  )
}

function ProjectLinks({ project }: { project: Work['projects'][number] }) {
  return (
    <div className={styles.buttons}>
      <Link href={project.href} className={cn(styles.button, styles.primary)}>
        {project.linkLabel}
      </Link>
      {project.picture === 'house' && (
        <Link className={styles.button} href="/house">
          Play the game
        </Link>
      )}
    </div>
  )
}
