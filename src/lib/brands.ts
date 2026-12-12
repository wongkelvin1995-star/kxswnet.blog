import db from '../data/brands.json';

/* ---------- 类型 ---------- */
export interface Plan {
  name: string | null;
  raw: string;
  gb: number | null;
  perMonth?: boolean;
  monthly: number | null;
  quarterly: number | null;
  halfYear: number | null;
  yearly: number | null;
  twoYear: number | null;
  threeYear: number | null;
  oneOff: number | null;
  note: string | null;
  special?: boolean;
  group?: string;
}
export type Block =
  | { t: 'kv'; k: string; v: string; children: string[] }
  | { t: 'li'; text: string; children: string[] }
  | { t: 'p'; text: string }
  | { t: 'h'; text: string }
  | { t: 'ol'; start: number; items: string[] }
  | { t: 'table'; head: string[]; rows: string[][] };

export interface Brand {
  slug: string;
  rank: number;
  name: string;
  enName: string | null;
  aliases: string[];
  title: string;
  intro: string[];
  verify: { line: string | null; scope: string | null; basis: string | null; verifiedDate: string | null; updatedDate: string | null };
  founded: string | null;
  affUrl: string;
  officialUrl: string | null;
  positioning: string | null;
  advantages: string | null;
  advantageList: string[];
  audience: string | null;
  audienceList: string[];
  regions: string[];
  regionRaw: string | null;
  nodeCount: number | null;
  nodeCountText: string | null;
  nodesByRegion: string | null;
  lineType: string | null;
  lineTags: string[];
  protocol: string | null;
  multiplier: string | null;
  plans: { cycle: Plan[]; yearlySmall: Plan[]; dataPacks: Plan[]; dedicated: Plan[]; shortTerm: Plan[]; longCycleNotes: string[]; other: string[] };
  price: {
    minMonthly: number | null;
    minMonthlyPlan: string | null;
    minMonthlyGb: number | null;
    minMonthlyPerGb: number | null;
    minYearly: number | null;
    minYearlyPlan: string | null;
    minYearlyPerMonth: number | null;
    yearlySmall: number | null;
    yearlySmallName: string | null;
    yearlySmallGb: number | null;
    yearlySmallPerMonth: number | null;
    maxGb: number | null;
    special: { name: string; monthly: number; gb: number | null; note: string | null } | null;
  };
  trafficRules: string[];
  clients: { devices: string | null; systemsRaw: string | null; systems: string[]; usage: string | null; clashImport: string | null; thirdParty: string | null; subscriptionAccess: string | null; download: string | null };
  media: { streaming: string | null; ai: string | null; ipNotes: string[] };
  coupon: { code: string | null; discount: string | null; applies: string | null; excludes: string | null; limits: string | null };
  support: { channels: string | null; hours: string | null; refund: string | null; trial: string | null; payment: string | null };
  tests: {
    hasLatencyChart: boolean;
    hasOwnerTest: boolean;
    hasBrandTest: boolean;
    none: boolean;
    latency: { window: string; nodes: number | null; responded: number | null; timeouts: number | null; responseRate: number | null; avgMs: number | null; minMs: number | null; maxMs: number | null } | null;
    maxDownloadMbps: number | null;
  };
  sectionTitles: Record<string, string>;
  sections: Record<string, Block[]>;
  source: { file: string };
  listStatus: string | null;
}

export const brands = (db as unknown as { brands: Brand[] }).brands;
export const dbMeta = db as unknown as { generatedFrom: { file: string; sha256: string; brandCount: number }[]; extractedAt: string; conflicts: unknown[] };
export const getBrand = (slug: string) => brands.find((b) => b.slug === slug);

/* ---------- 文本处理 ---------- */
/**
 * 原始资料里把品牌站长提供的记录称作“站长实测”。本站没有独立测试资料，
 * 展示时统一改称“提供方测试记录”，避免读者误解为本站测试。事实内容不变。
 */
