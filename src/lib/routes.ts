import { getCollection } from 'astro:content';
import { brands } from './brands';
import { tools } from '../data/tools';
import { SITE } from '../data/site';

export interface RouteInfo {
  path: string;
  lastmod: Date;
  type: 'home' | 'hub' | 'page' | 'article' | 'tool' | 'brand';
  title: string;
  description: string;
}

/** 模板类页面（品牌页、工具页、列表页）的真实发布日期；内容变更时在此如实更新 */
export const TEMPLATE_PAGES_DATE = new Date('2026-12-11');

/** 全部可索引页面：Sitemap、搜索索引与审计脚本共用同一份清单 */
export async function indexableRoutes(): Promise<RouteInfo[]> {
  const articles = await getCollection('articles', (a) => !a.data.draft);
  const pages = await getCollection('pages');
  const latestArticle = articles.reduce((m, a) => (a.data.updated > m ? a.data.updated : m), TEMPLATE_PAGES_DATE);
  const d = TEMPLATE_PAGES_DATE;
  const out: RouteInfo[] = [
    { path: '/', lastmod: latestArticle, type: 'home', title: SITE.title, description: SITE.description },
    { path: '/providers/', lastmod: d, type: 'hub', title: '科学上网机场推荐', description: `${brands.length} 家机场品牌资料与智能筛选` },
    { path: '/tools/', lastmod: d, type: 'hub', title: '科学上网工具资料库', description: '客户端、内核、测速与 IP 检测工具' },
    { path: '/wiki/', lastmod: d, type: 'hub', title: '科学上网知识百科', description: '术语、线路、协议与客户端词条' },
    { path: '/faq/', lastmod: d, type: 'hub', title: '科学上网常见问题', description: '64 个问题分八组解答' },
    { path: '/articles/', lastmod: latestArticle, type: 'hub', title: '科学上网原创文章中心', description: `${articles.length} 篇原创文章` },
  ];
  for (const p of pages) out.push({ path: `/${p.data.path}/`, lastmod: p.data.updated, type: 'page', title: p.data.h1, description: p.data.description });
  for (const a of articles) out.push({ path: `/articles/${a.id}/`, lastmod: a.data.updated, type: 'article', title: a.data.h1, description: a.data.summary });
  for (const t of tools) out.push({ path: `/tools/${t.slug}/`, lastmod: d, type: 'tool', title: t.name, description: t.positioning });
  for (const b of brands) out.push({ path: `/providers/${b.slug}/`, lastmod: d, type: 'brand', title: `${b.name}机场资料`, description: b.positioning || '' });
  return out;
}
