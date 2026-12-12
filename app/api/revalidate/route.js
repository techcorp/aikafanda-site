import { NextResponse } from 'next/server'
import { revalidateTag, revalidatePath } from 'next/cache'
import { createHash, timingSafeEqual } from 'node:crypto'

/**
 * Refresh blog content right after publishing or editing in Blogger.
 *
 *   curl -X POST -H "Authorization: Bearer $REVALIDATE_SECRET" https://your-site.com/api/revalidate
 *
 * The secret travels in a header so it never lands in access logs or shell history
 * as part of a URL. The old `GET /api/revalidate?secret=…` form still works so existing
 * pings keep running, but it is deprecated: move them to POST + header.
 * Without any ping, content refreshes on its own within 10 minutes.
 */

const digest = (s) => createHash('sha256').update(String(s)).digest()

function authorised(provided) {
  const expected = process.env.REVALIDATE_SECRET
  if (!expected || !provided) return false
  return timingSafeEqual(digest(provided), digest(expected))
}

function refresh(deprecated) {
  // The `blog` tag clears every cached Blogger response; paths clear anything rendered from them.
  revalidateTag('blog')
  revalidatePath('/')
  revalidatePath('/blog')
  revalidatePath('/blog/[slug]', 'page')
  revalidatePath('/sitemap.xml')
  const res = NextResponse.json({ revalidated: true, at: new Date().toISOString() })
  if (deprecated) res.headers.set('Deprecation', 'true')
  return res
}

const unauthorised = () => NextResponse.json({ error: 'Invalid secret.' }, { status: 401 })

export async function POST(request) {
  const bearer = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '')
  const provided = bearer || request.headers.get('x-revalidate-secret')
  return authorised(provided) ? refresh(false) : unauthorised()
}

/** @deprecated credential in the query string; use POST with a header. */
export async function GET(request) {
  const provided = request.nextUrl.searchParams.get('secret') || request.headers.get('x-revalidate-secret')
  return authorised(provided) ? refresh(true) : unauthorised()
}
