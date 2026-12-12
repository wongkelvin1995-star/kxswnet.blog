---
path: "macos"
title: "macOS 科学上网专题：Mac 客户端选择与系统权限说明"
h1: "macOS 科学上网专题"
description: "macOS 科学上网专题：介绍 Mac 上常见的科学上网客户端，说明 Intel 与 Apple Silicon 机型的安装包差别、系统扩展与网络权限提示的含义，并列出官方客户端支持 macOS 的机场品牌。"
lead: "在 Mac 上使用代理客户端，功能与 Windows 相差不大，差别主要在安装环节：芯片架构、未签名应用的打开方式，以及系统对网络扩展的权限确认。"
navLabel: "macOS 专题"
section: tools
published: 2026-12-11
updated: 2026-12-11
module: "system:macOS"
disclosure: true
sources:
  - name: "Clash Verge Rev 项目主页"
    url: "https://github.com/clash-verge-rev/clash-verge-rev"
  - name: "sing-box 官方文档"
    url: "https://sing-box.sagernet.org/"
related: ["/clients/", "/tools/", "/windows/", "/ios/", "/android/", "/security/"]
---

## Mac 上的客户端

开源的 [Clash Verge Rev](/tools/clash-verge-rev/) 与 [FlClash](/tools/flclash/) 都提供 macOS 版本，读取 Clash 格式的订阅；[sing-box](/tools/sing-box/) 与 [Hiddify](/tools/hiddify/) 属于 sing-box 体系。机场的官方客户端如果支持 macOS，登录即可使用。

Apple Silicon 的 Mac 还可以运行部分 iOS 应用，是否可用取决于开发者是否开放，具体以 App Store 页面为准。

## 芯片架构与安装包

Mac 分为 Intel 芯片与 Apple Silicon（M 系列）两种架构。开源客户端通常分别提供两种安装包，文件名里会标注 x64 与 aarch64（或 arm64）。装错架构的版本可能无法启动或运行缓慢，下载前先在“关于本机”里确认芯片类型。

## 系统权限提示

从 App Store 以外安装的应用，首次打开时系统会进行来源验证。没有经过公证的应用需要在“隐私与安全性”设置里手动允许。是否信任一个应用，应当以它的下载来源为依据：只从官方项目发布页或品牌官网获取的安装包才值得放行。

开启 TUN 模式或增强模式时，系统会要求输入管理员密码，或提示添加 VPN 配置、安装网络扩展。这是客户端接管系统流量所必需的步骤；同样，只对来源可信的客户端授予这些权限。

## 系统代理的范围

macOS 的系统代理按网络服务（Wi-Fi、以太网）分别设置，客户端一般会自动处理。终端里的命令行程序多数不读取系统代理，需要 TUN 模式或单独设置环境变量。

## 限制与注意事项

本页没有分步截图，系统设置的位置与名称随 macOS 版本变化，以苹果与各客户端的官方文档为准。下方的品牌列表依据品牌资料，本站没有逐一安装验证。
