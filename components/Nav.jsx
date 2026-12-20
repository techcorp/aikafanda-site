'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { nav } from '@/data/site'
import { onNavClick } from './pageTransitionBus'
import styles from './Nav.module.css'

const EASE = 'cubic-bezier(0.22,1,0.36,1)'

const Arrow = ({ className }) => (
  <svg className={className} width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path d="M2 6h8M6.5 2.5L10 6l-3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export default function Nav() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const bar = useRef(null)

  const isActive = useCallback((href) => (href === '/' ? pathname === '/' : pathname.startsWith(href)), [pathname])

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 16)
      const max = document.documentElement.scrollHeight - window.innerHeight
      if (bar.current) {
        bar.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`
        bar.current.dataset.on = y > 16 ? '1' : '0'
      }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [pathname])

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    if (open) window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const solid = scrolled || open
  const sheetTop = scrolled ? 57 : 73

  return (
    <header className={`${styles.header} fixed inset-x-0 top-0 z-50`}>
      <div
        className={`relative border-b ${solid ? 'border-line bg-void/75 backdrop-blur-xl' : 'border-transparent bg-transparent'}`}
        style={{ transition: `all 400ms ${EASE}` }}
      >
        <div className="shell">
          <div
            className={`flex items-center justify-between ${scrolled ? 'h-14' : 'h-[72px]'}`}
            style={{ transition: `height 400ms ${EASE}` }}
          >
            <Link href="/" className={styles.logo} aria-label="AI ka Fanda — home" onClick={(e) => onNavClick(e, '/', pathname)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-mark.webp" alt="" width={48} height={30} className={styles.mark} />
              <span className={styles.word}>AI ka Fanda</span>
            </Link>

            <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
              {nav.map((item) => {
                const active = isActive(item.href)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`${styles.link} ${active ? styles.linkActive : ''}`}
                    onClick={(e) => onNavClick(e, item.href, pathname)}
                  >
                    {item.label}
                    <i className={styles.dot} aria-hidden="true" />
                  </Link>
                )
              })}
            </nav>

            <div className="flex items-center gap-2">
              <Link
                href="/contact"
                className={`btn-signal ${styles.cta} hidden !py-2 !text-[13px] sm:inline-flex`}
                onClick={(e) => onNavClick(e, '/contact', pathname)}
              >
                Let’s talk
                <Arrow className={styles.ctaArrow} />
              </Link>
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-label={open ? 'Close menu' : 'Open menu'}
                className={`${styles.burger} ${open ? styles.burgerOpen : ''} grid lg:hidden`}
              >
                <span className="relative block h-3 w-4">
                  <span
                    className="absolute left-0 block h-px w-4 bg-current"
                    style={{ top: open ? '6px' : '1px', transform: open ? 'rotate(45deg)' : 'none', transition: `all 350ms ${EASE}` }}
                  />
                  <span
                    className="absolute left-0 block h-px bg-current"
                    style={{ top: '6px', width: open ? 0 : 10, opacity: open ? 0 : 1, transition: `all 250ms ${EASE}` }}
                  />
                  <span
                    className="absolute left-0 block h-px w-4 bg-current"
                    style={{ top: open ? '6px' : '11px', transform: open ? 'rotate(-45deg)' : 'none', transition: `all 350ms ${EASE}` }}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>
        <div ref={bar} className={styles.progress} aria-hidden="true" data-on="0" />
      </div>

      {/* Mobile sheet */}
      <div
        className={`${styles.sheet} lg:hidden`}
        style={{
          top: sheetTop,
          transform: open ? 'scaleY(1)' : 'scaleY(0)',
          opacity: open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
          transition: `transform 450ms ${EASE}, opacity 250ms, top 400ms ${EASE}`,
        }}
      >
        <nav className="shell relative flex flex-col py-3" aria-label="Mobile">
          {nav.map((item, i) => {
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                tabIndex={open ? 0 : -1}
                aria-current={active ? 'page' : undefined}
                className={`${styles.mLink} ${active ? styles.mLinkActive : ''}`}
                style={{
                  opacity: open ? 1 : 0,
                  transform: open ? 'none' : 'translateY(10px)',
                  transition: `opacity 400ms ${EASE} ${open ? 80 + i * 45 : 0}ms, transform 400ms ${EASE} ${open ? 80 + i * 45 : 0}ms, color .3s, padding .4s ${EASE}`,
                }}
              >
                <span className={styles.mNum}>{String(i + 1).padStart(2, '0')}</span>
                {item.label}
                <Arrow className={styles.mArrow} />
              </Link>
            )
          })}
          <Link href="/contact" tabIndex={open ? 0 : -1} className={`btn-signal ${styles.cta} mt-5`}>
            Let’s talk
            <Arrow className={styles.ctaArrow} />
          </Link>
        </nav>
      </div>
    </header>
  )
}
