import { PersonJsonLd } from '@/components/person-jsonld'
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
 * go by. Each subject has only its own words under it. The home page, each project's page, the
 * photography and the guides are this one page opened on a different subject, so moving between
 * them needs no loading. It goes inside a SiteFrame.
 */
export async function LivingPage({ opening }: { opening?: string }) {
  const [work, articles] = await Promise.all([getWork(), getPublishedArticles()])
  const data = await getLivingData(work)
  if (!work || data.roles.length === 0) return null
  const projects = SUBJECTS.flatMap((subject) => {
    const project = work.projects.find(({ href }) => href === subject.path)
    return project ? [[subject.key, <Story key={subject.key} subject={subject} project={project} articles={articles} />]] : []
  })

  return (
    <>
      <PersonJsonLd work={work} />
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
    </>
  )
}
