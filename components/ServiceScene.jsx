'use client'
import { useRef } from 'react'
import styles from './ServiceScene.module.css'
function Browser() {
  return <div className={styles.browser}>
    <div className={styles.chrome}><i /><i /><i /><span>yourbusiness.com</span><b>↗</b></div>
    <div className={styles.siteNav}><b>Forma.</b><span>Our work　 About　 Contact ↗</span></div>
    <div className={styles.siteHero}><div><span>Made for the way you live.</span><strong>A different<br /><em>point of view.</em></strong><b>Explore the collection ↗</b></div><div className={styles.sculpture}><i /><i /><i /></div></div>
    <div className={styles.siteBottom}><span>Thoughtful design.</span><span>Lasting impressions.</span><b>01 — 03</b></div>
  </div>
}
function Workflow() {
  return <div className={styles.workflow}>
    <div className={styles.flowHeading}><span>Your workflow</span><b>● Running smoothly</b></div>
    <div className={styles.flowRoute}><div><b>↙</b><strong>New enquiry</strong><span>Website form</span></div><i /><div><b>⌘</b><strong>Organise & assign</strong><span>Your CRM</span></div><i /><div><b>↗</b><strong>Notify the team</strong><span>Ready to follow up</span></div></div>
    <div className={styles.flowLog}><span>Activity</span><p>✓ Enquiry received <b>Just now</b></p><p>✓ Contact added to CRM <b>Done</b></p><p>✓ Team notification sent <b>Done</b></p></div>
  </div>
}
function Chat() {
  return <div className={styles.chat}>
    <div className={styles.chatHead}><span>✳</span><div><strong>Your business assistant</strong><small>Here to help you find an answer.</small></div><i /></div>
    <div className={styles.messages}><p>Can I book a consultation?</p><p>Of course. What would you like help with?</p><p>I’m planning a new website.</p><p>Let’s get you to the right person.<span>Talk to the team ↗</span></p></div>
    <div className={styles.chatInput}><span>Ask us a question…</span><b>↑</b></div>
  </div>
}
function Phone() {
  return <div className={styles.phoneWrap}><div className={styles.phone}>
    <div className={styles.phoneTop}><span>9:41</span><i /><span>••• ▰</span></div>
    <div className={styles.phoneContent}><small>A little progress, every day.</small><strong>Make room<br />for what matters.</strong><div className={styles.progress}><span>Today’s focus</span><b>12<span>/16</span></b><i /></div><p>□ Plan something good <b>✓</b></p><p>□ Make your next move <b>→</b></p><p>□ Take a moment <b>→</b></p><div className={styles.phoneNav}><span>⌂</span><span>▦</span><span>◉</span></div></div>
  </div><div className={styles.phoneNote}><span>↗</span><strong>Your idea.<br />Within reach.</strong></div></div>
}
export default function ServiceScene({ index = 0 }) {
  const ref = useRef(null)
  function move(event) {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = event.currentTarget.getBoundingClientRect()
    ref.current.style.setProperty('--rx', ((event.clientY - rect.top) / rect.height - .5).toFixed(3))
    ref.current.style.setProperty('--ry', ((event.clientX - rect.left) / rect.width - .5).toFixed(3))
  }
  return <div ref={ref} className={styles.scene} data-kind={index} onPointerMove={move} onPointerLeave={() => { ref.current.style.setProperty('--rx',0); ref.current.style.setProperty('--ry',0) }} aria-hidden="true">
    <div className={styles.halo} /><div className={styles.floor}><i /><i /><b /></div>
    <div className={styles.object}><div className={styles.light} />{index === 0 ? <Browser /> : index === 1 ? <Workflow /> : index === 2 ? <Chat /> : <Phone />}</div>
    <span className={styles.spark} /><span className={styles.spark} />
  </div>
}
