import { formatDate } from '@/lib/format-date'

interface ArticleMetaProps {
  publishedAt: string
  readingTime: number
}

export function ArticleMeta({ publishedAt, readingTime }: ArticleMetaProps) {
  return (
    <div className="flex items-center gap-4 text-sm text-muted-foreground site:flex-wrap site:gap-x-6 site:gap-y-1 site:text-lg">
      <time className="font-pixel">{formatDate(publishedAt)}</time>
      <span>
        <span className="font-pixel">{readingTime}</span> min read
      </span>
      <span>Written with AI</span>
    </div>
  )
}
