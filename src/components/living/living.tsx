'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Pause, Play } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type { LivingData } from '@/lib/living'
import { cn } from '@/lib/utils'
import { HOUSE_COLOURS, HOUSE_PIXELS, LivingEngine, type Part } from './engine'
import { sceneFor, type Label } from './scene'
import styles from './living.module.css'
import { addressOf, choose, SUBJECTS, type Choice, type Subject } from './views'

interface Props {
  data: LivingData
  facts: { term: string; text: string }[]
}

/** The sentence, and the body of data that rearranges to match it. */
export function Living(props: Props) {
  return (
    <Suspense fallback={<LivingStage {...props} choice={choose()} />}>
      <FromAddress {...props} />
    </Suspense>
  )
}

function FromAddress(props: Props) {
  const params = useSearchParams()
  return <LivingStage {...props} choice={choose(params.get('know'), params.get('by'))} />
}

const REDUCED = '(prefers-reduced-motion: reduce)'
function useReducedMotion() {
  return useSyncExternalStore(
    (changed) => {
      const query = window.matchMedia(REDUCED)
      query.addEventListener('change', changed)
      return () => query.removeEventListener('change', changed)
    },
    () => window.matchMedia(REDUCED).matches,
    () => false,
  )
}

const go = (choice: Choice) => window.history.pushState(null, '', addressOf(choice))
/** Opens a subject, by the same way as now when it has it. */
const open = (key: string, by?: string) => go(choose(key, by))

function LivingStage({ data, facts, choice }: Props & { choice: Choice }) {
  const { subject, way } = choice
  const view = way.view
  const canvas = useRef<HTMLCanvasElement>(null)
  const engine = useRef<LivingEngine | null>(null)
  const [size, setSize] = useState<{ width: number; height: number } | null>(null)
  const [paused, setPaused] = useState(false)
  const [role, setRole] = useState(() => data.roles.findLastIndex(({ added }) => !added))
  const [hover, setHover] = useState<{ x: number; y: number; part: Part } | null>(null)
  const [picked, setPicked] = useState<{ view: string; index: number; x: number; y: number } | null>(null)
  // An added role has no skills of its own, so by skill the latest job stands in for it.
  const shownRole = view === 'skill' && data.roles[role]?.added ? data.roles.findLastIndex(({ added }) => !added) : role
  const reduced = useReducedMotion()
  const still = paused || reduced

  useEffect(() => {
    const created = new LivingEngine(canvas.current!, data)
    engine.current = created
    const resize = new ResizeObserver(([{ contentRect }]) => {
      if (contentRect.width && contentRect.height) setSize({ width: contentRect.width, height: contentRect.height })
    })
    resize.observe(canvas.current!)
    const seen = new IntersectionObserver(([{ isIntersecting }]) => created.setVisible(isIntersecting))
    seen.observe(canvas.current!)
    return () => {
      resize.disconnect()
      seen.disconnect()
      created.destroy()
    }
  }, [data])

  const scene = useMemo(() => size && sceneFor(view, data, size.width, size.height), [size, view, data])
  useEffect(() => engine.current?.setStill(still), [still])
  useEffect(() => engine.current?.setRole(shownRole), [shownRole])
  useEffect(() => {
    if (scene) engine.current?.setScene(scene)
  }, [scene])

  const point = (event: React.PointerEvent | React.MouseEvent) => {
    const box = canvas.current!.getBoundingClientRect()
    return { x: event.clientX - box.left, y: event.clientY - box.top }
  }
  const photo = picked?.view === view ? picked : null

  return (
    <section aria-label="Get to know João" className={styles.living}>
      <Sentence choice={choice} />
      <div className={styles.stage} data-view={view}>
        <canvas
          ref={canvas}
          className={styles.canvas}
          role="img"
          aria-label={DESCRIPTIONS[view]}
          onPointerMove={(event) => {
            const at = point(event)
            if (event.pointerType === 'mouse') engine.current?.setPointer(at)
            const part = event.pointerType === 'mouse' ? engine.current?.partAt(at.x, at.y) : null
            setHover(part ? { ...at, part } : null)
            const overPhoto = (engine.current?.photoAt(at.x, at.y) ?? -1) >= 0
            event.currentTarget.style.cursor = part || overPhoto ? 'pointer' : ''
          }}
          onPointerLeave={() => {
            engine.current?.setPointer(null)
            setHover(null)
          }}
          onClick={(event) => {
            const at = point(event)
            const part = engine.current?.partAt(at.x, at.y)
            if (part) {
              setHover(null)
              open(part)
              return
            }
            const index = engine.current?.photoAt(at.x, at.y) ?? -1
            setPicked(index >= 0 && index !== photo?.index ? { view, index, ...at } : null)
          }}
        />
        {scene?.labels.map((label) => (
          <ChartLabel key={view + label.text + label.y} label={label} role={role} onRole={setRole} />
        ))}
        {hover && view === 'heart' && size && (
          <span
            aria-hidden
            className={styles.hover}
            style={{ top: Math.max(0, hover.y - 44), ...(hover.x > size.width - 240 ? { right: size.width - hover.x + 12 } : { left: hover.x + 16 }) }}
          >
            Open {choose(hover.part).subject.label}
          </span>
        )}
        {photo && size && <PhotoCard data={data} picked={photo} width={size.width} height={size.height} />}
        <div key={subject.key + way.key} className={styles.panel} data-view={view}>
          <Panel data={data} facts={facts} choice={choice} role={shownRole} onRole={setRole} />
        </div>
      </div>
      <div className={styles.controls}>
        <nav aria-label="Get to know" className={styles.subjects}>
          {SUBJECTS.map((item) => (
            <a
              key={item.key}
              href={addressOf(choose(item.key))}
              aria-current={item === subject ? 'true' : undefined}
              style={{ '--subject': item.color } as React.CSSProperties}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey) return
                event.preventDefault()
                open(item.key)
              }}
            >
              {item.short}
            </a>
          ))}
          <a href="#words">Plain list</a>
        </nav>
        {!reduced && (
          <button type="button" className={styles.pause} onClick={() => setPaused(!paused)}>
            {paused ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}
            {paused ? 'Move' : 'Pause'}
          </button>
        )}
      </div>
    </section>
  )
}

