'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { apps, appCategories, playUrl } from '@/data/apps'
import { projects } from '@/data/projects'
import styles from './ProductsExperience.module.css'

/* Reserve the image space and keep the app icon available if its CDN image fails. */
function ProductImage({ src, app, className, eager = false, alt }) {
  const [fallback, setFallback] = useState(0)
  useEffect(() => setFallback(0), [src])
  const alternatives = app.screenshots?.includes(src) ? app.screenshots.filter(image => image !== src) : []
  const local = app.slug === 'convocoach' ? app.banner : `/apps/${app.slug}-${src === app.icon ? 'icon.png' : 'banner.jpg'}`
  const sources = [...new Set([src, ...alternatives, local, app.icon].filter(Boolean))]
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={sources[Math.min(fallback,sources.length - 1)]} alt={alt ?? app.short + ' app preview'}
    className={className} width="1024" height="500" loading={eager ? 'eager' : 'lazy'} decoding="async"
    onError={() => setFallback(current => Math.min(current + 1,sources.length - 1))} draggable="false" />
}

export function ProductsHero() {
  const [index, setIndex] = useState(0)
  const ref = useRef(null)
  const app = apps[index]
  const screens = app.screenshots?.length ? app.screenshots : [app.banner]
  useEffect(() => {
    const element = ref.current
    let visible = false
    function update() { element.dataset.playing = String(visible && !document.hidden) }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update() })
    observer.observe(element)
    document.addEventListener('visibilitychange', update)
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', update) }
  }, [])
  function select(direction) { setIndex(current => (current + direction + apps.length) % apps.length) }
  function move(event) {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--x', ((event.clientX - rect.left) / rect.width - .5).toFixed(3))
    event.currentTarget.style.setProperty('--y', ((event.clientY - rect.top) / rect.height - .5).toFixed(3))
  }
  return <section className={styles.hero} ref={ref} aria-labelledby="products-title">
    <div className={'shell ' + styles.heroGrid}>
      <div className={styles.heroCopy}>
        <p className={styles.intro}>Made here. Used out there.</p>
        <h1 id="products-title">Small ideas.<br /><em>Everyday impact.</em></h1>
        <p className={styles.lead}>Useful apps, thoughtful experiences and systems that keep businesses moving. Explore what we’ve built, then imagine what we could build for you.</p>
        <div className={styles.heroActions}><a href="#app-library" className="btn-primary">Find your next app <span aria-hidden="true">↗</span></a><a href="#ai-projects">Explore business projects ↓</a></div>
        <div className={styles.numbers}><div><strong>{apps.length.toString().padStart(2,'0')}</strong><span>Android apps</span></div><div><strong>{projects.length.toString().padStart(2,'0')}</strong><span>Business systems</span></div><div><strong>{appCategories.length - 1}</strong><span>App categories</span></div></div>
      </div>
      <div className={styles.exhibit}>
        <div className={styles.exhibitTop}><span>A closer look at our apps</span><span>{String(index + 1).padStart(2,'0')} / {String(apps.length).padStart(2,'0')}</span></div>
        <div className={styles.art} onPointerMove={move} onPointerLeave={event => { event.currentTarget.style.setProperty('--x',0); event.currentTarget.style.setProperty('--y',0) }}>
          <div className={styles.aura} aria-hidden="true" /><div className={styles.orbits} aria-hidden="true"><i /><i /><b /></div>
          <div className={styles.devices} aria-hidden="true">
            {[2,1,0].map((shot,position) => <div key={position} className={styles.device} data-position={position}>
              <div className={styles.phoneChrome}><span>9:41</span><i /><span>•• ▰</span></div>
              <ProductImage src={screens[shot % screens.length]} app={app} className={styles.screen} eager />
              <span className={styles.phoneGlow} /><span className={styles.homeBar} />
            </div>)}
          </div>
          <div className={styles.base} aria-hidden="true"><i /></div>
        </div>
        <div className={styles.exhibitInfo}>
          <div className={styles.appIdentity} aria-live="polite"><ProductImage src={app.icon} app={app} className={styles.icon} eager alt="" /><div><span>{app.category}</span><h2>{app.short}</h2></div></div>
          <div className={styles.controls}><button type="button" onClick={() => select(-1)} aria-label="Previous featured app">←</button><button type="button" onClick={() => select(1)} aria-label="Next featured app">→</button></div>
        </div>
        <div className={styles.exhibitBottom}><p>{app.tagline}</p><a href={playUrl(app) || '/contact'} target={playUrl(app) ? '_blank' : undefined} rel={playUrl(app) ? 'noopener noreferrer' : undefined}>{playUrl(app) ? 'Try it on Google Play' : 'Ask about this app'} ↗</a></div>
      </div>
    </div>
  </section>
}

