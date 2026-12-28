import Link from 'next/link'
import { Picture } from '@/components/landing/pictures'
import landing from '@/components/landing/landing.module.css'
import { getPublishedArticles } from '@/lib/articles'
import { getProjects } from '@/lib/projects'
import { cn } from '@/lib/utils'
import { getProjectExtras } from '@/lib/work'
import type { Metadata } from 'next'
import { buildOpenGraphMetadata } from '@/lib/site-config'
import { EmptyState } from '@/components/ui/empty-state'
import { ArticleListItem } from '@/components/writing/article-list-item'
import { HouseOverlay } from '@/components/house/house-overlay'
import { InHouse, OnSite, PageSection } from '@/components/house/look'
import { Bookshelf, articleHref } from '@/components/house/writing-centerpieces'

const description = 'How the side projects are built, one article at a time.'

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
  const [articles, projects, extras] = await Promise.all([getPublishedArticles(), getProjects(), getProjectExtras()])
  const projectTitles = new Map(projects.map((project) => [project.slug, project.title]))
  const shelvedProjects = projects.map((project) => ({
    ...project,
    picture: extras.get(project.slug)?.picture,
    parts: articles.filter((article) => article.project === project.slug).length,
  }))

  return (
    <HouseOverlay
      eyebrow="Study · Bookshelves"
      title="Writing"
      intro={
        <>
          <InHouse>
            <p className="mb-5 text-(--quiet)">What I&rsquo;m cooking. Pull a binder off the shelf, or pick up the latest.</p>
          </InHouse>
          <OnSite>
            <p>{description}</p>
          </OnSite>
        </>
      }
    >
      <InHouse>
        <Bookshelf projects={shelvedProjects} articles={articles.slice(0, 12)} />
      </InHouse>
      <OnSite>
        <PageSection title="Projects" flush>
          <div className={cn(landing.columns, landing.otherProjects)}>
            {shelvedProjects.map(({ slug, title, description, parts, picture }) => (
              <article key={slug} className={cn(landing.cell, landing.project)}>
                {picture && (
                  <div className={landing.shot}>
                    <Picture name={picture} />
                  </div>
                )}
                <h3 className={landing.wideTitle}>
                  <Link href={`/writing/projects/${slug}`} className="underline-offset-4 hover:underline">
                    {title}
                  </Link>
                </h3>
                <p>{description}</p>
                <p className={landing.when}>
                  {parts} {parts === 1 ? 'article' : 'articles'}
                </p>
              </article>
            ))}
          </div>
        </PageSection>
      </OnSite>

      {articles.length > 0 ? (
        <PageSection title="All articles" flush>
          <ul className="mt-6 space-y-10 site:mt-0 site:space-y-0">
            {articles.map((article) => (
              <ArticleListItem
                key={article.slug}
                href={articleHref(article)}
                title={article.title}
                publishedAt={article.publishedAt}
                description={article.description}
                project={
                  article.project
                    ? {
                        slug: article.project,
                        title: projectTitles.get(article.project) ?? article.project,
                      }
                    : null
                }
              />
            ))}
          </ul>
        </PageSection>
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
