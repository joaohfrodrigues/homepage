/*
 * Acultura-te's events, counted from the two files its site publishes for
 * browsers after each morning's import: what is still on, and what has ended.
 */

export interface EventCounts {
  total: number
  /** Not over yet. */
  current: number
  /** First seen on the day of the last import. */
  added: number
  /** Largest first, with the small ones and those without one together at the end. */
  categories: { name: string; count: number }[]
}

const HOST = process.env.ACULTURATE_DATA_HOST || 'https://data.aculturate.pt'
const HOUR = 3600
/** How many categories are named; the rest are counted together. */
const NAMED = 7

/** Where an ended event keeps its category, in the array the file has for each. */
const PAST_CATEGORY = 4

const NAMES: Record<string, string> = {
  talk: 'Talks',
  exhibition: 'Exhibitions',
  workshop: 'Workshops',
  'guided tours': 'Guided tours',
  'food & drink': 'Food and drink',
}

const nameOf = (key: string) => NAMES[key] ?? key[0].toUpperCase() + key.slice(1)

/** Null when a file isn't in the shape it should be, so a change there never shows wrong numbers here. */
export function countEvents(current: unknown, ended: unknown): EventCounts | null {
  const { events, today } = (current ?? {}) as { events?: { category?: unknown; added?: unknown }[]; today?: unknown }
  const { past } = (ended ?? {}) as { past?: unknown[][] }
  if (!Array.isArray(events) || !Array.isArray(past) || events.length === 0) return null

  const counts = new Map<string, number>()
  for (const key of [...events.map(({ category }) => category), ...past.map((event) => event[PAST_CATEGORY])]) {
    const name = typeof key === 'string' && key && key !== 'other' ? nameOf(key) : ''
    counts.set(name, (counts.get(name) ?? 0) + 1)
  }
  const named = [...counts].filter(([name]) => name).sort(([, a], [, b]) => b - a)
  if (named.length === 0) return null
  const total = events.length + past.length
  const categories = named.slice(0, NAMED).map(([name, count]) => ({ name, count }))
  const rest = total - categories.reduce((sum, { count }) => sum + count, 0)
  return {
    total,
    current: events.length,
    added: events.filter(({ added }) => added === today).length,
    categories: rest > 0 ? [...categories, { name: 'Everything else', count: rest }] : categories,
  }
}

/** The same as the living page's dots, as a sentence. */
export function eventsInWords({ total, current, categories }: EventCounts) {
  const n = (count: number) => count.toLocaleString('en-GB')
  const kinds = categories.map(({ name, count }) => `${name.toLowerCase()} ${n(count)}`).join(', ')
  return `${n(total)} events so far, ${n(current)} of them on now or still to come. By category: ${kinds}.`
}

/** The counts, read at most once an hour; null when the files can't be read. */
export async function getEventCounts(): Promise<EventCounts | null> {
  const read = async (file: string): Promise<unknown> => {
    const response = await fetch(`${HOST}/snapshot/${file}.json`, {
      next: { revalidate: HOUR },
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) throw new Error(`${file}: ${response.status}`)
    return response.json()
  }
  try {
    return countEvents(...((await Promise.all([read('events'), read('search')])) as [unknown, unknown]))
  } catch (error) {
    console.warn('Acultura-te’s event counts are unavailable:', error)
    return null
  }
}
