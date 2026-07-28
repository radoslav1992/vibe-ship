import { getCollection, type CollectionEntry } from 'astro:content';
import { TOOLS, TOOL_BY_ID } from '../data/tools';

export type Article = CollectionEntry<'articles'>;
export type Template = CollectionEntry<'templates'>;
export type Book = CollectionEntry<'books'>;
export type ChangelogEntry = CollectionEntry<'changelog'>;

const isPublished = (a: Article) => import.meta.env.DEV || !a.data.draft;

/** Articles, newest first. */
export async function getArticles(): Promise<Article[]> {
  const all = await getCollection('articles', isPublished);
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getTemplates(): Promise<Template[]> {
  const all = await getCollection('templates');
  return all.sort((a, b) => a.data.order - b.data.order);
}

export async function getBooks(): Promise<Book[]> {
  const all = await getCollection('books');
  return all.sort((a, b) => a.data.order - b.data.order);
}

/** Changelog, newest first. */
export async function getChangelog(): Promise<ChangelogEntry[]> {
  const all = await getCollection('changelog');
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Per-track article and template counts, used on the tool cards. */
export async function getToolCounts() {
  const [articles, templates] = await Promise.all([getArticles(), getTemplates()]);
  return TOOLS.map((tool) => ({
    ...tool,
    articleCount: articles.filter((a) => a.data.tool === tool.id).length,
    templateCount: templates.filter((t) => t.data.tool === tool.id).length,
  }));
}

export type ToolWithCounts = Awaited<ReturnType<typeof getToolCounts>>[number];

/** 200 wpm, rounded up, floored at one minute. */
export function readingTime(body: string | undefined): string {
  const words = (body ?? '').trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min`;
}

/** `2026-07-24` — stable, sortable, and what the design shows. */
export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** `24 July 2026` — used in <time> element text where prose reads better. */
export function longDate(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function updatedLabel(article: Article): string {
  return article.data.updated
    ? `updated ${isoDate(article.data.updated)}`
    : `published ${isoDate(article.data.date)}`;
}

export function toolNameOf(entry: { data: { tool: string } }): string {
  return TOOL_BY_ID.get(entry.data.tool)?.name ?? entry.data.tool;
}

/**
 * Related reading: same tool first, then same topic, then newest — never the
 * article itself.
 */
export function relatedArticles(current: Article, all: Article[], limit = 3): Article[] {
  const others = all.filter((a) => a.id !== current.id);
  const score = (a: Article) =>
    (a.data.tool === current.data.tool ? 2 : 0) + (a.data.topic === current.data.topic ? 1 : 0);
  return others
    .slice()
    .sort((a, b) => score(b) - score(a) || b.data.date.valueOf() - a.data.date.valueOf())
    .slice(0, limit);
}

/** The template shown alongside an article: explicit pairing, else same tool. */
export function pairedTemplate(article: Article, templates: Template[]): Template | undefined {
  if (article.data.pairedTemplate) {
    const explicit = templates.find((t) => t.id === article.data.pairedTemplate);
    if (explicit) return explicit;
  }
  return templates.find((t) => t.data.tool === article.data.tool) ?? templates[0];
}

/** The most recent change that mentions this article's track. */
export function latestChangeFor(tool: string, changelog: ChangelogEntry[]) {
  return changelog.find((c) => c.data.tool === tool);
}
