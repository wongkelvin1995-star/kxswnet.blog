#!/usr/bin/env node
/**
 * 从 src/data/brands.json 生成紧凑的品牌事实清单（供内容撰写与核对使用）。
 * 用法：node scripts/brand-facts.mjs > docs/BRAND-FACTS.md
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const db = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/brands.json'), 'utf8'));
const B = db.brands;
const out = [];
const y = (v) => (v == null ? '资料未列' : v);

out.push('# 品牌事实清单（由 brands.json 自动生成，资料核对日期 2026-12-09）');
out.push('');
out.push('说明：全部数字来自品牌资料库；“资料未列”表示原始资料没有该字段，不得补写。测速/延迟记录均为品牌站长或品牌方提供，本站暂无独立测试。全部品牌的官网链接均为推广链接。');
out.push('');
for (const b of B) {
  const p = b.price;
  const ded = b.plans.dedicated.map((d) => `${d.name}${d.monthly ? ` ¥${d.monthly}/月` : d.oneOff ? ` 一次性 ¥${d.oneOff}` : ''}`).join('；') || '资料未列';
  const big = b.plans.cycle.filter((c) => c.gb >= 500 && c.monthly != null).map((c) => `${c.name} ${c.gb}GB ¥${c.monthly}/月`).join('；') || '无';
  out.push(`## ${String(b.rank).padStart(2, '0')} ${b.name}（/providers/${b.slug}/）`);
  out.push(`- 成立时间：${y(b.founded)}｜线路类型：${y(b.lineType)}｜协议：${y(b.protocol)}`);
  out.push(`- 节点地区（${b.regions.length} 个）：${b.regions.join('、')}｜节点数：${y(b.nodeCountText)}｜倍率：${y(b.multiplier)}`);
  out.push(`- 常规最低月付：¥${y(p.minMonthly)}（${y(p.minMonthlyPlan)}，${y(p.minMonthlyGb)} GB/月，约 ¥${y(p.minMonthlyPerGb)}/GB）${p.special ? `｜限时/试用套餐：${p.special.name} ¥${p.special.monthly}/月（${p.special.gb} GB）` : ''}`);
  out.push(`- 最低年付（周期套餐）：${p.minYearly != null ? `¥${p.minYearly}/年（${p.minYearlyPlan}），折合 ¥${p.minYearlyPerMonth}/月` : '资料未列年付价'}｜年付小包：${p.yearlySmall != null ? `${p.yearlySmallName} ¥${p.yearlySmall}/年，${p.yearlySmallGb} GB/月，折合 ¥${p.yearlySmallPerMonth}/月` : '资料未列'}`);
  out.push(`- 周期套餐最高流量：${y(p.maxGb)} GB/月｜500 GB 及以上的周期套餐：${big}`);
  out.push(`- 独享/定制：${ded}`);
  out.push(`- 支持系统：${y(b.clients.systemsRaw)}｜设备数：${y(b.clients.devices)}`);
  out.push(`- 可导入 Clash：${y(b.clients.clashImport)}｜第三方客户端：${y(b.clients.thirdParty)}｜订阅链接获取：${y(b.clients.subscriptionAccess)}`);
  out.push(`- 优惠码折扣：${y(b.coupon.discount)}｜退款：${y(b.support.refund)}｜试用：${y(b.support.trial)}｜付款方式：${y(b.support.payment)}`);
  const t = b.tests;
  out.push(`- 测试记录：${t.none ? '暂无（资料标注“待观察实测中”或未提供）' : [t.hasLatencyChart ? `站长提供节点延迟图（${t.latency.window}；${t.latency.nodes} 节点响应 ${t.latency.responded}，平均 ${t.latency.avgMs} ms）` : '', t.hasOwnerTest ? '站长提供测速记录' : '', t.hasBrandTest ? '品牌方提供测速/连通性检测' : ''].filter(Boolean).join('；')}`);
  out.push('');
}

// 汇总
const reg = B.filter((b) => b.price.minMonthly != null);
const bucket = (lo, hi) => reg.filter((b) => b.price.minMonthly > lo && b.price.minMonthly <= hi).map((b) => `${b.name} ¥${b.price.minMonthly}`);
out.push('## 汇总（均按“常规最低月付”，不含限时/试用套餐）');
out.push(`- 品牌总数：${B.length}`);
out.push(`- ≤ ¥15：${bucket(0, 15).join('、') || '无'}`);
out.push(`- ¥15–¥20（含 20）：${bucket(15, 20).join('、') || '无'}`);
out.push(`- ¥20–¥25（含 25）：${bucket(20, 25).join('、') || '无'}`);
out.push(`- > ¥25：${bucket(25, 9999).join('、') || '无'}`);
const perGb = reg.filter((b) => b.price.minMonthlyPerGb != null).slice().sort((a, b2) => a.price.minMonthlyPerGb - b2.price.minMonthlyPerGb);
out.push(`- 入门套餐每 GB 成本最低的 5 个：${perGb.slice(0, 5).map((b) => `${b.name} ¥${b.price.minMonthlyPerGb}/GB`).join('、')}`);
out.push(`- 线路类型含 IEPL：${B.filter((b) => b.lineTags.includes('IEPL')).length} 家；含 IPLC：${B.filter((b) => b.lineTags.includes('IPLC')).length} 家；含 BGP：${B.filter((b) => b.lineTags.includes('BGP')).length} 家；含中转：${B.filter((b) => b.lineTags.includes('中转')).length} 家`);
out.push(`- 节点地区多于 5 个的品牌：${B.filter((b) => b.regions.length > 5).map((b) => `${b.name}（${b.regions.length}）`).join('、')}`);
out.push(`- 资料列出年付小包的品牌数：${B.filter((b) => b.price.yearlySmall != null).length}；年付小包价格区间：¥${Math.min(...B.filter((b) => b.price.yearlySmall != null).map((b) => b.price.yearlySmall))}–¥${Math.max(...B.filter((b) => b.price.yearlySmall != null).map((b) => b.price.yearlySmall))}/年`);
out.push(`- 资料列出独享/定制方案的品牌数：${B.filter((b) => b.plans.dedicated.length).length}`);
out.push(`- 资料写明“可导入 Clash：支持”的品牌数：${B.filter((b) => /支持/.test(b.clients.clashImport || '')).length}`);
out.push(`- 资料未列“支持系统”的品牌：${B.filter((b) => !b.clients.systemsRaw).map((b) => b.name).join('、') || '无'}`);
out.push(`- 退款字段为空（资料未列）的品牌：${B.filter((b) => !b.support.refund).map((b) => b.name).join('、') || '无'}`);
out.push(`- 明确写“不支持/不接受/不提供退款”的品牌：${B.filter((b) => /^(不支持退款|不接受退款|不提供退款)/.test(b.support.refund || '')).map((b) => b.name).join('、') || '无'}`);
out.push(`- 有站长提供节点延迟图的品牌：${B.filter((b) => b.tests.hasLatencyChart).map((b) => b.name).join('、')}`);
out.push(`- 暂无任何测试记录的品牌数：${B.filter((b) => b.tests.none).length}`);
process.stdout.write(out.join('\n') + '\n');
