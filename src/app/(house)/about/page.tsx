import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, FileText, Mail } from 'lucide-react'
import { PersonJsonLd } from '@/components/person-jsonld'
import { HouseOverlay } from '@/components/house/house-overlay'
import { getWork, type Work } from '@/lib/work'
import { employers } from '@/lib/work-history'
import { buildOpenGraphMetadata, GITHUB_URL, LINKEDIN_URL } from '@/lib/site-config'

const description =
  'João Rodrigues, senior data engineer in Lisbon: experience, side projects, stack and education.'

export const metadata: Metadata = {
  title: 'About',
  description,
  ...buildOpenGraphMetadata({ type: 'website', title: 'João Rodrigues', description, url: '/about', ownImage: true }),
}

const LINK = 'pixel-button pointer-coarse:min-h-11'

/** Roles held on top of a job, so they don't read as jobs of their own. */
function AddedRoles({ roles }: { roles: Work['experience'][number]['addedRoles'] }) {
  if (roles.length === 0) return null
  return (
    <ul className="mt-2 space-y-2 text-sm">
      {roles.map(({ role, period, outcome }) => (
        <li key={role}>
          <span className="font-medium">Also {role}</span> <span className="text-[#6d6359]">· {period}</span>
          {outcome && <p className="max-w-prose leading-relaxed">{outcome}</p>}
        </li>
      ))}
    </ul>
  )
}

/** João's work in one place, for anyone hiring (content/work.yaml). /work redirects here. */
export default async function AboutPage() {
  const work = await getWork()
  if (!work) notFound()

  return (
    <HouseOverlay eyebrow="Work" title="About João">
      <PersonJsonLd work={work} />
      <p className="font-pixel text-(--link)">{work.headline}</p>
      {work.availability && (
        <p className="mt-3 inline-block border-2 border-[#2d6b4f] bg-[#e3efe6] px-3 py-1 text-sm text-[#1f4d38]">
          {work.availability}
        </p>
      )}
      <p className="mt-4 max-w-prose leading-relaxed">{work.summary}</p>

      <nav aria-label="Contact" className="mt-5 flex flex-wrap gap-3">
        <a href={LINKEDIN_URL} className={`${LINK} bg-(--link)`} target="_blank" rel="noopener noreferrer">
          LinkedIn
        </a>
        <a href={GITHUB_URL} className={LINK} target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
        {/* Both are off by default (content/work.yaml), to keep them from scrapers. */}
        {work.cvUrl && (
          <a href={work.cvUrl} className={LINK} target="_blank" rel="noopener">
            <FileText size={14} />
            CV (PDF)
          </a>
        )}
        {work.email && (
          <a href={`mailto:${work.email}`} className={LINK}>
            <Mail size={14} />
            Email
          </a>
        )}
      </nav>

      {work.experience.length > 0 && (
        <section className="mt-10" aria-labelledby="about-experience">
          <h2 id="about-experience" className="font-pixel mb-4 text-xl">
            Experience
          </h2>
          <ol className="space-y-6">
            {employers(work.experience).map((employer) =>
              employer.roles.length === 1 ? (
                <li key={`${employer.company}-${employer.period}`} className="border-l-4 border-[#2a2233] pl-4">
                  <p className="font-medium">
                    {employer.roles[0].role}
                    {employer.company && <span className="text-[#6d6359]"> · {employer.company}</span>}
                  </p>
                  <p className="text-sm text-[#6d6359]">{employer.period}</p>
                  {employer.roles[0].outcome && <p className="mt-1 max-w-prose text-sm leading-relaxed">{employer.roles[0].outcome}</p>}
                  <AddedRoles roles={employer.roles[0].addedRoles} />
                </li>
              ) : (
                // Several roles at one company: one stay with its own dates, so a promotion doesn't read as a new job.
                <li key={`${employer.company}-${employer.period}`} className="border-l-4 border-[#2a2233] pl-4">
                  <p className="font-medium">{employer.company}</p>
                  <p className="text-sm text-[#6d6359]">
                    {employer.period}
                  </p>
                  <ol className="mt-3 space-y-4">
                    {employer.roles.map((job) => (
                      <li key={job.role} className="border-l-2 border-[#2a2233]/30 pl-3">
                        <p className="text-sm font-medium">
                          {job.role} <span className="font-normal text-[#6d6359]">· {job.period}</span>
                        </p>
                        {job.outcome && <p className="mt-1 max-w-prose text-sm leading-relaxed">{job.outcome}</p>}
                        <AddedRoles roles={job.addedRoles} />
                      </li>
                    ))}
                  </ol>
                </li>
              ),
            )}
          </ol>
        </section>
      )}

      {work.projects.length > 0 && (
        <section className="mt-10" aria-labelledby="about-projects">
          <h2 id="about-projects" className="font-pixel mb-4 text-xl">
            Side projects
          </h2>
          <ul className="grid gap-4 sm:grid-cols-3">
            {work.projects.map((project) => (
              <li key={project.title}>
                <Link
                  href={project.href}
                  scroll={false}
                  className="group flex h-full flex-col border-2 border-[#2a2233] p-4 hover:bg-(--wash)"
                >
                  <span className="font-pixel text-base group-hover:underline underline-offset-4">{project.title}</span>
                  <span className="mt-2 flex-1 text-sm leading-relaxed text-[#4a4038]">{project.blurb}</span>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm text-(--link)">
                    {project.linkLabel || 'Read more'} <ArrowRight size={12} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {work.stack.length > 0 && (
        <section className="mt-10" aria-labelledby="about-stack">
          <h2 id="about-stack" className="font-pixel mb-4 text-xl">
            Stack
          </h2>
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[auto_1fr]">
            {work.stack.map(({ group, items }) => (
              <div key={group} className="contents">
                <dt className="font-pixel text-sm text-[#6d6359]">{group}</dt>
                <dd className="flex flex-wrap gap-2">
                  {items.map((item) => (
                    <span key={item} className="border-2 border-[#2a2233]/30 px-2 py-0.5 text-sm">
                      {item}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {(work.education.length > 0 || work.certifications.length > 0) && (
        <section className="mt-10 grid gap-8 sm:grid-cols-2" aria-label="Education and certifications">
          {work.education.length > 0 && (
            <div>
              <h2 className="font-pixel mb-4 text-xl">Education</h2>
              <ul className="space-y-4">
                {work.education.map((school) => (
                  <li key={school.degree}>
                    <p className="font-medium">{school.degree}</p>
                    <p className="text-sm text-[#6d6359]">
                      {school.school} · {school.period}
                    </p>
                    {school.note && <p className="mt-1 text-sm leading-relaxed">{school.note}</p>}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {work.certifications.length > 0 && (
            <div>
              <h2 className="font-pixel mb-4 text-xl">Certifications</h2>
              <ul className="list-inside list-disc space-y-1 text-sm">
                {work.certifications.map((certification) => (
                  <li key={certification}>{certification}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
    </HouseOverlay>
  )
}
