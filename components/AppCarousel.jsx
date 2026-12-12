'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { playUrl } from '@/data/apps'
import { PlayGlyph } from './UI'
import styles from './AppCarousel.module.css'

function ScreenImage({ src, app, selected }) {
  const [ready, setReady] = useState(false)
  const [fallback, setFallback] = useState(false)
  const image = useRef(null)

  useEffect(() => {
    // Cached images can finish before React attaches the load handler.
    if (image.current?.complete && image.current.naturalWidth > 0) setReady(true)
  }, [src, fallback, selected])
  return (
    <span className={styles.media}>
      {!ready && <span className={styles.loading}><img src={app.icon} alt="" /><span>{app.short}</span></span>}
      <img ref={image} src={fallback ? app.banner || app.icon : src} alt={app.short + ' app screenshot'}
        loading={selected ? 'eager' : 'lazy'} decoding="async" data-ready={ready}
        draggable="false" onLoad={() => setReady(true)}
        onError={() => { if (!fallback) setFallback(true) }} />
    </span>
  )
}

export default function AppCarousel({ apps }) {
  const [index, setIndex] = useState(0)
  const [reduced, setReduced] = useState(false)
  const [visible, setVisible] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const engaged = hovered || focused
  const root = useRef(null)
  const ring = useRef(null)
  const angle = useRef(0)
  const displayedAngle = useRef(0)
  const animation = useRef(0)
  const reducedMotion = useRef(false)
  const current = useRef(0)
  const drag = useRef(null)
  const suppress = useRef(false)
  const buttons = useRef([])
  const count = apps.length
  const step = 360 / Math.max(1, count)

  const paint = useCallback(value => {
    displayedAngle.current = value
    ring.current?.style.setProperty('--rotation', (-value * step) + 'deg')
    buttons.current.forEach((button, i) => {
      if (!button) return
      const relative = ((i - value) * step % 360 + 540) % 360 - 180
      const opacity = Math.min(1, Math.max(0, (86 - Math.abs(relative)) / 13))
      button.dataset.facing = String(opacity > 0)
      button.style.opacity = String(opacity)
      // Illuminate the card that is physically over the stage during a turn.
      button.style.setProperty('--illumination', Math.max(0, 1 - Math.abs(relative) / step).toFixed(3))
    })
  }, [step])

  const select = useCallback((next, focus = false) => {
    if (!count) return
    cancelAnimationFrame(animation.current)
    const start = displayedAngle.current
    current.current = ((next % count) + count) % count
    angle.current = next
    setIndex(current.current)
    if (reducedMotion.current) {
      paint(next)
      if (focus) buttons.current[current.current]?.focus({ preventScroll: true })
    }
    else {
      const started = performance.now()
      const duration = Math.min(1400, 850 + Math.abs(next - start) * 80)
      const tick = now => {
        const progress = Math.min(1, (now - started) / duration)
        const eased = progress < .5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2
        paint(start + (next - start) * eased)
        animation.current = progress < 1 ? requestAnimationFrame(tick) : 0
        if (progress === 1 && focus) buttons.current[current.current]?.focus({ preventScroll: true })
      }
      animation.current = requestAnimationFrame(tick)
    }
  }, [count, paint])

  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => {
      reducedMotion.current = query.matches
      setReduced(query.matches)
      if (query.matches) {
        cancelAnimationFrame(animation.current)
        paint(angle.current)
      }
    }
    change()
    query.addEventListener('change', change)
    let inView = false
    const visibility = () => setVisible(inView && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      visibility()
    }, { threshold: .25 })
    if (root.current) observer.observe(root.current)
    paint(displayedAngle.current)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      query.removeEventListener('change', change)
      observer.disconnect()
      document.removeEventListener('visibilitychange', visibility)
      cancelAnimationFrame(animation.current)
    }
  }, [paint])

  useEffect(() => {
    if (reduced || !visible || engaged) return
    const timer = setInterval(() => select(angle.current + 1), 6500)
    return () => clearInterval(timer)
  }, [reduced, visible, engaged, select])

  if (!count) return null
  const app = apps[index]
  const url = playUrl(app)

  function choose(position, focus = false) {
    position = ((position % count) + count) % count
    const distance = ((position - current.current + count + count / 2) % count) - count / 2
    select(angle.current + distance, focus)
  }

  function keydown(event, position) {
    let next
    if (event.key === 'ArrowRight') next = position + 1
    if (event.key === 'ArrowLeft') next = position - 1
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = count - 1
    if (next === undefined) return
    event.preventDefault()
    choose(next, true)
  }

  function begin(event) {
    if (event.button !== 0 || event.target.closest('[data-gallery-control]')) return
    cancelAnimationFrame(animation.current)
    drag.current = { x: event.clientX, y: event.clientY, start: displayedAngle.current, moved: false }
    suppress.current = false
  }

  function move(event) {
    const state = drag.current
    if (!state) return
    const dx = event.clientX - state.x
    if (!state.moved && Math.abs(dx) < 8) return
    if (!state.moved && Math.abs(dx) < Math.abs(event.clientY - state.y)) {
      drag.current = null
      return
    }
    state.moved = true
    suppress.current = true
    event.currentTarget.setPointerCapture(event.pointerId)
    paint(state.start - dx * .16 / step)
  }

  function finish(event) {
    const state = drag.current
    drag.current = null
    if (!state?.moved) return
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    const delta = Math.round((event.clientX - state.x) * .16 / step)
    select(Math.round(state.start - delta))
  }

  return (
    <div ref={root} className={styles.gallery} style={{ '--accent': app.accent }}
      data-moving={visible && !reduced && !engaged}
      onPointerEnter={() => setHovered(true)} onPointerLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false) }}>
      <div className={styles.stage} onPointerDown={begin} onPointerMove={move} onPointerUp={finish}
        onPointerCancel={() => { drag.current = null; select(angle.current) }}>
        <div className={styles.nebula} aria-hidden="true" />
        <div className={styles.orbit} aria-hidden="true"><i /><i /><i /></div>
        <div className={styles.uplight} aria-hidden="true" />
        <div className={styles.pedestal} aria-hidden="true">
          <span className={styles.deck}><span className={styles.emitter} /></span>
        </div>
        <div className={styles.cylinder}>
          <div ref={ring} className={styles.ring}>
            {apps.map((item, i) => {
              const selected = i === index
              // Keep the outgoing screenshot mounted while its card rotates away.
              const src = item.screenshots?.[0] || item.banner
              return (
                <button key={item.slug} type="button" ref={element => { buttons.current[i] = element }}
                  className={styles.phone} style={{ '--angle': (i * step) + 'deg' }}
                  data-facing={i === 0 || i === 1 || i === count - 1}
                  aria-label={'Show ' + item.short} aria-pressed={selected} tabIndex={selected ? 0 : -1}
                  onKeyDown={event => keydown(event, i)}
                  onClick={() => {
                    if (suppress.current) { suppress.current = false; return }
                    choose(i)
                  }}>
                  <span className={styles.cardBack} aria-hidden="true" />
                  <span className={styles.edgeLeft} aria-hidden="true" />
                  <span className={styles.edgeRight} aria-hidden="true" />
                  <span className={styles.edgeTop} aria-hidden="true" />
                  <span className={styles.edgeBottom} aria-hidden="true" />
                  <span className={styles.glass}>
                    <ScreenImage key={src} src={src} app={item} selected={selected} />
                    <span className={styles.phoneLabel}><img src={item.icon} alt="" />{item.short}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>
        <div className={styles.stageControls} data-gallery-control>
          <button type="button" onClick={() => select(angle.current - 1)} aria-label="Previous app">←</button>
          <span>Drag to explore</span>
          <button type="button" onClick={() => select(angle.current + 1)} aria-label="Next app">→</button>
        </div>
      </div>
      <div className={styles.information} key={app.slug} aria-live="polite">
        <div className={styles.title}><img src={app.icon} alt="" /><div><p>{app.category}</p><h3>{app.short}</h3></div></div>
        <p className={styles.tagline}>{app.tagline}</p>
        <div className={styles.actions}>
          {url && <a href={url} target="_blank" rel="noopener noreferrer" className="btn-primary"><PlayGlyph className="h-4 w-4" /> Google Play</a>}
          <Link href={'/products#' + app.slug}>App details ↗</Link>
        </div>
      </div>
    </div>
  )
}
