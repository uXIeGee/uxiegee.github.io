---
title: "浏览器与电脑操作手册：让 Claude Code 每次都选对工具"
date: "2026-12-10"
category: "工具技巧"
tags: ["Claude Code", "agent-browser", "AppleScript", "效率工具"]
heat: 0
comments: 0
summary: "一张表分清 agent-browser、AppleScript、obu、Computer Use 各管什么，附可直接复制的指令、安全习惯，以及让开局上下文变轻的精简配置"
cover: "https://imgapi.xl0408.top/index.php?postid=45&type=url&itype=image"
---

> 在 Claude Code 里用一句话交代，指令由 Claude 执行。**句子里点名工具**，它就不会选错。

## 先看这张表

| 我要做什么 | 点名这个 | 会用到我的登录状态吗 |
|---|---|---|
| 打开网页、截图、抓数据、测网站 | `agent-browser` | 不会 |
| 操作我正在用的 **Safari** 标签页 | `AppleScript` | 会 |
| 操作我正在用的 **Chrome** 标签页 | `obu` | 会 |
| 操作 Mac 上的 App | `AppleScript` 或快捷指令 | 视 App 而定 |
| 只能看画面、用鼠标点的 App | `Computer Use` | 视 App 而定 |

> **💡 一条原则**
> 不需要登录的事，一律用 `agent-browser`。它开的是独立浏览器，碰不到你的账号，最安全。

## 1. 一般网页：agent-browser

它另开一个浏览器，不会动到你正在看的窗口。默认在后台运行；想看着它操作，加上 `--headed`。

```text
用 agent-browser 打开 https://example.com，整理这页的重点
```

```text
用 agent-browser 测 http://localhost:3000 的登录流程，每一步截图，有错误就列出来
```

### 用久了才知道的三件事

- **模拟手机**：`agent-browser set device "iPhone 12"` 把视口切到 390px，检查手机版有没有横向溢出很方便。
- **隔离会话**：加 `--session 名称`。默认会话是共用的，两个任务同时跑会互相抢页面。
- **本机开着代理时**：代理软件可能拦截发往 localhost 的请求，用 `curl` 测本机网站要加 `--noproxy '*'`，地址写 `127.0.0.1`。

## 2. 正在用的浏览器标签页

### Safari：AppleScript

`obu` 只支持 Chrome，**不能控制 Safari**。Safari 用 macOS 自带的 AppleScript。先把要处理的标签页切到最前面，再说：

```text
用 AppleScript 读我 Safari 当前的标签页，整理重点
```

```text
用 AppleScript 列出我 Safari 所有标签页的标题和网址，找出重复的，先不要关
```

```text
用 AppleScript 在我 Safari 当前的标签页填好这张表单，填完停下，不要提交
```

> **⚠️ 做不到或不稳定的事**
> - 上传文件
> - 操作嵌在页面里的外部框架，例如付款栏
> - 有些网站会忽略程序触发的点击，这时自己点那一下
>
> 出现「不允许 JavaScript」的报错：Safari → 设置 → 开发者 → 勾选「允许来自 Apple 事件的 JavaScript」。

### Chrome：obu

第一次使用前，在 Claude Code 输入下面这行，再到弹出的商店页面安装扩展：

```text
! obu setup
```

之后这样说：

```text
用 obu 接管我 Chrome 里开着的 GitHub 标签页，整理未读通知
```

## 3. 操作 Mac 上的 App

### 优先：AppleScript 或快捷指令

不用看画面，又快又准。适合访达、备忘录、日历、提醒事项、邮件、音乐。

```text
用 AppleScript 在备忘录新建一条，标题「今日待办」，内容是下面这些
```

```text
把桌面的图片按月份分到文件夹，先列出移动清单给我确认
```

```text
列出我的快捷指令，运行「快捷指令名称」
```

第一次控制某个 App 时，macOS 会弹窗询问，点「允许」。不小心拒绝了，到「系统设置 → 隐私与安全性 → 自动化」里打开。

Xcode 的编译和测试也不需要操作画面：

```text
用 xcodebuild 编译这个项目，并在模拟器上运行测试
```

### 不得已：Computer Use

只有非看画面、非用鼠标点不可的 App 才用它。它比较慢，也更耗 token。每个 App 第一次使用都要先授权，默认在后台操作指定的 App，不会抢走你的屏幕。

| App 类型 | Computer Use 能做什么 |
|---|---|
| 浏览器（Safari、Chrome 等） | 只能看画面，不能点击和输入 |
| 终端、IDE（iTerm、VS Code 等） | 能看、能点，不能输入 |
| 其他 App | 完全控制 |

平时把它放在 `permissions.deny` 里停用，需要时再打开：

