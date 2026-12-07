import { defineConfig } from 'astro/config';

/**
 * GitHub Pages project site.
 * Live URL: https://linalopes.github.io/linasverse/
 * Local URL: http://localhost:4321/linasverse/
 *
 * If the repository name changes, update `repositoryName`.
 * A user-site or custom domain needs `base: '/'`.
 */
const repositoryName = 'linasverse';

export default defineConfig({
  site: 'https://linalopes.github.io',
  base: `/${repositoryName}`,
  output: 'static',
  trailingSlash: 'always',
  prefetch: false,
  build: {
    inlineStylesheets: 'always',
  },
});
