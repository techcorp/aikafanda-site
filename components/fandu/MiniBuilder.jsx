'use client'

import { useState } from 'react'
import Link from 'next/link'
import styles from './activities.module.css'

const blocks = [{id:'hero',name:'A headline',icon:'Aa'},{id:'work',name:'Your work',icon:'▦'},{id:'contact',name:'Say hello',icon:'↗'}]
const palettes = [{name:'Lavender',color:'#C5A6E8'},{name:'Sea glass',color:'#9BCFC8'},{name:'Warm amber',color:'#E1BA83'}]

export default function MiniBuilder({ onMood,onExit }) {
  const [added,setAdded] = useState([])
  const [palette,setPalette] = useState(0)
  const [launched,setLaunched] = useState(false)
  const [status,setStatus] = useState('Pick three blocks. Make a tiny website.')
  function add(id) {
    if (!blocks.some(block=>block.id===id) || added.includes(id) || launched) return
    setAdded(current=>[...current,id]);setStatus(`${blocks.find(block=>block.id===id).name} added.`);onMood('happy')
  }
  function reset() { setAdded([]);setLaunched(false);setStatus('A fresh canvas. What will you make?');onMood('curious') }
  return <div className={styles.builder} style={{'--build-accent':palettes[palette].color}}>
    <button type="button" className={styles.quiet} onClick={onExit}>← Back to play</button>
    <div><h3>Build a little something.</h3><p>Tap a block, or drag it onto your canvas.</p></div>
    <div className={styles.blocks}>{blocks.map(block=><button type="button" key={block.id} draggable={!launched&&!added.includes(block.id)} disabled={launched||added.includes(block.id)} onDragStart={event=>event.dataTransfer.setData('text/plain',block.id)} onClick={()=>add(block.id)}><b aria-hidden="true">{block.icon}</b><span>{block.name}</span><small>{added.includes(block.id) ? 'Added ✓' : 'Add +'}</small></button>)}</div>
    <div className={styles.canvas} data-launched={launched} onDragOver={event=>event.preventDefault()} onDrop={event=>{event.preventDefault();add(event.dataTransfer.getData('text/plain'))}} role="group" aria-label="Your mini website preview">
      <div className={styles.browser}><i/><i/><i/><span>Made by you.</span><b aria-hidden="true">↗</b></div>
      <div className={styles.miniSite}>
        {added.includes('hero') ? <div className={styles.heroBlock}><small>YOUR LITTLE CORNER</small><strong>Something good<br/><em>starts here.</em></strong>{!launched&&<button type="button" aria-label="Remove headline block" onClick={()=>setAdded(current=>current.filter(id=>id!=='hero'))}>×</button>}</div> : <div className={styles.slot}>01 · A place for your headline</div>}
        {added.includes('work') ? <div className={styles.workBlock}><span/><span/><span/>{!launched&&<button type="button" aria-label="Remove work block" onClick={()=>setAdded(current=>current.filter(id=>id!=='work'))}>×</button>}</div> : <div className={styles.slot}>02 · A little work to show</div>}
        {added.includes('contact') ? <div className={styles.contactBlock}><span>Let’s make something.</span><b aria-hidden="true">Say hello ↗</b>{!launched&&<button type="button" aria-label="Remove contact block" onClick={()=>setAdded(current=>current.filter(id=>id!=='contact'))}>×</button>}</div> : <div className={styles.slot}>03 · An invitation to connect</div>}
      </div>
      {launched&&<div className={styles.readySeal}><span aria-hidden="true">✦</span> Your mini site is ready!</div>}
    </div>
    <div className={styles.palettes} role="group" aria-label="Choose your mini website colour">{palettes.map((item,i)=><button type="button" key={item.name} aria-label={item.name} aria-pressed={palette===i} onClick={()=>setPalette(i)} style={{'--swatch':item.color}}><i/>{item.name}</button>)}</div>
    <p className={styles.status} role="status">{status}</p>
    {launched ? <><div className={styles.finish}><button type="button" onClick={reset}>Make another ↻</button><Link href="/contact?service=websites">Build a real one ↗</Link></div><p className={styles.caption}>A tiny playground preview, made by you.</p></> : <button type="button" className={styles.action} disabled={added.length!==3} onClick={()=>{setLaunched(true);setStatus('You made it! A tiny website, all your own.');onMood('dance')}}>Bring it to life · {added.length}/3 ✦</button>}
  </div>
}
