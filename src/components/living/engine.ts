import { HOUSE_COLOURS, HOUSE_PIXELS } from './house-pixels'
import type { LivingData } from '@/lib/living'
import type { Pulse } from '@/lib/pulse'
import { BUTTON_STEP, DISKS, PARTS, type Node } from './server-map'
import { arrivingOf, eventsIn, FLOOR_PLAN, MAP_HEIGHT, MAP_WIDTH, seeded, type Bar, type Dot, type Scene, type Square } from './scene'

/*
 * Draws the living page's canvas and moves its marks from one scene to the
 * next. Every colour has one meaning, listed in docs/living-page.md.
 */

const INK = '#16213a'
const PAPER = '#f7f8f6'
const INK_SOFT = '#8a93a8'
const INK_FADED = '#cfd4dd'
export const BLUES = ['#c3d3f1', '#8fabe3', '#5579cc', '#1b46a8', '#122f73']
const GREEN = '#2a9d6f'
const YELLOW = '#f2bd3a'
const VIOLET = '#a06bd6'
const VIOLET_DARK = '#6a3aa3'
const VIOLET_LIGHT = '#cfb2ec'
const VIOLET_PALE = '#ecdff8'

const TURN = Math.PI * 2
const LISBON_TIME = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
/** Which of the day's 96 quarters of an hour it is there. */
const quarterInLisbon = () => {
  const [hour, minute] = LISBON_TIME.format(new Date()).split(':').map(Number)
  return hour * 4 + Math.floor(minute / 15)
}
const MOVE_MS = 1500

/** The parts of the body that open a subject. */
export type Part = 'work' | 'acultura-te' | 'home-server' | 'house' | 'photography'

interface Frame {
  show: Scene['show']
  photos: Square[]
  dots: Dot[]
  bars: Bar[]
  server: number[]
  nodes: Node[]
  house: number[]
}

const mix = (a: number, b: number, k: number) => a + (b - a) * k
const mixAll = <T extends number[]>(a: T, b: T, k: number) => a.map((n, i) => mix(n, b[i], k)) as T
const ease = (k: number) => {
  const q = Math.max(0, Math.min(1, k))
  return q < 0.5 ? 4 * q * q * q : 1 - (-2 * q + 2) ** 3 / 2
}

/** How long a step's traveller is on its way, in seconds; it rests until the next step. */
const STEP_TRAVEL = 2.4

/** The point a part of the way along a path. */
const along = (path: [number, number][], k: number): [number, number] => {
  const lengths = path.slice(1).map(([x, y], i) => Math.hypot(x - path[i][0], y - path[i][1]))
  let left = k * lengths.reduce((sum, length) => sum + length, 0)
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i]) return mixAll(path[i], path[i + 1], lengths[i] ? left / lengths[i] : 0)
    left -= lengths[i]
  }
  return path.at(-1)!
}

/** A heartbeat that starts in the middle and travels outwards. */
const beat = (t: number, distance: number) => {
  const p = (((t * 0.75 - distance / 420) % 1) + 1) % 1
  return Math.exp(-(((p - 0.12) / 0.07) ** 2)) + 0.6 * Math.exp(-(((p - 0.34) / 0.08) ** 2))
}

export class LivingEngine {
  private context: CanvasRenderingContext2D
  private scene: Scene | null = null
  private from: Frame | null = null
  private target: Frame | null = null
  private current: Frame | null = null
  private startedAt = 0
  private frame = 0
  private clock = 0
  private last = 0
  private still = false
  private visible = true
  private pointer: { x: number; y: number } | null = null
  private pull = { x: 0, y: 0, k: 0 }
  private homeAt = { x: 0, y: 0 }
  private role = -1
  /** The photograph under the pointer. */
  private marked = -1
  private arrivals: number[][]
  private pulse: Pulse | null = null
  /** The home server's chosen part, by app. */
  private part: string | null = null
  /** The step under way, by agent, and when it started. */
  private step = { index: 0, at: 0 }
  private arcs: { from: number; to: number; added: boolean }[]

