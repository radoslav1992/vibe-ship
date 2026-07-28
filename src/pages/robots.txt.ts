import type { APIContext } from 'astro';
import { SITE } from '../data/site';

/**
 * Crawlers are welcome everywhere. The only thing excluded is the generated
 * social-image directory, which has no content worth indexing.
 */
export function GET(context: APIContext) {
  const origin = (context.site ?? new URL(SITE.defaultOrigin)).origin;

  const body = `# ${SITE.name} — ${SITE.shortDescription}
User-agent: *
Allow: /
Disallow: /og/

# Machine-readable maps of this site
Sitemap: ${origin}/sitemap-index.xml

# A plain-text map for language models lives at:
# ${origin}/llms.txt
# ${origin}/llms-full.txt
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
