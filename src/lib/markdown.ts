import MarkdownIt from 'markdown-it';
import sanitizeHtml from 'sanitize-html';

const md = new MarkdownIt({ html: true, linkify: true, typographer: true });

/**
 * Markdown → HTML for feed items. Relative links are rewritten to absolute so
 * they still resolve inside a reader.
 */
export function renderFeedHtml(body: string | undefined, origin: string): string {
  const html = md.render(body ?? '');
  const absolute = html
    .replace(/href="\/(?!\/)/g, `href="${origin}/`)
    .replace(/src="\/(?!\/)/g, `src="${origin}/`);
  return sanitizeHtml(absolute, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h1', 'h2', 'figure', 'figcaption']),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      img: ['src', 'alt', 'title', 'width', 'height'],
      code: ['class'],
      span: ['class'],
      pre: ['class'],
    },
  });
}

/** Markdown → plain text, for the llms.txt full dump and the search index. */
export function toPlainText(body: string | undefined): string {
  return (body ?? '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`>#-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
