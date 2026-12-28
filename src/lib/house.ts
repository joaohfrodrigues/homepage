import 'server-only'
import { getAllCollections } from './photos'
import { getWork } from './work'
import { HOUSE_PATH } from './site-config'
import { getPublishedArticles } from './articles'
import { getProjects } from './projects'
import type { WorkstationInfo } from '@/components/house/terminal-session'

/** Everything the house needs on the client, serialized once per layout render. */
export interface HouseData {
  /** The study workstation's terminal; null without the Work content. */
  workstation: WorkstationInfo | null
}

export async function getHouseData(): Promise<HouseData> {
  const [work, articles, projects] = await Promise.all([getWork(), getPublishedArticles(), getProjects()])
  const page = ({ slug, title }: { slug: string; title: string }) => ({ slug, title })
  return {
    workstation: work && {
      // The visitor is already in the house. "Home Server" lists as home-server/, like a folder.
      projects: work.projects.filter(({ href }) => href !== HOUSE_PATH).map(({ title, href }) => ({ name: title.toLowerCase().replace(/\s+/g, '-'), href })),
      writing: {
        projects: projects.map((project) => ({
          ...page(project),
          articles: articles.filter((article) => article.project === project.slug).map(page),
        })),
        articles: articles.filter((article) => !article.project).map(page),
      },
      albums: getAllCollections().map(page),
    },
  }
}
