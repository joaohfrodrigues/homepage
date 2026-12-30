'use client'

import Link from 'next/link'
import type { Photo } from '@/lib/photos'
import { FullPhoto } from './full-photo'
import { useRouter } from 'next/navigation'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { usePhotoNavigation } from './use-photo-navigation'

type Props = { count: number; previous: string; next: string; photo: Photo }

// The dynamic route remounts on each photo, so carry the navigation intent across that boundary.
let pending: { href: string; direction: number } | undefined

export function PhotoNavigation({ count, previous, next, photo }: Props) {
  const router = useRouter()
  const gestures = usePhotoNavigation((direction) => {
    const href = direction === -1 ? previous : next
    pending = { href, direction }
    router.replace(href, { scroll: false })
  })
  const control =
    'absolute top-1/2 -translate-y-1/2 grid size-11 place-items-center bg-black/60 text-white hover:bg-black/90 focus-visible:outline-2 focus-visible:outline-white'

  return (
    <div {...gestures} className="relative touch-pan-y touch-pinch-zoom">
      <FullPhoto
        key={photo.id}
        photo={photo}
        direction={pending?.href === '/photography/photo/' + photo.id ? pending.direction : 0}
      />
      {count > 1 && (
        <nav aria-label="Photo navigation">
          <Link
            className={control + ' left-1 sm:left-4'}
            href={previous}
            onNavigate={() => {
              pending = { href: previous, direction: -1 }
            }}
            replace
            scroll={false}
            aria-label="Previous photo"
          >
            <ChevronLeft aria-hidden />
          </Link>
          <Link
            className={control + ' right-1 sm:right-4'}
            href={next}
            onNavigate={() => {
              pending = { href: next, direction: 1 }
            }}
            replace
            scroll={false}
            aria-label="Next photo"
          >
            <ChevronRight aria-hidden />
          </Link>
        </nav>
      )}
    </div>
  )
}
