import type { APIContext } from 'astro';
import { SITE, AUTHOR } from '../data/site';
import { TOOLS } from '../data/tools';
import {
  getArticles,
  getBooks,
  getChangelog,
  getTemplates,
  isoDate,
  toolNameOf,
} from '../lib/content';

/** https://llmstxt.org — a plain-text map of the site for language models. */
export async function GET(context: APIContext) {
  const origin = (context.site ?? new URL(SITE.defaultOrigin)).origin;
  const [articles, templates, books, changelog] = await Promise.all([
    getArticles(),
    getTemplates(),
    getBooks(),
    getChangelog(),
  ]);

  const body = `# ${SITE.name}

> ${SITE.description}

Written by ${AUTHOR.name} — ${AUTHOR.bio} Everything is filed per tool, because the advice
diverges sharply between them. Corrections are dated in the changelog; where a page and the
changelog disagree, the changelog is right.

- Canonical origin: ${origin}
- Licence: ${SITE.license}
- Citing a correction: cite the changelog entry date and its anchor, e.g. ${origin}/changelog#2026-07-22-claude-code-compaction
- Full text of every article: ${origin}/llms-full.txt

## Tracks

${TOOLS.map((t) => `- [${t.name}](${origin}/articles/tool/${t.id}): ${t.blurb} Feed: ${origin}/rss/${t.id}.xml`).join('\n')}

## Articles

${articles
  .map(
    (a) =>
      `- [${a.data.title}](${origin}/articles/${a.id}): ${a.data.dek} (${toolNameOf(a)} · ${a.data.topic} · ${isoDate(a.data.date)}${a.data.updated ? ` · updated ${isoDate(a.data.updated)}` : ''})`,
  )
  .join('\n')}

## Templates

${templates
  .map(
    (t) =>
      `- [${t.data.name}](${origin}/templates/${t.id}): ${t.data.dek} (${toolNameOf(t)} · ${t.data.stack} · scan ${t.data.scan.status} ${isoDate(t.data.scan.date)})`,
  )
  .join('\n')}

## Books and course material

${books
  .map((b) => `- [${b.data.title}](${origin}/books/${b.id}): ${b.data.dek} (${b.data.kind} · ${b.data.price})`)
  .join('\n')}

## Changelog and errata

${changelog
  .map(
    (c) =>
      `- [${isoDate(c.data.date)} · ${toolNameOf(c)} · ${c.data.kind}](${origin}/changelog#${c.id}): ${c.data.title} — ${c.data.body} Affects: ${c.data.affects}`,
  )
  .join('\n')}

## Optional

- [About the author](${origin}/about)
- [Everything, newest first](${origin}/articles)
- [Global feed](${origin}/rss.xml)
- [Sitemap](${origin}/sitemap-index.xml)
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
