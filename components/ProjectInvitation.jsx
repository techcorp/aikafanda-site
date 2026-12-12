'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import styles from './ProjectInvitation.module.css'

const options = [
  { slug: 'websites', label: 'A website', title: 'Your next website.', color: '#AD8AE8' },
  { slug: 'mobile-apps', label: 'An app', title: 'Your next app.', color: '#75B9D4' },
  { slug: 'automation', label: 'An automation', title: 'Your next workflow.', color: '#D6AD76' },
  { slug: 'chatbots', label: 'A chatbot', title: 'Your next assistant.', color: '#C48BC5' },
]

export default function ProjectInvitation() {
  const [selected, setSelected] = useState(0)
  const ref = useRef(null)
  const choice = options[selected]

  useEffect(() => {
    const element = ref.current
    let visible = false
    const update = () => { element.dataset.playing = String(visible && !document.hidden) }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    observer.observe(element)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  function move(event) {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const bounds = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--mx', ((event.clientX - bounds.left) / bounds.width - .5).toFixed(3))
    event.currentTarget.style.setProperty('--my', ((event.clientY - bounds.top) / bounds.height - .5).toFixed(3))
  }

  return (
    <section ref={ref} id="start-project" className={styles.section} aria-labelledby="start-title"
      style={{ '--accent': choice.color }}>
      <div className="shell">
        <div className={styles.invitation}>
          <div className={styles.copy}>
            <h2 id="start-title">You have the idea.<br /><em>Let’s bring it to life.</em></h2>
            <p>Tell us what you have in mind. We’ll help you shape the right features, approach and next step.</p>
            <fieldset className={styles.options}>
              <legend>What would you like to build?</legend>
              <div>{options.map((option, index) => (
                <button type="button" key={option.slug} aria-pressed={selected === index}
                  onClick={() => setSelected(index)}>{option.label}</button>
              ))}</div>
            </fieldset>
            <div className={styles.actions}>
              <Link href={'/contact?service=' + choice.slug} className="btn-primary">Let’s talk about your idea <span aria-hidden="true">↗</span></Link>
              <a href="mailto:support@aikafanda.com">Prefer email? Write to us ↗</a>
            </div>
            <p className={styles.location}>Based in Pakistan. Working with teams everywhere.</p>
          </div>
          <div className={styles.visual} aria-hidden="true" onPointerMove={move}
            onPointerLeave={event => {
              event.currentTarget.style.setProperty('--mx', 0)
              event.currentTarget.style.setProperty('--my', 0)
            }}>
            <div className={styles.halo} />
            <div className={styles.orbit}><i /><i /></div>
            <div className={styles.papers}>
              <div className={styles.backPaper} />
              <div className={styles.paper}>
                <div className={styles.paperTop}><img src="/logo-mark.webp" alt="" /><span>AI ka Fanda</span></div>
                <div key={choice.slug} className={styles.project}>
                  <span>{choice.title}</span>
                  <strong>Built<br />around you.</strong>
                  <div className={styles.sketch} data-type={choice.slug}><i /><i /><i /><b /></div>
                </div>
                <div className={styles.paperFooter}><span>From the first conversation.</span><span>↗</span></div>
              </div>
            </div>
            <div className={styles.foundation}><i /></div>
          </div>
        </div>
      </div>
    </section>
  )
}
