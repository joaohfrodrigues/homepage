import type { MetadataRoute } from 'next'
import { SUBJECTS } from '@/components/living/views'
import { articleHref } from '@/components/house/writing-centerpieces'
import { getPublishedArticles } from '@/lib/articles'
import { CHANGELOG_PATH, SITE_URL } from '@/lib/site-config'
import { getAllCollections } from '@/lib/photos'
import { getAllProjectSlugs } from '@/lib/projects'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [collections, projectSlugs, articles] = await Promise.all([
    getAllCollections(),
    getAllProjectSlugs(),
    getPublishedArticles(),
  ])

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/house`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/photography`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/writing`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}${CHANGELOG_PATH}`, changeFrequency: 'weekly', priority: 0.5 },
  ]

  const collectionRoutes: MetadataRoute.Sitemap = collections.map((c) => ({
    url: `${SITE_URL}/photography/${c.slug}`,
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  const projectRoutes: MetadataRoute.Sitemap = projectSlugs.map((slug) => ({
    url: `${SITE_URL}/writing/projects/${slug}`,
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  const chapterRoutes: MetadataRoute.Sitemap = articles.map((article) => ({
    url: `${SITE_URL}${articleHref(article)}`,
    lastModified: article.updatedAt,
    priority: 0.6,
  }))

  return [
    ...staticRoutes,
    ...SUBJECTS.flatMap(({ slug }) => (slug ? [{ url: `${SITE_URL}/projects/${slug}`, priority: 0.8 }] : [])),
    ...collectionRoutes,
    ...projectRoutes,
    ...chapterRoutes,
  ]
}
