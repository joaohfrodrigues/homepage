import { HOUSE_COLOURS, HOUSE_PIXELS } from './house-pixels'

const INK = '#16213a'

/** A subject's small sign, the same one as on the canvas. */
export function Mark({ subject }: { subject: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none">
      {MARKS[subject]}
    </svg>
  )
}

const MARKS: Record<string, React.ReactNode> = {
  joao: (
    <>
      <circle cx="12" cy="12" r="9" stroke={INK} strokeWidth="4" />
      <circle cx="12" cy="12" r="4.5" fill="#1b46a8" />
    </>
  ),
  work: <path d="M4 18A15 15 0 0 1 20 6" stroke={INK} strokeWidth="8" />,
  'acultura-te': (
    <>
      <circle cx="9" cy="14" r="7" fill="#f2bd3a" />
      {[
        [18, 5],
        [21, 11],
        [19, 18],
      ].map(([x, y]) => (
        <circle key={y} cx={x} cy={y} r="2" stroke={INK} strokeWidth="1.2" />
      ))}
    </>
  ),
  'home-server': <circle cx="12" cy="12" r="8" fill="#2a9d6f" />,
  house: (
    <g transform="translate(.2 1.5) scale(1.4)" shapeRendering="crispEdges">
      {HOUSE_PIXELS.flatMap((row, y) =>
        [...row].map((pixel, x) =>
          pixel === '.' ? null : <rect key={`${x},${y}`} x={x} y={y} width="1" height="1" fill={HOUSE_COLOURS[pixel]} />,
        ),
      )}
    </g>
  ),
  photography: <rect x="4" y="4" width="16" height="16" fill="#1b46a8" />,
  articles: <path d="M3 6h18M3 12h12M3 18h15" stroke={INK} strokeWidth="4" />,
}
