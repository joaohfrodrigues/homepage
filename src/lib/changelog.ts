import { articleHref } from '@/components/house/writing-centerpieces'
import { getPublishedArticles } from './articles'
import { getProjects } from './projects'
import { reader } from './reader'

export interface ChangelogWeek {
  /** Its Monday, as YYYY-MM-DD. */
  week: string
  changes: { project: string; text: string; chapter: { title: string; href: string } | null }[]
}

/** What changed in the projects, newest week first. Weeks with nothing interesting have no entry. */
export async function getChangelog(): Promise<ChangelogWeek[]> {
  const [entries, projects, articles] = await Promise.all([
    reader.collections.changelog.all(),
    getProjects(),
    getPublishedArticles(),
  ])
  return entries
    .map(({ slug, entry }) => ({
      week: slug,
      changes: entry.changes.map(({ project, text, chapter }) => {
        const article = articles.find((item) => item.slug === chapter)
        return {
          project: projects.find((item) => item.slug === project)?.title ?? '',
          text,
          chapter: article ? { title: article.title, href: articleHref(article) } : null,
        }
      }),
    }))
    .sort((a, b) => b.week.localeCompare(a.week))
}
