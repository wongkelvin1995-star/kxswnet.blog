#!/usr/bin/env node
/**
 * HTTP 状态码检查：对预览或线上环境请求 Sitemap 中的全部 URL 与若干不存在的地址。
 * 用法：node scripts/check-http.mjs http://localhost:4329   （默认读取 dist/sitemap.xml）
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = (process.argv[2] || 'http://localhost:4329').replace(/\/$/, '');
const xml = fs.readFileSync(path.join(ROOT, 'dist/sitemap.xml'), 'utf8');
const urls = [...xml.matchAll(/<loc>https:\/\/kxswnet\.blog([^<]*)<\/loc>/g)].map((m) => m[1]);
const extra = ['/robots.txt', '/sitemap.xml', '/rss.xml', '/search-index.json', '/favicon.svg', '/images/og-default.png', '/search/'];
const missing = ['/this-page-does-not-exist/', '/providers/no-such-brand/', '/articles/no-such-article/'];
const out = { base, checkedAt: new Date().toISOString(), ok: 0, bad: [], notFoundOk: 0, notFoundBad: [], contentTypes: {} };
for (const u of [...urls, ...extra]) {
  const r = await fetch(base + u, { redirect: 'manual' });
  if (r.status === 200) out.ok++;
  else out.bad.push(`${u} → ${r.status}`);
  if (extra.includes(u)) out.contentTypes[u] = r.headers.get('content-type');
}
for (const u of missing) {
  const r = await fetch(base + u, { redirect: 'manual' });
  if (r.status === 404) out.notFoundOk++;
  else out.notFoundBad.push(`${u} → ${r.status}`);
}
out.total = urls.length + extra.length;
fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'docs/http-check.json'), JSON.stringify(out, null, 1));
console.log(`200：${out.ok}/${out.total}｜异常：${out.bad.length}｜不存在的地址返回 404：${out.notFoundOk}/${missing.length}`);
if (out.bad.length) console.log(out.bad.join('\n'));
if (out.notFoundBad.length) console.log(out.notFoundBad.join('\n'));
console.log(JSON.stringify(out.contentTypes));
