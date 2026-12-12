import { getCollection } from 'astro:content';
import { tools } from '../data/tools';
import { brands } from './brands';

const STATIC: Record<string, string> = {
  '/': '首页',
  '/tools/': '科学上网工具资料库',
  '/providers/': '科学上网机场推荐',
  '/wiki/': '科学上网知识百科',
  '/articles/': '原创文章中心',
  '/faq/': '科学上网常见问题',
};

let cache: Map<string, string> | null = null;
/** 站内路径 → 链接文字（用于“相关资料”等模块，保证锚文本与目标页一致） */
export async function labelMap(): Promise<Map<string, string>> {
  if (cache) return cache;
  const m = new Map(Object.entries(STATIC));
  for (const p of await getCollection('pages')) m.set(`/${p.data.path}/`, p.data.navLabel);
  for (const t of tools) m.set(`/tools/${t.slug}/`, t.name);
  for (const b of brands) m.set(`/providers/${b.slug}/`, `${b.name}资料`);
  for (const a of await getCollection('articles')) m.set(`/articles/${a.id}/`, a.data.h1);
  cache = m;
  return m;
}
export async function linkLabel(href: string): Promise<string> {
  const m = await labelMap();
  return m.get(href) || href;
}
