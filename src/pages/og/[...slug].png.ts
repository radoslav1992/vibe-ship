import type { APIContext, GetStaticPaths } from 'astro';
import { SITE } from '../../data/site';
import { TOOLS } from '../../data/tools';
import {
  getArticles,
  getBooks,
  getTemplates,
  isoDate,
  readingTime,
  toolNameOf,
} from '../../lib/content';
import { renderOg, type OgInput } from '../../lib/og';

/**
 * One social image per page, rendered at build time and served with an
 * immutable cache header. Nothing is generated at request time.
 */
export const getStaticPaths = (async () => {
  const [articles, templates, books] = await Promise.all([
    getArticles(),
    getTemplates(),
    getBooks(),
  ]);

  const staticCards: { slug: string; og: OgInput }[] = [
    {
      slug: 'default',
      og: {
        eyebrow: SITE.tagline,
        title: 'Ship it with the model. Keep it after the demo.',
        footnote: 'working notes on AI coding tools',
      },
    },
    {
      slug: 'articles',
      og: {
        eyebrow: 'Articles',
        title: 'One track per tool, because they fail differently.',
        footnote: `${articles.length} articles`,
      },
    },
    {
      slug: 'templates',
      og: {
        eyebrow: 'Templates',
        title: 'Starting points that are safe on day one.',
        footnote: `${templates.length} scanned templates`,
        variant: 'ink',
      },
    },
    {
      slug: 'books',
      og: {
        eyebrow: 'Books & guides',
        title: "Longer arguments that don't fit in a post.",
        footnote: `${books.length} titles · one free`,
      },
    },
    {
      slug: 'changelog',
      og: {
        eyebrow: 'Changelog & errata',
        title: "The tools moved. Here's what that broke.",
        footnote: 'corrections are dated',
      },
    },
    {
      slug: 'about',
      og: {
        eyebrow: 'About',
        title: 'Written by one person who ships and grades.',
        footnote: 'Radoslav Dodnikov · Sofia',
      },
    },
  ];

  return [
    ...staticCards.map((c) => ({ params: { slug: c.slug }, props: { og: c.og } })),

    ...TOOLS.map((tool) => ({
      params: { slug: `tool-${tool.id}` },
      props: {
        og: {
          eyebrow: `Track · ${tool.name}`,
          title: tool.blurb,
          footnote: `${tool.name} · vibeship.dev`,
        } satisfies OgInput,
      },
    })),

    ...articles.map((article) => ({
      params: { slug: article.id },
      props: {
        og: {
          eyebrow: `${toolNameOf(article)} · ${article.data.topic}`,
          title: article.data.title,
          footnote: `${readingTime(article.body)} · ${isoDate(article.data.date)}`,
        } satisfies OgInput,
      },
    })),

    ...templates.map((template) => ({
      params: { slug: `template-${template.id}` },
      props: {
        og: {
          eyebrow: `Template · ${toolNameOf(template)}`,
          title: template.data.name,
          footnote: `scan ${template.data.scan.status} · ${isoDate(template.data.scan.date)}`,
          variant: 'ink',
        } satisfies OgInput,
      },
    })),

    ...books.map((book) => ({
      params: { slug: `book-${book.id}` },
      props: {
        og: {
          eyebrow: book.data.kind,
          title: book.data.title,
          footnote: `${book.data.meta} · ${book.data.price}`,
          variant: 'ink',
        } satisfies OgInput,
      },
    })),
  ];
}) satisfies GetStaticPaths;

export async function GET(context: APIContext) {
  const png = await renderOg(context.props.og as OgInput);
  return new Response(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