const DESCRIPTIONS: Record<Choice['way']['view'], string> = {
  heart:
    'A slowly beating body: a home server at its core, João’s photography around it, his work as the band that holds it, and Acultura-te and The House beside it',
  time: 'João’s roles as bars from the first job to today',
  skill: 'The main skills of each role as bars from the first job to today',
  place: 'João’s photographs, each near where it was taken',
  light: 'João’s photographs from the brightest to the darkest',
  facts: '',
  step: 'About 3,000 events in four groups, from loose to ordered',
  day: 'A dial with 96 health checks, seven nightly backups, a dozen services and two disks',
  room: 'The floor plan of The House',
  reading: '',
  project: '',
}

function Sentence({ choice: { subject, way } }: { choice: Choice }) {
  return (
    <p className={styles.sentence}>
      Get to know{' '}
      <Word
        label="Subject"
        value={subject.key}
        color={subject.color}
        options={SUBJECTS.map(({ key, label }) => ({ key, label }))}
        onChange={(key) => open(key, way.key)}
      />{' '}
      <span className="whitespace-nowrap">
        by{' '}
        <Word
          label="Seen by"
          value={way.key}
          options={subject.ways.map(({ key }) => ({ key, label: key }))}
          onChange={(key) => open(subject.key, key)}
        />
      </span>
    </p>
  )
}

/** A word of the sentence with the browser's own menu over it, so keyboards, phones and screen readers all work. */
function Word({
  label,
  value,
  color,
  options,
  onChange,
}: {
  label: string
  value: string
  color?: string
  options: { key: string; label: string }[]
  onChange: (key: string) => void
}) {
  return (
    <span className={styles.word} style={{ color }}>
      <span aria-hidden>{options.find(({ key }) => key === value)?.label}</span>
      <svg aria-hidden viewBox="0 0 22 16" fill="none" stroke="currentColor" strokeWidth="3.4">
        <path d="M3 4l8 8 8-8" />
      </svg>
      <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.key} value={option.key}>
            {option.label}
          </option>
        ))}
      </select>
    </span>
  )
}

