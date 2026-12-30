/*
 * The living page's sentence, "Get to know [subject] by [way]". Each pair is a
 * view with its own address: `/?know=work&by=skill`.
 */

export type View =
  | 'heart'
  | 'time'
  | 'skill'
  | 'place'
  | 'light'
  | 'facts'
  | 'step'
  | 'day'
  | 'room'
  | 'reading'
  | 'project'

export interface Way {
  key: string
  view: View
}

export interface Subject {
  key: string
  /** As it reads in the sentence. */
  label: string
  /** As it reads in the row of buttons. */
  short: string
  /** The subject's own colour, as text. */
  color: string
  /** The project whose articles this subject shows; null for the ones about this site. */
  project?: string | null
  /** The first is the one it opens with. */
  ways: Way[]
}

const INK = '#16213a'

export const SUBJECTS: Subject[] = [
  {
    key: 'joao',
    label: 'João',
    short: 'João',
    color: INK,
    ways: [
      { key: 'heart', view: 'heart' },
      { key: 'time', view: 'time' },
      { key: 'place', view: 'place' },
      { key: 'facts', view: 'facts' },
    ],
  },
  {
    key: 'work',
    label: 'João’s work',
    short: 'Work',
    color: INK,
    ways: [
      { key: 'skill', view: 'skill' },
      { key: 'time', view: 'time' },
    ],
  },
  {
    key: 'acultura-te',
    label: 'Acultura-te',
    short: 'Acultura-te',
    color: '#7a5600',
    project: 'acultura-te',
    ways: [
      { key: 'step', view: 'step' },
      { key: 'articles', view: 'reading' },
    ],
  },
  {
    key: 'home-server',
    label: 'the home server',
    short: 'Home server',
    color: '#14704c',
    project: 'raspberry-pi',
    ways: [
      { key: 'day', view: 'day' },
      { key: 'articles', view: 'reading' },
    ],
  },
  {
    key: 'house',
    label: 'the House',
    short: 'The House',
    color: '#7540ad',
    project: null,
    ways: [
      { key: 'room', view: 'room' },
      { key: 'articles', view: 'reading' },
    ],
  },
  {
    key: 'photography',
    label: 'João’s photography',
    short: 'Photography',
    color: '#1b46a8',
    ways: [
      { key: 'light', view: 'light' },
      { key: 'place', view: 'place' },
    ],
  },
  {
    key: 'articles',
    label: 'the articles',
    short: 'Articles',
    color: INK,
    ways: [
      { key: 'project', view: 'project' },
      { key: 'length', view: 'reading' },
    ],
  },
]

export interface Choice {
  subject: Subject
  way: Way
}

/** The subject and way an address asks for, or the nearest ones that exist. */
export function choose(know?: string | null, by?: string | null): Choice {
  const subject = SUBJECTS.find(({ key }) => key === know) ?? SUBJECTS[0]
  return { subject, way: subject.ways.find(({ key }) => key === by) ?? subject.ways[0] }
}

/** The address of a view; the opening one is the plain home page. */
export function addressOf({ subject, way }: Choice): string {
  if (subject === SUBJECTS[0] && way === subject.ways[0]) return '/'
  return `/?know=${subject.key}&by=${way.key}`
}
