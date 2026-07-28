import type { APIContext } from 'astro';
import {
  getArticles,
  getBooks,
  getTemplates,
  isoDate,
  toolNameOf,
} from '../lib/content';
import { toPlainText } from '../lib/markdown';

/**
 * The ⌘K index. Built at deploy time, fetched once on first open, searched in
 * the browser — nothing is sent anywhere.
 */
export async function GET(_context: APIContext) {
  const [articles, templates, books] = await Promise.all([
    getArticles(),
    getTemplates(),
    getBooks(),
  ]);

  const items = [
    ...articles.map((a) => ({
      title: a.data.title,
      meta: `${toolNameOf(a)} · ${isoDate(a.data.date)}`,
      kind: 'article',
      url: `/articles/${a.id}`,
      text: `${a.data.dek} ${a.data.topic} ${toPlainText(a.body)}`.toLowerCase().slice(0, 1200),
    })),
    ...templates.map((t) => ({
      title: t.data.name,
      meta: `${toolNameOf(t)} · ${t.data.stack}`,
      kind: 'template',
      url: `/templates/${t.id}`,
      text: `${t.data.dek} ${t.data.includes.join(' ')}`.toLowerCase(),
    })),
    ...books.map((b) => ({
      title: b.data.title,
      meta: b.data.kind,
      kind: 'book',
      url: `/books/${b.id}`,
      text: `${b.data.dek} ${b.data.chapters.map((c) => c.t).join(' ')}`.toLowerCase(),
    })),
    // Chapter titles are searchable and deep-link into their book.
    ...books.flatMap((b) =>
      b.data.chapters.map((c) => ({
        title: c.t,
        meta: `${b.data.short} · ${c.n}`,
        kind: 'chapter',
        url: `/books/${b.id}#contents`,
        text: `${b.data.title} ${c.t}`.toLowerCase(),
      })),
    ),
  ];

  return new Response(JSON.stringify(items), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
