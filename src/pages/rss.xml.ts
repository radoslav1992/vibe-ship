import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE, AUTHOR } from '../data/site';
import { getArticles, toolNameOf } from '../lib/content';
import { renderFeedHtml } from '../lib/markdown';

export async function GET(context: APIContext) {
  const articles = await getArticles();
  const origin = (context.site ?? new URL(SITE.defaultOrigin)).origin;

  return rss({
    title: `${SITE.name} — everything`,
    description: SITE.description,
    site: origin,
    trailingSlash: false,
    xmlns: { atom: 'http://www.w3.org/2005/Atom' },
    customData: [
      `<language>${SITE.localeIETF.toLowerCase()}</language>`,
      `<copyright>${SITE.copyright}</copyright>`,
      `<atom:link href="${origin}/rss.xml" rel="self" type="application/rss+xml"/>`,
      articles[0]
        ? `<lastBuildDate>${(articles[0].data.updated ?? articles[0].data.date).toUTCString()}</lastBuildDate>`
        : '',
    ].join(''),
    items: articles.map((article) => ({
      title: article.data.title,
      description: article.data.dek,
      pubDate: article.data.date,
      link: `/articles/${article.id}`,
      author: `${AUTHOR.email} (${AUTHOR.name})`,
      categories: [toolNameOf(article), article.data.topic],
      content: renderFeedHtml(article.body, origin),
    })),
  });
}