export function clean(s: string | null | undefined): string {
  if (!s) return '';
  return s
    .replace(/【站长实测】/g, '【站长提供的测速记录】')
    .replace(/【宽带节点实测图】/g, '【站长提供的节点延迟图】')
    .replace(/站长实测/g, '站长提供的测试记录')
    .replace(/宽带节点实测图/g, '节点延迟测试图')
    .replace(/延迟实测图/g, '延迟测试图')
    .replace(/节点延迟实测/g, '节点延迟记录')
    .replace(/延迟实测/g, '延迟记录')
    .replace(/实测图/g, '测试图')
    .replace(/机场测评/g, '机场资料');
}

export const yuan = (n: number | null | undefined) => (n == null ? '资料未列' : `¥${Number.isInteger(n) ? n : n.toFixed(2).replace(/0$/, '')}`);
export const gbText = (n: number | null | undefined) => (n == null ? '资料未列' : n >= 1000 && n % 100 === 0 ? `${n} GB` : `${n} GB`);
export const orPending = (s: string | null | undefined) => (s && s.trim() ? clean(s) : '待核实');

/* ---------- 资料完整度（对应执行指令 06 的 26 个字段） ---------- */
export interface FieldCheck {
  label: string;
  ok: boolean;
}
export function fieldChecks(b: Brand): FieldCheck[] {
  return [
    { label: '品牌名称及别名', ok: !!b.name },
    { label: '品牌核心定位', ok: !!b.positioning },
    { label: '品牌介绍', ok: b.intro.length > 0 },
    { label: '品牌 LOGO', ok: false },
    { label: '官方网站', ok: !!b.officialUrl },
    { label: '推广链接', ok: !!b.affUrl },
    { label: '优惠码', ok: !!b.coupon.code },
    { label: '最低套餐价格', ok: b.price.minMonthly != null },
    { label: '月付价格', ok: b.plans.cycle.some((p) => p.monthly != null) },
    { label: '年付折月价格', ok: b.price.minYearlyPerMonth != null || b.price.yearlySmallPerMonth != null },
    { label: '套餐流量', ok: b.plans.cycle.some((p) => p.gb != null) },
    { label: '节点数量', ok: !!b.nodeCountText },
    { label: '节点地区', ok: b.regions.length > 0 },
    { label: '网络线路', ok: !!b.lineType },
    { label: '支持协议', ok: !!b.protocol },
    { label: '客户端支持', ok: !!b.clients.systemsRaw },
    { label: '第三方客户端导入政策', ok: !!b.clients.thirdParty && !!b.clients.subscriptionAccess },
    { label: '网络测速记录', ok: !b.tests.none },
    { label: '连接稳定性记录', ok: b.tests.hasLatencyChart },
    { label: '售后服务', ok: !!b.support.channels },
    { label: '退款规则', ok: !!b.support.refund },
    { label: '适用场景', ok: !!b.audience || b.audienceList.length > 0 },
    { label: '主要优势', ok: !!b.advantages || b.advantageList.length > 0 },
    { label: '已知限制', ok: knownLimits(b).length > 1 },
    { label: '数据来源', ok: !!b.verify.basis },
    { label: '核实日期', ok: !!b.verify.verifiedDate },
  ];
}
export function completeness(b: Brand) {
  const checks = fieldChecks(b);
  const ok = checks.filter((c) => c.ok).length;
  return { ok, total: checks.length, pct: Math.round((ok / checks.length) * 100), missing: checks.filter((c) => !c.ok).map((c) => c.label) };
}

/* ---------- 已知限制（只由资料字段推出，不添加评价） ---------- */
export function knownLimits(b: Brand): string[] {
  const out: string[] = [];
  if (b.clients.subscriptionAccess && /客服/.test(b.clients.subscriptionAccess)) out.push(`订阅链接：${clean(b.clients.subscriptionAccess)}`);
  if (b.support.trial) out.push(`试用：${clean(b.support.trial)}`);
  else out.push('试用：资料未列，待核实');
  if (b.support.refund) out.push(`退款：${clean(b.support.refund)}`);
  else out.push('退款：资料未列，下单前请向客服确认');
  if (b.coupon.excludes) out.push(`优惠码不适用于：${clean(b.coupon.excludes)}`);
  if (b.coupon.limits) out.push(`优惠码使用限制：${clean(b.coupon.limits)}`);
  if (!b.clients.systemsRaw) out.push('支持系统：资料未列，待核实');
  if (!b.protocol) out.push('协议：资料未列，待核实');
  if (b.tests.none) out.push('测试记录：资料标注“待观察”，暂无任何测速或延迟记录');
  out.push('本站暂无独立测试资料，速度与稳定性无法由本站证实');
  return out;
}

