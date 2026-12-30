import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import { SELECTED_IDS, getPhotosByIds, getPhotos, getAllCollections, computeAlbumBadges } from '@/lib/photos'
import { GalleryClient } from '@/components/photography/gallery-client'
import { AlbumCard } from '@/components/photography/album-card'
import { HouseOverlay } from '@/components/house/house-overlay'
import { PageSection } from '@/components/house/look'
import { buildOpenGraphMetadata } from '@/lib/site-config'

const description =
  'Street and travel photography. I look for small details in unfamiliar places, from the wake of a boat in Venice to the clouds around Mount Pico.'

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
  const selected = getPhotosByIds(SELECTED_IDS)
  const badges = computeAlbumBadges(collections)

  return (
    <HouseOverlay title="Photography" intro={<p className="text-(--quiet) site:text-(--ink)">{description}</p>}>
      {selected.length > 0 && (
        <PageSection title="Selected work">
          <div className="grid gap-4 sm:grid-cols-3">
            {selected.map((photo) => (
              <Link key={photo.id} href={'/photography/photo/' + photo.id} className="group self-center">
                <Image
                  src={photo.url}
                  width={photo.width}
                  height={photo.height}
                  alt={photo.altDescription || photo.title}
                  sizes="(min-width: 640px) 31vw, 92vw"
                  className="h-auto w-full motion-safe:transition-transform motion-safe:group-hover:scale-[1.015]"
                />
                <span className="mt-3 block text-sm">{photo.location.name || photo.title}</span>
              </Link>
            ))}
          </div>
        </PageSection>
      )}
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
