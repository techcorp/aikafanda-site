'use client'

import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Check } from '@/components/UI'
import styles from './ContactStudio.module.css'

/* ------------------------------------------------------------------ data -- */

const serviceOptions = ['Website', 'Automation', 'Chatbot', 'Mobile app', 'Something else']
// Same names the rest of the site links with: /contact?service=<slug>
const serviceBySlug = { websites: 'Website', automation: 'Automation', chatbots: 'Chatbot', 'mobile-apps': 'Mobile app' }
// Mid-range brackets; PKR figures track USD at roughly Rs 280 = $1.
const budgetRanges = {
  USD: ['Under $300', '$300 – $1,000', '$1,000 – $2,500', '$2,500+'],
  PKR: ['Under Rs 80k', 'Rs 80k – 3 Lac', 'Rs 3 – 7 Lac', 'Rs 7 Lac+'],
}
const NOT_SURE = 'Not sure yet'
const CUSTOM = 'Custom amount'

const glyphs = {
  Website: <path d="M3 5.5A1.5 1.5 0 014.5 4h15A1.5 1.5 0 0121 5.5v13a1.5 1.5 0 01-1.5 1.5h-15A1.5 1.5 0 013 18.5v-13zM3 9h18" />,
  Automation: <path d="M4 12a8 8 0 0113.7-5.6L20 4v6h-6l2.3-2.3A5.5 5.5 0 006.5 12M20 12a8 8 0 01-13.7 5.6L4 20v-6h6l-2.3 2.3A5.5 5.5 0 0017.5 12" />,
  Chatbot: <path d="M4 5.5A1.5 1.5 0 015.5 4h13A1.5 1.5 0 0120 5.5v9a1.5 1.5 0 01-1.5 1.5H10l-4.5 4v-4H5.5A1.5 1.5 0 014 14.5v-9z" />,
  'Mobile app': <path d="M8 3h8a1.5 1.5 0 011.5 1.5v15A1.5 1.5 0 0116 21H8a1.5 1.5 0 01-1.5-1.5v-15A1.5 1.5 0 018 3zM11 18h2" />,
  'Something else': <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3zM18 16l.8 2.2L21 19l-2.2.8L18 22l-.8-2.2L15 19l2.2-.8L18 16z" />,
  You: <path d="M12 12a4 4 0 100-8 4 4 0 000 8zM4.5 20a7.5 7.5 0 0115 0" />,
  Budget: <path d="M12 3v18M16 7.5C16 6 14.2 5 12 5s-4 1-4 2.8c0 4.4 8 2.2 8 6.6C16 16.2 14.2 17 12 17s-4-.9-4-2.5" />,
}

function Glyph({ name }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {glyphs[name]}
    </svg>
  )
}

const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

/* ----------------------------------------------------------------- scene -- */

