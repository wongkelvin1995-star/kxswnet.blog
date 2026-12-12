#!/usr/bin/env node
/**
 * 品牌资料提取脚本
 * - 递归扫描 content-source/ 下的机场 MD（只读，不修改原始资料）
 * - 输出独立的结构化品牌数据库 src/data/brands.json
 * - 缺失字段保持 null（页面显示“待核实”），不补造任何数据
 * - 同一品牌出现在多份资料时记录冲突，不自动覆盖
 *
 * 用法：node scripts/extract-brands.mjs [--debug]
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC_DIR = path.join(ROOT, 'content-source');
const OUT = path.join(ROOT, 'src', 'data', 'brands.json');
const DEBUG = process.argv.includes('--debug');

/** 固定的品牌 slug（URL 一经发布不应变动） */
const SLUGS = {
  灵动云: 'lingdongyun',
  暮光加速: 'muguang',
  微风网络: 'weifeng',
  飞猫云: 'feimaoyun',
  大佬云: 'dalaoyun',
  飞V: 'flyv',
  浪网: 'wavenet',
  隐形人: 'yinxingren',
  梯子云: 'tiziyun',
  无忧连接: 'wuyou',
  Firefly: 'firefly',
  全球云: 'quanqiuyun',
  唯兔云: 'weituyun',
  灵猫网络: 'lingmao',
  跨界云: 'kuajieyun',
  闪跃: 'shanyue',
  Sogo云: 'sogoyun',
  星岛梦: 'xingdaomeng',
  光速云: 'guangsuyun',
  'U1S1（有一说一）': 'u1s1',
  U1S1: 'u1s1',
  极连云: 'jilianyun',
  光年梯: 'guangnianti',
  宇宙云: 'yuzhouyun',
  二猫云: 'ermaoyun',
  一翻云: 'yifanyun',
  边缘节点: 'edgenova',
  可信云: 'kexinyun',
  速界: 'sujie',
  快狸: 'kuaili',
  榴莲云: 'liulianyun',
  闪电云: 'shandianyun',
  环球云: 'huanqiuyun',
  神行云: 'shenxingyun',
  云界云: 'yunjieyun',
};

const SECTION_KEYS = {
  一: 'basic',
  二: 'lines',
  三: 'plans',
  四: 'traffic',
  五: 'clients',
  六: 'media',
  七: 'coupon',
  八: 'support',
  九: 'purchase',
  十: 'tests',
};

function walk(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

function splitKV(text) {
  // 全角冒号：通用键值；键内允许括号说明
  let m = text.match(/^((?:[^：:，。｜|（(]|（[^）]*）|\([^)]*\)){1,30}?)：\s*(.*)$/);
  if (m && !/^https?$/i.test(m[1].trim())) return { t: 'kv', k: m[1].trim(), v: m[2].trim() };
  // 半角冒号：只接受短键 + 空格
  m = text.match(/^([^：:，。｜|（(\s]{1,8}):\s+(.*)$/);
  if (m && !/^https?$/i.test(m[1])) return { t: 'kv', k: m[1].trim(), v: m[2].trim() };
  return { t: 'li', text: text.trim() };
}

function parseBlocks(lines) {
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    if (/^\|/.test(line)) {
      const rows = [];
      while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
      const cells = rows
        .filter((r) => !/^\|\s*:?-{2,}/.test(r))
        .map((r) =>
          r
            .replace(/^\||\|\s*$/g, '')
            .split('|')
            .map((c) => c.trim()),
        );
      blocks.push({ t: 'table', head: cells[0], rows: cells.slice(1) });
      continue;
    }
    let m = line.match(/^- (.*)$/);
    if (m) {
      const item = splitKV(m[1]);
      item.children = [];
      i++;
      while (i < lines.length && /^\s{2,}- /.test(lines[i])) {
        item.children.push(lines[i].replace(/^\s+- /, '').trim());
        i++;
      }
      blocks.push(item);
      continue;
    }
    m = line.match(/^(\d+)\.\s+(.*)$/);
    if (m) {
      const start = parseInt(m[1], 10);
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) items.push(lines[i++].replace(/^\d+\.\s+/, '').trim());
      blocks.push({ t: 'ol', start, items });
      continue;
    }
    if (/^【.*】/.test(line.trim())) {
      blocks.push({ t: 'h', text: line.trim() });
      i++;
      continue;
    }
    blocks.push({ t: 'p', text: line.trim() });
    i++;
  }
  return blocks;
}

