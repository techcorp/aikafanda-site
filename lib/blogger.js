/**
 * Blogger API v3 client (server-side only).
 *
 * Blogger stays the CMS. Credentials are read from the *runtime* environment
 * (BLOGGER_API_KEY, BLOGGER_BLOG_ID) on every call, so the Docker image can be
 * built without them. Pages that use this module are rendered per request
 * (`dynamic = 'force-dynamic'`); the upstream responses are cached in Next's data
 * cache for BLOG_REVALIDATE seconds under the `blog` tag, and `/api/revalidate`
 * clears that tag. Failed responses are never cached.
 *
 * Every public function reports one of three states, so callers can tell them apart:
 *   'ok'              – data came back (it may legitimately be empty)
 *   'not-configured'  – key or blog id missing at runtime
 *   'error'           – Google could not be reached or rejected the request
 */
import { cache } from 'react'
import { assignUniqueSlugs, normalisePost, safeDecode, slugFromUrl, stripHtml, prepareArticle } from './blogContent.mjs'

export { slugFromUrl, stripHtml, prepareArticle }

// BLOGGER_API_BASE exists only so tests can point at a local mock; leave it unset in production.
const API = process.env.BLOGGER_API_BASE || 'https://www.googleapis.com/blogger/v3'
export const BLOG_REVALIDATE = 600
const PAGE_SIZE = 50
const MAX_PAGES = 40 // 2,000 posts; a safety stop, not an expected limit
const TIMEOUT_MS = 8000

const FIELDS =
  'nextPageToken,items(id,title,url,published,updated,labels,content,author(displayName,image(url)),images(url))'

function config() {
  const key = (process.env.BLOGGER_API_KEY || '').trim()
  const blogId = (process.env.BLOGGER_BLOG_ID || '').trim()
  return { key, blogId, ready: Boolean(key && blogId) }
}

export function isBloggerConfigured() {
  return config().ready
}

/** Log a Google error without ever echoing the API key. */
function logUpstream(path, status, body, key) {
  let reason = ''
  let message = ''
  try {
    const e = JSON.parse(body)?.error
    reason = e?.errors?.[0]?.reason || e?.status || ''
    message = e?.message || ''
  } catch {
    message = String(body || '').slice(0, 160)
  }
  const safe = (s) => (key ? String(s).split(key).join('[key]') : String(s)).slice(0, 200)
  const hint =
    status === 400 && /api key/i.test(message)
      ? ' (API key invalid)'
      : status === 403
        ? ' (Blogger API not enabled for this key, or key restrictions block server requests)'
        : status === 404
          ? ' (blog id wrong, or blog is not public)'
          : status === 429
            ? ' (quota exceeded)'
            : ''
  console.error(`[blogger] ${status} ${reason} on ${path}: ${safe(message)}${hint}`)
}

/** @returns {Promise<{status:'ok'|'not-configured'|'error', data:any}>} */
async function call(path, params = {}) {
  const { key, blogId, ready } = config()
  if (!ready) return { status: 'not-configured', data: null }

  const qs = new URLSearchParams({ key, fields: FIELDS, fetchImages: 'true', status: 'live', ...params })
  const url = `${API}/blogs/${encodeURIComponent(blogId)}${path}?${qs}`

  try {
    const res = await fetch(url, {
      next: { revalidate: BLOG_REVALIDATE, tags: ['blog'] },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!res.ok) {
      logUpstream(path, res.status, await res.text().catch(() => ''), key)
      return { status: 'error', data: null }
    }
    return { status: 'ok', data: await res.json() }
  } catch (err) {
    console.error(`[blogger] request to ${path} failed: ${err?.name || 'Error'}: ${String(err?.message || '').split(key).join('[key]').slice(0, 160)}`)
    return { status: 'error', data: null }
  }
}

/** One page of posts (used for the homepage teaser). */
export async function getPosts({ maxResults = 12, pageToken, label, q } = {}) {
  const params = { maxResults: String(maxResults), orderBy: 'published' }
  if (pageToken) params.pageToken = pageToken
  if (label) params.labels = label
  const { status, data } = q ? await call('/posts/search', { q, ...params }) : await call('/posts', params)
  if (status !== 'ok') return { posts: [], nextPageToken: null, configured: status !== 'not-configured', status }
  return {
    posts: assignUniqueSlugs((data.items || []).map(normalisePost)),
    nextPageToken: data.nextPageToken || null,
    configured: true,
    status,
  }
}

/**
 * Every published post, newest first, paged through completely.
 * Deduplicated per request with React `cache`, so metadata + page + related share one load.
 * A failure on any page marks the whole load as an error (a silently truncated list would
 * make real articles look like 404s).
 */
export const loadAllPosts = cache(async () => {
  if (!isBloggerConfigured()) return { posts: [], status: 'not-configured' }
  const all = []
  let token
  for (let page = 0; page < MAX_PAGES; page++) {
    const params = { maxResults: String(PAGE_SIZE), orderBy: 'published' }
    if (token) params.pageToken = token
    const { status, data } = await call('/posts', params)
    if (status !== 'ok') return { posts: [], status }
    all.push(...(data.items || []))
    token = data.nextPageToken
    if (!token) break
  }
  const posts = all.map(normalisePost).sort((a, b) => new Date(b.published) - new Date(a.published))
  return { posts: assignUniqueSlugs(posts), status: 'ok' }
})

/** Convenience wrapper for callers that only want the array (sitemap, etc.). */
export async function getAllPosts() {
  return (await loadAllPosts()).posts
}

/**
 * Look a post up by its URL slug.
 * @returns {Promise<{post: any|null, status: 'ok'|'not-configured'|'error'}>}
 */
export async function findPostBySlug(slug) {
  const { posts, status } = await loadAllPosts()
  if (status !== 'ok') return { post: null, status }
  const want = safeDecode(slug).normalize('NFC').toLowerCase()
  return { post: posts.find((p) => p.slug.toLowerCase() === want) || null, status }
}

export async function getPostBySlug(slug) {
  return (await findPostBySlug(slug)).post
}

/** Posts sharing the most labels with this one, newest first on ties. */
export async function getRelatedPosts(post, count = 3) {
  const { posts } = await loadAllPosts()
  return posts
    .filter((p) => p.slug !== post.slug)
    .map((p) => ({ p, score: p.labels.filter((l) => post.labels.includes(l)).length }))
    .sort((a, b) => b.score - a.score || new Date(b.p.published) - new Date(a.p.published))
    .slice(0, count)
    .map((s) => s.p)
}

/** Case-insensitive label match for /blog?label=… */
export function hasLabel(post, label) {
  const want = safeDecode(label).trim().toLowerCase()
  return post.labels.some((l) => l.toLowerCase() === want)
}

/** Most-used labels (those that group more than one post). */
export async function getLabels(limit = 12) {
  const { posts } = await loadAllPosts()
  const counts = new Map()
  posts.forEach((p) => p.labels.forEach((l) => counts.set(l, (counts.get(l) || 0) + 1)))
  return Array.from(counts.entries())
    .filter(([, n]) => n > 1)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([label, count]) => ({ label, count }))
}

export function formatDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}
