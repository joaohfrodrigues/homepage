/*
 * The living page's sentence, "Get to know [subject] by [way]". Each pair is a
 * view with its own address: `/?know=work&by=skill`, or `/projects/acultura-te?by=category`
 * for a subject with a page of its own.
 */

export type View =
  | 'heart'
  | 'time'
  | 'skill'
  | 'place'
  | 'step'
  | 'category'
  | 'day'
  | 'app'
  | 'agent'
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
  /** Its name in the site's menu. */
  short: string
  /** What João says about it, as he wrote it: only he adds to these or changes them. */
  words?: string
  /** The subject's own colour, as text. */
  color: string
  /** Its own address, for a subject that isn't a part of the home page. */
  path?: string
  /** The project whose guide this subject shows. */
  project?: string
  /** The first is the one it opens with. */
  ways: Way[]
}

const INK = '#16213a'

const BY_AI = 'Written with AI. The longer the bar, the longer the read.'
const IN_WORDS = { href: '#experience', label: 'Read it in words' }
const TIME = 'Data work since 2019, with two roles added along the way. Choose a bar to read about it.'
const PLACE = 'Street and travel photography, near where it was taken. Choose a square to see the picture.'
/** Down the page, to what is told or shown under the view. */
const STORY = '#story'
const CHAPTERS = { href: STORY, label: 'See what each chapter is about' }
const GALLERY = { href: `/photography${STORY}`, label: 'See the gallery' }

export const SUBJECTS: Subject[] = [
  {
    key: 'joao',
    label: 'João',
    short: 'João',
    words:
      'I really give it all when I am surrounded by curious people who are motivated, like to discuss and brainstorm and push me. I like to take projects until the finish line but I also like new technologies and trying to build new things.',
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
    words: 'I feel like the end result is always better when you have someone to ping pong your ideas with.',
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
    words:
      'I started Acultura-te as a way to join mine and my girlfriend’s worlds. We attend various Lisbon cultural events but usually forget about them and this was initially a way to keep a diary of what events we have been to.',
    color: '#7a5600',
    path: '/projects/acultura-te',
    project: 'acultura-te',
    ways: [
      {
        key: 'step',
        view: 'step',
        text: 'Cultural events around Lisbon, put in order every morning.',
        links: [
          { href: 'https://aculturate.pt', label: 'Visit Acultura-te' },
          { href: STORY, label: 'How it works' },
        ],
      },
      {
        key: 'category',
        view: 'category',
        text: 'One dot for each event, by the kind of event it is.',
        links: [
          { href: 'https://aculturate.pt', label: 'Visit Acultura-te' },
          { href: STORY, label: 'How it works' },
        ],
      },
    ],
  },
  {
    key: 'home-server',
    label: 'the home server',
    short: 'Home server',
    words:
      'I really like to keep a movie library, and that was the main reason. Recently, I started exploring how I could use it to learn about networking, privacy and self storage for my photos, documents, passwords and also how to build an agentic system on top of it.',
    color: '#14704c',
    path: '/projects/homelab',
    project: 'raspberry-pi',
    ways: [
      {
        key: 'day',
        view: 'day',
        text: 'From the outside in: 96 health checks a day, seven nightly backups, about a dozen services and two disks with the same data.',
        links: [{ href: STORY, label: 'See how it runs' }],
      },
      {
        key: 'app',
        view: 'app',
        text: 'Some of the apps it runs, what they are connected to, and how they are watched.',
        links: [{ href: STORY, label: 'See how it runs' }],
      },
      {
        key: 'agent',
        view: 'agent',
        text: 'An AI agent helps to look after the server. It answers questions and looks around by itself once a day, but only ordinary code acts, after a tap.',
        links: [{ href: STORY, label: 'See how it runs' }],
      },
    ],
  },
  {
    key: 'house',
    label: 'the House',
    short: 'The House',
    color: '#7540ad',
    path: '/projects/house',
    project: 'house',
    ways: [
      {
        key: 'room',
        view: 'room',
        text: 'A pixel-art flat in Lisbon to walk around, with missions and shared leaderboards. João and Zeno are home.',
        links: [
          { href: '/house', label: 'Play the game' },
          { href: STORY, label: 'How it is made' },
        ],
      },
    ],
  },
  {
    key: 'photography',
    label: 'João’s photography',
    short: 'Photography',
    words:
      'What I do most is travel photography, but I do like to photograph strangers in their daily lives, I think those moments are always beautiful.',
    color: '#1b46a8',
    path: '/photography',
    ways: [{ key: 'place', view: 'place', text: PLACE, links: [{ href: STORY, label: 'See the albums and gallery' }] }],
  },
  {
    key: 'guides',
    label: 'the guides',
    short: 'Guides',
    color: INK,
    path: '/writing',
    ways: [
      { key: 'project', view: 'project', text: BY_AI, links: [CHAPTERS] },
      { key: 'length', view: 'reading', text: BY_AI, links: [CHAPTERS] },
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

/** The choice an address stands for, on the home page or on a subject's own. */
export function choiceAt(path: string, params: URLSearchParams | { get(name: string): string | null }): Choice {
  return choose(SUBJECTS.find((subject) => subject.path === path)?.key ?? params.get('know'), params.get('by'))
}

/** Whether an address is one of the living page's, so that going to another needs no new page. */
export const isLiving = (path: string) => path === '/' || SUBJECTS.some((subject) => subject.path === path)

/** The address of a view; the opening one is the plain home page. */
export function addressOf({ subject, way }: Choice): string {
  const first = way === subject.ways[0]
  if (subject.path) return `${subject.path}${first ? '' : `?by=${way.key}`}`
  return subject === SUBJECTS[0] && first ? '/' : `/?know=${subject.key}&by=${way.key}`
}