  constructor(
    private canvas: HTMLCanvasElement,
    private data: LivingData,
  ) {
    this.context = canvas.getContext('2d')!
    const random = seeded(11)
    this.arrivals = Array.from({ length: arrivingOf(eventsIn(data)) }, () => [
      random(),
      (random() + random() + random() - 1.5) / 1.5,
    ])
    // One full turn from the first job to today.
    const [start, end] = data.span
    const angle = (year: number) => ((year - start) / (end - start)) * TURN - TURN / 4
    this.arcs = data.roles.map((role) => ({
      from: angle(role.start) + 0.025,
      to: angle(role.end) - 0.025,
      added: role.added,
    }))
  }

  /** Goes to a scene: with movement when the view changes, at once when only the size does. */
  setScene(scene: Scene) {
    const changed = this.scene?.view !== scene.view
    this.scene = scene
    const old = this.current
    const target: Frame = {
      show: scene.show,
      photos: scene.photos ?? old?.photos ?? this.data.photos.map(() => [scene.body.x, scene.body.y, 0]),
      dots: scene.dots ?? old?.dots ?? Array.from({ length: eventsIn(this.data) }, () => [scene.body.acultura.x, scene.body.acultura.y]),
      bars: scene.bars ?? old?.bars ?? Array.from({ length: 14 }, () => [0, scene.height / 2, 0, 12]),
      server: scene.server ?? old?.server ?? [scene.body.x, scene.body.y, scene.body.unit, 0, 0],
      nodes: scene.nodes ?? (old?.nodes ?? PARTS.map((): Node => [scene.body.x, scene.body.y, 0, 0])).map(([x, y, r]): Node => [x, y, r, 0]),
      house: scene.house ?? old?.house ?? [scene.body.x, scene.body.y, 2, 1],
    }
    if (this.target && this.target !== this.current && !changed) {
      this.target = target // resized on the way there
    } else if (old && changed && !this.still) {
      this.from = old
      this.target = target
      this.startedAt = performance.now()
    } else {
      this.from = this.target = this.current = target
    }
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    if (this.canvas.width !== Math.round(scene.width * ratio) || this.canvas.height !== Math.round(scene.height * ratio)) {
      this.canvas.width = Math.round(scene.width * ratio)
      this.canvas.height = Math.round(scene.height * ratio)
    }
    this.context.setTransform(ratio, 0, 0, ratio, 0, 0)
    this.refresh()
  }

  /** Stops or restarts all movement, for reduced motion and the pause button. */
  setStill(still: boolean) {
    this.still = still
    if (still && this.target) this.current = this.target
    this.refresh()
  }

  /** Off screen, nothing is drawn. */
  setVisible(visible: boolean) {
    this.visible = visible
    this.refresh()
  }

  setRole(role: number) {
    this.role = role
    this.refresh()
  }

  /** The home server's real state. While it is down, nothing beats. */
  setPulse(pulse: Pulse | null) {
    this.pulse = pulse
    this.refresh()
  }

  setPart(part: string | null) {
    this.part = part
    this.refresh()
  }

  setStep(index: number) {
    this.step = { index, at: this.clock }
    this.refresh()
  }

  setPointer(pointer: { x: number; y: number } | null) {
    this.pointer = pointer
  }

  destroy() {
    cancelAnimationFrame(this.frame)
  }

  /** The part of the body at a point. */
  partAt(x: number, y: number): Part | null {
    const scene = this.scene
    if (scene?.view !== 'heart') return null
    const { body, phone } = scene
    const d = Math.hypot(x - body.x, y - body.y)
    if (Math.hypot(x - this.homeAt.x, y - this.homeAt.y) < (phone ? 26 : 34)) return 'house'
    if (Math.hypot(x - body.acultura.x, y - body.acultura.y) < body.acultura.r + 6) return 'acultura-te'
    if (d < body.photos[0] * 0.95) return 'home-server'
    if (d < (body.photos[1] + body.work.radius - body.work.width / 2) / 2) return 'photography'
    if (d < body.added.radius + body.added.width) return 'work'
    return x > body.acultura.x ? 'acultura-te' : null
  }

