'use client'

import { useId } from 'react'
import styles from './fandu.module.css'

const mouths = {
  idle: 'M52 91 Q60 97 68 91',
  curious: 'M54 93 Q60 91 66 94',
  happy: 'M50 89 Q60 102 70 89 Q60 94 50 89Z',
  tickle: 'M48 88 Q60 106 72 88 Q60 94 48 88Z',
  highfive: 'M50 89 Q60 102 70 89 Q60 94 50 89Z',
  dance: 'M50 89 Q60 102 70 89 Q60 94 50 89Z',
  cheer: 'M50 89 Q60 102 70 89 Q60 94 50 89Z',
  surprise: 'M56 90 a4 5.5 0 1 0 8 0 a4 5.5 0 1 0 -8 0Z',
  carried: 'M57 91 a3 4 0 1 0 6 0 a3 4 0 1 0 -6 0Z',
}

/**
 * Fandu Spark: a teardrop of soft purple light with a glassy body, a curling
 * tail of light and big amber eyes. Pure SVG; every expression is animated by
 * CSS, and the pupils follow --lx / --ly (set by the parent, range -1..1).
 */
export default function Creature({ mood = 'idle' }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const u = (n) => `${n}${id}`
  return (
    <svg className={styles.creature} viewBox="0 0 120 132" data-mood={mood} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={u('body')} cx="46%" cy="34%" r="78%">
          <stop offset="0" stopColor="#d9ccff" stopOpacity=".95" />
          <stop offset=".5" stopColor="#8b7cf6" stopOpacity=".78" />
          <stop offset="1" stopColor="#4333b0" stopOpacity=".7" />
        </radialGradient>
        <radialGradient id={u('core')} cx="50%" cy="60%" r="50%">
          <stop offset="0" stopColor="#ffe2a0" stopOpacity=".55" />
          <stop offset="1" stopColor="#ffb020" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={u('rim')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0eaff" />
          <stop offset="1" stopColor="#7d6ff0" />
        </linearGradient>
        <linearGradient id={u('eye')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe19a" />
          <stop offset=".6" stopColor="#ffb020" />
          <stop offset="1" stopColor="#e58a00" />
        </linearGradient>
        <linearGradient id={u('tail')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b7cf6" stopOpacity=".9" />
          <stop offset="1" stopColor="#ffbd58" />
        </linearGradient>
      </defs>

      <ellipse className={styles.ground} cx="60" cy="122" rx="30" ry="5" fill="#6c5ce7" opacity=".4" />

      <g className={styles.figure}>
        {/* tail of light */}
        <g className={styles.tail}>
          <path d="M82 100 C102 100 110 114 99 121 C94 124 89 120 92 116" fill="none" stroke={`url(#${u('tail')})`} strokeWidth="5" strokeLinecap="round" />
          <path className={styles.twinkle} d="M92 112 l1.6 3.4 3.4 1.6 -3.4 1.6 -1.6 3.4 -1.6 -3.4 -3.4 -1.6 3.4 -1.6Z" fill="#ffd27a" />
        </g>

        <g className={styles.body}>
          {/* glass teardrop */}
          <path
            d="M60 8 C62 22 74 28 85 43 C98 60 99 86 85 101 C77 110 67 114 60 114 C53 114 43 110 35 101 C21 86 22 60 35 43 C46 28 58 22 60 8Z"
            fill={`url(#${u('body')})`}
            stroke={`url(#${u('rim')})`}
            strokeWidth="1.6"
          />
          <ellipse cx="60" cy="86" rx="28" ry="22" fill={`url(#${u('core')})`} />
          <path d="M38 52 C42 42 50 36 58 33" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" />
          <circle cx="36" cy="60" r="1.6" fill="#fff" fillOpacity=".5" />

          {/* spark tuft */}
          <path className={styles.tuft} d="M60 -2 l2.6 7 7 2.6 -7 2.6 -2.6 7 -2.6 -7 -7 -2.6 7 -2.6Z" fill="#ffd27a" />

          {/* face */}
          <g className={styles.face}>
            <g className={styles.cheeks} fill="#e9a8ff" fillOpacity=".35">
              <ellipse cx="38" cy="84" rx="5" ry="3" />
              <ellipse cx="82" cy="84" rx="5" ry="3" />
            </g>

            <g className={styles.eyesOpen}>
              {[46, 74].map((x, i) => (
                <g key={x} className={`${styles.eye} ${i === 0 ? styles.eyeL : styles.eyeR}`} style={{ transformOrigin: `${x}px 70px` }}>
                  <ellipse cx={x} cy="70" rx="9" ry="11" fill={`url(#${u('eye')})`} />
                  <g className={styles.pupil}>
                    <ellipse cx={x} cy="71" rx="3.6" ry="5.4" fill="#2a1a05" />
                    <circle cx={x - 2} cy="66.5" r="1.9" fill="#fff" />
                  </g>
                </g>
              ))}
            </g>

            <g className={styles.eyesHappy} fill="none" stroke="#ffb020" strokeWidth="4" strokeLinecap="round">
              <path d="M38 72 Q46 62 54 72" />
              <path d="M66 72 Q74 62 82 72" />
            </g>

            <path className={styles.mouth} d={mouths[mood] || mouths.idle} fill={mood === 'idle' || mood === 'curious' ? 'none' : '#3a1f6e'} stroke="#2a1a05" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>

        {/* arms */}
        <ellipse className={styles.armL} cx="23" cy="92" rx="5.5" ry="11" fill="#cfc4ff" fillOpacity=".92" stroke="#fff" strokeOpacity=".7" />
        <ellipse className={styles.armR} cx="97" cy="92" rx="5.5" ry="11" fill="#cfc4ff" fillOpacity=".92" stroke="#fff" strokeOpacity=".7" />

        <g className={styles.orbit} fill="#ffd27a">
          <circle cx="16" cy="40" r="2" />
          <circle cx="104" cy="30" r="1.6" />
          <circle cx="98" cy="62" r="1.2" />
        </g>
      </g>
    </svg>
  )
}
