import { FLOOR_PLAN, MAP_HEIGHT, MAP_WIDTH, ROOMS } from '@/game/layout'
import type { LivingData } from '@/lib/living'
import { agentMap, appsMap, type Node, type ServerMap } from './server-map'
import type { View } from './views'

/*
 * Where everything on the living page's canvas goes, for each view and size.
 * Pure geometry: engine.ts moves the marks between scenes and draws them.
 */

export type Square = [x: number, y: number, size: number]
export type Dot = [x: number, y: number]
export type Bar = [x: number, y: number, width: number, height: number]

export interface Label {
  x: number
  y: number
  text: string
  note?: string
  align?: 'left' | 'center' | 'right'
  /** The role this label opens. */
  role?: number
  /** The part of the home server this label is about. */
  part?: string
}

/** The body's measures: João's photography inside his work, with the projects around it. */
interface Body {
  x: number
  y: number
  /** Everything outside the photography scales with this. */
  unit: number
  photos: [inner: number, outer: number]
  work: { radius: number; width: number }
  added: { radius: number; width: number }
  acultura: { x: number; y: number; r: number }
  house: { orbit: number; angle: number; pixel: number }
}

export interface Scene {
  view: View
  width: number
  height: number
  phone: boolean
  body: Body
  /** How visible each kind of mark is, 0 or 1. */
  show: { body: number; photos: number; dots: number; bars: number; server: number; links: number; house: number }
  /** Null leaves the marks where they were, for a view that hides them. */
  photos: Square[] | null
  dots: Dot[] | null
  bars: Bar[] | null
  /** Per bar: the roles it belongs to, and whether it is an added role. */
  barInfo: { roles: number[]; added: boolean }[] | null
  /** x, y, scale, 0 (the body's core) to 1 (two disks), and how visible the day around it is. */
  server: number[] | null
  /** The home server's circles; null sends them back to their own circle around it. */
  nodes: Node[] | null
  /** What the views by app and by agent draw around the circles. */
  map: ServerMap | null
  /** x, y, tile size, and 1 (the small house) to 0 (the floor plan). */
  house: number[] | null
  labels: Label[]
}

/** One dot per event in Acultura-te, or about as many when the count can't be read. */
export const eventsIn = (data: LivingData) => data.events?.total ?? 3000
/** In the body, how many are already in the catalogue; the others are on their way in. */
const CATALOGUED = 1300
export const arrivingOf = (events: number) => Math.max(0, events - CATALOGUED)
/** Bars are matched one to one between scenes, so every scene has this many. */
const BARS = 14
const GOLDEN = Math.PI * (3 - Math.sqrt(5))

/** The same "random" numbers on every visit. */
export function seeded(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}

function bodyAt(width: number, height: number, phone: boolean): Body {
  // Drawn for a 1200 by 600 stage (360 by 400 on a phone), then scaled to fit.
  const unit = phone ? Math.min(width / 360, height / 400) : Math.min(width / 1200, height / 600)
  const left = (width - (phone ? 360 : 1200) * unit) / 2
  const at = (x: number, y: number) => ({ x: left + x * unit, y: y * unit })
  const by = (n: number) => n * unit
  return phone
    ? {
        ...at(152, 172),
        unit,
        photos: [by(30), by(90)],
        work: { radius: by(116), width: by(24) },
        added: { radius: by(137), width: by(9) },
        acultura: { ...at(312, 72), r: by(20) },
        house: { orbit: by(196), angle: 2.25, pixel: 2 },
      }
    : {
        ...at(640, 300),
        unit,
        photos: [by(46), by(148)],
        work: { radius: by(200), width: by(48) },
        added: { radius: by(241), width: by(16) },
        acultura: { ...at(958, 280), r: by(40) },
        house: { orbit: by(330), angle: 2.42, pixel: 3 },
      }
}

/** The photography as a sunflower's head, brightest in the middle. */
function sunflower(n: number, body: Body): Square[] {
  const [inner, outer] = body.photos
  return Array.from({ length: n }, (_, i) => {
    const r = Math.sqrt(inner ** 2 + ((outer ** 2 - inner ** 2) * (i + 0.5)) / n)
    const size = Math.sqrt((Math.PI * (outer ** 2 - inner ** 2)) / n) * (0.88 - 0.12 * (i / n))
    return [body.x + r * Math.cos(i * GOLDEN), body.y + r * Math.sin(i * GOLDEN), size]
  })
}

