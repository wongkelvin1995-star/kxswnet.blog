---
path: "windows"
title: "Windows 科学上网专题：客户端选择、代理模式与注意事项"
h1: "Windows 科学上网专题"
description: "Windows 科学上网专题：介绍 Windows 上常见的科学上网客户端与适用场景，说明系统代理与 TUN 模式的区别、安装与权限方面的注意事项，并列出官方客户端支持 Windows 的机场品牌。"
lead: "Windows 是可用客户端最多的桌面系统，选择反而成了难题。本页说明在 Windows 上有哪几类客户端、两种代理方式各自适合什么情况，以及安装时容易踩到的坑。"
navLabel: "Windows 专题"
section: tools
published: 2026-12-11
updated: 2026-12-11
module: "system:Windows"
disclosure: true
sources:
  - name: "Clash Verge Rev 项目主页"
    url: "https://github.com/clash-verge-rev/clash-verge-rev"
  - name: "v2rayN 项目主页"
    url: "https://github.com/2dust/v2rayN"
related: ["/clients/", "/tools/", "/macos/", "/android/", "/ios/", "/security/"]
---

## Windows 上的三类客户端

第一类是机场的**官方客户端**，登录账号即可使用，适合不想接触配置的读者。第二类是 **Clash 系图形客户端**，以 [Clash Verge Rev](/tools/clash-verge-rev/) 为代表，读取 Clash 格式的订阅，规则与策略组可以自己调整。第三类是 **V2Ray / Xray 系客户端**，以 [v2rayN](/tools/v2rayn/) 为代表，围绕节点分享链接工作。

选哪一类，取决于机场给你的是什么：账号密码、Clash 订阅，还是节点链接。

## 系统代理与 TUN 模式

Windows 的“系统代理”是一项系统设置，浏览器和大多数桌面软件会遵守它，把请求交给客户端。它不需要管理员权限，是日常浏览的默认选择。

有些程序不读取系统代理设置，例如部分命令行工具与游戏。这时需要 TUN 模式：客户端创建一块虚拟网卡，在网络层接管所有流量。TUN 模式需要管理员权限或安装系统服务，开启后影响范围是整台电脑，用完建议关闭。

## 安装与权限方面的注意事项

- 安装包只从官方项目发布页或品牌官网下载。搜索引擎结果里的“下载站”经常提供被重新打包的版本。
- Windows 安全中心与浏览器可能对新发布的安装包给出提示，这不代表文件一定有问题，也不代表一定没问题；确认来源比忽略提示更重要。
- 同时运行两款代理客户端容易造成端口冲突与系统代理设置互相覆盖，只保留一款。
- 卸载客户端前先关闭系统代理，否则可能出现“代理服务器没有响应”导致无法上网的情况，此时到 Windows 的代理设置里关掉手动代理即可。

## 限制与注意事项

本页是概念性介绍，没有分步截图；各客户端的界面随版本变化，以官方文档为准。下方的品牌列表依据品牌资料，本站没有逐一安装验证。
