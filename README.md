# Lina's Verse

A static net-art social network. Different identities of Lina Lopes share one feed. Visitors can read. They cannot register or publish.

The public pages read committed feed snapshots, then try the published Google Sheets CSVs in the browser. The owner publishes through two private Google Forms. See `docs/publishing.md`.

## Develop

Requires Node 22 or newer.

```sh
npm install
npm run dev
```

Open [http://localhost:4321/linasverse/](http://localhost:4321/linasverse/). The `/linasverse` prefix matches GitHub Pages.

```sh
npm test
npm run check
npm run build
npm run test:dist
npm run preview
```

## Pages

| Route | What it is |
|---|---|
| `/` | Published feed. Empty until a form response is in the CSV |
| `/lina/[slug]/` | Persona profile and that persona's posts |
| `/about/` | Empty about / CV slot |
| `/contact/` | Empty contact slot |

## Personas

Add a file in `src/content/personas/`. Start from `docs/templates/persona.md`. Rules: `docs/personas.md`.

The six approved profiles are in `src/content/personas/`. Do not rewrite them. Fixture posts in `src/data/fixtures/feed.ts` are for tests only and are not rendered.

## Publishing

`src/config/feeds.ts` holds the two published CSV URLs. `src/config/forms.ts` holds the two Form URLs and their entry ids. `npm run refresh-feeds` updates `src/data/feeds/posts.json` and `src/data/feeds/comments.json` together. The build reads those files and does not call Google. Details, including the iPhone steps, are in `docs/publishing.md`.

## Brand

Palette and type come from the SchoolAI brand kit. Local differences are in `docs/brand.md`.

## Deploy

GitHub Pages, from `.github/workflows/deploy.yml`, as a project site:

`https://linalopes.github.io/linasverse/`

Set the repository's Pages source to **GitHub Actions**. The site `base` is `/linasverse`. Change `repositoryName` in `astro.config.mjs` if the repository name differs. A custom domain needs `base: '/'`.

## More

- `docs/architecture.md` — routes, snapshots, and the feed pipeline
- `docs/publishing.md` — forms, CSV contract, refresh, and the iPhone workflow
- `docs/handover.md` — earlier redesign notes
- `AGENTS.md` — constraints for later edits
