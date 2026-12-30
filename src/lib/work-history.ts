import type { Work } from './work'

/*
 * Reading the Work content's periods ("May 2021 – now") as stays at a company
 * and as bars on a timeline.
 */

type Job = Work['experience'][number]

/** Roles held in a row at one company, newest first, with the whole stay's period. */
export interface Employer {
  company: string
  /** From the first role's start to the latest role's end, e.g. "May 2021 – now". */
  period: string
  roles: Job[]
}

/** One bar: `start` and `end` in years, so May 2021 is 2021.33. */
export interface TimelineBar {
  label: string
  start: number
  end: number
  /** An added role, drawn in the last row: it can outlast the job it came with. */
  added: boolean
  /** A job at a previous company. */
  earlier: boolean
  current: boolean
  row: number
}

export interface Timeline {
  years: number[]
  bars: TimelineBar[]
  rows: number
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Either dash separates the dates, since a keyboard only has the short one. */
const periodDates = (period: string) => period.split(/[–-]/).map((date) => date.trim())
const periodStart = (period: string) => periodDates(period)[0]
const periodEnd = (period: string) => periodDates(period)[1] ?? periodStart(period)

/**
 * Groups consecutive roles at the same company (the Work content lists them
 * newest first), so a promotion doesn't read like a new job.
 */
export function employers(experience: Work['experience']): Employer[] {
  const groups: Employer[] = []
  for (const job of experience) {
    const last = groups.at(-1)
    if (last && job.company && last.company === job.company) last.roles.push(job)
    else groups.push({ company: job.company, period: job.period, roles: [job] })
  }
  return groups.map((group) => ({
    ...group,
    period: `${periodStart(group.roles.at(-1)!.period)} – ${periodEnd(group.roles[0].period)}`,
  }))
}

/** "May 2021" as 2021.33; null when it has no year, like "now". */
function toYears(date: string): number | null {
  const year = date.match(/\d{4}/)
  if (!year) return null
  const month = MONTHS.findIndex((name) => date.startsWith(name))
  return Number(year[0]) + Math.max(month, 0) / 12
}

const hasMonth = (date: string) => MONTHS.some((name) => date.startsWith(name))

/** The jobs as bars, oldest first, one row each, with every added role sharing the last row. */
export function timeline(experience: Work['experience'], thisYear: number): Timeline {
  const endOfTime = thisYear + 1
  const oldestFirst = [...experience].reverse()
  const employer = experience[0]?.company
  const bars: TimelineBar[] = []
  let row = 0
  oldestFirst.forEach((job, i) => {
    const start = toYears(periodStart(job.period))
    if (start === null) return
    const endDate = periodEnd(job.period)
    let end = toYears(endDate) ?? endOfTime
    // An end with no month runs up to the next job, when that starts the same year.
    if (!hasMonth(endDate) && end < endOfTime) {
      const next = oldestFirst[i + 1] && toYears(periodStart(oldestFirst[i + 1].period))
      end = next && Math.floor(next) === end ? next : end + 1
    }
    bars.push({ label: job.role, start, end, added: false, earlier: job.company !== employer, current: job.current, row: row++ })
  })
  const addedBars = oldestFirst
    .flatMap((job) => job.addedRoles)
    .flatMap(({ role, period }): TimelineBar[] => {
      const start = toYears(periodStart(period))
      if (start === null) return []
      const end = toYears(periodEnd(period)) ?? endOfTime
      return [{ label: role, start, end, added: true, earlier: false, current: false, row }]
    })
  if (addedBars.length > 0) row++
  bars.push(...addedBars)
  const firstYear = Math.floor(Math.min(thisYear, ...bars.map(({ start }) => start)))
  return { years: Array.from({ length: endOfTime - firstYear }, (_, i) => firstYear + i), bars, rows: row }
}

export interface SkillSpan {
  name: string
  start: number
  end: number
  /** The roles it was a main skill in, as indexes. */
  roles: number[]
}

/**
 * Each role's tags as spans of time, by start date. A tag also counts for the
 * roles next to it whose outcome names it, so AWS runs through both.
 */
export function skillSpans(
  roles: { start: number; end: number; tags: readonly string[]; outcome: string; added: boolean }[],
): SkillSpan[] {
  const names = [...new Set(roles.flatMap(({ tags }) => tags))]
  return names
    .map((name) => {
      const used = roles.flatMap(({ tags, outcome, added }, i) =>
        !added && (tags.includes(name) || outcome.split(/[^\w-]+/).includes(name)) ? [i] : [],
      )
      return {
        name,
        roles: used,
        start: Math.min(...used.map((i) => roles[i].start)),
        end: Math.max(...used.map((i) => roles[i].end)),
      }
    })
    .sort((a, b) => a.start - b.start)
}
