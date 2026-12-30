import { ArticleFigure } from '@/components/article-figure'
import { ImportFlow } from '@/components/landing/import-flow'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ScrollControls } from '@/components/landing/scroll-controls'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { Picture } from '@/components/landing/pictures'
import { ArticleListItem } from '@/components/writing/article-list-item'
import { articleHref } from '@/components/house/writing-centerpieces'
import styles from '@/components/landing/landing.module.css'
import house from '@/assets/og-image.png'
import { getPublishedArticles } from '@/lib/articles'
import { getWork } from '@/lib/work'
import { buildOpenGraphMetadata } from '@/lib/site-config'

const details = {
  'acultura-te': {
    topic: 'acultura-te',
    steps: [
      [
        'Collect',
        'Lisbon’s venues, ticket sellers and municipal calendars all publish different listings. Every morning a Raspberry Pi triggers the import on GitHub Actions.',
      ],
      [
        'Clean',
        'A show can appear on several sites. The pipeline uses rules to match records and standardise dates. A language model handles the ambiguous listings, keeping the daily job within free hosting limits.',
      ],
      [
        'Rank',
        'The website reads from Supabase. Saving, liking or dismissing an event changes which events a visitor sees first.',
      ],
    ],
  },
  homelab: {
    topic: 'raspberry-pi',
    steps: [
      [
        'Access',
        'Immich, Nextcloud and Home Assistant run in Docker on an 8 GB Raspberry Pi 5. The apps and databases live on an NVMe SSD. Tailscale provides private access away from home.',
      ],
      [
        'Storage',
        'The server started with a single SSD. Two mirrored 12 TB drives now keep files available if one drive fails. An accidental deletion still affects both drives.',
      ],
      [
        'Recovery',
        'Nightly backups protect application data, with an encrypted copy off-site. The archives exclude the original photos and media, so those need a separate copy.',
      ],
    ],
  },
  house: {
    topic: '',
    steps: [
      [
        'Explore',
        'Walk around a Lisbon flat in the browser. The camera opens the photography, and the bookshelves lead to the articles.',
      ],
      [
        'Draw',
        'Most of the furniture is drawn in code, and Phaser runs the game. Next.js serves the same articles and photography outside the house.',
      ],
      [
        'Update',
        'A daily Python job brings in new photographs. The light, the weather and the seasons in the flat follow the real ones in Lisbon.',
      ],
    ],
  },
}

export function generateStaticParams() {
  return Object.keys(details).map((slug) => ({ slug }))
}

type Props = { params: Promise<{ slug: string }> }

async function loadProject(params: Props['params']) {
  const { slug } = await params
  const work = await getWork()
  const project = work?.projects.find((item) => item.href === '/projects/' + slug)
  if (!project || !work || !Object.hasOwn(details, slug)) notFound()
  return { work, project, slug, detail: details[slug as keyof typeof details] }
}

export async function generateMetadata({ params }: Props) {
  const {
    project: { title, blurb: description, href },
  } = await loadProject(params)
  return { title, description, ...buildOpenGraphMetadata({ type: 'website', title, description, url: href }) }
}

export default async function ProjectPage({ params }: Props) {
  const { work, project, slug, detail } = await loadProject(params)
  const articles = (await getPublishedArticles()).filter((article) =>
    detail.topic ? article.project === detail.topic : article.slug === 'how-this-site-works',
  )
  return (
    <div className="site min-h-screen">
      <SiteHeader headline={work.headline} cvUrl={work.cvUrl} />
      <ScrollControls />
      <main className={styles.page}>
        <div className={styles.band}>
          <div className={styles.inner}>
            <div className={styles.more}>
              <Link className="underline underline-offset-4" href="/#projects">
                <ArrowLeft aria-hidden size="1em" className="inline-block shrink-0 align-middle" /> Projects
              </Link>
            </div>
            <div className={styles.lead}>
              <div className={styles.leadPicture}>
                {project.picture === 'house' ? (
                  <Image loading="eager" src={house} alt="The pixel-art living room" />
                ) : (
                  <Picture name={project.picture} />
                )}
              </div>
              <div className={styles.cell}>
                <h1 className={styles.wideTitle}>{project.title}</h1>
                <p>{project.blurb}</p>
                <div className={styles.buttons}>
                  {project.siteUrl && (
                    <a className={styles.button} href={project.siteUrl}>
                      Visit Acultura-te{' '}
                      <ArrowUpRight aria-hidden size="1em" className="inline-block shrink-0 align-middle" />
                    </a>
                  )}
                  {slug === 'house' && (
                    <Link className={styles.button} href="/house">
                      Play the game
                    </Link>
                  )}
                  <a className={styles.button} href="#articles">
                    Read the articles{' '}
                    <ArrowDown aria-hidden size="1em" className="inline-block shrink-0 align-middle" />
                  </a>
                </div>
              </div>
            </div>
            <h2 className={styles.sectionTitle}>{slug === 'homelab' ? 'Inside the home server' : 'How it works'}</h2>
            <div className={styles.columns}>
              {detail.steps.map(([title, text]) => (
                <section key={title} className={styles.cell}>
                  <h3 className={styles.itemTitle}>{title}</h3>
                  <p>{text}</p>
                </section>
              ))}
            </div>
            {slug === 'acultura-te' && (
              <div className="border-t border-(--line) bg-white px-3 sm:px-8">
                <div className="mx-auto max-w-[940px]">
                  <ArticleFigure
                    src="/images/articles/architecture-map.svg"
                    alt="How the Pi, GitHub Actions, Supabase and the website work together"
                    caption="Hover over or tap a component to highlight its connections."
                  />
                  <a
                    className="mb-6 inline-flex min-h-11 items-center gap-2 underline"
                    href="/images/articles/architecture-map.svg"
                  >
                    Open full diagram <ArrowUpRight size={18} aria-hidden />
                  </a>
                </div>
              </div>
            )}
            {slug === 'homelab' && (
              <figure className={styles.more + ' flex-col gap-4'}>
                <figcaption className="font-bold">How the Pi starts the daily import</figcaption>
                <p>
                  GitHub’s scheduler sometimes ran eight to ten hours late. The Pi now starts each job on time, while
                  GitHub Actions handles the processing.
                </p>
                <ImportFlow />
              </figure>
            )}
            {detail.topic && (
              <div className={styles.more}>
                <Link
                  className={styles.button}
                  href={slug === 'homelab' ? '/projects/acultura-te' : '/projects/homelab'}
                >
                  {slug === 'homelab' ? 'Follow the data into Acultura-te' : 'See the Pi that starts the import'}{' '}
                  <ArrowRight aria-hidden size="1em" className="inline-block shrink-0 align-middle" />
                </Link>
              </div>
            )}
            <h2 className={styles.sectionTitle} id="articles">
              Related writing
            </h2>
            <ul>
              {articles.map((article) => (
                <ArticleListItem
                  key={article.slug}
                  href={articleHref(article)}
                  title={article.title}
                  publishedAt={article.publishedAt}
                  description={article.description}
                />
              ))}
            </ul>
          </div>
        </div>
      </main>
      <SiteFooter cvUrl={work.cvUrl} email={work.email} />
    </div>
  )
}
