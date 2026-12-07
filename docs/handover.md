# Handover — 2026-12-07, redesign

This note describes the earlier visual redesign. The live CSV pipeline is in `docs/publishing.md`. The six persona Markdown files on this branch are the approved text. Public pages render the snapshot archive, not the fixture feed.

The site was redesigned in place. Review branch: `feature/linas-verse-v0.2` on `linalopes/linalopes-site`. `main` is a different website and is not part of this history.

## What changed

- Homepage: pink collage hero, “The Linas” directory, social feed with filters.
- Six persona files for the approved cast. The Markdown on disk is not the approved editorial text. See below.
- Post cards: avatar, name, handle, date, caption, media, tags, open comment threads.
- Persona pages follow a profile layout: portrait, role, counts of real fixture posts, interests, relationships, projects, posts.
- Mobile: menu button, collage hero, horizontal avatars, bottom navigation.
- Brand notes in `docs/brand.md`.

## Functional

- Routes, base path `/linasverse`, content collection, draft hiding, comment-to-post joining.
- Feed filters (All, Projects, Experiments, Process, Life) in the browser.
- Comment, like, and share controls are disabled. The comment note still names the fixture post id.

## Fixture or placeholder

- All six personas are `status: fixture`. Bodies say the approved biography has not been added.
- Interests, relationships, projects, links, and `avatarUrl` are empty.
- Collage files in `public/collage/` and the spool and trace SVGs are graphics. They are not photographs of Lina or of the work.
- The residency video caption and its four comments follow the approved comp so the conversation can be seen. They are not archive posts. The feed says “Design fixtures, not the archive.”
- No like counts, follower counts, or share counts.

## Differences from the comp

- Fragments are drawn halftone graphics, not cropped photographs. Swap the `src` values in `src/data/collage.ts`, or set `avatarUrl`, when real pictures exist.
- No heart count, comment count, or share count.
- Threads stay open. The comp collapses them behind “View all”.
- Like, reply, and share are disabled icons, not working actions.
- A short fixture line sits under the feed title.
- Mobile keeps the category pills in a horizontal scroller. The comp shows a single filter icon.
- The video frame does not show a fake duration.

## Checks

- `npm test` — 7 passing
- `npm run check` — 0 errors
- `npm run build` — 10 pages
- `npm run test:dist` — 2 passing
- Browser at 1440, 768, and 390: no sideways page scroll. At 390 the menu, collage, avatar row, and bottom bar are present. At 760 and above, the directory sits beside the feed.

## Editorial discrepancy

The six files in `src/content/personas/` were compared with the workspace on 2026-12-07. No earlier approved copies were in the project, the agent store, or `linalopes/linalopes-site`. The files on disk are the versions written for the redesign:

- Taglines are short role labels (`Data Scientist`, `Educator / Professor`, `Wearables Expert`, `Mother`, `Artist in Residence, Paris, 2026–2027`, `Kinetic Sculptor`).
- Each body is the sentence “The approved biography for this persona has not been added yet.”
- `interests`, `relationships`, `projects`, and `links` are empty arrays.
- `status` is `fixture`. Handles are `@lina.data`, `@lina.educator`, `@lina.wearables`, `@lina.mother`, `@lina.residency`, `@lina.kinetic`.

Those fields render on each profile page. They were not reconstructed, paraphrased, or replaced with invented biographies. The schema was not changed, because there was no approved frontmatter to map.

## Still for the owner

- Restore the six approved Markdown files: distinctive taglines, biographies, interests, projects, relationships, and the Paris 2026–2027 context.
- Replace collage fragments and avatars with photographs.
- Later: CSV URLs in `src/config/feeds.ts`, then the comment control becomes a Google Form link.

Not deployed.
