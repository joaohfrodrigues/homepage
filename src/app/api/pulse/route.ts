import { NextResponse } from 'next/server'
import { pulseFrom, type Pulse } from '@/lib/pulse'

export const dynamic = 'force-dynamic'

/**
 * Whether the home server is up, from the public JSON badge of the outside
 * monitor it reports to. Only the status is passed on, never the address.
 */
export async function GET() {
  let pulse: Pulse | null = null
  const badge = process.env.SERVER_STATUS_BADGE_URL
  if (badge) {
    try {
      const upstream = await fetch(badge, { cache: 'no-store', signal: AbortSignal.timeout(5000) })
      if (upstream.ok) pulse = pulseFrom(await upstream.json())
    } catch {
      // No answer from the monitor says nothing about the server.
    }
  }
  // Shared by all visitors for a minute, so the monitor is asked at most that often.
  return NextResponse.json({ pulse }, { headers: { 'Cache-Control': 'public, max-age=0, s-maxage=60' } })
}
