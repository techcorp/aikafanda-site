'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import styles from './AboutStudio.module.css'

/**
 * Business projects as a reel: the covers sit in a depth stack, the selected one
 * comes forward and its story opens on the left. Select with click, tap or arrow keys.
 */
export default function AboutProjects({ items, quote }) {
  const n = items.length
  const ref = useRef(null)
  const raf = useRef(0)
  const [active, setActive] = useState(0)
  const [auto, setAuto] = useState(true)
  const [live, setLive] = useState(false)
  const reduced = useRef(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    reduced.current = mq.matches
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
    const t = setInterval(() => setActive((a) => (a + 1) % n), 5500)
    return () => clearInterval(t)
  }, [live, auto, n])

  const choose = (i) => {
    setAuto(false)
    setActive(i)
  }
  const onKey = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault()
      choose((active + 1) % n)
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault()
      choose((active + n - 1) % n)
    }
  }

  const onMove = useCallback((e) => {
    if (e.pointerType === 'touch') return
    const el = ref.current
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(() => {
      el.style.setProperty('--ry', `${((px - 0.5) * 10).toFixed(2)}deg`)
      el.style.setProperty('--rx', `${((0.5 - py) * 7).toFixed(2)}deg`)
    })
  }, [])
  const onLeave = useCallback(() => {
    const el = ref.current
    cancelAnimationFrame(raf.current)
    el.style.setProperty('--ry', '0deg')
    el.style.setProperty('--rx', '0deg')
  }, [])

  const cur = items[active]

  return (
    <div ref={ref} className={`${styles.reel} ${live ? styles.live : ''}`} style={{ '--accent': cur.accent }}>
      <div className={styles.reelList} role="tablist" aria-label="Business projects" aria-orientation="vertical" onKeyDown={onKey}>
        {items.map((p, i) => {
          const on = i === active
          return (
            <div key={p.slug} className={`${styles.reelItem} ${on ? styles.reelOn : ''}`}>
              <button
                type="button"
                role="tab"
                id={`proj-tab-${p.slug}`}
                aria-selected={on}
                aria-controls={`proj-panel-${p.slug}`}
                tabIndex={on ? 0 : -1}
                onClick={() => choose(i)}
                className={styles.reelBtn}
              >
                <span>{String(i + 1).padStart(2, '0')}</span>
                {p.short || p.name}
              </button>
              <div id={`proj-panel-${p.slug}`} role="tabpanel" aria-labelledby={`proj-tab-${p.slug}`} hidden={!on} className={styles.reelBody}>
                <p className={styles.meta}>
                  <b>{p.category}</b> · {p.client}
                </p>
                <p className={styles.reelTag}>{p.tagline}</p>
                {p.slug === 'cafeops-pos' && quote && (
                  <blockquote className={styles.quote}>
                    <p>“{quote.quote}”</p>
                    <footer>
                      {quote.name}, {quote.role}. Translated from Urdu.
                    </footer>
                  </blockquote>
                )}
                <Link href={`/products#${p.slug}`} className={styles.more}>
                  See the project
                </Link>
              </div>
            </div>
          )
        })}
      </div>

      <div className={styles.reelStage} onPointerMove={onMove} onPointerLeave={onLeave}>
        <div className={styles.reelGlow} aria-hidden="true" />
        <div className={styles.reelTilt}>
          {items.map((p, i) => {
            const d = (i - active + n) % n // 0 = front
            return (
              <Link
                key={p.slug}
                href={`/products#${p.slug}`}
                className={styles.plate}
                data-d={d}
                tabIndex={d === 0 ? 0 : -1}
                aria-hidden={d === 0 ? undefined : true}
                aria-label={`${p.short || p.name} in Products`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.cover} alt={d === 0 ? p.coverAlt || '' : ''} loading="lazy" decoding="async" />
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
