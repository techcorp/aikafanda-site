import test from 'node:test'
import assert from 'node:assert/strict'
import { buildGuide, getStats, pageName } from '../components/fandu/guide.js'
import { apps } from '../data/apps.js'
import { projects } from '../data/projects.js'
import { services } from '../data/services.js'

test('counts come from the data files', () => {
  const st = getStats()
  assert.equal(st.apps, apps.length)
  assert.equal(st.projects, projects.length)
  assert.equal(st.services, services.length)
})

test('five choices with working-looking links', () => {
  const g = buildGuide('/')
  assert.equal(g.length, 5)
  for (const c of g) {
    assert.ok(c.text.length > 10)
    assert.ok(c.links.length > 0)
    for (const l of c.links) assert.match(l.href, /^(\/|mailto:)/)
  }
})

test('answers mention the real numbers', () => {
  const g = buildGuide('/')
  assert.match(g.find((c) => c.id === 'apps').text, new RegExp(`${apps.length} Android apps`))
  assert.match(g.find((c) => c.id === 'projects').text, new RegExp(`${projects.length} business projects`))
})

test('answers adapt to the current page', () => {
  assert.match(buildGuide('/services').find((c) => c.id === 'services').text, /already on Services/)
  assert.match(buildGuide('/products').find((c) => c.id === 'apps').text, /already on Products/)
  assert.match(buildGuide('/contact').find((c) => c.id === 'contact').text, /already on the contact page/)
  assert.ok(!buildGuide('/').find((c) => c.id === 'services').text.includes('already'))
  assert.equal(pageName('/blog/some-post'), 'a blog post')
})

test('no invented prices or timelines', () => {
  const all = buildGuide('/').map((c) => c.text).join(' ')
  assert.ok(!/\$\s?\d|Rs\s?\d|\b\d+\s*(days?|weeks?|hours?)\b/i.test(all.replace(/\d+ Android apps|\d+ services|\d+ business projects/g, '')))
})
