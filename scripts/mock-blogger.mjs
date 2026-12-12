/**
 * Local stand-in for Blogger API v3, for verifying the site's runtime behaviour without a
 * real API key. It replays the PUBLIC feed of a blog (default: aikafanda.blogspot.com) in the
 * API's response shape. Control it while running:
 *   GET /__mode/ok|fail|empty|badkey   switch behaviour
 *   GET /__rename?title=New%20title    rename the newest post (to test cache refresh)
 *
 *   node scripts/mock-blogger.mjs            # listens on :4010
 *   BLOGGER_API_BASE=http://127.0.0.1:4010/blogger/v3 BLOGGER_API_KEY=test BLOGGER_BLOG_ID=1 npm start
 */
import http from 'node:http'

const FEED = process.env.MOCK_FEED || 'https://aikafanda.blogspot.com/feeds/posts/default?alt=json&max-results=150'
const PORT = Number(process.env.MOCK_PORT || 4010)
let mode = 'ok'
let renamed = null

const feed = (await (await fetch(FEED)).json()).feed
const all = (feed.entry || []).map((e) => ({
  kind: 'blogger#post',
  id: e.id.$t.split('post-')[1],
  title: e.title.$t,
  url: e.link.find((l) => l.rel === 'alternate').href,
  published: e.published.$t,
  updated: e.updated.$t,
  labels: (e.category || []).map((c) => c.term),
  content: e.content?.$t || '',
  author: { displayName: e.author?.[0]?.name?.$t, image: { url: e.author?.[0]?.['gd$image']?.src } },
  images: e['media$thumbnail'] ? [{ url: e['media$thumbnail'].url }] : [],
}))

const send = (res, code, body) => {
  res.writeHead(code, { 'content-type': 'application/json' })
  res.end(JSON.stringify(body))
}

http
  .createServer(async (req, res) => {
    const u = new URL(req.url, `http://${req.headers.host}`)
    if (u.pathname.startsWith('/__mode/')) {
      mode = u.pathname.split('/').pop()
      return send(res, 200, { mode })
    }
    if (u.pathname === '/__rename') {
      renamed = u.searchParams.get('title')
      return send(res, 200, { renamed })
    }
    if (!/^\/blogger\/v3\/blogs\/[^/]+\/posts(\/search)?$/.test(u.pathname)) return send(res, 404, { error: { code: 404, message: 'Not Found' } })
    if (mode === 'badkey' || !u.searchParams.get('key'))
      return send(res, 400, { error: { code: 400, message: 'API key not valid. Please pass a valid API key.', errors: [{ reason: 'badRequest' }], status: 'INVALID_ARGUMENT' } })
    if (mode === 'slow') await new Promise((r) => setTimeout(r, Number(process.env.MOCK_SLOW_MS || 4000)))
    if (mode === 'fail') return send(res, 503, { error: { code: 503, message: 'Backend Error' } })
    let items = mode === 'empty' ? [] : all.map((p, i) => (i === 0 && renamed ? { ...p, title: renamed } : p))
    // noimg: no thumbnails and a dead image URL; edge: Urdu/RTL, wide table, code, very long title
    if (mode === 'noimg') items = items.map((p, i) => ({ ...p, images: i % 2 ? [{ url: 'https://i.invalid/missing.png' }] : [], content: p.content.replace(/<img[^>]*>/gi, '') }))
    if (mode === 'edge')
      items = [
        {
          ...items[0],
          id: '999',
          title: 'اردو میں مصنوعی ذہانت کا تعارف: ایک بہت لمبا عنوان جو کئی لائنوں میں پھیل جاتا ہے اور layout کو توڑنا نہیں چاہیے ' + 'x'.repeat(60),
          url: 'https://aikafanda.blogspot.com/2026/12/test-edge.html',
          images: [],
          labels: ['urdu'],
          content:
            '<h2>تعارف</h2><p>یہ ایک اردو پیراگراف ہے جو دائیں سے بائیں چلتا ہے اور ٹھیک پڑھا جانا چاہیے۔</p><h2>Code</h2><pre><code>const veryLongLine = "' + 'a'.repeat(200) + '"</code></pre><h2>Table</h2><table><tr>' + '<th>Column heading</th>'.repeat(8) + '</tr><tr>' + '<td>cell value that is wide</td>'.repeat(8) + '</tr></table><h2>Lists</h2><ul><li>One</li><li>Two</li></ul><ol><li>First</li></ol><p>' + 'https://example.com/' + 'verylongunbrokenurl'.repeat(10) + '</p><h2>تعارف</h2><p>دوسرا</p>',
        },
        ...items,
      ]
    const labels = u.searchParams.get('labels')
    if (labels) items = items.filter((p) => labels.split(',').every((l) => p.labels.includes(l)))
    const max = Math.min(Number(u.searchParams.get('maxResults') || 10), 500)
    const start = Number(u.searchParams.get('pageToken') || 0)
    const page = items.slice(start, start + max)
    const body = { kind: 'blogger#postList', items: page }
    if (!page.length) delete body.items
    if (start + max < items.length) body.nextPageToken = String(start + max)
    send(res, 200, body)
  })
  .listen(PORT, '127.0.0.1', () => console.log(`mock blogger on :${PORT}, ${all.length} posts`))
