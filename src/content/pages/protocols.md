---
path: "protocols"
title: "网络协议知识：Shadowsocks、VMess、VLESS、Trojan 与 Hysteria2"
h1: "科学上网网络协议知识"
description: "网络协议知识页：介绍科学上网常见的 Shadowsocks、VMess、VLESS、Trojan、Hysteria2 等代理协议的设计思路与传输方式，说明协议与速度的关系，并统计 34 家品牌资料中载明的协议分布。"
lead: "代理协议规定了客户端与节点之间怎样建立连接、怎样加密、怎样验证身份。读者不需要掌握协议细节，但了解它们的大致差别，有助于看懂客户端设置与品牌资料。"
navLabel: "网络协议知识"
section: knowledge
published: 2026-12-11
updated: 2026-12-11
module: "protocols"
disclosure: true
articleCategories: ["clients-tech"]
sources:
  - name: "Shadowsocks 项目网站"
    url: "https://shadowsocks.org/"
  - name: "Xray-core 项目主页"
    url: "https://github.com/XTLS/Xray-core"
  - name: "Trojan 协议说明"
    url: "https://trojan-gfw.github.io/trojan/"
  - name: "Hysteria 2 官方网站"
    url: "https://v2.hysteria.network/"
  - name: "RFC 9000：QUIC"
    url: "https://www.rfc-editor.org/rfc/rfc9000"
related: ["/wiki/", "/tools/mihomo/", "/tools/sing-box/", "/clients/", "/security/"]
---

## 协议在链路里的位置

打开代理后，你的请求会被客户端按某种协议封装并加密，发往节点；节点按同一种协议解开，再去访问目标网站。协议只管“客户端到节点”这一段。节点到目标网站之间，走的是普通的互联网连接。

因此，协议影响的是连接如何建立与保护，而线路决定数据走哪条路、有多拥堵。两者常被混为一谈。

## 常见协议一览

| 协议 | 设计思路 | 传输层 |
| --- | --- | --- |
| Shadowsocks | 轻量的加密代理，结构简单、开销小 | TCP / UDP |
| VMess | 自带加密与身份验证，依赖时间同步 | 以 TCP 为主 |
| VLESS | 精简的协议头，安全性交给外层传输 | 以 TCP 为主，常配合 TLS 或 REALITY |
| Trojan | 把代理流量放进标准 TLS 连接 | TCP + TLS |
| Hysteria2 | 基于 QUIC，针对丢包环境优化拥塞控制 | UDP（QUIC） |

各协议的具体特性会随版本演进，以各项目的官方文档为准。

## 协议与速度的关系

同一条线路上，不同协议的速度差别通常不大。体感差别更多来自线路质量、节点负载与带宽。基于 QUIC 的协议在丢包较多的网络上可能有优势，但部分网络环境对 UDP 流量有限速，效果因环境而异。

所以挑选机场时，没有必要把“支持某个协议”当作首要条件；更实际的问题是你的客户端是否支持品牌使用的协议。

## 客户端对协议的支持

协议由内核实现。mihomo、Xray、sing-box 支持的协议范围各不相同，同一内核的不同版本也有差别。品牌使用较新的协议时，旧版本客户端可能无法连接。使用官方客户端的读者不需要关心这一点；使用第三方客户端时，保持客户端为较新的稳定版本即可。

## 限制与注意事项

下方的统计只反映品牌资料里“协议”一栏写了什么。资料库中有十余家品牌没有这一字段，不代表它们不使用这些协议。本站没有对任何品牌的协议实现做技术验证，也不评价哪种协议更不容易被识别。
