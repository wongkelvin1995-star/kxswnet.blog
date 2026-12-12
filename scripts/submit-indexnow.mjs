#!/usr/bin/env node
/**
 * IndexNow 提交脚本：只提交实际新增、更新、删除的 URL。
 *
 * 工作方式：
 *   1. 读取 dist/ 中 Sitemap 列出的页面，对每页 <main> 的内容计算哈希；
 *   2. 与上次成功提交后保存的清单 docs/indexnow-manifest.json 比较；
 *   3. 默认只打印差异（dry-run）；加 --submit 才真正提交，成功后更新清单。
 *
 * 用法：
 *   npm run build
 *   node scripts/submit-indexnow.mjs            # 预览将要提交的 URL
 *   node scripts/submit-indexnow.mjs --submit   # 网站上线并能访问密钥文件后再执行
 *
 * 注意：IndexNow 只是通知搜索引擎页面有变化，不保证收录，也不保证排名。
 * 不要在内容没有变化时重复提交全部页面。
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const HOST = 'kxswnet.blog';
const MANIFEST = path.join(ROOT, 'docs', 'indexnow-manifest.json');
const SUBMIT = process.argv.includes('--submit');

const keyFile = fs.readdirSync(path.join(ROOT, 'public')).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) {
  console.error('public/ 下没有找到 IndexNow 密钥文件（32 位十六进制 .txt）');
  process.exit(1);
}
const key = keyFile.replace('.txt', '');
if (fs.readFileSync(path.join(ROOT, 'public', keyFile), 'utf8').trim() !== key) {
  console.error('密钥文件内容与文件名不一致');
  process.exit(1);
}
if (!fs.existsSync(path.join(DIST, 'sitemap.xml'))) {
  console.error('请先运行 npm run build');
  process.exit(1);
}

const xml = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
const urls = [...xml.matchAll(/<loc>https:\/\/kxswnet\.blog([^<]*)<\/loc>/g)].map((m) => m[1]);
const current = {};
for (const u of urls) {
  const html = fs.readFileSync(path.join(DIST, u, 'index.html'), 'utf8');
  // 只对正文区（不含侧栏）取哈希，避免侧栏文章轮换造成“全站都变了”的假象
  const main = (html.match(/<main[^>]*>([\s\S]*?)<\/main>/) || ['', html])[1];
  current[u] = crypto.createHash('sha256').update(main).digest('hex').slice(0, 16);
}
const prev = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')).pages : {};
const added = urls.filter((u) => !(u in prev));
const changed = urls.filter((u) => u in prev && prev[u] !== current[u]);
const removed = Object.keys(prev).filter((u) => !(u in current));
const list = [...added, ...changed, ...removed].map((u) => `https://${HOST}${u}`);

console.log(`新增 ${added.length}｜更新 ${changed.length}｜删除 ${removed.length}｜未变化 ${urls.length - added.length - changed.length}`);
if (!list.length) {
  console.log('没有需要提交的 URL。');
  process.exit(0);
}
for (const u of list.slice(0, 20)) console.log('  ' + u);
if (list.length > 20) console.log(`  …共 ${list.length} 个`);

if (!SUBMIT) {
  console.log('\n当前为预览模式，未提交。确认网站已上线且 https://' + HOST + '/' + keyFile + ' 可以访问后，加 --submit 提交。');
  process.exit(0);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key, keyLocation: `https://${HOST}/${keyFile}`, urlList: list }),
});
console.log(`IndexNow 响应：HTTP ${res.status}`);
if (res.status === 200 || res.status === 202) {
  fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
  fs.writeFileSync(MANIFEST, JSON.stringify({ submittedAt: new Date().toISOString(), count: list.length, pages: current }, null, 1));
  console.log('已更新提交清单 docs/indexnow-manifest.json');
} else {
  console.error('提交未成功，清单未更新。常见原因：密钥文件无法访问（403）、URL 不属于该主机（422）、请求过于频繁（429）。');
  process.exit(1);
}
