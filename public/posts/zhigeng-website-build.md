---
title: "05网站搭建：网页怎么做出来，前端和后端怎么合作｜网络基础知识"
date: "2026-12-17"
category: "网络安全"
tags: ["知更实战训练",  "网络基础知识",  "前端",  "后端"]
heat: 0
comments: 0
summary: "4 个知识点：用 HTML、CSS、JavaScript 做出网页，看懂 React 和 Vue，并在自己电脑上跑一个登录接口"
cover: "https://imgapi.xl0408.top/index.php?postid=45&type=url&itype=image"
---

> 4 个知识点｜学完能自己做出一个网页、看懂按钮背后的代码，并在自己电脑上跑一个登录接口

## 0. 开始前，先认识 6 个词

| 词 | 白话解释 | 想成开餐厅 |
|---|---|---|
| **前端** | 你看得到、点得到的部分 | 用餐区 |
| **后端** | 在服务器上处理事情的部分 | 厨房 |
| **代码** | 写给电脑看的指令 | 食谱 |
| **标签** | 用尖括号包住的记号，例如 `<p>`，告诉浏览器“这是什么” | 菜盘上的标示牌 |
| **框架** | 别人搭好的半成品，照规矩往里面填 | 连锁店的标准厨房 |
| **渲染** | 浏览器把代码变成你看到的界面 | 照食谱把菜做出来 |

**准备一个练习文件夹**：在桌面新建文件夹，取名 `网页练习`。这一篇做的文件都放进去。

## 1. 主流开发技术（8 个任务）

### 1.1 前后端
网站开发通常分成两边：

| 哪一边 | 写什么代码 |
|---|---|
| **前端** | 负责页面呈现 |
| **后端** | 负责数据的交互和管理，以及业务流程的控制 |

**两边怎么合作，有两种做法** ➜ 以“显示最近 10 条新闻”为例

![网页的两种做法](/assets/images/posts/zhigeng-website-build/whiteboard-two-ways.png)

| 比较 | 混合模式（早期） | 前后端分离（现代） |
|---|---|---|
| 网页在哪里拼好 | 服务器 | 你的浏览器 |
| 服务器返回什么 | 已经写好新闻的整个网页 | 先给网页，再给数据 |
| 代码放在哪里 | 前后端写在一起 | 分开存放 |
| 服务器的压力 | 较大 | 较小，拼网页的工作分给了浏览器 |
| 怎么获取数据 | 随网页一起来 | 需要时通过 API 去要 |

- 用户提交数据也一样：混合模式交给后端处理后，再返回新网页；分离模式通过 API 提交，只收到结果
- **补充**：混合模式不是没人用了。两种现在都有，也有网站混着用

