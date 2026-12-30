import 'server-only'
import { articleHref } from '@/components/house/writing-centerpieces'
import { getPublishedArticles } from './articles'
import { getEventCounts, type EventCounts } from './events'
import { getPhotoMarks, type PhotoMark } from './photos'
import type { Work } from './work'
import { skillSpans, timeline, type SkillSpan } from './work-history'

interface LivingRole {
  role: string
  company: string
  period: string
  outcome: string
  /** In years, so May 2021 is 2021.33. */
  start: number
  end: number
  added: boolean
}

/** What the living page (src/components/living/) draws, from the site's own content. */
export interface LivingData {
  /** By start date. */
  roles: LivingRole[]
  skills: SkillSpan[]
  /** The first job's start, and the end of this year. */
  span: [number, number]
  /** Brightest first. */
  photos: PhotoMark[]
  articles: { title: string; href: string; minutes: number; project: string }[]
  /** Null when Acultura-te's files can't be read. */
  events: EventCounts | null
}

export async function getLivingData(work: Work | null): Promise<LivingData> {
  const [articles, events] = await Promise.all([getPublishedArticles(), getEventCounts()])
  const experience = work?.experience ?? []
  const jobs = experience.flatMap((job) => [
    { ...job, added: false },
    ...job.addedRoles.map((added) => ({ ...added, company: job.company, added: true })),
  ])
  const bars = timeline(experience, new Date().getFullYear())
  const roles = bars
    .flatMap(({ label, start, end, added }) => {
      const job = jobs.find((item) => item.role === label && item.added === added)
      return job ? [{ role: label, company: job.company, period: job.period, outcome: job.outcome, start, end, added }] : []
    })
    .sort((a, b) => a.start - b.start)
  return {
    roles,
    skills: skillSpans(
      roles.map(({ role, start, end, outcome, added }) => ({
        start,
        end,
        outcome,
        tags: added ? [] : (experience.find((job) => job.role === role)?.tags ?? []),
        added,
      })),
    ),
    span: [Math.min(...roles.map(({ start }) => start)), Math.max(...roles.map(({ end }) => end))],
    photos: getPhotoMarks(),
    articles: articles.map((article) => ({
      title: article.title,
      href: articleHref(article),
      minutes: article.readingTime,
      project: article.project,
    })),
    events,
  }
}
