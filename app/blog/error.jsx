'use client'

import Link from 'next/link'

export default function BlogError({ reset }) {
  return (
    <section className="pt-40 pb-24">
      <div className="shell">
        <div className="card mx-auto max-w-xl p-10 text-center">
          <h1 className="font-display text-h2 text-fg">We couldn’t load this page</h1>
          <p className="mt-3 text-body-md text-muted">Something went wrong on our side. Please try again in a moment.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => reset()} className="btn-primary">
              Try again
            </button>
            <Link href="/blog" className="btn-ghost">
              All posts
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
