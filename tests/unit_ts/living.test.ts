import { describe, expect, test } from 'bun:test'
import { eventsIn, sceneFor } from '../../src/components/living/scene'
import { DISKS, PARTS } from '../../src/components/living/server-map'
import { addressOf, choiceAt, choose, SUBJECTS } from '../../src/components/living/views'
import { countEvents } from '../../src/lib/events'
import type { LivingData } from '../../src/lib/living'
import { pulseFrom } from '../../src/lib/pulse'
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
  events: {
    total: 3400,
    current: 700,
    added: 12,
    categories: [1100, 700, 500, 300, 250, 200, 150, 200].map((count, i) => ({ name: `Kind ${i}`, count })),
  },
}

describe('addresses', () => {
  test('every view has its own, which leads back to it', () => {
    const all = SUBJECTS.flatMap((subject) => subject.ways.map((way) => ({ subject, way })))
    expect(new Set(all.map(addressOf)).size).toBe(all.length)
    for (const choice of all) {
      const { pathname, searchParams } = new URL(addressOf(choice), 'https://example.com')
      expect(choiceAt(pathname, searchParams)).toEqual(choice)
    }
  })

  test('a project has its own page, and its old address still opens it', () => {
    expect(addressOf(choose('home-server'))).toBe('/projects/homelab')
    expect(choiceAt('/', new URLSearchParams('know=acultura-te&by=articles'))).toEqual(choose('acultura-te', 'step'))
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
        const { photos, dots, bars, nodes, labels } = sceneFor(view, data, width, height)
        const names = labels.map(({ x, y }) => [x, y])
        for (const [x, y] of [...names, ...(nodes ?? []), ...(photos ?? []), ...(bars ?? []), ...(view === 'step' || view === 'category' ? dots! : [])]) {
          expect(x).toBeWithin(-1, width + 1)
          expect(y).toBeWithin(-1, height + 1)
        }
        if (dots) expect(dots).toHaveLength(eventsIn(data))
      }
    })
  }

  test('on the map no photograph covers another', () => {
    const { photos } = sceneFor('place', data, 1200, 560)
    expect(new Set(photos!.map(([x, y]) => `${x},${y}`)).size).toBe(data.photos.length)
  })
})

test('the home server’s parts and their connections are all on the map, by name', () => {
  const { map, labels } = sceneFor('app', data, 1200, 360)
  const known = [...PARTS, DISKS].map(({ key }) => key)
  expect(labels.map(({ part }) => part)).toEqual(known)
  for (const end of map!.links.flatMap(({ ends }) => ends)) expect([...known, 'ring']).toContain(end)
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

describe('live data', () => {
  const current = {
    today: '2026-12-30',
    events: [
      { category: 'music', added: '2026-12-30' },
      { category: 'music', added: '2026-12-01' },
      { category: null, added: '2026-12-01' },
    ],
  }
  const past = [['id', 'slug', 'title', null, 'theatre', null, null, null], ['id', 'slug', 'title', null, 'other', null, null, null]]

  test('events are counted by category across current and ended ones', () => {
    expect(countEvents(current, { past })).toEqual({
      total: 5,
      current: 3,
      added: 1,
      categories: [
        { name: 'Music', count: 2 },
        { name: 'Theatre', count: 1 },
        { name: 'Everything else', count: 2 },
      ],
    })
  })

  test('small categories are counted together, and none is lost', () => {
    const events = Array.from({ length: 78 }, (_, i) => ({ category: `kind ${Math.floor(Math.sqrt(i * 2))}` }))
    const { total, categories } = countEvents({ events, today: '' }, { past: [] })!
    expect(categories).toHaveLength(8)
    expect(categories.reduce((sum, { count }) => sum + count, 0)).toBe(total)
  })

  test('files in another shape give no numbers', () => {
    expect(countEvents(null, { past })).toBeNull()
    expect(countEvents({ events: [] }, { past })).toBeNull()
    expect(countEvents(current, {})).toBeNull()
  })

  test('only a clear answer counts as the server being up or down', () => {
    expect(['up', 'late', 'down', 'new', undefined].map((status) => pulseFrom({ status }))).toEqual(['up', 'up', 'down', null, null])
    expect(pulseFrom(null)).toBeNull()
  })
})
