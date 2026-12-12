import Link from 'next/link'
import Hero from '@/components/Hero'
import StudioNumbers from '@/components/StudioNumbers'
import ServiceExplorer from '@/components/ServiceExplorer'
import AppCarousel from '@/components/AppCarousel'
import { SectionHead, Arrow } from '@/components/UI'
import ProjectFolders from '@/components/ProjectFolders'
import ProcessJourney from '@/components/ProcessJourney'
import ProjectInvitation from '@/components/ProjectInvitation'
import { apps } from '@/data/apps'
import { testimonials } from '@/data/testimonials'
import { getPosts, formatDate } from '@/lib/blogger'
import styles from './home.module.css'

export const dynamic = 'force-dynamic' // Blogger credentials are runtime-only

const steps = [
  { title: 'Tell us what you need', body: 'Share your idea, the people it is for and the problem you want to solve.' },
  { title: 'Agree the scope', body: 'We outline the features, delivery plan and quote before the build starts.' },
  { title: 'See it take shape', body: 'Review working versions, try the important flows and give feedback as we build.' },
  { title: 'Launch with support', body: 'We help with deployment, publishing and the handover your team needs.' },
]

export default async function HomePage() {
  const { posts } = await getPosts({ maxResults: 3 })
  const quote = testimonials[0]

  return (
    <div className={styles.home}>
      <Hero />
      <StudioNumbers />

      <section id="selected-work" className="section">
        <div className="shell">
          <SectionHead title="Built for real businesses."
            body="A look at the workflows and products we have delivered."
            action={<Link href="/products#ai-projects" className="link-arrow">Explore the work <Arrow /></Link>} />
          <ProjectFolders />
          <figure className={styles.quote}>
            <blockquote>“{quote.quote}”</blockquote>
            <figcaption>{quote.name}<span>{quote.project} · {quote.role}</span></figcaption>
          </figure>
        </div>
      </section>

      <ServiceExplorer />

      <section className="section overflow-hidden" id="our-apps">
        <div className="shell">
          <SectionHead title="Products you can try."
            body="Explore our Android apps, from everyday tools to games."
            action={<Link href="/products" className="btn-ghost">Explore all apps ↗</Link>} />
          <div className="mt-8 md:mt-10"><AppCarousel apps={apps} /></div>
        </div>
      </section>

      <ProcessJourney steps={steps} />

      {posts.length > 0 && (
        <section className="section">
          <div className="shell">
            <SectionHead title="From the studio."
              action={<Link href="/blog" className="link-arrow">Read the journal <Arrow /></Link>} />
            <div className={styles.journal}>
              {posts.map(post => (
                <Link key={post.id} href={'/blog/' + encodeURIComponent(post.slug)}>
                  <time>{formatDate(post.published)}</time>
                  <h3>{post.title}</h3><span aria-hidden="true">↗</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <ProjectInvitation />
    </div>
  )
}
