import { ScrollControls } from '@/components/landing/scroll-controls'
import { PersonJsonLd } from '@/components/person-jsonld'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { getPublishedArticles } from '@/lib/articles'
import { getLivingData } from '@/lib/living'
import { getWork } from '@/lib/work'
import { Gallery } from './gallery'
import { Guides } from './guides'
import { Living } from './living'
import { Story } from './story'
import { SUBJECTS } from './views'
import { Words, WorkWords } from './words'

/**
 * The living drawing and, under it, the same in words, which is what screen readers and AI agents
 * go by. Each subject has only its own words under it. The home page and each project's page are
 * this one page opened on a different subject, so moving between them needs no loading.
 */
export async function LivingPage({ opening }: { opening?: string }) {
  const [work, articles] = await Promise.all([getWork(), getPublishedArticles()])
  const data = await getLivingData(work)
  const projects = SUBJECTS.flatMap((subject) => {
    const project = subject.slug && work?.projects.find(({ href }) => href === `/projects/${subject.slug}`)
    if (!project) return []
    return [[subject.key, <Story key={subject.key} subject={subject} project={project} articles={articles} />]]
  })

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
            stories={{
              ...Object.fromEntries(projects),
              joao: <Words work={work} articles={data.articles} photos={data.photos.length} events={data.events} />,
              work: <WorkWords work={work} />,
              photography: <Gallery />,
              guides: <Guides articles={articles} />,
            }}
          />
        )}
      </main>
      <SiteFooter cvUrl={work?.cvUrl} email={work?.email} />
    </div>
  )
}
