'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import styles from './activities.module.css'

const stops = [
  { route:'/', selector:'#selected-work h2', name:'See the work', text:'These folders open real projects. Choose one to see what the studio built and who it was for.' },
  { route:'/services', selector:'#websites h2', name:'Find your service', text:'Explore websites, apps, automation and assistants. Each service explains what we can build with you.' },
  { route:'/products', selector:'#app-library h2', name:'Try something made here', text:'Explore the Android app collection. Search, choose a category or open an app on Google Play.' },
  { route:'/contact', selector:'main form', name:'Start your own project', text:'This is where your idea starts. Pick a service and share as much detail as you’re comfortable with.' },
]

export default function GuidedTour({ reduced, onExit }) {
  const [index,setIndex] = useState(0)
  const [ready,setReady] = useState(false)
  const router = useRouter()
  const pathname = usePathname()
  const spotlight = useRef(null)
  const step = stops[index]
  useEffect(() => {
    let timer = 0, attempts = 0
    const remove = () => { spotlight.current?.classList.remove(styles.tourSpotlight); spotlight.current=null }
    remove(); setReady(false)
    if (pathname !== step.route) { router.push(step.route,{scroll:false}); return remove }
    function locate() {
      const target = document.querySelector(step.selector)
      if (target) {
        spotlight.current=target
        target.classList.add(styles.tourSpotlight)
        target.scrollIntoView({behavior:reduced ? 'auto' : 'smooth',block:'start'})
        setReady(true)
      } else if (++attempts<40) timer=setTimeout(locate,100)
      else setReady(true)
    }
    timer=setTimeout(locate,120)
    return () => { clearTimeout(timer); remove() }
  },[pathname,step,router,reduced])
  return <div className={styles.tour}>
    <div className={styles.tourProgress} aria-hidden="true">{stops.map((stop,i)=><i key={stop.route} data-active={i<=index} />)}</div>
    <p className={styles.kicker}>A little tour · {index+1} of {stops.length}</p>
    <div aria-live="polite"><h3>{step.name}</h3><p>{ready ? step.text : 'Let me show you this part of the studio…'}</p></div>
    <div className={styles.tourButtons}><button type="button" disabled={index===0} onClick={()=>setIndex(current=>current-1)}>← Back</button><button type="button" className={styles.action} disabled={!ready} onClick={()=>index===stops.length-1 ? onExit(true) : setIndex(current=>current+1)}>{index===stops.length-1 ? 'Finish tour ✦' : 'Next stop →'}</button></div>
    <button type="button" className={styles.quiet} onClick={()=>onExit(false)}>Exit tour</button>
  </div>
}
