import type { Metadata } from 'next'
import { HouseOverlay } from '@/components/house/house-overlay'
import { PageSection } from '@/components/house/look'
import { ChangelogList } from '@/components/writing/changelog-list'
import { getChangelog } from '@/lib/changelog'
import { buildOpenGraphMetadata, CHANGELOG_PATH } from '@/lib/site-config'

const description = 'What changed in the projects, week by week. Quiet weeks are left out.'

export const metadata: Metadata = {
  title: 'Changelog',
  description,
  ...buildOpenGraphMetadata({ type: 'website', title: 'Changelog', description, url: CHANGELOG_PATH }),
}

export default async function ChangelogPage() {
  return (
    <HouseOverlay
      title="Changelog"
      back={{ href: '/writing', label: 'Bookshelves' }}
      trail={[{ href: '/writing', label: 'Guides' }]}
      intro={<p>{description} Written with AI.</p>}
    >
      <PageSection title="By week">
        <ChangelogList weeks={await getChangelog()} />
      </PageSection>
    </HouseOverlay>
  )
}
