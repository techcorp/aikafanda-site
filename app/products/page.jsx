import Link from 'next/link'
import { ProductsHero, AppLibrary } from '@/components/ProductsExperience'
import BusinessProjects from '@/components/BusinessProjects'
import ProjectInvitation from '@/components/ProjectInvitation'
import { apps } from '@/data/apps'
import { projects } from '@/data/projects'
import { site } from '@/data/site'
import styles from './products.module.css'

export const metadata = {
  title: 'Products',
  description: 'Explore our Android apps, workflow automations and business software, including PolicyBot for Google Chat and CafeOps POS. Built around the way people work and live.',
}

export default function ProductsPage() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: [
      ...apps.map((app,index) => ({
        '@type': 'ListItem', position: index + 1,
        item: { '@type': 'SoftwareApplication', name: app.name, applicationCategory: 'MobileApplication', operatingSystem: 'Android', description: app.tagline, author: { '@type': 'Organization', name: site.name } },
      })),
      ...projects.map((project,index) => ({
        '@type': 'ListItem', position: apps.length + index + 1,
        item: { '@type': 'CreativeWork', name: project.name, description: project.tagline, creator: { '@type': 'Organization', name: site.name } },
      })),
    ],
  }
  return <div className={styles.page}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    <ProductsHero />
    <section id="app-library" className={styles.section} aria-labelledby="library-title">
      <div className="shell">
        <div className={styles.heading}><div><h2 id="library-title">A little useful.<br /><em>A little unexpected.</em></h2><p>Every app has a purpose. Find the one that fits your day.</p></div><span className={styles.collectionCount}>{String(apps.length).padStart(2,'0')}<span>apps to make your own</span></span></div>
        <AppLibrary />
      </div>
    </section>
    <section id="ai-projects" className={styles.projectSection} aria-labelledby="business-title">
      <div className="shell">
        <div className={styles.bridge}><span>For your day. For your business.</span><span aria-hidden="true">↘</span></div>
        <div className={styles.heading}><div><h2 id="business-title">Beyond the small screen.<br /><em>Built for real work.</em></h2><p>Connected workflows, workplace assistants and systems built around real teams.</p></div><Link href="/services">See what we can build ↗</Link></div>
        <div className={styles.projectIndex} aria-label="Business project index">{projects.map((project,index) => <a key={project.slug} href={'#' + project.slug}><span>0{index + 1}</span>{project.short || (project.slug === 'cafeops-pos' ? 'CafeOps POS' : 'Social publishing')}<span aria-hidden="true">↗</span></a>)}</div>
        <BusinessProjects projects={projects} />
      </div>
    </section>
    <ProjectInvitation />
  </div>
}
