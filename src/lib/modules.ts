/**
 * 数据模块：所有品牌表格都由 brands.json 在构建期生成，正文里不手写价格。
 */
import { brands, yuan, clean, completeness, classify, testKinds, CATEGORIES, verification, type Brand } from './brands';
import { SITE } from '../data/site';

export type Cell = string | { t: string; href?: string };
export interface TableModule {
  caption: string;
  head: string[];
  rows: Cell[][];
  note: string;
}

const nameCell = (b: Brand): Cell => ({ t: b.name, href: `/providers/${b.slug}/` });
const NOTE_BASE = `资料核对日期 ${SITE.dataDate}，来自品牌资料库；价格与条款以各品牌结算页和官网为准。表格按编辑展示顺序排列，不是测速排名。`;
const dash = (s: string | null | undefined) => (s && s.trim() ? clean(s) : '资料未列');
const perGb = (n: number | null) => (n == null ? '资料未列' : `约 ¥${n.toFixed(2)}`);

const builders: Record<string, () => TableModule> = {
  /** 全量价格表 */
  pricing: () => ({
    caption: `${brands.length} 家品牌套餐价格对比（常规周期套餐）`,
    head: ['品牌', '常规最低月付', '对应流量', '每 GB 成本', '最低年付折合每月', '年付小包', '周期套餐最高流量'],
    rows: brands.map((b) => {
      const p = b.price;
      return [
        nameCell(b),
        `${yuan(p.minMonthly)}${p.minMonthlyPlan ? `（${p.minMonthlyPlan}）` : ''}`,
        p.minMonthlyGb != null ? `${p.minMonthlyGb} GB/月` : '资料未列',
        perGb(p.minMonthlyPerGb),
        p.minYearly != null ? `¥${p.minYearlyPerMonth}/月（${p.minYearlyPlan} ${yuan(p.minYearly)}/年）` : '资料未列年付价',
        p.yearlySmall != null ? `${yuan(p.yearlySmall)}/年，${p.yearlySmallGb} GB/月，折合 ¥${p.yearlySmallPerMonth}/月` : '资料未列',
        p.maxGb != null ? `${p.maxGb} GB/月` : '资料未列',
      ];
    }),
    note: `${NOTE_BASE}“常规最低月付”不含限时、试用类套餐；“每 GB 成本”= 月付价 ÷ 每月流量；“折合每月”= 年付价 ÷ 12。未使用优惠码。`,
  }),

  'price-buckets': () => {
    const bucket = (b: Brand) => {
      const m = b.price.minMonthly;
      if (m == null) return '资料未列';
      if (m <= 15) return '¥15 及以下';
      if (m <= 20) return '¥15–¥20';
      if (m <= 25) return '¥20–¥25';
      return '¥25 以上';
    };
    const order = ['¥15 及以下', '¥15–¥20', '¥20–¥25', '¥25 以上', '资料未列'];
    const sorted = brands.slice().sort((a, b) => order.indexOf(bucket(a)) - order.indexOf(bucket(b)) || (a.price.minMonthly ?? 0) - (b.price.minMonthly ?? 0));
    return {
      caption: `${brands.length} 家品牌入门月付价分档`,
      head: ['价格档', '品牌', '常规最低月付', '对应流量', '每 GB 成本', '最低年付折合每月'],
      rows: sorted.map((b) => [bucket(b), nameCell(b), yuan(b.price.minMonthly), b.price.minMonthlyGb != null ? `${b.price.minMonthlyGb} GB/月` : '资料未列', perGb(b.price.minMonthlyPerGb), b.price.minYearlyPerMonth != null ? `¥${b.price.minYearlyPerMonth}/月` : '资料未列年付价']),
      note: `${NOTE_BASE}分档只按价格数字归类，不代表推荐顺序；同档内按价格由低到高排列。`,
    };
  },

  'budget-under-20': () => {
    const list = brands.filter((b) => b.price.minMonthly != null && b.price.minMonthly <= 20).sort((a, b) => a.price.minMonthly! - b.price.minMonthly!);
    return {
      caption: `常规最低月付不高于 ¥20 的品牌（共 ${list.length} 家）`,
      head: ['品牌', '入门套餐', '月付', '流量', '每 GB 成本', '线路类型', '退款', '试用'],
      rows: list.map((b) => [nameCell(b), b.price.minMonthlyPlan || '资料未列', yuan(b.price.minMonthly), `${b.price.minMonthlyGb} GB/月`, perGb(b.price.minMonthlyPerGb), dash(b.lineType), dash(b.support.refund), dash(b.support.trial)]),
      note: `${NOTE_BASE}按月付价格由低到高排列，价格相同的按编辑展示顺序。`,
    };
  },

  'big-traffic': () => {
    const rows: Cell[][] = [];
    for (const b of brands) {
      for (const p of b.plans.cycle) {
        if (p.gb != null && p.gb >= 500 && p.monthly != null) rows.push([nameCell(b), p.name || '', `${p.gb} GB/月`, yuan(p.monthly), `约 ¥${(p.monthly / p.gb).toFixed(2)}`, p.yearly != null ? `${yuan(p.yearly)}/年` : '资料未列', dash(b.clients.devices)]);
      }
    }
    return {
      caption: `每月 500 GB 及以上的周期套餐（共 ${rows.length} 个）`,
      head: ['品牌', '套餐', '每月流量', '月付', '每 GB 成本', '年付', '设备数'],
      rows,
      note: `${NOTE_BASE}只收录资料库中标明月付价格的周期套餐，不含一次性流量包与独享定制方案。`,
    };
  },

  'line-types': () => ({
    caption: `${brands.length} 家品牌线路类型与节点资料`,
    head: ['品牌', '线路类型（品牌资料载明）', '协议', '节点地区数', '节点数', '倍率'],
    rows: brands.map((b) => [nameCell(b), dash(b.lineType), dash(b.protocol), `${b.regions.length} 个`, b.nodeCountText ? `${b.nodeCountText} 个` : '资料未列', dash(b.multiplier)]),
    note: `${NOTE_BASE}线路类型是品牌资料载明的信息，本站没有对线路做独立验证。`,
  }),

  compare: () => ({
    caption: `${brands.length} 家品牌多维度资料对比`,
    head: ['品牌', '常规最低月付', '线路类型', '节点地区 / 节点数', '支持系统', '退款', '试用', '测试记录'],
    rows: brands.map((b) => [
      nameCell(b),
      `${yuan(b.price.minMonthly)}${b.price.minMonthlyGb != null ? ` / ${b.price.minMonthlyGb} GB` : ''}`,
      dash(b.lineType),
      `${b.regions.length} 个地区 / ${b.nodeCountText ? `${b.nodeCountText} 个节点` : '节点数未列'}`,
      b.clients.systems.length ? b.clients.systems.join('、') : '资料未列',
      dash(b.support.refund),
      dash(b.support.trial),
      testKinds(b),
    ]),
    note: `${NOTE_BASE}“测试记录”一栏只说明资料库里有没有提供方给出的记录，本站暂无独立测试。`,
  }),

  'client-policy': () => ({
    caption: `${brands.length} 家品牌客户端与第三方导入政策`,
    head: ['品牌', '支持系统', '使用方式', '可导入 Clash', '订阅链接获取方式', '设备数'],
    rows: brands.map((b) => [nameCell(b), dash(b.clients.systemsRaw), dash(b.clients.usage), dash(b.clients.clashImport), dash(b.clients.subscriptionAccess), dash(b.clients.devices)]),
    note: `${NOTE_BASE}第三方客户端政策依据品牌资料，本站没有逐一验证订阅导入。`,
  }),

  'refund-trial': () => ({
    caption: `${brands.length} 家品牌退款、试用与付款方式`,
    head: ['品牌', '退款', '试用', '付款方式', '客服渠道', '客服时间'],
    rows: brands.map((b) => [nameCell(b), dash(b.support.refund), dash(b.support.trial), dash(b.support.payment), dash(b.support.channels), dash(b.support.hours)]),
    note: `${NOTE_BASE}“资料未列”表示资料库没有该字段，不等于品牌不提供；下单前请以官网条款或客服书面答复为准。`,
  }),

  'brand-verification': () => ({
    caption: `${brands.length} 家品牌资料核实与完整度`,
    head: ['品牌', '核实范围', '核实依据', '核对日期', '提供方测试记录', '本站独立实测', '资料完整度'],
    rows: brands.map((b) => {
      const c = completeness(b);
      return [nameCell(b), b.verify.scope ? `${b.verify.scope}已核实` : '待核实', dash(b.verify.basis), dash(b.verify.verifiedDate), testKinds(b), '暂无', `${c.pct}%（${c.ok}/${c.total}）`];
    }),
    note: `资料完整度 = 执行清单 26 个字段中有资料的比例；所有品牌的“品牌 LOGO”字段目前均缺失。核实范围取自资料库中每个品牌的核实声明。`,
  }),

  stability: () => {
    const list = brands.filter((b) => b.tests.latency);
    return {
      caption: `提供方节点延迟记录汇总（共 ${list.length} 家有记录）`,
      head: ['品牌', '测试时段（北京时间）', '节点数', '有响应', '超时', '响应率', '平均延迟', '最低 / 最高'],
      rows: list.map((b) => {
        const l = b.tests.latency!;
        return [nameCell(b), clean(l.window), `${l.nodes ?? '—'}`, `${l.responded ?? '—'}`, `${l.timeouts ?? '—'}`, l.responseRate != null ? `${l.responseRate}%` : '—', l.avgMs != null ? `${l.avgMs} ms` : '—', l.minMs != null ? `${l.minMs} / ${l.maxMs} ms` : '—'];
      }),
      note: `以上记录全部由品牌站长提供，本站未独立验证测试方法与环境。各品牌的测试时段不同，记录不能直接横向比较；读数是客户端显示的节点延迟，不等于下载速度或长期可用率。其余 ${brands.length - list.length} 家品牌暂无延迟记录。`,
    };
  },

  'speed-test': () => ({
    caption: `${brands.length} 家品牌测试记录类型`,
    head: ['品牌', '站长提供延迟图', '站长提供测速', '品牌方提供检测', '下载读数最高值', '本站独立实测'],
    rows: brands.map((b) => [nameCell(b), b.tests.hasLatencyChart ? '有' : '无', b.tests.hasOwnerTest ? '有' : '无', b.tests.hasBrandTest ? '有' : '无', b.tests.maxDownloadMbps != null ? `${b.tests.maxDownloadMbps} Mbps（提供方记录）` : '无记录', '暂无']),
    note: `“下载读数最高值”取自站长提供的单次测速记录，测试节点、时间与工具见各品牌资料页；单次读数不代表日常速度。本站暂无独立测试资料。`,
  }),

  classification: () => ({
    caption: '品牌分类结果与证据',
    head: ['品牌', '符合的类别', '主要证据'],
    rows: brands.map((b) => {
      const cs = classify(b);
      return [nameCell(b), cs.length ? cs.map((c) => c.label).join('、') : '暂不归入任何类别', cs.length ? cs.map((c) => `${c.label}：${c.evidence}`).join(' ｜ ') : '资料不满足任一类别的证据要求'];
    }),
    note: `分类规则见本页“分类规则”一节，只依据资料库字段判断，与推广佣金无关；“代理网络研究型”目前没有任何品牌符合。`,
  }),

  'category-rules': () => ({
    caption: '品牌分类规则',
    head: ['类别', '归类规则（需要的证据）', '当前品牌数'],
    rows: CATEGORIES.map((c) => [c.label, c.rule, `${brands.filter((b) => classify(b).some((x) => x.key === c.key)).length} 家`]),
    note: '同一品牌可以同时属于多个类别；资料不足时不归类。',
  }),

  'verification-matrix': () => ({
    caption: `${brands.length} 家品牌核实状态`,
    head: ['品牌', '品牌资料', '套餐价格', '官方网站', '客户端政策', '品牌方提供测速', '本站独立实测', '待核实字段数'],
    rows: brands.map((b) => {
      const v = verification(b);
      const g = (k: string) => v.find((x) => x.key === k)!;
      return [nameCell(b), g('info').state === 'ok' ? '已核实' : '待核实', g('price').state === 'ok' ? '已核实' : '待核实', b.officialUrl ? '资料已提供，未单独核验' : '待核实', g('client').state === 'ok' ? '已核实' : '部分待核实', g('providerTest').state === 'ok' ? '有' : '无', '暂无', `${completeness(b).missing.length} 项`];
    }),
    note: `各状态按各自证据单独判断：品牌资料与套餐价格依据资料库的核实声明（${SITE.dataDate}）；官方网站一栏只有资料库单独列出官网地址时才显示“资料已提供”；服务状态一律待确认，本站不监测节点在线情况。`,
  }),

  disclosure: () => ({
    caption: '本站品牌商业关系一览',
    head: ['品牌', '关系类型', '披露方式'],
    rows: brands.map((b) => [nameCell(b), '推广链接：读者经链接注册或购买时，本站可能获得返利', '相关页面开头披露；链接标记 rel="sponsored nofollow noopener"']),
    note: '各品牌与本站是否存在推广返利以外的合作形式，尚待作者逐一确认登记；在确认之前，本站不声称与任何品牌“无利益关系”。',
  }),

  protocols: () => {
    const map = new Map<string, string[]>();
    for (const b of brands) {
      if (!b.protocol) continue;
      for (const k of ['Shadowsocks', 'VLESS', 'VMess', 'Trojan', 'Hysteria2']) if (b.protocol.includes(k)) map.set(k, [...(map.get(k) || []), b.name]);
    }
    const none = brands.filter((b) => !b.protocol).length;
    return {
      caption: '品牌资料中载明的协议分布',
      head: ['协议', '载明该协议的品牌数', '品牌'],
      rows: [...[...map.entries()].sort((a, b) => b[1].length - a[1].length).map(([k, v]) => [k, `${v.length} 家`, v.join('、')] as Cell[]), ['资料未列协议', `${none} 家`, '这些品牌的资料库没有协议字段，待核实']],
      note: `${NOTE_BASE}一个品牌可能同时载明多种协议。`,
    };
  },
};

