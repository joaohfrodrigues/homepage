import { formatDate } from '@/lib/format-date'

interface ArticleMetaProps {
  updatedAt: string
  readingTime: number
}

export function ArticleMeta({ updatedAt, readingTime }: ArticleMetaProps) {
  return (
    <div className="flex items-center gap-4 text-sm text-muted-foreground site:flex-wrap site:gap-x-6 site:gap-y-1 site:text-lg">
      <time dateTime={updatedAt} className="font-pixel">
        Updated {formatDate(updatedAt)}
      </time>
      <span>
        <span className="font-pixel">{readingTime}</span> min read
      </span>
      <span>Written with AI</span>
    </div>
  )
}