  /** The photograph at a point, in the views that lay them out. */
  photoAt(x: number, y: number): number {
    if (!this.scene?.show.photos || this.scene.view === 'heart' || !this.current) return -1
    let best = -1
    // Far enough to leave no gaps between the squares of a grid.
    let distance = Math.max(this.scene.phone ? 16 : 24, (this.current.photos[0]?.[2] ?? 0) * 0.85)
    this.current.photos.forEach(([px, py], i) => {
      const d = Math.hypot(px - x, py - y)
      if (d < distance) [best, distance] = [i, d]
    })
    return best
  }

  /** Marks the photograph under the pointer, and says whether there is one. */
  pointAtPhoto(point: { x: number; y: number } | null): boolean {
    const marked = point ? this.photoAt(point.x, point.y) : -1
    if (marked !== this.marked) {
      this.marked = marked
      if (this.still && this.visible) this.draw()
    }
    return marked >= 0
  }

  /** The part of the home server at a point, by app. */
  serverPartAt(x: number, y: number): string | null {
    const map = this.scene?.view === 'app' ? this.scene.map : null
    if (!map) return null
    const near = (px: number, py: number) => Math.hypot(px - x, py - y) < 26
    if (near(map.disks[0], map.disks[1])) return DISKS.key
    const i = map.nodes.findIndex(([px, py]) => near(px, py))
    return i < 0 ? null : PARTS[i].key
  }

  private beatAt(t: number, distance: number) {
    return this.pulse === 'down' ? 0 : beat(t, distance)
  }

  private refresh() {
    cancelAnimationFrame(this.frame)
    if (!this.scene || !this.visible) return
    if (this.still) {
      this.draw()
      return
    }
    this.last = performance.now()
    const loop = (now: number) => {
      this.clock += Math.min(now - this.last, 50) / 1000
      this.last = now
      this.advance(now)
      this.draw()
      this.frame = requestAnimationFrame(loop)
    }
    this.frame = requestAnimationFrame(loop)
  }

  private advance(now: number) {
    const { from, target } = this
    if (!from || !target || this.current === target) return
    const all = (now - this.startedAt) / MOVE_MS
    if (all >= 1) {
      this.current = target
      return
    }
    const k = ease(all)
    // Marks set off one after another, so they stream rather than slide.
    const nth = (i: number, n: number) => ease((all - (0.3 * i) / n) / 0.7)
    const keys = Object.keys(target.show) as (keyof Scene['show'])[]
    this.current = {
      show: Object.fromEntries(keys.map((key) => [key, mix(from.show[key], target.show[key], k)])) as Scene['show'],
      photos: target.photos.map((p, i) => mixAll(from.photos[i], p, nth(i, target.photos.length))),
      dots: target.dots.map((p, i) => mixAll(from.dots[i], p, nth(i % 97, 97))),
      bars: target.bars.map((p, i) => mixAll(from.bars[i], p, from.show.bars < 0.01 ? 1 : nth(i, target.bars.length))),
      server: mixAll(from.server, target.server, k),
      nodes: target.nodes.map((p, i) => mixAll(from.nodes[i], p, nth(i, target.nodes.length))),
      house: mixAll(from.house, target.house, k),
    }
  }

