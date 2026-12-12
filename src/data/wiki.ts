/** 科学上网知识百科：术语词条。定义力求先给结论、再说明边界；全站术语以此为准。 */
export interface WikiTerm {
  id: string;
  term: string;
  aka?: string;
  def: string;
  more?: { href: string; label: string };
}
export interface WikiGroup {
  key: string;
  title: string;
  intro: string;
  terms: WikiTerm[];
}

export const wikiGroups: WikiGroup[] = [
  {
    key: 'basic',
    title: '基础概念',
    intro: '先分清几个经常被混用的说法。',
    terms: [
      { id: 'kxsw', term: '科学上网', def: '中文网络里的口语说法，泛指借助代理或 VPN 技术，让网络请求经由另一台服务器转发后访问目标网站。它描述的是一类做法，不是某个产品。', more: { href: '/wiki/what-is-kxsw/', label: '科学上网是什么' } },
      { id: 'tizi', term: '梯子', def: '对科学上网工具的口语统称，可以指机场订阅、自建代理服务器或某款 VPN 应用，具体含义取决于语境。', more: { href: '/tizi/', label: '梯子知识专题' } },
      { id: 'jichang', term: '机场', def: '出售代理节点订阅的商业服务的俗称。用户按周期或流量付费，获得一组共享的代理节点。名称一般认为来自早期代理工具的纸飞机图标。', more: { href: '/providers/', label: '机场推荐' } },
      { id: 'proxy', term: '代理', aka: 'Proxy', def: '由一台中间服务器代替客户端向目标网站发起请求的方式。目标网站看到的是代理服务器的 IP。代理可以只处理部分流量，这是它与传统 VPN 的主要区别。' },
      { id: 'vpn', term: 'VPN', aka: '虚拟专用网络', def: '在公共网络上建立加密隧道、把设备接入另一个网络的技术，典型用途是远程办公接入内网。中文语境里常被当作科学上网的统称，但机场使用的并不是 VPN 协议。', more: { href: '/tools/wireguard/', label: 'VPN 客户端与代理客户端' } },
      { id: 'node', term: '节点', def: '一台可供连接的代理服务器。节点名称里通常带有地区与编号，客户端可以在多个节点之间切换。' },
      { id: 'subscription', term: '订阅链接', def: '一条包含账号凭证的网址，客户端通过它自动获取并更新全部节点信息。任何拿到这条链接的人都能使用你的套餐，因此不能外传。' },
      { id: 'egress-ip', term: '出口 IP', def: '经代理访问网站时，目标网站看到的 IP 地址，也就是节点对外的地址。出口 IP 的归属地与类型会影响部分服务的可用性。' },
    ],
  },
  {
    key: 'line',
    title: '线路与网络',
    intro: '线路类型是影响高峰期体验的重要因素，也是机场定价差异的主要来源。',
    terms: [
      { id: 'iplc', term: 'IPLC', aka: '国际私用出租电路', def: '运营商提供的点到点国际专用线路，流量不经过公共国际出口，延迟稳定、带宽成本高。' },
      { id: 'iepl', term: 'IEPL', aka: '国际以太网专线', def: '基于以太网接口提供的国际专线，同样不经过公共国际出口。对普通用户而言与 IPLC 的体验差别不大。' },
      { id: 'bgp', term: 'BGP', aka: '边界网关协议', def: '互联网上不同网络之间交换路由信息的协议。机场资料里的“BGP 线路”通常指入口同时接入多家运营商，由路由自动选择较优路径。' },
      { id: 'relay', term: '中转', def: '流量先到一台国内或邻近地区的入口服务器，再转发到境外节点。入口到出口之间可能走公网，也可能走专线，质量差别很大。' },
      { id: 'direct', term: '直连', def: '客户端不经过中转入口，直接连接境外节点。成本低，但受公共国际出口拥堵的影响较大。在客户端的分流规则里，“直连”还指不经过代理直接访问。' },
      { id: 'multiplier', term: '倍率', def: '流量计费系数。1x 表示实际用多少扣多少，2x 表示按两倍扣除。成本高的节点常设置更高的倍率。' },
      { id: 'peak', term: '晚高峰', def: '一般指晚间 20:00–23:00 的上网高峰。此时公共国际出口拥堵加剧，是检验线路质量的主要时段。', more: { href: '/stability/', label: '稳定性研究' } },
      { id: 'bandwidth', term: '带宽', def: '单位时间内能传输的数据量，常用 Mbps 表示。带宽决定下载速度的上限，与延迟是两个独立的指标。' },
      { id: 'latency', term: '延迟', aka: 'Latency / Ping', def: '数据从发出到收到回应所需的时间，单位毫秒。客户端显示的节点延迟通常是握手耗时，不等于下载速度。' },
      { id: 'jitter', term: '抖动', aka: 'Jitter', def: '延迟的波动幅度。抖动大时，视频会议和游戏会出现卡顿，即使平均延迟不高。' },
      { id: 'loss', term: '丢包', def: '传输途中丢失的数据包比例。丢包会触发重传，使实际速度明显下降。' },
    ],
  },
  {
    key: 'protocol',
    title: '协议',
    intro: '协议决定客户端与节点之间如何通信。协议本身不决定速度，线路与节点负载的影响更大。',
    terms: [
      { id: 'shadowsocks', term: 'Shadowsocks', aka: 'SS', def: '较早出现的轻量加密代理协议，结构简单、开销小，至今仍被大量机场使用。' },
      { id: 'vmess', term: 'VMess', def: 'V2Ray 项目设计的代理协议，自带加密与身份验证，依赖客户端与服务端时间同步。' },
      { id: 'vless', term: 'VLESS', def: 'V2Ray / Xray 体系中的轻量协议，按原始设计自身不加密，通常搭配 TLS 或 REALITY 等传输层安全方案使用。' },
      { id: 'trojan', term: 'Trojan', def: '把代理流量放在标准 TLS 连接里的协议，服务端需要配置证书。' },
      { id: 'hysteria2', term: 'Hysteria2', def: '基于 QUIC（UDP）的代理协议，针对丢包较多的网络做了拥塞控制方面的优化。' },
      { id: 'wireguard', term: 'WireGuard', def: '一种代码精简的开源 VPN 协议，基于 UDP。属于 VPN 协议，也可以被部分代理内核当作出站方式使用。' },
      { id: 'tls', term: 'TLS', def: '为网络连接提供加密与身份验证的标准协议，HTTPS 即建立在它之上。多种代理协议借助 TLS 保护传输内容。', more: { href: '/protocols/', label: '网络协议知识' } },
    ],
  },
  {
    key: 'client',
    title: '客户端与配置',
    intro: '看懂这些词，就能看懂大多数客户端的设置界面。',
    terms: [
      { id: 'core', term: '内核', def: '没有图形界面的代理程序，负责实现协议、分流与连接。常见的有 mihomo、Xray、sing-box。' },
      { id: 'gui', term: '图形客户端', def: '给内核套上界面的应用，负责管理订阅、切换节点与开关代理。例如 Clash Verge Rev、FlClash、v2rayNG。', more: { href: '/tools/', label: '工具资料库' } },
      { id: 'system-proxy', term: '系统代理', def: '在操作系统里登记一个代理地址，遵守该设置的应用会把请求交给代理。不遵守系统代理的程序不受影响。' },
      { id: 'tun', term: 'TUN 模式', def: '客户端创建虚拟网卡，在网络层接管设备的全部流量，适合不遵守系统代理的程序，需要更高的系统权限。' },
      { id: 'rule-mode', term: '规则模式', def: '按规则决定每个请求走代理还是直连，通常让国内网站直连、其余走代理，是日常最常用的模式。' },
      { id: 'global-mode', term: '全局模式', def: '所有请求都走当前选中的节点。排查问题时有用，日常使用会让国内网站变慢并消耗套餐流量。' },
      { id: 'policy-group', term: '策略组', def: 'Clash 系配置里的节点分组，可以手动选择、自动测速选择或故障转移，规则把流量指向某个策略组。' },
      { id: 'fake-ip', term: 'fake-ip', def: 'Clash 系内核的一种 DNS 处理方式：先返回一个保留地址段的假 IP，等连接建立时再由代理端解析真实地址，可以减少本地 DNS 查询。' },
    ],
  },
  {
    key: 'ip',
    title: 'IP 属性与安全',
    intro: '“原生 IP”“住宅 IP”多为行业口语，没有统一标准，看到这些词时要留意是谁在什么依据下这样说。',
    terms: [
      { id: 'native-ip', term: '原生 IP', def: '行业口语，通常指注册地与实际使用地一致、没有被重新划拨到其他地区的 IP。没有统一的判定标准，不同数据库的结论可能不同。' },
      { id: 'residential-ip', term: '住宅 IP', def: '由家庭宽带运营商分配的 IP。与机房 IP 相比，更接近普通用户的网络环境。使用时应留意其来源是否取得了终端用户同意。', more: { href: '/crawler-proxy/ip/', label: '爬虫代理 IP 知识' } },
      { id: 'datacenter-ip', term: '数据中心 IP', aka: '机房 IP', def: '来自机房与云服务商的 IP。带宽大、成本低，机场节点的出口多为这一类。' },
      { id: 'dedicated-ip', term: '独享 IP', def: '只分配给一个用户使用的出口 IP，与多人共用的共享 IP 相对。价格明显更高，常见于独享或定制线路方案。' },
      { id: 'dns-leak', term: 'DNS 泄漏', def: '开启代理后，域名查询仍然发往本地运营商的 DNS 服务器，导致访问的域名被本地网络看到。' },
      { id: 'webrtc-leak', term: 'WebRTC 泄漏', def: '浏览器的实时通信功能在建立连接时可能暴露本地或真实 IP 地址。可以用检测页面自查。', more: { href: '/security/', label: '网络安全指南' } },
      { id: 'robots', term: 'robots.txt', def: '网站放在根目录、向爬虫说明哪些路径可以或不可以抓取的文本文件，由 RFC 9309 标准化。它不是访问控制机制，也不等于法律授权。', more: { href: '/crawler-proxy/', label: '爬虫梯子专题' } },
    ],
  },
];

export const allTerms = wikiGroups.flatMap((g) => g.terms);
