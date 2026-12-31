import { getProjects } from './projects'
import { reader } from './reader'

/** A chapter of a project's guide. */
export type ArticleSummary = {
  slug: string
  title: string
  publishedAt: string
  /** The last change a reader would notice; the publishing day if there was none. */
  updatedAt: string
  description: string
  project: string
  draft: boolean
  readingTime: number
}

export type ArticleDetail = ArticleSummary & {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  body: any[]
}

async function getAllEntries() {
  return reader.collections.articles.all({ resolveLinkedFiles: true })
}

function entryTitle(raw: unknown): string {
  if (typeof raw === 'string') return raw
  if (raw && typeof raw === 'object' && 'name' in raw) return (raw as { name: string }).name
  return ''
}

/** True once publishedAt (YYYY-MM-DD) has arrived — keeps future-dated entries hidden until then. */
function isPublished(publishedAt: string | null | undefined): boolean {
  if (!publishedAt) return false
  const today = new Date().toISOString().slice(0, 10)
  return publishedAt <= today
}

/** Every published chapter in reading order: guide by guide, then by chapter. */
export async function getPublishedArticles(): Promise<ArticleSummary[]> {
  const [entries, projects] = await Promise.all([getAllEntries(), getProjects()])
  const guide = new Map(projects.map(({ slug }, i) => [slug, i]))
  return entries
    .filter(({ entry }) => !entry.draft && isPublished(entry.publishedAt) && guide.has(entry.project ?? ''))
    .sort(
      (a, b) =>
        guide.get(a.entry.project!)! - guide.get(b.entry.project!)! ||
        (a.entry.chapter ?? Infinity) - (b.entry.chapter ?? Infinity)
    )
    .map((e) => ({
      slug: e.slug,
      title: entryTitle(e.entry.title),
      publishedAt: e.entry.publishedAt ?? '',
      updatedAt: e.entry.updatedAt ?? e.entry.publishedAt ?? '',
      description: e.entry.description,
      project: e.entry.project ?? '',
      draft: e.entry.draft,
      readingTime: minutesToRead(e.entry.body as NodeLike[]),
    }))
}

export async function getProjectArticles(projectSlug: string): Promise<ArticleSummary[]> {
  const articles = await getPublishedArticles()
  return articles.filter((a) => a.project === projectSlug)
}

async function getArticle(slug: string): Promise<ArticleDetail | null> {
  const entry = await reader.collections.articles.read(slug, { resolveLinkedFiles: true })
  if (!entry) return null

  const body = entry.body as unknown[]
  return {
    slug,
    title: entryTitle(entry.title),
    publishedAt: entry.publishedAt ?? '',
    updatedAt: entry.updatedAt ?? entry.publishedAt ?? '',
    description: entry.description,
    project: entry.project ?? '',
    draft: entry.draft,
    body,
    readingTime: minutesToRead(body as NodeLike[]),
  }
}

/** A project article page: published, and owned by the given project. */
export async function getProjectArticle(
  projectSlug: string,
  slug: string
): Promise<ArticleDetail | null> {
  const article = await getArticle(slug)
  if (
    !article ||
    article.draft ||
    article.project !== projectSlug ||
    !isPublished(article.publishedAt)
  )
    return null
  return article
}

/** The chapters before and after one, in its guide. */
export async function getAdjacentArticles(slug: string, projectSlug: string) {
  const chapters = await getProjectArticles(projectSlug)
  const at = chapters.findIndex((a) => a.slug === slug)
  return { prev: chapters[at - 1] ?? null, next: chapters[at + 1] ?? null }
}

type NodeLike = { text?: string; children?: NodeLike[] }

function extractText(nodes: NodeLike[]): string {
  return nodes
    .map((n) => (n.text ?? '') + (n.children ? extractText(n.children) : ''))
    .join(' ')
}

function minutesToRead(body: NodeLike[]) {
  const words = extractText(body).split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
}
