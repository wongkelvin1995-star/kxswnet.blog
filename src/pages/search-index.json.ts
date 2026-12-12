import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { indexableRoutes } from '../lib/routes';
import { brands } from '../lib/brands';
import { tools } from '../data/tools';
import { allTerms } from '../data/wiki';
import { faqGroups } from '../data/faq';

/** 站内搜索索引：t 标题、u 地址、d 摘要、k 关键词、y 类型 */
export const GET: APIRoute = async () => {
  const routes = await indexableRoutes();
  const articles = await getCollection('articles', (a) => !a.data.draft);
  const tagMap = new Map(articles.map((a) => [`/articles/${a.id}/`, a.data.tags.join(' ')]));
  const items: { t: string; u: string; d: string; k: string; y: string }[] = [];
  for (const r of routes) {
    let k = '';
    let y: string = r.type === 'article' ? 'article' : r.type === 'tool' ? 'tool' : r.type === 'brand' ? 'brand' : 'page';
    if (r.type === 'article') k = tagMap.get(r.path) || '';
    if (r.type === 'brand') {
      const b = brands.find((x) => r.path === `/providers/${x.slug}/`)!;
      k = [b.name, b.enName, ...b.aliases, ...b.lineTags, ...b.regions, '机场'].filter(Boolean).join(' ');
    }
    if (r.type === 'tool') {
      const t = tools.find((x) => r.path === `/tools/${x.slug}/`)!;
      k = [t.name, t.kind, ...t.systems].join(' ');
    }
    items.push({ t: r.title, u: r.path, d: r.description.slice(0, 90), k, y });
  }
  for (const t of allTerms) items.push({ t: `${t.term}（百科词条）`, u: `/wiki/#${t.id}`, d: t.def.slice(0, 90), k: t.aka || '', y: 'term' });
  for (const g of faqGroups) for (const f of g.items) items.push({ t: f.q, u: `/faq/#${g.key}`, d: f.a.slice(0, 90), k: g.title, y: 'faq' });
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
