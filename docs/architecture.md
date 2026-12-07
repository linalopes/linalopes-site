# Architecture

Lina's Verse is a static Astro site. Visitors read a feed of personas. They cannot register or publish. One person authors the network by writing as more than one identity. That coexistence is the work.

This sprint builds the shell, the theme, persona pages, and a fixture feed. It does not connect Google Sheets.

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

## Fixture feed

Posts and comments for this sprint live in `src/data/fixtures/feed.ts`. They are not a CSV contract and the ids are not permanent post ids.

`src/lib/demo-feed.ts` attaches each comment to its post and each post to a persona. A fixture that names a missing persona fails the build. The home page renders that joined feed. A persona page renders the same cards filtered to that slug.

The feed section is marked `data-feed-source="fixture"`. A later browser refresh can target that node. Nothing fetches it today.

Media in the fixture feed is SVG in `public/fixtures/`. Real media should be `https` Cloudinary URLs. The repository should not gain image or video binaries.

The comment control is a disabled button. The note under it names the fixture post id and says the control does nothing. A later version should be a link that opens a Google Form with the post id prefilled. The owner chooses the commenting persona in that form. There will be no inline editor and no accounts.

## Where CSV links go later

Only this file:

`src/config/feeds.ts`

```ts
export const postsCsvUrl = '';
export const commentsCsvUrl = '';
```

Replace each empty string with the owner's published CSV URL. Do not add spreadsheet ids, form ids, column names, or credentials anywhere else first. The column contract is a later decision. This sprint does not guess it.

Planned path, not built:

Google Forms → Google Sheets, published as CSV → a refresh step reads the CSV → the static pages render a snapshot → the browser tries one refresh after load and keeps the snapshot if parsing fails.

## What to reuse from SchoolAI

Inspected in `SchoolAI-landing-page`. Do not copy its spreadsheet, tab ids, column headers, or form endpoints. Those belong to another site.

Reuse the shape of the pipeline:

1. **One parser for Node and the browser.** `src/lib/sheets/csv.ts` handles a UTF-8 BOM, CRLF and LF, quoted commas, escaped quotes, and multiline fields. It checks that required headers exist. It does not use the `csv-parse` package, so the same file can run in the refresh script and in the page. Port that behavior when a Lina's Verse column contract exists. Do not port it before the columns are known.

2. **Typed adapters.** SchoolAI parses each feed in its own module (`hero.ts`, and the other sheet adapters) into a typed result plus warnings. Posts and comments should follow that split once their columns exist. Invalid rows fail the refresh. They must not replace a last-known-good snapshot.

3. **Snapshots.** `src/lib/sheets/snapshot.ts` reads committed JSON from `src/data/feeds/` using `process.cwd()`, so the build does not depend on a path inside the bundled output. Writes in `scripts/refresh-feeds.ts` are atomic, time out at 15 seconds, and skip a commit when the items and source URL are unchanged. Production `astro build` does not call the network. A missing snapshot fails the build. A network failure with a snapshot present keeps the snapshot. Invalid editorial data does not overwrite the snapshot.

4. **Browser refresh.** `src/components/home/Hero.astro` renders the snapshot on the server into a node with `data-feed`. `src/scripts/homepage.ts` fetches the published CSV once, with `feedClientTimeoutMs` of 8 seconds, parses it with the same function as the Node script, and replaces the node's markup only when parsing succeeds. The `catch` leaves the server HTML in place.

Lina's Verse should grow the same four pieces for posts and comments, aimed at `data-feed-source`, after the owner supplies the two CSV URLs and the columns. Likely files, not created now:

- `src/lib/feeds/csv.ts`
- `src/lib/feeds/posts.ts`
- `src/lib/feeds/comments.ts`
- `src/data/feeds/posts.json`
- `src/data/feeds/comments.json`
- `scripts/refresh-feeds.ts`
- `src/scripts/feed-refresh.ts`

Cloudinary files stay remote. Refresh and build must not download them into Git. That matches SchoolAI's media rule.

## Deploy

`.github/workflows/deploy.yml` checks types, runs tests, builds, tests `dist/`, and on `main` uploads that folder to GitHub Pages. Pull requests build and do not deploy.

In the GitHub repository, Pages → Build and deployment → Source must be **GitHub Actions**.

The workflow uses Node 22. Local development also works on current Node 22 or newer.
