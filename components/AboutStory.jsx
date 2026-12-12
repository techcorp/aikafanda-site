'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import styles from './AboutStudio.module.css'

export default function AboutStory({ services, founder, legalName, email, playUrl }) {
  const ref = useRef(null)
  const raf = useRef(0)
  const [active, setActive] = useState(0)
  const [auto, setAuto] = useState(true)
  const [live, setLive] = useState(false)
  const reduced = useRef(false)
  const n = services.length

  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const el = ref.current
    let on = false
    const sync = () => setLive(on && !document.hidden)
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting
      sync()
    })
    io.observe(el)
    document.addEventListener('visibilitychange', sync)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', sync)
      cancelAnimationFrame(raf.current)
    }
  }, [])

  useEffect(() => {
    if (!live || !auto || reduced.current) return
    const t = setInterval(() => setActive((a) => (a + 1) % n), 3800)
    return () => clearInterval(t)
  }, [live, auto, n])

  const pick = (i) => {
    setAuto(false)
    setActive(i)
  }

  const onMove = useCallback((e) => {
    if (e.pointerType === 'touch') return
    const el = ref.current
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(() => {
      el.style.setProperty('--mx', ((px - 0.5) * 2).toFixed(3))
      el.style.setProperty('--my', ((py - 0.5) * 2).toFixed(3))
    })
  }, [])
  const onLeave = useCallback(() => {
    const el = ref.current
    cancelAnimationFrame(raf.current)
    el.style.setProperty('--mx', '0')
    el.style.setProperty('--my', '0')
  }, [])

  return (
    <div className={`${styles.story2} ${live ? styles.live : ''}`}>
      <div className={styles.stage2}>
        <div
          ref={ref}
          className={styles.pstage}
          style={{ '--tone': services[active].accent }}
          onPointerMove={onMove}
          onPointerLeave={onLeave}
        >
          <div className={styles.disc} aria-hidden="true" />
          <div className={styles.ring1} aria-hidden="true" />
          <div className={styles.ring2} aria-hidden="true" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={styles.person} src="/founder.webp" alt={`Portrait of ${founder}`} width="1086" height="1448" loading="lazy" decoding="async" />
        </div>
        <div className={styles.who}>
          <p className={styles.whoName}>{founder}</p>
          <p className={styles.whoRole}>Founder, {legalName}</p>
        </div>
        <p className={styles.founderLinks}>
          <a href={`mailto:${email}`}>{email}</a>
          <a href={playUrl} target="_blank" rel="noopener noreferrer">
            Play Store profile
          </a>
        </p>
      </div>

      <div className={styles.copy2}>
        <h2 id="story-title" className={styles.h2}>
          Software for people who were <em>priced out</em> of it.
        </h2>
        <p className={styles.p}>
          We work with small businesses, solo founders and local teams in Pakistan and beyond. The aim is simple: good
          software that is affordable and ready for real use.
        </p>
        <p className={styles.p}>
          We use AI where it saves time, for scaffolding, interface drafts, tests and refactors, and review every line by
          hand before it ships.
        </p>

        <ul className={styles.svc} aria-label="What we build" onMouseLeave={() => setAuto(true)}>
          {services.map((s, i) => (
            <li key={s.slug} className={i === active ? styles.svcOn : ''}>
              <button type="button" aria-pressed={i === active} onClick={() => pick(i)} onFocus={() => pick(i)} onMouseEnter={() => pick(i)}>
                <span>{String(i + 1).padStart(2, '0')}</span>
                <strong>{s.title}</strong>
              </button>
              <p>{s.short}</p>
            </li>
          ))}
        </ul>
        <Link href="/services" className="link-arrow">
          How each service works
        </Link>
      </div>
    </div>
  )
}
