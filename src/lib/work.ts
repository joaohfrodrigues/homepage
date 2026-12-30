import fs from 'fs'
import path from 'path'
import type { PictureName } from '@/components/landing/pictures'
import { reader } from './reader'

export interface Work {
  headline: string
  /** One sentence beside the name on the landing page. */
  claim: string
  summary: string
  availability: string
  cvUrl: string
  email: string
  strengths: { title: string; text: string; picture: PictureName }[]
  experience: {
    role: string
    company: string
    period: string
    current: boolean
    tags: readonly string[]
    outcome: string
    /** Held on top of the role, like Scrum Master. */
    addedRoles: readonly { role: string; period: string; outcome: string }[]
  }[]
  stack: { group: string; items: string[] }[]
  projects: { title: string; blurb: string; tags: readonly string[]; picture: PictureName | 'house'; href: string; linkLabel: string; siteUrl: string }[]
  education: { degree: string; school: string; period: string; note: string }[]
  certifications: string[]
}

/** The drawing and live site of each project that has articles, by the project's slug. */
export async function getProjectExtras(): Promise<Map<string, { picture?: PictureName; siteUrl: string }>> {
  const work = await getWork()
  return new Map(
    work?.projects.map(({ href, picture, siteUrl }) => [
      picture === 'raspberry-pi' ? picture : href.split('/').at(-1)!,
      { picture: picture === 'house' ? undefined : picture, siteUrl },
    ]),
  )
}

/** A full URL, or a path under public/ that is really there, so the CV button never leads to a 404. */
function hasFile(url: string): boolean {
  if (!url) return false
  if (!url.startsWith('/')) return true
  return fs.existsSync(path.join(process.cwd(), 'public', url))
}

/** João's work (the landing page, /about and /llms.txt), edited as the Keystatic `work` singleton (content/work.yaml). */
export async function getWork(): Promise<Work | null> {
  const work = await reader.singletons.work.read()
  if (!work) return null
  return {
    ...work,
    cvUrl: hasFile(work.cvUrl) ? work.cvUrl : '',
    experience: work.experience
      .filter((job) => job.role)
      .map((job) => ({ ...job, addedRoles: job.addedRoles.filter((added) => added.role) })),
    stack: work.stack
      .map(({ group, items }) => ({
        group,
        items: items
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
      }))
      .filter(({ items }) => items.length > 0),
    strengths: work.strengths.filter((strength) => strength.title),
    projects: work.projects.filter((project) => project.title),
    education: work.education.filter((school) => school.degree),
    certifications: work.certifications.filter(Boolean),
  }
}
