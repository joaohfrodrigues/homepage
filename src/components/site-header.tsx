'use client'

import { ArrowDown } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { AUTHOR_NAME } from '@/lib/site-config'
import { SITE_LINKS } from '@/lib/site-links'

const link = 'inline-flex min-h-11 items-center underline-offset-4 hover:underline'

export function SiteHeader({ cvUrl }: { cvUrl?: string }) {
  const path = usePathname()
  const [section, setSection] = useState('')
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (path !== '/') return
    const update = () => {
      const middle = window.innerHeight / 2
      setSection(
        SITE_LINKS.find(({ href }) => {
          if (!href.startsWith('/#')) return false
          const rect = document.getElementById(href.slice(2))?.getBoundingClientRect()
          return rect && rect.top <= middle && rect.bottom > middle
        })?.href ?? '',
      )
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [path])
  const active = path === '/' ? section : path.startsWith('/projects/') ? '/#projects' : '/' + path.split('/')[1]
  return (
    <header
      className="sticky top-0 z-30 border-b border-(--line) bg-(--paper) px-3.5 sm:px-10"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          setOpen(false)
          toggle.current?.focus()
        }
      }}
    >
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center gap-x-2 sm:gap-x-4 border-x border-(--line) px-3 py-2 sm:px-8">
        <Link href="/" onClick={() => setOpen(false)} className={link + ' mr-auto font-bold sm:text-lg'}>
          {AUTHOR_NAME}
        </Link>
        {cvUrl && (
          <a
            className={link + ' font-semibold text-(--link) gap-1 min-w-11 justify-center lg:order-last'}
            download
            href={cvUrl}
            aria-label="Download CV (PDF)"
          >
            CV <ArrowDown aria-hidden size="1em" className="inline-block shrink-0 align-middle" />
          </a>
        )}
        <button
          ref={toggle}
          aria-expanded={open}
          aria-controls="site-menu"
          className={link + ' min-w-11 justify-center lg:hidden'}
          onClick={() => setOpen(!open)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
        <nav
          id="site-menu"
          aria-label="Site"
          className={(open ? 'flex' : 'hidden') + ' w-full flex-col gap-x-7 lg:flex lg:w-auto lg:flex-row lg:mr-5'}
        >
          {SITE_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              aria-current={active === href ? 'location' : undefined}
              className={link + ' aria-[current]:text-(--link) aria-[current]:underline'}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}
