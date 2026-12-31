import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LivingPage } from '@/components/living/living-page'
import { SiteFrame } from '@/components/site-frame'
import { SUBJECTS } from '@/components/living/views'
import { buildOpenGraphMetadata, PLAIN_TEXT_PATH } from '@/lib/site-config'
import { getSiteFrame, getWork } from '@/lib/work'

/** Acultura-te's events are counted again at most once an hour. */
export const revalidate = 3600
export const dynamicParams = false

const ROOT = '/projects/'

export function generateStaticParams() {
  return SUBJECTS.flatMap(({ path }) => (path?.startsWith(ROOT) ? [{ slug: path.slice(ROOT.length) }] : []))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const project = (await getWork())?.projects.find(({ href }) => href === ROOT + slug)
  if (!project) notFound()
  const { title, blurb: description, href: url } = project
  return {
    title,
    description,
    ...buildOpenGraphMetadata({ type: 'website', title, description, url }),
    alternates: { canonical: url, types: { 'text/plain': PLAIN_TEXT_PATH } },
  }
}

/** The living page, opened on a project. */
export default async function ProjectPage({ params }: Props) {
  const { slug } = await params
  return (
    <SiteFrame home {...await getSiteFrame()}>
      <LivingPage opening={SUBJECTS.find(({ path }) => path === ROOT + slug)?.key} />
    </SiteFrame>
  )
}
