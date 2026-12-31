import { apps } from '../../data/apps.js'
import { projects } from '../../data/projects.js'
import { services } from '../../data/services.js'

const sections = {
  'selected-work': ['Real work', 'Explore the systems we’ve delivered. Choose a folder to open a project.'],
  'our-apps': ['Try our apps', 'Drag the gallery or use its arrows to explore our Android apps.'],
  'app-library': ['The app collection', 'Search by name or choose a category, then open an app to see more.'],
  'ai-projects': ['Business projects', 'See the work behind these systems. “Inside the project” opens the details.'],
  'home-services': ['What can we build?', 'Explore websites, workflows, assistants and mobile apps here.'],
  'how-we-work': ['From idea to launch', 'These are the steps we work through with you, from the brief to the handover.'],
  'start-project': ['Your next project', 'Choose what you want to build, then start a conversation with the team.'],
  'shipped-heading': ['A little studio snapshot', 'These figures come from our app, category, project and service data.'],
}

export function explainTarget({ href = '', label = '', sectionId = '', group = '', tag = '', heading = '', summary = '' }) {
  const text = label.replace(/\s+/g,' ').trim()
  if (href) {
    let url
    try { url = new URL(href,'https://aikafanda.com') } catch { return null }
    if (!['https:','http:','mailto:'].includes(url.protocol)) return null
    if (url.hostname === 'play.google.com') {
      const app = apps.find(item => item.packageId === url.searchParams.get('id'))
      return app ? { title: app.short, text: 'This opens its Google Play listing, where you can check the details and install it.' } : null
    }
    if (url.protocol === 'mailto:') return { title: 'Write to the team', text: 'This opens your email app so you can send the team your idea.' }
    if (url.hostname === 'wa.me') return { title: 'Talk on WhatsApp', text: 'Start a conversation with the team about a similar project.' }
    if (url.origin !== 'https://aikafanda.com') return null
    const slug = url.hash.slice(1)
    const app = apps.find(item => item.slug === slug)
    if (app) return { title: app.short, text: app.tagline }
    const project = projects.find(item => item.slug === slug)
    if (project) return { title: project.short || project.name, text: project.tagline }
    const service = services.find(item => item.slug === slug || item.slug === url.searchParams.get('service'))
    if (url.pathname === '/contact') return { title: 'Let’s make a plan', text: service ? `Tell us about your ${service.title.toLowerCase()} project here. You choose what to share.` : 'Share your idea, the service you need and a little about your project. The team will take it from there.' }
    if (service) return { title: service.title, text: service.short }
    if (sections[slug]) return { title: sections[slug][0], text: sections[slug][1] }
    const pages = { '/services': ['Explore our services','Find out what we build and what’s included in each service.'], '/products': ['Made by our studio','Explore our apps and the business systems we’ve built.'], '/about': ['Meet the studio','Learn about the studio, its approach and the work behind this website.'], '/blog': ['Something to read','Explore our articles, guides and notes from the studio.'] }
    if (pages[url.pathname]) return { title: pages[url.pathname][0], text: pages[url.pathname][1] }
    if (url.pathname.startsWith('/blog/')) return { title: 'Open the article', text: 'Read the full story, with its sources, images and related posts where available.' }
    return null
  }
  if (/filter apps/i.test(group)) return { title: text.replace(/\s*\d+$/,''), text: 'Choose this category to narrow the app collection. Use All to see everything again.' }
  if (/^(previous|next) (featured )?app$/i.test(text)) return { title: 'Explore another app', text: 'Move through the app gallery. The app preview and its Google Play link update together.' }
  if (/business projects/i.test(group)) return { title: 'Open a project folder', text: 'Choose this folder to see its project preview and a link to the full showcase.' }
  if (/choose a service to preview/i.test(group)) return { title: 'Explore this service', text: 'Choose a service to transform the animated preview. Services has the details of what we can build.' }
  if (/choose what to build/i.test(group)) {
    const service = services.find(item => text.includes(item.title))
    if (service) return { title: service.title, text: 'Choose this to see a matching build preview and start planning that kind of project.' }
  }
  if (tag === 'SUMMARY') return { title: 'Take a closer look', text: 'Open this to see the full details. You can close it again when you’re done.' }
  if (sections[sectionId]) return { title: sections[sectionId][0], text: sections[sectionId][1] }
  // Any other section or card: describe it with its own heading and opening line.
  const title = heading.replace(/\s+/g,' ').trim()
  if (!title) return null
  const line = summary.replace(/\s+/g,' ').trim()
  return { title: clip(title,70), text: line ? clip(line,110) : 'Have a look around this part.' }
}

function clip(value,max) {
  if (value.length <= max) return value
  return value.slice(0,max).replace(/\s+\S*$/,'') + '…'
}

export function overlaps(a,b,pad = 0) {
  return a.x < b.right + pad && a.x + a.width > b.left - pad && a.y < b.bottom + pad && a.y + a.height > b.top - pad
}
