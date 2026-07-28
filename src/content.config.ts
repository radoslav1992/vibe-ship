import { defineCollection } from 'astro:content';
import { z } from 'zod';
import { glob, file } from 'astro/loaders';
import { TOOLS } from './data/tools';
import { TOPICS } from './data/site';

const toolIds = TOOLS.map((t) => t.id) as [string, ...string[]];

const articles = defineCollection({
  loader: glob({ base: './src/content/articles', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    dek: z.string(),
    tool: z.enum(toolIds),
    topic: z.enum(TOPICS as unknown as [string, ...string[]]),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    /** Optional errata banner pointing at a changelog entry. */
    errata: z
      .object({
        body: z.string(),
        changelog: z.string(),
      })
      .optional(),
    /** Slug of the template that pairs with this piece. */
    pairedTemplate: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

const templates = defineCollection({
  loader: glob({ base: './src/content/templates', pattern: '**/*.md' }),
  schema: z.object({
    name: z.string(),
    dek: z.string(),
    tool: z.enum(toolIds),
    stack: z.string(),
    includes: z.array(z.string()).min(1),
    scan: z.object({
      status: z.enum(['pass', 'fail']),
      date: z.coerce.date(),
      scanner: z.string().default('vibeship-audit 0.9.4 + npm audit'),
      checks: z.array(
        z.object({
          name: z.string(),
          severity: z.enum(['crit', 'high', 'med', 'low']),
          result: z.string(),
          clean: z.boolean().default(true),
        }),
      ),
      summary: z.string(),
    }),
    screenshotDate: z.coerce.date(),
    order: z.number().default(99),
  }),
});

const books = defineCollection({
  loader: glob({ base: './src/content/books', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    short: z.string(),
    sub: z.string(),
    kind: z.string(),
    year: z.string(),
    dek: z.string(),
    meta: z.string(),
    formats: z.string(),
    isbn: z.string(),
    price: z.string(),
    priceValue: z.number().nullable().default(null),
    currency: z.string().default('EUR'),
    tools: z.array(z.string()),
    freeChapter: z.string(),
    freeChapterBody: z.array(z.string()).default([]),
    chapters: z.array(
      z.object({
        n: z.string(),
        t: z.string(),
        p: z.string(),
      }),
    ),
    order: z.number().default(99),
  }),
});

const changelog = defineCollection({
  loader: file('./src/data/changelog.json'),
  schema: z.object({
    id: z.string(),
    date: z.coerce.date(),
    tool: z.enum(toolIds),
    kind: z.string(),
    title: z.string(),
    body: z.string(),
    affects: z.string(),
    link: z
      .object({
        label: z.string(),
        href: z.string(),
      })
      .optional(),
  }),
});

export const collections = { articles, templates, books, changelog };
