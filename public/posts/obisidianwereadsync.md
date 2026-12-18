---
title: "安卓手机抓包解决Obisidian微信读书同步失败"
date: "2025-05-01"
category: "工具技巧"
tags: ["Obsidian", "微信读书", "抓包", "Reqable", "效率工具"]
heat: 4455
comments: 0
summary: "背景2025 年 4 月微信读书更新了缓存机制，导致Obisidian 上的微信读书同步功能不可用。相关讨论，其他解决方案见 issues"
cover: "https://imgapi.xl0408.top/index.php?postid=44&type=url&itype=image"
---

# 背景

2025 年 4 月微信读书更新了登录验证与请求头缓存机制，导致 Obsidian 上的微信读书同步插件（obsidian-weread-plugin）出现同步失败报错。

本文记录通过安卓手机抓包工具 Reqable 抓取 Cookie 与 Authorization Header 填入 Obsidian 的完整解决流程。

# 核心步骤

## 1. 抓包工具准备
- 工具推荐：**Reqable**（支持 Android/iOS/Windows/macOS 无缝协同抓包）。
- 手机端配置 CA 证书并信任。

## 2. 抓取微信读书请求
打开微信读书 App，筛选目标域名：
```text
*.weread.qq.com
```

在个人主页下拉刷新，捕获如下接口请求：
```http
GET /web/book/readinfo?bookId=... HTTP/1.1
Host: i.weread.qq.com
Cookie: wr_vid=...; wr_skey=...
```

## 3. 提取 Cookie 并注入 Obsidian 插件
复制抓包获取到的关键参数：
- `wr_vid`
- `wr_skey`

打开 Obsidian 设置 -> `WeRead Plugin` -> 粘贴 Cookie，保存并点击“立即同步”。此时书籍划线与读书笔记即可恢复正常增量拉取。
