import Link from 'next/link'
import type { Metadata } from 'next'
import { HouseOverlay } from '@/components/house/house-overlay'
import { InHouse, OnSite, PageSection } from '@/components/house/look'
import { Bookshelf, articleHref } from '@/components/house/writing-centerpieces'
import { ArticleListItem } from '@/components/writing/article-list-item'
import { ChangelogList } from '@/components/writing/changelog-list'
import { getPublishedArticles } from '@/lib/articles'
import { getChangelog } from '@/lib/changelog'
import { getProjects } from '@/lib/projects'
import { buildOpenGraphMetadata, CHANGELOG_PATH } from '@/lib/site-config'

const description = 'How each project works today, one guide per project. The chapters change when the projects do.'

export const metadata: Metadata = {
  title: 'Guides',
  description,
  ...buildOpenGraphMetadata({ type: 'website', title: 'Guides', description, url: '/writing' }),
}

export default async function GuidesPage() {
  const [articles, projects, changelog] = await Promise.all([getPublishedArticles(), getProjects(), getChangelog()])
  const guides = projects
    .map((project) => ({ ...project, chapters: articles.filter((article) => article.project === project.slug) }))
    .filter(({ chapters }) => chapters.length > 0)
  const latest = [...articles].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 12)

  return (
    <HouseOverlay
      eyebrow="Study · Bookshelves"
      title="Guides"
      intro={
        <>
          <InHouse>
            <p className="mb-5 text-(--quiet)">Pull a binder off the shelf for a project’s guide, or pick up the latest chapter.</p>
          </InHouse>
          <OnSite>
            <p>{description} Written with AI.</p>
          </OnSite>
        </>
      }
    >
      <InHouse>
        <Bookshelf projects={guides.map((guide) => ({ ...guide, parts: guide.chapters.length }))} articles={latest} />
      </InHouse>
      {guides.map(({ slug, title, chapters }) => (
        <PageSection
          key={slug}
          title={
            <Link href={`/writing/projects/${slug}`} className="underline-offset-4 hover:underline">
              {title}
            </Link>
          }
          label={title}
          flush
        >
          <ul className="mt-6 space-y-10 site:mt-0 site:space-y-0">
            {chapters.map((chapter) => (
              <ArticleListItem key={chapter.slug} {...chapter} href={articleHref(chapter)} />
            ))}
          </ul>
        </PageSection>
      ))}
      {changelog.length > 0 && (
        <PageSection title="Latest changes">
          <ChangelogList weeks={changelog.slice(0, 1)} />
          <p className="mt-6">
            <Link href={CHANGELOG_PATH} className="font-semibold text-(--link) underline underline-offset-4">
              See the changelog
            </Link>
          </p>
        </PageSection>
      )}
    </HouseOverlay>
  )
}
