import { ArrowUpRight } from 'lucide-react'
import { notFound } from 'next/navigation'
import { HouseOverlay } from '@/components/house/house-overlay'
import { Band } from '@/components/house/look'
import { PhotoNavigation } from '@/components/photography/photo-navigation'
import { getPhotosByIds, photoNeighbours } from '@/lib/photos'
import { buildOpenGraphMetadata } from '@/lib/site-config'

type Props = { params: Promise<{ id: string }> }

async function loadPhoto(params: Props['params']) {
  const { id } = await params
  const [photo] = getPhotosByIds([id])
  if (!photo) notFound()
  return photo
}

export async function generateMetadata({ params }: Props) {
  const photo = await loadPhoto(params)
  const title = photo.title || photo.altDescription || 'Photography'
  return {
    title,
    ...buildOpenGraphMetadata({
      type: 'website',
      title,
      description: photo.description || title,
      url: '/photography/photo/' + photo.id,
      image: photo.url,
    }),
  }
}

export default async function PhotoPage({ params }: Props) {
  const photo = await loadPhoto(params)
  const { model, focalLength, aperture, exposureTime, iso } = photo.exif
  return (
    <HouseOverlay
      title={photo.title || 'Photography'}
      trail={[{ href: '/photography', label: 'Photography' }]}
      back={{ href: '/photography', label: 'Photography' }}
    >
      <Band>
        <figure className="p-4 sm:p-8">
          <PhotoNavigation {...photoNeighbours(photo.id)} photo={photo} />
          <figcaption className="mt-4 text-center">
            <p>
              {[
                photo.location.name,
                model,
                focalLength && focalLength + ' mm',
                aperture && 'ƒ/' + aperture,
                exposureTime && exposureTime + ' s',
                iso && 'ISO ' + iso,
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
            <span className="text-base text-(--quiet)">{photo.width} × {photo.height} · Tap or click to zoom</span>
            {photo.unsplashUrl && (
              <a className="mx-3 inline-flex min-h-11 items-center underline" href={photo.unsplashUrl}>
                View on Unsplash <ArrowUpRight aria-hidden size="1em" className="inline-block shrink-0 align-middle" />
              </a>
            )}
          </figcaption>
        </figure>
      </Band>
    </HouseOverlay>
  )
}
