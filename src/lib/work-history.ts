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

const periodStart = (period: string) => period.split('–')[0].trim()
const periodEnd = (period: string) => (period.split('–')[1] ?? period).trim()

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
  // Roles tell the current employer's jobs apart; an earlier job is best known by its company.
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
    const earlier = job.company !== employer
    bars.push({
      label: earlier ? job.company : job.role,
      start,
      end,
      added: false,
      earlier,
      current: job.current,
      row: row++,
    })
  })
  const addedRoles = oldestFirst.flatMap((job) => job.addedRoles)
  for (const { role, period } of addedRoles) {
    const addedStart = toYears(periodStart(period))
    if (addedStart === null) continue
    bars.push({
      label: role,
      start: addedStart,
      end: toYears(periodEnd(period)) ?? endOfTime,
      added: true,
      earlier: false,
      current: false,
      row,
    })
  }
  if (addedRoles.length > 0) row++
  const firstYear = Math.floor(Math.min(thisYear, ...bars.map(({ start }) => start)))
  return {
    years: Array.from({ length: endOfTime - firstYear }, (_, i) => firstYear + i),
    bars,
    rows: row,
  }
}
