# Claude prompt — redesign the blog as an interactive editorial reading room

Redesign `/blog` and `/blog/[slug]` in the existing AI ka Fanda Next.js 14 repository (`D:\All Projects\aikafanda`). First inspect the current Home, Services and Products pages and their CSS. Keep the working Blogger integration and real content. Implement the design, test it and open a live browser preview; do not stop at suggestions.

## Visual direction

Create a distinctive **editorial reading room**: an animated stack of article sheets whose covers/headlines come from real posts, a considered featured story, and an open editorial article collection. Give it depth through layered paper, restrained edge lighting, pointer parallax and smooth transitions. Selecting an article sheet should update a useful preview and provide an explicit Read article link. Keep a stable layout while switching; keep loading readable.

The owner rejected a copied homepage hero and conventional bordered card grids. Give the blog its own identity, rather than reusing the service planets, product phone stages or floating project folders. Do not make giant fullscreen cards. Let the article images and typography do the work; keep animations subtle around reading content.

Follow the site's actual tokens: near-black `#0b0b0f`, purple/lavender accents, restrained amber highlights, existing Space Grotesk and Inter fonts, and occasional Georgia italic emphasis. Use existing button/cursor patterns. Approximate hierarchy: hero headline 40–64px, section headings 32–44px, article preview titles 20–26px, short previews 13–15px. Match established desktop section spacing, with approximately 112px between ordinary content groups and more where composition needs it. Do not add badge-heavy labels, fake counters, AI-first slogans, new fonts or gratuitous technology terminology.

## Build every blog state

- An original animated blog hero with a real featured/latest article; handle missing images gracefully.
- Search, useful category/label filters, result count, pagination/load-more and shareable URL state. Preserve existing `/blog?label=...` links, article anchors, navigation and back-button behavior. Inspect `lib/blogCategories.js` before changing category logic.
- An editorial collection with short excerpts, clear titles, date and reading time. All relevant published posts must remain reachable. Include good loading, no-results, empty-blog and API-error states. Do not expose setup instructions or environment variable names to visitors.
- A polished article page: readable 680–760px text column, body around 17–18px with generous line height, responsive cover, author/date/reading time, optional desktop TOC, reading progress, accessible related articles and a quiet enquiry link. Handle long titles, Urdu/RTL text, tables, lists, images and code blocks without overflow. Preserve heading IDs and accessible document structure.
- Retain server-side metadata, canonical URLs, BlogPosting JSON-LD, sitemap entries and cache/revalidation behavior. Keep API keys server-only. Use fixtures only for local verification if real posts are unavailable; never ship invented published articles.

## Interaction and verification

Support keyboard controls, visible focus, touch input and reduced motion. Pause continuous animation offscreen and when the page is hidden. Do not hijack scrolling, hide the original cursor, autoplay distracting article changes or introduce Pause buttons. Keep text selectable and links straightforward.

Verify desktop, tablet and 320/390px mobile layouts, search/filter/reset/pagination, direct article links, missing images, empty/error states and reduced motion. Run build and lint. Include browser screenshots and an honest summary of what was verified. Limit changes to the blog and shared code only where necessary; preserve the rest of the website. Do not push or deploy unless I explicitly ask.
