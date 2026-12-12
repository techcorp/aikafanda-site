import fs from 'node:fs'
import path from 'node:path'
import Link from 'next/link'
import { Reveal } from '@/components/Motion'
import AboutBench from '@/components/AboutBench'
import AboutProjects from '@/components/AboutProjects'
import styles from '@/components/AboutStudio.module.css'
import { site } from '@/data/site'
import { apps } from '@/data/apps'
import { projects } from '@/data/projects'
import { services } from '@/data/services'
import { testimonials } from '@/data/testimonials'

export const metadata = {
  title: 'About',
  description:
    'AI ka Fanda is the product studio of Technical Corp in Okara, Pakistan. We build Android apps, websites, automations and chatbots, from first sketch to launch.',
}

/* Local copies are sharper than the Play CDN; fall back when one is missing. */
const publicDir = path.join(process.cwd(), 'public')
const localApp = (app) => {
  const rel = `/apps/${app.slug}-banner.jpg`
  return fs.existsSync(path.join(publicDir, rel)) ? rel : app.banner
}
const bySlug = (list, slug) => list.find((x) => x.slug === slug)

const ways = [
  {
    title: 'We talk plainly',
    body: 'Send a message and we reply within 24 hours. A short call is usually enough to agree what to build and settle on a fixed quote.',
  },
  {
    title: 'You see working versions early',
    body: 'We aim for a first working version within 48 hours, so you react to the real product instead of a description of it.',
  },
  {
    title: 'Your feedback steers the build',
    body: 'You review each version and we iterate, with automated tests and a human check on every change before it goes out.',
  },
  {
    title: 'You keep everything',
    body: 'The source code is delivered in your own GitHub repository and deployed on your own accounts. We stay available for support after launch.',
  },
]

