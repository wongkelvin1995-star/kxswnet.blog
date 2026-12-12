import type { APIRoute } from 'astro';
import { indexableRoutes } from '../lib/routes';
import { abs, isoDate } from '../lib/seo';

/** Sitemap 只包含可索引、返回 200、有内容价值的规范页面；lastmod 取真实修改日期 */
export const GET: APIRoute = async () => {
  const routes = await indexableRoutes();
  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    routes.map((r) => `  <url><loc>${abs(r.path)}</loc><lastmod>${isoDate(r.lastmod)}</lastmod></url>`).join('\n') +
    `\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
