import Link from 'next/link'
import { articleHref } from '@/components/house/writing-centerpieces'
import { ChangelogList } from '@/components/writing/changelog-list'
import type { ArticleSummary } from '@/lib/articles'
import { getChangelog } from '@/lib/changelog'
import { formatDate } from '@/lib/format-date'
import { getProjects } from '@/lib/projects'
import { CHANGELOG_PATH } from '@/lib/site-config'
import { cn } from '@/lib/utils'
import styles from './living.module.css'
import { More, Section } from './words'

/** What comes under the guides: each project's chapters, and the latest changes. */
export async function Guides({ articles }: { articles: ArticleSummary[] }) {
  const [projects, changelog] = await Promise.all([getProjects(), getChangelog()])
  return (
    <div id="story" className={cn(styles.words, styles.story)}>
      {projects.map(({ slug, title }) => {
        const own = articles.filter(({ project }) => project === slug)
        return (
          own.length > 0 && (
            <Section key={slug} title={title}>
              <Chapters articles={own} />
            </Section>
          )
        )
      })}
      {changelog.length > 0 && (
        <Section title="Latest changes">
          <ChangelogList weeks={changelog.slice(0, 1)} />
        </Section>
      )}
      <More>
        <Link href={CHANGELOG_PATH}>See the changelog</Link>
      </More>
    </div>
  )
}

/** A guide's chapters, with what each is about. */
export function Chapters({ articles }: { articles: ArticleSummary[] }) {
  return articles.map((article) => (
    <article key={article.slug}>
      <h3>
        <Link href={articleHref(article)}>{article.title}</Link>
      </h3>
      <p>{article.description}</p>
      <p className={styles.note}>
        {article.readingTime} min read, updated {formatDate(article.updatedAt)}
      </p>
    </article>
  ))
}