/* ---------- 核实状态（对应执行指令 08，各状态按各自证据单独判断） ---------- */
export interface VerifyState {
  key: string;
  label: string;
  state: 'ok' | 'partial' | 'none';
  text: string;
  evidence: string;
}
export function verification(b: Brand): VerifyState[] {
  const scope = b.verify.scope || '';
  const basis = b.verify.basis ? `依据${b.verify.basis}` : '依据未注明';
  const date = b.verify.verifiedDate || '日期未注明';
  const clientOk = !!b.clients.clashImport && !!b.clients.thirdParty && !!b.clients.subscriptionAccess;
  const providerKinds = [b.tests.hasLatencyChart ? '站长提供节点延迟图' : '', b.tests.hasOwnerTest ? '站长提供测速记录' : '', b.tests.hasBrandTest ? '品牌方提供测速或连通性检测' : ''].filter(Boolean);
  const miss = completeness(b).missing;
  return [
    { key: 'info', label: '品牌资料', state: /品牌资料/.test(scope) ? 'ok' : 'none', text: /品牌资料/.test(scope) ? '品牌资料已核实' : '品牌资料待核实', evidence: `资料库核实声明（${basis}，${date} 核对）` },
    { key: 'price', label: '套餐价格', state: /价格/.test(scope) ? 'ok' : 'none', text: /价格/.test(scope) ? '套餐价格已核实' : '套餐价格待核实', evidence: `资料库核实声明（${basis}，${date} 核对）；实际价格以结算页为准` },
    {
      key: 'site',
      label: '官方网站',
      state: b.officialUrl ? 'partial' : 'none',
      text: b.officialUrl ? '官方网站：资料已提供，本站未单独核验' : '官方网站待核实',
      evidence: b.officialUrl ? `资料库列出官网地址 ${b.officialUrl}` : '资料库只提供推广入口，没有单独列出官网地址',
    },
    {
      key: 'client',
      label: '客户端政策',
      state: clientOk ? 'ok' : 'partial',
      text: clientOk ? '客户端政策已核实' : '客户端政策部分待核实',
      evidence: clientOk ? '资料库载明 Clash 导入、第三方客户端与订阅链接获取方式（属品牌资料核实范围）' : '资料库缺少部分客户端政策字段',
    },
    {
      key: 'providerTest',
      label: '品牌方提供测速',
      state: providerKinds.length ? 'ok' : 'none',
      text: providerKinds.length ? '有品牌方提供测速' : '无品牌方提供测速',
      evidence: providerKinds.length ? `${providerKinds.join('、')}；测试方法与环境未经本站验证` : '资料库该项标注“待观察”或为空',
    },
    { key: 'ownTest', label: '本站独立实测', state: 'none', text: '暂无本站实测', evidence: '本站目前没有可引用的独立测试资料' },
    {
      key: 'pending',
      label: '待核实字段',
      state: miss.length ? 'partial' : 'ok',
      text: miss.length ? `部分资料待核实（${miss.length} 项）` : '字段齐全',
      evidence: miss.length ? `缺少：${miss.join('、')}` : '执行清单中的字段均有资料',
    },
    { key: 'service', label: '服务状态', state: 'none', text: '服务状态待确认', evidence: '本站不监测节点在线情况，不提供实时服务状态' },
  ];
}

