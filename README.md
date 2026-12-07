# Lina's Verse

A static net-art social network. Different identities of Lina Lopes share one feed. Visitors can read. They cannot register or publish.

This repository is the foundation: theme, shell, fixture feed, persona pages, and empty CSV slots. It is not wired to a spreadsheet yet.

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
| `/` | Feed of fixture posts, with comments |
| `/lina/[slug]/` | Persona profile |
| `/about/` | Empty about / CV slot |
| `/contact/` | Empty contact slot |

## Personas

Add a file in `src/content/personas/`. Start from `docs/templates/persona.md`. Rules: `docs/personas.md`.

Six named fixture profiles are in the directory. Their biographies have not been written yet. Replace those files with the approved text, and replace the fixture posts, when the real archive is ready.

## CSV links, later

Paste published CSV URLs into `src/config/feeds.ts`:

- `postsCsvUrl`
- `commentsCsvUrl`

Leave them as empty strings until those URLs exist. The planned pipeline is documented in `docs/architecture.md`. This build does not fetch a feed.

## Brand

Palette and type come from the SchoolAI brand kit. Local differences are in `docs/brand.md`.

## Deploy

GitHub Pages, from `.github/workflows/deploy.yml`, as a project site:

`https://linalopes.github.io/linasverse/`

Set the repository's Pages source to **GitHub Actions**. The site `base` is `/linasverse`. Change `repositoryName` in `astro.config.mjs` if the repository name differs. A custom domain needs `base: '/'`.

## More

- `docs/architecture.md` — routes, fixtures, and the feed plan
- `docs/handover.md` — what is real, what is mocked, what is left
- `AGENTS.md` — constraints for later edits
