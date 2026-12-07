---
id: your-id
slug: your-slug
displayName: "Display name"
handle: "@handle"
tagline: ""
avatarUrl: ""
status: draft
order: 0
interests: []
relationships: []
projects: []
links: []
---

Write the biography here in Markdown.

Copy this file to `src/content/personas/<slug>.md`. Use the same value for the filename, `id`, and `slug`. Replace every placeholder, including this paragraph. Keep `status: draft` until the text is ready to appear on the site, then set `published`.

`avatarUrl` is an https URL, or empty. Prefer a Cloudinary URL. Do not commit image files.

`order` sets the directory sequence. `interests` is a list of short labels. `relationships` points at another persona slug:

```yaml
relationships:
  - slug: kinetic-sculptor
    note: "How these two Linas relate."
```

`projects` and `links` stay empty until there is a real reference. Shape, when there is one:

```yaml
projects:
  - title: "Project title"
    href: "https://example.com/replace-me"
    note: "One sentence."
links:
  - label: "Label"
    href: "https://example.com/replace-me"
```

`example.com` above is only a shape. Do not publish it.
