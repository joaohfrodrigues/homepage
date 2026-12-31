import Image from 'next/image'
import Link from 'next/link'
import { AlbumCard } from '@/components/photography/album-card'
import { GalleryClient } from '@/components/photography/gallery-client'
import { Section } from '@/components/site-page'
import styles from '@/components/site.module.css'
import { getAllCollections, getPhotos, getPhotosByIds, SELECTED_IDS } from '@/lib/photos'
import { cn } from '@/lib/utils'
import { More } from './words'

/** What comes under João's photography: a few chosen pictures, the albums, then every picture. */
export function Gallery() {
  const { photos, hasMore } = getPhotos({ page: 1, perPage: 30, sort: 'popular' })
  return (
    <div id="story" className={cn(styles.words, styles.story)}>
      <Section title="Selected work" wide>
        <div className={styles.selected}>
          {getPhotosByIds(SELECTED_IDS).map((photo) => (
            <Link key={photo.id} href={`/photography/photo/${photo.id}`}>
              <Image
                src={photo.url}
                width={photo.width}
                height={photo.height}
                alt={photo.altDescription || photo.title}
                sizes="(min-width: 640px) 24vw, 92vw"
                className="aspect-[4/5] w-full object-cover max-sm:aspect-auto"
              />
              <span className={cn(styles.note, 'mt-2')}>{photo.location.name || photo.title}</span>
            </Link>
          ))}
        </div>
      </Section>
      <Section title="Albums" wide>
        <div className={styles.albums}>
          {getAllCollections().map((collection) => (
            <AlbumCard key={collection.id} collection={collection} />
          ))}
        </div>
      </Section>
      <Section title="Gallery" wide>
        <div>
          <GalleryClient initialPhotos={photos} initialHasMore={hasMore} />
        </div>
      </Section>
      <More />
    </div>
  )
}
