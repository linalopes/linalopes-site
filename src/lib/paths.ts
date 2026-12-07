/** Prefix an internal path with Astro's configured `base`. */
export function href(path: string, base?: string): string {
  const resolved =
    base ?? (typeof import.meta.env?.BASE_URL === 'string' ? import.meta.env.BASE_URL : '/');
  const prefix = !resolved || resolved === '/' ? '' : resolved.replace(/\/$/, '');
  const raw = path.startsWith('/') ? path : `/${path}`;
  const hashAt = raw.indexOf('#');
  const hash = hashAt >= 0 ? raw.slice(hashAt) : '';
  const pathOnly = hashAt >= 0 ? raw.slice(0, hashAt) || '/' : raw;
  if (pathOnly === '/') return `${prefix}/${hash}`;
  const isFile = /\.[a-z0-9]+$/i.test(pathOnly);
  const route = isFile || pathOnly.endsWith('/') ? pathOnly : `${pathOnly}/`;
  return `${prefix}${route}${hash}`;
}

export function normalizePath(path: string): string {
  if (path.length > 1 && path.endsWith('/')) return path.slice(0, -1);
  return path || '/';
}
