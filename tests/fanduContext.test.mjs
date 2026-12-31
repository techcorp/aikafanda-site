import test from 'node:test'
import assert from 'node:assert/strict'
import { explainTarget, overlaps } from '../components/fandu/context.js'
import { apps } from '../data/apps.js'

test('hover guide explains actual apps without confusing other Play listings', () => {
  const app = apps[0]
  assert.equal(explainTarget({href:`https://play.google.com/store/apps/details?id=${app.packageId}`}).title, app.short)
  assert.equal(explainTarget({href:'https://play.google.com/store/apps/details?id=someone.else'}),null)
})
test('hover guide ignores scripts and unrelated external links', () => {
  for (const href of ['javascript:alert(1)','https://example.com/contact','https://play.google.com.example.com/store/apps/details?id=anything']) assert.equal(explainTarget({href}),null)
})
test('contact and known sections get useful site-specific explanations', () => {
  assert.match(explainTarget({href:'/contact?service=websites'}).text,/websites/)
  assert.match(explainTarget({sectionId:'selected-work'}).text,/folder/)
  assert.equal(explainTarget({sectionId:'unknown-section'}),null)
})
test('overlap detection includes a protective gap at a target edge', () => {
  const target = {left:100,right:200,top:100,bottom:150}
  assert.equal(overlaps({x:110,y:120,width:96,height:108},target,8),true)
  assert.equal(overlaps({x:205,y:100,width:96,height:108},target,8),true)
  assert.equal(overlaps({x:220,y:100,width:96,height:108},target,8),false)
})
