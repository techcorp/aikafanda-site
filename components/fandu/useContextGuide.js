'use client'

import { useEffect, useState } from 'react'
import { explainTarget, overlaps } from './context'

export default function useContextGuide({ root, dock, enabled, reduced, pathname }) {
  const [context, setContext] = useState(null)
  useEffect(() => {
    let pending = 0, expiry = 0, leave = 0, target = null
    const pointer = { x: -1, y: -1 }
    const seen = new WeakMap()
    function clear() {
      clearTimeout(pending); clearTimeout(expiry); clearTimeout(leave)
      target = null
      dock.current?.style.setProperty('--visit-x','0px')
      dock.current?.style.setProperty('--visit-y','0px')
      setContext(null)
    }
    if (!enabled) { clear(); return }
    function resolve(node) {
      if (!(node instanceof Element) || root.current?.contains(node) || node.closest('input,textarea,select,[contenteditable=true],form')) return null
      const control = node.closest('a[href],button,summary')
      const section = node.closest('main article, main section')
      const item = control || section
      if (!item || item.closest('footer') || item.hasAttribute('disabled')) return null
      const href = control?.getAttribute('href') || ''
      // Resolve relative links against this page, without reading form values.
      let normalized = href
      try { if (href && !href.startsWith('mailto:')) { const u = new URL(href,location.href); normalized = u.origin === location.origin ? 'https://aikafanda.com' + u.pathname + u.search + u.hash : href } } catch {}
      const tip = explainTarget({ href: normalized, label: control?.getAttribute('aria-label') || control?.textContent || '', sectionId: control ? '' : section?.id, group: control?.closest('[role=group],[role=tablist],nav')?.getAttribute('aria-label') || '', tag: control?.tagName, heading: control ? '' : headingOf(section), summary: control ? '' : summaryOf(section) })
      if (!tip) return null
      return { item, anchor: control || section.querySelector('h1,h2,h3') || section, region: !control, ...tip }
    }
    // innerText keeps the space between headline lines split by <br> or block spans.
    function headingOf(section) {
      return section?.querySelector('h1,h2,h3')?.innerText || ''
    }
    // Skip short labels such as "01 / Websites" and use the first real sentence.
    function summaryOf(section) {
      return [...(section?.querySelectorAll('p') || [])].find(p => p.textContent.trim().length > 40)?.textContent || ''
    }
    function show(info) {
      if (!info.item.isConnected || document.hidden) return
      // For a section or card the pet comes to the cursor; for a link or button, beside it.
      const near = info.region && pointer.x >= 0
      const r = near ? new DOMRect(pointer.x-24,pointer.y-24,48,48) : info.anchor.getBoundingClientRect()
      const w = document.documentElement.clientWidth, h = innerHeight
      if (r.bottom < 70 || r.top > h || !dock.current) return
      const base = dock.current.getBoundingClientRect()
      const transform = new DOMMatrixReadOnly(getComputedStyle(dock.current).transform)
      const origin = { x: base.left - transform.m41, y: base.top - transform.m42 }
      const pw = 96, ph = 108
      const candidates = [ {x:r.right+22,y:r.top+r.height/2-ph/2}, {x:r.left-pw-22,y:r.top+r.height/2-ph/2}, {x:r.left+r.width/2-pw/2,y:r.bottom+20}, {x:r.left+r.width/2-pw/2,y:r.top-ph-24} ]
      const blocked = point => {
        if (overlaps({...point,width:pw,height:ph},r,10)) return true
        return [[.25,.25],[.75,.25],[.25,.75],[.75,.75],[.5,.5]].some(([x,y]) => document.elementsFromPoint(point.x+pw*x,point.y+ph*y).some(el => !root.current?.contains(el) && el.matches('a[href],button,input,textarea,select,summary,[role=button]')))
      }
      const landing = !reduced && candidates.find(p => p.x>=10 && p.x+pw<=w-10 && p.y>=68 && p.y+ph<=h-10 && !blocked(p))
      const at = landing || origin
      dock.current.style.setProperty('--visit-x',`${at.x-origin.x}px`)
      dock.current.style.setProperty('--visit-y',`${at.y-origin.y}px`)
      const bw = Math.min(254,w-20), bh = 152
      const notes = [
        {x:at.x+pw+12,y:at.y}, {x:at.x-bw-12,y:at.y},
        {x:Math.max(10,Math.min(w-bw-10,at.x+pw/2-bw/2)),y:at.y-bh-10},
        {x:Math.max(10,Math.min(w-bw-10,at.x+pw/2-bw/2)),y:at.y+ph+10},
        {x:10,y:78}, {x:w-bw-10,y:78},
      ]
      const note = notes.find(p => p.x>=10 && p.x+bw<=w-10 && p.y>=70 && p.y+bh<=h-10 && !overlaps({...p,width:bw,height:bh},r,8))
      if (!note) { clear(); return }
      const box = {...note,width:bw,height:bh}
      seen.set(info.item,Date.now())
      setContext({ title:info.title,text:info.text,x:box.x,y:box.y,width:bw })
      expiry=setTimeout(clear,6200)
    }
    function enter(event) {
      if (event.pointerType && event.pointerType !== 'mouse') return
      if (root.current?.contains(event.target)) return
      if (event.clientX !== undefined) { pointer.x = event.clientX; pointer.y = event.clientY }
      const info = resolve(event.target)
      clearTimeout(leave)
      if (info?.item === target) return
      clearTimeout(pending); clearTimeout(expiry)
      if (!info) { leave=setTimeout(clear,700); return }
      target=info.item
      if (Date.now()-(seen.get(info.item)||0)<8000) { leave=setTimeout(clear,700); return }
      pending=setTimeout(()=>show(info),600)
    }
    const move = event => { pointer.x = event.clientX; pointer.y = event.clientY }
    document.addEventListener('pointermove',move,{passive:true})
    const escape = event => { if (event.key==='Escape') clear() }
    const pointerLeave = event => { if (!event.relatedTarget) clear() }
    const hidden = () => { if (document.hidden) clear() }
    document.addEventListener('pointerover',enter)
    document.addEventListener('focusin',enter)
    document.addEventListener('pointerout',pointerLeave)
    const press = event => { if (!root.current?.contains(event.target)) clear() }
    document.addEventListener('pointerdown',press)
    document.addEventListener('keydown',escape)
    document.addEventListener('visibilitychange',hidden)
    window.addEventListener('scroll',clear,{passive:true})
    window.addEventListener('resize',clear)
    return () => {
      clear()
      document.removeEventListener('pointermove',move)
      document.removeEventListener('pointerover',enter); document.removeEventListener('focusin',enter)
      document.removeEventListener('pointerout',pointerLeave); document.removeEventListener('pointerdown',press)
      document.removeEventListener('keydown',escape); document.removeEventListener('visibilitychange',hidden)
      window.removeEventListener('scroll',clear); window.removeEventListener('resize',clear)
    }
  },[root,dock,enabled,reduced,pathname])
  return context
}
