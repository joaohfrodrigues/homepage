import type { RoomId } from './layout'

export type TopicId =
  | 'work'
  | 'writing'
  | 'camera'

/** A subject of the site and the piece of furniture that opens it. */
export interface Topic {
  id: TopicId
  room: RoomId
  /** The furniture, as the HUD names it. */
  item: string
  title: string
  /** What you see when you look at the item. */
  look: string
  href: string
}

export const TOPICS: Topic[] = [
  {
    id: 'work',
    room: 'study',
    item: 'Workstation',
    title: 'Work',
    look: 'A wide monitor with a terminal open on the Raspberry Pi blinking away at the end of the desk, and a mug gone cold beside it.',
    href: '/about',
  },
  {
    id: 'writing',
    room: 'study',
    item: 'Bookshelves',
    title: 'Writing & projects',
    look: 'Shelves of notebooks and printouts: side projects and the ideas behind them.',
    href: '/writing',
  },
  {
    id: 'camera',
    room: 'study',
    item: 'Camera on its tripod',
    title: 'Photography',
    look: 'A camera on its tripod by the window, pointed at the rooftops.',
    href: '/photography',
  },
]

export function getTopic(id: TopicId): Topic {
  return TOPICS.find((topic) => topic.id === id)!
}
