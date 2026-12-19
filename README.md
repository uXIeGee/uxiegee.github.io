# sakura-blog

一个用 Vite + 原生 HTML / CSS / JavaScript 搭建的静态博客，文章以 Markdown 存放在仓库里，推送后由 GitHub Actions 构建并发布到 GitHub Pages：https://uxiegee.github.io/

没有后端、没有数据库，也不依赖前端框架。整个站点是一个单页应用 (SPA)：浏览器载入 `index.html` 后，由 `src/main.js` 读取文章索引、按网址渲染页面。

## 技术栈

| 层 | 选用 | 作用 |
|---|---|---|
| 构建 | [Vite 6](https://vitejs.dev/) | 开发服务器（热重载）与生产构建，输出纯静态文件到 `dist/` |
| Markdown 解析 | [marked 15](https://marked.js.org/) | Markdown → HTML，自定义标题与代码块的渲染器 |
| 代码高亮 | [highlight.js 11](https://highlightjs.org/) | 代码块语法高亮，配色为 Dracula |
| 页面逻辑 | 原生 ES Modules | 路由、渲染、搜索、主题、多语言，全部在 `src/` |
| 动效 | Canvas 2D、WebGL2 | 樱花飘落、着色器背景、时间线关系图 |
| 部署 | GitHub Actions + GitHub Pages | 推送 `main` 自动构建发布 |

## 目录结构

```text
.
├── index.html                 # 页面骨架：导航、搜索、主题菜单、页脚；首屏脚本先套用深色模式避免闪烁
├── vite.config.js             # 开发服务器端口 3000，public/ 原样复制到 dist/
├── posts/                     # 文章原稿（与 public/posts/ 内容相同）
├── public/                    # 构建时原样输出的静态资源
│   ├── posts.json             # 文章索引：标题、日期、分类、摘要、封面、文件路径
│   ├── posts/                 # 网站实际读取的 Markdown 文章
│   └── assets/                # 主题样式、字体图标、图片、文章配图
├── src/
│   ├── main.js                # 应用入口：路由、各页面渲染、搜索、主题与语言切换
│   ├── markdown.js            # Markdown 解析：front matter、目录 (TOC)、代码块
│   ├── blog-enhancements.css  # 自定义样式：文章排版、提示框、表格、时间线、深色模式、手机版
│   ├── sakura-canvas.js       # Canvas 樱花飘落动画
│   ├── dither-background.js   # WebGL2 着色器背景（Bayer 8×8 抖动 + FBM 噪声）
│   └── timeline-graph.js      # 时间线页的文章关系图（2D 浮动 / 3D 球面旋转）
└── .github/workflows/deploy.yml
```

## 实现要点

### 1. 数据：索引 + 按需载入
- 启动时只抓 `public/posts.json`，首页卡片、归档、分类、上下篇导航都由这份索引生成。
- 进入文章页时才 `fetch('/posts/<id>.md')`，因此新增文章不需要改任何程式码，只要放好 Markdown 并在索引里加一条。
- `posts.json` 按新到旧排列，上下篇导航直接用数组相邻位置决定。

### 2. 路由：hash 路由
静态托管没有服务端路由，所以用 `#/...` 形式的网址，监听 `hashchange` 切换页面：

| 网址 | 页面 |
|---|---|
| `#/` | 首页文章卡片流 |
| `#/archives/<id>` | 文章页 |
| `#/archives` | 时间线（含文章关系图） |
| `#/categories` | 分类 |
| `#/search/<关键字>` | 搜索结果 |
| `#/readinglist` | 阅读清单 |

### 3. Markdown 渲染（`src/markdown.js`）
- 用正则切出 front matter，正文交给 marked。
- 自定义 `heading` 渲染器：为每个标题生成 id，同时收集目录，文章页右侧目录随滚动高亮当前章节。
- 自定义 `code` 渲染器：用 highlight.js 上色，外层包一个带语言标签的窗口样式容器。

### 4. 文章排版增强（`main.js` 的 `enhanceArticle()`）
渲染后再走一遍 DOM，只加 class 和外层容器、不改文字：
- 引用块第一行是 `**⚠️ 标题**` 这类粗体 emoji 标题时，按 emoji 变成警告、提示、信息等不同颜色的提示框；第一个标题前的引用变成导言。
- 独立成段的图片包成 `<figure>`，以 alt 文字作图说，点击可放大。
- 表格外包可横向滚动的容器，手机上不会撑破版面；`<details>` 套用问答卡片样式。
- 文章顶部自动插入「上次编辑时间」与「字数 / 预计阅读时间」提示，超过一年加注可能过时。

### 5. 全文搜索（纯前端）
- 第一次搜索时并行抓取所有文章，去掉 Markdown 语法后建成纯文字索引，之后重复使用。
- 关键字以空格分隔、全部命中才算符合；标题命中的排在前面，结果附上关键字前后的摘录并以 `<mark>` 标示。
- 搜索字串来自网址，写进页面前一律跳脱，避免 XSS。

### 6. 主题与多语言
- 8 套外观（白天、樱花、网格、圆点、橙色、Pixiv、Bing 壁纸、深色），选择存在 `localStorage`；网址加 `?theme=dark` 或 `?theme=light` 可直接指定。
- `index.html` 的首屏内联脚本在页面渲染前读取设定并加上 `dark` class，避免深色模式先闪一下白底。
- 界面文字集中在 `I18N_DICT`（简体中文 / English），切换语言时重新渲染当前页面。

### 7. 图片
- 文章配图放在 `public/assets/images/posts/<id>/`，随仓库版本管理。
- 首页封面与上下篇背景使用随机图片 API，网址附加文章 id 与载入时间作为参数，让每张卡片拿到不同图片、刷新后也会更换。

## 本地开发

需要 Node.js 18 以上（部署环境为 Node 24）。

```bash
npm ci            # 按 package-lock.json 安装依赖
npm run dev       # 开发服务器 http://localhost:3000
npm run build     # 生产构建，输出到 dist/
npm run preview   # 本地预览构建结果
```

## 发布文章

1. Markdown 文章放进 `public/posts/<id>.md`，同一份复制到 `posts/<id>.md`。
2. 在 `public/posts.json` 最前面加一条索引（`id`、`title`、`date`、`category`、`summary`、`cover`、`file`）。
3. 配图放进 `public/assets/images/posts/<id>/`。
4. `npm run build` 成功后推送。

完整格式与 Obsidian 笔记的转换规则见 [AGENTS.md](AGENTS.md)。

## 部署

`.github/workflows/deploy.yml` 在推送 `main` 时执行：`npm ci` → `npm run build` → 上传 `dist/` → `actions/deploy-pages` 发布。

从零重建时：
1. 在 GitHub 建立名为 `<用户名>.github.io` 的仓库并推送本项目。
2. Settings → Pages → Source 选「GitHub Actions」。
3. 之后每次推送 `main` 自动部署，约一分钟生效。

程式码使用绝对路径（`/assets`、`/posts`），所以要部署在网域根目录（用户站点）。若要部署成 `https://<用户名>.github.io/<仓库名>/` 这类项目页面，需要在 `vite.config.js` 设定 `base` 并调整这些路径。

## 致谢与授权

- 主题基础样式（`public/assets/css/sakura-style.css`、`lib.css`、`Shizuku-style.css` 及部分图标、图片）来自 [LIlGG/halo-theme-sakura](https://github.com/LIlGG/halo-theme-sakura)（MIT License），该主题移植自 [mashirozx/Sakura](https://github.com/mashirozx/Sakura)。
- [marked](https://github.com/markedjs/marked)、[highlight.js](https://github.com/highlightjs/highlight.js)、[Vite](https://github.com/vitejs/vite)：MIT / BSD-3-Clause License。
- 图标：[Font Awesome 4.7](https://fontawesome.com/v4/)（经 cdnjs 载入）。
