import './globals.css'
import localFont from 'next/font/local'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import SmoothScroll from '@/components/SmoothScroll'
import Cursor from '@/components/Cursor'
import GravityStarsBackground from '@/components/GravityStars'
import AdblockWall from '@/components/AdblockWall'
import Fandu from '@/components/fandu/Fandu'
import PageTransition from '@/components/PageTransition'
import { site } from '@/data/site'

// Self-hosted (variable, latin) so builds don't depend on fetching Google Fonts.
const display = localFont({ src: './fonts/space-grotesk-latin-wght-normal.woff2', weight: '300 700', variable: '--font-display', display: 'swap' })
const body = localFont({ src: './fonts/inter-latin-wght-normal.woff2', weight: '100 900', variable: '--font-body', display: 'swap' })
const mono = localFont({ src: './fonts/jetbrains-mono-latin-wght-normal.woff2', weight: '100 800', variable: '--font-mono', display: 'swap' })

export const metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — AI-first studio | Vibe coding & production intelligence`,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  keywords: [
    'AI agency Pakistan',
    'AI website development',
    'AI automation',
    'AI chatbots',
    'Android app development Pakistan',
    'vibe coding',
  ],
  authors: [{ name: site.founder }],
  openGraph: {
    type: 'website',
    url: site.url,
    siteName: site.name,
    title: `${site.name} — AI-first studio`,
    description: site.description,
    locale: 'en_US',
    images: [{ url: '/aikafanda-logo.webp', width: 1536, height: 1024, alt: site.name }],
  },
  twitter: { card: 'summary_large_image', title: site.name, description: site.description, images: ['/aikafanda-logo.webp'] },
  robots: { index: true, follow: true },
  icons: {
    icon: [
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/icon-192.png',
  },
}

export const viewport = {
  themeColor: '#0B0B0F',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

const orgSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: site.name,
  legalName: site.legalName,
  url: site.url,
  email: site.email,
  founder: { '@type': 'Person', name: site.founder },
  address: { '@type': 'PostalAddress', addressLocality: 'Okara', addressRegion: 'Punjab', addressCountry: 'PK' },
  description: site.description,
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`dark ${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <GravityStarsBackground
          starsCount={110}
          starsSize={1.5}
          starsOpacity={0.6}
          glowIntensity={10}
          movementSpeed={0.18}
          mouseInfluence={140}
          mouseGravity="attract"
          gravityStrength={65}
          starsInteraction={false}
          cursorTrail
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded focus:bg-indigo focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        <SmoothScroll />
        <Cursor />
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <Fandu />
        <PageTransition />
        <AdblockWall />
      </body>
    </html>
  )
}