/** Events between the project and its catalogue: the arriving ones first, then the ones in order. */
function catalogue(events: number, { acultura, unit }: Body, phone: boolean): Dot[] {
  const [columns, gap, dx, dy] = phone ? [22, 3.1, -14, 168] : [44, 5, 20, 160]
  const arriving = arrivingOf(events)
  return Array.from({ length: events }, (_, i) => {
    if (i < arriving) return [acultura.x, acultura.y]
    const n = i - arriving
    return [
      acultura.x + (dx + (n % columns) * gap) * unit,
      acultura.y + (dy + Math.floor(n / columns) * gap) * unit,
    ]
  })
}

/** Acultura-te's four steps, a quarter of the events in each: loose, clustered, in rows, in order. */
function steps(events: number, width: number, height: number, phone: boolean): { dots: Dot[]; labels: Label[] } {
  const random = seeded(7)
  const loose = () => (random() + random() + random() - 1.5) / 1.5
  const across = phone ? 2 : 4
  const gap = phone ? 28 : 56
  const w = (width - gap * (across - 1)) / across
  const h = phone ? height / 2 - 44 : height - 110
  const corner = (step: number) => [(step % across) * (w + gap), 8 + Math.floor(step / across) * (h + 44)]
  const spread = phone ? 4 : 8
  const lines = Math.ceil(events / 4 / 30)
  const dots = Array.from({ length: events }, (_, i): Dot => {
    const step = i % 4
    const n = i >> 2
    const [x, y] = corner(step)
    if (step === 0) return [x + random() * w, y + random() * h]
    if (step === 1) {
      const m = n % 60
      return [
        x + w * (0.1 + 0.8 * ((m * 0.618) % 1)) + loose() * spread,
        y + h * (0.06 + (0.88 * m) / 60) + loose() * spread,
      ]
    }
    if (step === 2) return [x + random() * w, y + (((n % 15) + 0.5) * h) / 15 + loose() * 1.5]
    return [x + (((n % 30) + 0.5) * w) / 30, y + ((Math.floor(n / 30) + 0.5) * h) / lines]
  })
  const labels = [
    ['Collect', 'Listings arrive in every shape.'],
    ['Merge', 'Copies of the same event become one.'],
    ['Enrich', 'AI fills gaps and translates.'],
    ['Rank', 'Each visitor gets their own order.'],
  ].map(([text, note], step) => {
    const [x, y] = corner(step)
    return { x, y: y + h + (phone ? 6 : 18), text, note: phone ? undefined : note }
  })
  return { dots, labels }
}

/** The events gathered by category: a round cluster each, whose area goes by its count. */
function clusters(
  events: number,
  counts: LivingData['events'],
  width: number,
  height: number,
  phone: boolean,
): { dots: Dot[]; labels: Label[] } {
  const groups = counts?.categories ?? [{ name: '', count: events }]
  const across = Math.min(groups.length, phone ? 2 : 4)
  const down = Math.ceil(groups.length / across)
  const cell = { w: width / across, h: height / down }
  const line = phone ? 24 : 58 // the room its name takes below it
  const most = Math.max(...groups.map(({ count }) => count))
  const largest = Math.min(cell.w * 0.46, (cell.h - line) / 2 - 4)
  const gap = Math.min(largest / Math.sqrt(most), phone ? 3 : 6)
  const dots: Dot[] = []
  const labels = groups.map(({ name, count }, g): Label => {
    const x = ((g % across) + 0.5) * cell.w
    const y = Math.floor(g / across) * cell.h + (cell.h - line) / 2
    for (let i = 0; i < count; i++) {
      const r = gap * Math.sqrt(i + 0.5)
      dots.push([x + r * Math.cos(i * GOLDEN), y + r * Math.sin(i * GOLDEN)])
    }
    const n = count.toLocaleString('en-GB')
    const top = y + gap * Math.sqrt(count) + (phone ? 4 : 8)
    return { x, y: top, text: phone ? `${name}, ${n}` : name, note: phone ? undefined : `${n} events`, align: 'center' }
  })
  return { dots, labels: counts ? labels : [] }
}

/**
 * A map without the map: each photograph sits as near as it fits to where it was taken.
 * The Azores are pulled in from the ocean, and those with no place wait along the bottom.
 */
