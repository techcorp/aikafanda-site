import test from 'node:test'
import assert from 'node:assert/strict'
import {
  slugFromUrl, normalisePost, assignUniqueSlugs, prepareArticle, sanitizeContent, stripHtml, cleanImageUrl,
} from '../lib/blogContent.mjs'

test('slugFromUrl keeps existing Blogger slugs, decodes and handles junk', () => {
  assert.equal(slugFromUrl('https://x.blogspot.com/2026/09/my-post.html'), 'my-post')
  assert.equal(slugFromUrl('https://x.blogspot.com/2026/09/httpsaikafanda.blogspot.comai-agents.html'), 'httpsaikafanda.blogspot.comai-agents')
  assert.equal(slugFromUrl('https://x.blogspot.com/2026/09/%D8%A7%D8%B1%D8%AF%D9%88.html'), 'اردو')
  assert.equal(slugFromUrl(''), '')
  assert.equal(slugFromUrl('not a url'), '')
})

test('normalisePost: excerpt, image fallbacks, reading time, defaults', () => {
  const p = normalisePost({ id: '1', title: 'A &amp; B', url: 'https://x.blogspot.com/2026/09/a.html', published: '2026-09-01T00:00:00Z',
    content: '<p>Hello&nbsp;world</p><img src="//img.example/a.png">' })
  assert.equal(p.title, 'A & B')
  assert.equal(p.excerpt, 'Hello world')
  assert.equal(p.image, 'https://img.example/a.png')
  assert.equal(p.readingTime, 1)
  assert.equal(p.author, 'AI ka Fanda Team')
  assert.equal(normalisePost({ id: '9', content: '' }).slug, 'post-9')
  assert.equal(normalisePost({ id: '9', content: '<p>x</p>' }).image, null)
})

test('long excerpts are cut with an ellipsis, short ones are not', () => {
  assert.ok(normalisePost({ id: '1', content: 'word '.repeat(100) }).excerpt.endsWith('…'))
  assert.ok(!normalisePost({ id: '1', content: 'short' }).excerpt.endsWith('…'))
})

test('cleanImageUrl upgrades http and Blogger sizes, rejects junk', () => {
  assert.equal(cleanImageUrl('http://blogger.googleusercontent.com/img/a/s320/p.png'), 'https://blogger.googleusercontent.com/img/a/s1200/p.png')
  assert.equal(cleanImageUrl('https://blogger.googleusercontent.com/img/b/AVv/w558-h314/pic.webp'), 'https://blogger.googleusercontent.com/img/b/AVv/s1200/pic.webp')
  assert.equal(cleanImageUrl('https://blogger.googleusercontent.com/img/a/AVv/s400-c/pic.png'), 'https://blogger.googleusercontent.com/img/a/AVv/s1200/pic.png')
  assert.equal(cleanImageUrl('https://lh3.googleusercontent.com/abc=w600-h400-c'), 'https://lh3.googleusercontent.com/abc=s1200')
  assert.equal(cleanImageUrl('https://i.ibb.co/x/pic-w558-h314.png'), 'https://i.ibb.co/x/pic-w558-h314.png')
  assert.equal(cleanImageUrl('javascript:alert(1)'), null)
  assert.equal(cleanImageUrl(undefined), null)
})

test('assignUniqueSlugs: newest keeps the slug, older duplicates are suffixed', () => {
  const base = { id: '111111', slug: 'same', published: '2026-02-01' }
  const out = assignUniqueSlugs([base, { ...base, id: '222222', published: '2025-01-05' }, { ...base, id: '333333', published: '2025-01-20' }])
  assert.deepEqual(out.map((p) => p.slug), ['same', 'same-2025-01', 'same-333333'])
})

test('sanitizeContent removes scripts/handlers/unsafe URLs but keeps formatting, code, images, RTL', () => {
  const dirty = '<p style="text-align:right;direction:rtl;position:fixed" onclick="x()">اردو <a href="javascript:alert(1)">bad</a> <a href="https://other.com">ok</a></p>' +
    '<script>alert(1)</script><pre class="language-js"><code>a &lt; b</code></pre><img src="http://i.example/a.png" onerror="x()"><iframe src="https://evil.com/x"></iframe>' +
    '<iframe src="https://www.youtube.com/embed/abc"></iframe><h1>T</h1>'
  const out = sanitizeContent(dirty, 'aikafanda.com')
  assert.ok(!/script|onclick|onerror|javascript:|position|evil\.com/.test(out), out)
  assert.ok(out.includes('direction:rtl') && out.includes('text-align:right'))
  assert.ok(out.includes('اردو') && out.includes('language-js') && out.includes('a &lt; b'))
  assert.ok(out.includes('rel="noopener noreferrer"') && out.includes('https://i.example/a.png'))
  assert.ok(out.includes('youtube.com/embed/abc') && out.includes('<h2 dir="auto">T</h2>'))
})

test('sanitizeContent gives text blocks dir=auto (Urdu aligns right) without overriding explicit dir', () => {
  const out = sanitizeContent('<p>اردو</p><p dir="ltr">x</p><h1>T</h1><li>i</li>')
  assert.ok(out.includes('<p dir="auto">اردو</p>') && out.includes('<p dir="ltr">x</p>') && out.includes('<h2 dir="auto">T</h2>'), out)
})

test('prepareArticle: unique ids, Urdu and empty-slug headings, TOC matches ids', () => {
  const { html, headings } = prepareArticle('<h2>Intro</h2><h2>Intro</h2><h3>اردو عنوان</h3><h2>!!!</h2><h2><b>Bold</b> text</h2>')
  assert.deepEqual(headings.map((h) => h.id), ['intro', 'intro-2', 'اردو-عنوان', 'section-4', 'bold-text'])
  for (const h of headings) assert.ok(html.includes(`id="${h.id}"`))
  assert.equal(new Set(headings.map((h) => h.id)).size, headings.length)
})

test('stripHtml decodes entities', () => {
  assert.equal(stripHtml('<p>a&nbsp;&amp;&#39;b&#x41;</p>'), "a &'bA")
})