function ChartLabel({ label, role, onRole }: { label: Label; role: number; onRole: (role: number) => void }) {
  const text = (
    <>
      <span className={styles.labelText}>{label.text}</span>
      {label.note && <span className={styles.note}>{label.note}</span>}
    </>
  )
  const place = {
    className: styles.label,
    'data-align': label.align,
    style: { left: label.x, top: label.y },
  }
  if (label.role === undefined) return <span {...place}>{text}</span>
  return (
    <button type="button" {...place} aria-pressed={label.role === role} onClick={() => onRole(label.role!)}>
      {text}
    </button>
  )
}

function PhotoCard({
  data,
  picked,
  width,
  height,
}: {
  data: LivingData
  picked: { index: number; x: number; y: number }
  width: number
  height: number
}) {
  const { id, image, alt, near, country } = data.photos[picked.index]
  const place = !near ? 'No place recorded' : near === country || !country ? near : `${near}, ${country}`
  return (
    <Link
      href={`/photography/photo/${id}`}
      className={styles.photo}
      style={{
        // Beside the square, so a second click doesn't leave the page by accident.
        left: picked.x + 236 <= width ? picked.x + 28 : Math.max(0, picked.x - 236),
        top: Math.max(0, Math.min(height - 246, picked.y - 104)),
      }}
    >
      <Image src={`https://images.unsplash.com${image}?w=480&q=80&fm=jpg&fit=max`} alt={alt} width={200} height={200} />
      <span>{place}</span>
    </Link>
  )
}

const PROJECT_COLOURS: Record<string, string> = { 'acultura-te': '#f2bd3a', 'raspberry-pi': '#2a9d6f', '': '#a06bd6' }

interface PanelProps extends Props {
  choice: Choice
  role: number
  onRole: (role: number) => void
}

