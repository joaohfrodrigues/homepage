import Link from 'next/link'
import type { ChangelogWeek } from '@/lib/changelog'
import { formatDate } from '@/lib/format-date'

/** Weeks of changes, each with its project and the chapter that explains it. */
export function ChangelogList({ weeks }: { weeks: ChangelogWeek[] }) {
  return (
    <ol className="space-y-10">
      {weeks.map(({ week, changes }) => (
        <li key={week}>
          <h3 className="mb-4 text-xl font-semibold site:text-2xl site:font-bold">
            Week of <time dateTime={week}>{formatDate(week)}</time>
          </h3>
          <ul className="space-y-5">
            {changes.map(({ project, text, chapter }) => (
              <li key={text} className="max-w-[68ch]">
                <p>
                  <strong className="font-semibold">{project}.</strong> {text}
                </p>
                {chapter && (
                  <p>
                    <Link href={chapter.href} className="text-(--link) underline underline-offset-4">
                      {chapter.title}
                    </Link>
                  </p>
                )}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  )
}
