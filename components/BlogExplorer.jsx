'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { Arrow } from '@/components/UI'
import BlogCover from '@/components/BlogCover'
import { BLOG_CATEGORIES, categoryName } from '@/lib/blogCategories'

const PAGE = 12

const norm = (s = '') => s.normalize('NFKC').toLowerCase()

/** URL <-> state. Unknown categories fall back to "all", and old /blog?label= links keep working. */
function parse(search) {
  const p = new URLSearchParams(search)
  const category = p.get('category')
  const page = parseInt(p.get('page') || '1', 10)
  return {
    q: (p.get('q') || '').slice(0, 120),
    category: BLOG_CATEGORIES.some((c) => c.slug === category) ? category : '',
    label: (p.get('label') || '').slice(0, 120),
    page: Number.isFinite(page) && page > 0 ? Math.min(page, 200) : 1,
  }
}

function toUrl(s) {
  const p = new URLSearchParams()
  if (s.q) p.set('q', s.q)
  if (s.category) p.set('category', s.category)
  if (s.label) p.set('label', s.label)
  if (s.page > 1) p.set('page', String(s.page))
  const qs = p.toString()
  return qs ? `/blog?${qs}` : '/blog'
}

function Entry({ post, lead = false }) {
  return (
    <article className={lead ? 'rr-entry rr-lead' : 'rr-entry'}>
      <Link href={`/blog/${encodeURIComponent(post.slug)}`} data-cursor="Read" className="rr-entry-link">
        <span className="rr-entry-art">
          <BlogCover src={post.image} title={post.title} eager={lead} />
        </span>
        <span className="rr-entry-body">
          <span className="rr-entry-meta">
            <span>{categoryName(post.category)}</span>
            <span>{post.date}</span>
            <span>{post.readingTime} min read</span>
          </span>
          <h3 className="rr-entry-title">{post.title}</h3>
          <span className="rr-entry-excerpt">{post.excerpt}</span>
          <span className="rr-entry-go">
            Read article <Arrow className="h-3 w-3" />
          </span>
        </span>
      </Link>
    </article>
  )
}

