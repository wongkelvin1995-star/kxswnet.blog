---
path: "clients"
title: "科学上网客户端介绍：官方客户端、第三方客户端与导入政策"
h1: "科学上网客户端介绍"
description: "科学上网客户端介绍：说明官方客户端与第三方客户端的区别，梳理 Clash 系、sing-box 系与 V2Ray 系客户端，并整理 34 家机场品牌的支持系统、Clash 导入与订阅链接获取政策。"
lead: "客户端是装在设备上、负责连接节点的软件。现在的机场大多同时面对两类用户：只想登录就用的人，和希望自己管理规则的人。前者用官方客户端，后者用第三方客户端。本页先讲两者的区别，再列出各品牌的客户端政策。"
navLabel: "客户端介绍"
section: tools
published: 2026-12-11
updated: 2026-12-11
module: "tool-cards,client-policy"
disclosure: true
articleCategories: ["clients-tech"]
sources:
  - name: "mihomo 项目主页"
    url: "https://github.com/MetaCubeX/mihomo"
  - name: "sing-box 官方文档"
    url: "https://sing-box.sagernet.org/"
  - name: "本站品牌资料库（核对日期 2026-12-09）"
related: ["/tools/", "/tools/brand-clients/", "/windows/", "/macos/", "/android/", "/ios/", "/protocols/"]
---

## 官方客户端与第三方客户端

**官方客户端**由机场品牌自己发布。注册、购买、下载、登录之后，节点与分流规则由服务端下发，不需要接触订阅链接。它的优点是省事，局限是通常不开源、可调项少，并且只能用于这一家品牌。

**第三方客户端**是独立的软件，多数开源。它们通过订阅链接读取节点，规则、策略组与 DNS 都可以自己调整，更换机场时只要换一条订阅。代价是需要理解几个概念，并且要先从机场拿到订阅链接。

两者没有高下之分，取决于你愿意在设置上花多少精力。

## 第三方客户端的三个体系

- **Clash 系**：使用 Clash 的 YAML 配置格式，底层多为 mihomo 内核。代表客户端有 [Clash Verge Rev](/tools/clash-verge-rev/) 与 [FlClash](/tools/flclash/)。
- **sing-box 系**：使用 JSON 配置，代表是 [sing-box](/tools/sing-box/) 官方客户端与 [Hiddify](/tools/hiddify/)。
- **V2Ray / Xray 系**：围绕节点分享链接，代表是 [v2rayNG](/tools/v2rayng/) 与 [v2rayN](/tools/v2rayn/)。

iOS 上的 [Shadowrocket](/tools/shadowrocket/) 自成一类，可以读取多种格式。三个体系的订阅格式互不通用，选择客户端之前，先确认机场能提供哪种格式。

## 怎样读下面的政策表

表中有三列需要特别留意。

“**可导入 Clash**”说明品牌是否允许在 Clash 系客户端里使用。“**订阅链接获取方式**”决定了这件事有多方便：不少品牌写的是“联系客服获取”，意味着订阅链接不在用户中心直接显示，需要通过工单申请。“**支持系统**”一列为“资料未列”的品牌，下单前应先向客服确认。

这些政策来自品牌资料，本站没有逐一安装客户端或导入订阅进行验证。

## 限制与注意事项

客户端需要较高的系统权限，下载来源比功能更重要：官方客户端只从品牌官网获取，开源客户端只从项目发布页获取。政策会变化，表中内容以资料核对日期为准。各客户端的具体功能与界面，请以官方文档为准。
