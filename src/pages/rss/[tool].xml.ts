import rss from '@astrojs/rss';
import type { APIContext, GetStaticPaths } from 'astro';
import { SITE, AUTHOR } from '../../data/site';
import { TOOLS, type Tool } from '../../data/tools';
import { getArticles } from '../../lib/content';
import { renderFeedHtml } from '../../lib/markdown';

export const getStaticPaths = (() =>
  TOOLS.map((tool) => ({ params: { tool: tool.id }, props: { tool } }))) satisfies GetStaticPaths;

export async function GET(context: APIContext) {
  const tool = context.props.tool as Tool;
  const origin = (context.site ?? new URL(SITE.defaultOrigin)).origin;
  const articles = (await getArticles()).filter((a) => a.data.tool === tool.id);

  return rss({
    title: `${SITE.name} — ${tool.name}`,
    description: tool.description,
    site: origin,
    trailingSlash: false,
    xmlns: { atom: 'http://www.w3.org/2005/Atom' },
    customData: [
      `<language>${SITE.localeIETF.toLowerCase()}</language>`,
      `<copyright>${SITE.copyright}</copyright>`,
      `<atom:link href="${origin}/rss/${tool.id}.xml" rel="self" type="application/rss+xml"/>`,
    ].join(''),
    items: articles.map((article) => ({
      title: article.data.title,
      description: article.data.dek,
      pubDate: article.data.date,
      link: `/articles/${article.id}`,
      author: `${AUTHOR.email} (${AUTHOR.name})`,
      categories: [tool.name, article.data.topic],
      content: renderFeedHtml(article.body, origin),
    })),
  });
}