function Scene({ service, budgetShort, name, email, message, ready, sent, pulses }) {
  const ref = useRef(null)
  const raf = useRef(0)
  const [live, setLive] = useState(false)

  // Ambient light only moves while the scene is on screen and the tab is visible.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let on = false
    const sync = () => setLive(on && !document.hidden)
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting
      sync()
    })
    io.observe(el)
    document.addEventListener('visibilitychange', sync)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', sync)
      cancelAnimationFrame(raf.current)
    }
  }, [])

  const onMove = useCallback((e) => {
    if (e.pointerType === 'touch') return
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(() => {
      el.style.setProperty('--ry', `${((px - 0.5) * 8).toFixed(2)}deg`)
      el.style.setProperty('--rx', `${((0.5 - py) * 6).toFixed(2)}deg`)
      el.style.setProperty('--lx', `${(px * 100).toFixed(1)}%`)
      el.style.setProperty('--ly', `${(py * 100).toFixed(1)}%`)
    })
  }, [])
  const onLeave = useCallback(() => {
    const el = ref.current
    if (!el) return
    cancelAnimationFrame(raf.current)
    el.style.setProperty('--ry', '0deg')
    el.style.setProperty('--rx', '0deg')
  }, [])

  const idea = message.trim()
  const fill = Math.min(1, idea.length / 260)
  const bars = [0.92, 0.78, 0.86, 0.55].map((w, i) => Math.max(0, Math.min(1, fill * 4 - i)) * w)
  const from = name.trim() || (email.trim() ? email.trim() : 'Your name')

  // Light paths: input node → brief sheet; sheet → inbox.
  const paths = [
    { id: 'service', d: 'M34.5 15.4 C40 15.4 38 24 43 24' },
    { id: 'budget', d: 'M34.5 43.5 C39 43.5 39 43.5 43 43.5' },
    { id: 'you', d: 'M34.5 71.6 C40 71.6 38 62 43 62' },
    { id: 'out', d: 'M70 70 L70 86.5' },
  ]

  return (
    <div
      ref={ref}
      className={`${styles.scene} ${live ? styles.live : ''} ${sent ? styles.sent : ''}`}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      aria-hidden="true"
    >
      <div className={styles.tilt}>
        <div className={styles.floor} />

        <svg className={styles.paths} viewBox="0 0 100 86" preserveAspectRatio="none">
          <defs>
            <linearGradient id="cwGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#6c5ce7" stopOpacity="0" />
              <stop offset=".6" stopColor="#c6bfff" />
              <stop offset="1" stopColor="#ffbd58" />
            </linearGradient>
          </defs>
          {paths.map((p) => (
            <path key={`b-${p.id}`} className={styles.base} d={p.d} />
          ))}
          {paths.map((p) => (
            <path key={`f-${p.id}`} className={styles.flow} d={p.d} pathLength="100" />
          ))}
          {paths.map((p) =>
            pulses[p.id] ? <path key={`p-${p.id}-${pulses[p.id]}`} className={styles.pulse} d={p.d} pathLength="100" /> : null,
          )}
        </svg>

        <div className={`${styles.node} ${styles.n1}`} data-hit={Boolean(pulses.service)} key={`s${pulses.service}`}>
          <span className={styles.glyph}>
            <Glyph name={service} />
          </span>
          <span className={styles.nodeText}>
            <span className={styles.nodeCap}>You need</span>
            <span className={styles.nodeVal}>{service}</span>
          </span>
        </div>
        <div className={`${styles.node} ${styles.n2}`}>
          <span className={styles.glyph}>
            <Glyph name="Budget" />
          </span>
          <span className={styles.nodeText}>
            <span className={styles.nodeCap}>Budget</span>
            <span className={styles.nodeVal}>{budgetShort}</span>
          </span>
        </div>
        <div className={`${styles.node} ${styles.n3}`}>
          <span className={styles.glyph}>
            <Glyph name="You" />
          </span>
          <span className={styles.nodeText}>
            <span className={styles.nodeCap}>From</span>
            <span className={styles.nodeVal}>{from}</span>
          </span>
        </div>

        <div className={styles.sheet}>
          <div className={styles.sheetHead}>
            <span>Your brief</span>
            <b>
              {ready}/3
            </b>
          </div>
          <p className={styles.idea} data-empty={!idea}>
            {idea ? idea.slice(0, 120) : 'Your idea starts here'}
            {!sent && <span className={styles.caret} />}
          </p>
          <div className={styles.lines}>
            {bars.map((w, i) => (
              <span key={i} className={styles.line}>
                <i style={{ width: `${Math.round(w * 100)}%` }} />
              </span>
            ))}
          </div>
          <div className={styles.ticks}>
            <span data-on={Boolean(name.trim())}>Name</span>
            <span data-on={isEmail(email)}>Email</span>
            <span data-on={idea.length > 9}>Idea</span>
          </div>
          <div className={styles.stamp}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
            Brief sent
            <small>We reply within 24 hours</small>
          </div>
        </div>

        <div className={styles.inbox}>
          <span>Our inbox</span>
          <b>{sent ? 'Received' : '< 24h reply'}</b>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ form -- */

function Pills({ name, options, value, onChange, tone, legend }) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={legend}>
      {options.map((o) => {
        const on = value === o
        return (
          <label key={o} className={`ct-pill ct-pill-${tone} ${on ? 'is-on' : ''}`}>
            <input type="radio" name={name} value={o} checked={on} onChange={() => onChange(o)} className="sr-only" />
            <span className="ct-pill-check" aria-hidden="true">
              <Check className="h-3 w-3" />
            </span>
            {o}
          </label>
        )
      })}
    </div>
  )
}

