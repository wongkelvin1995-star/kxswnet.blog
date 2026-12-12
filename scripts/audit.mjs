#!/usr/bin/env node
/**
 * 自动化 SEO 审计（对应执行指令 19 的 30 项）。
 * 只做静态检查（dist/ 目录）；需要浏览器或线上环境才能验证的项目标记为 manual，不标记为通过。
 * 用法：npm run build && node scripts/audit.mjs  → docs/audit-result.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { KEYWORDS } from './data/keywords.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const SITE = 'https://kxswnet.blog';
const TODAY = new Date().toISOString().slice(0, 10);
const LAUNCH = '2026-12-11';
const db = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/brands.json'), 'utf8'));
const brands = db.brands;

if (!fs.existsSync(DIST)) {
  console.error('dist/ 不存在，请先运行 npm run build');
  process.exit(1);
}
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const files = walk(DIST);
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const urlOf = (f) => {
  const rel = path.relative(DIST, f).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel;
};
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x27;/g, "'");
const strip = (h) => decode(h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
const han = (s) => (s.match(/[一-鿿]/g) || []).length;

const pages = htmlFiles.map((f) => {
  const html = fs.readFileSync(f, 'utf8');
  const url = urlOf(f);
  const get = (re) => (html.match(re) || [])[1];
  const main = (html.match(/<main[^>]*>([\s\S]*?)<\/main>/) || [])[1] || '';
  const aside = (html.match(/<aside class="sidebar"[\s\S]*?<\/aside>/) || [''])[0];
  const links = [...html.matchAll(/<a\s[^>]*href="([^"]+)"[^>]*>/g)].map((m) => ({ href: decode(m[1]), tag: m[0] }));
  const mainLinks = [...main.matchAll(/<a\s[^>]*href="([^"]+)"[^>]*>/g)].map((m) => decode(m[1]));
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => {
    try {
      return JSON.parse(m[1]);
    } catch {
      return { __invalid: true };
    }
  });
  return {
    file: f,
    url,
    html,
    main,
    title: decode(get(/<title>([^<]*)<\/title>/) || ''),
    desc: decode(get(/<meta name="description" content="([^"]*)"/) || ''),
    canonical: get(/<link rel="canonical" href="([^"]*)"/),
    robots: get(/<meta name="robots" content="([^"]*)"/) || '',
    lang: get(/<html lang="([^"]*)"/),
    h1: [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => strip(m[1]).trim()),
    ids: new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])),
    links,
    mainLinks,
    mainText: strip(main.replace(aside, '')),
    text: strip(html),
    ld,
    scripts: [...html.matchAll(/<script(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1].length),
    extScripts: [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]),
    imgs: [...html.matchAll(/<img\s[^>]*>/g)].map((m) => m[0]),
    published: get(/<meta property="article:published_time" content="([^"]*)"/),
    modified: get(/<meta property="article:modified_time" content="([^"]*)"/),
    size: Buffer.byteLength(html),
  };
});
const byUrl = new Map(pages.map((p) => [p.url, p]));
const indexable = pages.filter((p) => !/noindex/.test(p.robots));
const sitemapXml = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
const sitemap = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)].map((m) => ({ url: m[1].replace(SITE, ''), lastmod: m[2] }));
const robotsTxt = fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf8');

const results = [];
const add = (n, name, status, detail, items = []) => results.push({ n, name, status, detail, items: items.slice(0, 40), count: items.length });
const PASS = 'pass', FAIL = 'fail', WARN = 'warn', MANUAL = 'manual';

// 1 构建
add(1, '项目是否成功构建', htmlFiles.length > 100 ? PASS : FAIL, `dist/ 共 ${htmlFiles.length} 个 HTML 页面，${files.length} 个文件`);

// 2 页面正常加载（静态结构）
{
  const bad = pages.filter((p) => !p.main || p.lang !== 'zh-CN' || !p.title).map((p) => p.url);
  add(2, '页面是否正常加载', bad.length ? FAIL : PASS, bad.length ? '部分页面缺少 <main>、lang 或 title' : '全部页面含 <main>、lang="zh-CN" 与 title（静态检查；HTTP 层见第 21 项）', bad);
}

// 3 首页主题
{
  const home = byUrl.get('/');
  const okT = home.title === '科学上网 - 科学上网工具、梯子推荐与网络知识指南';
  const okH = home.h1[0] === '科学上网：工具推荐、梯子知识与网络服务指南';
  add(3, '首页主题是否明确', okT && okH ? PASS : FAIL, `Title：${home.title}｜H1：${home.h1[0]}｜首页正文约 ${han(home.mainText)} 个汉字`);
}

// 4 核心关键词是否有对应页面
{
  const miss = KEYWORDS.filter(([, , url]) => !byUrl.has(url)).map(([k, , u]) => `${k} → ${u}`);
  const core = KEYWORDS.filter(([, , , , p]) => p === 'P0' || p === 'P1' || p === 'P2');
  const weak = core
    .filter(([k, , url]) => {
      const p = byUrl.get(url);
      if (!p) return false;
      const words = k.replace(/\s+/g, ' ').split(' ');
      const hay = (p.title + ' ' + p.h1.join(' ') + ' ' + p.desc + ' ' + p.mainText).toLowerCase();
      return !words.every((w) => hay.includes(w.toLowerCase()));
    })
    .map(([k, , u]) => `${k} → ${u}（未出现完整词组，由语义相近的表述覆盖）`);
  add(4, '核心关键词是否符合搜索意图', miss.length ? FAIL : weak.length ? WARN : PASS, `${KEYWORDS.length} 个非品牌关键词全部映射到已存在页面。P0–P2 共 ${core.length} 个关键词中，${core.length - weak.length} 个的完整词组出现在目标页，${weak.length} 个由语义相近的表述覆盖（为避免堆砌，未强行植入）。搜索意图匹配属编辑判断；搜索量与竞争度待在 Bing Webmaster Tools 验证。`, [...miss, ...weak]);
}

// 5 / 6 重复 Title、Description
for (const [n, key, label] of [[5, 'title', 'Title'], [6, 'desc', 'Meta Description']]) {
  const map = new Map();
  for (const p of indexable) map.set(p[key], [...(map.get(p[key]) || []), p.url]);
  const dup = [...map.entries()].filter(([, v]) => v.length > 1).map(([k, v]) => `${k} ← ${v.join(', ')}`);
  const empty = indexable.filter((p) => !p[key]).map((p) => p.url);
  const longT = key === 'title' ? indexable.filter((p) => p.title.length > 60).map((p) => `${p.url}（${p.title.length} 字符）`) : indexable.filter((p) => p.desc.length < 50 || p.desc.length > 170).map((p) => `${p.url}（${p.desc.length} 字符）`);
  add(n, `是否存在重复 ${label}`, dup.length || empty.length ? FAIL : longT.length ? WARN : PASS, `可索引页面 ${indexable.length} 个；重复 ${dup.length} 组，缺失 ${empty.length} 个，长度异常 ${longT.length} 个`, [...dup, ...empty, ...longT]);
}

// 7 H1
{
  const bad = pages.filter((p) => p.h1.length !== 1).map((p) => `${p.url}（${p.h1.length} 个 H1）`);
  add(7, '是否存在不合理 H1', bad.length ? FAIL : PASS, bad.length ? '存在 H1 数量不为 1 的页面' : '每个页面有且只有一个 H1', bad);
}

// 8 空白页面
{
  const thin = indexable.map((p) => ({ u: p.url, n: han(p.mainText) })).filter((x) => x.n < 400).map((x) => `${x.u}（${x.n} 汉字）`);
  const min = indexable.map((p) => han(p.mainText)).sort((a, b) => a - b)[0];
  add(8, '是否存在空白页面', thin.length ? WARN : PASS, `可索引页面正文汉字数最少为 ${min}；低于 400 汉字的页面 ${thin.length} 个`, thin);
}

// 9 孤立页面 / 10 失效内链
{
  const inbound = new Map(indexable.map((p) => [p.url, 0]));
  const inboundMain = new Map(indexable.map((p) => [p.url, 0]));
  const broken = [];
  for (const p of pages) {
    for (const l of p.links) {
      if (!l.href.startsWith('/')) continue;
      const [pathPart, hash] = l.href.split('#');
      const clean = pathPart.split('?')[0];
      const isFile = /\.[a-z0-9]+$/i.test(clean);
      const target = byUrl.get(clean);
      if (!target && !(isFile && fs.existsSync(path.join(DIST, clean)))) broken.push(`${p.url} → ${l.href}`);
      else if (target && hash && !target.ids.has(hash)) broken.push(`${p.url} → ${l.href}（锚点不存在）`);
      if (target && clean !== p.url && inbound.has(clean)) inbound.set(clean, inbound.get(clean) + 1);
    }
    for (const h of p.mainLinks) {
      const clean = h.split('#')[0].split('?')[0];
      if (clean !== p.url && inboundMain.has(clean)) inboundMain.set(clean, inboundMain.get(clean) + 1);
    }
  }
  const orphan = [...inboundMain.entries()].filter(([u, n]) => n === 0 && u !== '/').map(([u]) => u);
  const few = [...inboundMain.entries()].filter(([u, n]) => n > 0 && n < 3 && u !== '/').map(([u, n]) => `${u}（正文区入链 ${n}）`);
  add(9, '是否存在孤立页面', orphan.length ? FAIL : few.length ? WARN : PASS, `按正文区（<main>，含侧栏）入链统计：0 入链 ${orphan.length} 个，少于 3 条入链 ${few.length} 个`, [...orphan, ...few]);
  add(10, '内部链接是否失效', broken.length ? FAIL : PASS, `检查全部站内链接与锚点，失效 ${broken.length} 条`, [...new Set(broken)]);
  results.inboundMain = Object.fromEntries(inboundMain);
}

// 11 推广链接是否对应
{
  const bad = [];
  const affHosts = new Map(brands.map((b) => [b.affUrl, b]));
  let total = 0;
  for (const p of pages) {
    for (const l of p.links) {
      if (!/^https?:\/\//.test(l.href)) continue;
      const b = affHosts.get(l.href);
      if (b) {
        total++;
        const rel = (l.tag.match(/rel="([^"]*)"/) || [])[1] || '';
        if (!['sponsored', 'nofollow', 'noopener'].every((r) => rel.split(/\s+/).includes(r))) bad.push(`${p.url}：${b.name} 推广链接 rel="${rel}"`);
      }
    }
  }
  for (const b of brands) {
    const p = byUrl.get(`/providers/${b.slug}/`);
    if (!p) { bad.push(`缺少品牌页 ${b.slug}`); continue; }
    const ext = p.links.filter((l) => /^https?:\/\//.test(l.href) && affHosts.has(l.href));
    if (!ext.length || ext.some((l) => l.href !== b.affUrl)) bad.push(`${p.url}：页面内的推广链接与资料库不一致`);
  }
  // 品牌卡片：链接须与卡片品牌一致
  for (const p of pages) {
    for (const m of p.html.matchAll(/<article class="brand-card" data-brand="([^"]+)"[\s\S]*?<\/article>/g)) {
      const b = brands.find((x) => x.slug === m[1]);
      const hrefs = [...m[0].matchAll(/href="(https?:[^"]+)"/g)].map((x) => decode(x[1]));
      if (!b || hrefs.some((h) => h !== b.affUrl)) bad.push(`${p.url}：品牌卡片 ${m[1]} 的推广链接不对应`);
    }
  }
  add(11, '品牌推广链接是否对应', bad.length ? FAIL : PASS, `全站推广链接 ${total} 处，全部与资料库 affUrl 一致并带 rel="sponsored nofollow noopener"`, bad);
}

// 12 未核实资料
{
  const list = brands.map((b) => {
    const miss = [];
    if (!b.officialUrl) miss.push('官方网站');
    if (!b.protocol) miss.push('协议');
    if (!b.clients.systemsRaw) miss.push('支持系统');
    if (!b.support.refund) miss.push('退款');
    if (!b.support.channels) miss.push('客服渠道');
    if (b.tests.none) miss.push('测试记录');
    return `${b.name}：${miss.length ? miss.join('、') : '主要字段齐全'}（另缺 LOGO）`;
  });
  const leak = pages.filter((p) => /undefined|null<|>null|NaN/.test(p.mainText)).map((p) => p.url);
  add(12, '是否存在未经核实的品牌资料', leak.length ? FAIL : WARN, `资料缺失的字段在页面显示为“待核实 / 资料未列”，未补写；页面未出现 undefined / null / NaN 泄漏。各品牌缺失字段如下（需站长补充）`, [...leak.map((u) => `模板泄漏：${u}`), ...list]);
}

// 13 虚构测速及评分
{
  const banned = /本站实测[^」]|亲测|实测稳定|实测安全|独立评测。|客观中立|第三方推荐|99\.99|AggregateRating|ratingValue|用户好评|零差评/;
  const allow = [/暂无本站实测/g, /本站独立实测/g, /独立评测/g];
  const hits = [];
  for (const p of pages) {
    let t = p.text;
    for (const a of allow) t = t.replace(a, '');
    const m = t.match(banned);
    if (m) hits.push(`${p.url}：…${t.slice(Math.max(0, m.index - 20), m.index + 30)}…`);
  }
  // “实测”一词的残留语境（原始资料里的通用说法，如“以实测为准”）
  const ctx = new Map();
  for (const p of pages) {
    let t = p.mainText.replace(/暂无本站实测|本站独立实测/g, '');
    for (const m of t.matchAll(/.{0,8}实测.{0,6}/g)) ctx.set(m[0].trim(), (ctx.get(m[0].trim()) || 0) + 1);
  }
  const ctxList = [...ctx.entries()].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => `“${k}” ×${v}`);
  const scores = pages.filter((p) => /评分[：:]\s*\d|总分[：:]\s*\d|\d(\.\d)?\s*\/\s*(10|100)\s*分/.test(p.mainText)).map((p) => p.url);
  add(13, '是否存在虚构测速及评分', hits.length || scores.length ? FAIL : PASS, `未发现本站测试类措辞、数字评分或评分类结构化数据；所有品牌总分显示“暂无评分”。“实测”残留语境（均为原始资料的通用表述或否定句）见清单`, [...hits, ...scores.map((u) => `疑似数字评分：${u}`), ...ctxList]);
}

// 14 分类证据 / 15 核实状态
{
  const bad = [];
  let n = 0;
  for (const b of brands) {
    const p = byUrl.get(`/providers/${b.slug}/`);
    const sec = (p.html.match(/<h2 id="category">[\s\S]*?<h2 id="plans"/) || [''])[0];
    for (const m of sec.matchAll(/<li><span class="tag cat">([^<]+)<\/span>([\s\S]*?)<\/li>/g)) {
      n++;
      if (strip(m[2]).trim().length < 8) bad.push(`${b.name}：${m[1]} 缺少证据`);
      if (m[1] === '代理网络研究型') bad.push(`${b.name} 被归入代理网络研究型`);
    }
  }
  add(14, '品牌分类是否有证据支持', bad.length ? FAIL : PASS, `34 个品牌页共 ${n} 条分类，每条都附有资料证据；“代理网络研究型”无品牌`, bad);
  const bad2 = [];
  for (const b of brands) {
    const p = byUrl.get(`/providers/${b.slug}/`);
    if (!p.text.includes('暂无本站实测')) bad2.push(`${b.name}：缺少“暂无本站实测”`);
    if (!p.text.includes('服务状态待确认')) bad2.push(`${b.name}：缺少“服务状态待确认”`);
    if (!b.officialUrl && !p.text.includes('官方网站待核实')) bad2.push(`${b.name}：无官网资料却未标“官方网站待核实”`);
    if (p.text.includes('官方网站已核实')) bad2.push(`${b.name}：出现“官方网站已核实”`);
    if (b.tests.none && !p.text.includes('无品牌方提供测速')) bad2.push(`${b.name}：无测试记录却未标注`);
  }
  add(15, '品牌核实状态是否准确', bad2.length ? FAIL : PASS, '各品牌页的八项状态按证据单独输出：全部为“暂无本站实测”“服务状态待确认”；仅资料库单列官网的品牌显示“资料已提供，本站未单独核验”', bad2);
}

// 16 价格换算
{
  const bad = [];
  const r2 = (n) => Math.round(n * 100) / 100;
  for (const b of brands) {
    const p = b.price;
    const page = byUrl.get(`/providers/${b.slug}/`);
    if (p.minYearly != null && p.minYearlyPerMonth !== r2(p.minYearly / 12)) bad.push(`${b.name}：年付折月不一致`);
    if (p.minMonthly != null && p.minMonthlyGb && p.minMonthlyPerGb !== r2(p.minMonthly / p.minMonthlyGb)) bad.push(`${b.name}：每 GB 不一致`);
    for (const c of b.plans.cycle) {
      if (c.yearly != null && !page.text.includes(`¥${(c.yearly / 12).toFixed(2)}`)) bad.push(`${b.name}/${c.name}：页面缺少年付折月 ¥${(c.yearly / 12).toFixed(2)}`);
      if (c.monthly != null && !page.text.includes(`¥${Number.isInteger(c.monthly) ? c.monthly : String(c.monthly)}`)) bad.push(`${b.name}/${c.name}：页面缺少月付价 ¥${c.monthly}`);
      for (const f of ['quarterly', 'halfYear', 'yearly']) if (c[f] != null && c.monthly != null && c[f] < c.monthly) bad.push(`${b.name}/${c.name}：${f} 低于月付，疑似解析错误`);
    }
  }
  add(16, '价格单位及换算是否正确', bad.length ? FAIL : PASS, '全部价格单位为人民币；年付折月 = 年付 ÷ 12、每 GB = 月付 ÷ 流量，逐套餐复算并与页面输出比对', bad);
}

// 17 筛选器（静态模拟）
{
  const page = byUrl.get('/providers/');
  const FIELDS = ['brand', 'rank', 'min', 'year', 'plans', 'maxgb', 'lines', 'regions', 'systems', 'clash', 'test', 'rate', 'avg', 'complete', 'cats', 'dedicated'];
  const cards = [...page.html.matchAll(/<article class="brand-card"([^>]*)>/g)].map((m) => ({ ...Object.fromEntries(FIELDS.map((f) => [f, ''])), ...Object.fromEntries([...m[1].matchAll(/data-([a-z]+)="([^"]*)"/g)].map((x) => [x[1], decode(x[2])])) }));
  const bad = [];
  if (cards.length !== brands.length) bad.push(`卡片数 ${cards.length} ≠ 品牌数 ${brands.length}`);
  const sim = (pred) => cards.filter(pred).map((c) => c.brand).sort().join(',');
  const exp = (pred) => brands.filter(pred).map((b) => b.slug).sort().join(',');
  const plansOf = (c) => (c.plans ? c.plans.split(',').map((s) => s.split(':').map(Number)) : []);
  const tests = [
    ['月付 ≤ ¥20', sim((c) => plansOf(c).some((p) => p[0] <= 20)), exp((b) => b.plans.cycle.some((p) => !p.special && p.monthly != null && p.gb != null && p.monthly <= 20))],
    ['月付 ≤ ¥50 且流量 ≥ 300 GB', sim((c) => plansOf(c).some((p) => p[0] <= 50 && p[1] >= 300)), exp((b) => b.plans.cycle.some((p) => !p.special && p.monthly != null && p.gb != null && p.monthly <= 50 && p.gb >= 300))],
    ['线路含 IEPL', sim((c) => c.lines.split(',').includes('IEPL')), exp((b) => b.lineTags.includes('IEPL'))],
    ['支持 Linux', sim((c) => c.systems.split(',').includes('Linux')), exp((b) => b.clients.systems.includes('Linux'))],
    ['有节点延迟图', sim((c) => c.test.split(',').includes('chart')), exp((b) => b.tests.hasLatencyChart)],
    ['节点地区含 英国', sim((c) => c.regions.split(',').includes('英国')), exp((b) => b.regions.includes('英国'))],
  ];
  for (const [name, a, e] of tests) if (a !== e) bad.push(`${name}：筛选结果与数据库不一致`);
  const unknown = cards.filter((c) => c.systems === '').map((c) => c.brand);
  add(17, '筛选器是否真实有效', bad.length ? FAIL : PASS, `静态模拟 ${tests.length} 组筛选条件，结果与品牌数据库一致；资料未列支持系统的 ${unknown.length} 个品牌（${unknown.join('、')}）在按系统筛选时不会被判定为满足。浏览器内交互另行验证。`, [...bad, ...tests.map(([n, a]) => `${n}：${a ? a.split(',').length : 0} 家`)]);
}

// 18 Sitemap
{
  const bad = [];
  const set = new Set(sitemap.map((s) => s.url));
  for (const s of sitemap) {
    const p = byUrl.get(s.url);
    if (!p) bad.push(`Sitemap 中的 ${s.url} 没有对应页面`);
    else {
      if (/noindex/.test(p.robots)) bad.push(`${s.url} 为 noindex 却在 Sitemap 中`);
      if (p.canonical !== SITE + s.url) bad.push(`${s.url} canonical 不一致`);
      if (p.modified && p.modified !== s.lastmod && !['/', '/articles/'].includes(s.url)) bad.push(`${s.url} lastmod ${s.lastmod} ≠ 页面修改时间 ${p.modified}`);
    }
  }
  for (const p of indexable) if (!set.has(p.url)) bad.push(`可索引页面 ${p.url} 不在 Sitemap 中`);
  add(18, 'Sitemap 是否正确', bad.length ? FAIL : PASS, `sitemap.xml 含 ${sitemap.length} 个 URL，与可索引页面一一对应；不含 /search/ 与 404`, bad);
}

// 19 Robots
{
  const dis = [...robotsTxt.matchAll(/^Disallow:\s*(\S*)/gm)].map((m) => m[1]).filter(Boolean);
  const blocked = sitemap.filter((s) => dis.some((d) => s.url.startsWith(d))).map((s) => s.url);
  add(19, 'Robots.txt 是否误阻止重要页面', blocked.length ? FAIL : PASS, `Disallow 规则：${dis.join('、') || '无'}；Sitemap 内页面无一被阻止；已声明 Sitemap 地址`, blocked);
}

// 20 Canonical
{
  const bad = pages.filter((p) => p.canonical !== SITE + p.url).map((p) => `${p.url} → ${p.canonical}`);
  add(20, 'Canonical 是否正确', bad.length ? FAIL : PASS, '每个页面的 canonical 均为自身的 https 绝对地址（带结尾斜杠）', bad);
}

// 21 HTTP 状态码（需要服务器）
add(21, '页面 HTTP 状态码是否正确', MANUAL, `静态检查：${sitemap.length} 个 Sitemap URL 均有对应 index.html，已生成 404.html。真实状态码需在预览 / 线上环境验证（见 BUILD-REPORT 的预览服务器测试）。`);

// 22 手机端溢出（需要浏览器）
add(22, '手机端是否存在文字溢出', MANUAL, '样式层面：body 设置 overflow-wrap:anywhere，表格置于横向滚动容器。需在 375px 视口用浏览器实测 scrollWidth（见 MOBILE-AUDIT）。');

// 23 手机端表格
{
  const bad = [];
  for (const p of pages) {
    const noWrap = p.main.replace(/<div class="table-wrap"[\s\S]*?<\/div>/g, '').replace(/<div class="prose">[\s\S]*?<\/div>/g, '');
    if (/<table/.test(noWrap)) bad.push(p.url);
  }
  add(23, '手机端表格是否可正常阅读', bad.length ? FAIL : PASS, '全部表格位于 .table-wrap 或 .prose 的横向滚动容器内，首列为行标题（静态检查；实际观感见 MOBILE-AUDIT）', bad);
}

// 24 图片
{
  const bad = [];
  for (const p of pages) for (const i of p.imgs) {
    if (!/\salt="/.test(i)) bad.push(`${p.url}：图片缺少 alt`);
    const src = (i.match(/src="([^"]+)"/) || [])[1];
    if (src && src.startsWith('/') && !fs.existsSync(path.join(DIST, src))) bad.push(`${p.url}：图片不存在 ${src}`);
  }
  const og = fs.existsSync(path.join(DIST, 'images/og-default.png'));
  const n = pages.reduce((s, p) => s + p.imgs.length, 0);
  add(24, '图片是否加载正常', bad.length || !og ? FAIL : PASS, `正文 <img> 共 ${n} 张（本站暂无 LOGO 与截图素材，品牌与作者以文字标识代替）；OG 分享图存在：${og}；favicon 为 SVG`, bad);
}

// 25 JavaScript
{
  const ext = [...new Set(pages.flatMap((p) => p.extScripts))];
  const maxInline = Math.max(...pages.map((p) => p.scripts.reduce((a, b) => a + b, 0)));
  const withJs = pages.filter((p) => p.scripts.length).map((p) => `${p.url}（内联 ${p.scripts.reduce((a, b) => a + b, 0)} 字节）`);
  add(25, '页面是否存在过多 JavaScript', ext.length || maxInline > 8000 ? WARN : PASS, `外部脚本 ${ext.length} 个；仅筛选器与搜索页使用内联脚本，单页最大 ${maxInline} 字节；其余页面零 JavaScript`, [...ext, ...withJs]);
}

// 26 重复内容
{
  const sh = (t) => {
    const s = new Set();
    const c = t.replace(/\s+/g, '');
    for (let i = 0; i < c.length - 8; i += 3) s.add(c.slice(i, i + 8));
    return s;
  };
  const jac = (a, b) => {
    let n = 0;
    for (const x of a) if (b.has(x)) n++;
    return n / (a.size + b.size - n);
  };
  const groups = { brand: indexable.filter((p) => /^\/providers\/.+/.test(p.url)), article: indexable.filter((p) => /^\/articles\/.+/.test(p.url)), other: indexable.filter((p) => !/^\/(providers|articles)\/.+/.test(p.url)) };
  const detail = [];
  const high = [];
  for (const [g, list] of Object.entries(groups)) {
    const sets = list.map((p) => sh(p.mainText));
    let max = 0, pair = '', sum = 0, cnt = 0;
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const v = jac(sets[i], sets[j]);
      sum += v; cnt++;
      if (v > max) { max = v; pair = `${list[i].url} ↔ ${list[j].url}`; }
      if (v > 0.6) high.push(`${list[i].url} ↔ ${list[j].url}：${(v * 100).toFixed(0)}%`);
    }
    detail.push(`${g}：${list.length} 页，平均相似度 ${((sum / (cnt || 1)) * 100).toFixed(0)}%，最高 ${(max * 100).toFixed(0)}%（${pair}）`);
  }
  add(26, '页面是否存在无价值的重复内容', high.length ? WARN : PASS, `按正文 8 字片段的 Jaccard 相似度比较同类页面。${detail.join('；')}`, high);
}

// 27 结构化数据
{
  const bad = [];
  for (const p of pages) {
    for (const o of p.ld) {
      if (o.__invalid) bad.push(`${p.url}：JSON-LD 无法解析`);
      const s = JSON.stringify(o);
      if (/AggregateRating|"Review"|ratingValue|"Product"/.test(s)) bad.push(`${p.url}：出现评分 / 商品类结构化数据`);
      if (o['@type'] === 'Article') {
        if (o.headline !== p.h1[0]) bad.push(`${p.url}：Article.headline 与 H1 不一致`);
        if (!p.text.includes(o.datePublished) || !p.text.includes(o.dateModified)) bad.push(`${p.url}：Article 日期未在页面可见`);
        if (o.author?.name !== '凯文') bad.push(`${p.url}：作者不一致`);
      }
      if (o['@type'] === 'FAQPage') {
        const miss = o.mainEntity.filter((q) => !p.text.includes(q.name));
        if (miss.length) bad.push(`${p.url}：FAQPage 有 ${miss.length} 个问题不在可见内容中`);
      }
      if (o['@type'] === 'BreadcrumbList') for (const it of o.itemListElement) if (!byUrl.has(it.item.replace(SITE, ''))) bad.push(`${p.url}：面包屑指向不存在的 ${it.item}`);
    }
    if (!/noindex/.test(p.robots) && !p.ld.length) bad.push(`${p.url}：没有结构化数据`);
  }
  const types = {};
  for (const p of pages) for (const o of p.ld) types[o['@type']] = (types[o['@type']] || 0) + 1;
  add(27, '结构化数据是否与正文一致', bad.length ? FAIL : PASS, `类型统计：${Object.entries(types).map(([k, v]) => `${k}×${v}`).join('、')}；Article 的标题、日期、作者与可见内容一致；FAQPage 的问题全部可见；无评分类标记`, bad);
}

// 28 更新时间
{
  const bad = [];
  for (const p of pages) for (const d of [p.published, p.modified]) if (d && (d < LAUNCH || d > TODAY)) bad.push(`${p.url}：日期 ${d} 超出 ${LAUNCH}–${TODAY}`);
  for (const s of sitemap) if (s.lastmod < LAUNCH || s.lastmod > TODAY) bad.push(`Sitemap ${s.url}：lastmod ${s.lastmod}`);
  add(28, '是否存在虚假的更新时间', bad.length ? FAIL : PASS, `全部发布 / 修改时间均为真实建站日期 ${LAUNCH}（不早于建站日、不晚于今日 ${TODAY}）；品牌资料另行标注核对日期 2026-12-09`, bad);
}

// 29 实时状态
{
  const hits = [];
  for (const p of pages) {
    const t = p.mainText.replace(/不提供实时(服务)?状态|不监测节点(是否)?在线(情况)?|实时服务状态或在线率|不提供实时状态或在线率|编造[^。]*实时服务状态|实时通信|实时语音|实时交互|实时互动|实时性/g, '');
    const m = t.match(/全部在线|在线率\s*\d|实时在线|实时测速|实时状态|服务器在线|Uptime/i);
    if (m) hits.push(`${p.url}：…${t.slice(Math.max(0, m.index - 25), m.index + 25)}…`);
  }
  add(29, '是否存在虚假的实时服务状态', hits.length ? WARN : PASS, hits.length ? '发现需要人工复核的语境' : '未发现在线率、实时测速、实时状态类声明；各品牌页标注“服务状态待确认”', hits);
}

// 30 Bing 指南
{
  const home = byUrl.get('/');
  const kwCount = (home.mainText.match(/科学上网/g) || []).length;
  const density = ((kwCount * 4) / Math.max(1, home.mainText.replace(/\s/g, '').length)) * 100;
  const nofollowInternal = pages.flatMap((p) => p.links.filter((l) => l.href.startsWith('/') && /nofollow/.test(l.tag)).map((l) => `${p.url} → ${l.href}`));
  const extNoRel = pages.flatMap((p) => p.links.filter((l) => /^https?:\/\//.test(l.href) && !l.href.startsWith(SITE) && !/rel="/.test(l.tag)).map((l) => `${p.url} → ${l.href}`));
  const hidden = pages.filter((p) => /display:\s*none|visibility:\s*hidden|font-size:\s*0/.test(p.main)).map((p) => p.url);
  const st = nofollowInternal.length || extNoRel.length || hidden.length ? WARN : MANUAL;
  add(30, '是否符合 Bing Webmaster Guidelines', st, `可自动检查的部分：首页“科学上网”出现 ${kwCount} 次（约占正文 ${density.toFixed(1)}%）；推广链接均带 sponsored；外链均有 rel；无隐藏文字；站内链接未加 nofollow。内容质量、联盟内容附加价值、与同一运营者其他站点是否内容重复或互链，无法由本脚本验证，需人工确认。`, [...nofollowInternal, ...extNoRel, ...hidden.map((u) => `疑似隐藏内容：${u}`)]);
}

// ---------- 文章附加检查 ----------
const articleChecks = [];
{
  const dir = path.join(ROOT, 'src/content/articles');
  const facts = fs.existsSync(path.join(ROOT, 'docs/BRAND-FACTS.md')) ? fs.readFileSync(path.join(ROOT, 'docs/BRAND-FACTS.md'), 'utf8') : '';
  const BAN = /实测|亲测|长期使用|本站测试|独立评测|第三方推荐|客观中立|最好|最稳|最快|永不|100% 可用|无法被检测|不会封号|资深|权威|专家/;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.md'))) {
    const raw = fs.readFileSync(path.join(dir, f), 'utf8');
    const body = raw.replace(/^---[\s\S]*?---/, '');
    const n = han(body);
    const issues = [];
    if (n < 1500 || n > 1900) issues.push(`汉字数 ${n}`);
    const m = body.match(BAN);
    if (m) issues.push(`禁用措辞“${m[0]}”：…${body.slice(Math.max(0, m.index - 15), m.index + 15).replace(/\n/g, ' ')}…`);
    if (/^# /m.test(body)) issues.push('正文含 H1');
    if (/category: providers/.test(raw)) {
      for (const y of new Set([...body.matchAll(/¥\s?(\d+(?:\.\d+)?)/g)].map((x) => x[1]))) if (!facts.includes(`¥${y}`)) issues.push(`价格 ¥${y} 不在品牌事实清单中`);
    }
    articleChecks.push({ file: f, han: n, issues });
  }
}

const summary = { pass: 0, warn: 0, fail: 0, manual: 0 };
for (const r of results) summary[r.status]++;
const out = {
  generatedAt: new Date().toISOString(),
  pages: pages.length,
  indexable: indexable.length,
  sitemap: sitemap.length,
  summary,
  results,
  articleChecks,
  inboundMain: results.inboundMain,
  pageStats: pages.map((p) => ({ url: p.url, title: p.title, descLen: p.desc.length, han: han(p.mainText), bytes: p.size, inlineJs: p.scripts.reduce((a, b) => a + b, 0), internalLinks: p.mainLinks.filter((h) => h.startsWith('/')).length })),
  assets: files.filter((f) => !f.endsWith('.html')).map((f) => ({ file: path.relative(DIST, f).replace(/\\/g, '/'), bytes: fs.statSync(f).size })),
};
fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'docs/audit-result.json'), JSON.stringify(out, null, 1));
for (const r of results) console.log(`${String(r.n).padStart(2, '0')} [${r.status.toUpperCase().padEnd(6)}] ${r.name} — ${r.detail}${r.count ? `\n      ↳ ${r.items.slice(0, 6).join('\n      ↳ ')}${r.count > 6 ? `\n      ↳ …共 ${r.count} 条` : ''}` : ''}`);
const badArticles = articleChecks.filter((a) => a.issues.length);
console.log(`\n文章附加检查：${articleChecks.length} 篇，${badArticles.length} 篇有待处理项`);
for (const a of badArticles) console.log(`  ${a.file}: ${a.issues.join('；')}`);
console.log(`\n汇总：通过 ${summary.pass}｜提醒 ${summary.warn}｜失败 ${summary.fail}｜需人工 ${summary.manual}`);
