/*
 * The living page's sentence, "Get to know [subject] by [way]". Each pair is a
 * view with its own address: `/?know=work&by=skill`.
 */

export type View =
  | 'heart'
  | 'time'
  | 'skill'
  | 'place'
  | 'step'
  | 'day'
  | 'room'
  | 'reading'
  | 'project'

interface Way {
  key: string
  view: View
  /** A sentence or two under the title, always in the same place, with at most two links. */
  text: string
  links?: { href: string; label: string }[]
}

export interface Subject {
  key: string
  /** As it reads in the sentence. */
  label: string
  /** The name of its mark in the bottom row. */
  short: string
  /** The subject's own colour, as text. */
  color: string
  /** The project whose articles this subject shows; null for the ones about this site. */
  project?: string | null
  /** The first is the one it opens with. */
  ways: Way[]
}

const INK = '#16213a'

const BY_AI = 'Written with AI. The longer the bar, the longer the read.'
const IN_WORDS = { href: '#experience', label: 'Read it in words' }
const TIME = 'Data work since 2019, with two roles added along the way. Choose a bar to read about it.'
const PLACE = 'Street and travel photography, near where it was taken. Choose a square to see the picture.'
const GALLERY = { href: '/photography', label: 'See the gallery' }

export const SUBJECTS: Subject[] = [
  {
    key: 'joao',
    label: 'João',
    short: 'João',
    color: INK,
    ways: [
      {
        key: 'heart',
        view: 'heart',
        text: 'A data engineer in Lisbon, drawn from his own data. Choose a part to look closer.',
      },
      { key: 'time', view: 'time', text: TIME, links: [IN_WORDS] },
      { key: 'place', view: 'place', text: PLACE, links: [GALLERY] },
    ],
  },
  {
    key: 'work',
    label: 'João’s work',
    short: 'Work',
    color: INK,
    ways: [
      {
        key: 'skill',
        view: 'skill',
        text: 'The main skills of each role, from the first job to today. Choose a role to see its own.',
        links: [IN_WORDS],
      },
      { key: 'time', view: 'time', text: TIME, links: [IN_WORDS] },
    ],
  },
  {
    key: 'acultura-te',
    label: 'Acultura-te',
    short: 'Acultura-te',
    color: '#7a5600',
    project: 'acultura-te',
    ways: [
      {
        key: 'step',
        view: 'step',
        text: 'About 3,000 cultural events around Lisbon, put in order every morning.',
        links: [
          { href: 'https://aculturate.pt', label: 'Visit Acultura-te' },
          { href: '/projects/acultura-te', label: 'How it works' },
        ],
      },
      { key: 'articles', view: 'reading', text: BY_AI },
    ],
  },
  {
    key: 'home-server',
    label: 'the home server',
    short: 'Home server',
    color: '#14704c',
    project: 'raspberry-pi',
    ways: [
      {
        key: 'day',
        view: 'day',
        text: 'From the outside in: 96 health checks a day, seven nightly backups, about a dozen services and two disks with the same data.',
        links: [{ href: '/projects/homelab', label: 'See how it runs' }],
      },
      { key: 'articles', view: 'reading', text: BY_AI },
    ],
  },
  {
    key: 'house',
    label: 'the House',
    short: 'The House',
    color: '#7540ad',
    project: null,
    ways: [
      {
        key: 'room',
        view: 'room',
        text: 'A pixel-art flat in Lisbon to walk around, with missions and shared leaderboards. João and Zeno are home.',
        links: [
          { href: '/house', label: 'Play the game' },
          { href: '/projects/house', label: 'How it is made' },
        ],
      },
    ],
  },
  {
    key: 'photography',
    label: 'João’s photography',
    short: 'Photography',
    color: '#1b46a8',
    ways: [{ key: 'place', view: 'place', text: PLACE, links: [GALLERY] }],
  },
  {
    key: 'articles',
    label: 'the articles',
    short: 'Articles',
    color: INK,
    ways: [
      { key: 'project', view: 'project', text: BY_AI },
      { key: 'length', view: 'reading', text: BY_AI },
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