  private draw() {
    const { context: c, scene, current: f } = this
    if (!scene || !f) return
    const t = this.clock
    const { body, phone } = scene
    const b = f.show.body
    c.clearRect(0, 0, scene.width, scene.height)

    // The marks lean away from the pointer, but not the photographs that are there to be picked.
    const pull = this.pull
    pull.k += ((this.pointer && !this.still && !(scene.show.photos && scene.view !== 'heart') ? 1 : 0) - pull.k) * 0.08
    if (this.pointer) Object.assign(pull, this.pointer)
    const reach = phone ? 60 : 105

    const sway = (x: number, y: number, i: number): [number, number] => {
      if (this.still) return [x, y]
      const small = phone ? 0.6 : 1.1
      let ox = Math.sin(t * 0.6 + i * 1.7) * small
      let oy = Math.cos(t * 0.5 + i * 2.3) * small
      if (b > 0.001) {
        // The outline slowly changes shape, and the beat passes through it.
        const dx = x - body.x
        const dy = y - body.y
        const d = Math.hypot(dx, dy) || 1
        const a = Math.atan2(dy, dx)
        const n = d / body.photos[1]
        const out = Math.sin(a * 3 + t * 0.45) * 0.04 + Math.sin(a * 5 - t * 0.3) * 0.025 + Math.sin(a * 2 - t * 0.22) * 0.035
        const grow = 1 + b * (out * n * n + 0.035 * this.beatAt(t, d))
        const turn = b * t * 0.035
        ox += (dx * Math.cos(turn) - dy * Math.sin(turn)) * grow - dx
        oy += (dx * Math.sin(turn) + dy * Math.cos(turn)) * grow - dy
      }
      const sx = x + ox
      const sy = y + oy
      if (pull.k < 0.01) return [sx, sy]
      const dx = sx - pull.x
      const dy = sy - pull.y
      const d = Math.hypot(dx, dy) || 1
      if (d > reach) return [sx, sy]
      const push = pull.k * (1 - d / reach) ** 2 * reach * 0.5
      return [sx + (dx / d) * push, sy + (dy / d) * push]
    }

    if (f.show.dots > 0.01) this.drawEvents(f, b, t, sway)

    if (f.show.photos > 0.01) {
      c.globalAlpha = f.show.photos
      f.photos.forEach(([px, py, size], i) => {
        const [x, y] = sway(px, py, i)
        const z = this.still ? size : size * (1 + b * 0.12 * this.beatAt(t, Math.hypot(px - body.x, py - body.y)))
        c.fillStyle = BLUES[this.data.photos[i].tint]
        c.fillRect(x - z / 2, y - z / 2, z, z)
      })
      const marked = f.photos[this.marked]
      if (marked && scene.view !== 'heart') {
        const [x, y] = sway(marked[0], marked[1], this.marked)
        const z = marked[2] * 1.2
        c.fillStyle = BLUES[this.data.photos[this.marked].tint]
        c.fillRect(x - z / 2, y - z / 2, z, z)
        c.strokeStyle = INK
        c.lineWidth = 2.5
        c.strokeRect(x - z / 2, y - z / 2, z, z)
      }
    }

    if (b > 0.01) this.drawWorkAndProject(b, t)
    if (f.show.bars > 0.01) {
      const info = scene.barInfo
      f.bars.forEach(([x, y, w, h], i) => {
        if (w < 1) return
        c.globalAlpha = f.show.bars
        const faded = scene.view === 'skill' && this.role >= 0 && info?.[i] && !info[i].roles.includes(this.role)
        c.fillStyle = faded ? INK_FADED : info?.[i]?.added ? INK_SOFT : INK
        c.fillRect(x, y, w * f.show.bars, h)
      })
    }
    if (f.show.links > 0.01) {
      this.drawLinks(f.show.links, t)
      this.drawStep(f.show.links, t, false)
    }
    if (f.show.server > 0.01) this.drawServer(f, t)
    if (f.show.links > 0.01) this.drawStep(f.show.links, t, true)
    if (f.show.house > 0.01) this.drawHouse(f, t)
    c.globalAlpha = 1
  }

