import { SITE } from '../data/site';

/**
 * Absolute URL for a path. `site` is configured in astro.config.mjs and
 * overridden per-environment with SITE_URL.
 */
export function abs(path: string, site: URL | undefined): string {
  const origin = (site ?? new URL(SITE.defaultOrigin)).origin;
  if (path.startsWith('http')) return path;
  return `${origin}${normalise(path)}`;
}

/** One canonical form per page: leading slash, no trailing slash, no index. */
export function normalise(path: string): string {
  let p = path.split('#')[0].split('?')[0];
  if (!p.startsWith('/')) p = `/${p}`;
  p = p.replace(/index\.html$/, '').replace(/\.html$/, '');
  if (p.length > 1) p = p.replace(/\/+$/, '');
  return p || '/';
}

export function canonicalFrom(url: URL, site: URL | undefined): string {
  return abs(normalise(url.pathname), site);
}

/** `/og/<slug>.png` — social image rendered at build time. */
export function ogImagePath(slug: string): string {
  return `/og/${slug}.png`;
}

/** Titles are suffixed with the site name except on the homepage. */
export function pageTitle(title: string, isHome = false): string {
  if (isHome) return title;
  return `${title} · ${SITE.name}`;
}

/** Trim a description to a length search engines will actually display. */
export function clampDescription(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > 60 ? lastSpace : cut.length)}…`;
}
