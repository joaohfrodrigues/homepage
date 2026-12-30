import type { Label } from './scene'

/*
 * The home server's parts, how they connect, and what happens when its agent
 * gets a request. The site is public: no addresses, ports or security details
 * here, and only the parts that João chose to name.
 */

type Point = [x: number, y: number]

export interface Part {
  key: string
  name: string
  /** One sentence or two, shown when the part is chosen and in the plain list. */
  text: string
  /** Inside the server's ring, or outside the house. */
  outside?: boolean
}

/** In the order of the twelve circles that the other views draw. */
export const PARTS: Part[] = [
  { key: 'immich', name: 'Immich', text: 'The photography library. Phones upload to it, and it keeps the originals on the two disks.' },
  { key: 'nextcloud', name: 'Nextcloud', text: 'Files on every device. Its documents are copied to the two disks every night.' },
  { key: 'plex', name: 'Plex', text: 'The movie library that started it all. It plays from the two disks and tells Home Assistant when a film starts.' },
  { key: 'home-assistant', name: 'Home Assistant', text: 'The smart home. It follows Plex and dims the living room lights for a film.' },
  { key: 'n8n', name: 'n8n', text: 'Automations, and the home of the AI agent, which talks through Telegram.' },
  { key: 'uptime-kuma', name: 'Uptime Kuma', text: 'A second pair of eyes on the apps. It writes on Telegram when one keeps failing its checks.' },
  { key: 'scheduler', name: 'Scheduler', text: 'Starts Acultura-te’s jobs on time, such as the import every morning.' },
  { key: 'telegram', name: 'Telegram', text: 'Where alerts arrive, and where the agent is asked things.', outside: true },
  { key: 'lights', name: 'Living room lights', text: 'Dimmed while a film plays, a little brighter when it pauses.', outside: true },
  { key: 'acultura-te', name: 'Acultura-te', text: 'Its import runs in the cloud, but the home server starts it.', outside: true },
  { key: 'copy', name: 'Off-site copy', text: 'The newest nightly backups, encrypted, in case something happens to the house.', outside: true },
  { key: 'watcher', name: 'Outside watcher', text: 'Expects a regular sign of life from the server and raises the alarm when it stops.', outside: true },
]

/** Not one of the circles: the two disks, drawn as themselves. */
export const DISKS: Part = {
  key: 'disks',
  name: 'Two disks',
  text: 'Everything on one is also on the other, so either can fail. The nightly backups land here too.',
}

/** What the ring means, when no part is chosen. */
export const RING = 'The ring is the monitoring: a check goes round the apps every minute. Choose a part to see what it does.'

const CONNECTIONS: [from: string, to: string][] = [
  ['immich', 'disks'],
  ['nextcloud', 'disks'],
  ['disks', 'plex'],
  ['plex', 'home-assistant'],
  ['home-assistant', 'lights'],
  ['n8n', 'telegram'],
  ['uptime-kuma', 'telegram'],
  ['scheduler', 'acultura-te'],
  ['disks', 'copy'],
  ['ring', 'watcher'],
]

/** One request to the agent. Each step moves along its path. */
export const STEPS: { title: string; text: string; path: string[] }[] = [
  { title: 'A question', text: '“Why is Plex slow?” The bot checks who is asking and passes it on.', path: ['you', 'bot', 'agent'] },
  { title: 'A look around', text: 'The agent picks its tools. They can only read.', path: ['agent', 'tools', 'server', 'tools', 'agent'] },
  { title: 'An answer', text: 'It explains what it found, and may suggest a restart.', path: ['agent', 'bot', 'you'] },
  { title: 'A button', text: 'Nothing happens until João taps it.', path: ['you', 'bot'] },
  { title: 'The work', text: 'Ordinary code restarts the app, checks it and reports back.', path: ['bot', 'server', 'bot', 'you'] },
]

/** The step whose traveller is a button rather than a message. */
export const BUTTON_STEP = 3

/** x, y, radius, and 1 when it has its own place instead of one in the server's circle. */
export type Node = [x: number, y: number, radius: number, free: number]

/** How the canvas paints each circle. */
export type Paint = 'full' | 'outline' | 'yellow' | 'ink'

export interface ServerMap {
  nodes: Node[]
  paint: Paint[]
  disks: [x: number, y: number, scale: number]
  /** Lines between parts, by the circles they touch. */
  links: { path: Point[]; ends: string[] }[]
  /** The monitoring's ellipse, by app. */
  ring?: { x: number; y: number; rx: number; ry: number }
  /** What only the agent's side may cross by reading, by agent. */
  wall?: [from: Point, to: Point]
  /** Per step, the way its traveller goes. */
  steps?: Point[][]
  labels: Label[]
}

/** The drawing's own measures, and where each part goes in them. */
interface Plan {
  width: number
  height: number
  at: Record<string, Point>
}