const num = (s) => (s == null ? null : parseFloat(String(s).replace(/,/g, '')));

function parseTraffic(rest) {
  let m = rest.match(/([\d.,]+)\s*(GB|TB)\s*\/\s*月/i) || rest.match(/每月\s*([\d.,]+)\s*(GB|TB)/i);
  if (m) return { gb: num(m[1]) * (m[2].toUpperCase() === 'TB' ? 1000 : 1), perMonth: true };
  m = rest.match(/([\d.,]+)\s*(GB|TB)/i);
  if (m) return { gb: num(m[1]) * (m[2].toUpperCase() === 'TB' ? 1000 : 1), perMonth: false };
  return { gb: null, perMonth: false };
}

function parsePrices(rest) {
  const P = (re) => {
    const m = rest.match(re);
    return m ? num(m[1]) : null;
  };
  const prices = {
    monthly: P(/月付\s*¥\s*([\d.,]+)/) ?? P(/¥\s*([\d.,]+)\s*\/\s*月/),
    quarterly: P(/季付\s*¥\s*([\d.,]+)/),
    halfYear: P(/半年付\s*¥\s*([\d.,]+)/),
    yearly: P(/(?<![半两二三])年付\s*¥\s*([\d.,]+)/) ?? P(/¥\s*([\d.,]+)\s*\/\s*年/),
    twoYear: P(/[两二]年付\s*¥\s*([\d.,]+)/),
    threeYear: P(/三年付\s*¥\s*([\d.,]+)/),
  };
  const any = Object.values(prices).some((v) => v != null);
  const oneOff = any ? null : P(/¥\s*([\d.,]+)/);
  return { ...prices, oneOff };
}

function parsePlanLine(s) {
  const idx = s.indexOf('：');
  if (idx < 0) return { name: null, raw: s };
  const name = s.slice(0, idx).trim();
  const rest = s.slice(idx + 1).trim();
  const noteM = rest.match(/（([^（）]*)）\s*$/);
  const note = noteM ? noteM[1] : null;
  return {
    name,
    raw: s,
    ...parseTraffic(rest),
    ...parsePrices(rest),
    note,
    // 限时 / 试用 / 体验类套餐不计入“常规最低月付”
    special: /限时|试用|体验|节假日/.test(name) || /限时开放/.test(note || ''),
  };
}

function findKV(blocks, ...keys) {
  for (const k of keys) {
    const b = blocks.find((x) => x.t === 'kv' && (x.k === k || x.k.startsWith(k)));
    if (b) return b;
  }
  return null;
}
const val = (blocks, ...keys) => {
  const b = findKV(blocks, ...keys);
  return b && b.v ? b.v : null;
};

