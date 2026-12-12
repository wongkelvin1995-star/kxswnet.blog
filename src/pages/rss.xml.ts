import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE, AUTHOR } from '../data/site';
import { abs } from '../lib/seo';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = async () => {
  const items = (await getCollection('articles', (a) => !a.data.draft)).sort((a, b) => b.data.published.getTime() - a.data.published.getTime() || a.id.localeCompare(b.id));
  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel>\n` +
    `<title>${esc(SITE.name)} 原创文章</title>\n<link>${abs('/')}</link>\n<description>${esc(SITE.description)}</description>\n<language>zh-CN</language>\n` +
    items
      .map(
        (a) =>
          `<item><title>${esc(a.data.h1)}</title><link>${abs(`/articles/${a.id}/`)}</link><guid isPermaLink="true">${abs(`/articles/${a.id}/`)}</guid><pubDate>${a.data.published.toUTCString()}</pubDate><author>${esc(AUTHOR.name)}</author><description>${esc(a.data.summary)}</description></item>`,
      )
      .join('\n') +
    `\n</channel></rss>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
