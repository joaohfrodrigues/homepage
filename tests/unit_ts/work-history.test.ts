/// <reference types="bun" />
import { describe, expect, test } from 'bun:test'
import { employers, timeline } from '../../src/lib/work-history'

const added = (role: string, period: string) => ({ role, period, outcome: '' })
const job = (
  role: string,
  company: string,
  period: string,
  current = false,
  addedRoles: ReturnType<typeof added>[] = [],
) => ({
  role,
  company,
  period,
  current,
  outcome: '',
  tags: [],
  addedRoles,
})

const EXPERIENCE = [
  job('Senior Data Engineer', 'Critical TechWorks', 'May 2024 – now', true, [added('Product Owner', 'Jul 2025 – now')]),
  job('Data Engineer', 'Critical TechWorks', 'May 2021 – May 2024', false, [added('Scrum Master', 'Jan 2022 – Jul 2025')]),
  job('Data Analyst', 'BNP Paribas', 'Nov 2019 – 2021'),
]

describe('Work history', () => {
  test('groups roles in a row at one company into one stay', () => {
    expect(employers(EXPERIENCE).map(({ company, period, roles }) => [company, period, roles.length])).toEqual([
      ['Critical TechWorks', 'May 2021 – now', 2],
      ['BNP Paribas', 'Nov 2019 – 2021', 1],
    ])
  })

  test('draws one row per job, oldest first, with added roles sharing the last row', () => {
    const { years, bars, rows } = timeline(EXPERIENCE, 2026)
    expect(years).toEqual([2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026])
    expect(rows).toBe(4)
    expect(bars.map(({ label, added, row }) => [label, added, row])).toEqual([
      ['Data Analyst', false, 0],
      ['Data Engineer', false, 1],
      ['Senior Data Engineer', false, 2],
      ['Scrum Master', true, 3],
      ['Product Owner', true, 3],
    ])
  })

  test('places dates by month, ends "now" at the end of the year', () => {
    const [bnp, engineer, senior] = timeline(EXPERIENCE, 2026).bars
    expect(bnp.start).toBeCloseTo(2019 + 10 / 12)
    expect(engineer.end).toBeCloseTo(2024 + 4 / 12)
    expect(senior.end).toBe(2027)
  })

  test('runs an end without a month up to the next job, or to the end of its year', () => {
    expect(timeline(EXPERIENCE, 2026).bars[0].end).toBeCloseTo(2021 + 4 / 12)
    expect(timeline([job('Analyst', 'BNP Paribas', '2019 – 2021')], 2026).bars[0].end).toBe(2022)
  })

  test('reads a period typed with a plain hyphen', () => {
    const [bar] = timeline([job('Analyst', 'BNP Paribas', 'May 2021 - now')], 2026).bars
    expect(bar.start).toBeCloseTo(2021 + 4 / 12)
    expect(bar.end).toBe(2027)
  })

  test('adds no row for an added role without a date', () => {
    expect(timeline([job('Engineer', 'Critical TechWorks', '2021 – now', true, [added('Scrum Master', '')])], 2026).rows).toBe(1)
  })
})