function parseBrand(block, sourceFile) {
  const title = block[0].trim();
  // 切分章节
  const secs = {};
  const secTitles = {};
  let pre = [];
  let cur = null;
  for (let i = 2; i < block.length; i++) {
    if (/^-{10,}$/.test(block[i + 1] || '')) {
      const head = block[i].trim();
      const key = SECTION_KEYS[head[0]] || head;
      cur = key;
      secs[key] = [];
      secTitles[key] = head.replace(/^.、/, '');
      i++;
      continue;
    }
    if (cur) secs[cur].push(block[i]);
    else pre.push(block[i]);
  }
  const B = {};
  for (const [k, v] of Object.entries(secs)) B[k] = parseBlocks(v);

  // 导语与核实声明
  const preLines = pre.map((l) => l.trim()).filter(Boolean);
  const verifyLine = preLines.find((l) => l.startsWith('资料核实')) || null;
  const intro = preLines.filter((l) => !l.startsWith('资料核实'));
  const verifyBasis = verifyLine ? (verifyLine.match(/依据([^，）]+)/) || [])[1] || null : null;
  const verifiedDate = verifyLine ? (verifyLine.match(/(\d{4}-\d{2}-\d{2})\s*核对/) || [])[1] || null : null;
  const updatedDate = verifyLine ? (verifyLine.match(/更新日期[：:]\s*(\d{4}-\d{2}-\d{2})/) || [])[1] || null : null;
  const verifyScope = verifyLine ? (verifyLine.match(/资料核实[：:]\s*([^（]+?)已核实/) || [])[1] || null : null;

  // 一、基本信息
  const basic = B.basic || [];
  const name = val(basic, '中文名');
  const enName = val(basic, '英文名', '英文品牌');
  const aliasRaw = val(basic, '别名');
  const aliases = [];
  if (enName) aliases.push(...enName.split(/\s*\/\s*/));
  if (aliasRaw) aliases.push(...aliasRaw.split(/[、，,]\s*/));
  const affUrl = val(basic, '推广链接');
  const officialUrl = val(basic, '官网');
  let advantages = val(basic, '最大优势');
  let advantageList = [];
  let audience = val(basic, '适合人群');
  let audienceList = [];
  if (!advantages) {
    // 灵动云写法：“最大优势：”后跟编号段落
    const i0 = basic.findIndex((b) => (b.t === 'p' && b.text.startsWith('最大优势')) || (b.t === 'kv' && b.k === '最大优势'));
    if (i0 >= 0) {
      for (let i = i0 + 1; i < basic.length; i++) {
        const b = basic[i];
        if (b.t === 'p' && b.text.startsWith('适合人群')) break;
        if (b.t === 'ol') advantageList.push(...b.items);
      }
    }
  }
  if (!audience) {
    for (const b of basic) {
      if (b.t === 'p' && /^[①②③④⑤⑥⑦⑧⑨⑩]/.test(b.text)) audienceList.push(b.text.replace(/^[①②③④⑤⑥⑦⑧⑨⑩]\s*/, ''));
    }
  }

  // 二、线路与节点
  const lines = B.lines || [];
  const regionRaw = val(lines, '节点地区');
  let regions = [];
  let nodeCount = null;
  let nodeCountText = null;
  if (regionRaw) {
    const head = regionRaw.split(/，共|,共/)[0].replace(/等.*$/, '');
    regions = head
      .split(/[、，,]/)
      .map((s) => s.trim().replace(/^另有/, ''))
      .filter((s) => s && s.length <= 6);
    const m = regionRaw.match(/(\d+\+?)\s*个节点/);
    if (m) {
      nodeCountText = m[1];
      nodeCount = parseInt(m[1], 10);
    }
  }
  const lineTypeKV = findKV(lines, '线路类型', '各地区线路类型');
  const lineType = lineTypeKV ? [lineTypeKV.v, ...(lineTypeKV.children || [])].filter(Boolean).join('；') : null;
  // 线路标签只取自“线路类型”字段本身，避免把节点备注误判为线路类型
  const lineTags = ['IEPL', 'IPLC', 'BGP', '中转', '直连'].filter((t) => (lineType || '').includes(t));
  const protocol = val(lines, '协议');
  const multiplier = val(lines, '倍率');
  const nodesByRegion = val(lines, '各地区节点数');

  // 三、套餐与价格
  const plans = { cycle: [], yearlySmall: [], dataPacks: [], dedicated: [], shortTerm: [], longCycleNotes: [], other: [] };
  for (const b of B.plans || []) {
    if (b.t !== 'kv') {
      if (b.t === 'li' || b.t === 'p') plans.other.push(b.text);
      continue;
    }
    const k = b.k;
    const parsed = (b.children || []).map(parsePlanLine);
    if (k.startsWith('周期套餐')) plans.cycle.push(...parsed);
    else if (k.startsWith('长周期')) {
      for (const p of parsed) {
        const target = p.name && plans.cycle.find((c) => c.name === p.name);
        const hasPrice = p.quarterly != null || p.halfYear != null || p.yearly != null || p.twoYear != null || p.threeYear != null;
        if (target && hasPrice) {
          for (const f of ['quarterly', 'halfYear', 'yearly', 'twoYear', 'threeYear']) if (p[f] != null && target[f] == null) target[f] = p[f];
        } else plans.longCycleNotes.push(p.raw);
      }
      if (b.v) plans.longCycleNotes.unshift(b.v);
    } else if (/年付(小包|轻量)/.test(k)) plans.yearlySmall.push(...parsed);
    else if (/流量包/.test(k)) plans.dataPacks.push(...parsed.map((p) => ({ ...p, group: k })));
    else if (/独享|定制/.test(k)) plans.dedicated.push(...parsed);
    else if (/短期/.test(k)) plans.shortTerm.push(...parsed);
    else plans.other.push(`${k}：${b.v}${(b.children || []).map((c) => `；${c}`).join('')}`);
  }
  const monthlyPlans = plans.cycle.filter((p) => p.monthly != null && !p.special);
  const minPlan = monthlyPlans.slice().sort((a, b) => a.monthly - b.monthly)[0] || null;
  const specialPlan =
    plans.cycle
      .filter((p) => p.monthly != null && p.special)
      .sort((a, b) => a.monthly - b.monthly)[0] || null;
  const yearlyPlans = plans.cycle.filter((p) => p.yearly != null && !p.special);
  const minYearlyPlan = yearlyPlans.slice().sort((a, b) => a.yearly - b.yearly)[0] || null;
  const maxGbPlan = plans.cycle.filter((p) => p.gb != null).sort((a, b) => b.gb - a.gb)[0] || null;
  const minYearlySmall = plans.yearlySmall.filter((p) => p.yearly != null).sort((a, b) => a.yearly - b.yearly)[0] || null;
  const round2 = (n) => Math.round(n * 100) / 100;

  // 四、流量规则
  const trafficRules = (B.traffic || []).map((b) => (b.t === 'kv' ? `${b.k}：${b.v}` : b.text || '')).filter(Boolean);

  // 五、设备与客户端
  const clients = B.clients || [];
  const systemsRaw = val(clients, '支持系统');
  const systems = systemsRaw ? ['Windows', 'macOS', 'Android', 'iOS', 'Linux'].filter((s) => systemsRaw.includes(s)) : [];
  const clashImport = val(clients, '可导入 Clash');
  const thirdParty = val(clients, '第三方客户端');
  const subscriptionAccess = val(clients, '订阅链接获取');

  // 六、流媒体与 AI
  const media = B.media || [];
  const ipNotes = media.filter((b) => b.t === 'li' && /IP/.test(b.text)).map((b) => b.text);

  // 七、优惠码
  const coupon = B.coupon || [];
  // 八、客服
  const support = B.support || [];
  // 十、测速
  const tests = B.tests || [];
  const testsText = (secs.tests || []).join('\n');
  const hasLatencyChart = /【宽带节点实测图】/.test(testsText);
  const hasOwnerTest = /【站长实测】/.test(testsText);
  const hasBrandTest = /【品牌方提供/.test(testsText);
  const noTest = !hasLatencyChart && !hasOwnerTest && !hasBrandTest;
  let latency = null;
  if (hasLatencyChart) {
    const win = (testsText.match(/【宽带节点实测图】([^\n]*)/) || [])[1] || '';
    const core = testsText.match(/节点\s*(\d+)\s*个[^\n]*?响应\s*(\d+)\s*个[^\n]*?超时\s*(\d+)\s*个[^\n]*?响应率\s*([\d.]+)%/);
    const avg = testsText.match(/平均延迟\s*([\d.]+)\s*ms[^｜\n]*｜最低\s*([\d.]+)\s*ms[^｜\n]*｜最高\s*([\d.]+)\s*ms/);
    latency = {
      window: win.trim(),
      nodes: core ? +core[1] : null,
      responded: core ? +core[2] : null,
      timeouts: core ? +core[3] : null,
      responseRate: core ? +core[4] : null,
      avgMs: avg ? +avg[1] : null,
      minMs: avg ? +avg[2] : null,
      maxMs: avg ? +avg[3] : null,
    };
  }
  const dlAll = [...testsText.matchAll(/下载\s*([\d.,]+)\s*Mbps/g)].map((m) => num(m[1]));
  const maxDownloadMbps = dlAll.length ? Math.max(...dlAll) : null;

  const brand = {
    slug: SLUGS[name] || null,
    name,
    enName,
    aliases: [...new Set(aliases)].filter(Boolean),
    title,
    intro,
    verify: { line: verifyLine, scope: verifyScope, basis: verifyBasis, verifiedDate, updatedDate },
    founded: val(basic, '成立时间') || (intro.join('\n').match(/成立于\s*(\d{4}\s*年(?:\s*\d+\s*月)?)/) || [])[1] || null,
    affUrl,
    officialUrl,
    positioning: val(basic, '品牌定位'),
    advantages,
    advantageList,
    audience,
    audienceList,
    regions,
    regionRaw,
    nodeCount,
    nodeCountText,
    nodesByRegion,
    lineType,
    lineTags,
    protocol,
    multiplier,
    plans,
    price: {
      minMonthly: minPlan ? minPlan.monthly : null,
      minMonthlyPlan: minPlan ? minPlan.name : null,
      minMonthlyGb: minPlan ? minPlan.gb : null,
      minMonthlyPerGb: minPlan && minPlan.gb ? round2(minPlan.monthly / minPlan.gb) : null,
      minYearly: minYearlyPlan ? minYearlyPlan.yearly : null,
      minYearlyPlan: minYearlyPlan ? minYearlyPlan.name : null,
      minYearlyPerMonth: minYearlyPlan ? round2(minYearlyPlan.yearly / 12) : null,
      yearlySmall: minYearlySmall ? minYearlySmall.yearly : null,
      yearlySmallName: minYearlySmall ? minYearlySmall.name : null,
      yearlySmallGb: minYearlySmall ? minYearlySmall.gb : null,
      yearlySmallPerMonth: minYearlySmall ? round2(minYearlySmall.yearly / 12) : null,
      maxGb: maxGbPlan ? maxGbPlan.gb : null,
      special: specialPlan ? { name: specialPlan.name, monthly: specialPlan.monthly, gb: specialPlan.gb, note: specialPlan.note } : null,
    },
    trafficRules,
    clients: {
      devices: val(clients, '设备数'),
      systemsRaw,
      systems,
      usage: val(clients, '使用方式'),
      clashImport,
      thirdParty,
      subscriptionAccess,
      download: val(clients, '下载渠道'),
    },
    media: {
      streaming: val(media, '流媒体'),
      ai: val(media, 'AI 工具'),
      ipNotes,
    },
    coupon: {
      code: val(coupon, '优惠码'),
      discount: val(coupon, '折扣'),
      applies: val(coupon, '适用套餐'),
      excludes: val(coupon, '不适用'),
      limits: val(coupon, '使用限制'),
    },
    support: {
      channels: val(support, '客服渠道'),
      hours: val(support, '客服时间'),
      refund: val(support, '退款'),
      trial: val(support, '试用'),
      payment: val(support, '付款方式'),
    },
    tests: { hasLatencyChart, hasOwnerTest, hasBrandTest, none: noTest, latency, maxDownloadMbps },
    sectionTitles: secTitles,
    sections: B,
    source: { file: path.relative(ROOT, sourceFile).replace(/\\/g, '/') },
  };
  return brand;
}

