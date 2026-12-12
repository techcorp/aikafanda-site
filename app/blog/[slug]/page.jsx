import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ScrollProgress } from '@/components/Motion'
import { Arrow } from '@/components/UI'
import BlogCover from '@/components/BlogCover'
import ArticleToc from '@/components/ArticleToc'
import { findPostBySlug, getRelatedPosts, prepareArticle, formatDate } from '@/lib/blogger'
import { site } from '@/data/site'

// Credentials exist only at runtime, so articles render per request; the upstream
// data cache (10 min, tag "blog") keeps this cheap and /api/revalidate refreshes it.
export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }) {
  const { post } = await findPostBySlug(params.slug)
  if (!post) return { title: 'Post not found', robots: { index: false } }
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.excerpt,
      publishedTime: post.published,
      modifiedTime: post.updated,
      images: post.image ? [post.image] : undefined,
    },
    alternates: { canonical: `${site.url}/blog/${encodeURIComponent(post.slug)}` },
  }
}

export default async function PostPage({ params }) {
  const { post, status } = await findPostBySlug(params.slug)
  // Upstream trouble must not look like a missing article (404s get cached and indexed).
  if (status === 'error') throw new Error('Blogger is temporarily unavailable')
  if (!post) notFound()

  const { html, headings } = prepareArticle(post.content, new URL(site.url).host)
  const related = await getRelatedPosts(post, 3)

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    image: post.image || undefined,
    datePublished: post.published,
    dateModified: post.updated,
    author: { '@type': 'Person', name: post.author },
    publisher: { '@type': 'Organization', name: site.name, url: site.url },
    mainEntityOfPage: `${site.url}/blog/${encodeURIComponent(post.slug)}`,
    keywords: post.labels.length ? post.labels.join(', ') : undefined,
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      <ScrollProgress />

      <article className="rr-article">
        <header className="rr-article-head">
          <div className="shell">
            <div className="rr-article-col">
              <nav className="rr-crumbs" aria-label="Breadcrumb">
                <Link href="/">Home</Link>
                <span aria-hidden="true">/</span>
                <Link href="/blog">Blog</Link>
              </nav>

              <h1 className="rr-article-title" dir="auto">
                {post.title}
              </h1>

              <p className="rr-article-meta">
                <span>{post.author}</span>
                <time dateTime={post.published}>{formatDate(post.published)}</time>
                <span>{post.readingTime} min read</span>
              </p>

              {post.labels.length > 0 && (
                <ul className="rr-article-labels" aria-label="Topics">
                  {post.labels.slice(0, 8).map((l) => (
                    <li key={l}>
                      <Link href={`/blog?label=${encodeURIComponent(l)}`}>{l}</Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </header>

        {post.image && (
          <div className="shell">
            <BlogCover src={post.image} title={post.title} eager hideOnError frameClass="rr-article-cover" />
          </div>
        )}

        <div className="shell">
          <div className={`rr-article-grid${headings.length > 2 ? ' has-toc' : ''}`}>
            {headings.length > 2 && (
              <aside className="rr-toc-wrap">
                <ArticleToc headings={headings} />
              </aside>
            )}
            <div className="rr-article-main">
              <div className="post-body" dangerouslySetInnerHTML={{ __html: html }} />

              <aside className="rr-enquiry" aria-label="Work with us">
                <p>
                  Written by <strong>{post.author}</strong> at {site.name}. Have something like this you want built?
                </p>
                <Link href="/contact" className="link-arrow">
                  Talk to us <Arrow />
                </Link>
              </aside>
            </div>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="rr-related" aria-labelledby="rr-related-title">
          <div className="shell">
            <h2 id="rr-related-title" className="rr-related-title">
              Keep <span className="rr-em">reading</span>
            </h2>
            <ul className="rr-related-list">
              {related.map((p) => (
                <li key={p.id}>
                  <Link href={`/blog/${encodeURIComponent(p.slug)}`} data-cursor="Read" className="rr-related-link">
                    <BlogCover src={p.image} title={p.title} className="rr-related-img" frameClass="rr-related-art" />
                    <span className="rr-related-text">
                      <span className="rr-related-meta">
                        {formatDate(p.published)} · {p.readingTime} min read
                      </span>
                      <span className="rr-related-name">{p.title}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  )
}
