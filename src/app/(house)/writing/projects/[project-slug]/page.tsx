import { notFound } from 'next/navigation'
import { getAllProjectSlugs, getProject } from '@/lib/projects'
import { getProjectArticles } from '@/lib/articles'
import { ArticleBody } from '@/components/article-body'
import { cn } from '@/lib/utils'
import { getProjectExtras } from '@/lib/work'
import { buildOpenGraphMetadata } from '@/lib/site-config'
import type { Metadata } from 'next'
import landing from '@/components/landing/landing.module.css'
import { Picture } from '@/components/landing/pictures'
import { ArticleListItem } from '@/components/writing/article-list-item'
import { HouseOverlay } from '@/components/house/house-overlay'
import { Band, InHouse, OnSite, PageSection } from '@/components/house/look'
import { DeskTerminal } from '@/components/house/writing-centerpieces'

export async function generateStaticParams() {
  const slugs = await getAllProjectSlugs()
  return slugs.map((slug) => ({ 'project-slug': slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ 'project-slug': string }>
}): Promise<Metadata> {
  const { 'project-slug': projectSlug } = await params
  const project = await getProject(projectSlug)
  if (!project) return {}
  return {
    title: project.title,
    description: project.description,
    ...buildOpenGraphMetadata({
      type: 'website',
      title: project.title,
      description: project.description,
      image: project.coverImage,
      url: `/writing/projects/${projectSlug}`,
    }),
  }
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ 'project-slug': string }>
}) {
  const { 'project-slug': projectSlug } = await params
  const [project, articles, extras] = await Promise.all([
    getProject(projectSlug),
    getProjectArticles(projectSlug),
    getProjectExtras(),
  ])

  if (!project) notFound()

  const { picture, siteUrl } = extras.get(projectSlug) ?? {}
  const hasBody = (project.body as unknown[]).length > 0

  return (
    <HouseOverlay
      title={project.title}
      back={{ href: '/writing', label: 'Bookshelves' }}
      trail={[{ href: '/writing', label: 'Writing' }]}
      intro={
        <OnSite>
          <p>{project.description}</p>
        </OnSite>
      }
    >
      <InHouse>
        <DeskTerminal project={project} articles={articles} />
        {hasBody && (
          <div className="mt-8 prose-sm">
            <ArticleBody document={project.body} />
          </div>
        )}
      </InHouse>
      <OnSite>
        <Band className={cn(picture && landing.lead)}>
          {picture && (
            <div className={landing.leadPicture}>
              <Picture name={picture} />
            </div>
          )}
          <div className={landing.cell}>
            {hasBody && <ArticleBody document={project.body} />}
            {siteUrl && (
              <a href={siteUrl} className={cn(landing.button, landing.primary)} target="_blank" rel="noopener noreferrer">
                Visit {new URL(siteUrl).hostname}
              </a>
            )}
          </div>
        </Band>
      </OnSite>

      <PageSection title="Articles" flush={articles.length > 0}>
        {articles.length === 0 ? (
          <p className="text-(--quiet)">No articles yet.</p>
        ) : (
          <ul className="mt-6 space-y-8 site:mt-0 site:space-y-0">
            {articles.map((article) => (
              <ArticleListItem
                key={article.slug}
                href={`/writing/projects/${projectSlug}/${article.slug}`}
                title={article.title}
                publishedAt={article.publishedAt}
                description={article.description}
              />
            ))}
          </ul>
        )}
      </PageSection>
    </HouseOverlay>
  )
}
