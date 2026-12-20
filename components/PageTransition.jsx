'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { registerTransition } from './pageTransitionBus'
import styles from './PageTransition.module.css'

// Desktop page transition. Two liquid layers (the site's indigo, then the void) sweep the page,
// the destination's own hero headline sets in, and the layers lift away once the new route has
// loaded and settled. The sweep direction follows the page:
//   Home / About  bloom from the click      Services  rises from the bottom
//   Products      left → right              Blog      right → left (like turning a page)
//   Contact       drops from the top

const COVER = 620
const REVEAL = 640
const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)'
const EASE_IO = 'cubic-bezier(0.6, 0.02, 0.2, 1)'
const BLOB = '42% 58% 48% 52% / 55% 44% 56% 45%'
const COLORS = ['198,191,255', '150,132,255', '255,176,32']

const THEMES = {
  home: { n: '01', label: 'Home', dir: 'circle', lines: [[['We build with AI.', 0]], [['You ship in days.', 1]]] },
  services: { n: '02', label: 'Services', dir: 'up', lines: [[['Your next idea.', 0]], [['Taking shape.', 1]]] },
  products: { n: '03', label: 'Products', dir: 'right', lines: [[['Small ideas.', 0]], [['Everyday impact.', 1]]] },
  blog: { n: '04', label: 'Blog', dir: 'left', lines: [[['The ', 0], ['reading', 1]], [['room', 0]]] },
  about: { n: '05', label: 'About', dir: 'circle', lines: [[['We turn rough ideas', 0]], [['into ', 0], ['working products.', 1]]] },
  contact: { n: '06', label: 'Contact', dir: 'down', lines: [[['Let’s build', 0]], [['something.', 1]]] },
}
const ROT = { up: 0, right: 90, down: 180, left: 270 }