```text
从 ~/.claude/settings.json 的 permissions.deny 移除 mcp__computer-use，其他设置不要动
```

输入 `/mcp` 确认 `computer-use` 已启用，没看到就开一个新会话，然后说：

```text
用 Computer Use 打开 App 名称，帮我完成这件事：……
```

用完关掉：

```text
把 mcp__computer-use 加回 ~/.claude/settings.json 的 permissions.deny
```

> **⚠️ Code Mode 会话里用不了**
> 官方文档写明 Code Mode 不支持 computer use。需要时开一个关掉 Code Mode 的会话：`CLAUDE_CODE_EXPERIMENTAL_CODE_MODE=0 claude`。

## 4. 这套环境为什么这么精简

这份手册刻意写得短，是因为本机的 Claude Code 做过「瘦身」：关掉用不到的内置功能，让每个新会话开局占的上下文更少，再用更轻的工具补位。

> **📌 参考数字**
> 原分享者实测：零配置开一个新会话就占掉 31.2k tokens，按下面设置后降到 20.3k，约省 35%。本机没有复测，仅供参考。

`~/.claude/settings.json` 里的相关设置：

```json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_CODE_MODE": "1"
  },
  "disableArtifact": true,
  "disableClaudeAiConnectors": true,
  "disableWorkflows": true,
  "disableRemoteControl": true,
  "disableBundledSkills": true
}
```

| 设置 | 关掉什么 | 我的替代 |
|---|---|---|
| `disableArtifact` | 内置的 Artifact 工具 | Artideck 插件：页面、白板写成本地文件，在浏览器里直接对元素留言，Agent 只改被点名的那个文件 |
| `disableBundledSkills` | Claude Code 自带的技能与 workflow；插件和 `~/.claude/skills/` 里的不受影响 | 浏览器换成 `agent-browser` 和 `obu` |
| `disableClaudeAiConnectors` | 从 claude.ai 同步过来的 Gmail、Slack、Drive 等 connector | 直接调用本地 CLI（如 `gh`），或按项目单独开需要的 MCP |
| `disableWorkflows` | 动态 workflow 与内置的 workflow 命令 | subagent 加自己写的 skills |
| `disableRemoteControl` | 手机远程接管会话 | 不需要 |

> **ℹ️ 对照官方文档的两处补充**
> - `disableArtifact` 已标为弃用，新写法是 `"enableArtifact": false`；旧写法目前仍然有效。
> - 内置的浏览器、computer-use、docx/pdf/xlsx 等技能，本机另外用 `skillOverrides` 逐个关掉。

### Code Mode：省完开局，再省过程

`CLAUDE_CODE_EXPERIMENTAL_CODE_MODE=1` 打开后，模型不再一轮一轮地串行调用 Read、Grep、Bash，而是写一段 JavaScript 一次并发跑完，先过滤结果再交回上下文。多文件检索和批量修改能省掉大量来回。

> **⚠️ 开之前先知道这些限制**
> - 实验功能，默认关闭，随时可能改动或移除；需要 Claude Code v2.1.323 以上
> - 会话不能移到 Desktop App，也不能转成后台会话
> - `--resume` / `--continue` 恢复 Code Mode 会话时，这个变量必须还开着，否则会拒绝恢复
> - 会话里用不了 computer use、Remote Control 和 Claude in Chrome
> - 单段代码运行超过 10 分钟会被中止，除非放到后台跑

依据：[Claude Code 设置](https://code.claude.com/docs/en/settings)、[Code Mode](https://code.claude.com/docs/en/code-mode)。

## 安全习惯

用到你的登录状态时，网站会把 Claude 的操作当成你本人。

- 句尾加上：**「提交、付款、删除、发帖前先问我」**
- 网银、付款、密码管理器的标签页，先关掉再交给 Claude
- 密码和验证码自己输入，不要贴进对话
- 整理或删除文件前，先要求列清单

> **✅ 本机还加了一道硬性护栏**
> `permissions.deny` 挡掉了 `rm -rf` 和 `git push --force` 两类命令：Claude 删文件只能移到废纸篓，强制推送必须自己动手。

## 卡住时

| 状况 | 这样做 |
|---|---|
| `agent-browser` 打不开网页 | 输入 `! agent-browser doctor` |
| `obu` 连不上 | 确认 Chrome 开着、扩展已启用，再输入 `! obu info` |
| Safari 动到错误的标签页 | 把目标标签页切到最前面，或直接给网址 |
| Computer Use 没反应 | 确认不在 Code Mode 会话里，且没被 `permissions.deny` 挡住 |
| Claude 选错工具 | 说「停，改用 ○○」 |

---

*2026-12-10 建立，2026-12-18 更新。已实测：agent-browser 开页、点击与手机模拟；AppleScript 控制 Safari。*