const APPS: Plan = {
  width: 900,
  height: 400,
  at: {
    disks: [450, 196], immich: [275, 112], nextcloud: [305, 272], plex: [430, 58], 'home-assistant': [596, 88],
    n8n: [652, 196], 'uptime-kuma': [570, 298], scheduler: [425, 318],
    watcher: [90, 40], copy: [60, 196], 'acultura-te': [90, 345], lights: [815, 60], telegram: [835, 250],
  },
}
const APPS_PHONE: Plan = {
  width: 360,
  height: 480,
  at: {
    disks: [180, 236], immich: [96, 196], nextcloud: [106, 300], plex: [160, 122], 'home-assistant': [246, 158],
    n8n: [268, 240], 'uptime-kuma': [238, 318], scheduler: [160, 352],
    copy: [36, 40], watcher: [180, 24], lights: [324, 40], 'acultura-te': [70, 438], telegram: [300, 438],
  },
}
const AGENT: Plan = {
  width: 900,
  height: 400,
  at: { you: [90, 196], bot: [330, 196], agent: [620, 60], tools: [620, 196], server: [620, 330] },
}
const AGENT_PHONE: Plan = {
  width: 360,
  height: 400,
  at: { you: [26, 190], bot: [132, 190], agent: [286, 50], tools: [286, 190], server: [286, 330] },
}

/** Fits a plan in the space to the right of the panel, and gives back its places. */
function fit({ width: w, height: h, at }: Plan, width: number, height: number, phone: boolean) {
  const room = phone ? width : width - Math.min(330, width * 0.29)
  const unit = Math.min(room / w, height / h)
  const left = width - room + (room - w * unit) / 2
  // Wide drawings stretch a little sideways rather than leave the space empty.
  const place = ([x, y]: Point): Point => [left + x * unit, y * (height / h)]
  return { unit, place, spot: (key: string) => place(at[key]) }
}

const RADIUS = { desktop: 15, phone: 11 }

/** A name under its circle, kept inside the stage at the edges of a phone. */
function under(text: string, [x, y]: Point, below: number, width: number, phone: boolean, part?: string): Label {
  const half = phone ? text.length * 4 : 0
  const align = x < half ? 'left' : x > width - half ? 'right' : 'center'
  return { x: align === 'left' ? 0 : align === 'right' ? width : x, y: y + below, text, align, part }
}

/** The apps, what they are connected to, and the check that goes round them. */
export function appsMap(width: number, height: number, phone: boolean): ServerMap {
  const plan = phone ? APPS_PHONE : APPS
  const { unit, place, spot } = fit(plan, width, height, phone)
  const r = phone ? RADIUS.phone : RADIUS.desktop
  const [x, y] = place(phone ? [180, 236] : [450, 196])
  const ring = { x, y, rx: (phone ? 140 : 272) * unit, ry: ((phone ? 164 : 192) * height) / plan.height }
  const [wx, wy] = spot('watcher')
  // The sign of life leaves from the ring, on the watcher's side.
  const angle = Math.atan2((wy - y) / ring.ry, (wx - x) / ring.rx)
  const edge: Point = [x + ring.rx * Math.cos(angle), y + ring.ry * Math.sin(angle)]
  const of = (key: string) => (key === 'ring' ? edge : spot(key))
  const scale = phone ? 0.9 : 1.15
  return {
    nodes: PARTS.map(({ key }) => [...spot(key), r, 1]),
    paint: PARTS.map(({ key, outside }) => (key === 'acultura-te' ? 'yellow' : outside ? 'outline' : 'full')),
    disks: [x, y, scale],
    links: CONNECTIONS.map(([from, to]) => ({ path: [of(from), of(to)], ends: [from, to] })),
    ring,
    labels: [
      ...PARTS.map(({ key, name }) => under(name, spot(key), r + 3, width, phone, key)),
      under(DISKS.name, [x, y], 13 * scale + 3, width, phone, DISKS.key),
    ],
  }
}

/** Which of the circles become the people and programs in the agent's story. */
const CAST: Record<string, { from: string; name: string; paint: Paint }> = {
  you: { from: 'telegram', name: 'João', paint: 'ink' },
  bot: { from: 'scheduler', name: 'The bot', paint: 'full' },
  agent: { from: 'n8n', name: 'The agent', paint: 'outline' },
  tools: { from: 'uptime-kuma', name: 'Read-only tools', paint: 'full' },
}

/** One request, from Telegram to the agent and back, and the line that the agent can't cross. */
export function agentMap(width: number, height: number, phone: boolean): ServerMap {
  const { place, spot } = fit(phone ? AGENT_PHONE : AGENT, width, height, phone)
  const r = phone ? 14 : 20
  const server = spot('server')
  const cast = Object.entries(CAST)
  const acting = PARTS.map(({ key }) => cast.find(([, { from }]) => from === key))
  const scale = phone ? 1.1 : 1.5
  const path = (keys: string[]) => keys.map(spot)
  const [right] = place([phone ? 360 : 880, 0])
  const [, middle] = spot('tools')
  const [wallStart] = place([phone ? 190 : 430, 0])
  const aside = (text: string, y: number): Label => ({ x: phone ? 0 : right, y, text, align: phone ? 'left' : 'right' })
  return {
    // Circles without a role wait inside the server.
    nodes: acting.map((role) => (role ? [...spot(role[0]), r, 1] : [...server, 0, 1])),
    paint: acting.map((role) => role?.[1].paint ?? 'full'),
    disks: [...server, scale],
    links: [['you', 'bot'], ['bot', 'agent'], ['agent', 'tools'], ['tools', 'server'], ['bot', 'server']].map((ends) => ({
      path: path(ends),
      ends,
    })),
    wall: [[wallStart, middle], [right, middle]],
    steps: STEPS.map(({ path: keys }) => path(keys)),
    labels: [
      ...cast.map(([key, { name }]) => under(name, spot(key), r + 3, width, phone)),
      under('The server', server, 13 * scale + 3, width, phone),
      aside('The agent proposes', phone ? 60 : middle - 34),
      aside('Code decides', phone ? 300 : middle + 10),
    ],
  }
}
