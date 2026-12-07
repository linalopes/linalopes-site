# Architecture

Lina's Verse is a static Astro site. Visitors read a feed of personas. They cannot register or publish. One person authors the network by writing as more than one identity. That coexistence is the work.

The shell, theme, and persona pages are in place. The public feed reads committed snapshots and can refresh them from the published CSVs in the browser. Forms, field contracts, and the iPhone workflow are in `docs/publishing.md`.

## Routes

| URL | Page |
|---|---|
| `/` | Feed |
| `/lina/[slug]/` | One persona |
| `/about/` | About placeholder |
| `/contact/` | Contact placeholder |

`astro.config.mjs` sets `base` to `/linasverse` and `trailingSlash` to `always`. On GitHub Pages the feed is `https://linalopes.github.io/linasverse/`. Locally it is `http://localhost:4321/linasverse/`. Internal links go through `src/lib/paths.ts`, which prefixes that base. File URLs such as `.svg` do not get a trailing slash.

If the repository name changes, change `repositoryName` in `astro.config.mjs`. A custom domain needs `base: '/'`.

## Personas

Markdown in `src/content/personas/` is validated by `src/content.config.ts`. Editorial rules are in `docs/personas.md`. Any number of files is valid. Drafts are schema-checked and are not given routes. `fixture` and `published` are listed.

## Published feed

`src/lib/personas.ts` loads `src/data/feeds/posts.json` and `src/data/feeds/comments.json`, then joins them to the persona collection. The homepage and each persona page render that archive. Both sections are marked `data-feed-source="snapshot"`.

`src/data/fixtures/feed.ts` and `src/lib/demo-feed.ts` remain for tests. Public pages do not render them.

`src/scripts/feed-client.ts` fetches the two CSV URLs after load, when the tab becomes visible, and when Refresh is clicked. It parses both with the same modules as the Node script. It replaces the feed only when the pair validates. A selected category filter is left as it is. There is no polling.

New post and Comment call `crypto.randomUUID()` in the click handler and open the forms from `src/config/forms.ts`. Like and Share stay disabled.

Real media is an HTTPS URL. The repository does not store image or video binaries. A failed media request is replaced in the card and does not remove the feed.

## CSV links

Only this file:

`src/config/feeds.ts`

Form URLs and entry ids live only in `src/config/forms.ts`.

Google Forms → Google Sheets, published as CSV → `npm run refresh-feeds` writes both snapshots together, or the browser applies the same pair → the static pages render the snapshot if the live fetch fails. `astro build` does not use the network. Invalid CSV does not replace the last valid pair. A header-only CSV is an empty archive.

## What to reuse from SchoolAI

Inspected in `SchoolAI-landing-page`. Do not copy its spreadsheet, tab ids, column headers, or form endpoints. Those belong to another site.

Reuse the shape of the pipeline:

1. **One parser for Node and the browser.** SchoolAI's `src/lib/sheets/csv.ts` handles a UTF-8 BOM, CRLF and LF, quoted commas, escaped quotes, and multiline fields. It checks that required headers exist. It does not use the `csv-parse` package. Lina's Verse uses the same approach in `src/lib/feeds/csv.ts`.

2. **Typed adapters.** SchoolAI parses each feed in its own module. Posts and comments do the same in `src/lib/feeds/posts.ts` and `src/lib/feeds/comments.ts`. Invalid rows fail the refresh. They must not replace a last-known-good snapshot.

3. **Snapshots.** SchoolAI reads committed JSON from `src/data/feeds/` using `process.cwd()`, so the build does not depend on a path inside the bundled output. Lina's Verse does the same. Writes time out at 15 seconds. Production `astro build` does not call the network. A missing snapshot fails the build. A network failure with a snapshot present keeps the snapshot. Invalid editorial data does not overwrite the snapshot. The two Lina's Verse files are replaced together.

4. **Browser refresh.** SchoolAI renders the snapshot on the server, fetches the published CSV once, with `feedClientTimeoutMs` of 8 seconds, parses it with the same function as the Node script, and replaces the markup only when parsing succeeds. The `catch` leaves the server HTML in place. Lina's Verse follows that, and also refreshes when the tab becomes visible or when Refresh is clicked.

Those four pieces now live here, with one difference: posts and comments are validated and written as a pair, so a comment cannot be published against a post set that does not contain its parent.

- `src/lib/feeds/csv.ts`
- `src/lib/feeds/posts.ts`
- `src/lib/feeds/comments.ts`
- `src/lib/feeds/published.ts`
- `src/data/feeds/posts.json`
- `src/data/feeds/comments.json`
- `scripts/refresh-feeds.ts`
- `src/scripts/feed-client.ts`

Cloudinary files stay remote. Refresh and build must not download them into Git.

## Deploy

`.github/workflows/deploy.yml` checks types, runs tests, builds, tests `dist/`, and on `main` uploads that folder to GitHub Pages. Pull requests build and do not deploy.

In the GitHub repository, Pages → Build and deployment → Source must be **GitHub Actions**.

The workflow uses Node 22. Local development also works on current Node 22 or newer.
