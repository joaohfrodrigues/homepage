import Link from 'next/link'
import { formatDate } from '@/lib/format-date'

interface ArticleListItemProps {
  href: string
  title: string
  updatedAt: string
  readingTime?: number
  description?: string
}

/** A chapter in the house's windows; outside it, see Chapters in living/guides.tsx. */
export function ArticleListItem({ href, title, updatedAt, readingTime, description }: ArticleListItemProps) {
  return (
    <li>
      <article className="group relative">
        <div className="flex items-center gap-2">
          <time
            dateTime={updatedAt}
            className="font-pixel text-sm text-muted-foreground"
          >
            Updated {formatDate(updatedAt)}
          </time>
          {readingTime && <span className="text-sm text-(--quiet)">{readingTime} min read</span>}
        </div>
        <div>
          <h3 className="text-xl font-semibold mt-1 mb-2">
            <Link href={href} className="after:absolute after:inset-0 hover:underline underline-offset-4">
              {title}
            </Link>
          </h3>
          {description && (
            <p className="text-muted-foreground text-sm leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </article>
    </li>
  )
}
