import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, FileText, Mail } from 'lucide-react'
import houseSnapshot from '@/assets/og-image.png'
import { PersonJsonLd } from '@/components/person-jsonld'
import { ProfilePhoto } from '@/components/profile-photo'
import { SiteHeader } from '@/components/site-header'
import { articleHref } from '@/components/house/writing-centerpieces'
import { getPublishedArticles } from '@/lib/articles'
import { formatDate } from '@/lib/format-date'
import { getProjects } from '@/lib/projects'
import { buildOpenGraphMetadata, GITHUB_URL, HOUSE_PATH, LINKEDIN_URL } from '@/lib/site-config'
import { getWork } from '@/lib/work'
import { employers } from '@/lib/work-history'

const description =
  'João Rodrigues, senior data engineer in Lisbon: data platforms at work, data products on the side, and a pixel-art house to walk around.'

export const metadata: Metadata = {
  description,
  ...buildOpenGraphMetadata({ type: 'website', title: 'João Rodrigues', description, url: '/' }),
}

const BUTTON = 'pixel-button pointer-coarse:min-h-11'
const LATEST_ARTICLES = 5

/**
 * The front door: who João is, his work and writing, readable in seconds and
 * without the game. The house is one click away, at HOUSE_PATH.
 */
export default async function LandingPage() {
  const [work, articles, projects] = await Promise.all([getWork(), getPublishedArticles(), getProjects()])
  const projectTitles = new Map(projects.map((project) => [project.slug, project.title]))
  const latest = articles.slice(0, LATEST_ARTICLES)

  return (
    <div className="min-h-screen bg-[#f6efdf] text-[#2a2233]">
      <PersonJsonLd work={work} />

      <SiteHeader />

      <main className="mx-auto max-w-5xl px-5 pb-16 sm:px-8">
        <section
          aria-labelledby="landing-title"
          className="flex flex-col-reverse gap-8 py-10 sm:flex-row sm:items-start sm:justify-between sm:py-16"
        >
          <div>
            <h1 id="landing-title" className="font-pixel text-3xl text-balance sm:text-5xl">
              {work?.headline ?? 'João Rodrigues'}
            </h1>
            {work?.availability && (
              <p className="mt-4 inline-block border-2 border-[#2d6b4f] bg-[#e3efe6] px-3 py-1 text-sm text-[#1f4d38]">
                {work.availability}
              </p>
            )}
            {work?.summary && <p className="mt-6 max-w-prose text-lg leading-relaxed">{work.summary}</p>}
            <nav aria-label="Contact" className="mt-8 flex flex-wrap gap-3">
              <a
                href={LINKEDIN_URL}
                className={`${BUTTON} bg-[#8e2a20] hover:bg-[#a5372b]`}
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn
              </a>
              <a href={GITHUB_URL} className={BUTTON} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
              {/* Both are off by default (content/work.yaml), to keep them from scrapers. */}
              {work?.cvUrl && (
                <a href={work.cvUrl} className={BUTTON} target="_blank" rel="noopener">
                  <FileText size={14} />
                  CV (PDF)
                </a>
              )}
              {work?.email && (
                <a href={`mailto:${work.email}`} className={BUTTON}>
                  <Mail size={14} />
                  Email
                </a>
              )}
              <Link href="/about" className={BUTTON}>
                Full experience
              </Link>
            </nav>
          </div>
          <ProfilePhoto priority className="w-40 shrink-0 sm:mt-2 sm:w-56" />
        </section>

        {work && work.projects.length > 0 && (
          <section
            id="work"
            aria-labelledby="landing-projects"
            className="scroll-mt-6 border-t-4 border-[#2a2233] py-10"
          >
            <h2 id="landing-projects" className="font-pixel mb-6 text-2xl">
              Projects
            </h2>
            <ul className="grid gap-4 sm:grid-cols-3">
              {work.projects.map((project) => (
                <li key={project.title}>
                  <Link
                    href={project.href}
                    className="group flex h-full flex-col border-2 border-[#2a2233] p-4 hover:bg-[#ebe0c8]"
                  >
                    <span className="font-pixel text-lg group-hover:underline underline-offset-4">{project.title}</span>
                    <span className="mt-2 flex-1 text-sm leading-relaxed text-[#4a4038]">{project.blurb}</span>
                    <span className="mt-3 inline-flex items-center gap-1 text-sm text-[#8e2a20]">
                      Read the write-up <ArrowRight size={12} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {work && work.experience.length > 0 && (
          <section aria-labelledby="landing-experience" className="border-t-4 border-[#2a2233] py-10">
            <h2 id="landing-experience" className="font-pixel mb-6 text-2xl">
              Experience
            </h2>
            <ol className="space-y-5">
              {employers(work.experience).map((employer) => (
                <li key={`${employer.company}-${employer.period}`} className="border-l-4 border-[#2a2233] pl-4">
                  <p className="font-medium">
                    {employer.roles[0].role}
                    {employer.company && <span className="text-[#6d6359]"> · {employer.company}</span>}
                  </p>
                  <p className="text-sm text-[#6d6359]">
                    {employer.period}
                    {employer.roles.length > 1 && ` · ${employer.roles.length} roles`}
                  </p>
                  {employer.roles[0].outcome && (
                    <p className="mt-1 max-w-prose text-sm leading-relaxed">{employer.roles[0].outcome}</p>
                  )}
                </li>
              ))}
            </ol>
            <Link href="/about" className="mt-6 inline-flex items-center gap-1 text-sm text-[#8e2a20] hover:underline">
              Every role, the stack and education <ArrowRight size={12} />
            </Link>
          </section>
        )}

        {latest.length > 0 && (
          <section
            id="writing"
            aria-labelledby="landing-writing"
            className="scroll-mt-6 border-t-4 border-[#2a2233] py-10"
          >
            <h2 id="landing-writing" className="font-pixel mb-6 text-2xl">
              Latest writing
            </h2>
            <ul className="space-y-6">
              {latest.map((article) => (
                <li key={article.slug}>
                  <p className="font-pixel text-sm text-[#6d6359]">
                    {formatDate(article.publishedAt)}
                    {article.project && ` · ${projectTitles.get(article.project) ?? article.project}`}
                  </p>
                  <Link
                    href={articleHref(article)}
                    className="text-lg font-semibold hover:underline underline-offset-4"
                  >
                    {article.title}
                  </Link>
                  {article.description && (
                    <p className="mt-1 max-w-prose text-sm leading-relaxed text-[#4a4038]">{article.description}</p>
                  )}
                </li>
              ))}
            </ul>
            <Link
              href="/writing"
              className="mt-6 inline-flex items-center gap-1 text-sm text-[#8e2a20] hover:underline"
            >
              All writing <ArrowRight size={12} />
            </Link>
          </section>
        )}

        <section aria-labelledby="landing-house" className="border-t-4 border-[#2a2233] py-10">
          <div className="grid items-center gap-8 sm:grid-cols-2">
            <Link href={HOUSE_PATH} className="pixel-window block overflow-hidden" aria-hidden tabIndex={-1}>
              <Image
                src={houseSnapshot}
                alt=""
                className="h-auto w-full"
                style={{ imageRendering: 'pixelated' }}
                sizes="(min-width: 640px) 480px, 100vw"
              />
            </Link>
            <div>
              <h2 id="landing-house" className="font-pixel mb-3 text-2xl">
                Or take the scenic route
              </h2>
              <p className="max-w-prose leading-relaxed">
                The rest of the site lives in a pixel-art Lisbon flat that I drew and built. Walk around it to find my
                photography, the films I watch, my drums, and a few secrets.
              </p>
              <Link href={HOUSE_PATH} className={`${BUTTON} mt-5 bg-[#8e2a20] hover:bg-[#a5372b]`}>
                Enter the house <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
