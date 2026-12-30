import { WORK_PATH } from '@/lib/site-links'

/** A page the terminal can list as a file or folder. */
interface SitePage {
  slug: string
  title: string
}

/** What the workstation's terminal knows about, from the Work content and the rest of the site. */
export interface WorkstationInfo {
  projects: { name: string; href: string }[]
  /** The writing: project series with their articles, then standalone articles. */
  writing: { projects: (SitePage & { articles: SitePage[] })[]; articles: SitePage[] }
  /** Photo collections. */
  albums: SitePage[]
}

export type TerminalOutput =
  | { kind: 'sorter' }
  | { kind: 'text'; text: string }
  | { kind: 'links'; links: TerminalLink[] }

export interface TerminalLink {
  showArrow?: boolean
  label: string
  /** Where it goes; without one it's just a name, like a file with no page of its own. */
  href?: string
  /** A file rather than a page, opened in a new tab. */
  download?: boolean
}

/** The work, on the home page outside the house. */
export const WORK_LINK = { label: 'work.html: experience, projects, stack', href: WORK_PATH }

/** The machine a prompt is on: the desk itself, or the Pi once logged in. */
export type TerminalHost = 'desk' | 'pi'

/** One command at the prompt and what it printed. */
export interface TerminalEntry {
  host: TerminalHost
  /** The working directory the command ran in, as the prompt shows it; `~` if left out. */
  cwd?: string
  /** Typed into vim rather than at the shell. */
  vim?: boolean
  command: string
  output: TerminalOutput[]
}

/** Where the session ends up, and so where the cursor waits. */
const SESSION_HOST = 'pi'

/**
 * The session already on the workstation's screen when the visitor sits down:
 * logged into the Raspberry Pi at the end of the desk, as the home server
 * series' terminal was. The visitor carries on from it at the prompt (see
 * `terminal-commands.ts`).
 */
export function workstationSession(info: WorkstationInfo): TerminalEntry[] {
  const session: TerminalEntry[] = [
    {
      host: 'desk',
      command: 'ssh pi',
      output: [{ kind: 'text', text: 'Raspberry Pi 5 · a dozen services, mirrored disks and nightly backups. Shared in ~/projects/home-server.' }],
    },
    { host: SESSION_HOST, command: 'whoami', output: [{ kind: 'text', text: 'guest (on the Pi)' }] },
  ]
  if (info.projects.length > 0) {
    session.push({
      host: SESSION_HOST,
      command: 'ls ~/projects',
      output: [{ kind: 'links', links: info.projects.map(({ name, href }) => ({ label: `${name}/`, href })) }],
    })
  }
  session.push({ host: SESSION_HOST, command: 'open ~/work', output: [{ kind: 'links', links: [WORK_LINK] }] })
  return session
}
