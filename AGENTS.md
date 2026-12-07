# Agent notes

Lina's Verse is a static net-art site. One person posts as several personas. Visitors look and do not publish.

## Stay inside this

- Astro static output, TypeScript, GitHub Pages.
- English for UI, code comments, and docs.
- Space Grotesk, Inter, and Courier Prime, and the palette in `docs/brand.md`.
- White sheets, pink bands, deep-purple text, turquoise only on deep purple.
- No persona color system.
- The six founding names, slugs, handles, and role lines are already in `src/content/personas/`. Do not invent biographies, interests, relationships, projects, or photos. Replace the biography sentence with the owner's approved text.
- Demo data stays labeled `fixture`.
- CSV URLs, when they exist, are pasted into `postsCsvUrl` and `commentsCsvUrl` in `src/config/feeds.ts`. Do not invent sheet ids, form ids, or column schemas.
- Media is an `https` Cloudinary URL, or an SVG fixture already in `public/fixtures/`. Do not commit image or video binaries.
- Internal links use `href()` from `src/lib/paths.ts` so the `/linasverse` base stays intact.
- The comment control stays disabled until it can open a Google Form with a post id. Do not add a login, a database, or an inline editor.

## Do not add yet

Google Forms, CSV parsers, permanent post ids, live feed refresh, AI agents, p5.js, D3.js, automated comments, Supabase, or a CMS.

SchoolAI's landing page is a reference for the future CSV pipeline. Do not copy its spreadsheet or its columns. See `docs/architecture.md`.

## Check before handing back

```sh
npm test
npm run check
npm run build
npm run test:dist
```

The dev server is `npm run dev`, then `http://localhost:4321/linasverse/`.
