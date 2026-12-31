'use client'

import { useEffect,useRef,useState } from 'react'

export function reachedArticleEnd({ top,bottom,viewport,visibleSeconds,seenStart,endDwell }) {
  return seenStart && visibleSeconds>=15 && endDwell>=1.5 && top<viewport && bottom>72 && bottom<=viewport-12
}

export default function useReadingCelebration({pathname,enabled,onCelebrate}) {
  const [notice,setNotice] = useState(false)
  const done = useRef(new Set())
  useEffect(()=>{
    setNotice(false)
    if(!enabled || !pathname.startsWith('/blog/')) return
    const key='fandu-read:'+pathname
    try { if(sessionStorage.getItem(key)==='1') return } catch {}
    if(done.current.has(pathname)) return
    let visibleSeconds=0,endDwell=0,seenStart=false,last=performance.now(),dismiss=0
    const timer=setInterval(()=>{
      const now=performance.now(),dt=Math.min(1,(now-last)/1000);last=now
      if(document.hidden) return
      const body=document.querySelector('article .post-body')
      if(!body) return
      const rect=body.getBoundingClientRect()
      if(rect.top>=60 && rect.top<innerHeight*.9) seenStart=true
      if(rect.bottom>72 && rect.top<innerHeight) visibleSeconds+=dt
      if(rect.bottom>72 && rect.bottom<=innerHeight-12) endDwell+=dt
      else endDwell=0
      if(!reachedArticleEnd({top:rect.top,bottom:rect.bottom,viewport:innerHeight,visibleSeconds,seenStart,endDwell})) return
      done.current.add(pathname)
      try { sessionStorage.setItem(key,'1') } catch {}
      clearInterval(timer);setNotice(true);onCelebrate('highfive')
      dismiss=setTimeout(()=>setNotice(false),4200)
    },400)
    return ()=>{clearInterval(timer);clearTimeout(dismiss)}
  },[pathname,enabled,onCelebrate])
  return notice
}
