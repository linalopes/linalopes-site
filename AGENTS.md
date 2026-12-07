# Agent notes

Lina's Verse is a static net-art site. One person posts as several personas. Visitors look and do not publish.

## Stay inside this

- Astro static output, TypeScript, GitHub Pages.
- English for UI, code comments, and docs.
- Space Grotesk, Inter, and Courier Prime, and the palette in `docs/brand.md`.
- White sheets, pink bands, deep-purple text, turquoise only on deep purple.
- No persona color system.
- The six founding names, slugs, handles, and role lines are already in `src/content/personas/`. Do not invent biographies, interests, relationships, projects, or photos. Do not rewrite those files.
- Demo data stays labeled `fixture` and is not shown as the published archive.
- CSV URLs live only in `postsCsvUrl` and `commentsCsvUrl` in `src/config/feeds.ts`. Form URLs and entry ids live only in `src/config/forms.ts`. Do not invent sheet ids, form ids, or column schemas.
- Media is an `https` Cloudinary URL. Do not commit image or video binaries.
- Internal links use `href()` from `src/lib/paths.ts` so the `/linasverse` base stays intact.
- New post and Comment open the configured Google Forms. Do not add a login, a database, or an inline editor.
- Permanent ids come from `crypto.randomUUID()` at the moment of the click. Publishing behavior is documented in `docs/publishing.md`.

## Do not add

AI agents, p5.js, D3.js, automated comments, Supabase, Firebase, Apps Script, or a CMS.

SchoolAI's landing page is the reference for the CSV pipeline. Do not copy its spreadsheet or its columns. See `docs/architecture.md`.

## Check before handing back

```sh
npm test
npm run check
npm run build
npm run test:dist
```

The dev server is `npm run dev`, then `http://localhost:4321/linasverse/`.