/** 模块在页面中的小标题 */
export const MODULE_HEADINGS: Record<string, string> = {
  pricing: '套餐价格对比表',
  'price-buckets': '资料表：入门月付价分档',
  'budget-under-20': '资料表：月付 ¥20 以内的入门套餐',
  'big-traffic': '资料表：每月 500 GB 以上的周期套餐',
  'line-types': '资料表：线路类型与节点',
  compare: '多维度资料对比表',
  'client-policy': '资料表：客户端与第三方导入政策',
  'refund-trial': '资料表：退款、试用与付款方式',
  'brand-verification': '资料表：核实范围与资料完整度',
  stability: '提供方节点延迟记录汇总',
  'speed-test': '各品牌测试记录类型',
  classification: '品牌分类结果与证据',
  'category-rules': '品牌分类规则',
  'verification-matrix': '品牌核实状态一览',
  disclosure: '品牌商业关系一览',
  protocols: '品牌资料中的协议分布',
};

export const hasModule = (name: string) => name in builders;
export const buildModule = (name: string): TableModule => {
  const f = builders[name];
  if (!f) throw new Error(`未知数据模块：${name}`);
  return f();
};

/** 各系统：资料载明官方客户端支持该系统的品牌 */
export const brandsBySystem = (sys: string) => brands.filter((b) => b.clients.systems.includes(sys));