function map(photos: LivingData['photos'], width: number, height: number, phone: boolean) {
  const cell = phone ? 9.5 : 19
  const top = phone ? 10 : 24
  const mapHeight = height - top - (phone ? 70 : 90)
  const columns = Math.floor(width / cell)
  const taken = new Set<string>()
  const west = -10
  const spot = (lat: number, lon: number) => {
    const x = lon < -20 ? 0.07 + (lon + 28) * 0.012 : 0.24 + ((lon - west) / (19.5 - west)) * 0.68
    return [x * width, top + ((52.4 - lat) / (52.4 - 37)) * mapHeight]
  }
  const groups = new Map<string, { left: number; right: number; top: number; bottom: number; n: number }>()
  const unplaced: number[] = []
  const squares: Square[] = photos.map(({ lat, lon, near }, i) => {
    if (!near) {
      unplaced.push(i)
      return [0, 0, 0]
    }
    const [x, y] = spot(lat, lon)
    const cx = Math.round(x / cell)
    const cy = Math.round(y / cell)
    let best = [cx, cy]
    let distance = Infinity
    for (let dx = -9; dx <= 9; dx++) {
      for (let dy = -9; dy <= 9; dy++) {
        const d = Math.hypot(dx, dy)
        const [a, b] = [cx + dx, cy + dy]
        if (d < distance && a >= 0 && a < columns && b >= 0 && !taken.has(`${a},${b}`)) {
          distance = d
          best = [a, b]
        }
      }
    }
    taken.add(best.join())
    const [px, py] = [(best[0] + 0.5) * cell, (best[1] + 0.5) * cell]
    const group = groups.get(near) ?? { left: px, right: px, top: py, bottom: py, n: 0 }
    groups.set(near, {
      left: Math.min(group.left, px),
      right: Math.max(group.right, px),
      top: Math.min(group.top, py),
      bottom: Math.max(group.bottom, py),
      n: group.n + 1,
    })
    return [px, py, cell * 0.84]
  })
  const perRow = Math.floor(width / cell)
  unplaced.forEach((photo, i) => {
    const row = Math.floor(i / perRow)
    squares[photo] = [((i % perRow) + 0.5) * cell, height - (phone ? 14 : 16) - row * cell, cell * 0.84]
  })

  // Name the largest groups first, wherever the name covers neither a photograph nor another name.
  const boxes = squares.map(([x, y, s]) => [x - s / 2, y - s / 2, x + s / 2, y + s / 2])
  const line = phone ? 15 : 22
  const labels: Label[] = []
  if (unplaced.length > 0) {
    const y = height - (phone ? 14 : 16) - Math.ceil(unplaced.length / perRow) * cell - (phone ? 14 : 20)
    const text = `${unplaced.length} with no place recorded`
    labels.push({ x: 0, y, text })
    boxes.push([0, y, text.length * (phone ? 7 : 8.6), y + line])
  }
  const place = [...groups].sort(([, a], [, b]) => b.n - a.n)
  for (const [name, group] of place) {
    // Vatican City's squares sit among Rome's.
    if (group.n < (phone ? 8 : 4) || name === 'Vatican City') continue
    const w = name.length * (phone ? 7 : 8.6)
    const middle = (group.left + group.right) / 2
    const options: [number, number][] = [
      [middle - w / 2, group.bottom + cell * 0.6],
      [middle - w / 2, group.top - cell * 0.6 - line],
      [group.right + cell * 0.8, (group.top + group.bottom - line) / 2],
      [group.left - cell * 0.8 - w, (group.top + group.bottom - line) / 2],
    ]
    const free = options.find(
      ([x, y]) =>
        x >= 0 &&
        x + w <= width &&
        y >= 0 &&
        boxes.every(([l, t, r, b]) => x >= r || x + w <= l || y >= b || y + line <= t),
    )
    if (!free) continue
    boxes.push([free[0], free[1], free[0] + w, free[1] + line])
    labels.push({ x: free[0], y: free[1], text: name })
  }
  return { squares, labels }
}

/** Bars from the first job to today, one row each, with their names above them. */
function rows(
  items: { text: string; note?: string; start: number; end: number; role?: number }[],
  [from, to]: [number, number],
  width: number,
  height: number,
  phone: boolean,
  thick: number,
) {
  const across = (year: number) => ((year - from) / (to - from)) * width
  const step = Math.min(height / items.length, phone ? 76 : 104)
  const bars = items.map(({ start, end }, i): Bar => [
    across(start),
    (i + 1) * step - thick - 4,
    across(end) - across(start) - 3,
    thick,
  ])
  const labels = items.map(({ text, note, role }, i): Label => {
    const [x, y, w] = bars[i]
    // A name that starts late runs back from the end of its bar instead.
    const late = x > width * (phone ? 0.42 : 0.72)
    return {
      x: late ? x + w : x,
      y: y - (note ? 46 : phone ? 20 : 25),
      text,
      note,
      role,
      align: late ? 'right' : 'left',
    }
  })
  return { bars, labels }
}