export default function ContactStudio({ email }) {
  const uid = useId()
  const id = (k) => `${uid}-${k}`

  const [state, setState] = useState('idle') // idle | sending | sent | error
  const [serverError, setServerError] = useState('')
  const [errors, setErrors] = useState({})
  const [service, setService] = useState(serviceOptions[0])
  const [currency, setCurrency] = useState('PKR')
  const [budget, setBudget] = useState(budgetRanges.PKR[1])
  const [customBudget, setCustomBudget] = useState('')
  const [vals, setVals] = useState({ name: '', email: '', company: '', message: '' })
  const [pulses, setPulses] = useState({})
  const formRef = useRef(null)
  const doneRef = useRef(null)
  const alertRef = useRef(null)
  const ideaTimer = useRef(0)
  const mounted = useRef(false)

  const pulse = (key) => setPulses((p) => ({ ...p, [key]: (p[key] || 0) + 1 }))

  // /contact?service=websites|automation|chatbots|mobile-apps
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('service')
    if (Object.hasOwn(serviceBySlug, requested)) setService(serviceBySlug[requested])
    mounted.current = true
  }, [])

  useEffect(() => () => clearTimeout(ideaTimer.current), [])

  const budgetOptions = [...budgetRanges[currency], NOT_SURE, CUSTOM]
  const budgetValue =
    budget === CUSTOM
      ? customBudget.trim()
        ? `${currency} ${customBudget.trim()} (custom)`
        : `Custom (${currency}, amount not given)`
      : budget
  const budgetShort = budget === CUSTOM ? (customBudget.trim() ? `${currency === 'PKR' ? 'Rs' : '$'} ${customBudget.trim()}` : 'Custom') : budget.replace(/ – /g, '–')

  const ready = [vals.name.trim(), isEmail(vals.email), vals.message.trim().length > 9].filter(Boolean).length

  const set = (k) => (e) => {
    const value = e.target.value
    setVals((v) => ({ ...v, [k]: value }))
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }))
    if (k === 'message') {
      clearTimeout(ideaTimer.current)
      ideaTimer.current = setTimeout(() => pulse('out'), 500) // light travels on toward the inbox once typing settles
    }
  }

  function pickService(s) {
    setService(s)
    if (mounted.current) pulse('service')
  }
  function pickBudget(b) {
    setBudget(b)
    pulse('budget')
  }
  // Switching currency keeps the same bracket position.
  function pickCurrency(c) {
    if (c === currency) return
    const i = budgetRanges[currency].indexOf(budget)
    if (i !== -1) setBudget(budgetRanges[c][i])
    setCurrency(c)
    pulse('budget')
  }

  function validate() {
    const e = {}
    if (!vals.name.trim()) e.name = 'Tell us your name so we know who to reply to.'
    if (!vals.email.trim()) e.email = 'Add the email address we should reply to.'
    else if (!isEmail(vals.email)) e.email = 'That email address does not look right. Check for a typo.'
    if (!vals.message.trim()) e.message = 'Write a line or two about what you are building.'
    return e
  }

  async function onSubmit(ev) {
    ev.preventDefault()
    if (state === 'sending') return
    const e = validate()
    setErrors(e)
    setServerError('')
    const firstBad = ['name', 'email', 'message'].find((k) => e[k])
    if (firstBad) {
      setState('idle')
      formRef.current?.querySelector(`#${CSS.escape(id(firstBad))}`)?.focus()
      return
    }

    setState('sending')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: vals.name,
          email: vals.email,
          company: vals.company,
          service,
          budget: budgetValue,
          message: vals.message,
          website: formRef.current?.elements.website?.value || '', // honeypot
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json.ok) throw new Error(json.error || 'That did not go through.')
      pulse('out')
      setState('sent') // only after the server has confirmed
      requestAnimationFrame(() => doneRef.current?.focus())
    } catch (err) {
      setState('error')
      setServerError(err instanceof TypeError ? 'We could not reach the server. Check your connection and try again.' : err.message)
      requestAnimationFrame(() => alertRef.current?.focus())
    }
  }

  function reset() {
    setVals({ name: '', email: '', company: '', message: '' })
    setErrors({})
    setServerError('')
    setPulses({})
    setState('idle')
  }

  const sending = state === 'sending'
  const describe = (k) => (errors[k] ? id(`${k}-err`) : undefined)

  return (
    <section className={styles.hero} aria-labelledby={id('title')}>
      <div className={styles.atmosphere} aria-hidden="true" />
      <div className="shell">
        <div className={styles.layout}>
          <div className={styles.copy}>
            <p className={styles.eyebrow}>Contact</p>
            <h1 id={id('title')} className={styles.title}>
              Let’s build <em>something.</em>
            </h1>
            <p className={styles.lead}>
              Tell us what you need and roughly when. If we are not the right fit, we will say so and point you somewhere better.
            </p>
            <Scene
              service={service}
              budgetShort={budgetShort}
              name={vals.name}
              email={vals.email}
              message={vals.message}
              ready={ready}
              sent={state === 'sent'}
              pulses={pulses}
            />
          </div>

          <div className={styles.form}>
            {state === 'sent' ? (
              <div ref={doneRef} tabIndex={-1} className={styles.done} role="status">
                <span className={styles.tick}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                </span>
                <h3>Message sent</h3>
                <p>We read every message ourselves and reply within 24 hours. Check your inbox, and your spam folder just in case.</p>
                <button type="button" onClick={reset} className="btn-ghost mt-7">
                  Send another
                </button>
              </div>
            ) : (
              <form ref={formRef} onSubmit={onSubmit} noValidate aria-label="Project enquiry">
                <h2 className={styles.formHead}>
                  Start with <em>a few lines</em>
                </h2>
                <p className={styles.formSub}>Choose a service and tell us about the idea. Watch the brief take shape.</p>

                <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

                <div className={`${styles.grid2} ${styles.row}`}>
                  <div>
                    <label htmlFor={id('name')} className={styles.lab}>
                      Name <span className={styles.req} aria-hidden="true">*</span>
                    </label>
                    <input
                      id={id('name')}
                      className={`field ${styles.input}`}
                      name="name"
                      value={vals.name}
                      onChange={set('name')}
                      autoComplete="name"
                      required
                      aria-required="true"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={describe('name')}
                    />
                    {errors.name && (
                      <p id={id('name-err')} className={styles.err}>
                        {errors.name}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor={id('email')} className={styles.lab}>
                      Email <span className={styles.req} aria-hidden="true">*</span>
                    </label>
                    <input
                      id={id('email')}
                      className={`field ${styles.input}`}
                      type="email"
                      name="email"
                      value={vals.email}
                      onChange={set('email')}
                      autoComplete="email"
                      inputMode="email"
                      required
                      aria-required="true"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={describe('email')}
                    />
                    {errors.email && (
                      <p id={id('email-err')} className={styles.err}>
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className={styles.row}>
                  <label htmlFor={id('company')} className={styles.lab}>
                    Company <span className={styles.opt}>(optional)</span>
                  </label>
                  <input id={id('company')} className="field" name="company" value={vals.company} onChange={set('company')} autoComplete="organization" />
                </div>

                <fieldset className={styles.fieldset}>
                  <legend className={styles.lab}>What do you need?</legend>
                  <Pills name="service" options={serviceOptions} value={service} onChange={pickService} tone="indigo" legend="Service" />
                </fieldset>

                <div role="group" aria-labelledby={id('budget')} className={styles.fieldset}>
                  <div className={styles.budgetHead}>
                    <span id={id('budget')} className={styles.lab}>
                      Budget <span className={styles.opt}>(optional)</span>
                    </span>
                    <div className={styles.currency} role="radiogroup" aria-label="Currency">
                      {['PKR', 'USD'].map((c) => (
                        <button key={c} type="button" role="radio" aria-checked={currency === c} onClick={() => pickCurrency(c)}>
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                  <Pills name="budgetChoice" options={budgetOptions} value={budget} onChange={pickBudget} tone="amber" legend="Budget range" />
                  {budget === CUSTOM && (
                    <div className={styles.custom}>
                      <span aria-hidden="true">{currency === 'PKR' ? 'Rs' : '$'}</span>
                      <input
                        name="customBudget"
                        aria-label={`Custom budget in ${currency}`}
                        value={customBudget}
                        onChange={(e) => setCustomBudget(e.target.value)}
                        maxLength={40}
                        inputMode="decimal"
                        autoFocus
                        placeholder={currency === 'PKR' ? 'e.g. 1,50,000' : 'e.g. 750'}
                      />
                    </div>
                  )}
                </div>

                <div className={styles.row}>
                  <label htmlFor={id('message')} className={styles.lab}>
                    Your idea <span className={styles.req} aria-hidden="true">*</span>
                    <span className={styles.count} aria-hidden="true">
                      {vals.message.length} / 4000
                    </span>
                  </label>
                  <textarea
                    id={id('message')}
                    name="message"
                    rows={5}
                    maxLength={4000}
                    value={vals.message}
                    onChange={set('message')}
                    className={`field resize-y ${styles.input}`}
                    placeholder="What are you building, and when do you need it live?"
                    required
                    aria-required="true"
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={describe('message')}
                  />
                  {errors.message && (
                    <p id={id('message-err')} className={styles.err}>
                      {errors.message}
                    </p>
                  )}
                </div>

                {state === 'error' && (
                  <div ref={alertRef} tabIndex={-1} role="alert" className={styles.alert}>
                    {serverError} Your message is still here. You can try again, or email us at <a href={`mailto:${email}`}>{email}</a>.
                  </div>
                )}

                <button type="submit" disabled={sending} aria-disabled={sending} className={`btn-signal ${styles.send} disabled:opacity-60`}>
                  {sending ? (
                    <>
                      <span className={styles.spin} aria-hidden="true" />
                      Sending
                    </>
                  ) : (
                    'Send message'
                  )}
                </button>
                <p className={styles.note}>We only use your details to reply. No lists, no sharing.</p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
