import Link from 'next/link'
import { getPublishedArticles } from '@/lib/articles'
import { getProjects } from '@/lib/projects'
import type { Metadata } from 'next'
import { buildOpenGraphMetadata } from '@/lib/site-config'
import { EmptyState } from '@/components/ui/empty-state'
import { ArticleBrowser } from '@/components/writing/article-browser'
import { HouseOverlay } from '@/components/house/house-overlay'
import { InHouse, OnSite, Band } from '@/components/house/look'
import { Bookshelf, articleHref } from '@/components/house/writing-centerpieces'

const description = 'Notes on data engineering, self-hosting and building things outside work.'

export const metadata: Metadata = {
  title: 'Writing',
  description,
  ...buildOpenGraphMetadata({
    type: 'website',
    title: 'Writing',
    description,
    url: '/writing',
  }),
}

export default async function WritingPage() {
  const [articles, projects] = await Promise.all([getPublishedArticles(), getProjects()])
  const projectTitles = new Map(projects.map((project) => [project.slug, project.title]))
  const shelvedProjects = projects.map((project) => ({
    ...project,
    parts: articles.filter((article) => article.project === project.slug).length,
  }))

  return (
    <HouseOverlay
      eyebrow="Study · Bookshelves"
      title="Writing"
      intro={
        <>
          <InHouse>
            <p className="mb-5 text-(--quiet)">
              What I&rsquo;m cooking. Pull a binder off the shelf, or pick up the latest.
            </p>
          </InHouse>
          <OnSite>
            <p>{description} Written with AI.</p>
          </OnSite>
        </>
      }
    >
      <InHouse>
        <Bookshelf projects={shelvedProjects} articles={articles.slice(0, 12)} />
      </InHouse>
      {articles.length > 0 ? (
        <Band>
          <section aria-label="All articles">
            <ArticleBrowser
              items={articles.map((article) => ({
                href: articleHref(article),
                title: article.title,
                publishedAt: article.publishedAt,
                readingTime: article.readingTime,
                description: article.description,
                project: article.project
                  ? {
                      slug: article.project,
                      title: projectTitles.get(article.project) ?? article.project,
                    }
                  : null,
              }))}
            />
          </section>
        </Band>
      ) : (
        <EmptyState message="No articles yet." />
      )}

      <InHouse>
        {projects.length > 0 && (
          <section className="mt-12 border-t-4 border-[#2a2233] pt-6" aria-label="Projects">
            <h2 className="font-pixel mb-4 text-xl">Projects</h2>
            <ul className="flex flex-wrap gap-3">
              {projects.map((project) => (
                <li key={project.slug}>
                  <Link
                    href={`/writing/projects/${project.slug}`}
                    className="group inline-flex items-center gap-2 border-2 border-[#2a2233] px-4 py-2 hover:bg-(--wash)"
                  >
                    <span className="text-sm font-medium group-hover:underline underline-offset-4">
                      {project.title}
                    </span>
                    {project.status === 'archived' && <span className="text-xs text-(--quiet)">Archived</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </InHouse>
    </HouseOverlay>
  )
}
