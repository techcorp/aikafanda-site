'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import styles from './AboutStudio.module.css'

const steps = [
  { key: 'sketch', label: 'Sketch', title: 'Start with a rough idea', body: 'A conversation, a sketch and a short list of what matters most.' },
  { key: 'build', label: 'Working version', title: 'Something you can click', body: 'A real build early on, so feedback lands on the product itself.' },
  { key: 'ship', label: 'Shipped', title: 'Live and in use', body: 'Released on Google Play or deployed for the client’s team.' },
]

/**
 * The studio workbench: three layers (sketch, interface, shipped product) held
 * in a tilted stack. Everything on the shipped layer is a real product image.
 * Decorative; the three step buttons are the accessible control.
 */
export default function AboutBench({ shots }) {
  const ref = useRef(null)
  const raf = useRef(0)
  const [live, setLive] = useState(false)
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(2)
  const [auto, setAuto] = useState(true)
  const reduced = useRef(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    reduced.current = mq.matches
    const onMq = () => (reduced.current = mq.matches)
    mq.addEventListener?.('change', onMq)

    const el = ref.current
    let on = false
    const sync = () => setLive(on && !document.hidden)
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting
      if (on) setOpen(true)
      sync()
    })
    io.observe(el)
    document.addEventListener('visibilitychange', sync)
    return () => {
      io.disconnect()
      mq.removeEventListener?.('change', onMq)
      document.removeEventListener('visibilitychange', sync)
      cancelAnimationFrame(raf.current)
    }
  }, [])

  // Walk through the three layers while on screen, until the visitor takes over.
  useEffect(() => {
    if (!live || !auto || !open || reduced.current) return
    const t = setInterval(() => setStep((s) => (s + 1) % 3), 4200)
    return () => clearInterval(t)
  }, [live, auto, open])

  const onMove = useCallback((e) => {
    if (e.pointerType === 'touch') return
    const el = ref.current
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(() => {
      el.style.setProperty('--ry', `${((px - 0.5) * 9).toFixed(2)}deg`)
      el.style.setProperty('--rx', `${((0.5 - py) * 6).toFixed(2)}deg`)
      el.style.setProperty('--lx', `${(px * 100).toFixed(1)}%`)
      el.style.setProperty('--ly', `${(py * 100).toFixed(1)}%`)
    })
  }, [])
  const onLeave = useCallback(() => {
    const el = ref.current
    cancelAnimationFrame(raf.current)
    el.style.setProperty('--ry', '0deg')
    el.style.setProperty('--rx', '0deg')
  }, [])

  const choose = (i) => {
    setAuto(false)
    setStep(i)
  }
  const onKey = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault()
      choose((step + 1) % 3)
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      choose((step + 2) % 3)
    }
  }

  const [a, b, c] = shots
  const cur = steps[step]

  return (
    <div className={styles.benchWrap}>
      <div
        ref={ref}
        className={`${styles.bench} ${live ? styles.live : ''} ${open ? styles.open : ''}`}
        data-step={step}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        aria-hidden="true"
      >
        <div className={styles.desk} />
        <div className={styles.tilt}>
          {/* light trails rising through the layers */}
          <span className={`${styles.pillar} ${styles.p1}`} />
          <span className={`${styles.pillar} ${styles.p2}`} />
          <span className={`${styles.pillar} ${styles.p3}`} />

          {/* 1 · sketch */}
          <div className={`${styles.sheet} ${styles.s0} ${step === 0 ? styles.on : ''}`}>
            <span className={styles.tag}>01 · Sketch</span>
            <svg viewBox="0 0 100 100" className={styles.sketch} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <g className={styles.ink}>
                <rect x="30" y="12" width="40" height="76" rx="6" pathLength="1" />
                <path d="M30 22 H70" pathLength="1" />
                <path d="M36 30 H64 V52 H36 Z M36 30 L64 52 M64 30 L36 52" pathLength="1" />
                <path d="M36 60 H62 M36 66 H56 M36 72 H60" pathLength="1" />
                <rect x="38" y="78" width="24" height="6" rx="3" pathLength="1" />
              </g>
              <g className={styles.note}>
                <path d="M74 36 C82 30 86 40 80 46 M80 46 L78 41 M80 46 L85 44" pathLength="1" />
                <circle cx="52" cy="81" r="11" pathLength="1" />
                <path d="M10 20 L24 20 M10 26 L20 26" pathLength="1" />
              </g>
            </svg>
          </div>

          {/* 2 · interface */}
          <div className={`${styles.sheet} ${styles.s1} ${step === 1 ? styles.on : ''}`}>
            <span className={styles.tag}>02 · Interface</span>
            <div className={styles.ui}>
              <i className={styles.uiBar} />
              <i className={styles.uiHero} />
              <i className={styles.uiRow} />
              <i className={`${styles.uiRow} ${styles.short}`} />
              <i className={styles.uiBtn} />
            </div>
          </div>

          {/* 3 · shipped */}
          <div className={`${styles.sheet} ${styles.s2} ${step === 2 ? styles.on : ''}`}>
            <span className={styles.tag}>03 · Shipped</span>
            {/* eslint-disable @next/next/no-img-element */}
            <img className={`${styles.shot} ${styles.shotA}`} src={a.src} alt="" decoding="async" />
            <img className={`${styles.shot} ${styles.shotB}`} src={b.src} alt="" decoding="async" />
            <img className={`${styles.shot} ${styles.shotC}`} src={c.src} alt="" decoding="async" />
            {/* eslint-enable @next/next/no-img-element */}
          </div>
        </div>
      </div>

      <div className={styles.steps} role="group" aria-label="Idea to product" onKeyDown={onKey}>
        {steps.map((s, i) => (
          <button key={s.key} type="button" aria-pressed={step === i} onClick={() => choose(i)} className={styles.stepBtn}>
            <span>{String(i + 1).padStart(2, '0')}</span>
            {s.label}
          </button>
        ))}
      </div>
      <p className={styles.stepCopy}>
        <strong>{cur.title}.</strong> {cur.body}
        {step === 2 && (
          <span className={styles.shotNames}>
            {' '}
            Shown: {shots.map((s) => s.name).join(', ')}.
          </span>
        )}
      </p>
    </div>
  )
}
