# AI ka Fanda — studio website

Next.js 14 (App Router) site for **AI ka Fanda** / Technical Corp. Deployed to an
OVH VPS with Docker Compose + Caddy (automatic HTTPS), pulling blog posts live from
Blogger.

---

## Quick start

```bash
npm install
cp .env.example .env.local     # fill in your keys
npm run dev                    # http://localhost:3000
```

---

## Deploy to a VPS (Docker + Caddy)

Production runs on the OVH VPS as its own Compose project, `aikafanda`, behind the
existing Caddy reverse proxy on the shared `earnix_default` Docker network.

```bash
# on the server
git clone <repo> /opt/aikafanda
cp .env.example .env      # fill in, then: chmod 600 .env
docker compose build
docker compose up -d
```

- Built as a Next.js **standalone** image (multi-stage `Dockerfile`, `node:20-alpine`,
  non-root user, healthcheck). It listens on port 3000 inside the container, published
  only on `127.0.0.1:3001` for local checks.
- Caddy terminates TLS and reverse-proxies `aikafanda.com` (apex) to the container;
  `www.aikafanda.com` returns a 308 redirect to the apex.
- Certificates are issued automatically by Caddy via Let's Encrypt. The DNS `A`
  records for `aikafanda.com` and `www` must point at the server (if the domain is on
  Cloudflare, set those records to **DNS only**, i.e. proxy off).

### Environment variables

Set these in `.env` (see `.env.example` for how to obtain each):
`BLOGGER_API_KEY`, `BLOGGER_BLOG_ID`, `NEXT_PUBLIC_SITE_URL`, `RESEND_API_KEY`,
`CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, `REVALIDATE_SECRET`.

### Updates and rollback

```bash
cd /opt/aikafanda
git pull --ff-only
docker compose build && docker compose up -d

# rollback / stop (this Compose project only — never affects other apps)
docker compose down
```

---

## Connecting Blogger

Blogger is the CMS: you write and publish there, and the site reads published posts
through the Blogger API v3. Two values are needed, both set in the **runtime** `.env`
on the server (never `NEXT_PUBLIC_*`, never committed). The Docker image is built
without them and reads them when the container starts.

**1. Create the API key (Google Cloud Console)**

1. <https://console.cloud.google.com/> → create or pick a project.
2. **APIs & Services → Library** → *Blogger API v3* → **Enable**.
3. **APIs & Services → Credentials → Create credentials → API key**.
4. **Restrict key**: *API restrictions* → Blogger API v3. For *Application restrictions*
   choose **IP addresses** and add the VPS public IP (server-side requests carry no
   browser referrer, so *HTTP referrers* restrictions would block them).
5. Put it in `BLOGGER_API_KEY` in `/opt/aikafanda/.env`.

**2. Blog ID**

For `https://aikafanda.blogspot.com/` the ID is `1919570916719128958` (it is public:
see the `blog-…` id in the blog's feed). Otherwise: Blogger dashboard → open the blog →
the number after `blogID=` in the URL. Put it in `BLOGGER_BLOG_ID`.

**3. Confirm Google can read it**

The blog must be public. "Visible to search engines" is *not* proof; test with a real call
(the key is read from your shell, so it is not printed):

```powershell
curl "https://www.googleapis.com/blogger/v3/blogs/$env:BLOGGER_BLOG_ID/posts?maxResults=1&fields=items(title,url)&key=$env:BLOGGER_API_KEY"
```

JSON with a post means it works. `400 API key not valid` = wrong key; `403` = API not enabled
or the key restriction blocks the caller; `404` = wrong blog ID or private blog.

### How it behaves

| Thing | Behaviour |
|---|---|
| Posts shown | Published (`status=live`) posts only, newest first, **all** of them (paged 50 at a time) |
| Freshness | Upstream responses are cached 10 min (tag `blog`); pages render per request |
| Instant refresh | `curl -X POST -H "Authorization: Bearer $REVALIDATE_SECRET" https://your-site.com/api/revalidate` clears listing, articles, related posts, homepage and sitemap |
| Article URLs | Unchanged: `/blog/<last part of the Blogger URL without .html>`. If two posts share a slug, the newest keeps it and older ones become `<slug>-YYYY-MM` |
| `/blog?label=` | Case-insensitive match on real Blogger labels. The category pills on `/blog` are separate (title rules in `lib/blogCategories.js`) |
| Article HTML | Sanitised with an allowlist (formatting, links, images, tables, code, YouTube/Vimeo iframes, RTL text kept; scripts, event handlers, `javascript:` URLs removed) |
| Table of contents | H2/H3 get unique ids (Urdu and other scripts supported) |
| Images | Blogger thumbnail, else first `<img>`, else a gradient placeholder |
| Not configured | `/blog` shows "Our blog is being set up"; no setup details are shown to visitors |
| Blogger down / bad key | `/blog` shows a retry message, article pages return an error (not a 404), and the cause is logged server-side (status and reason, never the key) |
| No posts / unknown slug | "Nothing here yet" / a proper 404 |

