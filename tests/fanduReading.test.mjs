import test from 'node:test'
import assert from 'node:assert/strict'
import { reachedArticleEnd } from '../components/fandu/useReadingCelebration.js'

const finished = { top: -800, bottom: 700, viewport: 900, visibleSeconds: 15, seenStart: true, endDwell: 1.6 }
test('article cheer needs time with the article and a pause at its end', () => {
  assert.equal(reachedArticleEnd(finished), true)
  assert.equal(reachedArticleEnd({...finished, visibleSeconds: 14.9}), false)
  assert.equal(reachedArticleEnd({...finished, endDwell: 1.4}), false)
  assert.equal(reachedArticleEnd({...finished, seenStart: false}), false)
})
test('article cheer ignores an offscreen ending or an article already scrolled past', () => {
  assert.equal(reachedArticleEnd({...finished, bottom: 920}), false)
  assert.equal(reachedArticleEnd({...finished, bottom: -10}), false)
  assert.equal(reachedArticleEnd({...finished, top: 950, bottom: 1500}), false)
})
