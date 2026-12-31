import { notFound } from 'next/navigation'
import { getAllProjectSlugs, getProject } from '@/lib/projects'
import { getProjectArticles } from '@/lib/articles'
import { ArticleBody } from '@/components/article-body'
import { buildOpenGraphMetadata } from '@/lib/site-config'
import type { Metadata } from 'next'
import { Section } from '@/components/site-page'
import { Chapters } from '@/components/living/guides'
import { SubjectLink } from '@/components/living/subject-link'
import { SUBJECTS } from '@/components/living/views'
import { More } from '@/components/living/words'
import { ArticleListItem } from '@/components/writing/article-list-item'
import { HouseOverlay } from '@/components/house/house-overlay'
import { InHouse, OnSite, PageSection } from '@/components/house/look'
import { articleHref, DeskTerminal } from '@/components/house/writing-centerpieces'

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
  const [project, articles] = await Promise.all([getProject(projectSlug), getProjectArticles(projectSlug)])

  if (!project) notFound()

  const subject = SUBJECTS.find((item) => item.project === projectSlug)
  const hasBody = (project.body as unknown[]).length > 0

  return (
    <HouseOverlay
      title={project.title}
      back={{ href: '/writing', label: 'Bookshelves' }}
      trail={[{ href: '/writing', label: 'Guides' }]}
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
        <PageSection title="Chapters">
          {articles.length === 0 ? (
            <p className="text-(--quiet)">No chapters yet.</p>
          ) : (
            <ul className="mt-6 space-y-8">
              {articles.map((article) => (
                <ArticleListItem key={article.slug} {...article} href={articleHref(article)} />
              ))}
            </ul>
          )}
        </PageSection>
      </InHouse>
      <OnSite>
        {hasBody && (
          <Section title="About it">
            <ArticleBody document={project.body} />
          </Section>
        )}
        <Section title="Chapters">{articles.length > 0 ? <Chapters articles={articles} /> : <p>No chapters yet.</p>}</Section>
        {subject && (
          <More>
            <SubjectLink subject={subject.key}>See {subject.label} drawn from data</SubjectLink>
          </More>
        )}
      </OnSite>
    </HouseOverlay>
  )
}
