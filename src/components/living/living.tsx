'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Pause, Play } from 'lucide-react'
import { usePathname, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type { LivingData } from '@/lib/living'
import type { Pulse } from '@/lib/pulse'
import { cn } from '@/lib/utils'
import { BLUES, LivingEngine, type Part } from './engine'
import { Mark } from './mark'
import { sceneFor, type Label } from './scene'
import site from '@/components/site.module.css'
import styles from './living.module.css'
import { DISKS, PARTS, RING, STEPS } from './server-map'
import { go } from './subject-link'
import { addressOf, choiceAt, choose, SUBJECTS, type Choice, type Subject } from './views'

interface Props {
  data: LivingData
}

interface PageProps extends Props {
  /** The subject whose page this is. */
  opening?: string
  /** What comes under each subject's view. */
  stories: Record<string, React.ReactNode>
}

/** The sentence, and the body of data that rearranges to match it. */
export function Living(props: PageProps) {
  return (
    <Suspense fallback={<Whole {...props} choice={choose(props.opening)} />}>
      <FromAddress {...props} />
    </Suspense>
  )
}

function FromAddress(props: PageProps) {
  return <Whole {...props} choice={choiceAt(usePathname(), useSearchParams())} />
}

function Whole({ data, stories, choice }: PageProps & { choice: Choice }) {
  const { key } = choice.subject
  // A link such as /#words asks for a part that is only there once its subject is shown.
  useEffect(() => {
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
  }, [key])
  return (
    <>
      <LivingStage data={data} choice={choice} />
      {stories[key]}
    </>
  )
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

/** The home server's real state, asked once a visit; null while unknown. */
function usePulse() {
  const [pulse, setPulse] = useState<Pulse | null>(null)
  useEffect(() => {
    const asked = new AbortController()
    fetch('/api/pulse', { signal: asked.signal })
      .then((response) => response.json())
      .then((body: { pulse: Pulse | null }) => setPulse(body.pulse))
      .catch(() => {})
    return () => asked.abort()
  }, [])
  return pulse
}

/** A view's text, with today's numbers where there are any. */
function textOf({ view, text }: Choice['way'], { events }: LivingData) {
  if (view === 'step' && events) {
    const fresh = events.added > 0 ? `, ${events.added.toLocaleString('en-GB')} of them new in the last import` : ''
    return `${events.total.toLocaleString('en-GB')} cultural events around Lisbon${fresh}. Put in order every morning.`
  }
  if (view === 'category') {
    if (!events) return 'The counts can’t be read right now, but the events are all on Acultura-te.'
    return `One dot for each of ${events.total.toLocaleString('en-GB')} events, ${events.current.toLocaleString('en-GB')} of them on now or still to come.`
  }
  return text
}

/** Opens a subject, by the same way as now when it has it. */
const open = (key: string, by?: string) => go(choose(key, by))

/** The arrow keys and a swipe do what a click on the first word does, both ways. */
function useMovingOn(section: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = section.current!
    // From the address, which is ahead of what's drawn when a key is pressed quickly.
    const current = () => choiceAt(window.location.pathname, new URLSearchParams(window.location.search))
    const onKey = (event: KeyboardEvent) => {
      const by = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : null
      if (!by || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      if ((event.target as HTMLElement).closest?.('input, textarea, select, [contenteditable]')) return
      // An open photograph uses the arrows itself.
      if (document.querySelector('[role="dialog"]')) return
      // Not while reading what comes further down.
      if (element.getBoundingClientRect().bottom < window.innerHeight / 3) return
      event.preventDefault()
      moveOn(current(), by)
    }
    let start: { x: number; y: number } | null = null
    const onStart = ({ touches }: TouchEvent) => {
      const { clientX: x, clientY: y } = touches[0]
      // The edges belong to the browser's own back and forward gestures.
      start = touches.length === 1 && x > 24 && x < window.innerWidth - 24 ? { x, y } : null
    }
    const onEnd = ({ changedTouches }: TouchEvent) => {
      if (!start) return
      const dx = changedTouches[0].clientX - start.x
      const dy = changedTouches[0].clientY - start.y
      start = null
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2) moveOn(current(), dx < 0 ? 1 : -1)
    }
    const onCancel = () => (start = null)
    window.addEventListener('keydown', onKey)
    element.addEventListener('touchstart', onStart, { passive: true })
    element.addEventListener('touchend', onEnd)
    element.addEventListener('touchcancel', onCancel)
    return () => {
      window.removeEventListener('keydown', onKey)
      element.removeEventListener('touchstart', onStart)
      element.removeEventListener('touchend', onEnd)
      element.removeEventListener('touchcancel', onCancel)
    }
  }, [section])
}

