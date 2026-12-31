import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getCollectionBySlug, getCollectionPhotos, getAllCollections } from '@/lib/photos'
import { GalleryClient } from '@/components/photography/gallery-client'
import { HouseOverlay } from '@/components/house/house-overlay'
import { Section } from '@/components/site-page'
import { InHouse, OnSite } from '@/components/house/look'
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
    sort: 'popular',
  })

  const gallery = <GalleryClient initialPhotos={photos} initialHasMore={hasMore} collectionId={collection.id} />

  return (
    <HouseOverlay
      title={collection.title}
      back={{ href: '/photography', label: 'Photography' }}
      trail={[{ href: '/photography', label: 'Photography' }]}
      intro={
        <p className="mb-6 text-sm text-(--quiet) site:mb-0 site:w-full site:text-[length:inherit] site:text-(--ink)">
          <span className="font-pixel site:font-normal">{collection.totalPhotos}</span> photos
        </p>
      }
    >
      <InHouse>{gallery}</InHouse>
      <OnSite>
        <Section title="Gallery" wide>
          <div>{gallery}</div>
        </Section>
      </OnSite>
    </HouseOverlay>
  )
}
