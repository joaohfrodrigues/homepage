import type { Metadata } from 'next'
import { getPhotos, getAllCollections, computeAlbumBadges } from '@/lib/photos'
import { GalleryClient } from '@/components/photography/gallery-client'
import { AlbumCard } from '@/components/photography/album-card'
import { HouseOverlay } from '@/components/house/house-overlay'
import { PageSection } from '@/components/house/look'
import { buildOpenGraphMetadata } from '@/lib/site-config'

const description = 'Street and travel photography.'

export const metadata: Metadata = {
  title: 'Photography',
  description,
  ...buildOpenGraphMetadata({
    type: 'website',
    title: 'Photography',
    description,
    url: '/photography',
  }),
}

export default async function PhotographyPage() {
  const [{ photos, hasMore }, collections] = await Promise.all([
    getPhotos({ page: 1, perPage: 30, sort: 'popular' }),
    getAllCollections(),
  ])
  const badges = computeAlbumBadges(collections)

  return (
    <HouseOverlay title="Photography" intro={<p className="text-(--quiet) site:text-(--ink)">{description}</p>}>
      {collections.length > 0 && (
        <PageSection title="Collections" flush>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 site:gap-0 site:overflow-hidden site:border-t site:border-(--line) site:sm:grid-cols-2 site:lg:grid-cols-5">
            {collections.map((col) => (
              <AlbumCard key={col.id} collection={col} badge={badges.get(col.id)} />
            ))}
          </div>
        </PageSection>
      )}

      <PageSection title="All photos">
        <GalleryClient initialPhotos={photos} initialHasMore={hasMore} />
      </PageSection>
    </HouseOverlay>
  )
}
