import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { formatDate } from '@/lib/format-date'
import { ProjectPill } from './project-pill'

interface ArticleListItemProps {
  href: string
  title: string
  publishedAt: string
  readingTime?: number
  description?: string
  project?: { slug: string; title: string } | null
}

export function ArticleListItem({ href, title, publishedAt, readingTime, description, project }: ArticleListItemProps) {
  return (
    <li>
      <article className="group relative site:grid site:transition-colors site:hover:bg-(--wash) site:focus-within:bg-(--wash) site:scroll-mt-52 site:border-t site:border-(--line) site:px-4.5 site:py-7 site:sm:px-8 site:lg:grid-cols-4">
        <div className="flex items-center gap-2 site:mb-2 site:flex-wrap site:gap-x-4 site:lg:flex-col site:lg:items-start site:lg:gap-1">
          <time
            dateTime={publishedAt}
            className="font-pixel text-sm text-muted-foreground site:text-base site:font-normal site:tracking-normal"
          >
            {formatDate(publishedAt)}
          </time>
          {readingTime && <span className="text-sm text-(--quiet) site:text-base">{readingTime} min read</span>}
          {project && (
            <span className="relative z-10">
              <ProjectPill slug={project.slug} title={project.title} />
            </span>
          )}
        </div>
        <div className="site:lg:col-span-3 site:pr-8">
          <h3 className="text-xl font-semibold mt-1 mb-2 site:mt-0 site:text-2xl site:leading-tight site:font-bold">
            <Link href={href} className="after:absolute after:inset-0 hover:underline underline-offset-4">
              {title}
              {readingTime && (
                <ArrowUpRight
                  aria-hidden
                  size={22}
                  className="absolute right-4 top-7 hidden text-(--link) site:block sm:right-8 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
                />
              )}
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
