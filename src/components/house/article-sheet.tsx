'use client'

import { useReaderMode } from './house-navigation'
import { Band } from './look'
import styles from './reader.module.css'

/** An article: a sheet of paper with a notebook margin in the reading window, a white column on the plain page. */
export function ArticleSheet({ facts, children }: { facts: React.ReactNode; children: React.ReactNode }) {
  if (useReaderMode()) {
    return (
      <Band className={styles.article}>
        <div className={styles.facts}>{facts}</div>
        <div className={styles.text}>{children}</div>
      </Band>
    )
  }
  return (
    <>
      <div className="mb-6">{facts}</div>
      <div className="border-2 border-[#e3d4b2] bg-[#fffdf6] py-6 pr-5 pl-6 shadow-[4px_4px_0_#e3d4b2] sm:py-8 sm:pr-8 sm:pl-10">
        <div className="border-l-2 border-[#e7bfb4] pl-4 sm:pl-6">{children}</div>
      </div>
    </>
  )
}
