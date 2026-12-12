'use client'
import { useEffect, useRef } from 'react'
import Link from 'next/link'
import ServiceScene from './ServiceScene'
import styles from './ServiceFeature.module.css'
const outcomes = ['Give visitors a reason to stay. And a clear reason to get in touch.', 'Let your tools handle the repetition. Give your team room to focus.', 'A helpful first conversation, even when your team is busy.', 'Put your idea in people’s hands, ready for everyday use.']
export default function ServiceFeature({ s, i }) {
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
  return <section ref={ref} id={s.slug} className={styles.service} data-flip={i % 2 === 1} aria-labelledby={s.slug + '-title'}>
    <div className={styles.copy}>
      <p className={styles.index}>0{i + 1} <span>/ {s.title}</span></p>
      <h2 id={s.slug + '-title'}>{outcomes[i]}</h2>
      <p className={styles.body}>{s.body}</p>
      <ul>{s.deliverables.map(item => <li key={item}><span aria-hidden="true">↗</span>{item}</li>)}</ul>
      <Link href={'/contact?service=' + s.slug} className={styles.link}>Let’s plan your {['website', 'workflow', 'assistant', 'app'][i]} <span aria-hidden="true">↗</span></Link>
    </div>
    <div className={styles.visual}><ServiceScene index={i} /><p>{['Designed around your brand and your customers.', 'Connected tools. A visible trail of what happened.', 'Your knowledge, with a route to your team.', 'From the first screen to the store listing.'][i]}</p></div>
  </section>
}