const STEP_MS = 4500

/** The step under way: they follow one another until the visitor chooses one. */
function useStep(shown: boolean, still: boolean): [step: number, choose: (step: number) => void] {
  const [step, setStep] = useState(0)
  const [chosen, setChosen] = useState(false)
  const moving = shown && !still && !chosen
  useEffect(() => {
    if (!moving) return
    const timer = setInterval(() => setStep((now) => (now + 1) % STEPS.length), STEP_MS)
    return () => clearInterval(timer)
  }, [moving])
  const pick = (next: number) => {
    setChosen(true)
    setStep(next)
  }
  return [step, pick]
}

const HINTED = 'living-hinted'
const HINT_AFTER_MS = 5000

/** Whether the first word should nudge: once, for a visitor who hasn't moved on by themselves. */
function useNudge(choice: Choice) {
  const [nudge, setNudge] = useState(false)
  const opened = useRef(choice)
  const address = addressOf(choice)
  useEffect(() => {
    const remember = () => {
      try {
        localStorage.setItem(HINTED, '1')
      } catch {
        // Without storage, it may nudge again on the next visit.
      }
    }
    if (address !== addressOf(opened.current)) {
      remember()
      return
    }
    try {
      if (localStorage.getItem(HINTED)) return
    } catch {
      return
    }
    const timer = setTimeout(() => {
      setNudge(true)
      remember()
    }, HINT_AFTER_MS)
    return () => clearTimeout(timer)
  }, [address])
  return nudge
}

