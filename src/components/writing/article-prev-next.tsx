'use client'

import { ArrowLeft, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { useReaderMode } from '@/components/house/house-navigation'
import { Section } from '@/components/site-page'

interface AdjacentArticle {
  href: string
  title: string
}

interface ArticlePrevNextProps {
  prev?: AdjacentArticle
  next?: AdjacentArticle
}

export function ArticlePrevNext({ prev, next }: ArticlePrevNextProps) {
  const onSite = useReaderMode()
  if (!prev && !next) return null
  if (onSite) {
    return (
      <Section title="More chapters" wide>
        <nav aria-label="Chapter navigation" className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
          {[
            { label: 'Previous', article: prev },
            { label: 'Next', article: next },
          ].map(
            ({ label, article }) =>
              article && (
                <div key={label}>
                  <p className="text-base text-(--quiet)">{label}</p>
                  <Link href={article.href} className="font-semibold">
                    {article.title}
                  </Link>
                </div>
              ),
          )}
        </nav>
      </Section>
    )
  }
  return (
    <nav className="mt-16 pt-8 border-t border-border grid grid-cols-2 gap-4" aria-label="Chapter navigation">
      <div>
        {prev && (
          <Link href={prev.href} className="group flex flex-col gap-1">
            <span className="text-xs text-muted-foreground"><ArrowLeft aria-hidden size="1em" className="inline-block shrink-0 align-middle" /> Previous</span>
            <span className="text-sm font-medium group-hover:underline underline-offset-4">{prev.title}</span>
          </Link>
        )}
      </div>
      <div className="text-right">
        {next && (
          <Link href={next.href} className="group flex flex-col gap-1 items-end">
            <span className="text-xs text-muted-foreground">Next <ArrowRight aria-hidden size="1em" className="inline-block shrink-0 align-middle" /></span>
            <span className="text-sm font-medium group-hover:underline underline-offset-4">{next.title}</span>
          </Link>
        )}
      </div>
    </nav>
  )
}
