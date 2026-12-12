'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { services } from '@/data/services'
import { SectionHead } from './UI'
import { createBlueprint } from './serviceBlueprint'
import styles from './ServiceExplorer.module.css'

const summaries = [
  "A website that tells your story, makes your work easy to explore and gives customers a clear next step.",
  "Connect the tools you already use. Route enquiries, process documents and keep your team’s work moving.",
  "Help customers find answers, check information and reach a person when they need one.",
  "Turn a useful idea into an Android app, with design, development and publishing handled together."
]

const labels = ['Websites & web apps', 'Workflow automation', 'Chatbots & assistants', 'Mobile apps']

export default function ServiceExplorer() {
  const track = useRef(null)
  const [active, setActive] = useState(0)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const element = track.current
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let current = -1
    const scenes = [...element.querySelectorAll('[data-scene]')]

    let drawScenes = []
    function prepare() {
      drawScenes = scenes.map((scene, index) => createBlueprint(scene.querySelector('canvas'), index))
      update()
    }

    function render() {
      frame = 0
      const bounds = element.getBoundingClientRect()
      const distance = Math.max(1, element.offsetHeight - element.querySelector('[data-stage]').offsetHeight)
      const stickyTop = parseFloat(getComputedStyle(element.querySelector('[data-stage]')).top) || 0
      const progress = Math.max(0, Math.min(3.999, (stickyTop - bounds.top) / distance * 4))
      const index = media.matches ? 0 : Math.floor(progress)
      if (index !== current) {
        current = index
        setActive(index)
      }
      element.style.setProperty('--progress', media.matches ? 1 : progress / 4)
      scenes.forEach((scene, i) => {
        const local = progress - i
        const build = media.matches ? 1 : Math.max(0, Math.min(1, local / .58))
        const exit = media.matches || i === 3 ? 0 : Math.max(0, Math.min(1, (local - .85) / .15))
        scene.style.setProperty('--build', build)
        scene.style.setProperty('--exit', exit)
        if (media.matches || index === i) drawScenes[i]?.(build)
      })
    }
    function update() {
      if (!frame && !document.hidden) frame = requestAnimationFrame(render)
    }
    function change() {
      setReduced(media.matches)
      update()
    }
    change()
    const resize = new ResizeObserver(prepare)
    resize.observe(element.querySelector('[data-stage]'))
    prepare()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    document.addEventListener('visibilitychange', update)
    media.addEventListener('change', change)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      document.removeEventListener('visibilitychange', update)
      media.removeEventListener('change', change)
    }
  }, [])

  function visit(index) {
    const element = track.current
    if (reduced) {
      element.querySelectorAll('[data-scene]')[index].scrollIntoView({ behavior: 'auto', block: 'center' })
      return
    }
    const stage = element.querySelector('[data-stage]')
    const stickyTop = parseFloat(getComputedStyle(stage).top) || 0
    const distance = element.offsetHeight - stage.offsetHeight
    window.scrollTo({ top: scrollY + element.getBoundingClientRect().top + distance * (index + .65) / 4 - stickyTop,
      behavior: 'smooth' })
  }

  return (
    <section id="home-services" aria-labelledby="services-title" className={styles.section}>
      <div className="shell">
        <SectionHead title={<span id="services-title">What would you like to build?</span>}
          body="Websites, apps and connected systems built around the way your business works." />
      </div>
      <div ref={track} className={styles.track} data-reduced={reduced}>
        <div className={styles.stage} data-stage>
          <div className="shell">
            <nav className={styles.navigation} aria-label="Explore services">
              {labels.map((label, index) => <button key={label} onClick={() => visit(index)}
                aria-current={active === index ? 'step' : undefined}>{label}</button>)}
            </nav>
            <div className={styles.scenes}>
              {services.map((service, index) => (
                <article key={service.slug} data-scene data-active={active === index}
                  className={styles.scene} inert={!reduced && active !== index ? '' : undefined}>
                  <div className={styles.copy}>
                    <h3>{labels[index]}</h3>
                    <p>{summaries[index]}</p>
                    <ul>{service.deliverables.slice(0, 2).map(item => <li key={item}>{item}</li>)}</ul>
                    <div className={styles.actions}>
                      <Link href={'/contact?service=' + service.slug} className="btn-primary">Discuss your project ↗</Link>
                      <Link href={'/services#' + service.slug}>Service details</Link>
                    </div>
                  </div>
                  <div className={styles.preview} aria-label={labelFor(index)}>
                    <canvas className={styles.blueprint} aria-hidden="true" />
                    <span className={styles.caption}>Illustrative product preview</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function labelFor(index) {
  return labels[index] + ' assembly'
}
