# thinkingthings.io

Static Astro portfolio and Markdown blog. Use Node 22.23.4 or newer within Astro's supported releases and run `npm ci`.

- Start development with `npm run astro -- dev --background`. Manage it with `npm run astro -- dev status`, `dev logs` and `dev stop`.
- Run `npm run build` for the static site in `dist/`.
- Run `npm test` with Google Chrome installed for type checks, a production build, internal links, responsive layouts, theme behaviour and automated accessibility checks.
- Run `npm run audit:home` for a local Lighthouse report. Recheck field performance after launch.

## Launch mode

Set `launchMode` in `src/launch.mjs` to `false` and rebuild to restore the full homepage, Projects, Blog, About, article routes, RSS entries and sitemap. Review the starter content first. With launch mode enabled only the homepage is indexed and the three unfinished sections display temporary pages.

## Content

Update the author in `src/data.ts` and review the introductory copy and descriptions before publishing. Replace the starter entries in `src/content/projects` and `src/content/blog`, or set `draft: true` to omit them. The article filename supplies its slug. Set an optional cover with `cover: { src: ./photo.jpg, alt: "Description" }` alongside the article. Set an optional `updated` date for revisions. The build generates social cards, the sitemap and RSS feed.

The colour and type variables live at the top of `src/styles/global.css`. Once licensed WOFF2 files are available, configure the local Astro font provider, render its Font component in the shared head and point the font variable at the generated family.

## Cloudflare Pages

Use the repository root, `npm run build`, output directory `dist` and a supported Node version. Set the custom domain to thinkingthings.io. Configure HTTPS and permanent redirects for www and the production pages.dev hostname to the apex in Cloudflare, preserving paths and query strings. Keep branch previews separate. Pages supplies noindex on previews. Verify deployed preview and production headers, HTML revalidation, compression, hashed asset caching and missing-page status before submitting /sitemap-index.xml in Search Console. No credentials or deployment are included.
