import { AlbumCard } from '@/components/photography/album-card'
import { GalleryClient } from '@/components/photography/gallery-client'
import { getAllCollections, getPhotos } from '@/lib/photos'
import { cn } from '@/lib/utils'
import styles from './living.module.css'
import { More, Section } from './words'

/** What comes under João's photography: the albums, then every picture. */
export function Gallery() {
  const { photos, hasMore } = getPhotos({ page: 1, perPage: 30, sort: 'popular' })
  return (
    <div id="story" className={cn(styles.words, styles.story)}>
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
