import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getCollectionBySlug, getCollectionPhotos, getAllCollections } from '@/lib/photos'
import { GalleryClient } from '@/components/photography/gallery-client'
import { HouseOverlay } from '@/components/house/house-overlay'
import { Band } from '@/components/house/look'
import { buildOpenGraphMetadata } from '@/lib/site-config'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const collections = getAllCollections()
  return collections.map((c) => ({ slug: c.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const collection = getCollectionBySlug(slug)
  if (!collection) return { title: 'Collection not found' }
  const description = `Photography collection: ${collection.title}`
  return {
    title: collection.title,
    description,
    ...buildOpenGraphMetadata({
      type: 'website',
      title: collection.title,
      description,
      image: collection.coverPhotoUrl,
      url: `/photography/${slug}`,
    }),
  }
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params
  const collection = getCollectionBySlug(slug)
  if (!collection) notFound()

  const { photos, hasMore } = getCollectionPhotos({
    collectionId: collection.id,
    page: 1,
    perPage: 30,
    sort: 'recent',
  })

  return (
    <HouseOverlay
      title={collection.title}
      back={{ href: '/photography', label: 'Photography' }}
      trail={[{ href: '/photography', label: 'Photography' }]}
      intro={
        <p className="mb-6 text-sm text-(--quiet) site:mb-0 site:text-[length:inherit]">
          <span className="font-pixel">{collection.totalPhotos}</span> photos
        </p>
      }
    >
      <Band className="site:px-4.5 site:py-8 site:sm:px-8">
        <GalleryClient initialPhotos={photos} initialHasMore={hasMore} collectionId={collection.id} />
      </Band>
    </HouseOverlay>
  )
}
