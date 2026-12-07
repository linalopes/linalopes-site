# Personas

Lina's Verse publishes personas from Markdown files. The owner writes them. The site does not invent names, biographies, taglines, projects, or portraits.

The collection can hold any number of personas. Six founding names are in the directory now, as fixtures. Their biographies are not. Paste the approved biography into each file when you have it, then set `status: published`.

## Where files go

| Path | Role |
|---|---|
| `src/content/personas/<slug>.md` | A persona the site can build |
| `docs/templates/persona.md` | Empty template. Not published |
| `src/content.config.ts` | Schema |

The filename, `id`, and `slug` must match. `data-scientist.md` uses `id: data-scientist` and `slug: data-scientist`. The route is `/lina/data-scientist/`.

## Fields

| Field | Required | Notes |
|---|---|---|
| `id` | Yes | Lowercase letters, numbers, single hyphens. Same as the filename |
| `slug` | Yes | Same value as `id` |
| `displayName` | Yes | Public name |
| `handle` | Yes | Starts with `@`. Letters, numbers, `.`, `_`, `-` |
| `tagline` | Yes | May be an empty string |
| `avatarUrl` | No | `https` URL or empty. No image binary in Git |
| `status` | Yes | `fixture`, `draft`, or `published` |
| `order` | No | Integer. Directory sequence. Defaults to 0 |
| `interests` | No | List of short labels |
| `relationships` | No | List of `{ slug, note }`. `slug` is another persona |
| `projects` | No | List of `{ title, href?, note? }`. `href` must be `https` |
| `links` | No | List of `{ label, href }`. `href` must be `https` |
| Body | Expected | Markdown biography under the frontmatter |

## Status

- `published` — listed on the home rail and given a profile route.
- `fixture` — same. The profile kicker says “Fixture profile”. Only for demo files.
- `draft` — kept in the folder, checked by the schema, and omitted from routes.

Draft text is still in the Git repository. Status does not make a file private. Do not commit a biography that should stay unpublished.

## What to do next

1. Copy `docs/templates/persona.md` to `src/content/personas/<slug>.md`.
2. Replace the placeholders with material the owner wrote.
3. Leave `projects` and `links` as `[]` until there is a real reference.
4. Set `status: published` when the profile should appear.
5. Delete the fixture posts in `src/data/fixtures/feed.ts` when the CSV feed replaces them.

Do not assign a permanent color to a persona. Until `avatarUrl` is set, the circle uses a brand tint behind a shared eye graphic. That tint is a placeholder, not an identity.

## Files already in the collection

| File | Name | Handle | Role line |
|---|---|---|---|
| `data-scientist.md` | Lina, the Data Scientist | `@lina.data` | Data Scientist |
| `educator.md` | Lina, the Educator / Professor | `@lina.educator` | Educator / Professor |
| `wearables-expert.md` | Lina, the Wearables Expert | `@lina.wearables` | Wearables Expert |
| `mother.md` | Lina, the Mother | `@lina.mother` | Mother |
| `artist-in-residence.md` | Lina, the Artist in Residence | `@lina.residency` | Artist in Residence, Paris, 2026–2027 |
| `kinetic-sculptor.md` | Lina, the Kinetic Sculptor | `@lina.kinetic` | Kinetic Sculptor |

Each body says the approved biography has not been added yet. Interests, relationships, projects, links, and portraits are empty. The role line is the tagline, taken from the approved cast list, not a biography.
