---
title: "用 Docker 跑微信：WeChat Selkies 原理与定时群提醒"
date: "2026-12-19"
category: "工具技巧"
tags: ["Docker", "微信", "Hermes", "xdotool", "自动化"]
heat: 0
comments: 0
summary: "拆解 wechat-selkies 如何把官方 Linux 版微信装进容器、用浏览器操作，再用 xdotool 脚本加 Hermes cron 定时发提醒到群，附 Mac 部署步骤、排错与封号风险"
cover: "https://imgapi.xl0408.top/index.php?postid=45&type=url&itype=image"
---

> X 上有人发帖：「Docker 跑微信，浏览器直接打开，Hermes 就可以无缝操作了。」本文拆解背后的开源项目 [nickrunning/wechat-selkies](https://github.com/nickrunning/wechat-selkies)，并在 Mac 上搭一套**定时发提醒到微信群**的流程。

## 一句话看懂

- 把**官方 Linux 版微信**装进一个 **Docker 容器 (Container)**，也就是一个隔离的小 Linux 环境。
- 容器里用**虚拟屏幕**把微信画出来，再用 **WebRTC**（浏览器内置的实时音视频传输技术）把画面送到浏览器。
- 人用浏览器操作微信；程序则直接对虚拟屏幕「按键、粘贴」，这就是帖子说的「Hermes 无缝操作」。

> **ℹ️ 本文的版本基准**
> 项目 commit `f3eeb94`（2026-11-20），镜像 `ghcr.io/nickrunning/wechat-selkies:0.0.17`，内含微信 Linux 版 4.1.13.29。原理部分读源码整理；部署步骤与发送脚本**还没在真实微信上跑过**，标了「待实测」的地方以实际运行为准。

## 评论区的常见疑问

| 疑问 | 实际情况 |
|---|---|
| 会封号吗？ | 有风险，但**比网页版协议低**。跑的是官方客户端，不改程序、不注入；但用程序代替人操作，仍属于微信协议禁止的自动化。见文末「风险与安全」 |
| 网页版的很容易封 | 正确。itchat、Wechaty 网页版走的是**网页版协议**；本项目不走网页版协议，跑的是完整 Linux 客户端 |
| 虚拟机是不是更好？ | 两者跑的是同一个 Linux 版微信。**虚拟机 (VM)** 隔离更强但更吃资源；Docker 更轻，一个配置文件就能重建。哪种对风控更友好，没有确切信息 |
| 为什么这么流畅？ | 靠 Selkies 的 WebRTC 串流。Linux 主机可以挂 `/dev/dri` 用 GPU 加速，**Mac 上的 Docker 不行**，只能用 CPU 编码 |
| 能多开吗？ | 技术上可以：每个账号一个容器，各用不同文件夹和端口。但「多开」本身就在腾讯的外挂清单上，风险会叠加 |
| 刷脸登录比验证码简单多了 | **不正确**。登录要用手机扫二维码；项目的「自动登录」只是重启后自动点「进入微信」，见下方流程图 |
| 直接用 IM 机器人吧 | 群能换成**企业微信群**的话，官方「群机器人 Webhook」最稳。普通微信群没有官方机器人 |

## 技术原理

### 整体架构

![整体架构：微信跑在容器里，画面用 WebRTC 送到浏览器](/assets/images/posts/wechat-selkies-hermes/whiteboard-architecture.png)

| 组件 | 作用 |
|---|---|
| 基础镜像 `linuxserver/baseimage-selkies:ubuntunoble` | Ubuntu 24.04，内置 Xvfb、Openbox、Selkies、xdotool、xclip、xsel |
| **Xvfb**（虚拟帧缓冲） | 没有实体屏幕也能跑图形程序的虚拟屏幕，编号 `DISPLAY=:1` |
| Xvfb 的 `-ac` 参数 | 关闭 X 的访问控制，容器内任何程序都能直接连上虚拟屏幕。这是 xdotool 不用授权就能用的原因 |
| **Openbox** | 轻量窗口管理器，负责窗口边框和菜单 |
| **Selkies** | 抓取虚拟屏幕画面，编码后用 WebRTC 送给浏览器，并把你的键盘鼠标传回来 |
| 微信 Linux 版 | 从 `dldir1v6.qq.com` 下载官方 `.deb`，**校验 SHA256 后**才安装 |
| `/config` | 容器内的家目录，对应 Mac 上的 `./config`，登录状态和聊天记录都存在这里 |

### 开机与自动登录

![容器开机后发生什么，以及自动登录的判断逻辑](/assets/images/posts/wechat-selkies-hermes/whiteboard-startup-login.png)

`wechat-auto-login.py` 的实际逻辑：

1. 用 `xdotool search` 找大于 300×300 的窗口，最多等 15 秒。
2. 窗口标题是 `Weixin` → 已经登录，结束。
3. 否则等 `AUTO_LOGIN_DELAY` 秒，截整个屏幕，统计满足「R<50、150≤G≤240、60≤B≤140」的绿色像素。
4. 超过 1200 个 → 判定画面上有绿色的「进入微信」按钮 → 按 Enter，再点窗口宽 50%、高 70% 的位置。
5. 没超过 → 判定画面是二维码 → 打印提示，等人用手机扫。

> **⚠️ 「自动登录」不是免扫码**
> 只在手机已确认过这台设备、微信显示「进入微信」按钮时才有效。它不是刷脸，也不能取代扫码；判断靠颜色，微信改版就可能失效。

### 发提醒的数据流

![机器人发提醒到群的实际数据流](/assets/images/posts/wechat-selkies-hermes/whiteboard-send-flow.png)

帖子截图里有一句「Hermes 通过 xd…」（被截断），从画面推断是 **xdotool**（Linux 上模拟键盘鼠标的工具）。关键在 **`docker exec`**：在运行中的容器里执行一条命令。Mac 上的脚本不用碰浏览器，直接在容器内调用：

- `xclip -selection clipboard`：把文字放进容器的剪贴板。
- `xdotool key ctrl+f / ctrl+v / Return`：对微信窗口发送按键。

**为什么先放剪贴板再 Ctrl+V，不用 `xdotool type`？** `xdotool type` 输入中文时要临时改键盘映射表，对 Qt 这类程序常常漏字；粘贴剪贴板对中文、emoji、多行文字都稳定。这是常见做法，在这个镜像里是否完全成立待实测。

### 想在群里发消息的四条路线

![让机器人在微信群发消息的四条路线](/assets/images/posts/wechat-selkies-hermes/whiteboard-routes.png)

| 路线 | 做法 | 能发普通微信群 | 风险 | 适合 |
|---|---|---|---|---|
| 网页版协议 | itchat、Wechaty puppet-web | 多数账号已不能登网页版 | 高 | 不建议 |
| Hook／注入 PC 版 | 读写客户端内存 | 可以 | 高，协议明文禁止 | 不建议 |
| **官方 Linux 客户端＋UI 模拟（本文）** | 容器＋xdotool | 可以 | 中，取决于频率与行为 | 必须是普通微信群、频率低 |
| 企业微信群机器人 | Webhook，一行 `curl` | **不行**，只限企业微信群 | 低，官方功能 | 群能改成企业微信群 |

## 在 Mac 上跑起来

### 开始前先确认

| 检查 | 命令 | 说明 |
|---|---|---|
| 芯片 | `uname -m` | Apple Silicon 显示 `arm64`，镜像有 arm64 版，不需要模拟 |
| Docker | `docker version` | 没装就先做下一步 |
| 硬盘空间 | `df -h ~` | 镜像压缩后 1.75 GB，解压后更大，建议预留 6 GB 以上（估计值） |
| 微信账号 | — | **建议先用小号测试** |

> **⚠️ 登录冲突（待实测）**
> 一个微信账号通常只能有一台电脑在线，新登录的会把旧的挤下线。容器里的 Linux 版登录后，Mac 上的微信可能会被登出。正式使用前先用小号试一次。

### 1. 安装 Docker 运行环境（二选一）

Mac 不能直接跑 Linux 容器，需要一个帮你管理小型 Linux 虚拟机的程序。

| 选项 | 安装 | 说明 |
|---|---|---|
| **OrbStack**（推荐） | `brew install --cask orbstack`，再打开一次 OrbStack App | 轻、启动快，个人非商业使用免费，会自动把 `docker` 放进 PATH |
| Colima | `brew install colima docker docker-compose`，再 `colima start --cpu 2 --memory 4` | 完全开源、纯命令行。`docker compose` 插件需要额外配置路径，见 Colima 文档 |

装好后确认：

```zsh
docker version          # Client 和 Server 都要有版本号
docker compose version  # 要看到 v2.x
```

> **💡 开着代理软件时**
> 镜像从 `ghcr.io` 和 `pkg-containers.githubusercontent.com` 下载，分流规则通常会让它们走代理。1.75 GB 走按流量计费的节点费用不小，下载前可以临时切到便宜的下载节点，下完再切回来。微信本身的连接（`*.qq.com`）建议保持直连，登录 IP 和手机在同一网络，对风控较友好（推测）。

### 2. 建立项目文件夹

```zsh
mkdir -p ~/project/wechat-selkies && cd ~/project/wechat-selkies
```

**`docker-compose.yml`**（针对 Mac 调整过，不需要 clone 原项目）：

```yaml
services:
  wechat-selkies:
    image: ghcr.io/nickrunning/wechat-selkies:0.0.17   # 固定版本，升级时手动改
    container_name: wechat-selkies
    volumes:
      - ./config:/config                 # 登录状态、聊天记录
    ports:
      - "127.0.0.1:3001:3001"            # 只给本机连；原项目是 0.0.0.0，整个 Wi-Fi 都连得到
    restart: unless-stopped
    shm_size: "1gb"                      # 共享内存，太小时浏览器画面会卡
    environment:
      - PUID=1000
      - PGID=100
      - TZ=Asia/Shanghai
      - CUSTOM_USER=${CUSTOM_USER:?请在 .env 设置 CUSTOM_USER}
      - PASSWORD=${PASSWORD:?请在 .env 设置 PASSWORD}
      - AUTO_START_WECHAT=true
      - ENABLE_WECHAT_AUTO_LOGIN=true
      - AUTO_LOGIN_DELAY=3
```

和原项目的差异：

| 原项目 | 这份 | 原因 |
|---|---|---|
| `devices: - /dev/dri:/dev/dri` | **删掉** | Mac 的 Docker 虚拟机没有 `/dev/dri`，留着可能导致容器启动失败（待实测），Mac 也不支持 GPU 直通 |
| `3000:3000`（HTTP） | **删掉** | 只用 HTTPS 的 3001，HTTP 会明文传密码 |
| `"3001:3001"` | `"127.0.0.1:3001:3001"` | 只绑定本机，咖啡馆同一个 Wi-Fi 的人连不到 |
| `PASSWORD` 可以留空 | 没设就**拒绝启动** | `:?` 语法：变量未设置时 compose 直接报错 |

**`.env`**（密码放这里，不要写进 yml）：

```zsh
cat > .env <<'EOF'
CUSTOM_USER=admin
PASSWORD=换成一组长密码
EOF
chmod 600 .env
```

### 3. 启动

```zsh
cd ~/project/wechat-selkies
docker compose pull          # 下载镜像（约 1.75 GB）
docker compose up -d         # 后台启动
docker compose ps            # STATUS 要是 Up
docker compose logs -f       # 看启动日志，Ctrl+C 退出（不会停掉容器）
```

### 4. 第一次登录

1. 用浏览器打开 `https://localhost:3001`。
2. 出现证书警告：这是容器自己签的**自签名证书 (Self-signed Certificate)**，仍然加密。Safari 点「显示详细信息」→「访问此网站」。
3. 输入 `.env` 里的 `CUSTOM_USER` 和 `PASSWORD`。
4. 画面出现微信二维码，用**手机微信**扫码并在手机上确认。
5. 先在「文件传输助手」手动发一条消息，确认收发正常。

### 5. 确认容器里的工具可用

```zsh
docker exec -u abc -e DISPLAY=:1 wechat-selkies xdotool search --name '^Weixin$'
```

- **输出一串数字**（窗口 ID）→ 已登录，xdotool 可以控制。
- **没有输出** → 还没登录，或窗口标题不是 `Weixin`。用下面这行列出所有窗口标题对照：

```zsh
docker exec -u abc -e DISPLAY=:1 wechat-selkies bash -c 'for w in $(xdotool search --onlyvisible --name .); do echo "$w $(xdotool getwindowname $w)"; done'
```

截一张容器屏幕的图，存到 Mac 上的 `./config/shot.png` 查看：

```zsh
docker exec -u abc -e DISPLAY=:1 wechat-selkies /lsiopy/bin/python3 -c \
  "from PIL import ImageGrab; ImageGrab.grab().save('/config/shot.png')"
open ~/project/wechat-selkies/config/shot.png
```

## 定时发提醒到群

### 发送脚本 wx-send.sh

存成 `~/project/wechat-selkies/wx-send.sh`：

```bash
#!/bin/bash
# 用法：wx-send.sh "群名或联系人" "消息内容"
# 做法：在容器的虚拟屏幕上模拟「Ctrl+F 搜索 → Enter 进入聊天 → 粘贴 → Enter 发送」
# 成功时不输出任何东西；失败时打印原因（给 Hermes cron --no-agent 当通知用）
set -euo pipefail
exec 2>&1                                   # 错误信息也走 stdout，Hermes 才收得到

TARGET="${1:?缺少第 1 个参数：群名}"
MSG="${2:?缺少第 2 个参数：消息}"
CONTAINER="${WX_CONTAINER:-wechat-selkies}"
DOCKER="$(command -v docker || echo /usr/local/bin/docker)"   # cron 环境的 PATH 可能很短

# 在容器内以 abc 用户、对虚拟屏幕 :1 执行命令
X()    { "$DOCKER" exec -u abc -e DISPLAY=:1 "$CONTAINER" "$@"; }
# 把文字放进容器的剪贴板（中文、emoji 都不会丢字）
clip() { printf '%s' "$1" | "$DOCKER" exec -i -u abc -e DISPLAY=:1 "$CONTAINER" xclip -selection clipboard; }

# 1) 找已登录的微信主窗口；标题是 Weixin 才代表已登录（同 wechat-auto-login.py 的判断）
WID="$(X xdotool search --name '^Weixin$' 2>/dev/null | head -1 || true)"
if [ -z "$WID" ]; then
  echo "❌ 找不到已登录的微信主窗口：请打开 https://localhost:3001 确认是否需要扫码"
  exit 1
fi
X xdotool windowactivate --sync "$WID"
sleep 0.5

# 2) 搜索并进入聊天
clip "$TARGET"
X xdotool key --clearmodifiers ctrl+f
sleep 0.6
X xdotool key --clearmodifiers ctrl+a ctrl+v
sleep 1.5                                   # 等搜索结果出来
X xdotool key Return
sleep 1.0

# 3) 粘贴消息并发送
clip "$MSG"
X xdotool key --clearmodifiers ctrl+v
sleep 0.5
X xdotool key Return
```

```zsh
chmod +x ~/project/wechat-selkies/wx-send.sh
```

> **📝 验证到哪一步**
> 语法已用 `bash -n` 检查；用假的 `docker` 命令跑过完整流程，参数、中文、emoji、多行消息经 stdin 传递都正确，找不到窗口时打印错误并以 exit code 1 结束。**还没在真实微信上跑过。**

第一次实测按这个顺序：

1. 先发给自己的「文件传输助手」，同时开着 `https://localhost:3001` 看每一步的反应：
   ```zsh
   ~/project/wechat-selkies/wx-send.sh "文件传输助手" "测试 $(date +%H:%M)"
   ```
2. **Ctrl+F 没跳到搜索框**：Linux 版微信的搜索快捷键可能不同（待实测）。改用鼠标点搜索框：先用上面的截图量出搜索框坐标，把 `ctrl+f` 那行换成 `X xdotool mousemove --window "$WID" 120 40 click 1`（120、40 换成你量到的坐标）。
3. **粘贴出旧内容或空白**：xclip 写入的剪贴板内容可能没保留住（待实测）。把 `xclip -selection clipboard` 换成 `xsel --clipboard --input`，基础镜像两个都有。
4. 再建一个只有你和小号的测试群，没问题后才用在正式群。

### Hermes 接法 A：固定消息，不经过 LLM（推荐）

[Hermes Agent](https://github.com/NousResearch/hermes-agent) 的 `cron create --no-agent --script` 会直接执行脚本，不调用模型、不花 token：

- 脚本**没有输出** → 不通知。
- **有输出** → 把输出原样送到 `--deliver` 指定的地方。

脚本必须放在 `~/.hermes/scripts/` 下：

```zsh
cat > ~/.hermes/scripts/wx-remind-morning.sh <<'EOF'
#!/bin/bash
# 工作日早上的群提醒：成功时安静，失败时输出错误让 Hermes 通知
exec "$HOME/project/wechat-selkies/wx-send.sh" "测试" "早安，今天的待办记得更新 📋"
EOF
chmod +x ~/.hermes/scripts/wx-remind-morning.sh
```

建立定时任务，工作日 09:00 执行：

```zsh
hermes cron create "0 9 * * 1-5" \
  --name wx-remind-morning \
  --no-agent \
  --script wx-remind-morning.sh \
  --deliver local
```

`--deliver` 决定脚本输出（这里就是失败信息）送去哪里，可选 `origin`、`local`、`telegram`、`discord`、`signal`、`platform:chat_id`：

- `local`：不推送，只能在 `hermes cron list` 看到运行状态。
- 想在手机收到失败通知：改成 gateway 已配置的平台，例如 `--deliver telegram`；已启用哪些平台看 `~/.hermes/config.yaml` 的 `platforms`。

```zsh
hermes cron list          # 查看定时任务
hermes cron run <job_id>  # 下一个 tick 立刻跑一次；job_id 从 list 取得
hermes cron runs          # 查看运行记录
hermes cron status        # 确认调度器在运行
```

以上参数出自 `hermes cron create --help`（Hermes 2026.9.24）。

### Hermes 接法 B：让 Agent 决定内容

消息需要每次重新生成时用这种，例如「整理今天的日程后发到群」。Hermes 的 terminal 工具（backend 为 `local` 时）可以直接执行 `wx-send.sh`：

```zsh
hermes cron create "0 9 * * 1-5" \
  "读取今天的日程，整理成 3 行以内的提醒，然后执行 ~/project/wechat-selkies/wx-send.sh \"测试\" \"<提醒内容>\" 发到群。不要发到其他群。" \
  --name wx-daily-brief
```

- 每次都花 token。
- 模型可能自行改写命令，prompt 里要写死群名，并且只允许调用 `wx-send.sh`。

### 为什么不用 Hermes 的 browser 工具

Selkies 的画面是一段**视频流**，不是网页元素。browser 工具只能「看截图 → 猜坐标 → 点击」，慢、每次结果不同，还要处理自签名证书。`docker exec` 加 xdotool 直接对虚拟屏幕下命令，快且结果固定。

### 降低风险的发送习惯

| 做法 | 原因 |
|---|---|
| 每天只发少量、固定时段的提醒 | 高频、规律的群发是风控最明显的特征（推测） |
| 一次只发一个群，不用循环轰炸多个群 | 「群控」是腾讯明列的外挂类型 |
| 不做自动加好友、自动拉人进群 | 这些都属于群控行为 |
| 先用小号、测试群 | 被限制时不影响主账号 |
| 容器流量保持直连 | 登录 IP 和手机相近，减少「异地登录」（推测） |

### 替代方案：企业微信群机器人

群可以换成企业微信群的话，官方功能，不需要容器：

```zsh
curl -s 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=你的KEY' \
  -H 'Content-Type: application/json' \
  -d '{"msgtype":"text","text":{"content":"早安提醒"}}'
```

- **KEY**：在企业微信群里「添加群机器人」后得到的 Webhook 地址参数，等同密码，不要外泄。
- **频率限制**：多份二手资料写每个机器人每分钟 20 条，以[官方文档](https://developer.work.weixin.qq.com/document/path/99110)「消息发送频率限制」一节为准。
- **限制**：只能用在企业微信群，普通微信群加不了。

## 日常维护

```zsh
cd ~/project/wechat-selkies
docker compose ps                 # 状态
docker compose logs --tail 100    # 最近的日志
docker compose restart            # 重启容器（登录状态在 ./config，通常会保留）
docker compose down               # 停止并移除容器（./config 不会删）
docker compose up -d              # 再启动

# 只重启微信、不重启容器
docker exec -u abc wechat-selkies /scripts/wechat/wechat-restart.sh
```

### 升级

微信提示版本过期时：

1. 到 [GHCR 页面](https://github.com/nickrunning/wechat-selkies/pkgs/container/wechat-selkies)看最新版本号。
2. 把 `docker-compose.yml` 的 `0.0.17` 改成新版本。
3. 执行 `docker compose pull && docker compose up -d`。

项目的 GitHub Actions 每 6 小时检查一次官方新版微信，有新版就自动重建镜像。升级后右键菜单或功能异常时，按 README 删掉 `./config/.config/openbox` 再重启。

### 夜间自动重启（可选）

长时间挂着的客户端偶尔会卡住。在 `environment` 加上下面三行，每天 23:30 关微信、01:30 再开并触发自动登录：

```yaml
      - ENABLE_WECHAT_NIGHTLY_RESTART=true
      - WECHAT_NIGHTLY_STOP_TIME=23:30
      - WECHAT_NIGHTLY_START_TIME=01:30
```

### 多开（了解即可，风险较高）

每个账号一份独立文件夹，容器名和端口都不能重复：

```zsh
cp -R ~/project/wechat-selkies ~/project/wechat-selkies-2
cd ~/project/wechat-selkies-2 && rm -rf config
sed -i '' -e 's/container_name: wechat-selkies/container_name: wechat-selkies-2/' \
          -e 's/127.0.0.1:3001:3001/127.0.0.1:3002:3001/' docker-compose.yml
docker compose up -d     # 打开 https://localhost:3002
WX_CONTAINER=wechat-selkies-2 ./wx-send.sh "测试" "来自第二个账号"
```

### 备份与彻底移除

```zsh
# 备份登录状态与聊天记录（先停容器，避免数据库写到一半）
docker compose stop && tar czf ~/wechat-selkies-config-$(date +%F).tgz config && docker compose start

# 彻底移除
docker compose down
docker image rm ghcr.io/nickrunning/wechat-selkies:0.0.17
rm -rf ~/project/wechat-selkies
```

## 卡住时

| 症状 | 检查 | 处理 |
|---|---|---|
| `docker: command not found` | `which docker` | 先装 Docker 运行环境；OrbStack 至少要打开过一次 |
| `up` 时出现 `/dev/dri` 错误 | — | 确认 yml 里已删掉 `devices` |
| 启动时提示「请在 .env 设置 PASSWORD」 | `cat .env` | 在 `.env` 补上 `CUSTOM_USER` 和 `PASSWORD` |
| `https://localhost:3001` 打不开 | `docker compose ps`；`nc -z -G 2 127.0.0.1 3001 && echo ok` | 容器没起来就看 `logs`；端口被占用就改成 `3002:3001` |
| 网页打开但一片黑 | 等 30 秒再刷新 | 看 `logs` 里微信有没有启动失败；调大 `shm_size` |
| 一直出现二维码 | — | 手机扫一次，之后重启才会出现「进入微信」，自动登录才能接手 |
| `wx-send.sh` 提示找不到主窗口 | 列出窗口标题 | 未登录就去扫码；标题不是 `Weixin` 就改脚本里的 `'^Weixin$'` |
| 消息发到错误的聊天 | 开着网页看每一步 | 把 `sleep 1.5` 调大；群名改成完全一致、不会撞名的名称 |
| 中文粘贴变成空白 | — | 改用 `xsel --clipboard --input` |
| Hermes 定时任务没发 | `hermes cron status`；`hermes cron runs` | 调度器没在跑就检查 gateway；cron 找不到 docker 时，在脚本里写死 `DOCKER=` 为 `which docker` 的结果 |
| Mac 上的微信被登出 | — | 登录冲突，决定用哪一端，或改用小号 |

## 风险与安全

### 会不会封号

- **协议**：据媒体转述《腾讯微信软件许可及服务协议》，用户不得使用任何第三方工具、脚本、机器人或其他非官方客户端操控微信账号，也不得让第三方软件控制、读取或干扰微信的组件与数据。本项目的客户端是官方的，但「脚本代替人按键」仍属于自动化。
- **处罚**：腾讯公告把群控、微信机器人、多开列为外挂类型，按违规程度分级处理：限制功能、限制登录、封停。
- **案例**：2025 年 12 月有「豆包手机」用户登录微信后被强制下线，报道分析可能是 AI 助手的自动操作触发了风控，腾讯方面否认有针对性动作。

> **⛔ 结论：无法保证不被限制**
> 低频、只发提醒、不加人不群发，风险较低，但不是零。主账号请自行评估。

### 本机安全

| 项目 | 风险 | 这份配置的处理 |
|---|---|---|
| Selkies 网页 | 拿到密码的人能完全操作你的微信 | 只绑定 `127.0.0.1`、必须设密码、只开 HTTPS。基础镜像 README 也写明内置账密只是方便使用，不能当成公网防护 |
| 对外开放 3001 | 绑定 0.0.0.0 或做端口转发，同网络的人就可能连进来 | 想从手机远程看，用 Tailscale 这类私有网络，不要直接开端口 |
| Xvfb `-ac` | 容器内任何程序都能控制画面 | 不在容器里乱装东西，就只有你的脚本会用到 |
| 容器内免密 sudo | 基础镜像默认给 `abc` 用户免密 sudo | 同上，不在容器里运行来路不明的程序 |
| `./config` | 存有登录凭证和聊天数据库 | 不要放桌面或 iCloud 同步文件夹；备份文件妥善保管 |
| 第三方镜像 | 微信登录状态交给这个镜像处理 | 已确认 Dockerfile 会校验 SHA256、微信从官方地址下载；固定版本号，不用 `latest` 自动更新 |

### 授权

`LICENSE` 文件是 **MIT**，但 Dockerfile 的 label 写 `GPL-3.0-only`，两者不一致。个人使用没有影响；要改写后再分发，先问作者。README 声明项目与腾讯无关，仅供学习与个人使用。

## 参考来源

- [nickrunning/wechat-selkies](https://github.com/nickrunning/wechat-selkies)
- [linuxserver/docker-baseimage-selkies](https://github.com/linuxserver/docker-baseimage-selkies)
- [企业微信开发者文档：消息推送（群机器人）](https://developer.work.weixin.qq.com/document/path/99110)
- [界面新闻：微信协议与第三方工具](https://www.jiemian.com/article/13714546.html)
- [安全内参：微信外挂类型公告](https://www.secrss.com/articles/11452)
- [虎嗅：豆包手机与微信风控](https://m.huxiu.com/article/4813173.html)
- [V2EX：微信 4.0 多开讨论](https://v2ex.com/t/1122454)

---

*2026-11-24 整理，2026-12-19 发布。已查证：项目源码、基础镜像内的工具、镜像版本与大小、Hermes 命令参数。未实测：容器在 Mac 上的实际启动、`wx-send.sh` 在真实微信上的发送、Linux 版与 Mac 版能否同时在线。*
