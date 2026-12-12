import Link from 'next/link'
import ServicesIntro from '@/components/ServicesIntro'
import ServiceFeature from '@/components/ServiceFeature'
import SelectedWork from '@/components/SelectedWork'
import ProjectInvitation from '@/components/ProjectInvitation'
import { FAQ } from '@/components/Forms'
import { services, pricingFactors } from '@/data/services'
import { testimonials } from '@/data/testimonials'
import styles from './services.module.css'

export const metadata = {
  title: 'Services',
  description: 'Websites, web apps, workflow automation, customer assistants and Android apps. Explore our work and plan a project built around your business.',
}
const questions = [
  { q: 'I have an idea, but no detailed brief. Where do we start?', a: 'A few lines about your business, your audience and the problem are enough to start a conversation. We can help define the important features and a practical first version.' },
  { q: 'Can you improve an existing website or system?', a: 'Yes. Share the current site or system and what you want to improve. We review the starting point and discuss whether focused improvements or a rebuild makes more sense.' },
  { q: 'How are the price and timeline decided?', a: 'We look at the scope, integrations, content, deadline and support you need. You receive a written scope, delivery plan and quote to agree before development starts.' },
  { q: 'Will I see the work before it launches?', a: 'Yes. We share working versions at agreed milestones so you can try the key journeys and give feedback while the project is being built.' },
  { q: 'What happens after launch?', a: 'We plan deployment or publishing and the handover with you. The quote sets out the included fixes, documentation and any ongoing support so expectations are clear.' },
]
export default function ServicesPage() {
  const quote = testimonials[0]
  return <div className={styles.page}>
    <ServicesIntro />
    <div className="shell" id="service-details">
      <div className={styles.introduction}><p>Built around the way you work.</p><span>Choose one service or bring the pieces together. We’ll help you decide what your project needs.</span></div>
      {services.map((s,i) => <ServiceFeature key={s.slug} s={s} i={i} />)}
    </div>
    <section className={styles.section} aria-labelledby="services-work-title"><div className="shell">
      <div className={styles.heading}><div><h2 id="services-work-title">Ideas already out in the world.</h2><p>Business systems we’ve delivered, and the work behind them.</p></div><Link href="/products#ai-projects">Explore our work ↗</Link></div>
      <SelectedWork />
      <figure className={styles.quote}><blockquote>“{quote.quote}”</blockquote><figcaption>{quote.name}<span>{quote.project} · {quote.role}</span></figcaption></figure>
    </div></section>
    <section className={styles.section} aria-labelledby="quote-title"><div className={'shell ' + styles.quoteLayout}>
      <div><h2 id="quote-title">A clear plan.<br /><em>A considered quote.</em></h2><p className={styles.body}>Tell us where you are and where you want to go. We’ll work through the scope, suggest a sensible first version and put the plan in writing.</p>
        <ol className={styles.quoteSteps}>{['Share your idea and the problem you want to solve.', 'Discuss the features, priorities and delivery plan.', 'Agree the scope, milestones and quote before we build.'].map((step,i) => <li key={step}><span>0{i + 1}</span>{step}</li>)}</ol>
        <div className={styles.actions}><Link href="/contact" className="btn-primary">Tell us about your project ↗</Link><a href="https://wa.me/923177416164?text=Hi%2C%20I%20would%20like%20to%20discuss%20a%20project." target="_blank" rel="noopener noreferrer">Talk on WhatsApp ↗</a></div>
      </div>
      <div className={styles.scope}><div className={styles.scopeTop}><span>Your project, clearly scoped.</span><span aria-hidden="true">↗</span></div><h3>Every detail has a place.</h3><p>What shapes your quote</p><dl>{pricingFactors.map((factor,i) => <div key={factor.title}><dt><span>0{i + 1}</span>{factor.title}</dt><dd>{factor.body}</dd></div>)}</dl><div className={styles.scopeBottom}><span>Written scope & delivery plan</span><span>PKR / USD</span></div></div>
    </div></section>
    <section className={styles.section} aria-labelledby="services-questions"><div className={'shell ' + styles.faq}><div><h2 id="services-questions">A few things<br /><em>you might be wondering.</em></h2><p className={styles.body}>Have something else in mind? We’re happy to talk it through.</p><Link href="/contact" className={styles.textLink}>Ask us a question ↗</Link></div><FAQ items={questions} /></div></section>
    <ProjectInvitation />
  </div>
}
