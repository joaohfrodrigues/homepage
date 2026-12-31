'use client'

import { ArrowUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import styles from './scroll-controls.module.css'

export function ScrollControls() {
  const [button, setButton] = useState(false)

  useEffect(() => {
    const update = () => {
      setButton(window.scrollY > window.innerHeight)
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
    <button
      type="button"
      onClick={toTop}
      aria-label="Back to top"
      className={cn(styles.toTop, button && styles.shown)}
      inert={!button}
    >
      <ArrowUp size={22} aria-hidden />
    </button>
  )
}
