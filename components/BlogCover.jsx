'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Article image with a graceful fallback. Remote Blogger images can be missing,
 * deleted or blocked, so a broken image falls back to a quiet typographic cover
 * (or to nothing, for places where an empty frame would look wrong).
 */
export default function BlogCover({ src, title = '', className = '', frameClass = '', eager = false, hideOnError = false }) {
  const [bad, setBad] = useState(false)
  const ref = useRef(null)

  // An image can fail before React hydrates; catch that case too.
  useEffect(() => {
    const el = ref.current
    if (el && el.complete && el.naturalWidth === 0) setBad(true)
  }, [src])

  if (!src || bad) {
    if (hideOnError) return null
    const letter = (title.trim()[0] || '·').toUpperCase()
    const fallback = (
      <span className={`rr-cover-fallback ${className}`} aria-hidden="true">
        <i>{letter}</i>
      </span>
    )
    return frameClass ? <div className={frameClass}>{fallback}</div> : fallback
  }

  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={src}
      alt=""
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setBad(true)}
      className={className}
    />
  )
  return frameClass ? <div className={frameClass}>{img}</div> : img
}
