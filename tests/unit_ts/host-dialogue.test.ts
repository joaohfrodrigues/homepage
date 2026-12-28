/// <reference types="bun" />
import { describe, expect, test } from 'bun:test'
import { buildDialogue, hostTips } from '../../src/components/house/dialogues'
import type { VisitorStats } from '../../src/components/house/visitor-stats'

function stats(change: Partial<VisitorStats> = {}): VisitorStats {
  return {
    firstVisit: null,
    visits: 1,
    rooms: {},
    steps: 0,
    bicas: { perfect: 0, good: 0, under: 0, over: 0 },
    bicaBestStreak: 0,
    chats: 1,
    doorTries: 0,
    pets: 0,
    scoops: 0,
    naps: 0,
    outfits: 0,
    cheats: 0,
    missionSteps: [],
    overdoses: 0,
    beers: 0,
    dozes: 0,
    paracetamols: 0,
    terminalEggs: [],
    incidents: 0,
    ...change,
  }
}

/** Stats for a visitor who has done everything the host would point at. */
const SEEN_IT_ALL: Partial<VisitorStats> = {
  bicas: { perfect: 1, good: 0, under: 0, over: 0 },
  pets: 1,
  rooms: { study: 1, bedroom: 1, balcony: 1 },
}

describe('The host', () => {
  test('welcomes the guest on the first chat, and says where to read about the maker', () => {
    const dialogue = buildDialogue('host', { night: false, stats: stats({ chats: 1 }) })
    expect(dialogue.lines[0]).toContain('welcome in')
    expect(dialogue.choices.map((choice) => choice.label)).toEqual([
      'What should I check out?',
      'What do you do for work?',
      'See you around',
    ])
  })

  test('skips the introduction on later chats and gives a tip instead', () => {
    const dialogue = buildDialogue('host', { night: false, stats: stats({ chats: 2 }) })
    expect(dialogue.lines.join(' ')).not.toContain('welcome in')
    const tips = hostTips(stats(), false)
    expect(dialogue.lines.at(-1)).toBe(tips[2 % tips.length])
    expect(dialogue.choices[0].kind).toBe('next')
  })

  test('the follow-up tip is not the one he just gave', () => {
    const later = stats({ chats: 2 })
    const greeting = buildDialogue('host', { night: false, stats: later })
    const followUp = buildDialogue('host-tip', { night: false, stats: later })
    expect(followUp.lines[0]).not.toBe(greeting.lines.at(-1)!)
  })

  test('a later chat opens on a different tip, greeting and goodbye than the one before', () => {
    const say = (chats: number) => buildDialogue('host', { night: false, stats: stats({ chats }) })
    for (const chats of [2, 3, 4, 5]) {
      const before = say(chats)
      const after = say(chats + 1)
      expect(after.lines[0]).not.toBe(before.lines[0])
      expect(after.lines.at(-1)).not.toBe(before.lines.at(-1))
      expect(after.choices.at(-1)!.label).not.toBe(before.choices.at(-1)!.label)
    }
  })

  test('mentions the season on the first chat and now and then, not every time', () => {
    const say = (chats: number) =>
      buildDialogue('host', { night: false, season: 'xmas', stats: stats({ chats }) }).lines.join(' ')
    expect(say(1)).toContain('Feliz Natal')
    expect(say(2)).not.toContain('Feliz Natal')
    expect(say(5)).toContain('Feliz Natal')
  })

  test('tips drop out once done, and the balcony one only shows at night', () => {
    expect(hostTips(stats(SEEN_IT_ALL), true)).toEqual([])
    const noBalcony = { ...SEEN_IT_ALL, rooms: { study: 1, bedroom: 1 } }
    expect(hostTips(stats(noBalcony), false)).toEqual([])
    expect(hostTips(stats(noBalcony), true)).toHaveLength(1)
  })

  test('with nothing left to point at, he makes small talk and offers no more tips', () => {
    const say = (chats: number) => buildDialogue('host', { night: false, stats: stats({ ...SEEN_IT_ALL, chats }) })
    expect(say(4).lines.at(-1)).toContain('Make yourself at home')
    expect(say(5).lines.at(-1)).not.toBe(say(4).lines.at(-1))
    expect(say(5).choices.some((choice) => choice.kind === 'next')).toBe(false)
  })
})

describe('The bathroom cabinet', () => {
  const kinds = (dialogue: { choices: { kind: string }[] }) => dialogue.choices.map((choice) => choice.kind)

  test('offers paracetamol only for a hangover', () => {
    const hungover = buildDialogue('cabinet', { night: false, hungover: true, stats: stats() })
    expect(kinds(hungover)).toEqual(['paracetamol', 'close'])
    const fine = buildDialogue('cabinet', { night: false, stats: stats() })
    expect(kinds(fine)).toEqual(['close'])
  })

  test('says paracetamol is no cure for still drinking or too much coffee', () => {
    const tipsy = buildDialogue('cabinet', { night: false, beers: 3, stats: stats() })
    expect(tipsy.lines.join(' ')).toContain('won’t sober you up')
    expect(kinds(tipsy)).toEqual(['close'])
    const buzzing = buildDialogue('cabinet', { night: false, buzzing: true, stats: stats() })
    expect(buzzing.lines.join(' ')).toContain('too much coffee')
  })

  test('The host points at it on waking, door or no door', () => {
    const shut = buildDialogue('sofa-wake', { night: false, stats: stats() })
    expect(shut.lines.at(-1)).toContain('if you can get that door open')
    const opened = stats({ doorTries: 3, missionSteps: ['ask', 'bica', 'deliver', 'shove'].map((step) => `bathroom/${step}`) })
    expect(buildDialogue('sofa-wake', { night: false, stats: opened }).lines.at(-1)).toContain('over the bathroom sink')
  })
})
