/// <reference types="bun" />
import { describe, expect, test } from 'bun:test'
import { workstationSession, type WorkstationInfo } from '../../src/components/house/terminal-session'

const INFO: WorkstationInfo = {
  projects: [
    { name: 'acultura-te', href: '/writing/projects/acultura-te' },
    { name: 'home-server', href: '/writing/projects/raspberry-pi' },
    { name: 'this-site', href: '/writing/how-this-site-works' },
  ],
  writing: { projects: [], articles: [] },
  albums: [],
}

const links = (info: WorkstationInfo, command: string) =>
  workstationSession(info)
    .find((entry) => entry.command === command)!
    .output.flatMap((output) => (output.kind === 'links' ? output.links : []))

describe('The workstation terminal', () => {
  test('logs into the Pi, then lists the projects and the way to the work', () => {
    const session = workstationSession(INFO)
    expect(session.map((entry) => `${entry.host}$ ${entry.command}`)).toEqual([
      'desk$ ssh pi',
      'pi$ whoami',
      'pi$ ls ~/projects',
      'pi$ open ~/work',
    ])
  })

  test('links the home server series on the bookshelves as a project, not a dedicated object', () => {
    expect(links(INFO, 'ls ~/projects')).toContainEqual({ label: 'home-server/', href: '/writing/projects/raspberry-pi' })
  })

  test('ends on a link to the work', () => {
    expect(links(INFO, 'open ~/work')).toEqual([{ label: 'work.html: experience, projects, stack', href: '/?know=work&by=time' }])
  })

  test('skips what it does not know', () => {
    const commands = workstationSession({ ...INFO, projects: [] }).map((entry) => entry.command)
    expect(commands).toEqual(['ssh pi', 'whoami', 'open ~/work'])
  })
})