export function sceneFor(view: View, data: LivingData, width: number, height: number): Scene {
  const phone = width < 920 // the stylesheet's 999px, less the page's margins
  const body = bodyAt(width, height, phone)
  const scene: Scene = {
    view,
    width,
    height,
    phone,
    body,
    show: { body: 0, photos: 0, dots: 0, bars: 0, server: 0, links: 0, house: 0 },
    photos: null,
    dots: null,
    bars: null,
    barInfo: null,
    server: null,
    nodes: null,
    map: null,
    house: null,
    labels: [],
  }
  const { show } = scene
  const pad = (bars: Bar[]) =>
    Array.from({ length: BARS }, (_, i): Bar => bars[i] ?? [bars.at(-1)![0], bars.at(-1)![1], 0, bars.at(-1)![3]])

  switch (view) {
    case 'heart':
      show.body = show.photos = show.dots = show.server = show.house = 1
      scene.photos = sunflower(data.photos.length, body)
      scene.dots = catalogue(eventsIn(data), body, phone)
      scene.server = [body.x, body.y, body.unit * (phone ? 0.72 : 1.1), 0, 0]
      scene.house = [body.x, body.y, 2, 1]
      break
    case 'time': {
      show.bars = 1
      const roles = data.roles.map((role, i) => ({
        text: role.role,
        note: phone ? role.period : `${role.added ? 'Added role' : role.company}, ${role.period}`,
        start: role.start,
        end: role.end,
        role: i,
      }))
      const { bars, labels } = rows(roles, data.span, width, height, phone, phone ? 12 : 24)
      scene.bars = pad(bars)
      scene.labels = labels
      scene.barInfo = data.roles.map(({ added }, i) => ({ roles: [i], added }))
      break
    }
    case 'skill': {
      show.bars = 1
      const { bars, labels } = rows(
        data.skills.map(({ name: text, start, end }) => ({ text, start, end })),
        data.span,
        // The role's text has the rest.
        phone ? width : width * 0.62,
        height,
        phone,
        phone ? 8 : 12,
      )
      scene.bars = pad(bars)
      scene.labels = labels
      scene.barInfo = data.skills.map(({ roles }) => ({ roles, added: false }))
      break
    }
    case 'place': {
      show.photos = 1
      const { squares, labels } = map(data.photos, width, height, phone)
      scene.photos = squares
      scene.labels = labels
      break
    }
    case 'step': {
      show.dots = 1
      const { dots, labels } = steps(eventsIn(data), width, height, phone)
      scene.dots = dots
      scene.labels = labels
      break
    }
    case 'category': {
      show.dots = 1
      const { dots, labels } = clusters(eventsIn(data), data.events, width, height, phone)
      scene.dots = dots
      scene.labels = labels
      break
    }
    case 'day':
      show.server = 1
      scene.server = [width / 2, height / 2, Math.min(height, width) / (phone ? 196 : 206), 1, 1]
      break
    case 'app':
    case 'agent': {
      show.server = show.links = 1
      const map = view === 'app' ? appsMap(width, height, phone) : agentMap(width, height, phone)
      scene.map = map
      scene.nodes = map.nodes
      scene.server = [...map.disks, 1, 0]
      scene.labels = map.labels
      break
    }
    case 'room': {
      show.house = 1
      const tile = Math.min(width / MAP_WIDTH, height / MAP_HEIGHT)
      const x = width / 2
      scene.house = [x, height / 2, tile, 0]
      const named = phone ? ['living', 'bedroom', 'kitchen', 'study'] : ['living', 'bedroom', 'kitchen', 'study', 'bathroom']
      scene.labels = ROOMS.filter(({ id }) => named.includes(id)).map(({ name, rect }) => ({
        x: x + (rect.x + rect.w / 2 - MAP_WIDTH / 2) * tile,
        y: height / 2 + (rect.y + rect.h - MAP_HEIGHT / 2) * tile - (phone ? 20 : 26),
        text: name,
        align: 'center',
      }))
      break
    }
  }
  return scene
}

export { FLOOR_PLAN, MAP_HEIGHT, MAP_WIDTH }
