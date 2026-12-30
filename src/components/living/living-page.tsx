import { ScrollControls } from '@/components/landing/scroll-controls'
import { PersonJsonLd } from '@/components/person-jsonld'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { getPublishedArticles } from '@/lib/articles'
import { getLivingData } from '@/lib/living'
import { getWork } from '@/lib/work'
import { Living } from './living'
import { Story } from './story'
import { SUBJECTS } from './views'
import { Words } from './words'

/**
 * The living drawing and, under it, the same in words, which is what screen readers and AI agents
 * go by: a project's story, or everything about João. The home page and each project's page are
 * this one page opened on a different subject, so moving between them needs no loading.
 */
export async function LivingPage({ opening }: { opening?: string }) {
  const [work, articles] = await Promise.all([getWork(), getPublishedArticles()])
  const data = await getLivingData(work)
  const stories = Object.fromEntries(
    SUBJECTS.flatMap((subject) => {
      const project = subject.slug && work?.projects.find(({ href }) => href === `/projects/${subject.slug}`)
      if (!project) return []
      return [[subject.key, <Story key={subject.key} subject={subject} project={project} articles={articles} />]]
    }),
  )

  return (
    <div className="site min-h-screen">
      <PersonJsonLd work={work} />
      <ScrollControls />
      <SiteHeader home headline={work?.headline} cvUrl={work?.cvUrl} />
      <main>
        {work && data.roles.length > 0 && (
          <Living
            data={data}
            opening={opening}
            stories={stories}
            words={<Words work={work} articles={data.articles} photos={data.photos.length} events={data.events} />}
          />
        )}
      </main>
      <SiteFooter cvUrl={work?.cvUrl} email={work?.email} />
    </div>
  )
}
