'use client'

import { Suspense, useRef } from 'react'
import { useSearchParams } from 'next/navigation'
import { ArticleListItem } from './article-list-item'
import { cn } from '@/lib/utils'

type Item = React.ComponentProps<typeof ArticleListItem>

export function ArticleBrowser({ items }: { items: Item[] }) {
  return (
    <Suspense fallback={<ArticleResults items={items} />}>
      <FilteredArticles items={items} />
    </Suspense>
  )
}

function FilteredArticles({ items }: { items: Item[] }) {
  const params = useSearchParams()
  return <ArticleResults items={items} requested={params.get('topic') ?? ''} />
}

function ArticleResults({ items, requested = '' }: { items: Item[]; requested?: string }) {
  const bar = useRef<HTMLDivElement>(null)
  const topics = new Map<string, { label: string; count: number }>()
  for (const { project } of items) {
    const slug = project?.slug ?? 'other'
    const label = slug === 'raspberry-pi' ? 'Home Server' : (project?.title ?? 'Other')
    topics.set(slug, { label, count: (topics.get(slug)?.count ?? 0) + 1 })
  }
  const topic = topics.has(requested) ? requested : ''
  const visible = items.filter((item) => !topic || (item.project?.slug ?? 'other') === topic)
  const filters = [...topics].sort(([a], [b]) => Number(a === 'other') - Number(b === 'other') || a.localeCompare(b))
  filters.unshift(['', { label: 'All articles', count: items.length }])

  function select(slug: string) {
    if (slug === topic) return
    const url = new URL(window.location.href)
    if (slug) url.searchParams.set('topic', slug)
    else url.searchParams.delete('topic')
    window.history.pushState(null, '', url)
    // When the toolbar is pinned, bring the first result back beneath it.
    const parent = bar.current?.parentElement
    if (parent && parent.getBoundingClientRect().top < 61) parent.scrollIntoView({ block: 'start' })
  }

  return (
    <div className="scroll-mt-[61px]">
      <div
        ref={bar}
        role="group"
        aria-label="Filter by topic"
        className="grid grid-cols-2 gap-2 py-3 sm:flex sm:flex-wrap site:sticky site:top-[61px] site:z-20 site:bg-(--paper) site:px-4 site:sm:px-8 site:sm:py-5"
      >
        {filters.map(([slug, { label, count }]) => (
          <button
            key={slug}
            type="button"
            aria-pressed={topic === slug}
            onClick={() => select(slug)}
            className={cn(
              'inline-flex min-h-11 cursor-pointer items-center justify-between gap-2 border px-2 text-sm font-semibold transition-colors sm:gap-4 sm:px-4 sm:text-base',
              topic === slug
                ? 'border-(--link) bg-(--link) text-white'
                : 'border-(--line) hover:border-(--ink) hover:bg-(--wash)',
            )}
          >
            {label}
            <span className="tabular-nums text-sm font-normal">{count}</span>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {visible.length} {visible.length === 1 ? 'article' : 'articles'}
      </p>
      <ul className="mt-6 space-y-10 site:mt-0 site:space-y-0">
        {visible.map((item) => (
          <ArticleListItem key={item.href} {...item} />
        ))}
      </ul>
    </div>
  )
}
