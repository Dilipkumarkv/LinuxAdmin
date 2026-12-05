import { marked } from 'marked';
import DOMPurify from 'dompurify';

marked.setOptions({
  gfm: true,
  breaks: true
});

/**
 * Content lives in this repository, but task JSON is still data. Sanitise
 * every rendered fragment so a bad import or a future contribution cannot
 * inject HTML or event handlers into the app.
 */
function sanitize(html: string): string {
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    ADD_ATTR: ['target', 'rel'],
    FORBID_TAGS: ['style', 'iframe', 'form', 'input', 'button']
  });
}

export function renderMarkdown(markdown: string): string {
  return sanitize(marked.parse(markdown ?? '', { async: false }) as string);
}

/** Render an instruction without wrapping it in a block-level paragraph. */
export function renderMarkdownInline(markdown: string): string {
  return sanitize(marked.parseInline(markdown ?? '') as string);
}

/** Strip optional YAML front matter from a reference file. */
export function stripFrontMatter(markdown: string): string {
  return markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '').trim();
}
