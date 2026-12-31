'use client'

import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import styles from './import-flow.module.css'

const stages = [
  [
    'Pi scheduler',
    'The Raspberry Pi triggers the import each morning. The small computer only needs to keep time and send the request.',
  ],
  [
    'GitHub Actions',
    'A workflow collects listings, standardises dates and checks for duplicates before sending the results to the database.',
  ],
  ['Supabase', 'The database stores the catalogue and the visitor preferences used to rank events.'],
  ['Acultura-te', 'The website reads the catalogue and shows a personalised feed of events around Lisbon.'],
]

export function ImportFlow() {
  const [selected, setSelected] = useState(0)
  return (
    <>
      <ol className={styles.flow}>
        {stages.map(([label], index) => (
          <li key={label}>
            {index > 0 && <ArrowRight aria-hidden size={20} />}
            <button
              type="button"
              aria-pressed={selected === index}
              aria-controls="stage-detail"
              onClick={() => setSelected(index)}
            >
              {label}
            </button>
          </li>
        ))}
      </ol>
      <p id="stage-detail" aria-live="polite" className="max-w-prose">
        {stages[selected][1]}
      </p>
    </>
  )
}
