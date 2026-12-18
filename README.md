# Sakura 1:1 复刻本地博客 (Sakura Blog Replica)

> **目标参考站点**：[https://www.zhangtianchen.com/](https://www.zhangtianchen.com/)  
> **复刻工程定位**：1:1 像素级复刻原站视觉、动效与交互体验的现代轻量级全栈本地博客系统。

---

## 一、架构选型决策与理由 (Architecture Decision & Rationale)

### 1. 目标站点逆向审计
经深度网络抓包与源码审计，目标站的核心技术栈为：
- **服务端底层**：**Halo 1.6.0**（基于 Java 11+ / Spring Boot 构建的开源博客 CMS）
- **主题层**：**LIlGG_Sakura 1.3.4**（移植自经典 WordPress Sakura 樱花主题）
- **核心交互**：Hero 屏 Glitch 故障艺术字、波浪流动动画、毛玻璃动态吸顶导航、交错瀑布流卡片、多套皮肤/夜间模式切换 (Scheme Tool)、全文即时搜索浮层、Dracula 风格 Mac 代码块与文章目录 (TOC)。

### 2. 三种架构技术路线横向评估

| 评估维度 | 方案 A：现代轻量前端引擎 (本项目采用) | 方案 B：Docker + 原生 Halo 2.x | 方案 C：Hexo 静态站点生成器 |
| :--- | :--- | :--- | :--- |
| **底层核心** | **Node.js + Vite + 原生 Vanilla CSS/ES6+** | Java / JVM + Spring Boot + H2/MySQL | Node.js + Hexo + EJS / Hexo-Sakura |
| **内存/资源占用** | **极低**（开发时 Vite 约 80MB，构建产物为纯静态） | **高**（JVM + Docker 常驻内存 > 1.2GB） | **中低**（构建进程约 200MB） |
| **冷启动与热重载** | **毫秒级**（Vite 启动 < 100ms，HMR 即时生效） | **缓慢**（JVM 容器冷启动需 20~40 秒） | **慢**（Hexo 全量扫描生成，无原生 HMR） |
| **1:1 复刻精度** | **100% 精确控制**（完全解构原站 DOM/CSS/动画） | 受限于 Halo 2.x 与 1.x 模板不兼容的改造难题 | 受限于 Hexo-Sakura 历史老旧插件依赖 |
| **维护与技术债务** | **极低**（纯标准 Web 规范，零过时框架绑定） | **高**（Halo 1.x 已废弃 EOL；Halo 2.x 插件生态频繁破坏变更） | **中**（jQuery、老旧 npm 模块兼容性问题） |
| **云端部署灵活性** | **极佳**（一键推送到 Cloudflare Pages / Vercel / GitHub Pages） | **差**（必须租用高配 VPS 运行 Docker 常驻容器） | **佳**（支持静态托管） |

### 3. 选择“现代轻量前端架构 (Vite + 原生 CSS/JS + Markdown)”的客观理由
1. **开发者画像契合**：针对具备 15 年 Web 全栈（Node.js / TS / HTML / CSS）经验的开发者，无需在本地机器强行挂载笨重的 Java/JVM 虚拟机或 Docker Daemon，避免环境污染与内存浪费。
2. **规避历史包袱与技术断层**：原站采用的 Halo 1.6.0 官方早已于 2022 年底宣布生命周期结束 (End of Life, EOL)。Halo 2.x 架构完全推倒重来，原版主题无法直接平滑迁移。采用独立纯净的前端工程架构，能以最小代价完美复刻原版 Sakura 的所有视觉精髓。
3. **内容资产持久化 (Content as Code)**：文章采用纯 Markdown (`.md`) 格式本地存放，与代码仓库同步 Git 版本控制，杜绝数据库损坏或迁移丢失风险。

---

## 二、架构优缺点客观分析 (Pros & Cons)

### 优点 (Pros)
- ✅ **极致轻量与极速响应**：基于 Vite 6 构建，本地开发即开即停，资源加载无卡顿。
- ✅ **1:1 还原 Sakura 标志性体验**：
  - **Glitch Hero 屏**：故障文字 `BLESS`、动态波浪、多壁纸轮播切换、平滑向下跳转。
  - **多主题与动态樱花**：内置 8 套皮肤，包含**樱花花瓣实时飘落 Canvas 动效**与关灯深色模式 (Dark Mode)。
  - **精美文章排版**：支持 Dracula 主题 Mac 风格代码高亮框、侧边栏自动提取目录 (TOC)。
  - **全屏搜索**：即时响应的标题与全文内容过滤。
- ✅ **现代化资产管理**：本地直接拥有所有核心样式与图片，脱离外部第三方图床挂掉的隐患。

### 缺点与妥协 (Cons)
- ⚠️ **无独立可视化后台 CMS 编辑器**：撰写文章需要直接在 `posts/` 目录下新增 `.md` 文件，并通过 `public/posts.json` 维护索引（相比 Halo 图形后台，需要开发者具备代码目录操作习惯）。
- ⚠️ **评论系统需外接第三方**：若未来需要访客在线评论，需接入 Waline、Twikoo 或 Giscus 等无服务器评论服务。

---

## 三、本地使用说明 (Getting Started)

### 1. 项目环境准备
已确认本地开发环境：
- Node.js >= 18.0 (当前系统已配置 Node v24.19.0)
- npm >= 9.0

### 2. 常用操作命令

```bash
# 1. 启动本地实时开发服务器 (支持热重载 HMR)
npm run dev

# 访问地址：http://localhost:3000
```

```bash
# 2. 构建生产环境发布产物
npm run build
# 产物输出至 dist/ 目录，可直接拖拽至任何静态服务器或托管平台

# 3. 本地预览生产构建产物
npm run preview
```

### 3. 新建与发布文章流程

1. **创建 Markdown 文档**：
   在 `posts/` 目录下新建 `.md` 文件（如 `posts/my-new-post.md`），头部填入 Frontmatter 元数据：
   ```markdown
   ---
   title: "我的新文章标题"
   date: "2026-10-06"
   category: "语言模型"
   tags: ["AI", "全栈"]
   heat: 1024
   comments: 0
   summary: "这里是文章的简短摘要，展示在首页卡片流中..."
   ---

   # 正文一级标题
   正文段落内容...
   ```

2. **同步元数据到索引库**：
   在 `public/posts.json` 中追加该文章的元数据条目：
   ```json
   {
     "id": "my-new-post",
     "title": "我的新文章标题",
     "date": "2026-10-06",
     "category": "语言模型",
     "heat": 1024,
     "comments": 0,
     "summary": "这里是文章的简短摘要...",
     "file": "/posts/my-new-post.md"
   }
   ```
   `cover` 为可选字段：首页卡片固定使用程序生成的封面（分类名＋编号），不再读取外部图床；
   若要给文章详情页指定头图，填写 `public/` 下的本地路径（如 `/assets/images/xxx.jpg`），未填写时使用 `feature-bg.jpg`。
   新增分类时，在 `src/main.js` 的 `TOPIC_KEYS` 补上分类名与配色代号。
   刷新页面即可在首页发现流、分类列表及时间线中查看到新增文章。

### 4. 站点配置与个性化

- **站点标题与头像**：在 `index.html` 中修改 `<title>`、`.site-title` 及 `/assets/images/avatar.jpg`。
- **Hero 背景图列表**：在 `src/main.js` 中的 `this.heroBgs` 数组添加或修改你喜欢的壁纸 URL。
- **更换配色主题**：点击页面左下角悬浮齿轮“切换主题 | SCHEME TOOL”，可自由切换 8 套外观。

---

## 四、工程目录结构

```text
Q_and_A/
├── index.html                   # 博客主入口 (1:1 原版 DOM 结构与组件)
├── package.json                 # 项目依赖与启动脚本 (Vite + Marked + Highlight.js)
├── vite.config.js               # Vite 构建与服务配置
├── README.md                    # 本工程使用说明与架构决策审计文档
├── posts/                       # 本地 Markdown 文章原稿库
│   ├── datawhalevibecoding01.md
│   ├── datawhalevibecoding02.md
│   ├── datawhalevibecoding03.md
│   ├── llm05.md
│   ├── obisidianwereadsync.md
│   └── obsidiandataviewjs.md
├── public/                      # 静态资源公开目录 (静态服务直出)
│   ├── posts.json               # 本地文章索引元数据库
│   ├── posts/                   # 提供给前端 fetch 访问的 markdown 目录
│   └── assets/
│       ├── css/                 # 原版 Sakura 核心样式表与 Dracula 高亮库
│       │   ├── sakura-style.css
│       │   ├── lib.css
│       │   ├── highlight-dracula.css
│       │   └── iconfont.css
│       └── images/              # 本地化图像 (波浪动效条、头像、默认背景)
└── src/
    ├── main.js                  # 核心控制器 (无刷新路由、搜索浮层、主题控制)
    ├── markdown.js              # Markdown 引擎 (解析、TOC 提取、Mac 代码高亮)
    ├── sakura-canvas.js         # 樱花花瓣实时飘落 Canvas 物理引擎
    └── blog-enhancements.css    # 现代代码块、TOC 与深色模式强化样式表
```
