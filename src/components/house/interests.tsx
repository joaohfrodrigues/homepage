import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getPhotosByIds } from '@/lib/photos'
import { PageSection } from './look'
import styles from './interests.module.css'

function DrumKit() {
  return (
    <svg viewBox="0 0 360 200" aria-hidden className={styles.drums}>
      <g fill="none" stroke="#10204a" strokeWidth="5" strokeLinecap="round">
        <path d="M66 58v113m-24 0 24-32 24 32M291 76v95m-24 0 24-32 24 32M174 70h48M197 70v40" />
        <g className={styles.cymbal} transform="rotate(-9 66 57)">
          <ellipse cx="66" cy="57" rx="54" ry="10" fill="#ffc72e" />
          <path d="M66 37v11" />
        </g>
        <ellipse cx="291" cy="76" rx="47" ry="8" fill="#ffc72e" />
        <path d="M291 58v10M133 174l12-27m91 27-12-27" />
        <rect x="114" y="46" width="56" height="43" fill="#1b3fc4" transform="rotate(10 142 68)" />
        <rect x="196" y="44" width="56" height="43" fill="#1b3fc4" transform="rotate(-10 224 66)" />
        <rect x="72" y="107" width="70" height="26" fill="#fff" />
        <rect x="224" y="103" width="51" height="48" fill="#ff7a59" />
        <circle cx="184" cy="125" r="57" fill="#ff7a59" />
        <circle cx="184" cy="125" r="47" fill="#fff" />
        <circle cx="207" cy="140" r="8" fill="#10204a" />
        <path d="m168 21-6-12m22 13 3-16m13 19 10-11" />
      </g>
    </svg>
  )
}

function Cinema() {
  return (
    <svg viewBox="0 0 360 200" aria-hidden className={styles.cinema}>
      <rect x="79" y="74" width="202" height="107" fill="#fff" />
      <path d="m165 109 40 22-40 23z" fill="#1b3fc4" />
      {[false, true].map((open) => (
        <g key={String(open)} className={open ? styles.clapper : undefined}>
          <rect x="79" y="65" width="202" height="24" fill="#10204a" />
          {[100, 145, 190, 235].map((x) => (
            <path key={x} d={`M${x} 65h21l-15 24h-21z`} fill="#ffc72e" />
          ))}
        </g>
      ))}
      <circle cx="87" cy="76" r="4" fill="white" />
    </svg>
  )
}

export function Interests() {
  const photos = getPhotosByIds(['cO7JNtCqoUo', '6bfvQCs7rEE', 'IzuABiY090M'])
  return (
    <PageSection title="Outside work" flush>
      <div className={styles.gallery}>
        <div className={styles.copy}>
          <h3>Street photography</h3>
          <p>
            A cyclist passing a black car. A café spilling out onto the pavement. These are the little scenes I like to
            bring home from a trip.
          </p>
          <Link href="/photography">
            Browse the photographs <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
        <div className={styles.prints}>
          {photos.map((photo) => (
            <Link key={photo.id} href={'/photography/photo/' + photo.id}>
              <Image
                src={photo.url}
                alt={photo.altDescription || photo.title}
                fill
                sizes="(min-width: 800px) 25vw, 45vw"
                placeholder="blur"
                blurDataURL={photo.blurDataURL || undefined}
              />
            </Link>
          ))}
        </div>
      </div>
      <div className={styles.pair}>
        <div className={styles.interest}>
          <Cinema />
          <div className={styles.copy}>
            <h3>Films & the home server</h3>
            <p>
              The Raspberry Pi started out as a way to watch films on any screen at home. Now it also looks after
              photos, runs the lights and starts the daily jobs for Acultura-te.
            </p>
            <Link href="/projects/homelab">
              Explore the home server <ArrowRight size={18} aria-hidden />
            </Link>
          </div>
        </div>
        <div className={styles.interest}>
          <DrumKit />
          <div className={styles.copy}>
            <h3>Music & drums</h3>
            <p>
              I’m an amateur drummer. One of the pleasures of playing is hearing a familiar song differently once you
              start listening for what the drummer is doing.
            </p>
            <p>There’s a record player tucked away in the pixel-art house, too.</p>
            <Link href="/house">
              Visit the house <ArrowRight size={18} aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </PageSection>
  )
}
