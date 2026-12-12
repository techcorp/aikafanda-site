// Fandu's guided answers. Everything here is read from the site's own data
// files, so counts and names stay correct as apps, projects and services change.
import { apps, appCategories } from '../../data/apps.js'
import { projects } from '../../data/projects.js'
import { services } from '../../data/services.js'

const SITE_EMAIL = 'support@aikafanda.com'

export function pageName(pathname = '/') {
  const p = pathname.replace(/\/+$/, '') || '/'
  if (p === '/') return 'Home'
  if (p.startsWith('/services')) return 'Services'
  if (p.startsWith('/products')) return 'Products'
  if (p.startsWith('/about')) return 'About'
  if (p.startsWith('/contact')) return 'Contact'
  if (p === '/blog') return 'Blog'
  if (p.startsWith('/blog/')) return 'a blog post'
  return 'this page'
}

const on = (pathname, prefix) => (pathname.replace(/\/+$/, '') || '/').startsWith(prefix)

export function getStats() {
  return {
    apps: apps.length,
    liveApps: apps.filter((a) => a.status === 'live').length,
    categories: appCategories.filter((c) => c !== 'All').length,
    projects: projects.length,
    services: services.length,
  }
}

/** The five guided choices, with answers tuned to the page the visitor is on. */
export function buildGuide(pathname = '/') {
  const st = getStats()
  const web = services.find((s) => s.slug === 'websites')
  const feat = apps.filter((a) => a.featured).slice(0, 3)
  const here = (cond, text) => (cond ? `${text} ` : '')

  return [
    {
      id: 'website',
      label: 'I need a website.',
      text:
        here(on(pathname, '/services'), 'You are already on Services, and the Websites section is on this page.') +
        `${web.short} Here is what we typically deliver: ${web.deliverables.slice(0, 3).join('; ')}.`,
      links: [
        { label: 'Tell us about your website', href: '/contact?service=websites' },
        { label: 'Websites & web apps', href: '/services#websites' },
      ],
    },
    {
      id: 'apps',
      label: 'Explore your apps.',
      text:
        here(on(pathname, '/products'), 'You are already on Products, and the app library is on this page.') +
        `We have published ${st.apps} Android apps, ${st.liveApps} of them live, across ${st.categories} categories.` +
        (feat.length ? ` A few to start with: ${feat.map((a) => a.short).join(', ')}.` : ''),
      links: [
        { label: `All ${st.apps} apps`, href: '/products#app-library' },
        ...feat.map((a) => ({ label: a.short, href: `/products#${a.slug}` })),
      ],
    },
    {
      id: 'services',
      label: 'What services do you offer?',
      text:
        here(on(pathname, '/services'), 'You are already on Services.') +
        `We offer ${st.services} services: ${services.map((s) => s.title).join(', ')}.`,
      links: services.map((s) => ({ label: s.title, href: `/services#${s.slug}` })),
    },
    {
      id: 'projects',
      label: 'Show me your projects.',
      text:
        here(on(pathname, '/products'), 'You are already on Products, and the project section is on this page.') +
        `We have ${st.projects} business projects so far: ${projects.map((p) => p.short || p.name).join(', ')}.`,
      links: [
        ...projects.map((p) => ({ label: p.short || p.name, href: `/products#${p.slug}` })),
        { label: 'All projects', href: '/products#ai-projects' },
      ],
    },
    {
      id: 'contact',
      label: 'Contact the team.',
      text: on(pathname, '/contact')
        ? `You are already on the contact page, and the form is right here. You can also write to ${SITE_EMAIL}.`
        : `The quickest route is the contact form, where you can pick a service and describe your idea. You can also write to ${SITE_EMAIL}.`,
      links: [
        ...(on(pathname, '/contact') ? [] : [{ label: 'Open the contact form', href: '/contact' }]),
        { label: SITE_EMAIL, href: `mailto:${SITE_EMAIL}` },
      ],
    },
  ]
}
