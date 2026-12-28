import Image from 'next/image'
import Link from 'next/link'
import type { AlbumBadge, Collection } from '@/lib/photos'

interface Props {
  collection: Collection
  badge?: AlbumBadge
  showCount?: boolean
  priority?: boolean
}

export function AlbumCard({ collection, badge, showCount = true, priority = false }: Props) {
  return (
    <Link href={`/photography/${collection.slug}`} className="group flex flex-col gap-3 outline-none site:-mb-px site:-ml-px site:gap-0 site:border-b site:border-l site:border-(--line)">
      <div className="pixel-card aspect-[4/3] overflow-hidden">
        {collection.coverPhotoUrl && (
          <Image
            src={collection.coverPhotoUrl}
            alt={collection.title}
            fill
            priority={priority}
            className="object-cover"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        )}
        {badge && (
          <span
            title={badge.label}
            aria-label={badge.label}
            className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center bg-[#2a2233]/85 text-sm site:hidden shadow-[0_0_0_1px_#2a2233]"
          >
            {badge.emoji}
          </span>
        )}
      </div>
      <div className="site:px-4.5 site:py-4">
        <p className="font-pixel leading-tight text-[#2a2233] site:text-xl site:text-(--ink) site:underline-offset-4 site:group-hover:underline group-hover:text-(--link)">{collection.title}</p>
        {showCount && (
          <p className="font-pixel text-xs uppercase tracking-widest text-(--quiet) site:text-base site:font-normal site:tracking-normal site:normal-case">
            {collection.totalPhotos} photos
          </p>
        )}
      </div>
    </Link>
  )
}