  /** Events are outlines, since they aren't João's. Yellow marks what Acultura-te has worked on. */
  private drawEvents(f: Frame, b: number, t: number, sway: (x: number, y: number, i: number) => [number, number]) {
    const { context: c, scene } = this
    const { body, phone } = scene!
    const { acultura, unit } = body
    const outline = new Path2D()
    const filled = new Path2D()
    const r = phone ? 1.1 : 1.5
    f.dots.forEach(([px, py], i) => {
      let [x, y] = [px, py]
      if (b > 0.001 && i < this.arrivals.length) {
        const [offset, side] = this.arrivals[i]
        const m = 1 - ((offset + t * 0.025) % 1)
        const lx = phone ? acultura.x - (6 + side * 30) * m * unit : acultura.x + (44 + m * 205) * unit
        const ly = phone
          ? acultura.y - (24 + m * 60) * unit
          : acultura.y - (30 * m - side * (14 + 125 * m)) * unit
        x = mix(x, lx, b)
        y = mix(y, ly, b)
      }
      if (b < 0.5) [x, y] = sway(x, y, i)
      const done = b < 0.5 && (scene!.view === 'category' || i % 4 > 1)
      const size = phone && scene!.view === 'category' ? 0.85 : b > 0.5 && i >= this.arrivals.length ? r * 0.8 : done ? r * 1.6 : r
      const path = done ? filled : outline
      path.moveTo(x + size, y)
      path.arc(x, y, size, 0, TURN)
    })
    c.lineWidth = phone ? 0.5 : 0.7
    c.strokeStyle = INK
    c.globalAlpha = f.show.dots * 0.75
    c.stroke(outline)
    c.fillStyle = YELLOW
    c.lineWidth *= 0.6
    c.globalAlpha = f.show.dots
    c.fill(filled)
    // On a phone the clusters are too dense for outlines.
    if (!(phone && scene!.view === 'category')) c.stroke(filled)
  }

  /** Work holds the body, one band per role; Acultura-te hangs beside it. */
  private drawWorkAndProject(b: number, t: number) {
    const { context: c, scene } = this
    const { x, y, work, added, acultura, unit } = scene!.body
    c.globalAlpha = b
    this.arcs.forEach((arc, i) => {
      const ring = arc.added ? added : work
      const breath = this.still ? 0 : 2 * unit * Math.sin(t * 0.8 + i * 0.4) + 2.5 * unit * this.beatAt(t, 200)
      c.strokeStyle = arc.added ? INK_SOFT : INK
      c.lineWidth = ring.width
      c.beginPath()
      c.arc(x, y, ring.radius + breath, arc.from, arc.to)
      c.stroke()
    })
    const r = acultura.r * (this.still ? 1 : 1 + 0.05 * this.beatAt(t, 240))
    c.fillStyle = c.strokeStyle = YELLOW
    c.beginPath()
    c.arc(acultura.x, acultura.y, r, 0, TURN)
    c.fill()
    c.lineWidth = scene!.phone ? 2.5 : 5
    c.beginPath()
    c.moveTo(acultura.x, acultura.y + r)
    c.lineTo(acultura.x, acultura.y + (scene!.phone ? 160 : 150) * unit)
    c.stroke()
  }

