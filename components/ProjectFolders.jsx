'use client'

import { useEffect, useId, useRef, useState } from 'react'
import Link from 'next/link'
import { projects } from '@/data/projects'
import styles from './ProjectFolders.module.css'

const summaries = {
  'social-content-automation': { name: 'Social publishing', client: 'LinkedIn + Facebook', title: 'Content that keeps moving.', body: 'One workflow to create and publish across your social channels.', service: 'automation' },
  'cafeops-pos': { name: 'CafeOps POS', client: 'Hope Food Hub', title: 'A smoother day at the counter.', body: 'Orders, billing and kitchen coordination, connected in one system.', service: 'websites' },
  policybot: { name: 'PolicyBot', client: '9D Technologies', title: 'Company questions. Clear answers.', body: 'Policy answers inside Google Chat, grounded in your documents.', service: 'chatbots' },
}

export default function ProjectFolders() {
  const [active, setActive] = useState(0)
  const ref = useRef(null)
  const buttons = useRef([])
  const uid = useId()

  useEffect(() => {
    const element = ref.current
    let visible = false
    function update() { element.dataset.playing = String(visible && !document.hidden) }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update() })
    observer.observe(element)
    document.addEventListener('visibilitychange', update)
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', update) }
  }, [])

  function navigate(event, index) {
    let next
    if (event.key === 'ArrowRight') next = (index + 1) % projects.length
    if (event.key === 'ArrowLeft') next = (index + projects.length - 1) % projects.length
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = projects.length - 1
    if (next === undefined) return
    event.preventDefault()
    setActive(next)
    buttons.current[next].focus()
  }

  return <div ref={ref} className={styles.work}>
    <div className={styles.folders} role="tablist" aria-label="Explore our business projects">
      {projects.map((project, index) => {
        const copy = summaries[project.slug] || { name: project.short || project.name, client: project.client }
        return <button key={project.slug} ref={el => { buttons.current[index] = el }} type="button" role="tab"
          id={uid + '-tab-' + index} aria-controls={uid + '-panel-' + index} aria-selected={active === index} aria-label={copy.name + ' — ' + copy.client}
          tabIndex={active === index ? 0 : -1} className={styles.folder}
          onClick={() => setActive(index)} onKeyDown={event => navigate(event,index)}
          style={{ '--lean': `${[-5, 1, 5][index % 3]}deg`, '--delay': `${index * -1.8}s` }}>
          <span className={styles.floor} aria-hidden="true" />
          <span className={styles.assembly}>
            <span className={styles.back} aria-hidden="true"><i /><b /></span>
            <span className={styles.sheet} aria-hidden="true" />
            <span className={styles.preview}>
              <span className={styles.previewBar} aria-hidden="true"><i /><i /><i /><span>{copy.name}</span><b>↗</b></span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={project.cover} alt={project.coverAlt || project.name + ' project preview'} loading="lazy" draggable="false" width="1672" height="940" />
            </span>
            <span className={styles.front}>
              <span className={styles.frontLight} aria-hidden="true" />
              <span className={styles.frontTop}><span>0{index + 1}</span><span aria-hidden="true">↗</span></span>
              <strong>{copy.name}</strong><span className={styles.client}>{copy.client}</span>
              <span className={styles.seam} aria-hidden="true"><i /></span>
            </span>
          </span>
          <span className={styles.selection} aria-hidden="true"><i />{active === index ? 'Project open' : 'Open project'}</span>
        </button>
      })}
    </div>
    <div className={styles.details}>
      {projects.map((project,index) => {
        const copy = summaries[project.slug] || { title: project.short || project.name, body: project.tagline, service: project.service || 'websites' }
        return <div key={project.slug} role="tabpanel" id={uid + '-panel-' + index} aria-labelledby={uid + '-tab-' + index}
          hidden={active !== index} tabIndex={0} className={styles.panel}>
          <div><h3>{copy.title}</h3><p>{copy.body}</p></div>
          <div className={styles.actions}>
            <Link href={'/products#' + project.slug} className="btn-primary">Explore project <span aria-hidden="true">↗</span></Link>
            <Link href={'/contact?service=' + copy.service}>Build something similar <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      })}
    </div>
  </div>
}
