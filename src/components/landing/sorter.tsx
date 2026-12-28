import styles from './landing.module.css'

const COLUMNS = 14
const ROWS = 6
/** The last columns arrive sorted, to show where the rest are going. */
const MIXED_COLUMNS = 11

const SHAPES = [
  { untilColumn: 4, color: '#ffc72e', path: 'M35 20a15 15 0 1 1-30 0a15 15 0 1 1 30 0z' },
  { untilColumn: 8, color: '#fff', path: 'M4 8h32v8a4 4 0 0 0 0 8v8H4v-8a4 4 0 0 0 0-8z' },
  { untilColumn: 11, color: '#a9c1f5', path: 'M20 3l5 11 12 2-9 8 3 12-11-6-11 6 3-12-9-8 12-2z' },
  { untilColumn: 14, color: '#ff7a59', path: 'M4 34V18a16 16 0 0 1 32 0v16z' },
]

/** A small seeded generator (mulberry32), so every render scatters the shapes the same way. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function scatter() {
  const random = seeded(11)
  const around = (spread: number) => (random() * 2 - 1) * spread
  const spots = Array.from({ length: MIXED_COLUMNS * ROWS }, (_, i) => ({ x: i % MIXED_COLUMNS, y: Math.floor(i / MIXED_COLUMNS) }))
  for (let i = spots.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[spots[i], spots[j]] = [spots[j], spots[i]]
  }
  return Array.from({ length: COLUMNS * ROWS }, (_, i) => {
    const x = i % COLUMNS
    const y = Math.floor(i / COLUMNS)
    const shape = SHAPES.find(({ untilColumn }) => x < untilColumn)!
    const spot = x < MIXED_COLUMNS ? spots.pop() : undefined
    if (!spot) return { x, y, shape, mixed: 'none' }
    // Messier on the left, tidier towards the sorted columns.
    const mess = 1 - spot.x / COLUMNS
    const toX = Math.min(Math.max(spot.x + around(0.42) * mess, 0), MIXED_COLUMNS - 0.8)
    const toY = Math.min(Math.max(spot.y + around(0.5) * mess, 0), ROWS - 1)
    const percent = (n: number) => `${Math.round(n * 100)}%`
    return { x, y, shape, mixed: `translate(${percent(toX - x)}, ${percent(toY - y)}) rotate(${Math.round(around(150) * mess)}deg)` }
  })
}

const TILES = scatter()

/** Scattered listings that line up by kind when sorted. A checkbox does the work, so it needs no JavaScript. */
export function Sorter() {
  return (
    <div className={styles.sorter}>
      <input type="checkbox" id="sort-data" className={styles.sortToggle} />
      <div className={styles.tiles} aria-hidden>
        {TILES.map(({ x, y, shape, mixed }) => (
          <span
            key={`${x}-${y}`}
            style={
              {
                left: `${(x / COLUMNS) * 100}%`,
                top: `${(y / ROWS) * 100}%`,
                width: `${100 / COLUMNS}%`,
                height: `${100 / ROWS}%`,
                '--mixed': mixed,
                '--x': x,
                '--y': y,
              } as React.CSSProperties
            }
          >
            <svg viewBox="0 0 40 40" className={mixed === 'none' ? undefined : styles.drifting}>
              <path d={shape.path} fill={shape.color} />
            </svg>
          </span>
        ))}
      </div>
      <label htmlFor="sort-data">
        <span className={styles.whenMixed}>Sort the data</span>
        <span className={styles.whenSorted}>Mix it up again</span>
      </label>
    </div>
  )
}
