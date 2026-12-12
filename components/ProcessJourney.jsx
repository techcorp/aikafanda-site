'use client'

import { useEffect, useRef, useState } from 'react'
import { SectionHead } from './UI'
import styles from './ProcessJourney.module.css'

const outputs = [
  'A shared understanding of your idea, audience and priorities.',
  'An agreed scope, delivery plan and quote before development.',
  'Working versions to review, test and give feedback on.',
  'Deployment, publishing and a handover for your team.',
]

function Artifact({ index }) {
  if (index === 0) return <div className={styles.brief}><i /><i /><div><span>Project brief</span><strong>Your next idea.</strong><b /><b /><b /></div></div>
  if (index === 1) return <div className={styles.scope}><div><i /><i /><i /></div><span><b /><b /><b /></span><em /></div>
  if (index === 2) return <div className={styles.build}><div><i /><i /><i /></div><span>{'<build>'}</span><b /><b /><b /><span>{'</build>'}</span><em>✓ Ready for review</em></div>
  return <div className={styles.launch}><div className={styles.launchRing}><span>↗</span></div><div className={styles.launchLabel}>Your project, live.<i /></div></div>
}


export default function ProcessJourney({ steps }) {
  const ref = useRef(null)
  const sticky = useRef(null)
  const [active, setActive] = useState(0)
  const [staticLayout, setStaticLayout] = useState(false)

  useEffect(() => {
    const element = ref.current
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let visible = false

    function render() {
      frame = 0
      const compact = motion.matches || innerWidth <= 1000 || innerHeight < 740
      setStaticLayout(compact)
      let phase = 0
      if (compact) {
        const entries = [...element.querySelectorAll('li')]
        let closest = Infinity
        entries.forEach((entry, index) => {
          const rect = entry.getBoundingClientRect()
          const distance = Math.abs(rect.top + rect.height / 2 - innerHeight * .5)
          if (distance < closest) { closest = distance; phase = index }
        })
      } else {
        const top = parseFloat(getComputedStyle(sticky.current).top) || 0
        const runway = Math.max(1, element.offsetHeight - sticky.current.offsetHeight)
        const progress = Math.max(0, Math.min(1, (top - element.getBoundingClientRect().top) / runway))
        phase = progress * (steps.length - 1)
      }
      element.style.setProperty('--journey', phase / Math.max(1, steps.length - 1))
      element.querySelectorAll('li').forEach((entry, index) => {
        entry.style.setProperty('--assembly', motion.matches ? 1 : Math.max(0, Math.min(1, (phase - index + .65) / .65)))
      })
      setActive(Math.round(phase))
    }
    function update() {
      if (!frame && !document.hidden) frame = requestAnimationFrame(render)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      element.dataset.playing = String(visible && !document.hidden)
      update()
    })
    function visibility() {
      element.dataset.playing = String(visible && !document.hidden)
      update()
    }
    const resize = new ResizeObserver(update)
    resize.observe(element)
    observer.observe(element)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    document.addEventListener('visibilitychange', visibility)
    motion.addEventListener('change', update)
    update()
    return () => {
      observer.disconnect()
      resize.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      document.removeEventListener('visibilitychange', visibility)
      motion.removeEventListener('change', update)
    }
  }, [steps.length])

  function select(index) {
    if (staticLayout) {
      ref.current.querySelectorAll('li')[index].scrollIntoView({ block: 'center', behavior: 'auto' })
    } else {
      const top = parseFloat(getComputedStyle(sticky.current).top) || 0
      const runway = ref.current.offsetHeight - sticky.current.offsetHeight
      window.scrollTo({
        top: scrollY + ref.current.getBoundingClientRect().top - top + runway * index / Math.max(1, steps.length - 1),
        behavior: 'smooth',
      })
    }
  }

  function tilt(event) {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const bounds = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--mx', ((event.clientX - bounds.left) / bounds.width - .5).toFixed(3))
    event.currentTarget.style.setProperty('--my', ((event.clientY - bounds.top) / bounds.height - .5).toFixed(3))
  }

  return (
    <section ref={ref} id="how-we-work" aria-labelledby="process-title"
      className={styles.section} data-static={staticLayout}>
      <div ref={sticky} className={styles.sticky}>
        <div className="shell">
          <SectionHead title={<span id="process-title">A clear path from idea to launch.</span>}
            body="You know what is being built, what comes next and where your feedback fits." />
          <div className={styles.journey}>
            <div className={styles.route} aria-hidden="true"><span /></div>
            <ol className={styles.steps}>
              {steps.map((step, index) => (
                <li key={step.title} data-active={active === index} data-complete={index < active}>
                  <button type="button" className={styles.visual}
                    aria-label={step.title} aria-pressed={active === index} aria-controls="process-deliverable"
                    onPointerMove={tilt}
                    onPointerLeave={event => {
                      event.currentTarget.style.setProperty('--mx', 0)
                      event.currentTarget.style.setProperty('--my', 0)
                    }}
                    onClick={() => select(index)}>
                    <span className={styles.aura} aria-hidden="true" />
                    <span className={styles.platform} aria-hidden="true"><i /></span>
                    <span className={styles.artifact} aria-hidden="true"><Artifact index={index} /></span>
                    <span className={styles.node} aria-hidden="true"><span>{String(index + 1).padStart(2, '0')}</span></span>
                  </button>
                  <div className={styles.stepCopy}><h3>{step.title}</h3><p>{step.body}</p></div>
                </li>
              ))}
            </ol>
            <div id="process-deliverable" className={styles.deliverable} aria-live="polite" aria-atomic="true">
              <span>You receive</span><p key={active}>{outputs[active]}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
