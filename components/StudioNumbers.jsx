'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { stats } from '@/data/site'
import styles from './StudioNumbers.module.css'

export default function StudioNumbers() {
  const section = useRef(null)

  useEffect(() => {
    const element = section.current
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let disposed = false
    let fields = []

    function prepare() {
      fields = [...element.querySelectorAll('article')].map((card, index) => {
        const canvas = card.querySelector('canvas')
        const context = canvas.getContext('2d')
        if (!context) return null
        const width = canvas.clientWidth
        const height = canvas.clientHeight
        const ratio = Math.min(devicePixelRatio || 1, 2)
        canvas.width = Math.round(width * ratio)
        canvas.height = Math.round(height * ratio)
        context.setTransform(ratio, 0, 0, ratio, 0, 0)
        const mask = document.createElement('canvas')
        mask.width = Math.round(width)
        mask.height = Math.round(height)
        const brush = mask.getContext('2d', { willReadFrequently: true })
        if (!brush || !width || !height) return null
        const value = String(stats[index].value) + stats[index].suffix
        const fontSize = Math.min(height * .88, width / (value.length * .62))
        brush.font = 'bold ' + fontSize + 'px Arial'
        brush.textAlign = 'center'
        brush.textBaseline = 'middle'
        brush.fillText(value, width / 2, height * .52)
        const pixels = brush.getImageData(0, 0, mask.width, mask.height).data
        const particles = []
        for (let y = 0; y < mask.height; y += 3) {
          for (let x = 0; x < mask.width; x += 3) {
            if (pixels[(y * mask.width + x) * 4 + 3] < 100) continue
            const angle = Math.random() * Math.PI * 2
            const radius = width * (.4 + Math.random() * .5)
            particles.push({ x, y, startX: width / 2 + Math.cos(angle) * radius,
              startY: height / 2 + Math.sin(angle) * radius, delay: Math.random() * .22,
              warm: Math.random() < .12 })
          }
        }
        return { card, context, width, height, particles, progress: 0 }
      }).filter(Boolean)
      update()
    }

    function render() {
      frame = 0
      if (disposed || document.hidden) return
      let moving = false
      const viewport = window.innerHeight
      const bounds = element.getBoundingClientRect()
      const travel = Math.max(0, Math.min(1, (viewport * .85 - bounds.top) / (viewport * .7)))
      element.style.setProperty('--travel', travel)
      for (const [index, field] of fields.entries()) {
        const bounds = field.card.getBoundingClientRect()
        const stagger = window.innerWidth > 700 ? index * 24 : 0
        const target = reduced.matches ? 1 : Math.max(0, Math.min(1, (viewport * .92 - bounds.top - stagger) / (Math.min(viewport, 700) * .55)))
        field.progress = reduced.matches ? 1 : field.progress + (target - field.progress) * .13
        if (Math.abs(target - field.progress) > .001) moving = true
        else field.progress = target
        const { context, width, height } = field
        context.clearRect(0, 0, width, height)
        for (const particle of field.particles) {
          const progress = Math.max(0, Math.min(1, (field.progress - particle.delay) / (1 - particle.delay)))
          const ease = 1 - Math.pow(1 - progress, 3)
          context.fillStyle = particle.warm ? '#ffc879' : '#c3afff'
          context.globalAlpha = .12 + progress * .88
          context.fillRect(particle.startX + (particle.x - particle.startX) * ease,
            particle.startY + (particle.y - particle.startY) * ease, 1.8, 1.8)
        }
        field.card.style.setProperty('--formed', field.progress)
        field.card.dataset.ready = 'true'
      }
      if (moving) frame = requestAnimationFrame(render)
    }

    function update() {
      if (!frame && !disposed) frame = requestAnimationFrame(render)
    }
    const observer = new ResizeObserver(prepare)
    observer.observe(element)
    window.addEventListener('scroll', update, { passive: true })
    document.addEventListener('visibilitychange', update)
    reduced.addEventListener('change', update)
    document.fonts.ready.then(() => { if (!disposed) prepare() })
    prepare()
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', update)
      document.removeEventListener('visibilitychange', update)
      reduced.removeEventListener('change', update)
    }
  }, [])

  return (
    <section ref={section} className={styles.section} id="shipped-heading" aria-labelledby="studio-numbers-title">
      <div className="shell">
        <div className={styles.heading}>
          <h2 id="studio-numbers-title">Small studio.<br /><em>Real momentum.</em></h2>
          <Link href="/products" className={styles.link}>Explore our work <span aria-hidden="true">↗</span></Link>
        </div>
        <div className={styles.numbers}>
          <div className={styles.connection} aria-hidden="true"><span /></div>
          {stats.map(metric => (
            <article key={metric.label} className={styles.metric}>
              <div className={styles.number}>
                <canvas aria-hidden="true" />
                <span className={styles.fallback} aria-hidden="true">{metric.value}{metric.suffix}</span>
              </div>
              <span className={styles.node} aria-hidden="true" />
              <h3><span className="sr-only">{metric.value}{metric.suffix} </span>{metric.label}</h3>
              <p>{metric.note}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
