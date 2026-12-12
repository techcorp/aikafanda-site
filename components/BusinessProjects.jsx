'use client'

import Link from 'next/link'
import styles from './BusinessProjects.module.css'

const presentation = {
  'social-content-automation': { title: 'Social publishing automation', summary: 'A connected workflow to create and publish content across LinkedIn and Facebook.', points: ['Content creation', 'Multi-channel publishing', 'Connected workflows'], service: 'automation' },
  'cafeops-pos': { title: 'CafeOps POS', summary: 'Orders, billing and kitchen coordination in one focused restaurant system.', points: ['Order entry', 'Billing & checkout', 'Kitchen coordination'], service: 'websites' },
  policybot: { title: 'PolicyBot for Google Chat', summary: 'Company policy answers from your own documents, with sources and a route to the right team.', points: ['Cited answers', 'Private company data', 'Human handover'], service: 'chatbots' },
}

export default function BusinessProjects({ projects }) {
  return <div className={styles.projects}>
    {projects.map((project,index) => {
      const copy = presentation[project.slug] || { title: project.short || project.name, summary: project.tagline, points: project.features.slice(0,3), service: project.service || 'websites' }
      const contact = 'https://wa.me/923177416164?text=' + encodeURIComponent(`Assalam-o-Alaikum, I would like to discuss a project similar to ${project.name}.`)
      return <article key={project.slug} id={project.slug} className={styles.project} aria-labelledby={project.slug + '-heading'}>
        <div className={styles.visual}>
          <div className={styles.frame}>
            <div className={styles.frameBar} aria-hidden="true"><span><i /><i /><i /></span><span>{copy.title}</span><b>↗</b></div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={project.cover} alt={project.coverAlt || project.name + ' project cover'} width="1672" height="940" loading="lazy" />
            <div className={styles.frameFoot}><span>{project.client}</span><span><i /> Delivered</span></div>
          </div>
          <div className={styles.light} aria-hidden="true" />
        </div>
        <div className={styles.copy}>
          <p className={styles.category}><span>0{index + 1}</span>{project.category}</p>
          <h3 id={project.slug + '-heading'}>{copy.title}</h3>
          <p className={styles.summary}>{copy.summary}</p>
          <ul className={styles.points}>{copy.points.map(point => <li key={point}><span aria-hidden="true">↗</span>{point}</li>)}</ul>
          <p className={styles.stack}><span>Built with</span>{project.stack.join(' · ')}</p>
          <div className={styles.actions}><a href={contact} target="_blank" rel="noopener noreferrer" className="btn-primary">{project.ctaLabel || 'Build something similar'} <span aria-hidden="true">↗</span></a><Link href={'/contact?service=' + copy.service}>Discuss your idea <span aria-hidden="true">↗</span></Link></div>
          <details className={styles.more}><summary>Inside the project <span aria-hidden="true">+</span></summary><div><h4>{project.name}</h4><p>{project.description}</p><ul>{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul></div></details>
        </div>
      </article>
    })}
  </div>
}
