import Link from 'next/link'
import BlogHero from '@/components/BlogHero'
import BlogExplorer from '@/components/BlogExplorer'
import { loadAllPosts, formatDate } from '@/lib/blogger'
import { categorize } from '@/lib/blogCategories'

// Blogger credentials are runtime-only (the Docker build has none), so render per
// request. Upstream data is cached for 10 min and cleared by /api/revalidate.
export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Blog',
  description: 'Guides, tool round-ups and plain-English explainers from the studio, written to be read slowly and used the same day.',
  alternates: { canonical: '/blog' },
}

function Notice({ title, emphasis, body, retry }) {
  return (
    <section className="rr-notice-wrap">
      <div className="shell">
        <div className="rr-notice">
          <h1 className="font-display text-hero text-fg">
            {title} <span className="rr-em">{emphasis}</span>
          </h1>
          <p className="mt-5 max-w-md text-body-lg text-muted">{body}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {retry ? (
              <Link href="/blog" className="btn-signal">
                Try again
              </Link>
            ) : null}
            <Link href="/" className="btn-ghost">
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default async function BlogPage({ searchParams }) {
  const { posts: all, status } = await loadAllPosts()

  if (status === 'not-configured') {
    return <Notice title="The blog is" emphasis="on its way" body="New articles are coming soon. Please check back shortly." />
  }
  if (status === 'error') {
    return <Notice title="We couldn’t" emphasis="load the articles" body="Something went wrong on our side. Please try again in a minute." retry />
  }
  if (all.length === 0) {
    return <Notice title="The first article is" emphasis="on its way" body="Nothing has been published yet. Check back soon." />
  }

  // Only what the cards need; full HTML bodies stay on the server.
  const posts = all.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    image: p.image,
    labels: p.labels,
    readingTime: p.readingTime,
    date: formatDate(p.published),
    category: categorize({ title: p.title }),
  }))

  // Topics worth a filter: labels that group more than one article.
  const counts = new Map()
  posts.forEach((p) => p.labels.forEach((l) => counts.set(l, (counts.get(l) || 0) + 1)))
  const topLabels = [...counts.entries()]
    .filter(([, n]) => n > 1)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 10)
    .map(([label, count]) => ({ label, count }))

  const sp = searchParams || {}
  const one = (v) => (Array.isArray(v) ? v[0] : v) || ''
  const page = parseInt(one(sp.page) || '1', 10)
  const initial = {
    q: one(sp.q).slice(0, 120),
    category: one(sp.category),
    label: one(sp.label).slice(0, 120),
    page: Number.isFinite(page) && page > 0 ? Math.min(page, 200) : 1,
  }

  return (
    <>
      <BlogHero posts={posts.slice(0, 6)} />
      <section className="rr-section" aria-label="All articles">
        <div className="shell">
          <BlogExplorer posts={posts} topLabels={topLabels} initial={initial} />
        </div>
      </section>
    </>
  )
}
