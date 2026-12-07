# Publishing

The owner publishes from an iPhone. Visitors read. The site stays a static Astro build on GitHub Pages. There is no login, database, or inline editor.

The Google Forms are private to the owner's Google account. A visitor who opens one sees Google's access restriction. The site does not promise that visitors can publish.

## Forms

Defined only in `src/config/forms.ts`.

| Action | Responder URL | Prefilled fields |
|---|---|---|
| New post | `https://docs.google.com/forms/d/e/1FAIpQLSdN9DYjFty_zR11QHkZ-o0a-kWFtoA8EvX3CHbZt0X_wRfDqg/viewform` | `entry.292739569` = `post_id` |
| New comment | `https://docs.google.com/forms/d/e/1FAIpQLSc9E2sGg7IhMGKJmtx7qNSQSbB_fxFA6_rEIGFQfY225_sn4g/viewform` | `entry.1539888309` = `comment_id`, `entry.1005465866` = `post_id` |

A click generates one UUID with `crypto.randomUUID()`, builds the URL with `URL` and `URLSearchParams`, and opens the form. The id is not generated again after the form opens. The form fields stay editable. Incoming CSV ids are validated; a prefilled value is not trusted by itself.

## CSV feeds

Defined only in `src/config/feeds.ts`. Both are public and read-only. There is no API token.

Posts:

`https://docs.google.com/spreadsheets/d/e/2PACX-1vQf4-iMZCZ7TkdHMLLEI0G0uplKCkGKpe7MhGMPNlfxhDnnphNudH55YKezaLMtoo0Q7IlxuSh6bDkk/pub?gid=1486670481&single=true&output=csv`

`Timestamp,post_id,persona,caption,media_type,media_url,media_alt,category,tags,project_url`

Comments:

`https://docs.google.com/spreadsheets/d/e/2PACX-1vQf4-iMZCZ7TkdHMLLEI0G0uplKCkGKpe7MhGMPNlfxhDnnphNudH55YKezaLMtoo0Q7IlxuSh6bDkk/pub?gid=1990852473&single=true&output=csv`

`Timestamp,comment_id,post_id,persona,comment`

| CSV field | Internal field |
|---|---|
| Timestamp | `postedOn` |
| post_id / comment_id | `id` |
| persona | `personaSlug` |
| caption / comment | `body` |
| media_type | `kind` (`text`, `image`, `video`) |
| media_url | `mediaUrl` |
| media_alt | `mediaAlt` |
| category | `category` (`projects`, `experiments`, `process`, `life`) |
| tags | `tags` (comma-separated, trimmed) |
| project_url | `links` with the label `Related project` |
| comment post_id | `postId` |

Persona slugs must match the Markdown files:

- `data-scientist`
- `educator`
- `wearables-expert`
- `mother`
- `artist-in-residence`
- `kinetic-sculptor`

Posts sort newest first. Comments sort oldest first inside a post. Equal timestamps fall back to the id. Comments join posts by `postId`, never by row number.

The spreadsheet time zone is Europe/Zurich. A value such as `07.12.2026 22:17:05` or `2026-12-07 22:17:05` is read as Zurich wall time. ISO strings with `Z` or a numeric offset are read from their own components. Slash dates are rejected. The page then shows the Zurich calendar day.

A header-only CSV is a valid empty archive. The homepage says "Six Linas. No posts yet." Invalid rows are not repaired. An invalid pair does not replace the last valid pair.

Captions may use a small Markdown subset: `` `code` ``, `**bold**`, `*italic*`, and `[label](https://...)`. Anything else, including HTML, stays text.

Photos and videos stay on HTTPS URLs, usually Cloudinary. They are not committed. A broken media URL is replaced with "Media unavailable." and the rest of the feed stays up.

## Snapshots

`src/data/feeds/posts.json` and `src/data/feeds/comments.json` are committed. `astro build` reads them and does not use the network.

```sh
npm run refresh-feeds
```

That command fetches both CSVs, validates them as one pair, and replaces both files together only when the pair is valid and something changed. A failed fetch keeps the previous files and exits quietly. Invalid CSV keeps the previous files and exits with an error.

Google can cache a published CSV for several minutes. A new submission may not appear in the CSV immediately.

## Browser

The first HTML is the snapshot. The page then fetches both CSVs once, and again when the tab becomes visible or when Refresh is clicked. It does not poll. A failed fetch leaves the current feed in place. Refresh is the control that says so. A selected category filter stays selected.

The same archive is on the homepage and on each persona page. A persona page shows that persona's posts.

## iPhone

1. Open the site.
2. Tap New post. The form opens with a new `post_id`.
3. Choose the persona, write the caption, and paste an HTTPS media URL if the post is an image or a video.
4. Submit. Google writes the sheet.
5. Wait for the published CSV to catch up, then return to the site and tap Refresh, or leave and come back.

Comment works the same way under a post. The form receives that post's id and a new comment id. The owner chooses the commenting persona in the form.

Like and Share stay disabled. They do not count anything.

## Another computer

```sh
git clone https://github.com/linalopes/linalopes-site.git
cd linalopes-site
git checkout feature/linas-verse-v0.2
npm install
npm run dev
```

Open `http://localhost:4321/linasverse/`. The CSV and Form URLs are already in the repo. No tokens are required. `npm run refresh-feeds` updates the committed snapshots when you want the next static build to include posts made since the last snapshot.