/* ---------- 品牌分类（对应执行指令 07，规则公开、只看资料证据，与推广佣金无关） ---------- */
export interface Category {
  key: string;
  label: string;
  rule: string;
}
export const CATEGORIES: Category[] = [
  { key: 'speed', label: '高速网络型', rule: '资料附有品牌站长提供的测试记录，且记录中平均节点延迟不高于 50 ms，或单节点下载读数不低于 100 Mbps。属于提供方记录，不是本站测试结果。' },
  { key: 'stable', label: '稳定网络型', rule: '资料载明周期套餐为 IEPL / IPLC 专线（不含中转档位），且附有节点响应率不低于 95% 的延迟记录。记录由提供方给出，且为单次测试。' },
  { key: 'budget', label: '经济实用型', rule: '常规周期套餐的最低月付不高于 ¥20（不含限时、试用套餐）。' },
  { key: 'premium', label: '高端专线型', rule: '线路类型载明 IEPL 或 IPLC 专线，且资料列有独享或定制线路方案。' },
  { key: 'client', label: '客户端友好型', rule: '资料载明官方客户端覆盖 Windows、macOS、Android、iOS 四个系统，且支持导入 Clash 等第三方客户端。' },
  { key: 'regions', label: '多地区节点型', rule: '资料列出的节点地区不少于 6 个。' },
  { key: 'allround', label: '综合体验型', rule: '同时满足以上至少 3 个类别，且资料完整度不低于 80%。' },
  { key: 'research', label: '代理网络研究型', rule: '服务条款或品牌方明确许可合法数据采集用途。目前资料库中没有任何品牌提供这类依据，本类别暂无品牌。' },
];
export function classify(b: Brand): { key: string; label: string; evidence: string }[] {
  const out: { key: string; label: string; evidence: string }[] = [];
  const L = (k: string) => CATEGORIES.find((c) => c.key === k)!.label;
  const lat = b.tests.latency;
  if ((lat && lat.avgMs != null && lat.avgMs <= 50) || (b.tests.maxDownloadMbps != null && b.tests.maxDownloadMbps >= 100)) {
    const ev = [lat && lat.avgMs != null && lat.avgMs <= 50 ? `站长提供的延迟图平均 ${lat.avgMs} ms` : '', b.tests.maxDownloadMbps != null && b.tests.maxDownloadMbps >= 100 ? `站长提供的测速记录下载读数最高 ${b.tests.maxDownloadMbps} Mbps` : ''].filter(Boolean).join('；');
    out.push({ key: 'speed', label: L('speed'), evidence: ev });
  }
  const dedicatedLine = (b.lineTags.includes('IEPL') || b.lineTags.includes('IPLC')) && !b.lineTags.includes('中转');
  if (dedicatedLine && lat && lat.responseRate != null && lat.responseRate >= 95) out.push({ key: 'stable', label: L('stable'), evidence: `线路类型：${b.lineType}；站长提供的延迟图响应率 ${lat.responseRate}%（${lat.responded}/${lat.nodes}）` });
  if (b.price.minMonthly != null && b.price.minMonthly <= 20) out.push({ key: 'budget', label: L('budget'), evidence: `常规最低月付 ${yuan(b.price.minMonthly)}（${b.price.minMonthlyPlan}）` });
  if ((b.lineTags.includes('IEPL') || b.lineTags.includes('IPLC')) && b.plans.dedicated.length > 0) out.push({ key: 'premium', label: L('premium'), evidence: `线路类型：${b.lineType}；独享/定制方案：${b.plans.dedicated.map((d) => d.name).join('、')}` });
  if (['Windows', 'macOS', 'Android', 'iOS'].every((s) => b.clients.systems.includes(s)) && /支持/.test(b.clients.clashImport || '')) out.push({ key: 'client', label: L('client'), evidence: `支持系统：${b.clients.systemsRaw}；可导入 Clash：${b.clients.clashImport}` });
  if (b.regions.length >= 6) out.push({ key: 'regions', label: L('regions'), evidence: `资料列出 ${b.regions.length} 个节点地区：${b.regions.join('、')}` });
  if (out.length >= 3 && completeness(b).pct >= 80) out.push({ key: 'allround', label: L('allround'), evidence: `满足 ${out.map((o) => o.label).join('、')}；资料完整度 ${completeness(b).pct}%` });
  return out;
}

/* ---------- 聚合 ---------- */
export const allRegions = [...new Set(brands.flatMap((b) => b.regions))];
export const testKinds = (b: Brand) =>
  b.tests.none ? '暂无记录' : [b.tests.hasLatencyChart ? '站长提供延迟图' : '', b.tests.hasOwnerTest ? '站长提供测速' : '', b.tests.hasBrandTest ? '品牌方提供检测' : ''].filter(Boolean).join('、');

/** 推广链接统一 rel */
export const AFF_REL = 'sponsored nofollow noopener';
