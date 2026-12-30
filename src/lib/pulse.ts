/** Whether the home server is up. Null, wherever it is used, means nobody knows. */
export type Pulse = 'up' | 'down'

/** Reads a Healthchecks JSON badge, in which "late" still counts as up. */
export function pulseFrom(badge: unknown): Pulse | null {
  const status = (badge as { status?: unknown } | null)?.status
  if (status === 'up' || status === 'late') return 'up'
  return status === 'down' ? 'down' : null
}
