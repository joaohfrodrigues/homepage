import type { RoomId } from './layout'
import { WORK_PATH } from '@/lib/site-links'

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
  href: string
}

export const TOPICS: Topic[] = [
  {
    id: 'work',
    room: 'study',
    item: 'Workstation',
    title: 'Work',
    href: WORK_PATH,
  },
  {
    id: 'writing',
    room: 'study',
    item: 'Bookshelves',
    title: 'Writing & projects',
    href: '/writing',
  },
  {
    id: 'camera',
    room: 'study',
    item: 'Camera on its tripod',
    title: 'Photography',
    href: '/photography',
  },
]

export function getTopic(id: TopicId): Topic {
  return TOPICS.find((topic) => topic.id === id)!
}