function AppExhibit({ app, index }) {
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
  function move(event) {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const bounds = event.currentTarget.getBoundingClientRect()
    ref.current.style.setProperty('--mx', ((event.clientX - bounds.left) / bounds.width - .5).toFixed(3))
    ref.current.style.setProperty('--my', ((event.clientY - bounds.top) / bounds.height - .5).toFixed(3))
  }
  return <article ref={ref} id={app.slug} className={styles.appExhibit} style={{ '--delay': `${index * -1.7}s` }}>
    <a className={styles.artStage} href={playUrl(app) || '/contact'} target={playUrl(app) ? '_blank' : undefined} rel={playUrl(app) ? 'noopener noreferrer' : undefined}
      aria-label={'Explore ' + app.short + ' on Google Play'} onPointerMove={move} onPointerLeave={() => { ref.current.style.setProperty('--mx',0); ref.current.style.setProperty('--my',0) }}>
      <span className={styles.exhibitAura} aria-hidden="true" /><span className={styles.lightWell} aria-hidden="true"><i /><i /><b /></span>
      <span className={styles.sculpture}>
        <span className={styles.posterPlane}><span aria-hidden="true"><i /><i /><i /></span><ProductImage src={app.slug === 'convocoach' ? app.banner : `/apps/${app.slug}-banner.jpg`} app={app} /></span>
        <span className={styles.phonePlane}><span className={styles.phoneChrome} aria-hidden="true"><span>9:41</span><i /><span>•• ▰</span></span><ProductImage src={app.screenshots?.[1] || app.banner} app={app} /><span className={styles.frontIllumination} aria-hidden="true" /><span className={styles.homeBar} aria-hidden="true" /></span>
        <span className={styles.iconCube}><ProductImage src={app.icon} app={app} alt="" /></span>
      </span>
      <span className={styles.exhibitMark} aria-hidden="true"><span>0{index + 1}</span><span>{app.category}</span><b>↗</b></span>
    </a>
    <div className={styles.exhibitCopy}>
      <div className={styles.exhibitTitle}><h3>{app.short}</h3><span>{app.status === 'beta' ? 'In beta' : 'Android'}</span></div>
      <p>{app.tagline}</p>
      <div className={styles.exhibitActions}><a href={playUrl(app) || '/contact'} target={playUrl(app) ? '_blank' : undefined} rel={playUrl(app) ? 'noopener noreferrer' : undefined}>{playUrl(app) ? 'Try it on Google Play' : 'Ask about this app'} ↗</a><Link href="/contact?service=mobile-apps">Build something like this ↗</Link></div>
      <details className={styles.appDetails}><summary>Inside {app.short} <span aria-hidden="true">+</span></summary><div><h4>{app.name}</h4><p>{app.description}</p><ul>{app.features.map(feature => <li key={feature.title}><strong>{feature.title}</strong> — {feature.body}</li>)}</ul><div className={styles.screenshots}>{app.screenshots?.slice(0,3).map((src,i) => <ProductImage key={src} src={src} app={app} alt={app.short + ' screenshot ' + (i + 1)} />)}</div></div></details>
    </div>
  </article>
}

export function AppLibrary() {
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const visible = apps.filter(app => (category === 'All' || app.category === category) && (app.short + ' ' + app.name + ' ' + app.tagline).toLowerCase().includes(query.trim().toLowerCase()))
  function reset() { setCategory('All'); setQuery('') }
  return <div className={styles.library}>
    <div className={styles.toolbar}>
      <div className={styles.filters} role="group" aria-label="Filter apps by category">{appCategories.map(cat => <button type="button" key={cat} aria-pressed={category === cat} onClick={() => setCategory(cat)}>{cat}<span>{cat === 'All' ? apps.length : apps.filter(app => app.category === cat).length}</span></button>)}</div>
      <label className={styles.search}><span className="sr-only">Search apps</span><span aria-hidden="true">⌕</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Find an app" /></label>
    </div>
    <p className={styles.resultCount} aria-live="polite">{visible.length} {visible.length === 1 ? 'app' : 'apps'} to explore</p>
    <div className={styles.catalogue}>
      {visible.map((app,index) => <AppExhibit key={app.slug} app={app} index={index} />)}
    </div>
    {visible.length === 0 && <div className={styles.empty}><h3>No apps found.</h3><p>Try a different name or explore the full collection.</p><button type="button" onClick={reset} className="btn-primary">Show all apps ↗</button></div>}
  </div>
}
