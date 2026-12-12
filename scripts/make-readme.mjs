#!/usr/bin/env node
/**
 * 根据站内数据重新生成仓库首页 README.md。
 * 数据来源：src/data/brands.json、src/data/site.ts、src/data/tools.ts、src/data/wiki.ts、src/data/faq.ts、src/content/articles/*.md。
 * 用法：npm run readme
 * 规则与网站一致：品牌按编辑展示顺序排列，不评分、不排名；资料缺失写“待核实”，不补写。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const need = (v, what) => {
  if (v == null || v === '' || (Array.isArray(v) && !v.length)) throw new Error(`make-readme：取不到 ${what}`);
  return v;
};

// ---------- 站点信息 ----------
const siteTs = read('src/data/site.ts');
const pick = (re, what) => need((siteTs.match(re) || [])[1], what);
const SITE = {
  url: pick(/url:\s*'([^']+)'/, 'SITE.url'),
  domain: pick(/domain:\s*'([^']+)'/, 'SITE.domain'),
  h1: pick(/h1:\s*'([^']+)'/, 'SITE.h1'),
  tagline: pick(/tagline:\s*'([^']+)'/, 'SITE.tagline'),
  intro: pick(/intro:\s*\n?\s*'([^']+)'/, 'SITE.intro'),
  dataDate: pick(/dataDate:\s*'([^']+)'/, 'SITE.dataDate'),
};
const u = (p) => `${SITE.url}${p}`;
const link = (label, p) => `[${label}](${u(p)})`;

// ---------- 品牌 ----------
const brands = need(JSON.parse(read('src/data/brands.json')).brands, '品牌数据');
const yuan = (n) => `¥${n}`;
const cell = (s) => String(s).replace(/\|/g, '\\|');
const brandRows = brands.map((b) => {
  const p = b.price || {};
  const price = p.minMonthly != null ? `${yuan(p.minMonthly)}${p.minMonthlyGb != null ? ` / ${p.minMonthlyGb} GB` : ''}` : '待核实';
  const line = b.lineTags && b.lineTags.length ? b.lineTags.join(' / ') : '待核实';
  const regions = b.regions && b.regions.length ? `${b.regions.length} 个` : '待核实';
  return `| ${b.rank} | ${link(cell(b.name), `/providers/${b.slug}/`)} | ${cell(line)} | ${price} | ${regions} |`;
});

// ---------- 文章 ----------
const CATS = [
  ['core', '科学上网核心知识'],
  ['tizi-tools', '梯子与工具研究'],
  ['crawler', '爬虫梯子专题'],
  ['providers', '机场推荐与资料'],
  ['clients-tech', '客户端与网络技术'],
];
const artDir = path.join(ROOT, 'src/content/articles');
const articles = fs
  .readdirSync(artDir)
  .filter((f) => f.endsWith('.md'))
  .sort()
  .map((f) => {
    const fm = (fs.readFileSync(path.join(artDir, f), 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/) || [])[1] || '';
    if (/^draft:\s*true/m.test(fm)) return null;
    return {
      slug: f.replace(/\.md$/, ''),
      h1: need((fm.match(/^h1:\s*"(.+)"\s*$/m) || [])[1], `${f} 的 h1`),
      category: need((fm.match(/^category:\s*(\S+)/m) || [])[1], `${f} 的 category`),
    };
  })
  .filter(Boolean);
const articleBlocks = CATS.map(([key, label]) => {
  const list = articles.filter((a) => a.category === key);
  return `<details>\n<summary>${label}（${list.length} 篇）</summary>\n\n${list.map((a) => `- ${link(a.h1, `/articles/${a.slug}/`)}`).join('\n')}\n\n</details>`;
}).join('\n\n');

// ---------- 工具、百科、FAQ ----------
const toolNames = [...read('src/data/tools.ts').matchAll(/slug:\s*'([^']+)',\s*\r?\n\s*name:\s*'([^']+)'/g)].map((m) => m[2]);
need(toolNames, '工具清单');
const wikiTs = read('src/data/wiki.ts');
const wikiGroups = need([...wikiTs.matchAll(/title:\s*'([^']+)'/g)].map((m) => m[1]), '百科分组');
// 只数带引号取值的条目，避开类型定义里的 `term: string`、`q: string`
const wikiTerms = (wikiTs.match(/\bterm:\s*['"`]/g) || []).length;
const faqCount = (read('src/data/faq.ts').match(/\bq:\s*['"`]/g) || []).length;
need(wikiTerms, '百科词条数');
need(faqCount, 'FAQ 条数');

// ---------- 正文 ----------
const md = `# ${SITE.h1}

**科学上网 · [${SITE.domain}](${u('/')})**

> ${SITE.tagline}

${SITE.intro}

## 科学上网是什么

“科学上网”是中文网络里的一个口语说法，泛指借助代理或 VPN 技术，让设备的网络请求先经过另一台服务器，再去访问目标网站。它说的是一类做法，不是某一款软件，也不是某一家服务。

一次经过代理的访问可以拆成四步：本地客户端接管请求，按某种代理协议加密后发往节点，节点代为访问目标网站，再把结果加密送回本地。由这个过程可以得出三条与品牌无关的常识：

- 访问速度不会比本地网络更快；
- 节点离你或离目标网站越远，延迟越高；
- 节点运营者处在链路中间，能看到你访问了哪些域名。

常见的四种方式：

| 方式 | 是什么 | 特点 |
|---|---|---|
| VPN | 把设备接入另一个网络的加密隧道 | 通常接管全部流量，多用于远程办公 |
| 代理协议 | Shadowsocks、VLESS、Trojan 等 | 可以按规则只代理部分流量 |
| 机场 | 出售代理节点订阅的商业服务 | 开箱即用，节点为多人共享 |
| 自建 | 自己租服务器搭建代理 | 独享可控，需要运维能力 |

完整说明见${link('科学上网是什么', '/wiki/what-is-kxsw/')}。使用相关工具与服务前，请先了解并遵守你所在国家或地区的法律法规，可参考${link('科学上网的合规边界', '/articles/kxsw-legal-compliance/')}与${link('风险观察', '/risk/')}。

## 科学上网知识与资料

| 入口 | 内容 |
|---|---|
| ${link('知识百科', '/wiki/')} | ${wikiTerms} 个术语，分为${wikiGroups.join('、')} ${wikiGroups.length} 组 |
| ${link('科学上网是什么', '/wiki/what-is-kxsw/')} · ${link('新手指南', '/guides/')} | 概念、原理、常见方式，以及第一次接触时的阅读顺序 |
| ${link('梯子知识', '/tizi/')} | 梯子、VPN、代理与机场的关系，以及选购时看哪些指标 |
| ${link('科学上网工具', '/tools/')} | ${toolNames.length} 份工具资料：${toolNames.join('、')} |
| ${link('客户端介绍', '/clients/')} · ${link('Windows', '/windows/')} · ${link('macOS', '/macos/')} · ${link('Android', '/android/')} · ${link('iOS', '/ios/')} | 各系统常见客户端的定位、订阅格式与兼容性 |
| ${link('网络协议', '/protocols/')} | Shadowsocks、VLESS、Trojan 等协议的原理与差别 |
| ${link('网络安全', '/security/')} · ${link('风险观察', '/risk/')} · ${link('免费工具', '/free-tools/')} | 订阅链接安全、DNS 与 WebRTC 泄漏、预付费与合规风险，免费工具的成本从哪里来 |
| ${link('爬虫梯子专题', '/crawler-proxy/')} · ${link('爬虫代理 IP', '/crawler-proxy/ip/')} | 合法、授权的数据采集知识：robots.txt、API 优先、访问频率与数据合规 |
| ${link('常见问题', '/faq/')} | ${faqCount} 个问题，覆盖概念、工具、机场套餐、客户端与安全 |

## 原创文章（${articles.length} 篇）

${articleBlocks}

全部文章见${link('文章中心', '/articles/')}。

## 机场品牌资料（${brands.length} 家）

以下是本站资料库收录的 ${brands.length} 家机场，按**编辑展示顺序**排列，不是测速排名，也不是评分高低。点击机场名称可查看该品牌在本站的资料页：全部套餐价格、线路与节点、客户端政策、退款条款与核实状态。

| # | 机场 | 线路（品牌标注） | 常规最低月付 | 节点地区 |
|---|---|---|---|---|
${brandRows.join('\n')}

- 资料核对日期：${SITE.dataDate}。价格为未计优惠码的标价，实际以各品牌官网结算页为准。
- “常规最低月付”是常规周期套餐的最低月付价及其每月流量，不含限时与试用套餐。
- 线路类型为品牌方资料。本站目前没有独立测试资料，不给任何品牌评分，也不排名。

按条件查找与横向比较：

| 入口 | 内容 |
|---|---|
| ${link('机场推荐与筛选器', '/providers/')} | 按月付预算、流量、线路、节点地区、支持系统筛选；资料未列的字段不算满足条件 |
| ${link('价格对比', '/pricing/')} | ${brands.length} 家品牌的月付、年付折月价与每 GB 成本 |
| ${link('品牌对比', '/compare/')} | 线路、节点、客户端政策、退款与试用条款的横向对照 |
| ${link('稳定性研究', '/stability/')} · ${link('测速研究', '/speed-test/')} | 提供方的延迟与测速记录，逐条标注来源与局限 |
| ${link('评测方法', '/methodology/')} | 资料来源、核实口径、分类规则与“暂无评分”的原因 |

## 推广披露

本站由${link('凯文', '/editor/')}运营。本页的机场名称链接指向本站的品牌资料页；资料页里的“官网”链接是推广链接，你通过这些链接注册或购买时，本站可能获得返利。品牌的先后是编辑展示顺序，本站不给品牌评分。完整说明见${link('推广合作披露', '/disclosure/')}。

请遵守你所在国家或地区的法律法规，合规使用网络服务。

<details>
<summary>本仓库的开发说明</summary>

本仓库是科学上网（${SITE.domain}）的网站源码：Astro 5 + TypeScript，纯静态输出。

| 命令 | 作用 |
|---|---|
| \`npm install\` | 安装依赖 |
| \`npm run dev\` | 本地开发 |
| \`npm run build\` | 构建到 \`dist/\` |
| \`npm run preview\` | 预览 \`dist/\` |
| \`npm run audit\` | 30 项自动化审计（需先构建），结果写到 \`docs/audit-result.json\` |
| \`npm run indexnow\` | 预览 IndexNow 待提交地址（加 \`-- --submit\` 才发送） |
| \`npm run extract:brands\` | \`content-source/\` 资料更新后，重新生成 \`src/data/brands.json\` |
| \`npm run readme\` | 根据站内数据重新生成本 README |

**目录**

| 目录 | 内容 |
|---|---|
| \`src/data/\` | \`brands.json\`（脚本生成，勿手改）、\`tools.ts\`、\`faq.ts\`、\`wiki.ts\`、\`site.ts\` |
| \`src/content/articles/\` | 原创文章（Markdown） |
| \`src/content/pages/\` | 专题与固定页面正文（Markdown） |
| \`src/lib/brands.ts\` | 品牌分类、核实状态、资料完整度的规则 |
| \`scripts/\` | 品牌资料提取、审计、状态码检查、IndexNow 提交与 README 生成脚本 |
| \`public/\` | 静态文件（favicon、分享图、IndexNow 密钥文件） |

以下内容只保存在本地，不入库：\`content-source/\`（原始资料库与作者资料，\`npm run extract:brands\` 需要它，构建不依赖它）、\`docs/\`（交付报告与审计结果）、\`scripts/generate-reports.mjs\`（报告生成脚本）。

**内容规则**

1. 作者凯文的身份是“网络爱好者”；含推广链接的页面必须在开头披露。
2. 本站没有独立测试资料：不写“实测 / 亲测”，不评分、不排名；品牌方提供的测速只能标为“提供方记录”。
3. 资料缺失写“待核实 / 资料未列”，不补写、不推测。
4. 发布与修改时间如实记录。
5. 推广链接统一 \`rel="sponsored nofollow noopener"\`。
6. 爬虫专题只写合法、授权的数据采集知识。

</details>
`;

fs.writeFileSync(path.join(ROOT, 'README.md'), md, 'utf8');
console.log(`已生成 README.md：${brands.length} 家品牌、${articles.length} 篇文章、${toolNames.length} 份工具资料、${wikiTerms} 个术语、${faqCount} 个问题`);