function LivingStage({ data, choice }: Props & { choice: Choice }) {
  const { subject, way } = choice
  const view = way.view
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const engine = useRef<LivingEngine | null>(null)
  const [size, setSize] = useState<{ width: number; height: number } | null>(null)
  const [paused, setPaused] = useState(false)
  const [role, setRole] = useState(() => data.roles.findLastIndex(({ added }) => !added))
  const [hover, setHover] = useState<{ x: number; y: number; part: Part } | null>(null)
  const [picked, setPicked] = useState<{ view: string; index: number; x: number; y: number } | null>(null)
  const [part, setPart] = useState<string | null>(null)
  // An added role has no skills of its own, so by skill the latest job stands in for it.
  const shownRole = view === 'skill' && data.roles[role]?.added ? data.roles.findLastIndex(({ added }) => !added) : role
  const reduced = useReducedMotion()
  const still = paused || reduced
  const pulse = usePulse()
  const nudge = useNudge(choice)
  const [step, setStep] = useStep(view === 'agent', still)
  useMovingOn(section)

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
  useEffect(() => engine.current?.setPulse(pulse), [pulse])
  useEffect(() => engine.current?.setPart(part), [part])
  useEffect(() => engine.current?.setStep(step), [step])
  useEffect(() => {
    if (scene) engine.current?.setScene(scene)
  }, [scene])

  const point = (event: React.PointerEvent | React.MouseEvent) => {
    const box = canvas.current!.getBoundingClientRect()
    return { x: event.clientX - box.left, y: event.clientY - box.top }
  }
  const photo = picked?.view === view ? picked : null

  return (
    <section ref={section} aria-label="Get to know João" className={styles.living}>
      <Sentence choice={choice} nudge={nudge} />
      <div className={styles.layout}>
        <div key={subject.key + way.key} className={cn(site.text, styles.text)}>
          <p>{textOf(way, data)}</p>
          {way.links?.map(({ href, label }) =>
            href.startsWith('#') ? (
              <a key={href} href={href}>
                {label}
              </a>
            ) : (
              <Link key={href} href={href}>
                {label}
              </Link>
            ),
          )}
        </div>
        {!reduced && (
          <button type="button" className={styles.pause} onClick={() => setPaused(!paused)} aria-label={paused ? 'Move' : 'Pause'}>
            {paused ? <Play size={18} aria-hidden /> : <Pause size={18} aria-hidden />}
          </button>
        )}
        {subject.words && (
          <figure className={styles.quote} style={{ borderColor: subject.color }}>
            <blockquote>{subject.words}</blockquote>
            <figcaption className={site.note}>In João’s own words</figcaption>
          </figure>
        )}
        <div className={styles.stage} data-view={view} data-story={subject.path ? '' : undefined}>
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
              const overPhoto = event.pointerType === 'mouse' && engine.current?.pointAtPhoto(at)
              event.currentTarget.style.cursor = part || overPhoto || engine.current?.serverPartAt(at.x, at.y) ? 'pointer' : ''
            }}
            onPointerLeave={() => {
              engine.current?.setPointer(null)
              engine.current?.pointAtPhoto(null)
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
              if (view === 'app') {
                const chosen = engine.current?.serverPartAt(at.x, at.y) ?? null
                setPart((now) => (chosen === now ? null : chosen))
                return
              }
              const index = engine.current?.photoAt(at.x, at.y) ?? -1
              setPicked(index >= 0 && index !== photo?.index ? { view, index, ...at } : null)
            }}
          />
          {scene?.labels.map((label) => (
            <ChartLabel key={view + label.text + label.y} label={label} role={role} onRole={setRole} part={part} onPart={setPart} />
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
            <Panel data={data} choice={choice} role={shownRole} onRole={setRole} pulse={pulse} part={part} step={step} onStep={setStep} />
          </div>
        </div>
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
  step: 'Acultura-te’s events in four groups, from loose to ordered',
  category: 'Acultura-te’s events gathered by category, one dot each',
  day: 'A dial with 96 health checks, seven nightly backups, a dozen services and two disks',
  app: 'The home server’s apps inside a ring of checks, with lines to the disks, services and places they are connected to',
  agent: 'A request going from João through a bot to an AI agent, which can only read, and back, while the bot does the work',
  room: 'The floor plan of The House',
  reading: '',
  project: '',
}

/** The one after it, or before it with -1, going round at the ends. */
const after = <T,>(items: T[], item: T, by: 1 | -1 = 1) => items[(items.indexOf(item) + by + items.length) % items.length]

/** To the next subject, or the one before, by the same way as now when it has it. */
const moveOn = ({ subject, way }: Choice, by: 1 | -1) => open(after(SUBJECTS, subject, by).key, way.key)

function Sentence({ choice: { subject, way }, nudge }: { choice: Choice; nudge: boolean }) {
  return (
    <p className={site.title}>
      Get to know <br className={styles.phoneBreak} />
      <Word hint="next subject" color={subject.color} nudge={nudge} onNext={() => moveOn({ subject, way }, 1)}>
        {subject.label}
      </Word>{' '}
      <br className={styles.phoneBreak} />
      <span className="whitespace-nowrap">
        by{' '}
        {subject.ways.length > 1 ? (
          <Word hint="next way to see it" onNext={() => open(subject.key, after(subject.ways, way).key)}>
            {way.key}
          </Word>
        ) : (
          way.key
        )}
      </span>
    </p>
  )
}

/** A word of the sentence that moves on to the next one when clicked, always in the same order. */
function Word({
  hint,
  color,
  nudge = false,
  onNext,
  children,
}: {
  hint: string
  color?: string
  nudge?: boolean
  onNext: () => void
  children: string
}) {
  return (
    <button type="button" className={cn(styles.word, nudge && styles.nudge)} style={{ color }} title={`Click for the ${hint}`} onClick={onNext}>
      {children}
      <span className="sr-only">, {hint}</span>
      <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="3">
        <path d="M16.5 10a6.5 6.5 0 1 1-2-4.7M15.5 1v5h-5" />
      </svg>
    </button>
  )
}

function ChartLabel({
  label,
  role,
  onRole,
  part,
  onPart,
}: {
  label: Label
  role: number
  onRole: (role: number) => void
  part: string | null
  onPart: (part: string | null) => void
}) {
  const text = (
    <>
      <span className={styles.labelText}>{label.text}</span>
      {label.note && <span className={site.note}>{label.note}</span>}
    </>
  )
  const place = {
    className: styles.label,
    'data-align': label.align,
    style: { left: label.x, top: label.y },
  }
  if (label.part) {
    const chosen = label.part === part
    return (
      <button type="button" {...place} data-part aria-pressed={chosen} onClick={() => onPart(chosen ? null : label.part!)}>
        {text}
      </button>
    )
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
  const { id, image, alt, near, country, tint } = data.photos[picked.index]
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
      <Image src={`https://images.unsplash.com${image}?w=480&q=80&fm=jpg&fit=max`} alt={alt} width={200} height={200} style={{ background: BLUES[tint] }} />
      <span>{place}</span>
    </Link>
  )
}

const PROJECT_COLOURS: Record<string, string> = { 'acultura-te': '#f2bd3a', 'raspberry-pi': '#2a9d6f', house: '#a06bd6' }

interface PanelProps extends Props {
  choice: Choice
  role: number
  onRole: (role: number) => void
  pulse: Pulse | null
  part: string | null
  step: number
  onStep: (step: number) => void
}

/** What some views have beside the canvas or in its place. */
function Panel({ data, choice: { subject, way }, role, onRole, pulse, part, step, onStep }: PanelProps) {
  switch (way.view) {
    case 'heart':
      return <Legend data={data} pulse={pulse} />
    case 'time':
    case 'skill':
      return <Role data={data} role={role} onRole={onRole} picker={way.view === 'skill'} />
    case 'reading':
    case 'project':
      return <Articles data={data} subject={subject} grouped={way.view === 'project'} />
    case 'day':
      return pulse && <Status pulse={pulse} />
    case 'app':
      return <ServerPart part={part} />
    case 'agent':
      return <Steps step={step} onStep={onStep} />
    default:
      return null
  }
}

/** What the outside monitor says of the home server. */
function Status({ pulse }: { pulse: Pulse }) {
  return (
    <div role="status">
      <h2 className={styles.roleName}>{pulse === 'up' ? 'Up right now' : 'Not answering right now'}</h2>
      <p className={site.note}>According to a monitor outside the house.</p>
    </div>
  )
}

/** What the chosen part of the home server does. */
function ServerPart({ part }: { part: string | null }) {
  const chosen = [...PARTS, DISKS].find(({ key }) => key === part)
  return (
    <div aria-live="polite">
      {chosen && <h2 className={styles.roleName}>{chosen.name}</h2>}
      <p>{chosen?.text ?? RING}</p>
    </div>
  )
}

/** What happens to a request, one step at a time. */
function Steps({ step, onStep }: { step: number; onStep: (step: number) => void }) {
  return (
    <ol className={styles.request}>
      {STEPS.map(({ title, text }, i) => (
        <li key={title}>
          <button type="button" aria-current={i === step ? 'step' : undefined} onClick={() => onStep(i)}>
            {i + 1}. {title}
          </button>
          <p>{text}</p>
        </li>
      ))}
    </ol>
  )
}

function Legend({ data, pulse }: { data: LivingData; pulse: Pulse | null }) {
  const rows: { part: Part; text: string }[] = [
    { part: 'work', text: `Data work since ${Math.floor(data.span[0])}` },
    { part: 'photography', text: `Photography, ${data.photos.length} pictures` },
    { part: 'home-server', text: pulse === 'down' ? 'A home server, quiet right now' : 'A home server that keeps the beat' },
    { part: 'acultura-te', text: 'Acultura-te, and the events it puts in order' },
    { part: 'house', text: 'A small house to play in' },
  ]
  return (
    <ul className={styles.legend}>
      {rows.map(({ part, text }) => (
        <li key={part}>
          <button type="button" onClick={() => open(part)}>
            <Mark subject={part} />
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
        <p className={site.note}>
          {shown.company}, {shown.period}
        </p>
        <p>{shown.outcome}</p>
      </div>
    </>
  )
}

function Articles({ data, subject, grouped }: { data: LivingData; subject: Subject; grouped: boolean }) {
  const longest = Math.max(...data.articles.map(({ minutes }) => minutes))
  const shown = data.articles
    .filter(({ project }) => !subject.project || project === subject.project)
    .sort((a, b) => b.minutes - a.minutes)
  const groups = grouped
    ? SUBJECTS.filter(({ project }) => project).map(({ short, project }) => ({
        title: short,
        items: shown.filter((article) => article.project === project),
      }))
    : [{ title: '', items: shown }]
  return (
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
                  <span className={site.note}>{minutes} min read</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
    </div>
  )
}