**补充**：前后端分离的网站，直接看网页源代码<mark>可能找不到新闻内容</mark>，因为内容是后来才通过 API 拿的。要到开发者工具的 Network 里找，做法见 [《网址》篇](#/archives/zhigeng-url)。

### 1.2 考题：数据获取
> **题目**：前后端分离时，前端页面需要数据，会怎么向后端拿？

| 选项 | 判断 | 原因 |
|---|---|---|
| A 直接从服务器获取整个网页 | ✗ | 这是混合模式 |
| <mark>B 通过 API 接口向后端获取所需的数据</mark> | ✓ | 见 1.1 |
| C 从本地文件读取数据 | ✗ | 数据在服务器，不在你的电脑里 |
| D 使用 FTP 连接获取数据 | ✗ | FTP 是传文件用的 |

### 1.3 前端开发技术
前端关注**用户界面**和**用户体验**：网站在浏览器里长什么样、怎么交互。

**三件套：做网页最基本的三种技术**

| 技术 | 负责什么 | 想成盖房子 |
|---|---|---|
| **HTML** | 网页的骨架，定义文本、链接、图片的结构 | 梁柱和隔间 |
| **CSS** | 颜色、字体、间距、大小等外观和布局 | 油漆和装修 |
| **JavaScript** | 脚本语言，负责互动：动态更新内容、控制多媒体、动画、检查表单 | 电灯开关和电梯 |

**框架和库：让大型网页更好写**

| 名称 | 来源 | 特点 |
|---|---|---|
| **React** | Facebook（现名 Meta） | 用来构建用户界面的库，强调组件化和声明式编程 |
| **Angular** | Google 支持 | 开源框架，用 HTML 的模板语言来写组件，提高开发效率 |
| **Vue.js** | 尤雨溪 | 渐进式框架，轻量、易学，也容易和别的项目整合，可做单页应用 |

- **组件化** ➜ 把网页拆成一块块积木，可以重复使用
- **声明式** ➜ 只说“要什么结果”，不用一步步说“怎么做”
- **单页应用** (SPA) ➜ 换页时不用重新加载整个网页

**开发工具**

| 工具 | 做什么 | 白话 |
|---|---|---|
| **Webpack** | 静态模块打包器，把很多代码文件合成一个或几个 | 搬家时把零散物品装箱 |
| **Babel** | JavaScript 编译器，把 ES6（JavaScript 在 2015 年的大更新）以上的新写法转成旧浏览器也能懂的写法 | 翻译 |

**响应式设计** ➜ 用 CSS 的**媒体查询** (Media Query) 判断屏幕大小，让同一个网站在电脑、平板和手机上都好看。

**和调查的关系**：网站篡改、恶意软件传播、网络钓鱼，都会用到前端知识。

### 1.4 考题：内容骨架
> **题目**：哪种技术构建网页的内容骨架，定义网页的结构？

| 选项 | 判断 | 原因 |
|---|---|---|
| <mark>A HTML</mark> | ✓ | 骨架就是 HTML |
| B CSS | ✗ | 负责外观 |
| C JavaScript | ✗ | 负责互动 |
| D React | ✗ | 是用来构建界面的库，最后还是要产生 HTML |

### 1.5 考题：框架
> **题目**：以下哪项**不是**前端框架或库？

| 选项 | 判断 | 原因 |
|---|---|---|
| A React | ✗ | 是前端库 |
| B Angular | ✗ | 是前端框架 |
| C Vue.js | ✗ | 是前端框架 |
| <mark>D MySQL</mark> | ✓ | 它是数据库，属于后端 |

题目问“不是”，先把字看清楚再选。

### 1.6 后端开发技术
后端通常运行在服务器上，用户看不到，课程称它是网站的“幕后支持者”。它处理逻辑、数据库操作、服务器配置，以及和浏览器之间的数据交互。

| 组成部分 | 做什么 | 例子 |
|---|---|---|
| **服务器端编程语言** | 处理业务逻辑和数据 | PHP、Python、Ruby、Java、.NET |
| **数据库管理** | 存储、查询、更新和管理数据 | MySQL、PostgreSQL、MongoDB、Oracle、SQL Server |
| **服务器管理** | 配置和维护服务器，影响性能和安全 | 物理服务器、云服务器 |
| **API 开发** | 创建和维护接口，让前端和后端安全地通信 | 见 3.2 |
| **中间件开发** | 连接数据库和应用程序界面的不同部分 | 安全验证、日志记录、数据处理 |

**业务逻辑** ➜ 这个网站自己的规则，例如“满 100 元免运费”“密码错 5 次就锁定”。

两个地方要更正
- **.NET 不是语言**，是微软的开发平台。在上面最常用的语言是 C#
- 课程说中间件位于“应用程序和服务器硬件之间”。更准确的说法是在<mark>操作系统和应用程序之间，或不同程序之间</mark>（[微软说明](https://azure.microsoft.com/en-in/overview/what-is-middleware/)）。在写网站时，它常指“请求进来后，先经过的检查站”，例如先确认有没有登录

**和调查的关系**：很多安全漏洞和攻击，发生在后端处理数据的过程中。

### 1.7 考题：后端编程语言
> **题目**：以下哪种**不是**常见的后端编程语言？

| 选项 | 判断 | 原因 |
|---|---|---|
| A PHP | ✗ | 常见的后端语言 |
| B Python | ✗ | 常见的后端语言 |
| C Java | ✗ | 常见的后端语言 |
| <mark>D CSS</mark> | ✓ | 它负责网页外观，属于前端 |

### 1.8 考题：API
> **题目**：后端开发中，API 的主要作用是什么？

| 选项 | 判断 | 原因 |
|---|---|---|
| A 提供图形用户界面 | ✗ | 这是前端的工作 |
| B 存储多媒体文件 | ✗ | 这是文件服务器或对象存储的工作 |
| <mark>C 允许不同的软件应用之间进行交互</mark> | ✓ | 见 1.6 |
| D 增加网站的静态内容 | ✗ | 和 API 无关 |

## 2. 前端开发技术（26 个任务）

这一节会把**同一个网页**一步步改好：先有骨架（HTML）➜ 再上色（CSS）➜ 再会动（JavaScript）➜ 最后用框架重写（React、Vue）。

### 2.1.1 HTML：定义
- **HTML** ＝ HyperText Markup Language，超文本标记语言，是做网页的基础
- 它由一系列**标签**组成，用来定义文本、图片、链接等元素怎么展现、有什么行为
- <mark>它是标记语言，不是编程语言</mark>：只描述“这是标题、这是段落”，不会计算

### 2.1.2 HTML：代码解读
这是一个完整的网页（课程的长段文字已缩短，标题和语言标记改成中文）：

```html
<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>我的第一个网页</title>
  </head>
  <body>
    <header>
      <h1>Welcome to My Website</h1>
    </header>
    <nav>
      <ul>
        <li><a href="#home">Home</a></li>
        <li><a href="#about">About</a></li>
        <li><a href="#contact">Contact</a></li>
      </ul>
    </nav>
    <main>
      <p>这是一段文字。</p>
    </main>
    <footer>
      <p>© 2024 My Website</p>
    </footer>
  </body>
</html>
```

**怎么读**
- 标签大多成对：`<p>` 是开始，`</p>` 是结束，中间放内容
- 一层包一层，浏览器会把它解析成一棵**节点树**，再一层一层画出来
- 不是每个标签都成对。例如 `<meta>` 和 `<img>` 就没有结束标签

**两个主要部分**

| 部分 | 放什么 | 看得到吗 |
|---|---|---|
| `<head>` | 网页的基本配置 | 只有 `<title>` 的文字会出现在浏览器标签页上 |
| `<body>` | 网页的主体内容 | 会显示在网页里 |

**每个标签的意思**

| 代码 | 意思 |
|---|---|
| `<!DOCTYPE html>` | 告诉浏览器：请用现代 HTML 的规则来读 |
| `<html lang="zh-CN">` | 最外层，`lang` 说明网页用什么语言 |
| `<meta charset="UTF-8">` | 文字编码，<mark>写错或漏掉可能出现乱码</mark> |
| `<meta name="viewport" …>` | 让网页在手机上按屏幕宽度显示 |
| `<header>`、`<nav>`、`<main>`、`<footer>` | 页眉、导航、主要内容、页脚 |
| `<h1>` | 最大的标题 |
| `<ul>`、`<li>` | 列表、列表里的一项 |
| `<a href="…">` | 链接，`href` 是要去的地方 |
| `<p>` | 段落 |

### 2.1.3 HTML：在自己的电脑上打开
目标：把上面的代码变成真的网页。

**Windows**
1. 打开桌面的 `网页练习` 文件夹，先在上方的“查看 ➜ 显示”勾选“文件扩展名”
2. 在空白处按右键 ➜ 新建 ➜ 文本文档，取名 `test.txt`
3. 用**记事本**打开，把 2.1.2 的代码全部粘贴进去
4. 保存，关闭记事本
5. 把文件名 `test.txt` 改成 `test.html`，询问是否更改时选“是”
6. 双击，用浏览器打开

> **⚠️ 改了名还是打不开网页？**
> Windows 默认把扩展名藏起来，跳过第 1 步的话，实际文件名会变成 `test.html.txt`。回到第 1 步勾选后，再改一次。

**Mac**
1. 打开“文本编辑”，点“新建文稿”，或按 `⌘`＋`N`
2. 菜单“格式 ➜ 制作纯文本”。<mark>少了这一步，可能存不成 `.html`，或打开后只看到代码</mark>
3. 把 2.1.2 的代码全部粘贴进去
4. 按 `⌘`＋`S`，文件名输入 `test.html`，位置选桌面的 `网页练习`
5. 如果询问扩展名，选“使用 .html”
6. 到文件夹里双击打开

**看到这样就成功了**

![只有HTML](/assets/images/posts/zhigeng-website-build/html-only.png)

① `<h1>` 的标题　② `<nav>` 里的三个链接　③ `<p>` 的段落

- `head` 里的设置不会出现在页面上，只有标题显示在浏览器标签页
- 点 Home 只会让网址后面多出 `#home`，因为 `#home` 的意思是跳到本页 `id="home"` 的位置，而这个网页里没有这个 id
- 课程的步骤把文件名写成 `text.html`，截图里是 `test.html`。用哪个都行，<mark>重点是结尾要是 `.html`</mark>

**以后要修改**：用记事本或文本编辑打开，改完保存，再到浏览器按刷新。Mac 的“文本编辑”打开 `.html` 时会直接显示成网页。先到菜单“文本编辑 ➜ 设置 ➜ 打开和保存”，勾选“将HTML文件显示为HTML代码而不显示为格式化的文本”，再重新打开文件。觉得麻烦，就改用第 4 节的 VS Code。

### 2.1.4 HTML：主要特点

| 特点 | 说明 |
|---|---|
| **结构化元素** | 不同标签代表不同内容：`<h1>` 到 `<h6>` 是标题，`<p>` 是段落，`<a>` 是链接，`<img>` 是图像 |
| **网页框架** | 提供整体结构，再嵌入 CSS 和 JavaScript，加强外观和功能 |
| **超文本能力** | 可以做超链接，从一个页面跳到另一个页面，互联网因此连成一张网 |

**补充**：链接上显示的文字，和真正要去的网址<mark>可以完全不同</mark>，这是钓鱼网页常用的手法。例如：
```html
<a href="https://example.com">https://www.bank.com</a>
```
屏幕上写的是 bank.com，点下去却到 example.com。把鼠标停在链接上，不要点，浏览器左下角通常会显示真正的网址。

### 2.1.5 考题：主要作用
> **题目**：HTML 的主要作用是什么？

| 选项 | 判断 | 原因 |
|---|---|---|
| <mark>A 创建和设计网页的结构</mark> | ✓ | 见 2.1.1 |
| B 编写服务器端逻辑 | ✗ | 这是后端语言 |
| C 管理数据库 | ✗ | 这是数据库软件和 SQL |
| D 配置网络设备 | ✗ | 和网页无关 |

### 2.1.6 考题：代码片段
> **题目**：哪一个标签内的内容会直接显示在网页中？

| 选项 | 判断 | 原因 |
|---|---|---|
| A `<head>` 部分的内容 | ✗ | 是网页的配置 |
| <mark>B `<body>` 部分的内容</mark> | ✓ | 网页主体 |
| C `<meta>` 部分的内容 | ✗ | 是说明信息，不显示 |
| D `<title>` 部分的内容 | ✗ | 显示在浏览器标签页上，不在网页里 |

### 2.2.1 CSS：定义
- **CSS** ＝ Cascading Style Sheets，层叠样式表，控制网页元素的样式
- 把设计和内容（HTML）分开，网页更灵活、更好管理
- 可以控制文字颜色、字体、元素间距、布局和显示的变化

**层叠**的意思：同一个元素可以被多条规则影响，浏览器会按规则决定听谁的。

### 2.2.2 CSS：代码解读
在刚才的 HTML 里，多加这一段：

```html
    <style>
      nav {
        background-color: #e8e8e8;
        width: 100%;
        font-size: 18px;
      }
    </style>
```

| 代码 | 意思 |
|---|---|
| `<style>` | 里面写的是 CSS |
| `nav { }` | **选择器**：选中 `<nav>` 这个标签，大括号里写它的样式 |
| `background-color` | 背景颜色，`#e8e8e8` 是浅灰色 |
| `width` | 宽度，`100%` 是占满可用的宽度 |
| `font-size` | 文字大小，`18px` 是 18 像素 |

- 每一行的格式是 `属性: 值;`，<mark>冒号和分号都要用英文的</mark>
- 还有很多种选择器，可以改变页面任何一块区域的样式

课程这一页把 `<style>` 放在 `</head>` 和 `<body>` 中间。浏览器会自动修正，所以也看得到效果，但<mark>标准的位置是放在 `<head>` 里面</mark>。课程在 2.3.2 的代码就放对了。

### 2.2.3 CSS：跑一下
1. 用记事本或文本编辑打开 2.1.3 的 `test.html`：在文件上按右键 ➜ 打开方式。<mark>不要双击</mark>，双击会开到浏览器
   - Mac 要先完成 2.1.3 最后的设置。看到 `<!DOCTYPE html>` 开头的代码，才算打开正确
2. 找到 `</head>` 这一行，在它**上面**粘贴 2.2.2 的代码
3. 保存，到浏览器按刷新

**看到导航区变成灰色背景，就成功了**

![加上CSS](/assets/images/posts/zhigeng-website-build/with-css.png)

① 整块 `<nav>` 变成灰底，字也变大了。HTML 的内容一个字都没改。

**没有变化？** 检查三件事：有没有保存、有没有刷新、冒号和分号是不是英文符号。

### 2.2.4 CSS：主要特点

| 特点 | 说明 |
|---|---|
| **样式分离** | 内容归 HTML，字体、颜色、布局归 CSS。不动 HTML 也能改外观 |
| **选择器和属性** | 用选择器找到元素，再套用样式 |
| **盒模型** | 每个元素都当成一个盒子，决定布局和大小 |
| **响应式设计** | 用媒体查询，按设备和窗口大小调整显示方式 |

**补充：常见的选择器**

| 种类 | 写法 | 选中谁 |
|---|---|---|
| 标签名 | `nav { }` | 所有 `<nav>` |
| 类名 | `.card { }` | 所有 `class="card"` 的元素 |
| ID | `#message { }` | `id="message"` 的那一个元素 |
| 属性选择器 | `[href] { }` | 所有带 `href` 的元素 |
| 伪类选择器 | `a:hover { }` | 鼠标停在上面的链接 |

**盒模型**

![CSS盒模型](/assets/images/posts/zhigeng-website-build/whiteboard-css-box-model.png)

从外到内：外边距 (margin) ➜ 边框 (border) ➜ 内边距 (padding) ➜ 内容区 (content area)。

### 2.2.5 考题：样式
> **题目**：哪个标签用于在 HTML 文档中**嵌入** CSS 样式？

| 选项 | 判断 | 原因 |
|---|---|---|
| A `<script>` | ✗ | 放 JavaScript |
| <mark>B `<style>`</mark> | ✓ | CSS 直接写在里面 |
| C `<link>` | ✗ | 用来引入**外部**的 CSS 文件，不是写在里面 |
| D `<meta>` | ✗ | 网页的说明信息 |

### 2.2.6 考题：选择器
> **题目**：哪个选择器用来选中导航栏（nav）标签并修改样式？

| 选项 | 判断 | 原因 |
|---|---|---|
| A `body{}` | ✗ | 选中整个网页主体 |
| B `header{}` | ✗ | 选中页眉 |
| <mark>C `nav{}`</mark> | ✓ | 写标签名就能选中它 |
| D `footer{}` | ✗ | 选中页脚 |

### 2.3.1 JavaScript：定义
- **JavaScript**（简称 JS）是编程语言，主要用在网页和网络应用的前端，让网页能互动
- 直接在用户的浏览器里执行
- 和 HTML、CSS 一起，是网页开发的三大核心技术

**补充**：JavaScript 和 Java 只是名字像，<mark>是两种不同的语言</mark>。

### 2.3.2 JavaScript：代码解读
目标：按一下按钮，网页出现一句话。打开文件的方式和 2.2.3 相同。

**第 1 步：在 HTML 加一个按钮和一个空段落** ➜ 粘贴在 `</main>` 的上面
```html
      <button id="myButton">Click Me</button>
      <p id="message"></p>
```
- `id` 是给元素取的唯一名字，让 JavaScript 找得到它
- `<p id="message">` 一开始是空的，所以看不到

**第 2 步：加 JavaScript** ➜ 粘贴在 `</body>` 的上面
```html
    <script>
      document.getElementById('myButton').addEventListener('click', function() {
        document.getElementById('message').textContent = 'Button clicked! This is a message from JavaScript.';
      });
    </script>
```

| 代码 | 意思 |
|---|---|
| `<script>` | 里面是 JavaScript，浏览器会执行 |
| `document.getElementById('myButton')` | 在网页里找出 id 叫 `myButton` 的元素 |
| `.addEventListener('click', …)` | 加一个**事件监听器**：等着，有人点击就执行后面的函数 |
| `function() { … }` | **函数**：一组要执行的动作 |
| `.textContent = '…'` | 把元素里的文字改成这一句 |

**第 3 步：保存 ➜ 刷新 ➜ 按按钮**

![点按钮之后](/assets/images/posts/zhigeng-website-build/after-click.png)

① 按 Click Me　② 下面立刻出现文字，网页没有重新加载

**它是怎么运作的**
1. 网页加载完，你看到标题、文字、按钮，还有一个空段落（看不见）
2. 你按下按钮 ➜ 触发 JavaScript
3. JavaScript 找到空段落，把文字放进去

**按了没反应？** 在网页空白处按右键 ➜ 检查 ➜ Console（控制台），看有没有红字。Safari 要先到“设置 ➜ 高级”勾选“显示网页开发者功能”，才有“检查”。最常见的原因是 id 打错，大小写也要一样。`<script>` 要放在按钮的后面，否则它找不到按钮。

### 2.3.3 JavaScript：主要特性

| 特性 | 说明 |
|---|---|
| **互动性** | 回应用户的操作，例如点按钮、提交表单、动态加载内容 |
| **动态内容** | 不用重新加载，就能修改网页的内容和结构。这是通过操作 DOM 做到的 |
| **异步编程** | 用 AJAX 或较新的 Fetch API，在不影响页面加载的情况下，向服务器要数据或提交数据 |
| **丰富的库和框架** | React、Angular、Vue.js 等，提高开发效率，也好维护，推动了单页应用的流行 |

- **DOM** ＝ Document Object Model，文档对象模型。浏览器把网页变成一棵可以操作的树，JavaScript 通过它修改标签、内容和样式
- **异步** (Asynchronous) ➜ 不用干等。像点完餐拿号码牌，餐好了再叫你
- **AJAX** ＝ Asynchronous JavaScript and XML。名字里有 XML，现在常传 **JSON**（交换数据用的文字格式）

**补充**：恶意网页也常用 JavaScript，例如把你输入的账号密码偷偷传到别处，或自动跳转到另一个网址。

### 2.3.4 考题：查找
> **题目**：哪个 JavaScript 方法用于在 HTML 文档中查找元素？

| 选项 | 判断 | 原因 |
|---|---|---|
| A `addEventListener` | ✗ | 用来监听事件 |
| <mark>B `getElementById`</mark> | ✓ | 用 id 找元素，课程 2.3.2 教的就是它 |
| C `textContent` | ✗ | 是元素的文字，不是查找方法 |
| D `querySelector` | 平台未采用 | ⚠️ 它也能查找元素，用的是 CSS 选择器，例如 `querySelector('#message')` |

这题有瑕疵：<mark>B 和 D 在技术上都对</mark>。平台的答案是 B，考试照课程教过的选。

### 2.4.1 React：定义
- 由 Facebook 开发的开源前端库，2013 年发布，主要用来构建用户界面（UI）
- 灵活又高效，是开发大型、复杂动态网页的热门选择

课程说由 Facebook 维护，现在已经改了：React 在 <mark>2026 年 2 月移交给 Linux 基金会旗下的 React 基金会</mark>，Meta 是创始成员之一（[React 官方公告](https://react.dev/blog/2026/02/24/the-react-foundation)）。

**三件套就能做网页，为什么还要框架？**

| 网页变复杂后的问题 | React 和 Vue 的做法 |
|---|---|
| 开发效率低 | **组件化**，同一块界面可以重复使用 |
| 运行性能低 | **虚拟 DOM**，只更新有变化的地方 |
| 数据管理繁杂 | **状态管理**，数据一变，界面自动跟着变 |

它们也带来良好的开发体验、单页应用和社区支持，让开发更高效、更好维护。

### 2.4.2 React：代码解读
课程把同一个网页用 React 重写，放在 **StackBlitz**（在浏览器里写代码的网站）。

1. 打开 <https://stackblitz.com/edit/vitejs-vite-vahpfb?file=src%2FApp.jsx>，不用注册。建议用 Chrome 或 Edge，Safari 和 Firefox 的支持还在测试阶段（[官方说明](https://developer.stackblitz.com/platform/webcontainers/browser-support)）
2. 等右边出现网页。第一次可能要等一会儿，它正在安装需要的依赖包
3. 按右边的 **Click Me**

![React范例](/assets/images/posts/zhigeng-website-build/react-demo.png)

① 主要代码在 `App.jsx`　② 定义状态　③ 按下按钮后要做的事　④ 按这里　⑤ 出现文字

| 代码 | 意思 |
|---|---|
| `function App() {...}` | 定义一个叫 `App` 的**组件** |
| `const [message, setMessage] = useState('')` | 定义一个**状态** `message`，一开始是空的。它一变，页面自动更新 |
| `return (...)` | 这个组件要显示的 **JSX**，可以先当成加强版的 HTML |
| `<button onClick={handleClick}>` | 按下按钮，就执行 `handleClick` |
| `<p>{message}</p>` | 显示 `message` 现在的内容，大括号里放**变量**（装数据的盒子，内容可以换） |
| `const handleClick = () => {...}` | 按下按钮后要做的事 |
| `setMessage('Button clicked! …')` | 换掉 `message` 的内容，`<p>` 会自动更新 |

**和 2.3.2 比一比**：原本要自己找到段落、再改文字；React 只要改 `message`，界面自己会变。

**项目也变复杂了**。课程只列出文件，没有说明，这里补充用途：

| 文件 | 用途 |
|---|---|
| `src/App.jsx` | 主要的组件 |
| `src/App.css` | 样式 |
| `src/main.jsx` | 启动程序，把 `App` 放进网页 |
| `index.html` | 最外层的网页 |
| `package.json` | 项目说明，以及用了哪些依赖包 |
| `package-lock.json` | 记下每个依赖包的准确版本 |
| `vite.config.js` | 开发工具 Vite 的设置 |
| `.eslintrc.cjs` | 代码检查工具的规则 |
| `_gitignore` | 哪些文件不要放进版本控制，正式文件名是 `.gitignore` |
| `README.md` | 说明书 |

### 2.4.3 React：主要特点

| 特点 | 说明 |
|---|---|
| **组件化结构** | 把界面拆成独立、可重复使用的组件，代码更清楚，也好维护和测试 |
| **虚拟 DOM** | 先在内存里画一份，和现在的比较，<mark>只更新有变化的部分</mark> |
| **单向数据流** | 数据从父组件流向子组件，由上往下，比较好预测和理解 |
| **JSX** | JavaScript XML，让你在 JavaScript 里写类似 HTML 的标记 |

- **虚拟 DOM 的比喻**：改文章时先在草稿上比对，再只改印刷版上不同的那几个字
- **语法糖** ➜ 让代码更好写的写法，功能没有增加

### 2.4.4 考题：目的
> **题目**：React 主要用于什么目的？

| 选项 | 判断 | 原因 |
|---|---|---|
| A 创建和设计网页的静态内容 | ✗ | 静态内容用 HTML 就够了 |
| B 管理服务器配置 | ✗ | 和前端无关 |
| <mark>C 构建用户界面（UI）</mark> | ✓ | 见 2.4.1 |
| D 管理数据库 | ✗ | 这是后端的工作 |

### 2.4.5 考题：JSX
> **题目**：在 React 中，什么是 JSX？

| 选项 | 判断 | 原因 |
|---|---|---|
| A JavaScript 编译器 | ✗ | 那是 Babel 这类工具，见 1.3 |
| B 一种用于编写服务器端代码的语言 | ✗ | JSX 用来写界面 |
| <mark>C 一种允许在 JavaScript 代码中写入类似 HTML 标记的语法糖</mark> | ✓ | 见 2.4.3 |
| D 一种数据库查询语言 | ✗ | 那是 SQL |

### 2.5.1 Vue：定义
- **Vue.js** 是热门的前端 JavaScript 框架，用来构建能互动的网页应用
- 由前谷歌工程师**尤雨溪**（Evan You）创建，2014 年首次发布
- 好上手，同时效率高，可以开发复杂的单页应用
- 核心库只管**视图层**（显示的部分），容易和其他库或现有项目整合，也能扩展功能

### 2.5.2 Vue：代码解读
1. 打开 <https://stackblitz.com/edit/vitejs-vite-ze1zdh?file=src%2FApp.vue>，不用注册
2. 等右边出现网页
3. 按 **Click Me**

![Vue范例](/assets/images/posts/zhigeng-website-build/vue-demo.png)

① 主要代码在 `App.vue`　② `@click` 和 `{{ message }}`　③ 按这里　④ 出现文字

**一个 `.vue` 文件分三块**

| 区块 | 放什么 |
|---|---|
| `<template>` | 类似 HTML 的结构 |
| `<script>` | JavaScript |
| `<style>` | CSS |

**`<script>` 里的重点**

| 代码 | 意思 |
|---|---|
| `name: 'App'` | 组件的名称 |
| `const message = ref('')` | 创建状态 `message`，一开始是空的 |
| `const handleClick = () => {...}` | 按下按钮后，更新 `message` 并显示到界面上 |

**React 和 Vue 对照**

| 要做的事 | React | Vue |
|---|---|---|
| 主要文件 | `App.jsx` | `App.vue` |
| 定义状态 | `useState('')` | `ref('')` |
| 修改状态 | `setMessage('…')` | `message.value = '…'` |
| 按钮点击 | `onClick={handleClick}` | `@click="handleClick"` |
| 显示内容 | `{message}` | `{{ message }}` |

整体思路相似，具体写法差很多。选哪一个，都能做出网站要的功能。

### 2.5.3 Vue：主要特点

| 特点 | 说明 |
|---|---|
| **渐进式框架** | 可以只在项目的一部分使用，需要时再慢慢加功能 |
| **组件系统** | 每个组件有自己的功能和状态，大型应用更模块化、好维护 |
| **响应式数据绑定** | 数据更新，界面自动跟着变，不用自己操作 DOM |
| **虚拟 DOM** | 和 React 类似，优化更新过程，提高性能 |
| **指令** (Directives) | 写在标签上的特殊属性，见下表 |

| 指令 | 用途 |
|---|---|
| `v-bind` | 绑定属性，例如让图片网址跟着数据变 |
| `v-model` | 表单输入和数据<mark>双向绑定</mark> |
| `v-on` | 监听事件，`@click` 就是 `v-on:click` 的简写 |

**双向绑定** ➜ 你在输入框打字，数据跟着变；数据变了，输入框也跟着变。

### 2.5.4 考题：数据绑定
> **题目**：哪个指令在表单输入和应用状态之间建立双向数据绑定？

| 选项 | 判断 | 原因 |
|---|---|---|
| A `v-bind` | ✗ | 只有单向：数据 ➜ 界面 |
| <mark>B `v-model`</mark> | ✓ | 双向 |
| C `v-if` | ✗ | 决定要不要显示 |
| D `v-for` | ✗ | 重复显示一串数据 |

### 2.5.5 考题：设计理念
> **题目**：Vue.js 的设计理念是什么？

| 选项 | 判断 | 原因 |
|---|---|---|
| A 完全静态网站生成 | ✗ | 不是它的设计理念 |
| <mark>B 渐进式框架</mark> | ✓ | 见 2.5.3 |
| C 单向数据流 | ✗ | 课程把它列为 React 的特点。Vue 的父子组件之间也是这样，但不是它的设计理念 |
| D 服务器端渲染 | ✗ | Vue 做得到，但不是设计理念 |

## 3. 后端开发技术（14 个任务）

### 3.1.1 后端开发语言：定义
用来编写服务器端逻辑和功能的编程语言。负责：
- 数据库交互
- 用户身份验证
- 业务逻辑
- API 开发

### 3.1.2 常见开发语言

| 语言 | 特点 | 常用框架或用途 |
|---|---|---|
| **Python** | 简洁、易读，用途广：Web 开发、数据科学、人工智能 | Django、Flask |
| **Java** | 平台无关（一次编写，到处运行），社区强大，企业级应用很流行 | Spring、Hibernate |
| **JavaScript (Node.js)** | 原本只在浏览器用，有了 Node.js 就能写后端 | 前后端用同一种语言，叫**全栈开发** |
| **PHP** | 专门为 Web 开发设计，和 MySQL 等数据库集成简单 | WordPress 等内容管理系统的核心语言 |
| **Ruby** | 简洁明了 | Ruby on Rails，遵循“约定优于配置”，开发快、好管理 |
| **C#** | 强类型、面向对象，属于 .NET | Windows 应用，也能做 Web |
| **Go**（Golang） | Google 开发，并发机制、性能高、内存管理高效 | 高并发、高性能的后端 |

- **内容管理系统** (CMS) ➜ 不用写代码，也能发文章、管网站的软件
- **约定优于配置** ➜ 大家照同一套默认规矩做，就不用每件事都设置
- **面向对象** ➜ 把数据和相关动作包在一起的写法
- **强类型** ➜ 数字就是数字、文字就是文字，不会随便混用
- **并发** (Concurrency) ➜ 同时应付很多件事

课程把 Hibernate 叫“Web 框架”。它其实是 **ORM**：把程序里的对象和数据库的表格互相对应的工具，不负责处理网页请求。

### 3.1.3 代码示例：登录接口
课程用 JavaScript 写了一个登录接口：<https://stackblitz.com/edit/stackblitz-starters-qs3zec?file=index.js>

![登录接口范例](/assets/images/posts/zhigeng-website-build/login-api-demo.png)

① 只接受 `POST /login`　② 后端已经启动，端口 3000　③ 右边显示 `Cannot GET /`

<mark>`Cannot GET /` 不是坏掉</mark>。浏览器打开首页用的是 `GET /`，而这个程序只有 `POST /login`，没有为首页准备内容。GET 和 POST 的差别见 3.2.3。

**登录的流程**

![登录时发生什么](/assets/images/posts/zhigeng-website-build/whiteboard-login-flow.png)

**补充**：课程是模拟，范例把账号直接写在代码里，没有真的数据库。

**在自己的电脑上跑一次**（Mac）

这个版本由我改写，流程和课程一样，但只用 Node.js 自带的功能，不用安装依赖包。

1. 在终端确认有没有 Node.js：
```bash
node -v
```
出现版本号就可以。显示 `command not found`，先到 <https://nodejs.org/> 下载安装。

2. 在 `网页练习` 文件夹新建 `server.js`：同样先“制作纯文本”，粘贴下面的内容，文件名输入 `server.js`，询问扩展名时选“使用 .js”
```js
// 只用 Node.js 自带的功能，不用安装任何依赖包
const http = require('http');
const crypto = require('crypto');

// 密码不存原文，只存“加盐散列”后的结果
const salt = crypto.randomBytes(16);
const hash = (pw) => crypto.scryptSync(pw, salt, 32);

// 假装这是数据库，里面只有一个练习用的账号
const users = [{ id: 1, username: 'testuser', password: hash('password123') }];

const server = http.createServer((req, res) => {
  const reply = (code, data) => {
    res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(data) + '\n');
  };

  // 只接受 POST /login，其他一律 404
  if (req.method !== 'POST' || req.url !== '/login') {
    return reply(404, { status: 'error', message: '没有这个接口' });
  }

  let body = '';
  req.on('data', (chunk) => (body += chunk));
  req.on('end', () => {
    let input;
    try { input = JSON.parse(body); } catch { input = null; }
    const { username, password } = input || {};

    // 第 1 关：两个都要填，而且要是文字
    if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
      return reply(400, { status: 'error', message: '用户名和密码是必需的。' });
    }
    // 第 2 关：找用户，再比对密码
    const user = users.find((u) => u.username === username);
    if (!user || !crypto.timingSafeEqual(hash(password), user.password)) {
      return reply(401, { status: 'error', message: '无效的用户名或密码。' });
    }
    // 通过
    reply(200, { status: 'success', message: '登录成功！', user: { id: user.id, username } });
  });
});

// 只开给自己的电脑使用
server.listen(3000, '127.0.0.1', () => console.log('已启动：http://127.0.0.1:3000'));
```

3. 启动：
```bash
cd ~/Desktop/网页练习
node server.js
```
如果弹出“终端”想访问桌面文件夹的询问，点允许。看到 `已启动：http://127.0.0.1:3000` 就成功了。这个窗口先不要关。

4. 按 `⌘`＋`N` 开第二个终端窗口，一次粘贴一段。

**密码正确**
```bash
curl --noproxy '*' -w '状态码 %{http_code}\n' -d '{"username":"testuser","password":"password123"}' http://127.0.0.1:3000/login
```
**密码错误**
```bash
curl --noproxy '*' -w '状态码 %{http_code}\n' -d '{"username":"testuser","password":"wrong"}' http://127.0.0.1:3000/login
```
**没填密码**
```bash
curl --noproxy '*' -w '状态码 %{http_code}\n' -d '{"username":"testuser"}' http://127.0.0.1:3000/login
```
**用 GET 去要**
```bash
curl --noproxy '*' -w '状态码 %{http_code}\n' http://127.0.0.1:3000/login
```

| 试什么 | 返回的消息 | 状态码 |
|---|---|---|
| 密码正确 | 登录成功！ | `200` |
| 密码错误 | 无效的用户名或密码。 | `401` |
| 没填密码 | 用户名和密码是必需的。 | `400` |
| 用 GET | 没有这个接口 | `404` |

5. 回到第一个窗口，按 `Ctrl`＋`C` 关掉服务器。

**命令怎么读**：`curl` 是用打字的方式发请求；`-d` 后面是要送出的数据，有它就会用 POST；`-w` 让它显示状态码；`--noproxy '*'` 是不要经过代理，没开代理也可以照用。

**补充：两个安全的细节**
- **密码不存原文**，只存“加盐散列”后的结果：先加一段随机内容，再算成无法直接还原的值。所以数据库外泄时，看不到原本的密码。但简单的密码还是可能被猜出来
- 用户名错和密码错，<mark>返回同一句话</mark>。否则坏人可以试出哪些账号存在

**连不上？** 出现 `Failed to connect` 或 `Couldn't connect`，通常是第一个窗口没有在跑。出现 `EADDRINUSE`，是 3000 端口被占用，把代码和命令里的 `3000` 都换成 `3001`。

### 3.1.4 考题：流行
> **题目**：哪种后端语言简洁易读，常用框架包括 Django 和 Flask？

| 选项 | 判断 | 原因 |
|---|---|---|
| A Java | ✗ | 常用 Spring |
| <mark>B Python</mark> | ✓ | 见 3.1.2 |
| C PHP | ✗ | WordPress 用的语言 |
| D Ruby | ✗ | 常用 Ruby on Rails |

### 3.1.5 考题：全栈
> **题目**：Node.js 让开发者用哪种语言做全栈开发？

| 选项 | 判断 | 原因 |
|---|---|---|
| A Java | ✗ | 名字像，但不是同一种语言 |
| B Python | ✗ | Node.js 不执行 Python |
| <mark>C JavaScript</mark> | ✓ | 前端后端用同一种语言 |
| D PHP | ✗ | Node.js 不执行 PHP |

### 3.1.6 考题：Web 开发
> **题目**：哪种语言专门为 Web 开发设计，和 MySQL 的集成非常简单？

| 选项 | 判断 | 原因 |
|---|---|---|
| A Java | ✗ | 通用语言，企业应用常用 |
| B Python | ✗ | 通用语言 |
| <mark>C PHP</mark> | ✓ | 见 3.1.2 |
| D Ruby | ✗ | 通用语言 |

### 3.2.1 API：定义
- **API** ＝ Application Programming Interface，应用程序编程接口
- 让不同软件互相通信的规范，规定怎么用简单的命令或请求，获取某些功能或数据
- 使用的人<mark>不用知道对方内部怎么运作</mark>

**想成**：餐厅的菜单。你照菜单点菜，不用知道厨房怎么做。

| 类型 | 用途 |
|---|---|
| **Web API** | 最常见，通常基于 HTTP，从远程服务器获取数据或功能，用在浏览器和服务器之间 |
| **库/框架 API** | 使用某个编程库或框架的功能，例如操作系统功能、图形渲染、机器学习算法 |
| **硬件接口 API** | 让软件和硬件设备互动，例如打印机、摄像头、传感器 |

### 3.2.2 Web API
谈网络犯罪时说的 API，通常是指 Web API。

**两种主要用途**

| 用途 | 例子 |
|---|---|
| 前后端数据交互 | 网页从后端获取数据，或把用户输入的数据提交给后端 |
| 跨系统数据交互 | A 系统向天气系统查天气；网站结合支付宝提供的 API 完成付款 |

**课程的例子**：音乐播放器（App A）想播放你在另一个音乐服务（Service B）上的歌。
1. **请求数据** ➜ App A 向 Service B 发 HTTP 请求，要你的播放列表
2. **处理请求** ➜ Service B 通过 Web API 返回播放列表，通常是 JSON 格式
3. **显示数据** ➜ App A 解析后显示在界面上，让你选歌播放

**补充**：一个网站背后可能接了好几家公司的 API，例如支付、短信、地图。<mark>每一家都可能留有记录</mark>，可以分别去查。

### 3.2.3 HTTP API
最常见的 Web API 以 HTTP 为基础，一来一回：**客户端发请求 ➜ 服务端返回响应**。

| HTTP 请求里有 | 说明 |
|---|---|
| 请求方法 | `GET` 或 `POST` 等 |
| URL | 要找哪一个接口 |
| 请求头 | 附加说明，例如数据是什么格式 |
| 请求体 | 要送出的数据 |

| 方法 | 用途 | 例子 |
|---|---|---|
| **GET** | 从服务器获取数据 | 获取某个用户的信息 |
| **POST** | 向服务器发送数据 | 提交表单，创建新用户 |

| HTTP 响应里有 | 说明 |
|---|---|
| 状态码 | `200` 成功、`404` 未找到、`500` 服务器错误 |
| 响应头 | 附加说明 |
| 响应体 | 真正的数据，通常是 JSON 或 XML |

**补充：4 开头和 5 开头**
- `4xx` ➜ 通常是请求这边有问题。3.1.3 看到的 `400`、`401`、`404` 都是
- `5xx` ➜ 服务器那边出错

### 3.2.4 考题：HTTP
> **题目**：哪种 API 通常基于 HTTP 协议，从远程服务器获取数据或功能？

| 选项 | 判断 | 原因 |
|---|---|---|
| A 硬件接口 API | ✗ | 连接打印机、摄像头等设备 |
| B 库/框架 API | ✗ | 使用编程库的功能 |
| <mark>C Web API</mark> | ✓ | 见 3.2.1 |
| D 操作系统 API | ✗ | 使用本机系统的功能 |

### 3.2.5 考题：获取数据
> **题目**：在 HTTP API 中，哪种方法通常用于从服务器获取数据？

| 选项 | 判断 | 原因 |
|---|---|---|
| A POST | ✗ | 发送数据 |
| B PUT | ✗ | 更新或替换数据 |
| C DELETE | ✗ | 删除数据 |
| <mark>D GET</mark> | ✓ | 获取数据 |

### 3.2.6 后端、API 与数据库的关系
三个是现代网络应用的关键部分，一起负责数据的处理、存储和交互。

| 组件 | 是什么 | 主要职责 | 想成餐厅 |
|---|---|---|---|
| **后端** | 在服务器上运行的程序，不直接面对用户 | 处理业务逻辑（用户验证、数据分析、支付）；查询、更新、删除数据；确保数据安全和完整 | 厨房 |
| **API** | 前端和后端（或其他后端）之间的桥梁 | 定义安全的数据访问和交换协议；控制访问权限，防止未授权访问；提供一致、标准的沟通方法 | 服务员 |
| **数据库** | 存储和管理数据的系统 | 保证数据持久、一致；高效检索和管理；支持事务处理 | 冷库 |

- **事务** (Transaction) ➜ 一组要么全成功、要么全失败的操作
- **端点** (Endpoint) ➜ API 开放的一个个网址，例如 3.1.3 的 `/login`
- 数据库分**关系型**（MySQL、PostgreSQL）和**非关系型**（MongoDB）
- 后端通过**数据库管理系统** (DBMS) 操作数据库
- **CRUD** ➜ 创建 (Create)、读取 (Read)、更新 (Update)、删除 (Delete)

**ACID：事务的四个保证** ➜ 以转账 100 元为例

| 特性 | 意思 | 转账时 |
|---|---|---|
| **原子性** (Atomicity) | 全部成功，或全部不算 | 不会只扣款、没入账 |
| **一致性** (Consistency) | 数据始终符合规则 | 例如余额不能变成负数 |
| **隔离性** (Isolation) | 同时进行的操作，互不干扰 | 两个人同时转账，不会算错 |
| **持久性** (Durability) | 完成后就保存下来 | 断电也不会消失 |

**三者怎么一起工作** ➜ 以“查看个人资料”为例
1. **请求处理**：前端通过 API 把请求发给后端
2. **业务逻辑**：后端按规则处理，可能要调用其他服务，或直接找数据库
3. **数据库操作**：后端查询或更新数据
4. **返回响应**：后端通过 API 把结果返回给前端

登录也是同样的流程，图在 3.1.3。

**补充**：有 API 不等于安全。权限检查<mark>要靠开发者写进去</mark>，漏写就可能让别人看到不该看的数据。

### 3.2.7 考题：API
> **题目**：在现代网络应用架构中，API 的主要作用是什么？

| 选项 | 判断 | 原因 |
|---|---|---|
| A 提供数据存储和管理功能 | ✗ | 这是数据库 |
| <mark>B 定义安全的数据访问和交换协议</mark> | ✓ | 见 3.2.6 |
| C 设计和管理用户界面 | ✗ | 这是前端 |
| D 处理客户端的所有数据操作 | ✗ | API 是沟通的规范，处理数据的是前端和后端程序 |

### 3.2.8 考题：数据库
> **题目**：数据库的主要作用**不包括**哪一项？

| 选项 | 判断 | 原因 |
|---|---|---|
| A 保证数据的持久性和一致性 | ✗ | 是数据库的作用 |
| B 提供高效的数据检索和管理机制 | ✗ | 是数据库的作用 |
| C 支持事务处理 | ✗ | 是数据库的作用 |
| <mark>D 设计前端页面</mark> | ✓ | 这是前端的工作 |

## 4. 网站开发编辑器（5 个任务）

### 4.1 定义
主要集成了软件运行环境、代码编辑器和运行调试工具，帮开发者快速完成网站开发。各有特色，适合不同的项目。

**调试** (Debug) ➜ 找出代码哪里有错，并修正。

课程列出的常见 IDE：Visual Studio Code、WebStorm、Sublime Text。

严格来说分两种

| 种类 | 是什么 | 哪几个 |
|---|---|---|
| **代码编辑器** | 专心写代码，功能靠插件加 | VS Code、Sublime Text |
| **IDE**（集成开发环境） | 写、运行、调试的工具一开始就配齐 | WebStorm |

### 4.2 Visual Studio Code（VS Code）
- 微软开发，免费，扩展和插件非常多
- 官网：<https://code.visualstudio.com/>
- 图标：蓝色的折叠丝带

**界面分五区**

| 代号 | 区域 | 做什么 |
|---|---|---|
| A | Activity Bar 活动栏 | 最左边，切换文件、搜索、插件等功能 |
| B | Primary Side Bar 主侧边栏 | 显示文件列表等内容 |
| C | Editor Groups 编辑器组 | 写代码的地方，可以左右分开 |
| D | Panel 面板 | 终端、错误消息、输出 |
| E | Status Bar 状态栏 | 最下面，显示行号、编码、语言 |

课程说它“免费开源”。更准确的说法是：<mark>源代码开源，但从官网下载的成品用微软自己的许可证</mark>，多了一些微软专有的内容（[微软说明](https://code.visualstudio.com/docs/supporting/FAQ)）。

**补充：用 VS Code 做第 2 节的练习**
1. 从官网下载并安装
2. 菜单 **File ➜ Open Folder…**（文件 ➜ 打开文件夹），选 `网页练习`。如果询问是否信任作者，自己建的文件夹可以选信任
3. 在左边点 `test.html`，修改后按 `⌘`＋`S`（Windows 是 `Ctrl`＋`S`）保存
4. 到浏览器刷新

刚装好是英文界面。想换中文：按 `⇧⌘P`（Windows 是 `Ctrl`＋`Shift`＋`P`），输入 `display`，选 **Configure Display Language**（[官方说明](https://code.visualstudio.com/docs/getstarted/locales)）。

这样就没有 2.1.3 那些扩展名和格式的麻烦。

### 4.3 WebStorm
- JetBrains 开发，功能强大的 IDE，专为 JavaScript 和前端开发设计
- 官网：<https://www.jetbrains.com/webstorm/>

**补充**：2024 年 10 月起，非商业用途可以免费使用，但会发送匿名使用数据，WebStorm 的说明写着不能关闭；商业用途要付费（[官方公告](https://blog.jetbrains.com/blog/2024/10/24/webstorm-and-rider-are-now-free-for-non-commercial-use/)）。官方不同文件对能否关闭的说法不一，以软件里的设置为准。

JetBrains 还有 IntelliJ IDEA（Java）、PyCharm（Python）、PhpStorm（PHP）、GoLand（Go）等按语言分的 IDE。课程附图已经过时：**Aqua** 在 2025 年宣布停止（[公告](https://blog.jetbrains.com/qa/2025/04/aqua-sunset/)），**Fleet** 从 2025 年 12 月 22 日起不再提供下载（[公告](https://blog.jetbrains.com/fleet/2025/12/the-future-of-fleet/)）。

### 4.4 Sublime Text
- 轻量、高性能的代码编辑器，以速度和自定义能力著称
- 官网：<https://www.sublimetext.com/>
- 图标：橙色的字母 S

**补充**：可以免费下载试用，长期使用要买许可证。官网写明，目前没有强制的试用期限。

### 4.5 考题：IDE
> **题目**：哪一款 IDE 由 JetBrains 开发，专为 JavaScript 和前端设计？

| 选项 | 判断 | 原因 |
|---|---|---|
| A Visual Studio Code | ✗ | 微软开发 |
| <mark>B WebStorm</mark> | ✓ | 见 4.3 |
| C Sublime Text | ✗ | 不是 JetBrains 的产品 |
| D Atom | ✗ | GitHub 开发，2022 年 12 月 15 日已停止（[公告](https://blog.github.com/news-insights/product-news/sunsetting-atom/)） |

**补充：初学者选哪个？** 先用 VS Code。免费、教程多，这一篇的练习都能做。

## 5. 课程更正整理

| 在哪里 | 课程说法 | 更正 |
|---|---|---|
| 1.6 | ⚠️ .NET 是后端语言 | 是开发平台，最常用的语言是 C# |
| 1.6 | ⚠️ 中间件在应用程序和硬件之间 | 在操作系统和应用程序之间，或不同程序之间 |
| 2.1.2 | ⚠️ HTML 都由 `<></>` 构成 | 有些标签没有结束标签 |
| 2.1.3 | ⚠️ 文件改名为 `text.html` | 应是笔误，截图是 `test.html` |
| 2.2.2 | ⚠️ `<style>` 放在 `</head>` 后面 | 应该放在 `<head>` 里面 |
| 2.3.4 | ⚠️ 查找元素只有 `getElementById` 对 | `querySelector` 也对 |
| 2.4.1 | ⚠️ React 由 Facebook 维护 | 2026 年 2 月移交 React 基金会 |
| 3.1.2 | ⚠️ Hibernate 是 Web 框架 | 是对应数据库的工具（ORM） |
| 4.2 | ⚠️ VS Code 是开源软件 | 源代码开源，成品用微软许可证 |
| 4.3 | ⚠️ Fleet、Aqua 是现有产品 | 都已停止 |

## 6. 自我测验
<details><summary>HTML、CSS、JavaScript 各负责什么？</summary>

HTML 是结构，CSS 是外观，JavaScript 是互动。

</details>

<details><summary>前后端分离时，网页怎么拿到新闻内容？</summary>

先拿到网页，再通过 API 向后端要数据，收到后填进页面。

</details>

<details><summary>想让网页的某段文字变红，该改 HTML 还是 CSS？</summary>

CSS。先用选择器选中它，再设置 `color: red;`。

</details>

<details><summary>按了按钮没反应，先去哪里找原因？</summary>

开发者工具的 Console，看有没有红字。再检查 id 有没有打错。

</details>

<details><summary>链接写着银行网址，点下去就一定是银行吗？</summary>

不一定。显示的文字和 `href` 可以不同，要看真正的网址。

</details>

<details><summary>打开登录接口的网址，看到 <code>Cannot GET /</code>，是坏了吗？</summary>

不是。它只接受 POST，浏览器打开网址用的是 GET。

</details>

<details><summary><code>401</code> 和 <code>500</code>，哪一个是服务器自己出错？</summary>

`500`。`401` 是没有通过身份验证。

</details>

<details><summary>后端、API、数据库，谁负责存数据？谁负责检查密码？</summary>

数据库存数据，后端检查密码，API 是两边沟通的入口。

</details>

<details><summary>为什么登录失败时，不说“密码错了”？</summary>

避免坏人试出哪些账号真的存在。

</details>

## 7. 术语表

> 看不懂就回来查，按主题分组。

| 英文 | 中文 | 一句话解释 |
|---|---|---|
| **前端** | | |
| Frontend | 前端 | 用户看得到、点得到的部分 |
| HTML | 超文本标记语言 | 网页的结构 |
| CSS | 层叠样式表 | 网页的外观 |
| JavaScript | — | 让网页能互动的编程语言 |
| Tag | 标签 | 用尖括号包住的记号 |
| Selector | 选择器 | 用来选中要改样式的元素 |
| Box Model | 盒模型 | 外边距、边框、内边距、内容区 |
| Media Query | 媒体查询 | 按屏幕大小套用不同样式 |
| DOM | 文档对象模型 | 浏览器把网页变成可操作的树 |
| Event Listener | 事件监听器 | 等着某件事发生，再执行动作 |
| AJAX / Fetch | — | 不重新加载网页，就向服务器要数据 |
| **框架** | | |
| Framework / Library | 框架／库 | 搭好的半成品／现成的工具箱 |
| Component | 组件 | 可以重复使用的界面积木 |
| State | 状态 | 会变动、并影响界面的数据 |
| Virtual DOM | 虚拟 DOM | 先在内存比对，再更新有变化的部分 |
| JSX | — | 在 JavaScript 里写类似 HTML 的标记 |
| SPA | 单页应用 | 换页时不用重新加载整个网页 |
| Directive | 指令 | Vue 写在标签上的特殊属性 |
| Webpack / Babel | — | 打包代码／转换成旧浏览器能懂的写法 |
| **后端** | | |
| Backend | 后端 | 在服务器上处理事情的部分 |
| Full Stack | 全栈 | 前端和后端都做 |
| Node.js | — | 让 JavaScript 在浏览器外运行 |
| Middleware | 中间件 | 请求进来后，先经过的检查站 |
| ORM | 对象关系映射 | 把程序的对象对应到数据库表格 |
| API | 应用程序编程接口 | 软件之间沟通的规范 |
| Endpoint | 端点 | API 开放的一个网址 |
| GET / POST | — | 获取数据／发送数据 |
| Status Code | 状态码 | 用数字表示请求的结果 |
| JSON | — | 交换数据用的文字格式 |
| CRUD | 增删改查 | 创建、读取、更新、删除 |
| ACID | — | 数据库事务的四个保证 |
| **工具** | | |
| IDE | 集成开发环境 | 写、运行、调试都配齐的软件 |
| Debug | 调试 | 找出错误并修正 |

## 今日重点
- HTML 是骨架，CSS 是外观，JavaScript 是互动
- 很多现代网站先给网页，再通过 API 拿数据，所以<mark>源代码里不一定有内容</mark>
- React 和 Vue 思路相同：改数据，界面自动更新
- GET 是拿，POST 是送
- 登录时，检查在后端、账号数据在数据库，日志要到服务器端找
- 链接上的文字不可信，要看真正的网址
