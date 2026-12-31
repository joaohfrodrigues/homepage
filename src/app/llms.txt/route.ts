import { getPublishedArticles } from '@/lib/articles'
import { articleHref } from '@/components/house/writing-centerpieces'
import { AUTHOR_NAME, CHANGELOG_PATH, GITHUB_URL, LINKEDIN_URL, SITE_URL } from '@/lib/site-config'
import { DISKS, PARTS, STEPS } from '@/components/living/server-map'
import { SUBJECTS } from '@/components/living/views'
import { getChangelog } from '@/lib/changelog'
import { eventsInWords, getEventCounts } from '@/lib/events'
import { getAllCollections } from '@/lib/photos'
import { getWork } from '@/lib/work'

export const dynamic = 'force-static'
export const revalidate = 3600

/** The home page as plain text (llmstxt.org), from the same content, so the two can't disagree. */
export async function GET() {
  const [work, articles, events, changelog] = await Promise.all([getWork(), getPublishedArticles(), getEventCounts(), getChangelog()])
  const url = (href: string) => (href.startsWith('/') ? `${SITE_URL}${href}` : href)
  const section = (title: string, lines: string[]) => (lines.length > 0 ? [`## ${title}`, lines.join('\n')] : [])

  const text = [
    `# ${AUTHOR_NAME}`,
    `> ${work?.headline ?? 'Data Engineer · Lisbon'}`,
    ...(work ? [work.claim, work.summary, work.availability].filter(Boolean) : []),
    ...section('In João’s own words', SUBJECTS.flatMap(({ short, words }) => (words ? [`- ${short}: "${words}"`] : []))),
    ...section('Contact', [`- LinkedIn: ${LINKEDIN_URL}`, `- GitHub: ${GITHUB_URL}`]),
    ...section(
      'Selected projects',
      work?.projects.map(({ title, href, siteUrl, blurb, tags, picture }) => {
        const writeUp = siteUrl ? ` Write-up: ${url(href)}` : ''
        const counts = picture === 'posters' && events ? ` ${eventsInWords(events)}` : ''
        return `- [${title}](${siteUrl || url(href)}): ${blurb}${counts} ${tags.join(', ')}.${writeUp}`
      }) ?? [],
    ),
    ...section('Some of the home server’s parts', [...PARTS, DISKS].map(({ name, text }) => `- ${name}: ${text}`)),
    ...section('A request to the home server’s AI agent', STEPS.map(({ title, text }, i) => `${i + 1}. ${title}: ${text}`)),
    ...section(
      'Experience',
      work?.experience.flatMap(({ role, company, period, outcome, addedRoles, tags }) => [
        `- ${role}, ${company}, ${period}: ${outcome} ${tags.join(', ')}.`,
        ...addedRoles.map((added) => `  - Also ${added.role}, ${added.period}: ${added.outcome}`),
      ]) ?? [],
    ),
    ...section(
      'Photography',
      getAllCollections().map(({ title, slug, totalPhotos }) => `- [${title}](${url(`/photography/${slug}`)}): ${totalPhotos} photos`),
    ),
    ...section('Skills', work?.stack.map(({ group, items }) => `- ${group}: ${items.join(', ')}`) ?? []),
    ...section('Education', work?.education.map(({ degree, school, period }) => `- ${degree}, ${school}, ${period}`) ?? []),
    ...section('Certifications', work?.certifications.map((certification) => `- ${certification}`) ?? []),
    ...section('Guides (how each project works today, written with AI)', articles.map((article) => `- [${article.title}](${url(articleHref(article))}): ${article.description} Updated ${article.updatedAt}.`)),
    ...section(
      `Changelog (${url(CHANGELOG_PATH)})`,
      changelog.slice(0, 4).flatMap(({ week, changes }) => changes.map(({ project, text }) => `- Week of ${week}, ${project}: ${text}`)),
    ),
  ].join('\n\n')

  return new Response(`${text}\n`, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
