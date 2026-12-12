# 科学上网：工具推荐、梯子知识与网络服务指南

**科学上网 · [kxswnet.blog](https://kxswnet.blog/)**

> 探索科学上网知识，了解网络工具，选择适合自己的网络服务。

科学上网是一个专注于网络技术知识、科学上网工具、梯子服务及机场品牌研究的综合性博客。本站围绕科学上网原理、网络代理、爬虫网络知识、客户端兼容性、网络稳定性与服务选购等主题，通过原创知识文章、真实品牌资料和网络性能分析，帮助读者深入了解不同网络工具的特点、适用场景、使用成本及安全注意事项。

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

完整说明见[科学上网是什么](https://kxswnet.blog/wiki/what-is-kxsw/)。使用相关工具与服务前，请先了解并遵守你所在国家或地区的法律法规，可参考[科学上网的合规边界](https://kxswnet.blog/articles/kxsw-legal-compliance/)与[风险观察](https://kxswnet.blog/risk/)。

## 科学上网知识与资料

| 入口 | 内容 |
|---|---|
| [知识百科](https://kxswnet.blog/wiki/) | 41 个术语，分为基础概念、线路与网络、协议、客户端与配置、IP 属性与安全 5 组 |
| [科学上网是什么](https://kxswnet.blog/wiki/what-is-kxsw/) · [新手指南](https://kxswnet.blog/guides/) | 概念、原理、常见方式，以及第一次接触时的阅读顺序 |
| [梯子知识](https://kxswnet.blog/tizi/) | 梯子、VPN、代理与机场的关系，以及选购时看哪些指标 |
| [科学上网工具](https://kxswnet.blog/tools/) | 12 份工具资料：Clash Verge Rev、mihomo（原 Clash.Meta）、FlClash、Shadowrocket（小火箭）、sing-box、Hiddify、v2rayNG、v2rayN、WireGuard 与 OpenVPN、品牌专属客户端、网络测速工具、IP 信息检测工具 |
| [客户端介绍](https://kxswnet.blog/clients/) · [Windows](https://kxswnet.blog/windows/) · [macOS](https://kxswnet.blog/macos/) · [Android](https://kxswnet.blog/android/) · [iOS](https://kxswnet.blog/ios/) | 各系统常见客户端的定位、订阅格式与兼容性 |
| [网络协议](https://kxswnet.blog/protocols/) | Shadowsocks、VLESS、Trojan 等协议的原理与差别 |
| [网络安全](https://kxswnet.blog/security/) · [风险观察](https://kxswnet.blog/risk/) · [免费工具](https://kxswnet.blog/free-tools/) | 订阅链接安全、DNS 与 WebRTC 泄漏、预付费与合规风险，免费工具的成本从哪里来 |
| [爬虫梯子专题](https://kxswnet.blog/crawler-proxy/) · [爬虫代理 IP](https://kxswnet.blog/crawler-proxy/ip/) | 合法、授权的数据采集知识：robots.txt、API 优先、访问频率与数据合规 |
| [常见问题](https://kxswnet.blog/faq/) | 64 个问题，覆盖概念、工具、机场套餐、客户端与安全 |

## 原创文章（40 篇）

<details>
<summary>科学上网核心知识（8 篇）</summary>

- [科学上网新手入门清单：开始之前要弄清的 8 件事](https://kxswnet.blog/articles/kxsw-beginner-checklist/)
- [科学上网要花多少钱：流量、周期与隐性成本的算法](https://kxswnet.blog/articles/kxsw-cost-guide/)
- [晚高峰为什么会卡：国际出口拥堵与线路质量的关系](https://kxswnet.blog/articles/kxsw-evening-peak/)
- [科学上网的工作原理：一次请求从设备到目标网站的全过程](https://kxswnet.blog/articles/kxsw-how-it-works/)
- [科学上网的合规边界：使用前应当了解的规定与风险](https://kxswnet.blog/articles/kxsw-legal-compliance/)
- [科学上网有哪些方式：VPN、代理协议、机场订阅与自建的区别](https://kxswnet.blog/articles/kxsw-methods-compared/)
- [科学上网变慢怎么办：从本地网络到线路的排查顺序](https://kxswnet.blog/articles/kxsw-slow-troubleshooting/)
- [机场、节点、订阅、倍率：科学上网常见术语一次讲清](https://kxswnet.blog/articles/kxsw-terms-explained/)

</details>

<details>
<summary>梯子与工具研究（8 篇）</summary>

- [免费科学上网工具靠谱吗：成本从哪里来，风险在哪里](https://kxswnet.blog/articles/free-tools-risks/)
- [科学上网工具怎么分类：客户端、内核、订阅与规则](https://kxswnet.blog/articles/kxsw-tools-categories/)
- [规则模式、全局模式与直连：分流到底在分什么](https://kxswnet.blog/articles/rule-vs-global-mode/)
- [自建梯子与机场订阅：成本、维护与稳定性对比](https://kxswnet.blog/articles/self-hosted-vs-airport/)
- [订阅链接是什么：它包含什么信息、泄露后怎么办](https://kxswnet.blog/articles/subscription-link-safety/)
- [梯子是什么：与 VPN、代理、机场的关系](https://kxswnet.blog/articles/tizi-shi-shenme/)
- [选梯子看哪些指标：线路、流量、设备与售后](https://kxswnet.blog/articles/tizi-xuangou-zhibiao/)
- [TUN 模式与系统代理：哪些流量会被接管](https://kxswnet.blog/articles/tun-vs-system-proxy/)

</details>

<details>
<summary>爬虫梯子专题（8 篇）</summary>

- [优先使用官方 API：授权数据采集应当按什么顺序进行](https://kxswnet.blog/articles/api-first-data-collection/)
- [访问频率与礼貌抓取：限速、退避与缓存](https://kxswnet.blog/articles/crawl-rate-limiting/)
- [网络爬虫入门：工作流程与必须遵守的边界](https://kxswnet.blog/articles/crawler-basics/)
- [采集任务中的延迟与稳定性：超时、重试与连接复用](https://kxswnet.blog/articles/crawler-latency-stability/)
- [爬虫代理 IP 类型：数据中心 IP、住宅 IP 与移动 IP 有什么差别](https://kxswnet.blog/articles/crawler-proxy-ip-types/)
- [数据采集中的隐私与合规：个人信息、版权与服务条款](https://kxswnet.blog/articles/data-privacy-in-crawling/)
- [普通网络代理与爬虫代理有什么区别：为什么机场不等于爬虫代理](https://kxswnet.blog/articles/proxy-vs-crawler-proxy/)
- [robots.txt 怎么读：RFC 9309 与爬虫应当遵守的访问规则](https://kxswnet.blog/articles/robots-txt-guide/)

</details>

<details>
<summary>机场推荐与资料（8 篇）</summary>

- [大流量套餐怎么选：每月 500 GB 以上的机场套餐资料对比](https://kxswnet.blog/articles/big-traffic-plans/)
- [月付 20 元以内的机场有哪些？低预算入门套餐资料整理](https://kxswnet.blog/articles/budget-jichang-under-20/)
- [哪些机场支持导入 Clash？34 家品牌的第三方客户端政策整理](https://kxswnet.blog/articles/client-policy-compare/)
- [IEPL、IPLC、BGP 与中转：机场线路类型应该怎么看](https://kxswnet.blog/articles/iepl-iplc-line-guide/)
- [34 家机场月付价格对比：最低月付、每 GB 成本与年付折月](https://kxswnet.blog/articles/jichang-price-compare/)
- [机场是什么？共享代理的商业模式、订阅机制与下单前须知](https://kxswnet.blog/articles/jichang-shi-shenme/)
- [科学上网机场推荐怎么看：34 家品牌资料是怎样整理的](https://kxswnet.blog/articles/jichang-tuijian-how-we-list/)
- [机场退款与试用政策整理：34 家品牌的条款写法与下单前核对步骤](https://kxswnet.blog/articles/refund-trial-policy/)

</details>

<details>
<summary>客户端与网络技术（8 篇）</summary>

- [Clash 系客户端梳理：Clash Verge Rev、FlClash 与 mihomo 内核的关系](https://kxswnet.blog/articles/clash-family-overview/)
- [DNS 泄漏与 WebRTC 泄漏：是什么、怎么检查](https://kxswnet.blog/articles/dns-leak-webrtc/)
- [延迟、抖动与丢包：读懂测速结果里的三个数字](https://kxswnet.blog/articles/latency-jitter-loss/)
- [原生 IP、住宅 IP 与机房 IP：出口 IP 属性说明](https://kxswnet.blog/articles/native-ip-explained/)
- [Shadowsocks、VMess、VLESS、Trojan、Hysteria2：常见协议怎么区分](https://kxswnet.blog/articles/protocols-compared/)
- [Shadowrocket（小火箭）是什么：功能定位、获取条件与使用限制](https://kxswnet.blog/articles/shadowrocket-guide/)
- [sing-box 与 Hiddify：通用代理平台怎么理解](https://kxswnet.blog/articles/sing-box-hiddify-intro/)
- [v2rayNG 是什么：Android 上的常用客户端与注意事项](https://kxswnet.blog/articles/v2rayng-android-guide/)

</details>

全部文章见[文章中心](https://kxswnet.blog/articles/)。

## 机场品牌资料（34 家）

以下是本站资料库收录的 34 家机场，按**编辑展示顺序**排列，不是测速排名，也不是评分高低。点击机场名称可查看该品牌在本站的资料页：全部套餐价格、线路与节点、客户端政策、退款条款与核实状态。

| # | 机场 | 线路（品牌标注） | 常规最低月付 | 节点地区 |
|---|---|---|---|---|
| 1 | [灵动云](https://kxswnet.blog/providers/lingdongyun/) | IEPL / IPLC / BGP | ¥20 / 100 GB | 5 个 |
| 2 | [暮光加速](https://kxswnet.blog/providers/muguang/) | IPLC / BGP | ¥20 / 120 GB | 5 个 |
| 3 | [微风网络](https://kxswnet.blog/providers/weifeng/) | IPLC | ¥25 / 200 GB | 5 个 |
| 4 | [飞猫云](https://kxswnet.blog/providers/feimaoyun/) | IPLC | ¥25 / 150 GB | 15 个 |
| 5 | [大佬云](https://kxswnet.blog/providers/dalaoyun/) | IEPL | ¥19.99 / 120 GB | 5 个 |
| 6 | [飞V](https://kxswnet.blog/providers/flyv/) | IEPL / IPLC / BGP / 直连 | ¥25 / 150 GB | 5 个 |
| 7 | [浪网](https://kxswnet.blog/providers/wavenet/) | IEPL | ¥30 / 150 GB | 5 个 |
| 8 | [隐形人](https://kxswnet.blog/providers/yinxingren/) | IEPL / BGP | ¥24 / 144 GB | 5 个 |
| 9 | [梯子云](https://kxswnet.blog/providers/tiziyun/) | IEPL / BGP / 中转 | ¥25 / 125 GB | 5 个 |
| 10 | [无忧连接](https://kxswnet.blog/providers/wuyou/) | IPLC | ¥19 / 100 GB | 5 个 |
| 11 | [Firefly](https://kxswnet.blog/providers/firefly/) | IPLC | ¥25 / 150 GB | 5 个 |
| 12 | [全球云](https://kxswnet.blog/providers/quanqiuyun/) | IPLC / BGP | ¥20 / 120 GB | 5 个 |
| 13 | [唯兔云](https://kxswnet.blog/providers/weituyun/) | IEPL / IPLC / 直连 | ¥19.9 / 150 GB | 7 个 |
| 14 | [灵猫网络](https://kxswnet.blog/providers/lingmao/) | IPLC | ¥25 / 150 GB | 5 个 |
| 15 | [跨界云](https://kxswnet.blog/providers/kuajieyun/) | IPLC | ¥20 / 120 GB | 5 个 |
| 16 | [闪跃](https://kxswnet.blog/providers/shanyue/) | IPLC | ¥24 / 150 GB | 5 个 |
| 17 | [Sogo云](https://kxswnet.blog/providers/sogoyun/) | IEPL / BGP | ¥25 / 150 GB | 5 个 |
| 18 | [星岛梦](https://kxswnet.blog/providers/xingdaomeng/) | IEPL / IPLC | ¥25 / 150 GB | 5 个 |
| 19 | [光速云](https://kxswnet.blog/providers/guangsuyun/) | IEPL / IPLC | ¥25 / 168 GB | 12 个 |
| 20 | [U1S1（有一说一）](https://kxswnet.blog/providers/u1s1/) | IEPL / BGP | ¥20 / 120 GB | 7 个 |
| 21 | [极连云](https://kxswnet.blog/providers/jilianyun/) | IPLC | ¥18 / 100 GB | 12 个 |
| 22 | [光年梯](https://kxswnet.blog/providers/guangnianti/) | IEPL / IPLC | ¥18 / 110 GB | 6 个 |
| 23 | [宇宙云](https://kxswnet.blog/providers/yuzhouyun/) | IEPL | ¥25 / 160 GB | 15 个 |
| 24 | [二猫云](https://kxswnet.blog/providers/ermaoyun/) | IEPL / IPLC | ¥20 / 130 GB | 5 个 |
| 25 | [一翻云](https://kxswnet.blog/providers/yifanyun/) | IEPL | ¥20 / 150 GB | 6 个 |
| 26 | [边缘节点](https://kxswnet.blog/providers/edgenova/) | IPLC | ¥22 / 120 GB | 12 个 |
| 27 | [可信云](https://kxswnet.blog/providers/kexinyun/) | IEPL | ¥15 / 60 GB | 9 个 |
| 28 | [速界](https://kxswnet.blog/providers/sujie/) | IPLC | ¥25 / 130 GB | 15 个 |
| 29 | [快狸](https://kxswnet.blog/providers/kuaili/) | IEPL | ¥15 / 50 GB | 12 个 |
| 30 | [榴莲云](https://kxswnet.blog/providers/liulianyun/) | IEPL / IPLC | ¥24 / 140 GB | 5 个 |
| 31 | [闪电云](https://kxswnet.blog/providers/shandianyun/) | IEPL / IPLC | ¥19.9 / 100 GB | 5 个 |
| 32 | [环球云](https://kxswnet.blog/providers/huanqiuyun/) | IPLC | ¥12 / 70 GB | 5 个 |
| 33 | [神行云](https://kxswnet.blog/providers/shenxingyun/) | IPLC | ¥19.88 / 100 GB | 5 个 |
| 34 | [云界云](https://kxswnet.blog/providers/yunjieyun/) | IPLC | ¥22 / 150 GB | 5 个 |

- 资料核对日期：2026-12-09。价格为未计优惠码的标价，实际以各品牌官网结算页为准。
- “常规最低月付”是常规周期套餐的最低月付价及其每月流量，不含限时与试用套餐。
- 线路类型为品牌方资料。本站目前没有独立测试资料，不给任何品牌评分，也不排名。

按条件查找与横向比较：

| 入口 | 内容 |
|---|---|
| [机场推荐与筛选器](https://kxswnet.blog/providers/) | 按月付预算、流量、线路、节点地区、支持系统筛选；资料未列的字段不算满足条件 |
| [价格对比](https://kxswnet.blog/pricing/) | 34 家品牌的月付、年付折月价与每 GB 成本 |
| [品牌对比](https://kxswnet.blog/compare/) | 线路、节点、客户端政策、退款与试用条款的横向对照 |
| [稳定性研究](https://kxswnet.blog/stability/) · [测速研究](https://kxswnet.blog/speed-test/) | 提供方的延迟与测速记录，逐条标注来源与局限 |
| [评测方法](https://kxswnet.blog/methodology/) | 资料来源、核实口径、分类规则与“暂无评分”的原因 |

## 推广披露

本站由[凯文](https://kxswnet.blog/editor/)运营。本页的机场名称链接指向本站的品牌资料页；资料页里的“官网”链接是推广链接，你通过这些链接注册或购买时，本站可能获得返利。品牌的先后是编辑展示顺序，本站不给品牌评分。完整说明见[推广合作披露](https://kxswnet.blog/disclosure/)。

请遵守你所在国家或地区的法律法规，合规使用网络服务。

<details>
<summary>本仓库的开发说明</summary>

本仓库是科学上网（kxswnet.blog）的网站源码：Astro 5 + TypeScript，纯静态输出。

| 命令 | 作用 |
|---|---|
| `npm install` | 安装依赖 |
| `npm run dev` | 本地开发 |
| `npm run build` | 构建到 `dist/` |
| `npm run preview` | 预览 `dist/` |
| `npm run audit` | 30 项自动化审计（需先构建），结果写到 `docs/audit-result.json` |
| `npm run indexnow` | 预览 IndexNow 待提交地址（加 `-- --submit` 才发送） |
| `npm run extract:brands` | `content-source/` 资料更新后，重新生成 `src/data/brands.json` |
| `npm run readme` | 根据站内数据重新生成本 README |

**目录**

| 目录 | 内容 |
|---|---|
| `src/data/` | `brands.json`（脚本生成，勿手改）、`tools.ts`、`faq.ts`、`wiki.ts`、`site.ts` |
| `src/content/articles/` | 原创文章（Markdown） |
| `src/content/pages/` | 专题与固定页面正文（Markdown） |
| `src/lib/brands.ts` | 品牌分类、核实状态、资料完整度的规则 |
| `scripts/` | 品牌资料提取、审计、状态码检查、IndexNow 提交与 README 生成脚本 |
| `public/` | 静态文件（favicon、分享图、IndexNow 密钥文件） |

以下内容只保存在本地，不入库：`content-source/`（原始资料库与作者资料，`npm run extract:brands` 需要它，构建不依赖它）、`docs/`（交付报告与审计结果）、`scripts/generate-reports.mjs`（报告生成脚本）。

**内容规则**

1. 作者凯文的身份是“网络爱好者”；含推广链接的页面必须在开头披露。
2. 本站没有独立测试资料：不写“实测 / 亲测”，不评分、不排名；品牌方提供的测速只能标为“提供方记录”。
3. 资料缺失写“待核实 / 资料未列”，不补写、不推测。
4. 发布与修改时间如实记录。
5. 推广链接统一 `rel="sponsored nofollow noopener"`。
6. 爬虫专题只写合法、授权的数据采集知识。

</details>
