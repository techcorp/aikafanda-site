'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { projects } from '@/data/projects'
import styles from './SelectedWork.module.css'

const titles = { 'social-content-automation': 'Content that keeps moving.', 'cafeops-pos': 'A smoother service, from order to bill.' }
const names = { 'social-content-automation': 'Social publishing', 'cafeops-pos': 'CafeOps POS' }

export default function SelectedWork() {
  const [active, setActive] = useState(0)
  const surface = useRef(null)
  const buttons = useRef([])
  const project = projects[active]

  function move(event) {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const bounds = event.currentTarget.getBoundingClientRect()
    surface.current.style.setProperty('--x', ((event.clientX - bounds.left) / bounds.width - .5).toFixed(3))
    surface.current.style.setProperty('--y', ((event.clientY - bounds.top) / bounds.height - .5).toFixed(3))
  }

  function reset() {
    surface.current.style.setProperty('--x', 0)
    surface.current.style.setProperty('--y', 0)
  }

  function navigate(event, index) {
    let next
    if (event.key === 'ArrowRight') next = (index + 1) % projects.length
    if (event.key === 'ArrowLeft') next = (index - 1 + projects.length) % projects.length
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = projects.length - 1
    if (next === undefined) return
    event.preventDefault()
    setActive(next)
    buttons.current[next].focus()
  }

  return (
    <div className={styles.work} style={{ '--accent': project.accent }}>
      <div className={styles.choices} role="tablist" aria-label="Selected business projects">
        {projects.map((item, index) => (
          <button key={item.slug} role="tab" id={'work-tab-' + item.slug}
            ref={element => { buttons.current[index] = element }}
            aria-selected={active === index} aria-controls={'work-panel-' + item.slug}
            tabIndex={active === index ? 0 : -1}
            onKeyDown={event => navigate(event, index)} onClick={() => setActive(index)}>
            <span>{names[item.slug] || item.short || item.name}</span><small>{item.client}</small>
            <span className={styles.arrow} aria-hidden="true">↗</span>
          </button>
        ))}
      </div>
      <div ref={surface} className={styles.surface} onPointerMove={move} onPointerLeave={reset}>
        {projects.map((item, index) => (
          <div key={item.slug} role="tabpanel" id={'work-panel-' + item.slug}
            aria-labelledby={'work-tab-' + item.slug} hidden={active !== index}
            className={styles.panel} tabIndex={0}>
            {active === index && <>
              <div className={styles.art}>
                <img src={item.cover} alt={item.coverAlt || item.name + ' project illustration'} loading="lazy" draggable="false" />
                <div className={styles.scan} aria-hidden="true" />
              </div>
              <div className={styles.copy}>
                <p className={styles.client}>{item.client}</p>
                <h3>{titles[item.slug] || item.name}</h3>
                <p className={styles.description}>{item.description}</p>
                <div className={styles.actions}>
                  <Link href={'/products#' + item.slug} className="btn-primary">Explore the project ↗</Link>
                  <Link href={'/contact?service=' + (item.service || (item.slug === 'social-content-automation' ? 'automation' : 'websites'))}>{item.ctaLabel || 'Build something similar'}</Link>
                </div>
              </div>
              <ol className={styles.features} aria-label="Project capabilities">
                {item.features.map(feature => <li key={feature}><span aria-hidden="true" />{feature}</li>)}
              </ol>
            </>}
          </div>
        ))}
      </div>
    </div>
  )
}
