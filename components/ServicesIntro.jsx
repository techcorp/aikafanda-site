'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { services } from '@/data/services'
import ServiceWorkshop from './ServiceWorkshop'
import styles from './ServicesIntro.module.css'

const colors = ['#75C7ED','#E8BB7B','#D09AD5','#B398F1']

export default function ServicesIntro() {
  const [active, setActive] = useState(0)
  const ref = useRef(null)
  useEffect(() => {
    const element = ref.current
    let visible = false
    function update() { element.dataset.playing = String(visible && !document.hidden) }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update() })
    observer.observe(element)
    document.addEventListener('visibilitychange', update)
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', update) }
  }, [])
  const service = services[active]
  return <section ref={ref} className={styles.hero} aria-labelledby="services-title" style={{ '--service-accent': colors[active] }}>
    <div className={styles.atmosphere} aria-hidden="true" />
    <div className={'shell ' + styles.layout}>
      <div className={styles.copy}>
        <p className={styles.eyebrow}>Built around the way your business works.</p>
        <h1 id="services-title">Your next idea.<br /><em>Taking shape.</em></h1>
        <p className={styles.description}>Choose what you want to build. See how design, development and the details come together around your business.</p>
        <div className={styles.serviceChoices} role="group" aria-label="Choose what to build">{services.map((item,index) => <button type="button" key={item.slug} aria-pressed={active === index} onClick={() => setActive(index)}><span>0{index + 1}</span>{item.title}<b aria-hidden="true">↗</b></button>)}</div>
        <div className={styles.actions}><Link href={'/contact?service=' + service.slug} className="btn-primary">Let’s plan your project <span aria-hidden="true">↗</span></Link><a href="#service-details">Explore what we do <span aria-hidden="true">↓</span></a></div>
        <p className={styles.closing}>One team, from your first idea to the launch.</p>
      </div>
      <div className={styles.experience}>
        <div className={styles.sceneHeading}><span>From the first sketch to the finished experience.</span><span aria-hidden="true">↗</span></div>
        <ServiceWorkshop active={active} />
      </div>
    </div>
  </section>
}