function parseFile(file) {
  const text = fs.readFileSync(file, 'utf8').replace(/^﻿/, '');
  const lines = text.split(/\r?\n/);
  const titleIdx = [];
  for (let i = 1; i < lines.length; i++) if (/^={10,}$/.test(lines[i])) titleIdx.push(i - 1);
  if (titleIdx.length < 2) return null;
  let endAll = lines.findIndex((l) => /^# /.test(l));
  if (endAll < 0) endAll = lines.length;

  // 顶部排名表：编辑展示顺序 + 推广链接 + 核实状态
  const order = [];
  for (let i = 0; i < titleIdx[1]; i++) {
    const m = lines[i].match(/^\|\s*(\d+)\s*\|\s*([^|]+?)\s*\|\s*(https?:\/\/[^|\s]+)\s*\|\s*([^|]+?)\s*\|/);
    if (m) order.push({ rank: +m[1], name: m[2], affUrl: m[3], status: m[4] });
  }
  const header = lines.slice(0, titleIdx[1]).filter((l) => l.trim() && !/^\|/.test(l) && !/^=+$/.test(l));

  const brands = [];
  for (let t = 1; t < titleIdx.length; t++) {
    const start = titleIdx[t];
    const end = t + 1 < titleIdx.length ? titleIdx[t + 1] : endAll;
    brands.push(parseBrand(lines.slice(start, end), file));
  }
  const appendix = endAll < lines.length ? lines.slice(endAll).join('\n') : null;
  return { file, header, order, brands, appendix, sha256: crypto.createHash('sha256').update(text).digest('hex') };
}

// ---------- 主流程 ----------
// content-source/author/ 存放作者资料库，不是品牌资料，跳过
const files = walk(SRC_DIR).filter((f) => /\.md$/i.test(f) && !/[\\/]author[\\/]/.test(f));
const parsed = files.map(parseFile).filter(Boolean);
const byName = new Map();
const conflicts = [];
const sources = [];
let order = [];
for (const pf of parsed) {
  sources.push({
    file: path.relative(ROOT, pf.file).replace(/\\/g, '/'),
    sha256: pf.sha256,
    header: pf.header,
    brandCount: pf.brands.length,
  });
  if (pf.order.length > order.length) order = pf.order;
  for (const b of pf.brands) {
    if (!byName.has(b.name)) {
      byName.set(b.name, b);
      continue;
    }
    // 同一品牌多份资料：记录冲突，不覆盖
    const a = byName.get(b.name);
    for (const f of ['affUrl', 'officialUrl', 'lineType', 'protocol']) {
      if (a[f] && b[f] && a[f] !== b[f]) conflicts.push({ brand: b.name, field: f, a: { file: a.source.file, value: a[f] }, b: { file: b.source.file, value: b[f] } });
    }
    if (a.price.minMonthly !== b.price.minMonthly)
      conflicts.push({ brand: b.name, field: 'price.minMonthly', a: { file: a.source.file, value: a.price.minMonthly }, b: { file: b.source.file, value: b.price.minMonthly } });
    if (a.coupon.code !== b.coupon.code)
      conflicts.push({ brand: b.name, field: 'coupon.code', a: { file: a.source.file, value: a.coupon.code }, b: { file: b.source.file, value: b.coupon.code } });
  }
}

const brands = [...byName.values()];
for (const b of brands) {
  const o = order.find((x) => x.name === b.name || x.name.startsWith(b.name) || b.name.startsWith(x.name));
  b.rank = o ? o.rank : null;
  b.listStatus = o ? o.status : null;
  if (o && b.affUrl && o.affUrl !== b.affUrl) conflicts.push({ brand: b.name, field: 'affUrl(排名表 vs 品牌正文)', a: { value: o.affUrl }, b: { value: b.affUrl } });
  if (!b.slug) throw new Error(`品牌缺少 slug 映射：${b.name}`);
}
brands.sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));

