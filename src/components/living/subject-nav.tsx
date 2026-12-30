'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import styles from '@/components/site-header.module.css'
import { Mark } from './mark'
import { SubjectLink } from './subject-link'
import { choiceAt, isLiving, SUBJECTS } from './views'

/** The site's menu: every subject by its mark, on every page outside the house. */
export function SubjectNav() {
  const path = usePathname()
  if (!isLiving(path)) return <Subjects current={subjectOf(path)} />
  return (
    <Suspense fallback={<Subjects current={choiceAt(path, new URLSearchParams()).subject.key} />}>
      <FromAddress />
    </Suspense>
  )
}

function FromAddress() {
  return <Subjects current={choiceAt(usePathname(), useSearchParams()).subject.key} />
}

/** The subject a plain page belongs to. */
function subjectOf(path: string) {
  const [, section] = path.split('/')
  return section === 'writing' ? 'articles' : section
}

function Subjects({ current }: { current: string }) {
  return (
    <nav aria-label="Get to know" className={styles.subjects}>
      {SUBJECTS.map(({ key, short }) => (
        <SubjectLink key={key} subject={key} aria-current={key === current ? 'true' : undefined}>
          <Mark subject={key} />
          {/* Each word is its own line on a phone. */}
          <span>
            {short.split(' ').map((word) => (
              <span key={word}>{word} </span>
            ))}
          </span>
        </SubjectLink>
      ))}
    </nav>
  )
}
