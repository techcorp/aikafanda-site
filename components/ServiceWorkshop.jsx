'use client'

import styles from './ServiceWorkshop.module.css'

const pieces = [['Brand','Content','Enquiries'],['Capture','Connect','Deliver'],['Knowledge','Answers','Handover'],['Explore','Interact','Return']]

function FinishedProduct({ index }) {
  if (index === 0) return <div className={styles.website}>
    <div className={styles.brand}><b>North & Co.</b><span>Work　 About　 Let’s talk ↗</span></div>
    <div className={styles.webContent}><div><small>A fresh perspective.</small><strong>Good things<br /><em>start here.</em></strong><span>Explore our work ↗</span></div><div className={styles.arch}><i /><i /><i /></div></div>
    <div className={styles.webFooter}><span>Thoughtful details.</span><span>Made for your business.</span></div>
  </div>
  if (index === 1) return <div className={styles.workflow}><div className={styles.flowTitle}><strong>A new enquiry. A clear next step.</strong><span>● Connected</span></div><div className={styles.nodes}><div><b>↙</b><span>Enquiry</span></div><i /><div><b>⌘</b><span>Your CRM</span></div><i /><div><b>↗</b><span>Your team</span></div></div><div className={styles.activity}><span>✓ Contact organised</span><span>✓ Team notified</span><span>Ready to follow up ↗</span></div></div>
  if (index === 2) return <div className={styles.assistant}><div className={styles.assistantHead}><b>✳</b><div><strong>Your team’s helpful first response.</strong><span>Answers from your business knowledge.</span></div></div><div className={styles.conversation}><p>How can I book a consultation?</p><p>Let’s get you to the right person.<span>Book a conversation ↗</span></p></div><div className={styles.chatBar}><span>Ask a question…</span><b>↑</b></div></div>
  return <div className={styles.mobile}><div><small>Designed for everyday use.</small><strong>Your next<br /><em>daily favourite.</em></strong><span>From the first tap.</span></div><div className={styles.miniPhone}><i /><strong>Good morning.</strong><div><span>Today’s progress</span><b>12 / 16</b><i /></div><p>✓ Make your next move</p><p>□ Find a little focus</p><footer>⌂　▦　◉</footer></div></div>
}

export default function ServiceWorkshop({ active }) {
  function move(event) {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const bounds = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--mx', ((event.clientX - bounds.left) / bounds.width - .5).toFixed(3))
    event.currentTarget.style.setProperty('--my', ((event.clientY - bounds.top) / bounds.height - .5).toFixed(3))
  }
  return <div className={styles.workshop} data-mode="auto">
    <div className={styles.workspace} onPointerMove={move} onPointerLeave={event => { event.currentTarget.style.setProperty('--mx',0); event.currentTarget.style.setProperty('--my',0) }} aria-hidden="true">
      <div className={styles.ambient} /><div className={styles.desk}><div /><i /><i /><b /></div>
      <svg className={styles.traces} viewBox="0 0 600 520" fill="none"><path d="M30 385H130Q170 385 170 345V190Q170 160 210 160H505" /><path d="M85 430H375Q410 430 410 390V270Q410 240 450 240H570" /></svg>
      <div className={styles.rig}>
        <div className={styles.plan}><div><span>THE IDEA</span><span>↗</span></div><strong>Your business.<br />Your next possibility.</strong><span className={styles.planLines}><i /><i /><i /></span><small>Shaped around your goals.</small></div>
        <div className={styles.structure}><div><span>THE EXPERIENCE</span><b>✳</b></div><span className={styles.wireHero} /><div className={styles.blocks}>{pieces[active].map(piece => <span key={piece}><i />{piece}</span>)}</div><span className={styles.wireLines}><i /><i /></span></div>
        <div className={styles.product}><div className={styles.browserBar}><span><i /><i /><i /></span><span>{['yourbusiness.com','Your connected workspace','Your business assistant','Your next app'][active]}</span><b>↗</b></div><div className={styles.outputs}>{[0,1,2,3].map(index => <div className={styles.output} data-active={active === index} key={index}><FinishedProduct index={index} /></div>)}</div><span className={styles.scan} /></div>
      </div>
      <div className={styles.ideaPin}><i /><span>YOUR IDEA</span></div><div className={styles.launchPin}><span>READY FOR THE WORLD</span><i /></div>
    </div>
  </div>
}
