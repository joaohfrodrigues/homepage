'use client'

import { Section } from '@/components/site-page'
import { useReaderMode } from './house-navigation'

/** An article: a sheet of paper with a notebook margin in the reading window, a part of the plain page, with its facts beside it. */
export function ArticleSheet({ facts, children }: { facts: React.ReactNode; children: React.ReactNode }) {
  if (useReaderMode()) {
    return (
      <Section facts={facts} wide>
        {children}
      </Section>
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
