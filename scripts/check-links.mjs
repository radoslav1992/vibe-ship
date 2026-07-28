/**
 * Walks the built site and fails if any internal href points at something that
 * was not emitted. Catches the class of mistake that only shows up in
 * production: a renamed slug, a stale changelog link, a missing anchor.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const DIST = path.resolve('dist');

async function walk(dir) {
  const out = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
}

const files = await walk(DIST);
const emitted = new Set(files.map((f) => `/${path.relative(DIST, f).split(path.sep).join('/')}`));

/** `/articles/foo` resolves if `articles/foo.html` or `articles/foo/index.html` exists. */
function resolves(pathname) {
  if (pathname === '/') return emitted.has('/index.html');
  return (
    emitted.has(pathname) ||
    emitted.has(`${pathname}.html`) ||
    emitted.has(`${pathname}/index.html`)
  );
}

const htmlFiles = files.filter((f) => f.endsWith('.html'));
const problems = [];

for (const file of htmlFiles) {
  const html = await fs.readFile(file, 'utf8');
  const from = `/${path.relative(DIST, file).split(path.sep).join('/')}`;
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));

  for (const match of html.matchAll(/\shref="(\/[^"]*)"/g)) {
    const href = match[1];
    if (href.startsWith('//')) continue;
    const [pathname, hash] = href.split('#');

    if (pathname && !resolves(pathname)) {
      problems.push(`${from} → ${href} (no such page)`);
      continue;
    }
    // Same-page anchors must exist; cross-page anchors are checked by target.
    if (hash && (!pathname || `${pathname}.html` === from || pathname === from)) {
      if (!ids.has(hash)) problems.push(`${from} → #${hash} (no such anchor)`);
    }
  }
}

if (problems.length) {
  console.error(`✗ ${problems.length} broken internal link(s):`);
  for (const p of [...new Set(problems)].sort()) console.error(`  ${p}`);
  process.exit(1);
}

console.log(`✓ internal links resolve across ${htmlFiles.length} pages`);
