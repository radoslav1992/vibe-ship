/**
 * Fails the build if anything credential-shaped reaches the published output.
 *
 * This matches on the *shape of a value*, not on the name of a variable: the
 * site publishes an article about grepping for `service_role` and `sk_live`,
 * so a name-based grep would flag its own prose forever and then be ignored —
 * which is how these checks die.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const DIST = path.resolve('dist');

const RULES = [
  { name: 'JSON Web Token', re: /eyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\./g },
  { name: 'Stripe live key', re: /sk_live_[A-Za-z0-9]{16,}/g },
  { name: 'OpenAI-style key', re: /\bsk-[A-Za-z0-9_-]{32,}/g },
  { name: 'AWS access key id', re: /\bAKIA[0-9A-Z]{16}\b/g },
  { name: 'GitHub token', re: /\bgh[pousr]_[A-Za-z0-9]{30,}/g },
  { name: 'Google API key', re: /\bAIza[0-9A-Za-z_-]{30,}/g },
  { name: 'Private key block', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/g },
  {
    name: 'Assigned secret-looking env var',
    re: /(SERVICE_ROLE|SECRET_KEY|PRIVATE_KEY|ACCESS_TOKEN|API_KEY)[A-Z_]*\s*[:=]\s*["'][^"'\s]{20,}["']/g,
  },
];

const TEXT_EXTENSIONS = new Set([
  '.html', '.js', '.mjs', '.cjs', '.css', '.json', '.txt', '.xml', '.map', '.svg', '.webmanifest',
]);

async function walk(dir) {
  const out = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else if (TEXT_EXTENSIONS.has(path.extname(entry.name))) out.push(full);
  }
  return out;
}

const findings = [];

for (const file of await walk(DIST)) {
  const content = await fs.readFile(file, 'utf8');
  for (const rule of RULES) {
    for (const match of content.matchAll(rule.re)) {
      findings.push({
        file: path.relative(DIST, file),
        rule: rule.name,
        sample: `${match[0].slice(0, 24)}…`,
      });
    }
  }
}

if (findings.length) {
  console.error(`✗ ${findings.length} credential-shaped string(s) in the published output:`);
  for (const f of findings) {
    console.error(`  ${f.file}: ${f.rule} — ${f.sample}`);
    if (process.env.GITHUB_ACTIONS) console.error(`::error file=dist/${f.file}::${f.rule}`);
  }
  process.exit(1);
}

console.log('✓ no credential-shaped strings in dist/');
