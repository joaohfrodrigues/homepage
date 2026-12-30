'use client'

import Link from 'next/link'
import { Home, User } from 'lucide-react'
import { WORK_PATH } from '@/lib/site-links'
import { PanelWindow } from './panel-window'

const BUTTON = 'pixel-button justify-center pointer-coarse:min-h-11'

/** A first visit's hello: what this place is, and the way back out to the person who built it. */
export function WelcomeCard({ onClose }: { onClose: () => void }) {
  return (
    <PanelWindow eyebrow="Welcome" title="Welcome to the house" width="narrow" onClose={onClose}>
      <p className="text-sm leading-relaxed">
        A small game set in a Lisbon flat, drawn tile by tile. João and his cat, Zeno, are home. Walk around and try
        things: pull a coffee, play a record, change your outfit. A few secrets are left for you to find.
      </p>
      <div className="mt-5 grid gap-3">
        <button
          type="button"
          onClick={onClose}
          className={`${BUTTON} bg-[#8e2a20] hover:bg-[#a5372b] focus-visible:bg-[#a5372b]`}
        >
          <Home size={14} />
          Explore the house
        </button>
        <Link href={WORK_PATH} scroll={false} onClick={onClose} className={BUTTON}>
          <User size={14} />
          Who built it?
        </Link>
      </div>
    </PanelWindow>
  )
}
