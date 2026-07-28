// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

/**
 * The canonical origin. Override per-environment with SITE_URL so preview
 * deploys emit their own absolute URLs instead of pointing at production.
 */
const site = process.env.SITE_URL || 'https://vibeship.dev';

/**
 * Code blocks are coloured with the site palette rather than an off-the-shelf
 * theme, so listings sit inside the design instead of next to it.
 */
/** @type {import('shiki').ThemeRegistrationRaw} */
const vibeshipTheme = {
  name: 'vibeship',
  type: 'dark',
  colors: {
    'editor.background': '#16130F',
    'editor.foreground': '#E7E2D6',
  },
  settings: [
    { settings: { foreground: '#E7E2D6', background: '#16130F' } },
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: '#A0968A' } },
    {
      scope: ['string', 'string.quoted', 'meta.embedded.assembly'],
      settings: { foreground: '#E6B36A' },
    },
    {
      scope: ['keyword', 'storage', 'storage.type', 'keyword.control', 'keyword.operator.new'],
      settings: { foreground: '#E6B36A' },
    },
    {
      scope: ['entity.name.function', 'support.function', 'entity.name.tag'],
      settings: { foreground: '#7FB08A' },
    },
    {
      scope: ['constant.numeric', 'constant.language', 'support.constant', 'variable.parameter'],
      settings: { foreground: '#F0A88A' },
    },
    { scope: ['entity.name.type', 'support.type', 'support.class'], settings: { foreground: '#C9863F' } },
    { scope: ['punctuation', 'meta.brace'], settings: { foreground: '#C9B9A6' } },
    { scope: ['variable', 'meta.definition.variable'], settings: { foreground: '#E7E2D6' } },
  ],
};

/** Carries the fence meta (```bash title="…") through to the <pre> element. */
/** @type {import('shiki').ShikiTransformer} */
const titleTransformer = {
  name: 'fence-title',
  pre(node) {
    const raw = this.options.meta?.__raw ?? '';
    const match = /title="([^"]+)"/.exec(raw);
    if (match) node.properties['data-title'] = match[1];
  },
};

export default defineConfig({
  site,
  // `file` + `never` gives one canonical URL per page (/articles, never
  // /articles/). Cloudflare Pages serves `articles.html` at `/articles` and
  // 308s the trailing-slash variant, so there is nothing to de-duplicate.
  trailingSlash: 'never',
  build: {
    format: 'file',
    inlineStylesheets: 'auto',
  },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/og/'),
      serialize(item) {
        if (item.url === `${site}/`) item.priority = 1.0;
        else if (/\/(articles|templates|books|changelog)$/.test(item.url)) item.priority = 0.9;
        else item.priority = 0.7;
        return item;
      },
    }),
  ],
  image: {
    responsiveStyles: true,
  },
  markdown: {
    shikiConfig: {
      theme: vibeshipTheme,
      wrap: false,
      transformers: [titleTransformer],
    },
  },
  vite: {
    build: {
      assetsInlineLimit: 1024,
    },
  },
});