  /** The home server: the body's core, or a day of health checks, a week of backups, its services and its two disks. */
  private drawServer(f: Frame, t: number) {
    const { context: c, scene } = this
    const [x, y, k, open, day] = f.server
    const map = scene?.map
    const chosen = this.neighbours()
    const visible = f.show.server
    c.fillStyle = c.strokeStyle = GREEN
    c.globalAlpha = visible
    if (open < 0.5) {
      c.beginPath()
      c.arc(x, y, 17 * k * (this.still ? 1 : 1 + 0.1 * this.beatAt(t, 0)), 0, TURN)
      if (this.pulse === 'down') {
        c.lineWidth = 2 * k
        c.stroke()
      } else c.fill()
    } else {
      c.fillStyle = PAPER
      if (map) c.fillRect(x - 17 * k, y - 15.5 * k, 34 * k, 31 * k)
      c.fillStyle = GREEN
      if (chosen && !chosen.has(DISKS.key)) c.globalAlpha = visible * 0.25
      c.fillRect(x - 14.5 * k, y - 13 * k, 13 * k, 26 * k)
      c.fillRect(x + 1.5 * k, y - 13 * k, 13 * k, 26 * k)
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TURN - TURN / 4 + t * 0.05
      const r = (30 + 8 * open) * k
      const [nx, ny, nr, free] = f.nodes[i]
      const size = mix((3 + 2.6 * open) * k, nr, free)
      if (size < 0.2) continue
      c.beginPath()
      c.arc(mix(x + r * Math.cos(a), nx, free), mix(y + r * Math.sin(a), ny, free), size, 0, TURN)
      if (map) {
        // The lines end at the circle.
        c.globalAlpha = visible
        c.fillStyle = PAPER
        c.fill()
      }
      const paint = map && free > 0.5 ? map.paint[i] : open > 0.5 ? 'outline' : 'full'
      c.globalAlpha = visible * (map && chosen && !chosen.has(PARTS[i].key) ? 0.25 : 1)
      c.fillStyle = paint === 'yellow' ? YELLOW : paint === 'ink' ? INK : GREEN
      if (paint === 'outline') {
        c.lineWidth = map ? 2.5 : 1.6 * k
        c.stroke()
      } else c.fill()
      const ring = map?.ring
      if (ring && paint === 'full' && !this.still && this.pulse !== 'down') {
        // The check has just passed by.
        const at = Math.atan2((ny - ring.y) / ring.ry, (nx - ring.x) / ring.rx)
        const since = (((this.sweep(t) - at) % TURN) + TURN) % TURN
        c.globalAlpha *= free * Math.exp(-since * 2.2)
        c.lineWidth = 2
        c.beginPath()
        c.arc(nx, ny, size + 3 + since * 6, 0, TURN)
        c.stroke()
      }
    }
    c.fillStyle = c.strokeStyle = GREEN
    if (day < 0.02) return
    c.globalAlpha = visible * day
    c.lineWidth = 5.6 * k
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TURN - TURN / 4
      c.beginPath()
      c.arc(x, y, 64 * k, a + 0.06, a + TURN / 7 - 0.06)
      c.stroke()
    }
    c.lineWidth = 1.2 * k
    // The day so far, a mark every quarter of an hour, with the current one standing out.
    const now = quarterInLisbon()
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * TURN - TURN / 4
      const breath = this.still ? 1 : 0.75 + 0.25 * Math.sin(t * 3)
      const fresh = this.pulse === 'down' || i > now ? 0 : i === now ? breath : 0.45
      const outer = (87 + 8 * fresh) * k
      c.globalAlpha = visible * day * (0.3 + 0.7 * fresh)
      c.beginPath()
      c.moveTo(x + 79 * k * Math.cos(a), y + 79 * k * Math.sin(a))
      c.lineTo(x + outer * Math.cos(a), y + outer * Math.sin(a))
      c.stroke()
    }
  }

  /** Where the monitoring's check is on its way round the apps. */
  private sweep(t: number) {
    return t * 0.7 - TURN / 4
  }

  /** The chosen part and what it is connected to, or null when none is chosen. */
  private neighbours(): Set<string> | null {
    if (!this.part || this.scene?.view !== 'app') return null
    return new Set([this.part, ...this.scene.map!.links.flatMap(({ ends }) => (ends.includes(this.part!) ? ends : []))])
  }

  /** What connects the home server's parts, with what goes along it. */
  private drawLinks(visible: number, t: number) {
    const { context: c, scene } = this
    const map = scene!.map
    if (!map) return
    const line = (path: [number, number][]) => {
      c.beginPath()
      path.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
      c.stroke()
    }
    if (map.ring) {
      const { x, y, rx, ry } = map.ring
      const at = this.sweep(t)
      c.strokeStyle = GREEN
      c.lineWidth = 1.5
      c.globalAlpha = visible * 0.4
      c.beginPath()
      c.ellipse(x, y, rx, ry, 0, 0, TURN)
      c.stroke()
      if (!this.still && this.pulse !== 'down') {
        c.lineWidth = 5
        for (let i = 0; i < 10; i++) {
          c.globalAlpha = visible * (1 - i / 10)
          c.beginPath()
          c.ellipse(x, y, rx, ry, 0, at - (i + 1) * 0.06, at - i * 0.06)
          c.stroke()
        }
      }
    }
    if (map.wall) {
      c.strokeStyle = INK
      c.lineWidth = 2
      c.globalAlpha = visible * 0.6
      c.setLineDash([2, 7])
      line(map.wall)
      c.setLineDash([])
    }
    map.links.forEach(({ path, ends }, i) => {
      const shown = this.part && scene!.view === 'app' ? ends.includes(this.part) : true
      c.strokeStyle = c.fillStyle = INK
      c.lineWidth = 1.5
      c.globalAlpha = visible * (shown ? 0.45 : 0.1)
      line(path)
      if (map.steps || !shown || this.still) return
      c.globalAlpha = visible
      const [x, y] = along(path, (t * 0.22 + i * 0.37) % 1)
      c.beginPath()
      c.arc(x, y, 3, 0, TURN)
      c.fill()
    })
  }

  /** The agent's step under way: its path, and what travels along it. */
  private drawStep(visible: number, t: number, traveller: boolean) {
    const { context: c, scene } = this
    const way = scene!.map?.steps?.[this.step.index]
    if (!way) return
    c.strokeStyle = c.fillStyle = INK
    c.lineWidth = 3
    c.globalAlpha = visible
    if (!traveller) {
      c.beginPath()
      way.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
      c.stroke()
      return
    }
    if (this.still) return
    const [x, y] = along(way, ease((t - this.step.at) / STEP_TRAVEL))
    c.beginPath()
    if (this.step.index === BUTTON_STEP) c.roundRect(x - 15, y - 9, 30, 18, 6)
    else c.arc(x, y, 8, 0, TURN)
    c.fill()
    c.strokeStyle = PAPER
    c.lineWidth = 2
    c.stroke()
  }

  /** The House: a small pixel-art house beside the body, or its real floor plan with João and Zeno in it. */
  private drawHouse(f: Frame, t: number) {
    const { context: c, scene } = this
    const { house } = scene!.body
    const [x, y, tile, small] = f.house
    const angle = house.angle + 0.08 * Math.sin(t * 0.22)
    const cx = x + house.orbit * small * Math.cos(angle)
    const cy = y + house.orbit * small * Math.sin(angle)
    this.homeAt = { x: cx, y: cy }
    if (small > 0.02) {
      const u = house.pixel
      const left = Math.round(cx - 8.5 * u)
      const top = Math.round(cy - 7.5 * u)
      c.globalAlpha = f.show.house * small
      HOUSE_PIXELS.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === '.') continue
          c.fillStyle = HOUSE_COLOURS[row[i]]
          c.fillRect(left + i * u, top + j * u, u, u)
        }
      })
    }
    if (small > 0.98) return
    const left = cx - (MAP_WIDTH / 2) * tile
    const top = cy - (MAP_HEIGHT / 2) * tile
    c.globalAlpha = f.show.house * (1 - small) ** 2
    FLOOR_PLAN.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const cell = row[i]
        if (cell === ' ') continue
        c.fillStyle = '#=|'.includes(cell) ? VIOLET : cell === 'W' ? VIOLET_LIGHT : cell === 'X' ? VIOLET_DARK : VIOLET_PALE
        c.fillRect(left + i * tile, top + j * tile, tile - 1, tile - 1)
      }
    })
    if (small > 0.3) return
    const walk = (at: number): [number, number] => [5.4 + 2.6 * Math.sin(at), 6 + 1.6 * Math.sin(at * 2)]
    const [jx, jy] = walk(t * 0.35)
    const [zx, zy] = walk(t * 0.35 - 0.5)
    c.globalAlpha = f.show.house * (1 - small / 0.3)
    c.fillStyle = INK
    c.fillRect(left + jx * tile, top + (jy - 0.5) * tile, tile * 0.9, tile * 1.5)
    c.fillRect(left + zx * tile, top + (zy + 0.5) * tile, tile * 0.8, tile * 0.5)
  }
}
