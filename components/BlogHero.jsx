'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Arrow } from '@/components/UI'
import BlogCover from '@/components/BlogCover'

/**
 * Blog hero: headline + a stack of article sheets built from real posts.
 * Picking a sheet (click, tap, arrow keys) brings it to the front and updates the
 * preview, which always has the same footprint so nothing jumps while switching.
 * Pointer parallax is the only motion that follows input; the slow ambient drift
 * only runs while the stack is on screen and the tab is visible.
 */
export default function BlogHero({ posts }) {
  const [active, setActive] = useState(0)
  const [live, setLive] = useState(false)
  const stage = useRef(null)
  const sheets = useRef([])
  const raf = useRef(0)
  const n = posts.length
  const current = posts[active]

  // Ambient motion only while visible.
  useEffect(() => {
    const el = stage.current
    if (!el) return
    let onScreen = false
    const sync = () => setLive(onScreen && !document.hidden)
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting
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

  const onMove = useCallback((e) => {
    if (e.pointerType === 'touch') return
    const el = stage.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(() => {
      el.style.setProperty('--ry', `${((px - 0.5) * 7).toFixed(2)}deg`)
      el.style.setProperty('--rx', `${((0.5 - py) * 5).toFixed(2)}deg`)
      el.style.setProperty('--lx', `${(px * 100).toFixed(1)}%`)
      el.style.setProperty('--ly', `${(py * 100).toFixed(1)}%`)
    })
  }, [])

  const onLeave = useCallback(() => {
    const el = stage.current
    if (!el) return
    cancelAnimationFrame(raf.current)
    el.style.setProperty('--ry', '0deg')
    el.style.setProperty('--rx', '0deg')
  }, [])

  const go = (i) => {
    setActive(i)
    requestAnimationFrame(() => sheets.current[i]?.focus({ preventScroll: true }))
  }
  const onKey = (e) => {
    if (n < 2) return
    const next = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!next) return
    e.preventDefault()
    go((active + next + n) % n)
  }

  return (
    <section className="rr-hero" aria-labelledby="rr-title">
      <div className="rr-hero-glow" aria-hidden="true" />
      <div className="shell relative">
        <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,540px)] lg:gap-10">
          <div className="rr-intro">
            <p className="rr-eyebrow">The blog</p>
            <h1 id="rr-title" className="mt-4 font-display text-hero text-fg">
              The <span className="rr-em">reading</span> room
            </h1>
            <p className="mt-5 max-w-[34rem] text-body-lg text-muted">
              Guides, tool round-ups and plain-English explainers from the studio, written to be read slowly and used the same day.
            </p>

            <div className="rr-preview" aria-live="polite" aria-atomic="true">
              <div key={current.id} className="rr-preview-in">
                <p className="rr-preview-meta">
                  <span>
                    {String(active + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
                  </span>
                  <span>{current.date}</span>
                  <span>{current.readingTime} min read</span>
                </p>
                <h2 className="rr-preview-title">{current.title}</h2>
                <p className="rr-preview-excerpt">{current.excerpt}</p>
              </div>
              <Link href={`/blog/${encodeURIComponent(current.slug)}`} className="btn-signal rr-read" data-cursor="Read">
                Read article <Arrow />
              </Link>
            </div>
          </div>

          <div
            ref={stage}
            className="rr-stage"
            data-live={live ? 'true' : 'false'}
            onPointerMove={onMove}
            onPointerLeave={onLeave}
          >
            <div className="rr-tilt" role="group" aria-label="Latest articles" onKeyDown={onKey}>
              {posts.map((p, i) => {
                const d = (i - active + n) % n
                return (
                  <button
                    key={p.id}
                    ref={(el) => (sheets.current[i] = el)}
                    type="button"
                    className="rr-sheet"
                    data-front={d === 0 ? 'true' : 'false'}
                    data-hidden={d > 3 ? 'true' : 'false'}
                    style={{ '--d': Math.min(d, 4), zIndex: n - d }}
                    aria-pressed={d === 0}
                    aria-label={`${p.title}${d === 0 ? ' (selected)' : ''}`}
                    tabIndex={d > 3 ? -1 : 0}
                    onClick={() => setActive(i)}
                  >
                    <span className="rr-sheet-strip">
                      <b>{String(i + 1).padStart(2, '0')}</b>
                      <span>{p.title}</span>
                    </span>
                    <span className="rr-sheet-art">
                      <BlogCover src={p.image} title={p.title} eager={i === 0} />
                    </span>
                    <span className="rr-sheet-foot">
                      <span>{p.date}</span>
                      <span>{p.readingTime} min</span>
                    </span>
                    <span className="rr-sheet-light" aria-hidden="true" />
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
