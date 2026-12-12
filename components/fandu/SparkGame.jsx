'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import styles from './fandu.module.css'

const DURATION = 15000
const BEST_KEY = 'fandu-spark-best'
const rand = (a, b) => a + Math.random() * (b - a)
const dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 0.75)

/**
 * Spark Catch: 15 seconds, a bounded play area. Mouse and touch tap the sparks;
 * keyboard users move a catcher with the arrow keys (or WASD) and press Space
 * to grab the nearest spark. Calm mode slows everything down and removes motion.
 */
export default function SparkGame({ calm, onCalm, onMood, onExit }) {
  const [phase, setPhase] = useState('ready') // ready | playing | done
  const [score, setScore] = useState(0)
  const [time, setTime] = useState(DURATION / 1000)
  const [sparks, setSparks] = useState([])
  const [pops, setPops] = useState([])
  const [catcher, setCatcher] = useState({ x: 50, y: 50, shown: false })
  const [best, setBest] = useState(0)
  const [announce, setAnnounce] = useState('')
  const area = useRef(null)
  const g = useRef({ sparks: [], pops: [], score: 0, clock: 0, uid: 0, catcher: { x: 50, y: 50 }, kbd: false })

  useEffect(() => {
    try {
      setBest(Number(sessionStorage.getItem(BEST_KEY)) || 0)
    } catch {}
  }, [])

  const sync = () => {
    setSparks([...g.current.sparks])
    setPops([...g.current.pops])
  }

  const catchSpark = useCallback(
    (id) => {
      const s = g.current
      const i = s.sparks.findIndex((x) => x.id === id)
      if (i < 0) return
      const [sp] = s.sparks.splice(i, 1)
      s.score += sp.gold ? 3 : 1
      setScore(s.score)
      if (!calm) s.pops.push({ id: ++s.uid, x: sp.x, y: sp.y, until: s.clock + 520, gold: sp.gold })
      onMood(sp.gold ? 'highfive' : 'happy')
      sync()
    },
    [calm, onMood],
  )

  const start = () => {
    g.current = { sparks: [], pops: [], score: 0, clock: 0, uid: 0, catcher: { x: 50, y: 50 }, kbd: g.current.kbd }
    setScore(0)
    setTime(DURATION / 1000)
    setSparks([])
    setPops([])
    setCatcher({ x: 50, y: 50, shown: g.current.kbd })
    setAnnounce('Spark Catch started. You have 15 seconds.')
    setPhase('playing')
    onMood('curious')
    requestAnimationFrame(() => area.current?.focus({ preventScroll: true }))
  }

  // The game loop. One animation frame loop, cleaned up when the game stops.
  useEffect(() => {
    if (phase !== 'playing') return
    const s = g.current
    let raf = 0
    let last = performance.now()
    let left = DURATION
    let spawnIn = 250
    let shownSec = DURATION / 1000

    const tick = (now) => {
      const dt = Math.min(100, now - last) // a hidden tab must not eat the clock
      last = now
      left -= dt
      s.clock += dt
      spawnIn -= dt
      let changed = false

      if (spawnIn <= 0 && s.sparks.length < (calm ? 3 : 5)) {
        const gold = Math.random() < 0.12
        s.sparks.push({ id: ++s.uid, x: rand(10, 90), y: rand(14, 86), born: s.clock, life: calm ? 3200 : gold ? 1300 : rand(1500, 2100), gold, drift: Math.round(rand(0, 3)) })
        spawnIn = calm ? 1100 : rand(480, 820)
        changed = true
      }
      const before = s.sparks.length
      s.sparks = s.sparks.filter((sp) => s.clock - sp.born < sp.life)
      if (s.sparks.length !== before) changed = true
      const popsBefore = s.pops.length
      s.pops = s.pops.filter((p) => p.until > s.clock)
      if (s.pops.length !== popsBefore) changed = true

      // the keyboard catcher grabs whatever it touches
      if (s.kbd) {
        for (const sp of [...s.sparks]) if (dist(sp, s.catcher) < 9) catchSpark(sp.id)
      }
      if (changed) sync()

      const sec = Math.max(0, Math.ceil(left / 1000))
      if (sec !== shownSec) {
        shownSec = sec
        setTime(sec)
      }
      if (left <= 0) {
        const final = s.score
        s.sparks = []
        s.pops = []
        sync()
        let top = 0
        try {
          top = Math.max(Number(sessionStorage.getItem(BEST_KEY)) || 0, final)
          sessionStorage.setItem(BEST_KEY, String(top))
        } catch {
          top = final
        }
        setBest(top)
        setTime(0)
        setPhase('done')
        setAnnounce(`Time is up. You caught ${final} ${final === 1 ? 'spark' : 'sparks'}${final > 0 && final === top ? ', your best so far' : ''}.`)
        onMood(final >= 10 ? 'dance' : 'happy')
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [phase, calm, catchSpark, onMood])

  useEffect(() => () => onMood('idle'), [onMood])

  const onKeyDown = (e) => {
    if (phase !== 'playing') return
    const k = e.key.toLowerCase()
    const step = 7
    const c = g.current.catcher
    let moved = true
    if (k === 'arrowleft' || k === 'a') c.x = Math.max(4, c.x - step)
    else if (k === 'arrowright' || k === 'd') c.x = Math.min(96, c.x + step)
    else if (k === 'arrowup' || k === 'w') c.y = Math.max(6, c.y - step)
    else if (k === 'arrowdown' || k === 's') c.y = Math.min(94, c.y + step)
    else if (k === ' ' || k === 'enter') {
      moved = false
      const near = [...g.current.sparks].sort((a, b) => dist(a, c) - dist(b, c))[0]
      if (near && dist(near, c) < 26) catchSpark(near.id)
      e.preventDefault()
    } else return
    e.preventDefault()
    g.current.kbd = true
    if (moved) setCatcher({ x: c.x, y: c.y, shown: true })
  }

  return (
    <div className={styles.game}>
      <p className={styles.sr} role="status" aria-live="polite">
        {announce}
      </p>

      {phase === 'ready' && (
        <div className={styles.gameIntro}>
          <h3>Spark Catch</h3>
          <p>
            Catch the glowing sparks before they fade. You have 15 seconds. Click or tap a spark, or use the arrow keys to move the catcher and press Space to grab the nearest one.
          </p>
          <label className={styles.calm}>
            <input type="checkbox" checked={calm} onChange={(e) => onCalm(e.target.checked)} />
            Calm mode: slower sparks, no motion
          </label>
          <div className={styles.row}>
            <button type="button" className={styles.primary} onClick={start}>
              Start
            </button>
            <button type="button" className={styles.ghost} onClick={onExit}>
              Exit game
            </button>
          </div>
        </div>
      )}

      {phase !== 'ready' && (
        <>
          <div className={styles.hud} aria-hidden="true">
            <span>
              Score <b>{score}</b>
            </span>
            <span>
              Time <b>{time}s</b>
            </span>
          </div>
          <div
            ref={area}
            className={`${styles.area} ${calm ? styles.calm2 : ''}`}
            tabIndex={phase === 'playing' ? 0 : -1}
            role="group"
            aria-label="Spark Catch play area. Arrow keys move the catcher, Space grabs the nearest spark."
            onKeyDown={onKeyDown}
          >
            {sparks.map((sp) => (
              <button
                key={sp.id}
                type="button"
                tabIndex={-1}
                aria-label={sp.gold ? 'Catch golden spark' : 'Catch spark'}
                className={`${styles.spark} ${sp.gold ? styles.gold : ''} ${styles[`d${sp.drift}`] || ''}`}
                style={{ left: `${sp.x}%`, top: `${sp.y}%`, '--life': `${sp.life}ms` }}
                onPointerDown={(e) => {
                  e.preventDefault()
                  catchSpark(sp.id)
                }}
              >
                <i />
              </button>
            ))}
            {pops.map((p) => (
              <span key={p.id} className={`${styles.pop} ${p.gold ? styles.popGold : ''}`} style={{ left: `${p.x}%`, top: `${p.y}%` }} aria-hidden="true" />
            ))}
            {catcher.shown && <span className={styles.catcher} style={{ left: `${catcher.x}%`, top: `${catcher.y}%` }} aria-hidden="true" />}
            {phase === 'done' && (
              <div className={styles.result}>
                <p className={styles.resultScore}>{score}</p>
                <p className={styles.resultText}>{score === 1 ? 'spark caught' : 'sparks caught'}</p>
                <p className={styles.resultBest}>Best this visit: {best}</p>
              </div>
            )}
          </div>
          <div className={styles.row}>
            {phase === 'done' ? (
              <button type="button" className={styles.primary} onClick={start}>
                Play again
              </button>
            ) : null}
            <button type="button" className={styles.ghost} onClick={onExit}>
              Exit game
            </button>
          </div>
        </>
      )}
    </div>
  )
}
