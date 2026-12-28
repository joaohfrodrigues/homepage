import { getPublishedArticles } from '@/lib/articles'
import { articleHref } from '@/components/house/writing-centerpieces'
import { AUTHOR_NAME, GITHUB_URL, LINKEDIN_URL, SITE_URL } from '@/lib/site-config'
import { getWork } from '@/lib/work'

export const dynamic = 'force-static'

/** The landing page as plain text (llmstxt.org), from the same content, so the two can't disagree. */
export async function GET() {
  const [work, articles] = await Promise.all([getWork(), getPublishedArticles()])
  const url = (href: string) => (href.startsWith('/') ? `${SITE_URL}${href}` : href)
  const section = (title: string, lines: string[]) => (lines.length > 0 ? [`## ${title}`, lines.join('\n')] : [])

  const text = [
    `# ${AUTHOR_NAME}`,
    `> ${work?.headline ?? 'Data Engineer · Lisbon'}`,
    ...(work ? [work.claim, work.summary, work.availability].filter(Boolean) : []),
    ...section('Contact', [`- LinkedIn: ${LINKEDIN_URL}`, `- GitHub: ${GITHUB_URL}`]),
    ...section('What I bring', work?.strengths.map(({ title, text }) => `- ${title}: ${text}`) ?? []),
    ...section(
      'Experience',
      work?.experience.flatMap(({ role, company, period, outcome, addedRoles }) => [
        `- ${role}, ${company}, ${period}: ${outcome}`,
        ...addedRoles.map((added) => `  - Also ${added.role}, ${added.period}: ${added.outcome}`),
      ]) ?? [],
    ),
    ...section(
      'Projects',
      work?.projects.map(({ title, href, siteUrl, blurb }) => {
        const writeUp = siteUrl ? ` Write-up: ${url(href)}` : ''
        return `- [${title}](${siteUrl || url(href)}): ${blurb}${writeUp}`
      }) ?? [],
    ),
    ...section('Skills', work?.stack.map(({ group, items }) => `- ${group}: ${items.join(', ')}`) ?? []),
    ...section('Education', work?.education.map(({ degree, school, period }) => `- ${degree}, ${school}, ${period}`) ?? []),
    ...section('Certifications', work?.certifications.map((certification) => `- ${certification}`) ?? []),
    ...section('Writing', articles.map((article) => `- [${article.title}](${url(articleHref(article))}): ${article.description}`)),
  ].join('\n\n')

  return new Response(`${text}\n`, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