const out = {
  generatedFrom: sources,
  extractedAt: new Date().toISOString().slice(0, 10),
  conflicts,
  brands,
};
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out, null, 1), 'utf8');
console.log(`已提取 ${brands.length} 个品牌 → ${path.relative(ROOT, OUT)}；冲突 ${conflicts.length} 条`);

if (DEBUG) {
  for (const b of brands) {
    const p = b.price;
    console.log(
      `\n#${b.rank} ${b.name} [${b.slug}] en=${b.enName} founded=${b.founded} official=${b.officialUrl}\n  regions(${b.regions.length})=${b.regions.join('/')} nodes=${b.nodeCountText} tags=${b.lineTags.join(',')} proto=${b.protocol} mult=${b.multiplier}\n  line=${b.lineType}\n  min=¥${p.minMonthly}(${p.minMonthlyPlan},${p.minMonthlyGb}GB,¥${p.minMonthlyPerGb}/GB) yearly=¥${p.minYearly}(${p.minYearlyPlan})→¥${p.minYearlyPerMonth}/月 small=¥${p.yearlySmall}(${p.yearlySmallName},${p.yearlySmallGb}GB) maxGb=${p.maxGb}\n  sys=${b.clients.systems.join(',')} | ${b.clients.systemsRaw}\n  coupon=${b.coupon.code} ${b.coupon.discount} | refund=${b.support.refund} | trial=${b.support.trial}\n  tests chart=${b.tests.hasLatencyChart} owner=${b.tests.hasOwnerTest} brand=${b.tests.hasBrandTest} latency=${JSON.stringify(b.tests.latency)} maxDL=${b.tests.maxDownloadMbps}`,
    );
    for (const c of b.plans.cycle) console.log(`   C ${c.name}: ${c.gb}GB m=${c.monthly} q=${c.quarterly} h=${c.halfYear} y=${c.yearly} 2y=${c.twoYear} 3y=${c.threeYear}`);
    for (const c of b.plans.yearlySmall) console.log(`   Y ${c.name}: ${c.gb}GB y=${c.yearly} one=${c.oneOff} | ${c.raw}`);
    for (const c of b.plans.dataPacks) console.log(`   D ${c.name}: ${c.gb}GB one=${c.oneOff} [${c.group}]`);
    for (const c of b.plans.dedicated) console.log(`   X ${c.name}: ${c.gb}GB m=${c.monthly} one=${c.oneOff} | ${c.raw}`);
    for (const c of b.plans.shortTerm) console.log(`   S ${c.raw}`);
    for (const c of b.plans.longCycleNotes) console.log(`   L ${c}`);
    for (const c of b.plans.other) console.log(`   ? ${c}`);
  }
}
