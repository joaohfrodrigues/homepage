import { formatDate } from '@/lib/format-date'

interface ArticleMetaProps {
  updatedAt: string
  readingTime: number
}

export function ArticleMeta({ updatedAt, readingTime }: ArticleMetaProps) {
  return (
    <div className="flex items-center gap-4 text-sm text-muted-foreground site:flex-wrap site:gap-x-5 site:gap-y-1 site:text-base site:lg:flex-col site:lg:items-start">
      <time dateTime={updatedAt} className="font-pixel site:font-normal site:tracking-normal">
        Updated {formatDate(updatedAt)}
      </time>
      <span>
        <span className="font-pixel site:font-normal">{readingTime}</span> min read
      </span>
      <span>Written with AI</span>
    </div>
  )
}
