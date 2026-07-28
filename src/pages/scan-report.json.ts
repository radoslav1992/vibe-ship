import type { APIContext } from 'astro';
import { SITE } from '../data/site';
import { getTemplates, isoDate, toolNameOf } from '../lib/content';
import { abs } from '../lib/seo';

/** The machine-readable version of every template's scan badge. */
export async function GET(context: APIContext) {
  const templates = await getTemplates();

  const report = {
    generator: SITE.name,
    scanner: templates[0]?.data.scan.scanner ?? 'vibeship-audit',
    templates: templates.map((t) => ({
      slug: t.id,
      name: t.data.name,
      tool: toolNameOf(t),
      stack: t.data.stack,
      url: abs(`/templates/${t.id}`, context.site),
      scan: {
        status: t.data.scan.status,
        date: isoDate(t.data.scan.date),
        summary: t.data.scan.summary,
        checks: t.data.scan.checks,
      },
    })),
  };

  return new Response(JSON.stringify(report, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
