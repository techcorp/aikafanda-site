# Claude prompt — connect and verify the Blogger blog

Work in the existing AI ka Fanda repository (`D:\All Projects\aikafanda`, GitHub: `techcorp/aikafanda-site`). Complete the Blogger/Blogspot integration; Blogger must remain the CMS. Inspect the implementation before changing anything. Do not rebuild the website or redesign Home, Services or Products.

## Existing implementation

- Next.js 14.2.15 App Router, React 18, standalone output.
- `lib/blogger.js`: Blogger API v3, `BLOGGER_API_KEY`, `BLOGGER_BLOG_ID`, 600-second ISR, `blog` cache tag, normalization, related posts and heading utilities.
- `/blog`: `app/blog/page.jsx`, `components/BlogExplorer.jsx`, `lib/blogCategories.js`. UI categories currently come from title rules; `/blog?label=...` also supports real Blogger labels. Do not assume these are the same thing.
- `/blog/[slug]`: article HTML, metadata, canonical URL, BlogPosting JSON-LD, related posts and heading links.
- `app/sitemap.js`, homepage recent-posts section, `.env.example`, README, `/api/revalidate` with `REVALIDATE_SECRET`.
- Deployment is a VPS, **not just Vercel**: inspect `Dockerfile`, `docker-compose.yml` and `.github/workflows/deploy.yml`. Compose reads runtime `.env`; the build stage may not receive Blogger credentials. Check actual filenames and `.dockerignore`.

## Do the work

1. Audit the existing integration and verify current Blogger API behavior against official documentation. Ask for my blog URL/ID and any required environment setup only if unavailable. Never print secrets, commit `.env`, put credentials in `NEXT_PUBLIC_*`, bake keys into public bundles, or request an API key pasted into chat.
2. Give precise Google Cloud/Blogger setup instructions: enable Blogger API v3, restrict the API key appropriately for server requests, obtain the blog ID and verify public reader access. Search-engine visibility alone does not establish public reader access.
3. Make server-side fetching reliable: published posts only, newest first, pagination, search/label handling, image fallbacks, author/date/reading time and useful failure diagnostics. Distinguish missing configuration, zero posts and upstream failure. Keep public empty/error states visitor-friendly.
4. Audit the 200-post lookup cap, direct article lookup, duplicate slugs, non-Latin text and duplicate heading IDs. Preserve existing article URLs; plan redirects explicitly if any change is unavoidable. Preserve readable Urdu/Roman Urdu content. Sanitize imported HTML with a suitable allowlist while keeping legitimate article formatting, images, links and code blocks.
5. Verify runtime fetching on the actual Docker deployment when the build has no Blogger credentials. Ensure publishing/updating content refreshes listing, article, related posts, homepage and sitemap as intended. Keep revalidation protected; never log its secret or credential-bearing request URLs. Document any endpoint migration.
6. Update setup documentation to match the real implementation. Do not invent posts or claim a live integration succeeded without evidence.

## Acceptance

Run build and lint, then verify with at least one real published post: listing, image, article body, labels/categories, URL, metadata/JSON-LD, related posts, TOC, sitemap and refresh after an update. Exercise missing credentials, API failure, empty results, missing images and unknown slugs. Add focused tests for parsing/normalization/cache behavior when useful. Do not submit forms, publish Blogger posts, deploy or push unless I explicitly authorize those actions. Report changed files, verification results and any configuration I still need to provide.
