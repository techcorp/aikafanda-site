/**
 * Pure helpers for turning Blogger API payloads into site-ready data.
 * No I/O and no Next.js imports, so they can be unit-tested with `node --test`.
 */
import sanitizeHtml from 'sanitize-html'

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', ndash: '–', mdash: '—', hellip: '…' }

export function decodeEntities(s = '') {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') {
      const code = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)
      try {
        return Number.isFinite(code) ? String.fromCodePoint(code) : m
      } catch {
        return m
      }
    }
    return NAMED[e.toLowerCase()] ?? m
  })
}

export function stripHtml(html = '') {
  return decodeEntities(
    String(html)
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim()
}

export function safeDecode(s = '') {
  try {
    return decodeURIComponent(s)
  } catch {
    return s
  }
}

/** Blogger URLs look like /2026/09/my-post.html → "my-post" (decoded, NFC). Empty if unusable. */
export function slugFromUrl(url) {
  if (!url) return ''
  try {
    const last = new URL(url).pathname.split('/').filter(Boolean).pop() || ''
    return safeDecode(last).replace(/\.html$/i, '').normalize('NFC')
  } catch {
    return ''
  }
}

export function readingTime(text = '') {
  const words = text.split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 220))
}

/** Force https, resolve //host, and ask Blogger's image CDN for a bigger rendition. */
export function cleanImageUrl(url, size = 1200) {
  if (!url || typeof url !== 'string') return null
  let u = url.trim()
  if (u.startsWith('//')) u = `https:${u}`
  if (u.startsWith('http://')) u = `https://${u.slice(7)}`
  if (!/^https:\/\//i.test(u)) return null
  // Blogger's CDN serves whatever size is written in the URL. API/editor URLs are often a
  // small rendition (/s320/, /w558-h314/, =s400-c), which looks blurry when stretched, so ask for more.
  if (/googleusercontent\.com|ggpht\.com|bp\.blogspot\.com/.test(u)) {
    const dim = '(?:s\\d+|w\\d+-h\\d+)(?:-[a-zA-Z0-9-]+)?'
    u = u.replace(new RegExp(`/${dim}/`), `/s${size}/`).replace(new RegExp(`=${dim}$`), `=s${size}`)
  }
  return u
}

function firstImage(html = '') {
  const m = String(html).match(/<img[^>]+src=["']([^"']+)["']/i)
  return m ? m[1] : null
}

/** Raw Blogger post → the shape the site uses. `content` stays raw; sanitize at render time. */
export function normalisePost(post) {
  const content = post.content || ''
  const text = stripHtml(content)
  const authorImage = cleanImageUrl(post.author?.image?.url, 96)
  return {
    id: String(post.id),
    title: decodeEntities(post.title || '').trim() || 'Untitled',
    slug: slugFromUrl(post.url) || `post-${post.id}`,
    url: post.url,
    published: post.published,
    updated: post.updated || post.published,
    labels: Array.isArray(post.labels) ? post.labels : [],
    author: post.author?.displayName || 'AI ka Fanda Team',
    authorImage,
    image: cleanImageUrl(post.images?.[0]?.url) || cleanImageUrl(firstImage(content)),
    excerpt: text.length > 180 ? `${text.slice(0, 180).trim()}…` : text,
    readingTime: readingTime(text),
    content,
  }
}

/**
 * Blogger only guarantees unique paths (/YYYY/MM/slug), so the same slug can exist
 * in two months. Newest keeps the bare slug (that is what the old lookup returned
 * anyway); older duplicates get a -YYYY-MM suffix, then an id suffix if needed.
 */
export function assignUniqueSlugs(posts) {
  const seen = new Set()
  return posts.map((p) => {
    let slug = p.slug
    if (seen.has(slug.toLowerCase())) {
      const ym = (p.published || '').slice(0, 7)
      slug = ym ? `${p.slug}-${ym}` : `${p.slug}-${p.id.slice(-6)}`
      if (seen.has(slug.toLowerCase())) slug = `${p.slug}-${p.id.slice(-6)}`
    }
    seen.add(slug.toLowerCase())
    return slug === p.slug ? p : { ...p, slug }
  })
}

/* ---------------- HTML sanitising ---------------- */

const SAFE_STYLES = {
  'text-align': [/^(left|right|center|justify)$/],
  direction: [/^(rtl|ltr)$/],
  'unicode-bidi': [/^[a-z-]+$/],
  'font-weight': [/^(bold|normal|[1-9]00)$/],
  'font-style': [/^(italic|normal)$/],
  'text-decoration': [/^(underline|line-through|none)$/],
}

export function sanitizeContent(html = '', siteHost = '') {
  return sanitizeHtml(String(html), {
    allowedTags: [
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'br', 'hr', 'div', 'span', 'blockquote', 'pre', 'code', 'kbd', 'samp',
      'strong', 'b', 'em', 'i', 'u', 's', 'strike', 'del', 'ins', 'mark', 'sub', 'sup', 'small', 'a', 'img', 'figure',
      'figcaption', 'ul', 'ol', 'li', 'dl', 'dt', 'dd', 'table', 'caption', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td',
      'details', 'summary', 'iframe',
    ],
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'width', 'height', 'loading', 'decoding'],
      iframe: ['src', 'width', 'height', 'title', 'allowfullscreen', 'loading'],
      th: ['colspan', 'rowspan', 'align'],
      td: ['colspan', 'rowspan', 'align'],
      '*': ['dir', 'lang', 'style', 'class'],
    },
    allowedClasses: { '*': ['separator', 'language-*', 'hljs', 'hljs-*'] },
    allowedStyles: { '*': SAFE_STYLES },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesByTag: { img: ['https', 'http'], iframe: ['https'] },
    allowProtocolRelative: false,
    allowedIframeHostnames: ['www.youtube.com', 'www.youtube-nocookie.com', 'player.vimeo.com'],
    transformTags: {
      // Each block picks its own direction, so Urdu/Arabic paragraphs align right and English stays left.
      ...Object.fromEntries(
        ['p', 'li', 'h2', 'h3', 'h4', 'blockquote', 'td', 'th', 'figcaption'].map((t) => [
          t,
          (tag, attribs) => ({ tagName: t, attribs: { ...attribs, dir: attribs.dir || 'auto' } }),
        ]),
      ),
      h1: (tag, attribs) => ({ tagName: 'h2', attribs: { ...attribs, dir: attribs.dir || 'auto' } }),
      a: (tag, attribs) => {
        const href = attribs.href || ''
        const external = /^https?:\/\//i.test(href) && !(siteHost && href.includes(siteHost))
        const out = { ...attribs }
        if (external) {
          out.target = '_blank'
          out.rel = 'noopener noreferrer'
        } else {
          delete out.target
        }
        return { tagName: 'a', attribs: out }
      },
      img: (tag, attribs) => {
        const src = cleanImageUrl(attribs.src, 1600) || (attribs.src || '').replace(/^http:\/\//i, 'https://')
        return { tagName: 'img', attribs: { ...attribs, src, loading: 'lazy', decoding: 'async' } }
      },
    },
  })
}

function headingSlug(text) {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 60)
}

/** Sanitise + give every H2/H3 a unique id, returning the TOC from the same pass. */
export function prepareArticle(rawHtml = '', siteHost = '') {
  const clean = sanitizeContent(rawHtml, siteHost)
  const headings = []
  const used = new Set()
  const html = clean.replace(/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi, (match, level, attrs, inner) => {
    const text = stripHtml(inner)
    if (!text) return match
    let id = headingSlug(text) || `section-${headings.length + 1}`
    const base = id
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`
    used.add(id)
    headings.push({ level: Number(level), text, id })
    return `<h${level}${attrs} id="${id}">${inner}</h${level}>`
  })
  return { html, headings }
}