function themeFor(href) {
  const seg = href.split(/[?#]/)[0].split('/')[1] || 'home'
  return THEMES[seg] || THEMES.home
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const done = (anims) => Promise.all(anims.map((a) => a.finished.catch(() => {})))

export default function PageTransition() {
  const router = useRouter()
  const pathname = usePathname()
  const [view, setView] = useState(THEMES.home)
  const [digits, setDigits] = useState([])
  const root = useRef(null)
  const pa = useRef(null)
  const pb = useRef(null)
  const content = useRef(null)
  const bar = useRef(null)
  const busy = useRef(false)
  const arrive = useRef(null)
  const pathRef = useRef(pathname)

  useEffect(() => {
    pathRef.current = pathname
    if (arrive.current) arrive.current()
  }, [pathname])

  useEffect(() => {
    // client-only random digits (kept out of SSR so markup never mismatches)
    setDigits(
      Array.from({ length: 20 }, () => ({
        ch: Math.random() < 0.5 ? '0' : '1',
        x: `${Math.round(Math.random() * 96)}%`,
        y: `${Math.round(38 + Math.random() * 56)}%`,
        s: `${12 + Math.round(Math.random() * 6)}px`,
        t: `${(2.4 + Math.random() * 1.6).toFixed(2)}s`,
        d: `${(-Math.random() * 3).toFixed(2)}s`,
        c: `rgba(${COLORS[Math.random() < 0.15 ? 2 : Math.random() < 0.5 ? 0 : 1]},.9)`,
      }))
    )
  }, [])

  useEffect(() => {
    const el = root.current

    // a few 0/1 glyphs thrown off the click point
    const sparks = (x, y) => {
      for (let i = 0; i < 14; i++) {
        const s = document.createElement('span')
        s.className = styles.spark
        s.textContent = Math.random() < 0.5 ? '0' : '1'
        s.style.fontSize = `${11 + Math.round(Math.random() * 6)}px`
        s.style.color = `rgb(${COLORS[Math.random() < 0.2 ? 2 : Math.random() < 0.5 ? 0 : 1]})`
        el.appendChild(s)
        const a = Math.random() * Math.PI * 2
        const r = 60 + Math.random() * 190
        const anim = s.animate(
          [
            { transform: `translate(${x}px, ${y}px) scale(.6)`, opacity: 0 },
            { opacity: 0.9, offset: 0.2 },
            { transform: `translate(${x + Math.cos(a) * r}px, ${y + Math.sin(a) * r - 24}px) scale(1)`, opacity: 0 },
          ],
          { duration: 700 + Math.random() * 500, easing: EASE_OUT }
        )
        anim.onfinish = () => s.remove()
      }
    }

    const start = async (href, cx, cy) => {
      if (busy.current) return true // swallow clicks while a transition plays
      busy.current = true
      const T = themeFor(href)
      const vw = window.innerWidth
      const vh = window.innerHeight
      const a = pa.current
      const b = pb.current
      const D = Math.hypot(vw, vh) * 1.05
      let cover
      let reveal

      try {
        setView(T)
        el.dataset.on = '1'
        el.dataset.block = '1'
        el.dataset.in = '0'
        content.current.style.opacity = '1'
        content.current.style.transform = 'none'
        bar.current.style.opacity = '1'
        router.prefetch?.(href)

        if (T.dir === 'circle') {
          const maxR = Math.max(Math.hypot(cx, cy), Math.hypot(vw - cx, cy), Math.hypot(cx, vh - cy), Math.hypot(vw - cx, vh - cy)) * 1.04
          for (const p of [a, b]) {
            Object.assign(p.style, { left: `${cx - maxR}px`, top: `${cy - maxR}px`, width: `${maxR * 2}px`, height: `${maxR * 2}px`, margin: '0', borderRadius: BLOB, transformOrigin: '50% 50%' })
          }
          const k = (from, to) => [{ transform: `scale(${from}) rotate(-10deg)` }, { transform: `scale(${to}) rotate(-10deg)` }]
          cover = [
            a.animate(k(0.001, 1), { duration: COVER, easing: EASE_OUT, fill: 'forwards' }),
            b.animate(k(0.001, 1), { duration: COVER, delay: 90, easing: EASE_OUT, fill: 'forwards' }),
          ]
          reveal = () => {
            // collapse toward the middle of the screen, void first, indigo trailing
            for (const p of [a, b]) p.style.transformOrigin = `${vw / 2 - (cx - maxR)}px ${vh / 2 - (cy - maxR)}px`
            return [
              b.animate(k(1, 0.001), { duration: REVEAL, easing: EASE_IO, fill: 'forwards' }),
              a.animate(k(1, 0.001), { duration: REVEAL, delay: 90, easing: EASE_IO, fill: 'forwards' }),
            ]
          }
        } else {
          const rot = ROT[T.dir]
          const H = D * 1.6
          for (const p of [a, b]) {
            Object.assign(p.style, { left: '50%', top: '50%', width: `${D}px`, height: `${H}px`, margin: `${-H / 2}px 0 0 ${-D / 2}px`, borderRadius: '50% 50% 0 0 / 16% 16% 0 0', transformOrigin: '50% 50%' })
          }
          const k = (from, to) => [{ transform: `rotate(${rot}deg) translateY(${from * D}px)` }, { transform: `rotate(${rot}deg) translateY(${to * D}px)` }]
          cover = [
            a.animate(k(1.35, 0), { duration: COVER, easing: EASE_OUT, fill: 'forwards' }),
            b.animate(k(1.35, 0), { duration: COVER, delay: 90, easing: EASE_OUT, fill: 'forwards' }),
          ]
          reveal = () => [
            b.animate(k(0, -1.35), { duration: REVEAL, easing: EASE_IO, fill: 'forwards' }),
            a.animate(k(0, -1.35), { duration: REVEAL, delay: 90, easing: EASE_IO, fill: 'forwards' }),
          ]
        }

        sparks(cx, cy)
        bar.current.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(.9)' }], { duration: 2600, easing: EASE_OUT, fill: 'forwards', delay: COVER * 0.4 })

        // headline sets in over the second half of the cover
        await wait(COVER * 0.45)
        el.dataset.in = '1'
        el.querySelectorAll(`.${styles.in}`).forEach((n, i) => {
          n.animate([{ transform: 'translateY(115%)' }, { transform: 'translateY(0)' }], { duration: 620, delay: i * 80, easing: EASE_OUT, fill: 'forwards' })
        })
        await done(cover)
        const tCovered = performance.now()

        // load the page underneath, then let it finish mounting before the layers lift
        const from = pathRef.current
        const arrived = new Promise((res) => {
          arrive.current = res
          if (pathRef.current !== from) res()
        })
        router.push(href)
        await Promise.race([arrived, wait(3400)])
        arrive.current = null
        await new Promise((res) => (window.requestIdleCallback ? window.requestIdleCallback(res, { timeout: 450 }) : setTimeout(res, 160)))
        await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)))
        const held = performance.now() - tCovered
        if (held < 560) await wait(560 - held) // keep the headline readable

        // reveal
        content.current.animate(
          [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-14px)' }],
          { duration: 240, easing: 'ease-in', fill: 'forwards' }
        )
        bar.current.animate([{ transform: 'scaleX(.9)' }, { transform: 'scaleX(1)' }], { duration: 160, fill: 'forwards' })
        bar.current.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, delay: 160, fill: 'forwards' })
        await wait(110)
        const rv = reveal()
        window.setTimeout(() => (el.dataset.block = '0'), 260) // page is showing: never block clicks
        await done(rv)
      } finally {
        el.dataset.on = '0'
        el.dataset.block = '0'
        el.dataset.in = '0'
        el.getAnimations({ subtree: true }).forEach((an) => !('animationName' in an) && an.cancel())
        el.querySelectorAll(`.${styles.in}`).forEach((n) => (n.style.transform = ''))
        el.querySelectorAll(`.${styles.spark}`).forEach((n) => n.remove())
        busy.current = false
      }
      return true
    }

    return registerTransition((href, x, y) => {
      start(href, x, y)
      return true
    })
  }, [router])

  return (
    <div ref={root} className={styles.root} aria-hidden="true" data-on="0" data-in="0" data-block="0">
      <div ref={pa} className={`${styles.pnl} ${styles.a}`} style={{ transform: 'scale(0)' }} />
      <div ref={pb} className={`${styles.pnl} ${styles.b}`} style={{ transform: 'scale(0)' }} />
      <div className={styles.digits}>
        {digits.map((d, i) => (
          <span key={i} className={styles.digit} style={{ '--x': d.x, '--y': d.y, '--s': d.s, '--t': d.t, '--d': d.d, '--c': d.c }}>
            {d.ch}
          </span>
        ))}
      </div>
      <div ref={content} className={styles.content}>
        <div className={styles.block}>
          <p className={styles.kicker}>
            <b>{view.n}</b>
            <i />
            <span>{view.label}</span>
          </p>
          <h2 className={styles.head}>
            {view.lines.map((segs, li) => (
              <span key={`${view.n}-${li}`} className={styles.line}>
                <span className={styles.in}>
                  {segs.map(([t, it], si) => (it ? <em key={si}>{t}</em> : <span key={si}>{t}</span>))}
                </span>
              </span>
            ))}
          </h2>
        </div>
      </div>
      <div ref={bar} className={styles.bar} />
    </div>
  )
}
