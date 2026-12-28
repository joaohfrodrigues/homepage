import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, FileText, Mail } from 'lucide-react'
import { PersonJsonLd } from '@/components/person-jsonld'
import { HouseOverlay } from '@/components/house/house-overlay'
import { PageSection } from '@/components/house/look'
import { cn } from '@/lib/utils'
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

/** On the plain page, each entry is a row of the grid: its name in the first quarter, its text in the rest. */
const ROW =
  'site:grid site:gap-x-8 site:gap-y-3 site:border-0 site:border-t site:border-(--line) site:px-4.5 site:py-7 site:sm:px-8 site:lg:grid-cols-4'
const NAME = 'font-medium site:text-xl site:leading-tight site:font-bold'
const WHEN = 'text-sm text-(--quiet) site:text-base'
const PROSE = 'mt-1 max-w-prose text-sm leading-relaxed site:text-lg site:leading-normal'

/** The text of a role: what came of it, and the roles held on top of it, so they don't read as jobs of their own. */
function RoleDetails({ outcome, addedRoles }: Pick<Work['experience'][number], 'outcome' | 'addedRoles'>) {
  return (
    <>
      {outcome && <p className={PROSE}>{outcome}</p>}
      {addedRoles.length > 0 && (
        <ul className="mt-2 space-y-2 text-sm site:mt-4 site:space-y-4 site:text-lg">
          {addedRoles.map(({ role, period, outcome }) => (
            <li key={role}>
              <span className="font-medium site:font-bold">Also {role}</span>{' '}
              <span className="text-(--quiet)">· {period}</span>
              {outcome && <p className="max-w-prose leading-relaxed site:leading-normal">{outcome}</p>}
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

/** João's work in one place, for anyone hiring (content/work.yaml). /work redirects here. */
export default async function AboutPage() {
  const work = await getWork()
  if (!work) notFound()

  return (
    <HouseOverlay
      eyebrow="Work"
      title="About João"
      intro={
        <>
          <p className="font-pixel text-(--link) site:font-semibold site:tracking-normal">{work.headline}</p>
          {work.availability && (
            <p className="mt-3 inline-block border-2 border-[#2d6b4f] bg-[#e3efe6] px-3 py-1 text-sm text-[#1f4d38]">
              {work.availability}
            </p>
          )}
          <p className="mt-4 max-w-prose leading-relaxed">{work.summary}</p>

          <nav aria-label="Contact" className="mt-5 flex flex-wrap gap-3">
            <a href={LINKEDIN_URL} className={`${LINK} bg-(--link) site:hover:bg-(--ink)`} target="_blank" rel="noopener noreferrer">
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
        </>
      }
    >
      <PersonJsonLd work={work} />

      {work.experience.length > 0 && (
        <PageSection title="Experience" flush>
          <ol className="space-y-6 site:space-y-0">
            {employers(work.experience).map(({ company, period, roles }) => {
              const [first, ...others] = roles
              // Several roles at one company: one stay with its own dates, so a promotion doesn't read as a new job.
              const promoted = others.length > 0
              return (
                <li key={`${company}-${period}`} className={cn('border-l-4 border-[#2a2233] pl-4', ROW)}>
                  <div>
                    <p className={NAME}>
                      {promoted ? company : first.role}
                      {!promoted && company && (
                        <span className="text-(--quiet) site:block site:text-lg site:font-normal">
                          <span className="site:hidden"> · </span>
                          {company}
                        </span>
                      )}
                    </p>
                    <p className={WHEN}>{period}</p>
                  </div>
                  <div className="site:lg:col-span-3">
                    {promoted ? (
                      <ol className="mt-3 space-y-4 site:mt-0 site:space-y-8">
                        {roles.map((job) => (
                          <li key={job.role} className="border-l-2 border-[#2a2233]/30 pl-3 site:border-0 site:pl-0">
                            <p className="text-sm font-medium site:text-xl site:font-bold">
                              {job.role}{' '}
                              <span className="font-normal text-(--quiet) site:text-base">· {job.period}</span>
                            </p>
                            <RoleDetails {...job} />
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <RoleDetails {...first} />
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
        </PageSection>
      )}

      {work.projects.length > 0 && (
        <PageSection title="Side projects" flush>
          <ul className="grid gap-4 sm:grid-cols-3 site:gap-0 site:border-t site:border-(--line) site:sm:grid-cols-1 site:lg:grid-cols-3">
            {work.projects.map((project) => (
              <li key={project.title} className="site:border-(--line) site:not-first:border-t site:lg:not-first:border-t-0 site:lg:not-first:border-l">
                <Link
                  href={project.href}
                  className="group flex h-full flex-col border-2 border-[#2a2233] p-4 hover:bg-(--wash) site:border-0 site:px-4.5 site:py-7 site:sm:px-8"
                >
                  <span className="font-pixel text-base group-hover:underline underline-offset-4 site:text-xl">{project.title}</span>
                  <span className="mt-2 flex-1 text-sm leading-relaxed text-[#4a4038] site:text-lg site:leading-normal site:text-(--ink)">
                    {project.blurb}
                  </span>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm text-(--link) site:text-base site:font-semibold">
                    {project.linkLabel || 'Read more'} <ArrowRight size={12} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </PageSection>
      )}

      {work.stack.length > 0 && (
        <PageSection title="Stack" flush>
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[auto_1fr] site:gap-0 site:sm:grid-cols-1">
            {work.stack.map(({ group, items }) => (
              <div key={group} className={cn('contents', ROW, 'site:py-5')}>
                <dt className="font-pixel text-sm text-(--quiet) site:text-xl site:text-(--ink)">{group}</dt>
                <dd className="flex flex-wrap gap-2 site:lg:col-span-3">
                  {items.map((item) => (
                    <span key={item} className="border-2 border-[#2a2233]/30 px-2 py-0.5 text-sm site:border-0 site:bg-(--wash) site:px-3 site:py-1 site:text-base">
                      {item}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </PageSection>
      )}

      {work.education.length > 0 && (
        <PageSection title="Education" flush>
          <ul className="space-y-4 site:space-y-0">
            {work.education.map((school) => (
              <li key={school.degree} className={ROW}>
                <div>
                  <p className="font-medium site:hidden">{school.degree}</p>
                  <p className={WHEN}>
                    {school.school}<span className="site:hidden"> · </span>
                    <span className="site:block">{school.period}</span>
                  </p>
                </div>
                <div className="site:lg:col-span-3">
                  <p className="hidden site:block site:text-xl site:font-bold">{school.degree}</p>
                  {school.note && <p className={PROSE}>{school.note}</p>}
                </div>
              </li>
            ))}
          </ul>
        </PageSection>
      )}

      {work.certifications.length > 0 && (
        <PageSection title="Certifications">
          <ul className="list-inside list-disc space-y-1 text-sm site:text-lg">
            {work.certifications.map((certification) => (
              <li key={certification}>{certification}</li>
            ))}
          </ul>
        </PageSection>
      )}
    </HouseOverlay>
  )
}
