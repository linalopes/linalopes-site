# Brand

Lina's Verse uses the School of Tomorrow's AI palette and type. It does not introduce a new identity, new fonts, or a color per persona.

Source inspected, not modified:

- [SchoolAI brand kit](https://github.com/linalopes/SchoolAI-brand-kit)
- [Brand kit site](https://linalopes.github.io/SchoolAI-brand-kit/)
- Tokens: `tokens.json` and `styles.css` in that repository

## Type

| Role | Family | Weights |
|---|---|---|
| Titles | Space Grotesk | 300, 500 |
| Reading and UI text | Inter | 300, 600 |
| Labels, navigation, tags, badges | Courier Prime | 400, 700 |

Loaded from Google Fonts, with `sans-serif` and `monospace` fallbacks. Same weights as the brand kit.

## Palette

| Token | Hex | Use on this site |
|---|---|---|
| Pink | `#EA7DFF` | Bands, badges, primary accent |
| Deep purple | `#22113E` | Text, header, footer |
| White | `#FFFFFF` | Reading surfaces |
| Magenta | `#A21CAF` | Links on white |
| Turquoise | `#08F2DB` | Links on deep purple, current navigation item |
| Coral | `#FF6CA7` | Token only. Not used for type, controls, or personas |
| Gray green | `#CAD8D8` | Secondary text on deep purple |

Violet `#773AEF` stays out of the UI. In the brand kit it belongs to the particle mark, and this site does not use that mark.

Approved pairs used here:

- Deep purple on white
- White on deep purple
- Deep purple on pink
- Magenta on white
- Turquoise on deep purple
- Gray green on deep purple

Pink is not used as text on white. White is not used as text on pink.

## Local overrides

Recorded in `src/styles/tokens.css`.

1. **More pink than SchoolAI.** The mast and the persona rail are pink. SchoolAI keeps pink as a small accent on white and deep-purple pages.
2. **White reading surfaces.** Posts, comments, profiles, About, and Contact are white sheets. SchoolAI often uses gray green for quiet surfaces. Gray green is not a fill here.
3. **Links on pink are deep purple.** Magenta is the link color on white, as in the brand kit. On a pink band, magenta is too close to the background, so links stay deep purple and underlined.
4. **Turquoise is rare.** It marks the current navigation item and footer links. It is not a section color.
5. **Coral is unused in components.** The token exists so the palette stays complete. It is not a persona color.
6. **One shared avatar mark.** Missing portraits use a deep-purple circle and a Courier Prime label. Personas do not get their own colors.
7. **Radius and spacing** follow the brand kit: 4px corners, 999px only for badges and the avatar mark, spacing steps 6, 10, 16, 24, 36, and 52px.
8. **Buttons do not scale or shadow.** The comment control is a dashed deep-purple outline on white. The brand kit's pink hover fill is reserved for a later real action. This sprint's control is disabled, so it does not pretend to be pressable.

The favicon is a deep-purple square with a pink bar. It is browser chrome, not a logo.

## Redesign, 2026-12-07

The approved social-feed comp adds these local adaptations. The SchoolAI repository is unchanged.

1. **Page wash.** The ground is pink mixed with white (`color-mix`, about 28% pink). It is not a new hex. Reading cards stay white.
2. **Softer cards.** Social cards and the hero use a 22–28px radius. The brand kit’s 4px radius remains the control radius. The comp’s social chrome needs the larger curve.
3. **Violet and coral.** Violet `#773AEF` is used as one placeholder avatar ground and inside collage halftone. Coral is another avatar ground. Neither is body text.
4. **Placeholder tints.** Until a portrait URL exists, each persona’s circle uses one brand color behind a shared eye graphic. This is framing for the fixture, not a permanent color identity.
5. **Hero weight.** The title uses Space Grotesk 500, which is already in the brand kit, so the display matches the comp.
6. **Collage.** Overlapping fragments, a drawn line, and an asterisk are HTML layers. Each fragment is a separate file in `public/collage/` and is listed in `src/data/collage.ts` so a real photograph can replace it. They are graphic placeholders. They are not photographs of Lina.