**Migration note:** the revalidate endpoint now takes `POST` with a bearer header so the
secret stays out of URLs and logs. `GET /api/revalidate?secret=…` still works but is
deprecated; update any Blogger/automation pings. Articles are no longer pre-rendered at build
time (the build has no credentials), so first views after a deploy hit Blogger once.

Write posts in Blogger's editor and use **H2** for main sections so the table of contents fills in.

### Tests

```powershell
npm test          # parsing, normalisation, slugs, sanitising, heading ids
node scripts/mock-blogger.mjs   # local fake Blogger API (replays the public feed) for runtime checks
```

Point the app at the mock with `BLOGGER_API_BASE=http://127.0.0.1:4010/blogger/v3`
(testing only; leave unset in production).

---

## Contact form

`POST /api/contact` handles the form. Validation, a honeypot field and length caps
are built in.

- **With `RESEND_API_KEY`** → emails you at `CONTACT_TO_EMAIL`.
  Sign up free at [resend.com](https://resend.com), create an API key, and verify
  your domain to send from `hello@aikafanda.com` instead of the test address.
- **Without it** → the form still returns success and the enquiry is written to the
  container log (`docker compose logs -f web`). Nothing gets lost, but you have to go
  look for it. Add the key before launch.

---

## Editing content

Almost everything lives in `data/`, so you rarely touch components.

| File | Holds |
|---|---|
| `data/apps.js` | The 8 apps — names, descriptions, categories, icons, banners, beta status |
| `data/services.js` | The 4 services, the 3 engagement tiers, the "why AI" stats |
| `data/site.js` | Nav links, contact details, stats, the 4-step process, FAQs |

### Adding a new app

Copy any block in `data/apps.js` and edit it. Then:

- Drop a 192×192 icon at `public/apps/<slug>-icon.png`
- Drop a 960×540 feature graphic at `public/apps/<slug>-banner.jpg`
- Set `status: 'beta'` for closed-testing apps — they get an amber **In beta** badge
  and a *Join beta* button instead of a Play Store link
- Set `packageId` once the app is public, and the Play button wires itself up

`npm run fetch:assets` scrapes icons and screenshots from Play for any app that has
a `packageId`, and prints paste-ready values. It never overwrites anything by itself.

---

## Project structure

```
app/
  layout.jsx           fonts, nav, footer, smooth scroll, SEO defaults
  page.jsx             home
  services/            services page
  products/            product grid + spotlight
  blog/                listing (Blogger)
  blog/[slug]/         single post (Blogger)
  about/  contact/     about, contact
  api/contact/         form handler
  api/revalidate/      cache-bust webhook
  sitemap.js robots.js SEO
components/
  Nav Footer Hero      layout + hero
  Motion.jsx           reveal, counters, marquee, tilt, progress bar
  Products.jsx         app cards, filter grid, spotlight carousel
  Forms.jsx            FAQ accordion, contact form
  UI.jsx               kickers, icons, buttons, CTA band
lib/blogger.js         Blogger API v3 client
data/                  all editable content
public/apps/           app icons and feature graphics
```

---

## Animation

GSAP-free and lightweight — everything runs on IntersectionObserver plus CSS
transitions, with [Lenis](https://lenis.darkroom.engineering/) for inertia scrolling.

Hero headline mask-wipe, stat counters, per-section scroll reveals with stagger,
infinite marquee, card hover lift with banner zoom, cursor tilt on the hero and
spotlight, timeline draw-in, accordion height animation, form success state, and a
reading-progress bar on posts.

Every one of these is disabled under `prefers-reduced-motion: reduce`.

---

## Notes

- All app assets are local files in `public/apps/`, so the site has no third-party
  image dependencies.
- Fonts (Space Grotesk, Inter, JetBrains Mono) are self-hosted by `next/font` at
  build time — no runtime request to Google.
- JSON-LD schema ships for Organization, the app list and each blog post.
- `sitemap.xml` includes every blog post automatically.