/** The words beside the canvas. */
function Panel({ data, facts, choice: { subject, way }, role, onRole }: PanelProps) {
  switch (way.view) {
    case 'heart':
      return <Legend data={data} />
    case 'time':
    case 'skill':
      return <Role data={data} role={role} onRole={onRole} picker={way.view === 'skill'} />
    case 'facts':
      return (
        <dl className={styles.facts}>
          {facts.map(({ term, text }) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      )
    case 'light':
      return <p>From the brightest to the darkest. Choose a square to see the photograph.</p>
    case 'place':
      return <p className={styles.hint}>Choose a square to see the photograph.</p>
    case 'step':
      return (
        <p className={styles.links}>
          <a href="https://aculturate.pt">Visit Acultura-te</a>
          <Link href="/projects/acultura-te">How it works</Link>
        </p>
      )
    case 'day':
      return (
        <>
          <ul className={styles.rhythms}>
            <li>96 health checks a day</li>
            <li>A backup every night of the week</li>
            <li>About a dozen services</li>
            <li>Two disks with the same data</li>
          </ul>
          <p>It also starts Acultura-te’s jobs every day, on time.</p>
          <p className={styles.links}>
            <Link href="/projects/homelab">See how it runs</Link>
          </p>
        </>
      )
    case 'room':
      return (
        <>
          <p>
            A pixel-art flat in Lisbon to walk around, with missions and shared leaderboards. João and Zeno are home.
          </p>
          <p className={styles.links}>
            <Link href="/house">Play the game</Link>
            <Link href="/projects/house">How it is made</Link>
          </p>
        </>
      )
    case 'reading':
    case 'project':
      return <Articles data={data} subject={subject} grouped={way.view === 'project'} />
  }
}

function Legend({ data }: { data: LivingData }) {
  const rows: { part: Part; text: string; mark: React.ReactNode }[] = [
    {
      part: 'work',
      text: `Data work since ${Math.floor(data.span[0])}`,
      mark: <path d="M4 18A15 15 0 0 1 20 6" stroke="#16213a" strokeWidth="8" />,
    },
    {
      part: 'photography',
      text: `Photography, ${data.photos.length} pictures`,
      mark: <rect x="4" y="4" width="16" height="16" fill="#1b46a8" />,
    },
    {
      part: 'home-server',
      text: 'A home server that keeps the beat',
      mark: <circle cx="12" cy="12" r="8" fill="#2a9d6f" />,
    },
    {
      part: 'acultura-te',
      text: 'Acultura-te, and the events it puts in order',
      mark: (
        <>
          <circle cx="9" cy="14" r="7" fill="#f2bd3a" />
          {[
            [18, 5],
            [21, 11],
            [19, 18],
          ].map(([x, y]) => (
            <circle key={y} cx={x} cy={y} r="2" stroke="#16213a" strokeWidth="1.2" />
          ))}
        </>
      ),
    },
    {
      part: 'house',
      text: 'A small house to play in',
      mark: (
        <g transform="translate(.2 1.5) scale(1.4)" shapeRendering="crispEdges">
          {HOUSE_PIXELS.flatMap((row, y) =>
            [...row].map((pixel, x) =>
              pixel === '.' ? null : <rect key={`${x},${y}`} x={x} y={y} width="1" height="1" fill={HOUSE_COLOURS[pixel]} />,
            ),
          )}
        </g>
      ),
    },
  ]
  return (
    <ul className={styles.legend}>
      {rows.map(({ part, text, mark }) => (
        <li key={part}>
          <button type="button" onClick={() => open(part)}>
            <svg aria-hidden viewBox="0 0 24 24" fill="none">
              {mark}
            </svg>
            <span>{text}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}

/** What a role was about. By skill the bars don't name the roles, so they are picked here. */
function Role({
  data,
  role,
  onRole,
  picker,
}: {
  data: LivingData
  role: number
  onRole: (role: number) => void
  picker: boolean
}) {
  const jobs = data.roles.flatMap((item, i) => (item.added ? [] : [{ ...item, i }]))
  const shown = data.roles[role]
  if (!shown) return null
  return (
    <>
      {picker && (
        <div role="group" aria-label="Role" className={styles.picker}>
          {jobs.map(({ i, role: name }) => (
            <button key={i} type="button" aria-pressed={i === role} onClick={() => onRole(i)}>
              {name}
            </button>
          ))}
        </div>
      )}
      <div aria-live="polite">
        {!picker && <h2 className={styles.roleName}>{shown.role}</h2>}
        <p className={styles.note}>
          {shown.company}, {shown.period}
        </p>
        <p>{shown.outcome}</p>
      </div>
      {picker && <p className={styles.note}>Bars show the main skills of each role, not everything used.</p>}
    </>
  )
}

function Articles({ data, subject, grouped }: { data: LivingData; subject: Subject; grouped: boolean }) {
  const longest = Math.max(...data.articles.map(({ minutes }) => minutes))
  const shown = data.articles
    .filter(({ project }) => subject.project === undefined || project === (subject.project ?? ''))
    .sort((a, b) => b.minutes - a.minutes)
  const groups = grouped
    ? SUBJECTS.filter(({ project }) => project !== undefined).map(({ short, project }) => ({
        title: project ? short : 'This site and The House',
        items: shown.filter((article) => article.project === (project ?? '')),
      }))
    : [{ title: '', items: shown }]
  return (
    <>
      <div className={cn(grouped && styles.groups)}>
        {groups.map(({ title, items }) => (
          <div key={title}>
            {title && <h2 className={styles.roleName}>{title}</h2>}
            <ul className={styles.articles}>
              {items.map(({ title: name, href, minutes, project }) => (
                <li key={href}>
                  <Link href={href}>
                    <span
                      aria-hidden
                      className={styles.length}
                      style={{ width: `${(minutes / longest) * 100}%`, background: PROJECT_COLOURS[project] ?? '#16213a' }}
                    />
                    <span className={styles.articleTitle}>{name}</span>
                  </Link>
                  <span className={styles.note}>{minutes} min read</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className={styles.note}>These articles were written with AI. The longer the bar, the longer the read.</p>
    </>
  )
}
