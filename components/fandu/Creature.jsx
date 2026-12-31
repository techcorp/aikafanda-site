'use client'

import { useId } from 'react'
import styles from './creature.module.css'

const mouths = {
  idle: 'M68 102 Q80 112 92 102', curious: 'M74 105 Q81 101 87 105',
  surprise: 'M75 104 a5 7 0 1 0 10 0 a5 7 0 1 0 -10 0',
  carried: 'M75 104 a5 6 0 1 0 10 0 a5 6 0 1 0 -10 0',
}

export default function Creature({ mood = 'idle' }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g,'')
  const u = name => `${name}${id}`
  const excited = ['happy','tickle','highfive','dance','cheer','spin'].includes(mood)
  return <svg viewBox="0 0 160 164" className={styles.creature} data-mood={mood} aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id={u('gel')} cx="30%" cy="22%" r="89%"><stop stopColor="#EEE4FF"/><stop offset=".26" stopColor="#B497EF"/><stop offset=".6" stopColor="#7552BE"/><stop offset=".86" stopColor="#3F2867"/><stop offset="1" stopColor="#241734"/></radialGradient>
      <linearGradient id={u('rim')} x2=".9" y2="1"><stop stopColor="#FFF4FF"/><stop offset=".4" stopColor="#CDAFFA"/><stop offset="1" stopColor="#72548F"/></linearGradient>
      <radialGradient id={u('belly')} cx="50%" cy="80%" r="65%"><stop stopColor="#EDB477" stopOpacity=".5"/><stop offset="1" stopColor="#BD8FFF" stopOpacity="0"/></radialGradient>
      <radialGradient id={u('iris')} cx="35%" cy="26%" r="85%"><stop stopColor="#FFF3CA"/><stop offset=".42" stopColor="#FBD58D"/><stop offset="1" stopColor="#C9843C"/></radialGradient>
      <linearGradient id={u('hand')} x2=".8" y2="1"><stop stopColor="#F0DDFF"/><stop offset=".6" stopColor="#A580D5"/><stop offset="1" stopColor="#573772"/></linearGradient>
      <linearGradient id={u('tail')}><stop stopColor="#8262AB"/><stop offset="1" stopColor="#F0C98C"/></linearGradient>
    </defs>
    <ellipse className={styles.shadow} cx="81" cy="151" rx="38" ry="6" fill="#9372BE" opacity=".25"/>
    <g className={styles.satellites} fill="#F6D292"><path d="M133 36l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/><circle cx="24" cy="74" r="2"/><circle cx="128" cy="112" r="1.6"/></g>
    <g className={styles.figure}>
      <path className={styles.tail} d="M117 120C139 121 143 101 132 100C125 99 125 108 132 110" fill="none" stroke={`url(#${u('tail')})`} strokeWidth="5" strokeLinecap="round"/>
      <ellipse className={styles.footL} cx="59" cy="136" rx="13" ry="7" fill={`url(#${u('hand')})`} stroke="#CFABE6" strokeWidth="1"/>
      <ellipse className={styles.footR} cx="101" cy="136" rx="13" ry="7" fill={`url(#${u('hand')})`} stroke="#CFABE6" strokeWidth="1"/>
      <g className={styles.body}>
        <path d="M35 67C31 52 30 35 36 29C44 25 58 41 65 43C76 37 91 37 99 41C106 30 116 19 123 23C130 31 124 52 125 62C137 77 138 98 126 117C116 133 96 139 78 138C54 139 33 128 27 109C22 94 25 79 35 67Z" fill={`url(#${u('gel')})`} stroke={`url(#${u('rim')})`} strokeWidth="1.6"/>
        <path d="M38 42Q45 42 53 51M111 38L116 31L115 51" fill="none" stroke="#E4CCFF" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round"/>
        <ellipse cx="80" cy="104" rx="43" ry="30" fill={`url(#${u('belly')})`}/>
        <path d="M39 70C43 58 52 53 64 51" fill="none" stroke="#FFF" strokeWidth="3.5" strokeOpacity=".65" strokeLinecap="round"/>
        <circle cx="35" cy="80" r="2" fill="#FFF" opacity=".45"/>
        <g className={styles.face}>
          <g className={styles.brows} fill="none" stroke="#43245D" strokeWidth="2.7" strokeLinecap="round"><path d="M49 69Q56 65 63 68"/><path d="M94 68Q101 64 108 68"/></g>
          <g className={styles.openEyes}>{[57,101].map(x => <g key={x} className={styles.eye} style={{transformOrigin:`${x}px 85px`}}><ellipse cx={x} cy="85" rx="14" ry="17" fill="#342039"/><ellipse cx={x} cy="85" rx="10.5" ry="14" fill={`url(#${u('iris')})`}/><g className={styles.pupil}><ellipse cx={x+1} cy="87" rx="5.6" ry="8.8" fill="#2C2133"/><circle cx={x-3} cy="79" r="3.3" fill="#FFF6E8"/><circle cx={x+4} cy="91" r="1.2" fill="#F6DAA8"/></g></g>)}</g>
          <g className={styles.happyEyes} fill="none" stroke="#402149" strokeWidth="5" strokeLinecap="round"><path d="M46 86Q57 72 68 86"/><path d="M90 86Q101 72 112 86"/></g>
          <g className={styles.cheeks} fill="#F0B1C7" opacity=".32"><ellipse cx="43" cy="102" rx="8" ry="4"/><ellipse cx="114" cy="102" rx="8" ry="4"/></g>
          <path className={styles.mouth} d={excited ? 'M67 100Q80 121 94 100Q80 106 67 100Z' : mouths[mood] || mouths.idle} fill={excited || ['surprise','carried'].includes(mood) ? '#42213D' : 'none'} stroke="#42213D" strokeWidth="2.4" strokeLinecap="round"/>
          {excited && <path d="M75 109Q80 105 86 109" fill="none" stroke="#F0A0B8" strokeWidth="3" strokeLinecap="round"/>}
        </g>
        <path className={styles.heart} d="M78 120l2-3 2 3-2 3Z" fill="#F4D29E" opacity=".75"/>
      </g>
      <ellipse className={styles.handL} cx="26" cy="110" rx="7" ry="12" fill={`url(#${u('hand')})`} stroke="#D9B9EE" strokeWidth="1.1"/>
      <ellipse className={styles.handR} cx="134" cy="108" rx="7" ry="12" fill={`url(#${u('hand')})`} stroke="#D9B9EE" strokeWidth="1.1"/>
    </g>
  </svg>
}
