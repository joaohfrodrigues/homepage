import { describe, expect, test } from 'bun:test'
import { EVENTS, sceneFor } from '../../src/components/living/scene'
import { addressOf, choose, SUBJECTS } from '../../src/components/living/views'
import type { LivingData } from '../../src/lib/living'
import { skillSpans } from '../../src/lib/work-history'

const role = (name: string, start: number, end: number, added = false) => ({
  role: name,
  company: 'Somewhere',
  period: `${start} – ${end}`,
  outcome: '',
  start,
  end,
  added,
})

const data: LivingData = {
  roles: [role('Analyst', 2019, 2021), role('Engineer', 2021, 2027), role('Owner', 2025, 2027, true)],
  skills: [{ name: 'SQL', start: 2019, end: 2027, roles: [0, 1] }],
  span: [2019, 2027],
  photos: Array.from({ length: 60 }, (_, i) => ({
    id: String(i),
    image: '',
    alt: '',
    tint: 0,
    lat: i < 50 ? 41.9 : 0,
    lon: i < 50 ? 12.5 : 0,
    near: i < 50 ? 'Rome' : '',
    country: 'Italy',
  })),
  articles: [],
}

describe('addresses', () => {
  test('every view has its own, which leads back to it', () => {
    const all = SUBJECTS.flatMap((subject) => subject.ways.map((way) => ({ subject, way })))
    expect(new Set(all.map(addressOf)).size).toBe(all.length)
    for (const choice of all) {
      const params = new URL(addressOf(choice), 'https://example.com').searchParams
      expect(choose(params.get('know'), params.get('by'))).toEqual(choice)
    }
  })

  test('an unknown one opens the nearest view', () => {
    expect(choose('nobody', 'magic').way.key).toBe('heart')
    expect(choose('work', 'magic').way.key).toBe('skill')
  })
})

describe('scenes', () => {
  for (const [width, height] of [
    [1200, 560],
    [324, 400],
  ]) {
    test(`keep their marks on a ${width} by ${height} stage`, () => {
      for (const { view } of SUBJECTS.flatMap(({ ways }) => ways)) {
        const { photos, dots, bars } = sceneFor(view, data, width, height)
        for (const [x, y] of [...(photos ?? []), ...(bars ?? [])]) {
          expect(x).toBeWithin(-1, width + 1)
          expect(y).toBeWithin(-1, height + 1)
        }
        if (dots) expect(dots).toHaveLength(EVENTS)
      }
    })
  }

  test('on the map no photograph covers another', () => {
    const { photos } = sceneFor('place', data, 1200, 560)
    expect(new Set(photos!.map(([x, y]) => `${x},${y}`)).size).toBe(data.photos.length)
  })
})

test('a skill runs through every job that lists or names it, but not added roles', () => {
  const spans = skillSpans([
    { start: 2019, end: 2021, tags: ['Hive'], outcome: '', added: false },
    { start: 2021, end: 2024, tags: ['Glue'], outcome: 'A lakehouse on AWS.', added: false },
    { start: 2022, end: 2025, tags: [], outcome: 'Hive', added: true },
    { start: 2024, end: 2027, tags: ['AWS'], outcome: 'Pipelines on AWS', added: false },
  ])
  expect(spans).toEqual([
    { name: 'Hive', roles: [0], start: 2019, end: 2021 },
    { name: 'Glue', roles: [1], start: 2021, end: 2024 },
    { name: 'AWS', roles: [1, 3], start: 2021, end: 2027 },
  ])
})
