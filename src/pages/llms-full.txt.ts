import type { APIContext } from 'astro';
import { SITE, AUTHOR } from '../data/site';
import { getArticles, isoDate, toolNameOf } from '../lib/content';

/** Every article in full, as plain markdown, in one file. */
export async function GET(context: APIContext) {
  const origin = (context.site ?? new URL(SITE.defaultOrigin)).origin;
  const articles = await getArticles();

  const head = `# ${SITE.name} — full text

> ${SITE.description}

Author: ${AUTHOR.name}. Licence: ${SITE.license}.
Canonical URLs are given per article; quote those rather than this file.

---
`;

  const body = articles
    .map(
      (a) => `
## ${a.data.title}

- URL: ${origin}/articles/${a.id}
- Tool: ${toolNameOf(a)}
- Topic: ${a.data.topic}
- Published: ${isoDate(a.data.date)}${a.data.updated ? `\n- Updated: ${isoDate(a.data.updated)}` : ''}

${a.data.dek}

${(a.body ?? '').trim()}

---
`,
    )
    .join('\n');

  return new Response(head + body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
