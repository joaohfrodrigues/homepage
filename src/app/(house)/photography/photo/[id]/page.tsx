import { notFound } from 'next/navigation'
import { HouseOverlay } from '@/components/house/house-overlay'
import { InHouse, OnSite } from '@/components/house/look'
import { PhotoNavigation } from '@/components/photography/photo-navigation'
import { Section } from '@/components/site-page'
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
  const camera = [
    model,
    focalLength && focalLength + ' mm',
    aperture && 'ƒ/' + aperture,
    exposureTime && exposureTime + ' s',
    iso && 'ISO ' + iso,
  ].filter(Boolean)
  const size = `${photo.width} × ${photo.height}`
  const picture = <PhotoNavigation {...photoNeighbours(photo.id)} photo={photo} />
  const unsplash = photo.unsplashUrl && (
    <a className="inline-flex min-h-11 items-center underline" href={photo.unsplashUrl}>
      View on Unsplash
    </a>
  )
  return (
    <HouseOverlay
      title={photo.title || 'Photography'}
      trail={[{ href: '/photography', label: 'Photography' }]}
      back={{ href: '/photography', label: 'Photography' }}
      intro={
        photo.location.name && (
          <OnSite>
            <p>{photo.location.name}</p>
          </OnSite>
        )
      }
    >
      <InHouse>
        <figure>
          {picture}
          <figcaption className="mt-4 text-center">
            <p>{[photo.location.name, ...camera].filter(Boolean).join(' · ')}</p>
            <span className="mr-3 text-base text-(--quiet)">{size} · Tap or click to zoom</span>
            {unsplash}
          </figcaption>
        </figure>
      </InHouse>
      <OnSite>
        <Section
          wide
          factsLast
          facts={
            <ul className="flex flex-wrap items-center gap-x-5 lg:block">
              {[...camera, size].map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
              <li className="text-(--quiet)">Tap or click to zoom</li>
              <li>{unsplash}</li>
            </ul>
          }
        >
          <figure>{picture}</figure>
        </Section>
      </OnSite>
    </HouseOverlay>
  )
}
