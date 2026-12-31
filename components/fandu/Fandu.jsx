'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Creature from './Creature'
import useContextGuide from './useContextGuide'
import SparkGame from './SparkGame'
import GuidedTour from './GuidedTour'
import MiniBuilder from './MiniBuilder'
import useReadingCelebration from './useReadingCelebration'
import { buildGuide, pageName } from './guide'
import styles from './fandu.module.css'

const MIN_KEY = 'fandu-spark-min'
const MARGIN = 8
const HOLD = { highfive: 1100, tickle: 1600, surprise: 1100, dance: 2600, spin: 1500, happy: 650, curious: 900 }
const tricks = [
  { id: 'highfive', label: 'High-five', say: 'High five!' },
  { id: 'tickle', label: 'Tickle', say: 'Hehe, that tickles!' },
  { id: 'surprise', label: 'Surprise', say: 'Oh! You surprised me.' },
  { id: 'dance', label: 'Dance', say: 'Watch these moves.' },
  { id: 'happy', label: 'Pet me', say: 'I could get used to this.' },
  { id: 'spin', label: 'Little spin', say: 'Wheee. Stuck the landing!' },
]
const BLOCKING = 'a[href], button, input, textarea, select, summary, [role="button"], [contenteditable="true"]'
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

export default function Fandu() {
  const pathname = usePathname() || '/'
  const [mounted, setMounted] = useState(false)
  const [min, setMin] = useState(false)
  const [open, setOpen] = useState(false)
  const [screen, setScreen] = useState('home') // home | guide | tour | play | game | builder
  const [choice, setChoice] = useState(null)
  const [trick, setTrick] = useState('')
  const [transient, setTransient] = useState(null)
  const [hover, setHover] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [spring, setSpring] = useState(false)
  const [spot, setSpot] = useState({ side: 'right', lift: 0 })
  const side = spot.side
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [calm, setCalm] = useState(false)
  const [helper, setHelper] = useState(true)
  const [readingCheer, setReadingCheer] = useState(true)
  const [finePointer, setFinePointer] = useState(false)

  const root = useRef(null)
  const dock = useRef(null)
  const trigger = useRef(null)
  const panel = useRef(null)
  const moodTimer = useRef(0)
  const clickTimer = useRef(0)
  const switchedAt = useRef(0)
  const drag = useRef({ id: null, x: 0, y: 0, active: false, base: null, dx: 0, dy: 0 })
  const suppress = useRef(false)
  const latestScreen = useRef(screen)
  latestScreen.current = screen

  const guide = useMemo(() => buildGuide(pathname), [pathname])
  const current = guide.find((c) => c.id === choice)
  const context = useContextGuide({ root, dock, enabled: mounted && helper && finePointer && !min && !open && !dragging && !paused, reduced, pathname })

  /* ---- mood: short-lived expressions on top of the resting one ---- */
  const onMood = useCallback((m) => {
    clearTimeout(moodTimer.current)
    if (!m || m === 'idle') return setTransient(null)
    setTransient(m)
    moodTimer.current = setTimeout(() => setTransient(null), HOLD[m] || 900)
  }, [])
  const mood = transient || (dragging ? 'carried' : context ? 'guide' : hover && !open ? 'curious' : 'idle')
  const readingNotice = useReadingCelebration({ pathname, enabled: mounted && readingCheer && !min && !open && !context && !paused, onCelebrate: onMood })

  /* ---- mount, session memory, preferences, page visibility ---- */
  useEffect(() => {
    try {
      setMin(sessionStorage.getItem(MIN_KEY) === '1')
      setHelper(sessionStorage.getItem('fandu-hover-helper') !== '0')
      setReadingCheer(sessionStorage.getItem('fandu-reading-cheer') !== '0')
    } catch {}
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const onPointer = () => setFinePointer(pointer.matches)
    onPointer()
    pointer.addEventListener('change',onPointer)
    setReduced(mq.matches)
    setCalm(mq.matches)
    const onMq = () => setReduced(mq.matches)
    mq.addEventListener?.('change', onMq)
    const onVis = () => setPaused(document.hidden)
    document.addEventListener('visibilitychange', onVis)
    setPaused(document.hidden)
    setMounted(true)
    return () => {
      mq.removeEventListener?.('change', onMq)
      pointer.removeEventListener('change',onPointer)
      document.removeEventListener('visibilitychange', onVis)
      clearTimeout(moodTimer.current)
      clearTimeout(clickTimer.current)
    }
  }, [])

  const setMinimized = useCallback((v) => {
    setMin(v)
    try {
      sessionStorage.setItem(MIN_KEY, v ? '1' : '0')
    } catch {}
  }, [])

  /* ---- eyes follow a nearby pointer ---- */
  useEffect(() => {
    if (!mounted || min || !window.matchMedia('(pointer: fine)').matches) return
    let raf = 0
    let ev = null
    const apply = () => {
      raf = 0
      const el = dock.current
      if (!el || !ev) return
      const r = el.getBoundingClientRect()
      const dx = ev.clientX - (r.left + r.width / 2)
      const dy = ev.clientY - (r.top + r.height / 2)
      const near = Math.hypot(dx, dy) < 440
      root.current?.style.setProperty('--lx', near ? clamp(dx / 140, -1, 1).toFixed(2) : '0')
      root.current?.style.setProperty('--ly', near ? clamp(dy / 140, -1, 1).toFixed(2) : '0')
    }
    const onMove = (e) => {
      ev = e
      if (!raf && !document.hidden) raf = requestAnimationFrame(apply)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [mounted, min])

  /* ---- keep clear of links, buttons and form fields ---- */
  useEffect(() => {
    if (!mounted || min) return
    let t = 0
    const blocked = (s, lift) => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      const w = 96
      const h = 108
      const x0 = s === 'right' ? vw - 16 - w : 16
      const y0 = vh - 16 - h - lift
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          const els = document.elementsFromPoint(x0 + (w * (i + 0.5)) / 3, y0 + (h * (j + 0.5)) / 3)
          const top = els.find((e) => !root.current?.contains(e) && e !== document.documentElement && e !== document.body)
          if (top?.closest?.(BLOCKING)) return true
        }
      }
      return false
    }
    // Prefer the home corner; if links, buttons or fields are under it, try the other
    // corner, then slide up in steps until the spot is clear of anything clickable.
    const check = () => {
      if (open || context || drag.current.active || document.hidden) return
      if (Date.now() - switchedAt.current < 1500) return
      setSpot((cur) => {
        for (const lift of [0, 72, 144, 216, 288]) {
          for (const sd of ['right', 'left']) {
            if (!blocked(sd, lift)) {
              if (sd === cur.side && lift === cur.lift) return cur
              switchedAt.current = Date.now()
              return { side: sd, lift }
            }
          }
        }
        return cur
      })
    }
    const later = () => {
      clearTimeout(t)
      t = setTimeout(check, 280)
    }
    later()
    window.addEventListener('scroll', later, { passive: true })
    window.addEventListener('resize', later)
    return () => {
      clearTimeout(t)
      window.removeEventListener('scroll', later)
      window.removeEventListener('resize', later)
    }
  }, [mounted, min, open, pathname, context])

  /* ---- panel: open / close / Escape / focus ---- */
  const closePanel = useCallback((refocus = true) => {
    setOpen(false)
    setScreen('home')
    setChoice(null)
    setTrick('')
    onMood('idle')
    if (refocus) requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }))
  }, [onMood])

  useEffect(() => {
    if (!open) return
    requestAnimationFrame(() => {
      if (panel.current) panel.current.scrollTop = 0
      panel.current?.focus({ preventScroll: true })
    })
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        closePanel(true)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, screen, closePanel])

  // The tour stays open as it moves between pages; other navigation closes the panel.
  useEffect(() => {
    if (latestScreen.current === 'tour') return
    setOpen(false)
    setScreen('home')
    setChoice(null)
  }, [pathname])

  /* ---- drag vs click ---- */
  const onPointerDown = (e) => {
    if (context) return
    if (e.button !== 0 && e.pointerType === 'mouse') return
    const d = drag.current
    const r = dock.current.getBoundingClientRect()
    d.id = e.pointerId
    d.x = e.clientX
    d.y = e.clientY
    d.active = false
    d.base = { left: r.left - d.dx, top: r.top - d.dy, right: r.right - d.dx, bottom: r.bottom - d.dy }
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {}
  }
  const onPointerMove = (e) => {
    const d = drag.current
    if (d.id !== e.pointerId) return
    const mx = e.clientX - d.x
    const my = e.clientY - d.y
    if (!d.active) {
      if (Math.hypot(mx, my) < (e.pointerType === 'touch' ? 12 : 6)) return
      d.active = true
      setSpring(false)
      setDragging(true)
      if (open) closePanel(false)
    }
    const vw = document.documentElement.clientWidth
    const vh = window.innerHeight
    d.dx = clamp(mx, MARGIN - d.base.left, vw - MARGIN - d.base.right)
    d.dy = clamp(my, MARGIN - d.base.top, vh - MARGIN - d.base.bottom)
    dock.current.style.setProperty('--dx', `${d.dx}px`)
    dock.current.style.setProperty('--dy', `${d.dy}px`)
  }
  const endPointer = (e) => {
    const d = drag.current
    if (d.id !== e.pointerId) return
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {}
    d.id = null
    if (!d.active) return
    d.active = false
    suppress.current = true
    clearTimeout(clickTimer.current)
    clickTimer.current = setTimeout(() => (suppress.current = false), 160)
    setDragging(false)
    setSpring(true) // spring back to the corner
    d.dx = 0
    d.dy = 0
    dock.current.style.setProperty('--dx', '0px')
    dock.current.style.setProperty('--dy', '0px')
    onMood('surprise')
  }
  const onClick = () => {
    if (suppress.current) {
      suppress.current = false
      return
    }
    if (open) closePanel(false)
    else {
      setOpen(true)
      setScreen('home')
      onMood('happy')
    }
  }

  if (!mounted) return null

  const rootProps = {
    ref: root,
    className: styles.root,
    'data-side': side,
    style: { '--lift': `${open ? 0 : spot.lift}px` },
    'data-paused': paused || undefined,
    'data-reduced': reduced || undefined,
    'data-open': open || undefined,
  }

  if (min) {
    return (
      <div {...rootProps}>
        <button type="button" className={styles.orb} onClick={() => setMinimized(false)} aria-label="Restore Fandu Spark">
          <span aria-hidden="true" />
        </button>
      </div>
    )
  }

  const goTrick = (t) => {
    onMood(t.id)
    setTrick(t.say)
  }
  const close = () => closePanel(false)

  return (
    <div {...rootProps}>
      {readingNotice && <div className={styles.readingNote} role="status"><span aria-hidden="true">✦</span><strong>Made it to the end.</strong><p>Nice exploring! High five.</p></div>}
      {context && <div className={styles.contextNote} role="status" style={{left:context.x,top:context.y,width:context.width}}><span>Fandu’s little tip <i aria-hidden="true">✦</i></span><strong>{context.title}</strong><p>{context.text}</p></div>}
      {open && (
        <section ref={panel} tabIndex={-1} role="dialog" aria-label="Fandu Spark" className={styles.panel}>
          <header className={styles.head}>
            <div>
              <p className={styles.title}>Fandu <span>✦</span></p>
              <p className={styles.where}>You’re on {pageName(pathname)}</p>
            </div>
            <div className={styles.headBtns}>
              <button type="button" onClick={() => { closePanel(false); setMinimized(true) }} aria-label="Minimize Fandu" title="Minimize">
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 12h10" /></svg>
              </button>
              <button type="button" onClick={() => closePanel(true)} aria-label="Close panel" title="Close">
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
              </button>
            </div>
          </header>

          <div className={styles.body}>
            {screen === 'home' && (
              <>
                <div className={styles.welcome}><div className={styles.portrait}><Creature mood={mood} /><i /></div><div><span>Your little studio sidekick.</span><h2>A little spark.<br /><em>A lot of curiosity.</em></h2><p>Need a hand, or a little break?</p></div></div>
                <button type="button" className={styles.mode} onClick={() => setScreen('guide')}>
                  <strong>Show me around <b aria-hidden="true">↗</b></strong>
                  <span>Find the right service, app or person.</span>
                </button>
                <button type="button" className={styles.mode} onClick={() => setScreen('play')}>
                  <strong>Play with me <b aria-hidden="true">✧</b></strong>
                  <span>Make me dance. Build a tiny website.</span>
                </button>
                <button type="button" className={styles.tourLink} onClick={() => setScreen('tour')}>Take a little studio tour <span aria-hidden="true">→</span></button>
                <p className={styles.smallNote}>You can drag me gently. I bounce back.</p>
                <label className={styles.helperToggle}><input type="checkbox" checked={helper} onChange={event => { setHelper(event.target.checked); try { sessionStorage.setItem('fandu-hover-helper',event.target.checked ? '1' : '0') } catch {} }} /><span>Show me tips when I hover <small>Desktop helper · Escape dismisses a tip</small></span></label>
                <label className={styles.helperToggle}><input type="checkbox" checked={readingCheer} onChange={event => { setReadingCheer(event.target.checked); try { sessionStorage.setItem('fandu-reading-cheer',event.target.checked ? '1' : '0') } catch {} }} /><span>A little cheer at the end of an article <small>One quiet high-five per article</small></span></label>
              </>
            )}

            {screen === 'guide' && (
              <>
                <button type="button" className={styles.back} onClick={() => { setScreen('home'); setChoice(null) }}>
                  ← Back
                </button>
                <ul className={styles.choices}>
                  {guide.map((c) => (
                    <li key={c.id}>
                      <button type="button" aria-pressed={choice === c.id} onClick={() => { setChoice(c.id); onMood('curious') }}>
                        {c.label}
                      </button>
                    </li>
                  ))}
                </ul>
                <div className={styles.answer} aria-live="polite">
                  {current && (
                    <div key={current.id}>
                      <p>{current.text}</p>
                      <ul className={styles.links}>
                        {current.links.map((l) => (
                          <li key={l.href + l.label}>
                            {l.href.startsWith('mailto:') ? (
                              <a href={l.href}>{l.label}</a>
                            ) : (
                              <Link href={l.href} onClick={close}>
                                {l.label}
                              </Link>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </>
            )}

            {screen === 'play' && (
              <>
                <button type="button" className={styles.back} onClick={() => setScreen('home')}>
                  ← Back
                </button>
                <div className={styles.playStage}><Creature mood={mood} /><span>Go on. Make my day.</span><i /></div>
                <div className={styles.tricks}>
                  {tricks.map((t) => (
                    <button key={t.id} type="button" onClick={() => goTrick(t)}>
                      {t.label}
                    </button>
                  ))}
                </div>
                <p className={styles.trickSay} role="status">
                  {trick}
                </p>
                <button type="button" className={styles.mode} onClick={() => setScreen('game')}>
                  <strong>Spark Catch</strong>
                  <span>Catch glowing sparks for 15 seconds</span>
                </button>
                <button type="button" className={styles.mode} onClick={() => setScreen('builder')}>
                  <strong>Mini site studio <b aria-hidden="true">↗</b></strong>
                  <span>Three blocks. Your colours. A little launch.</span>
                </button>
              </>
            )}

            {screen === 'game' && <SparkGame calm={calm} onCalm={setCalm} onMood={onMood} onExit={() => { setScreen('play'); onMood('idle') }} />}
            {screen === 'builder' && <MiniBuilder onMood={onMood} onExit={() => { setScreen('play'); onMood('idle') }} />}
            {screen === 'tour' && <GuidedTour reduced={reduced} onExit={finished => { setScreen('home'); onMood(finished ? 'highfive' : 'idle') }} />}
          </div>
        </section>
      )}

      <div
        ref={dock}
        className={styles.dock}
        data-dragging={dragging || undefined}
        data-spring={spring || undefined}
        data-mood={mood}
        onTransitionEnd={(e) => e.target === dock.current && setSpring(false)}
      >
        <button
          ref={trigger}
          type="button"
          className={styles.trigger}
          aria-label={open ? 'Close Fandu Spark panel' : 'Open Fandu Spark, your site companion'}
          aria-expanded={open}
          aria-haspopup="dialog"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endPointer}
          onPointerCancel={endPointer}
          onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(true)}
          onPointerLeave={() => setHover(false)}
          onClick={onClick}
        >
          <Creature mood={mood} />
        </button>
        <button type="button" className={styles.minBtn} onClick={() => setMinimized(true)} aria-label="Minimize Fandu" title="Minimize">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 12h10" /></svg>
        </button>
      </div>
    </div>
  )
}
