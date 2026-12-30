'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import styles from '@/components/site-header.module.css'
import { Mark } from './mark'
import { addressOf, choose, SUBJECTS } from './views'

/** The site's menu: every subject by its mark, on every page outside the house. */
export function SubjectNav() {
  const path = usePathname()
  if (path !== '/') return <Subjects current={subjectOf(path)} />
  return (
    <Suspense fallback={<Subjects current={SUBJECTS[0].key} />}>
      <FromAddress />
    </Suspense>
  )
}

function FromAddress() {
  return <Subjects current={choose(useSearchParams().get('know')).subject.key} />
}

const PROJECTS: Record<string, string> = { homelab: 'home-server' }

/** The subject a plain page belongs to. */
function subjectOf(path: string) {
  const [, section, slug] = path.split('/')
  if (section === 'projects') return PROJECTS[slug] ?? slug
  return section === 'writing' ? 'articles' : section
}

function Subjects({ current }: { current: string }) {
  return (
    <nav aria-label="Get to know" className={styles.subjects}>
      {SUBJECTS.map(({ key, short }) => (
        <Link key={key} href={addressOf(choose(key))} aria-current={key === current ? 'true' : undefined}>
          <Mark subject={key} />
          {/* Each word is its own line on a phone. */}
          <span>
            {short.split(' ').map((word) => (
              <span key={word}>{word} </span>
            ))}
          </span>
        </Link>
      ))}
    </nav>
  )
}
