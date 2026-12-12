'use client'

import { useEffect, useRef, useState } from 'react'
import { useInView } from '@/components/Motion'
import { Check } from '@/components/UI'

function useSpot() {
  const ref = useRef(null)
  const onPointerMove = (e) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - r.left}px`)
    el.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return { ref, onPointerMove }
}

function useCopy() {
  const [copied, setCopied] = useState(false)
  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {}
  }
  return { copied, copy }
}

const icons = {
  mail: <path d="M3 6.5A1.5 1.5 0 014.5 5h15A1.5 1.5 0 0121 6.5v11a1.5 1.5 0 01-1.5 1.5h-15A1.5 1.5 0 013 17.5v-11zM3.5 6l8.5 6.5L20.5 6" />,
  pin: (
    <>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  bolt: <path d="M13 3L5 13.5h6L10 21l8-10.5h-6L13 3z" />,
  copy: (
    <>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 012-2h9" />
    </>
  ),
  send: <path d="M21 3L10 14M21 3l-7 18-4-7-7-4 18-7z" />,
}

function Icon({ name, className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icons[name]}
    </svg>
  )
}

/* ------------------------------------------------------------ LiveClock -- */

/** Current time in Okara (PKT), rendered after mount to avoid hydration drift. */
function useOkaraTime() {
  const [now, setNow] = useState(null)
  useEffect(() => {
    const tick = () => setNow(new Date())
    tick()
    const id = setInterval(tick, 1000 * 15)
    return () => clearInterval(id)
  }, [])
  if (!now) return null
  const time = now.toLocaleTimeString('en-US', { timeZone: 'Asia/Karachi', hour: 'numeric', minute: '2-digit' })
  const hour = Number(now.toLocaleString('en-US', { timeZone: 'Asia/Karachi', hour: 'numeric', hour12: false })) % 24
  return { time, awake: hour >= 9 && hour < 23 }
}

/* ---------------------------------------------------------- ContactInfo -- */

export function ContactInfo({ email, location }) {
  const ref = useRef(null)
  const inView = useInView(ref, { threshold: 0.15 })
  const { copied, copy } = useCopy()
  const clock = useOkaraTime()

  const tiles = [
    {
      icon: 'mail',
      label: 'Email',
      accent: '#8B7CF6',
      body: (
        <div className="flex items-center justify-between gap-3">
          <a href={`mailto:${email}`} className="min-w-0 break-all text-body-md text-fg transition-colors hover:text-indigo-soft">
            {email}
          </a>
          <button
            type="button"
            onClick={() => copy(email)}
            className="relative grid h-8 w-8 shrink-0 place-items-center rounded-md border border-line text-muted transition-colors hover:border-indigo/50 hover:text-fg"
            aria-label="Copy email address"
          >
            {copied ? <Check className="ct-pop h-3.5 w-3.5 text-emerald-400" /> : <Icon name="copy" className="h-3.5 w-3.5" />}
            <span className={`ct-toast pointer-events-none absolute -top-8 right-0 whitespace-nowrap rounded bg-fg px-2 py-1 font-mono text-[10px] text-void ${copied ? 'is-on' : ''}`}>
              Copied
            </span>
          </button>
        </div>
      ),
    },
    {
      icon: 'pin',
      label: 'Based in',
      accent: '#FFB020',
      body: (
        <div>
          <p className="text-body-md text-fg">{location}</p>
          <p className="mt-1 font-mono text-[11px] text-muted" suppressHydrationWarning>
            {clock ? (
              <>
                {clock.time} PKT ·{' '}
                <span className={clock.awake ? 'text-emerald-400' : 'text-muted'}>
                  {clock.awake ? 'we’re probably at the desk' : 'we’re asleep — reply by morning'}
                </span>
              </>
            ) : (
              'GMT+5'
            )}
          </p>
        </div>
      ),
    },
    {
      icon: 'clock',
      label: 'Response time',
      accent: '#34D399',
      body: (
        <div>
          <p className="text-body-md text-fg">Usually within 24 hours</p>
          <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-line">
            <span className="ct-meter block h-full rounded-full bg-gradient-to-r from-emerald-400 to-amber" />
          </div>
        </div>
      ),
    },
    {
      icon: 'bolt',
      label: 'Availability',
      accent: '#34D399',
      body: (
        <p className="flex items-center gap-2.5 text-body-md text-fg">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          Taking projects for next month
        </p>
      ),
    },
  ]

  return (
    <div ref={ref} className={`ct-info grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4 ${inView ? 'is-in' : ''}`}>
      {tiles.map((t, i) => (
        <InfoTile key={t.label} {...t} delay={i * 90} />
      ))}
    </div>
  )
}

function InfoTile({ icon, label, accent, body, delay }) {
  const spot = useSpot()
  return (
    <div
      ref={spot.ref}
      onPointerMove={spot.onPointerMove}
      className="ct-tile group relative border-t border-line pt-5"
      style={{ '--d': `${delay}ms`, '--accent': accent }}
    >
      <div className="relative">
        <p className="flex items-center gap-2 font-mono text-kicker uppercase text-muted">
          <span className="grid h-6 w-6 place-items-center rounded-md" style={{ color: accent, background: `${accent}1a` }}>
            <Icon name={icon} className="h-3.5 w-3.5" />
          </span>
          {label}
        </p>
        <div className="mt-3">{body}</div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------ NextSteps -- */

export function NextSteps({ steps }) {
  const ref = useRef(null)
  const inView = useInView(ref, { threshold: 0.3 })
  return (
    <div ref={ref} className={`ct-steps relative mt-12 ${inView ? 'is-in' : ''}`}>
      {/* rail: vertical on mobile, horizontal on md+ */}
      <span aria-hidden className="absolute bottom-6 left-[1.1875rem] top-6 w-px bg-line md:bottom-auto md:left-[12.5%] md:right-[12.5%] md:top-[1.1875rem] md:h-px md:w-auto" />
      <span aria-hidden className="ct-rail absolute bottom-6 left-[1.1875rem] top-6 w-px md:bottom-auto md:left-[12.5%] md:right-[12.5%] md:top-[1.1875rem] md:h-px md:w-auto" />
      <ol className="relative grid gap-8 md:grid-cols-4 md:gap-6">
        {steps.map((s, i) => (
          <li key={s.title} className="ct-step flex gap-5 md:flex-col md:items-center md:gap-0 md:text-center" style={{ '--d': `${200 + i * 260}ms` }}>
            <span className="ct-node relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-surface font-mono text-[12px] text-muted">
              {String(i + 1).padStart(2, '0')}
            </span>
            <div className="md:mt-5">
              <p className="font-mono text-kicker uppercase text-amber">{s.meta}</p>
              <h3 className="mt-1.5 font-display text-h3 text-fg">{s.title}</h3>
              <p className="mt-1.5 text-body-sm text-muted md:mx-auto md:max-w-[14rem]">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

/* ----------------------------------------------------------- ContactFAQ -- */

export function ContactFAQ({ items }) {
  const [open, setOpen] = useState(0)
  const ref = useRef(null)
  const inView = useInView(ref, { threshold: 0.15 })
  return (
    <div ref={ref} className={`ct-faq border-b border-line ${inView ? 'is-in' : ''}`}>
      {items.map((item, i) => {
        const isOpen = open === i
        return (
          <div key={item.q} className={`ct-qa border-t ${isOpen ? 'is-open' : ''}`} style={{ '--d': `${i * 100}ms` }}>
            <button
              onClick={() => setOpen(isOpen ? -1 : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center gap-4 py-5 text-left"
            >
              <span className="ct-qn font-mono text-[12px] text-muted">{String(i + 1).padStart(2, '0')}</span>
              <span className="flex-1 font-display text-h3 text-fg">{item.q}</span>
              <span className="ct-plus relative grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line text-muted" aria-hidden="true">
                <span className="absolute h-px w-3 bg-current" />
                <span className="ct-plus-v absolute h-3 w-px bg-current" />
              </span>
            </button>
            <div className="grid" style={{ gridTemplateRows: isOpen ? '1fr' : '0fr', transition: 'grid-template-rows 420ms cubic-bezier(0.22,1,0.36,1)' }}>
              <div className="overflow-hidden">
                <p
                  className="max-w-prose pb-6 pl-[3.25rem] text-body-md text-muted md:pl-[3.5rem]"
                  style={{ opacity: isOpen ? 1 : 0, transition: 'opacity 300ms ease 100ms' }}
                >
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------------ EmailBand -- */

export function EmailBand({ email }) {
  const ref = useRef(null)
  const inView = useInView(ref, { threshold: 0.3 })
  const { copied, copy } = useCopy()
  const spot = useSpot()
  return (
    <div ref={ref} className={`ct-band ${inView ? 'is-in' : ''}`}>
      <div
        ref={spot.ref}
        onPointerMove={spot.onPointerMove}
        className="group relative overflow-hidden border-y border-line px-6 py-14 text-center md:px-12 md:py-20"
        style={{ '--accent': '#6C5CE7' }}
      >
        <div aria-hidden className="pointer-events-none absolute inset-0 grid-bg opacity-60" />
        <div aria-hidden className="ct-spot pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        <p className="relative font-mono text-kicker uppercase text-muted">Prefer plain email?</p>
        <a
          href={`mailto:${email}`}
          className="ct-mail relative mt-4 inline-block break-all font-display text-[clamp(1.35rem,5vw,3.25rem)] font-bold leading-tight tracking-tight"
        >
          {email}
        </a>
        <div className="relative mt-7 flex flex-wrap items-center justify-center gap-3">
          <a href={`mailto:${email}`} className="btn-signal">
            Open mail app
          </a>
          <button type="button" onClick={() => copy(email)} className="btn-ghost min-w-[9.5rem]">
            {copied ? (
              <>
                <Check className="ct-pop h-3.5 w-3.5 text-emerald-400" /> Copied
              </>
            ) : (
              <>
                <Icon name="copy" className="h-3.5 w-3.5" /> Copy address
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
