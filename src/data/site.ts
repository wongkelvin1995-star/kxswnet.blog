/** 站点与作者配置（作者事实取自 AUTHOR_KEVIN.md v1.3.0：凯文是网络爱好者；未提供的资料一律不写） */
export const SITE = {
  name: '科学上网',
  url: 'https://kxswnet.blog',
  domain: 'kxswnet.blog',
  lang: 'zh-CN',
  title: '科学上网 - 科学上网工具、梯子推荐与网络知识指南',
  h1: '科学上网：工具推荐、梯子知识与网络服务指南',
  tagline: '探索科学上网知识，了解网络工具，选择适合自己的网络服务。',
  intro:
    '科学上网是一个专注于网络技术知识、科学上网工具、梯子服务及机场品牌研究的综合性博客。本站围绕科学上网原理、网络代理、爬虫网络知识、客户端兼容性、网络稳定性与服务选购等主题，通过原创知识文章、真实品牌资料和网络性能分析，帮助读者深入了解不同网络工具的特点、适用场景、使用成本及安全注意事项。',
  description:
    '科学上网博客提供科学上网工具推荐、梯子知识、爬虫代理网络研究、机场推荐、客户端介绍及网络安全指南，通过真实资料与原创内容帮助读者了解网络工具及服务。',
  /** 品牌资料库核对日期（来自原始资料） */
  dataDate: '2026-12-09',
  /** 站点首次发布日期（真实日期） */
  launched: '2026-12-11',
  ogImage: '/images/og-default.png',
} as const;

export const AUTHOR = {
  id: 'kevin',
  name: '凯文',
  alternateName: 'Kevin',
  role: '网络爱好者 · 本站作者与编辑',
  path: '/editor/',
  email: 'wongkelvin1995@gmail.com',
  bioMinimal: '凯文，网络爱好者，在本站负责科学上网知识与品牌资料的整理和编写。',
  bioShort:
    '凯文是一名网络爱好者，关注网络加速技术与互联网连接体验。在本站主要整理科学上网知识、客户端资料、套餐价格与线路信息，重视资料来源与信息时效；涉及推广合作的品牌时会明确披露。',
  knowsAbout: ['科学上网', '网络代理', '机场品牌资料', '套餐价格分析', '网络协议', '代理客户端', '网络延迟与稳定性', 'IP 属性'],
} as const;

export const AFF_DISCLOSURE = '本页包含推广链接。你通过这些链接注册或购买时，本站可能获得返利。';

export const NAV = [
  { href: '/', label: '首页' },
  { href: '/wiki/', label: '知识百科' },
  { href: '/tools/', label: '科学上网工具' },
  { href: '/tizi/', label: '梯子知识' },
  { href: '/crawler-proxy/', label: '爬虫代理' },
  { href: '/providers/', label: '机场推荐' },
  { href: '/pricing/', label: '价格对比' },
  { href: '/articles/', label: '原创文章' },
  { href: '/faq/', label: '常见问题' },
] as const;

export const FOOTER_NAV = [
  {
    title: '科学上网知识',
    links: [
      { href: '/wiki/', label: '知识百科' },
      { href: '/wiki/what-is-kxsw/', label: '科学上网是什么' },
      { href: '/guides/', label: '新手指南' },
      { href: '/protocols/', label: '网络协议' },
      { href: '/security/', label: '网络安全' },
      { href: '/risk/', label: '风险观察' },
      { href: '/faq/', label: '常见问题' },
    ],
  },
  {
    title: '工具与客户端',
    links: [
      { href: '/tools/', label: '科学上网工具' },
      { href: '/tizi/', label: '梯子知识' },
      { href: '/clients/', label: '客户端介绍' },
      { href: '/free-tools/', label: '免费工具' },
      { href: '/windows/', label: 'Windows' },
      { href: '/macos/', label: 'macOS' },
      { href: '/android/', label: 'Android' },
      { href: '/ios/', label: 'iOS' },
    ],
  },
  {
    title: '机场与网络研究',
    links: [
      { href: '/providers/', label: '机场推荐' },
      { href: '/pricing/', label: '价格对比' },
      { href: '/compare/', label: '品牌对比' },
      { href: '/stability/', label: '稳定性研究' },
      { href: '/speed-test/', label: '测速研究' },
      { href: '/crawler-proxy/', label: '爬虫梯子专题' },
      { href: '/crawler-proxy/ip/', label: '爬虫代理 IP' },
    ],
  },
  {
    title: '关于本站',
    links: [
      { href: '/about/', label: '关于本站' },
      { href: '/editor/', label: '作者编辑' },
      { href: '/methodology/', label: '评测方法' },
      { href: '/disclosure/', label: '推广披露' },
      { href: '/contact/', label: '联系我们' },
      { href: '/privacy/', label: '隐私政策' },
      { href: '/articles/', label: '全部文章' },
    ],
  },
] as const;

export const ARTICLE_CATEGORIES: Record<string, { label: string; desc: string; hub: string }> = {
  core: { label: '科学上网核心知识', desc: '原理、术语、成本与合规边界', hub: '/wiki/' },
  'tizi-tools': { label: '梯子与工具研究', desc: '梯子概念、工具分类与使用模式', hub: '/tizi/' },
  crawler: { label: '爬虫梯子专题', desc: '合法授权的数据采集与代理网络知识', hub: '/crawler-proxy/' },
  providers: { label: '机场推荐与资料', desc: '品牌资料整理、价格与条款对比', hub: '/providers/' },
  'clients-tech': { label: '客户端与网络技术', desc: '客户端、协议、延迟与 IP 属性', hub: '/clients/' },
};
