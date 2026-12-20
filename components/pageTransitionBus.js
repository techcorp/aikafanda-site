// Tiny bridge between the navbar (which starts a transition) and <PageTransition/> (which plays it).
let handler = null

export function registerTransition(fn) {
  handler = fn
  return () => {
    if (handler === fn) handler = null
  }
}

// Desktop-only: fine pointer, wide screen, motion allowed.
export function canTransition() {
  if (typeof window === 'undefined' || !handler) return false
  const mq = (q) => window.matchMedia(q).matches
  return mq('(hover: hover) and (pointer: fine)') && window.innerWidth >= 1024 && !mq('(prefers-reduced-motion: reduce)')
}

// Returns true when the transition took over the navigation.
export function startTransition(href, x, y) {
  return canTransition() ? handler(href, x, y) : false
}

// Click handler for internal links: plain left-click only, never for the page we are already on.
export function onNavClick(e, href, currentPath) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const path = href.split('#')[0].split('?')[0] || '/'
  if (path === currentPath) return
  if (startTransition(href, e.clientX, e.clientY)) e.preventDefault()
}