export default function AboutPage() {
  // Everything the scene and the proof section show is read from the data files.
  const featured = apps.filter((a) => a.featured)
  const featuredApps = (featured.length >= 3 ? featured : apps).slice(0, 3)
  const otherApps = apps.filter((a) => !featuredApps.includes(a))
  const liveApps = apps.filter((a) => a.status === 'live').length
  const quote = testimonials.find((t) => t.name === 'Hope Food Hub') // the only real client quote

  const cafe = bySlug(projects, 'cafeops-pos')
  const policy = bySlug(projects, 'policybot')
  const style = bySlug(apps, 'stylesnap') || apps[0]
  const shots = [
    { name: cafe.short || 'CafeOps', src: cafe.cover },
    { name: style.short, src: localApp(style) },
    { name: policy.short, src: policy.cover },
  ]

  return (
    <>
      {/* 1 · hero */}
      <section className={styles.hero} aria-labelledby="about-title">
        <div className={styles.atmosphere} aria-hidden="true" />
        <div className="shell">
          <div className={styles.heroGrid}>
            <div>
              <p className={styles.eyebrow}>About</p>
              <h1 id="about-title" className={styles.h1}>
                We turn rough ideas into <em>working products.</em>
              </h1>
              <p className={styles.lead}>
                AI ka Fanda is the product studio of {site.legalName} in Okara, Pakistan. We build Android apps,
                websites, automations and chatbots, and take each one from first sketch to launch.
              </p>
              <div className={styles.actions}>
                <Link href="/contact" className="btn-signal">
                  Start a project
                </Link>
                <Link href="/products" className="link-arrow">
                  See what we have shipped
                </Link>
              </div>
            </div>
            <AboutBench shots={shots} />
          </div>
        </div>
      </section>

      {/* 2 · story */}
      <section className="section" aria-labelledby="story-title">
        <div className="shell">
          <div className={styles.story}>
            <Reveal className={styles.storyCopy}>
              <h2 id="story-title" className={styles.h2}>
                Software for people who were <em>priced out</em> of it.
              </h2>
              <p className={styles.p}>
                We work with small businesses, solo founders and local teams in Pakistan and beyond. The aim is simple:
                good software that is affordable and ready for real use.
              </p>
              <p className={styles.p}>
                We use AI where it saves time, for scaffolding, interface drafts, tests and refactors, and review every
                line by hand before it ships.
              </p>
              <div className={styles.founder}>
                <div className={styles.portrait}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/founder.webp" alt={`Portrait of ${site.founder}`} width="1086" height="1448" loading="lazy" decoding="async" />
                </div>
                <div>
                  <p className={styles.founderName}>{site.founder}</p>
                  <p className={styles.founderRole}>Founder, {site.legalName}</p>
                  <p className={styles.founderLinks}>
                    <a href={`mailto:${site.email}`}>{site.email}</a>
                    <a href={site.playDeveloperUrl} target="_blank" rel="noopener noreferrer">
                      Play Store profile
                    </a>
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <ul className={styles.builds} aria-label="What we build">
                {services.map((s, i) => (
                  <li key={s.slug}>
                    <span className={styles.n}>{String(i + 1).padStart(2, '0')}</span>
                    <h3>{s.title}</h3>
                    <p>{s.short}</p>
                  </li>
                ))}
              </ul>
              <Link href="/services" className={`link-arrow ${styles.more}`} style={{ marginTop: 20 }}>
                How each service works
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3 · proof */}
      <section className="section !pt-0" aria-labelledby="proof-title">
        <div className="shell">
          <Reveal className={styles.proofHead}>
            <h2 id="proof-title" className={styles.h2}>
              Work that is <em>live.</em>
            </h2>
            <p className={`${styles.p} ${styles.proofNote}`}>
              {liveApps} Android apps on Google Play and {projects.length} systems built for businesses.
            </p>
          </Reveal>

          <AboutProjects items={projects} quote={quote} />

          <div className={styles.appsHead}>
            <Reveal>
              <h3>And on the Play Store.</h3>
              <p className={styles.p}>Our own Android apps, built with the same process we use for clients.</p>
            </Reveal>
          </div>
          <div className={styles.apps}>
            {featuredApps.map((a, i) => (
              <Reveal key={a.slug} delay={i * 100} className={styles.app}>
                <Link href={`/products#${a.slug}`} className={styles.shotLink} aria-label={`${a.short} in Products`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className={styles.cover} src={localApp(a)} alt="" loading="lazy" decoding="async" />
                </Link>
                <h4>{a.short}</h4>
                <p>{a.tagline}</p>
              </Reveal>
            ))}
          </div>
          {otherApps.length > 0 && (
            <Reveal className={styles.rest}>
              <span>Also shipped</span>
              {otherApps.map((a) => (
                <Link key={a.slug} href={`/products#${a.slug}`}>
                  {a.short}
                  <small>{a.category}</small>
                </Link>
              ))}
            </Reveal>
          )}
        </div>
      </section>

      {/* 4 · how we work */}
      <section className="section" aria-labelledby="how-title">
        <div className="shell">
          <div className={styles.work2}>
            <Reveal className={styles.work2Head}>
              <h2 id="how-title" className={styles.h2}>
                How we <em>work.</em>
              </h2>
              <p className={styles.p}>No long silences. You see the product grow, and you end up owning it.</p>
            </Reveal>
            <ol className={styles.ways}>
              {ways.map((w, i) => (
                <Reveal as="li" key={w.title} delay={i * 80}>
                  <h3>{w.title}</h3>
                  <p>{w.body}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 5 · invitation */}
      <section className={styles.invite} aria-labelledby="invite-title">
        <div className="shell">
          <Reveal>
            <h2 id="invite-title" className={styles.h2}>
              Have something you want <em>built?</em>
            </h2>
            <p className={styles.p}>
              Tell us what you need and roughly when. If we are not the right fit, we will say so.
            </p>
            <div className={styles.actions}>
              <Link href="/contact" className="btn-signal">
                Talk to us
              </Link>
              <a href={`mailto:${site.email}`} className="link-arrow">
                {site.email}
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