export default function BlogExplorer({ posts, topLabels = [], initial }) {
  const [s, setS] = useState(initial)
  const [input, setInput] = useState(initial.q)
  const timer = useRef(0)
  const first = useRef(true)

  // Back / forward: re-read the URL.
  useEffect(() => {
    const onPop = () => {
      const next = parse(window.location.search)
      setS(next)
      setInput(next.q)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // History: new filter states get an entry (back button works); typing and "show more" only replace.
  const commit = useCallback((next, mode = 'push') => {
    setS(next)
    const url = toUrl(next)
    if (url !== window.location.pathname + window.location.search) {
      window.history[mode === 'push' ? 'pushState' : 'replaceState'](window.history.state, '', url)
    }
  }, [])

  useEffect(() => () => clearTimeout(timer.current), [])

  const onSearch = (value) => {
    setInput(value)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => commit({ ...s, q: value.trim(), page: 1 }, 'replace'), 220)
  }

  const counts = useMemo(() => {
    const m = {}
    posts.forEach((p) => (m[p.category] = (m[p.category] || 0) + 1))
    return m
  }, [posts])
  const cats = BLOG_CATEGORIES.filter((c) => counts[c.slug])

  const filtered = useMemo(() => {
    const words = norm(s.q).split(/\s+/).filter(Boolean)
    const label = norm(s.label)
    return posts.filter((p) => {
      if (s.category && p.category !== s.category) return false
      if (label && !p.labels.some((l) => norm(l) === label)) return false
      if (words.length) {
        const hay = norm(`${p.title} ${p.excerpt} ${p.labels.join(' ')}`)
        if (!words.every((w) => hay.includes(w))) return false
      }
      return true
    })
  }, [posts, s.q, s.category, s.label])

  const filtering = Boolean(s.q || s.category || s.label)
  const visible = filtered.slice(0, s.page * PAGE)
  const lead = !filtering ? visible[0] : null
  const rest = lead ? visible.slice(1) : visible

  // Don't steal focus or scroll on first paint.
  useEffect(() => {
    first.current = false
  }, [])

  const reset = () => {
    clearTimeout(timer.current)
    setInput('')
    commit({ q: '', category: '', label: '', page: 1 })
  }

  const pick = (key, value) => commit({ ...s, [key]: s[key] === value ? '' : value, page: 1 })
  const labelChips = s.label && !topLabels.some((l) => norm(l.label) === norm(s.label)) ? [{ label: s.label, count: null }, ...topLabels] : topLabels

  return (
    <div className="rr-collection">
      <div className="rr-tools">
        <div className="rr-search">
          <label htmlFor="rr-q" className="rr-eyebrow">
            Search the blog
          </label>
          <div className="rr-search-box">
            <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <circle cx="9" cy="9" r="5.5" />
              <path d="m13.5 13.5 4 4" strokeLinecap="round" />
            </svg>
            <input
              id="rr-q"
              type="search"
              value={input}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Try “agents”, “SEO” or “voice”"
              autoComplete="off"
              spellCheck="false"
              enterKeyHint="search"
            />
          </div>
        </div>

        <div className="rr-filters">
          <div role="group" aria-label="Categories" className="rr-filter-row">
            <button type="button" className="rr-filter" aria-pressed={!s.category} onClick={() => pick('category', '')}>
              All <sup>{posts.length}</sup>
            </button>
            {cats.map((c) => (
              <button key={c.slug} type="button" className="rr-filter" aria-pressed={s.category === c.slug} onClick={() => pick('category', c.slug)}>
                {c.name} <sup>{counts[c.slug]}</sup>
              </button>
            ))}
          </div>
          {labelChips.length ? (
            <div role="group" aria-label="Topics" className="rr-filter-row rr-filter-labels">
              <span className="rr-filter-cap">Topics</span>
              {labelChips.map((l) => (
                <button key={l.label} type="button" className="rr-filter rr-filter-sm" aria-pressed={norm(s.label) === norm(l.label)} onClick={() => pick('label', l.label)}>
                  {l.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="rr-status">
          <p aria-live="polite" role="status">
            {filtered.length === 0
              ? 'No articles match'
              : `Showing ${visible.length} of ${filtered.length} ${filtered.length === 1 ? 'article' : 'articles'}`}
            {filtering ? ' · filtered' : ''}
          </p>
          {filtering ? (
            <button type="button" className="rr-reset" onClick={reset}>
              Reset filters ×
            </button>
          ) : null}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rr-empty">
          <h3 className="font-display text-h1 text-fg">
            Nothing <span className="rr-em">here</span> yet
          </h3>
          <p className="mt-3 max-w-md text-body-md text-muted">
            We couldn’t find an article for that combination. Try a shorter search, or start again from the full list.
          </p>
          <button type="button" className="btn-ghost mt-7" onClick={reset}>
            Show all articles
          </button>
        </div>
      ) : (
        <>
          {lead ? <Entry post={lead} lead /> : null}
          <div className="rr-list">
            {rest.map((p) => (
              <Entry key={p.id} post={p} />
            ))}
          </div>
          {filtered.length > visible.length ? (
            <div className="rr-more">
              <button type="button" className="btn-ghost" onClick={() => commit({ ...s, page: s.page + 1 }, 'replace')}>
                Show {Math.min(PAGE, filtered.length - visible.length)} more
                <Arrow className="h-3.5 w-3.5 rotate-90" />
              </button>
              <p>
                {visible.length} of {filtered.length}
              </p>
            </div>
          ) : filtered.length > PAGE ? (
            <p className="rr-end">You’ve reached the end — all {filtered.length} articles.</p>
          ) : null}
        </>
      )}
    </div>
  )
}
