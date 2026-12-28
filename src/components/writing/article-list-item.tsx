import Link from 'next/link'
import { formatDate } from '@/lib/format-date'
import { ProjectPill } from './project-pill'

interface ArticleListItemProps {
  href: string
  title: string
  publishedAt: string
  description?: string
  project?: { slug: string; title: string } | null
}

export function ArticleListItem({
  href,
  title,
  publishedAt,
  description,
  project,
}: ArticleListItemProps) {
  return (
    <li>
      <article className="site:grid site:border-t site:border-(--line) site:px-4.5 site:py-7 site:sm:px-8 site:lg:grid-cols-4">
        <div className="flex items-center gap-2 site:mb-2 site:flex-wrap site:gap-x-4 site:lg:flex-col site:lg:items-start site:lg:gap-0">
          <time className="font-pixel text-sm text-muted-foreground site:text-base site:font-normal site:tracking-normal">{formatDate(publishedAt)}</time>
          {project && <ProjectPill slug={project.slug} title={project.title} />}
        </div>
        <div className="site:lg:col-span-3">
          <h3 className="text-xl font-semibold mt-1 mb-2 site:mt-0 site:text-2xl site:leading-tight site:font-bold">
            <Link href={href} className="hover:underline underline-offset-4">
              {title}
            </Link>
          </h3>
          {description && (
            <p className="text-muted-foreground text-sm leading-relaxed site:max-w-[68ch] site:text-lg site:leading-normal site:text-(--ink)">
              {description}
            </p>
          )}
        </div>
      </article>
    </li>
  )
}
