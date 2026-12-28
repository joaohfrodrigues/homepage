'use client'

import Link from 'next/link'
import { ArrowUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { SITE_LINKS } from '@/components/site-header'
import { cn } from '@/lib/utils'
import styles from './landing.module.css'

/** The bar appears once the page's own header has scrolled away. */
const HEADER_HEIGHT = 110

/** The page's section that the middle of the screen is in, as its link, e.g. "/#projects". */
function currentSection(): string | undefined {
  return SITE_LINKS.map(({ href }) => href).findLast((href) => {
    const section = href.startsWith('/#') && document.getElementById(href.slice(2))?.getBoundingClientRect()
    return section && section.top < window.innerHeight / 2 && section.bottom > window.innerHeight / 2
  })
}

/** On phones, where the page is long: a bar with the site's links, and a button back to the top. */
export function ScrollControls() {
  const [bar, setBar] = useState(false)
  const [button, setButton] = useState(false)
  const [section, setSection] = useState<string>()

  useEffect(() => {
    const update = () => {
      setBar(window.scrollY > HEADER_HEIGHT)
      setButton(window.scrollY > window.innerHeight)
      setSection(currentSection())
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  const toTop = () => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: still ? 'instant' : 'smooth' })
  }

  return (
    <>
      <nav aria-label="Quick links" className={cn(styles.scrollBar, bar && styles.shown)} inert={!bar}>
        {SITE_LINKS.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={section === href ? 'location' : undefined}>
            {label}
          </Link>
        ))}
      </nav>
      <button type="button" onClick={toTop} aria-label="Back to top" className={cn(styles.toTop, button && styles.shown)} inert={!button}>
        <ArrowUp size={22} aria-hidden />
      </button>
    </>
  )
}
