import Image from 'next/image'
import Link from 'next/link'
import house from '@/assets/og-image.png'
import { ArticleFigure } from '@/components/article-figure'
import { articleHref } from '@/components/house/writing-centerpieces'
import { ImportFlow } from '@/components/landing/import-flow'
import type { getPublishedArticles } from '@/lib/articles'
import { formatDate } from '@/lib/format-date'
import { CHANGELOG_PATH } from '@/lib/site-config'
import { cn } from '@/lib/utils'
import type { Work } from '@/lib/work'
import styles from './living.module.css'
import { DISKS, PARTS, STEPS as REQUEST } from './server-map'
import { SubjectLink } from './subject-link'
import type { Subject } from './views'
import { Section } from './words'

/** Each project's steps, in the order its view shows them. */
const STEPS: Record<string, [title: string, text: string][]> = {
  'acultura-te': [
    [
      'Collect',
      'Lisbon’s venues, ticket sellers and municipal calendars all publish different listings. Every morning a Raspberry Pi triggers the import on GitHub Actions.',
    ],
    ['Merge', 'A show can appear on several sites. The pipeline uses rules to match records and standardise dates.'],
    [
      'Enrich',
      'A language model handles the listings that rules can’t read, fills gaps and translates, keeping the daily job within free hosting limits.',
    ],
    [
      'Rank',
      'The website reads from Supabase. Saving, liking or dismissing an event changes which events a visitor sees first.',
    ],
  ],
  'home-server': [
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
  house: [
    [
      'Explore',
      'Walk around a Lisbon flat in the browser. The camera opens the photography, and the bookshelves lead to the guides.',
    ],
    [
      'Draw',
      'Most of the furniture is drawn in code, and Phaser runs the game. Next.js serves the same guides and photography outside the house.',
    ],
    [
      'Update',
      'A daily Python job brings in new photographs. The light, the weather and the seasons in the flat follow the real ones in Lisbon.',
    ],
  ],
}

const TITLES: Record<string, string> = {
  'acultura-te': 'How it works',
  'home-server': 'How it runs',
  house: 'How it is made',
}

interface Props {
  subject: Subject
  project: Work['projects'][number]
  articles: Awaited<ReturnType<typeof getPublishedArticles>>
}

/** A project in words, under its view: its steps, a picture of how it fits together and its guide. */
export function Story({ subject, project, articles }: Props) {
  const own = articles.filter((article) => article.project === subject.project)
  return (
    <div id="story" className={cn(styles.words, styles.story)}>
      <Section title={TITLES[subject.key]}>
        <p>{project.blurb}</p>
        <ol className={styles.steps}>
          {STEPS[subject.key].map(([title, text]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
        <p className={styles.note}>{project.tags.join(', ')}</p>
      </Section>
      {subject.key === 'home-server' && (
        <>
          <Section title="Some of its parts" wide>
            <p>
              A check goes round the apps every minute. If one stops, the server says so on Telegram and offers a button
              to restart it.
            </p>
            <dl className={styles.steps}>
              {[...PARTS, DISKS].map(({ key, name, text }) => (
                <div key={key}>
                  <dt>{name}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
          </Section>
          <Section title="The agent, one request at a time">
            <p>The agent proposes and ordinary code decides, so a wrong answer can’t break anything by itself.</p>
            <ol className={styles.steps}>
              {REQUEST.map(({ title, text }) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </Section>
        </>
      )}
      <Picture subject={subject.key} />
      {own.length > 0 && (
        <Section title="The guide">
          <p>Kept up to date as the project changes. Written with AI.</p>
          {own.map((article) => (
            <article key={article.slug}>
              <h3>
                <Link href={articleHref(article)}>{article.title}</Link>
              </h3>
              <p>{article.description}</p>
              <p className={styles.note}>
                {article.readingTime} min read, updated {formatDate(article.updatedAt)}
              </p>
            </article>
          ))}
        </Section>
      )}
      <Section title="More">
        <p className={styles.links}>
          {subject.key === 'acultura-te' && <SubjectLink subject="home-server">See the server that starts the import</SubjectLink>}
          {subject.key === 'home-server' && <SubjectLink subject="acultura-te">Follow the data into Acultura-te</SubjectLink>}
          <Link href={CHANGELOG_PATH}>See what changed lately</Link>
          <Link href="/#words">Read everything about João in words</Link>
        </p>
      </Section>
    </div>
  )
}

function Picture({ subject }: { subject: string }) {
  if (subject === 'acultura-te') {
    return (
      <Section title="How the parts connect" wide>
        <div>
          <ArticleFigure
            src="/images/articles/architecture-map.svg"
            alt="How the Pi, GitHub Actions, Supabase and the website work together"
            caption="Hover over or tap a component to highlight its connections."
          />
          <p className={styles.links}>
            <a href="/images/articles/architecture-map.svg">Open the full diagram</a>
          </p>
        </div>
      </Section>
    )
  }
  if (subject === 'home-server') {
    return (
      <Section title="How it starts the daily import" wide>
        <p>
          GitHub’s scheduler sometimes ran eight to ten hours late. The Pi now starts each job on time, while GitHub
          Actions handles the processing.
        </p>
        <ImportFlow />
      </Section>
    )
  }
  return (
    <Section title="What it looks like" wide>
      <Image src={house} alt="The pixel-art living room" />
    </Section>
  )
}
