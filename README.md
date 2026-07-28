# VibeShip

Working notes on building real software with AI coding tools — one track per tool, every template
scanned before it is published.

A static [Astro](https://astro.build) site, built from the Claude Design handoff bundle
(`VibeShip.dc.html`), deployed to Cloudflare Pages from GitHub.

---

## Quick start

```bash
npm ci
npm run dev        # http://localhost:4321
npm run build      # → dist/
npm run preview    # serve dist/ locally
npm run check      # astro check (types, content schemas, templates)
```

Node 22.12+ is required (see `.nvmrc`).

## Before you deploy — the two things to change

1. **The domain.** `astro.config.mjs` falls back to `https://vibeship.dev`. Everything absolute —
   canonicals, `og:image`, the sitemap, RSS, `llms.txt` — is derived from it. Either edit that
   fallback or set a `SITE_URL` repository variable in GitHub (Settings → Secrets and variables →
   Actions → Variables).
2. **The author's real links.** `src/data/site.ts` holds the email, LinkedIn and GitHub URLs used in
   the `Person` structured data and on the About page. They are currently best guesses.

## Deploying to Cloudflare Pages

The repository ships two workflows:

| Workflow | Trigger | What it does |
| --- | --- | --- |
| `.github/workflows/ci.yml` | every push and PR | type-check, build, credential scan, `npm audit`, output check, internal link check |
| `.github/workflows/deploy.yml` | push to `main`, PRs from this repo | builds and deploys with `wrangler pages deploy` |

**One-time setup**

1. Create the Pages project (once, from any machine):
   ```bash
   npx wrangler pages project create vibeship --production-branch=main
   ```
2. Add two repository **secrets**:
   - `CLOUDFLARE_API_TOKEN` — a token with the *Cloudflare Pages: Edit* permission
   - `CLOUDFLARE_ACCOUNT_ID`
3. Optionally add repository **variables**:
   - `SITE_URL` — your production origin, e.g. `https://vibeship.dev`
   - `CLOUDFLARE_PROJECT_NAME` — if the project is not called `vibeship`

Push to `main` and the site deploys. Pull requests from this repository get their own preview URL;
forked PRs run CI only, because they cannot read the deployment secrets.

`wrangler.toml` records `pages_build_output_dir = "dist"`, so `npm run deploy` does the same thing
locally.

If you would rather let Cloudflare build it: connect the repo in the Pages dashboard with build
command `npm run build`, output directory `dist`, and set `SITE_URL` as an environment variable.

## What is in here

```
src/
  content/          articles · templates · books  (markdown, schema-validated)
  data/             site metadata, the ten tools, changelog.json
  components/       header, footer, search dialog, cards, SEO head, JSON-LD
  layouts/Base      the page shell every route uses
  lib/              content queries, SEO helpers, feed markdown, OG rendering
  pages/            routes and machine-readable endpoints
  styles/           design tokens (global.css) + vendored @font-face
public/fonts/       self-hosted woff2 — no third-party request on the critical path
scripts/            build-output link checker used by CI
```

### Routes

| Route | Notes |
| --- | --- |
| `/` | homepage |
| `/articles` | full index with the tool chooser above it |
| `/articles/[slug]` | article, with TOC, errata, paired template, related |
| `/articles/tool/[tool]` | one crawlable page per track |
| `/articles/topic/[topic]` | one per topic |
| `/templates`, `/templates/[slug]`, `/templates/tool/[tool]` | with scan results |
| `/books`, `/books/[slug]` | contents, free chapter, buy links |
| `/changelog` | dated entries, each with its own anchor |
| `/about`, `/404` | |

### Machine-readable

`/rss.xml` · `/rss/[tool].xml` (one per track) · `/sitemap-index.xml` · `/robots.txt` ·
`/llms.txt` · `/llms-full.txt` · `/search-index.json` · `/scan-report.json` ·
`/og/[slug].png` (one social card per page, rendered at build with satori)

## Adding content

Drop a markdown file into `src/content/articles/` — the filename is the slug:

~~~markdown
---
title: The thing I learned
dek: One sentence that also becomes the meta description and the feed summary.
tool: claude-code          # must be an id from src/data/tools.ts
topic: Security            # must be one of TOPICS in src/data/site.ts
date: 2026-08-01
updated: 2026-08-04        # optional
pairedTemplate: authenticated-saas-starter   # optional
errata:                    # optional banner
  body: What changed.
  changelog: 2026-07-22-claude-code-compaction
draft: false               # drafts render in dev, never in a build
---

## First section

Body copy. Code fences take a title:

```bash title="shell · step 1"
npm run build
```
~~~

The build fails loudly if a field is missing or a tool id is unknown — that is the schema in
`src/content.config.ts` doing its job. Reading time, related articles, the tool counts on the
homepage, the search index, the feeds, the sitemap and the social card are all derived; nothing
needs updating by hand.

Templates and books work the same way (`src/content/templates`, `src/content/books`); the changelog
is `src/data/changelog.json`, and each entry's `id` is its anchor on `/changelog`.

## SEO notes

What the build produces per page: one canonical URL (no trailing-slash duplicates — pages are
emitted as `about.html` and served at `/about`), a unique title and description, Open Graph and
Twitter tags with a real 1200×630 image, and JSON-LD — `Person` + `WebSite` everywhere, plus
`BlogPosting`, `Book`, `SoftwareSourceCode`, `BreadcrumbList`, `ItemList` or `ProfilePage`
depending on the route.

Beyond tags: fonts are self-hosted and preloaded (no render-blocking third-party request), images
go through `astro:assets` (responsive `srcset`, WebP), there is no client framework and only a few
kilobytes of hand-written JS, headings are ordered, every interactive element is keyboard-reachable,
and `public/_headers` sets a strict CSP plus immutable caching for hashed assets.

## Licence

Site code: MIT. Written content under `src/content/`: © Radoslav Dodnikov, all rights reserved,
except the course pack (CC BY-SA 4.0).
