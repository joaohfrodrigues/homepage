import { ArrowLeft, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { Band } from '@/components/house/look'

interface AdjacentArticle {
  href: string
  title: string
}

interface ArticlePrevNextProps {
  prev?: AdjacentArticle
  next?: AdjacentArticle
}

export function ArticlePrevNext({ prev, next }: ArticlePrevNextProps) {
  if (!prev && !next) return null
  return (
    <Band>
      <nav
        className="mt-16 pt-8 border-t border-border grid grid-cols-2 gap-4 site:mt-0 site:gap-0 site:border-0 site:p-0"
        aria-label="Chapter navigation"
      >
        <div>
          {prev && (
            <Link href={prev.href} className="group flex flex-col gap-1 site:h-full site:px-4.5 site:py-6 site:sm:p-8">
              <span className="text-xs text-muted-foreground site:text-base"><ArrowLeft aria-hidden size="1em" className="inline-block shrink-0 align-middle" /> Previous</span>
              <span className="text-sm font-medium site:text-lg site:font-bold site:sm:text-xl group-hover:underline underline-offset-4">
                {prev.title}
              </span>
            </Link>
          )}
        </div>
        <div className="text-right site:border-l">
          {next && (
            <Link href={next.href} className="group flex flex-col gap-1 items-end site:h-full site:px-4.5 site:py-6 site:sm:p-8">
              <span className="text-xs text-muted-foreground site:text-base">Next <ArrowRight aria-hidden size="1em" className="inline-block shrink-0 align-middle" /></span>
              <span className="text-sm font-medium site:text-lg site:font-bold site:sm:text-xl group-hover:underline underline-offset-4">
                {next.title}
              </span>
            </Link>
          )}
        </div>
      </nav>
    </Band>
  )
}
