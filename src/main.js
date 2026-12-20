import { renderMarkdown } from './markdown.js';
import { SakuraCanvas } from './sakura-canvas.js';
import { DitherBackground } from './dither-background.js';
import { TimelineKnowledgeGraph } from './timeline-graph.js';

// 以 {key} 佔位符組字串，例如 fmt('共 {n} 篇', { n: 3 })
const fmt = (tpl, vars) => tpl.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));

// 使用者輸入（搜尋關鍵字來自網址 hash）寫進 innerHTML 前一律跳脫，避免 XSS
const escapeHtml = (str) => String(str).replace(/[&<>"']/g, c => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));
const escapeRegExp = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// 瀏覽計數：GoatCounter（https://www.goatcounter.com）站點代碼；設成空字串 = 不追蹤，熱度改回顯示 posts.json 的 heat
// 後台 Settings 必須勾選「Allow adding visitor counts on your website」，否則讀取計數會回 403
const GOATCOUNTER_CODE = 'uxiegee';
const GOATCOUNTER_BASE = `https://${GOATCOUNTER_CODE}.goatcounter.com`;
// 固定版本 + SRI：腳本內容被改動時瀏覽器會拒絕執行（雜湊取自官方 countjs-versions 文件）
const GOATCOUNTER_SCRIPT = 'https://gc.zgo.at/count.v5.js';
const GOATCOUNTER_SRI = 'sha384-atnOLvQb9t+jTSipvd75X2yginT4PjVbqDdlJAmxMm+wYElFmeR6EmLP5bYeoRVQ';
// 計數用的路徑：文章頁記成 /archives/<id>，與 hash 路由一致
const postViewPath = (id) => `/archives/${id}`;

// Markdown 轉純文字供全文搜尋：保留程式碼與連結文字，去掉語法符號與 HTML 標籤
const stripMarkdown = (md) => md
  .replace(/^---[\s\S]*?---\s*/, '')           // front matter
  .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')      // 圖片 → alt
  .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')       // 連結 → 文字
  .replace(/<[^>]+>/g, ' ')                    // HTML 標籤
  .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, '') // 標題、引用、清單符號
  .replace(/[`*_~|]/g, '')
  .replace(/\s+/g, ' ')
  .trim();

const I18N_DICT = {
  zh: {
    home: '首页',
    timeline: '时间线',
    categories: '分类',
    readingList: '阅读清单',
    memos: '记事板',
    excalidraw: '绘图板',
    tools: '工具板',
    prevBg: '上一张背景图',
    nextBg: '下一张背景图',
    emailMe: '邮件联系我',
    serverNotice: '如果图片挂了可能是图床服务器在升级',
    featuredLlmTitle: '大语言模型',
    featuredLlmDesc: 'LLM 原理、架构演进与 Vibe Coding 原型实践',
    featuredToolsTitle: '工具与效率技巧',
    featuredToolsDesc: 'Obsidian 插件定制、抓包同步与可视化',
    featuredArchiveTitle: '技术归档',
    featuredArchiveDesc: '沉淀工程探索、架构选型与自动化思考',
    discovery: 'Discovery / 发现',
    allLoaded: '已加载全部精彩内容',
    timelineTitle: '时间线 (Timeline)',
    toggleTip: '点击展开/折叠该月份文章',
    categoriesTitle: '文章分类 (Categories)',
    postsUnit: '篇',
    categoryPrefix: '分类：',
    readingListTitle: '阅读清单',
    readingSectionTitle: '正在研读与思考',
    mobyDickLabel: '[沉思中]',
    llmBookLabel: '[研读中]',
    ddiaLabel: '[复习中]',
    fullstackLabel: '[已完成]',
    loadingDoc: '正在解析 Markdown 文档...',
    cannotLoadDoc: '无法加载文章内容',
    tocTitle: '文章目录',
    backHome: '返回首页',
    viewTimeline: '查看时间线',
    heat: '热度',
    uncategorized: '未分类',
    searchPlaceholder: '输入搜索标题或内容...',
    searchPrompt: '输入关键词即时检索文章库 ...',
    searchNoResult: '未找到相关文章',
    searchResultTitle: '关于“{q}”的搜索结果',
    searchLoading: '正在检索全文...',
    searchHitCount: '共找到 {n} 篇相关文章',
    publishedAt: '发布于',
    featureTimelineDesc: '按时间回溯每一篇文章与思考轨迹',
    featureCategoriesDesc: 'LLM 原理、工具技巧与工程实践分类浏览',
    featureReadingDesc: '正在研读的书单与阅读进度',
    prevPost: 'Previous Post',
    nextPost: 'Next Post',
    lastEditNotice: '文章内容上次编辑时间于 <b>{t}</b>。',
    staleNotice: '文章内容已经很陈旧了，也许不再适用！',
    wordCountNotice: '文章共 <b>{n}</b> 字，阅读完预计需要 <b>{t}</b>。',
    lengthOkNotice: '文章篇幅适中，可以放心阅读。',
    lengthLongNotice: '文章篇幅较长，建议收藏后分段阅读。',
    agoYears: '{n} 年前',
    agoMonths: '{n} 月前',
    agoDays: '{n} 天前',
    agoToday: '今天',
    durSec: '{s} 秒',
    durMinSec: '{m} 分钟 {s} 秒',
    mSearchPlaceholder: '搜索文章...',
    bmBadgeText: 'Basic Memory 知识协同空间已上线 →',
    bmTitleW1: 'Knowledge',
    bmTitleW2: 'Management.',
    bmTitleSub: 'AI Native.',
    bmLedeText: '沉淀你的笔记、决策与工作流，赋能你、你的 AI 工具与整个团队。',
    bmTryFree: '即刻体验 ›',
    bmSeeAction: '查看运行机制 →'
  },
  en: {
    home: 'Home',
    timeline: 'Timeline',
    categories: 'Categories',
    readingList: 'Reading List',
    memos: 'Memos',
    excalidraw: 'Excalidraw',
    tools: 'Tools',
    prevBg: 'Previous background image',
    nextBg: 'Next background image',
    emailMe: 'Contact via Email',
    serverNotice: 'Image server might be updating if images fail to load',
    featuredLlmTitle: 'Large Language Models',
    featuredLlmDesc: 'LLM foundations, architecture & Vibe Coding practices',
    featuredToolsTitle: 'Productivity & Tooling',
    featuredToolsDesc: 'Obsidian plugins, packet capture sync & visualization',
    featuredArchiveTitle: 'Technical Archives',
    featuredArchiveDesc: 'Engineering insights, system architecture & automation',
    discovery: 'Discovery',
    allLoaded: 'All content loaded',
    timelineTitle: 'Timeline',
    toggleTip: 'Click to toggle articles of this month',
    categoriesTitle: 'Categories',
    postsUnit: 'posts',
    categoryPrefix: 'Category: ',
    readingListTitle: 'Reading List',
    readingSectionTitle: 'Currently Reading & Reflecting',
    mobyDickLabel: '[Reflecting]',
    llmBookLabel: '[Reading]',
    ddiaLabel: '[Reviewing]',
    fullstackLabel: '[Completed]',
    loadingDoc: 'Parsing Markdown document...',
    cannotLoadDoc: 'Failed to load article content',
    tocTitle: 'Table of Contents',
    backHome: 'Back to Home',
    viewTimeline: 'View Timeline',
    heat: 'Views',
    uncategorized: 'Uncategorized',
    searchPlaceholder: 'Search title or content...',
    searchPrompt: 'Type keywords to instantly search archive...',
    searchNoResult: 'No relevant articles found',
    searchResultTitle: 'Search results for “{q}”',
    searchLoading: 'Searching full text...',
    searchHitCount: '{n} matching articles',
    publishedAt: 'Published',
    featureTimelineDesc: 'Every post and train of thought, in chronological order',
    featureCategoriesDesc: 'Browse LLM notes, tooling tips and engineering practice',
    featureReadingDesc: 'Books on the desk and reading progress',
    prevPost: 'Previous Post',
    nextPost: 'Next Post',
    lastEditNotice: 'This post was last edited <b>{t}</b>.',
    staleNotice: 'The content is quite old and may no longer apply!',
    wordCountNotice: 'This post has <b>{n}</b> characters, about <b>{t}</b> to read.',
    lengthOkNotice: 'Moderate length, enjoy reading.',
    lengthLongNotice: 'A long read, consider bookmarking it.',
    agoYears: '{n} years ago',
    agoMonths: '{n} months ago',
    agoDays: '{n} days ago',
    agoToday: 'today',
    durSec: '{s} sec',
    durMinSec: '{m} min {s} sec',
    mSearchPlaceholder: 'Search articles...',
    bmBadgeText: 'Basic Memory for Teams is live →',
    bmTitleW1: 'Knowledge',
    bmTitleW2: 'Management.',
    bmTitleSub: 'AI Native.',
    bmLedeText: 'One place for your notes, decisions, and workflows. For you, your AI tools, and your team.',
    bmTryFree: 'Try it free ›',
    bmSeeAction: 'See how it works →'
  }
};

class SakuraApp {
  constructor() {
    this.posts = [];
    this.sakuraCanvas = new SakuraCanvas();
    this.ditherBg = new DitherBackground('bm-dither-canvas');
    this.currentTheme = localStorage.getItem('sakura_theme') || 'bg_0'; // 默认白天模式 (DitherBackground)
    this.currentLang = localStorage.getItem('sakura_site_lang') || 'zh'; // 默认简体中文
    this.heroIndex = 0;
    // 每次載入頁面產生新種子：隨機圖網址每次重新整理都不同，瀏覽器不會沿用快取的同一張圖
    this.imgSeed = Date.now();
    this._searchIndexPromise = null; // 全文索引只建一次，之後重複使用
    this._viewCounts = new Map();     // 路徑 → Promise<string>，同一次載入只向 GoatCounter 查一次
    this._lastTrackedPath = null;     // hashchange 與 popstate 會各觸發一次 handleRoute，用來去重
    this.timelineGraph = null;
    this.heroBgs = [
      'https://imgapi.xl0408.top/index.php?home=home&type=url&itype=image',
      'https://api.1314.cool/bingimg',
      'https://view.lixingyong.com/images/2020/07/23/defc1b6783cd16774900517d3b38ded7.jpg',
      'https://view.lixingyong.com/images/2020/07/23/star02.png'
    ];
  }

  async init() {
    await this.fetchPosts();
    this.setupTheme();
    this.setupHeaderThemeToggle();
    this.setupLanguageSwitch();
    this.applyLanguage(this.currentLang, false);
    this.setupHeroBackground();
    this.setupAnalytics();
    this.setupRouter();
    this.setupHeaderScroll();
    this.setupSearch();
    this.setupBackToTop();
    this.setupMobileNav();
    this.updateActiveNav();
  }

  async fetchPosts() {
    try {
      const res = await fetch('/posts.json');
      this.posts = await res.json();
    } catch (e) {
      console.error('Failed to load posts.json', e);
      this.posts = [];
    }
  }

  // 載入 GoatCounter count.js。hash 路由換頁不會重新載入頁面，所以關掉自動計數（no_onload），
  // 改由 handleRoute() 每次換頁呼叫 trackPageview()。count.js 自己會略過 localhost 與自動化瀏覽器
  setupAnalytics() {
    if (!GOATCOUNTER_CODE) return;
    window.goatcounter = { no_onload: true };
    const script = document.createElement('script');
    script.async = true;
    script.src = GOATCOUNTER_SCRIPT;
    script.integrity = GOATCOUNTER_SRI;
    script.crossOrigin = 'anonymous';
    script.dataset.goatcounter = `${GOATCOUNTER_BASE}/count`;
    // 腳本載入前就已經換過頁（首次進站一定如此）：載入完成後補送目前頁面
    script.addEventListener('load', () => {
      if (this._lastTrackedPath) this.sendPageview(this._lastTrackedPath);
    });
    document.head.appendChild(script);
  }

  trackPageview(path) {
    if (!GOATCOUNTER_CODE || path === this._lastTrackedPath) return;
    this._lastTrackedPath = path;
    this.sendPageview(path);
  }

  sendPageview(path) {
    // count.js 尚未載入（或被廣告阻擋器擋掉）時不送；載入完成會由 setupAnalytics 補送
    if (typeof window.goatcounter?.count !== 'function') return;
    // 網站不會隨換頁更新 document.title，文章頁改送文章標題，後台才分得出是哪篇
    const post = this.posts.find(p => postViewPath(p.id) === path);
    window.goatcounter.count({ path, title: post ? post.title : document.title });
  }

  // 讀取某路徑的瀏覽數，回傳純數字字串；從未被計數的路徑 GoatCounter 回 404，視為 0
  // cache: 'no-store'：GoatCounter 伺服器已快取 4 小時，但回應的 Expires 一律是「請求當下 + 4 小時」，
  // 瀏覽器若再快取一次，伺服器到期後交回的舊值會在瀏覽器多留 4 小時，數字最多落後 8 小時以上
  getViewCount(path) {
    if (!this._viewCounts.has(path)) {
      const url = `${GOATCOUNTER_BASE}/counter/${encodeURIComponent(path)}.json`;
      const promise = fetch(url, { cache: 'no-store' })
        .then(res => {
          if (res.status === 404) return '0';
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          // count 帶千分位（逗號或窄空格，看後台設定），統一成純數字
          return res.json().then(data => String(data.count ?? '0').replace(/\D/g, '') || '0');
        })
        .catch(() => '–'); // 網路錯誤或被阻擋：顯示破折號，不顯示假數字
      this._viewCounts.set(path, promise);
    }
    return this._viewCounts.get(path);
  }

  // 熱度欄位的初始內容：啟用計數時先顯示破折號，等 fillViewCounts() 填入真實數字
  viewCountPlaceholder(post) {
    return GOATCOUNTER_CODE
      ? `<span data-view-path="${escapeHtml(postViewPath(post.id))}">–</span>`
      : `<span>${post.heat}</span>`;
  }

  fillViewCounts(root) {
    if (!GOATCOUNTER_CODE || !root) return;
    root.querySelectorAll('[data-view-path]').forEach(el => {
      this.getViewCount(el.dataset.viewPath).then(count => { el.textContent = count; });
    });
  }

  setupTheme() {
    const gearBtn = document.getElementById('open-skinMenu');
    const skinMenu = document.querySelector('.skin-menu');

    if (gearBtn && skinMenu) {
      gearBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        skinMenu.classList.toggle('show');
      });

      document.addEventListener('click', (e) => {
        if (!skinMenu.contains(e.target) && e.target !== gearBtn) {
          skinMenu.classList.remove('show');
        }
      });
    }

    const skinItems = document.querySelectorAll('.skin-menu .menu-list li');
    skinItems.forEach(li => {
      li.addEventListener('click', () => {
        const themeId = li.id;
        this.applyTheme(themeId);
        if (skinMenu) skinMenu.classList.remove('show');
      });
    });

    this.applyTheme(this.currentTheme);
  }

  setupHeaderThemeToggle() {
    const toggleBtn = document.getElementById('header-theme-toggle');
    if (!toggleBtn) return;

    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      // 在深色模式与白天 Basic Memory 模式间切换
      if (this.currentTheme === 'bg_7') {
        this.applyTheme('bg_0');
      } else {
        this.applyTheme('bg_7');
      }
    });
  }

  applyTheme(themeId) {
    this.currentTheme = themeId;
    localStorage.setItem('sakura_theme', themeId);

    document.body.classList.remove(
      'dark', 'theme-basicmemory', 'theme-sakura', 'theme-grid', 'theme-dots',
      'theme-orange', 'theme-pixiv', 'theme-bing'
    );
    this.sakuraCanvas.stop();

    if (themeId === 'bg_7') {
      document.body.classList.add('dark');
    } else if (themeId === 'bg_0') {
      document.body.classList.add('theme-basicmemory');
    } else if (themeId === 'bg_1') {
      document.body.classList.add('theme-sakura');
      this.sakuraCanvas.start();
    } else if (themeId === 'bg_2') {
      document.body.classList.add('theme-grid');
    } else if (themeId === 'bg_3') {
      document.body.classList.add('theme-dots');
    } else if (themeId === 'bg_4') {
      document.body.classList.add('theme-orange');
    } else if (themeId === 'bg_5') {
      document.body.classList.add('theme-pixiv');
    } else if (themeId === 'bg_6') {
      document.body.classList.add('theme-bing');
    }

    if (this.ditherBg) {
      this.ditherBg.updateTheme();
    }

    const heroHeader = document.querySelector('.headertop');
    if (heroHeader) {
      const isDark = document.body.classList.contains('dark');
      const hash = window.location.hash || '#/';
      const isHome = hash === '#/' || hash === '' || hash === '#';
      heroHeader.style.display = (isDark && isHome) ? 'block' : 'none';
    }

    const themeToggleBtn = document.getElementById('header-theme-toggle');
    if (themeToggleBtn) {
      const isDark = document.body.classList.contains('dark');
      themeToggleBtn.setAttribute('title', isDark ? '切换为白天主题 (Basic Memory)' : '切换为深色模式');
      themeToggleBtn.setAttribute('aria-label', isDark ? '切换为白天主题' : '切换为深色模式');
    }
  }

  setupLanguageSwitch() {
    const box = document.getElementById('menu-item-lang') || document.getElementById('lang-switch-box');
    const trigger = document.getElementById('lang-trigger');
    const options = document.querySelectorAll('.lang-option');

    if (!box || !trigger) return;

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = box.classList.toggle('open');
      trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    document.addEventListener('click', (e) => {
      if (!box.contains(e.target)) {
        box.classList.remove('open');
        trigger.setAttribute('aria-expanded', 'false');
      }
    });

    options.forEach(opt => {
      opt.addEventListener('click', (e) => {
        e.stopPropagation();
        const selectedLang = opt.dataset.lang;
        if (selectedLang && selectedLang !== this.currentLang) {
          this.currentLang = selectedLang;
          localStorage.setItem('sakura_site_lang', selectedLang);
          this.applyLanguage(selectedLang, true);
        }
        box.classList.remove('open');
        trigger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  applyLanguage(lang, shouldReRender = true) {
    this.currentLang = lang;
    const dict = I18N_DICT[lang] || I18N_DICT.zh;

    // 1. 同步激活类状态
    const options = document.querySelectorAll('.lang-option');
    options.forEach(opt => {
      if (opt.dataset.lang === lang) {
        opt.classList.add('active');
      } else {
        opt.classList.remove('active');
      }
    });

    // 2. 更新 HTML 根节点语言标签
    document.documentElement.lang = (lang === 'zh' ? 'zh-CN' : 'en');

    // 3. 更新桌面导航栏菜单文本
    const navMapping = [
      { href: '#/', text: dict.home },
      { href: '#/archives', text: dict.timeline },
      { href: '#/categories', text: dict.categories },
      { href: '#/readinglist', text: dict.readingList },
      { href: 'https://excalidraw.com/', text: dict.excalidraw }
    ];

    navMapping.forEach(item => {
      const links = document.querySelectorAll(`.navbar a[href="${item.href}"], #mo-nav .menu a[href="${item.href}"]`);
      links.forEach(a => {
        const span = a.querySelector('span');
        if (span) {
          span.textContent = item.text;
        } else {
          a.textContent = item.text;
        }
      });
    });

    // 4. 更新搜索框文本与 placeholder
    const searchInputs = document.querySelectorAll('.text-input, .m-search-input');
    searchInputs.forEach(input => {
      input.placeholder = dict.searchPlaceholder;
    });
    const searchMicro = document.querySelector('.js-search .micro');
    if (searchMicro) searchMicro.textContent = dict.searchPrompt;

    // 5. 更新顶部 Hero 按钮悬浮提示
    const preBtn = document.getElementById('bg-pre');
    if (preBtn) preBtn.title = dict.prevBg;
    const nextBtn = document.getElementById('bg-next');
    if (nextBtn) nextBtn.title = dict.nextBg;
    const emailLink = document.querySelector('.top-social_v2 a[href^="mailto:"]');
    if (emailLink) emailLink.title = dict.emailMe;

    // 6. 重绘当前路由视图以实时刷新正文翻译
    if (shouldReRender) {
      this.handleRoute();
    }
  }

  updateActiveNav() {
    const rawHash = window.location.hash || '#/';
    const currentHash = (rawHash === '#' || rawHash === '') ? '#/' : rawHash;
    const links = document.querySelectorAll('.site-top .menu li a');
    links.forEach(a => {
      const href = a.getAttribute('href');
      if (!href || href === 'javascript:void(0);') return;
      const li = a.closest('li');
      if (href === currentHash || (currentHash === '#/' && href === '#/') || (currentHash.startsWith(href) && href !== '#/')) {
        a.classList.add('active');
        if (li) li.classList.add('current-menu-item');
      } else {
        a.classList.remove('active');
        if (li) li.classList.remove('current-menu-item');
      }
    });
  }

  setupHeroBackground() {
    const centerBg = document.getElementById('centerbg');
    const preBtn = document.getElementById('bg-pre');
    const nextBtn = document.getElementById('bg-next');

    const updateBg = () => {
      if (!centerBg) return;
      centerBg.style.backgroundImage = `url(${this.heroBgs[this.heroIndex]})`;
    };

    if (preBtn) {
      preBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.heroIndex = (this.heroIndex - 1 + this.heroBgs.length) % this.heroBgs.length;
        updateBg();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.heroIndex = (this.heroIndex + 1) % this.heroBgs.length;
        updateBg();
      });
    }

    const downBtn = document.querySelector('.headertop-down');
    if (downBtn) {
      downBtn.addEventListener('click', () => {
        const target = document.getElementById('content') || document.getElementById('page');
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }
  }

  setupHeaderScroll() {
    const header = document.querySelector('.site-header');
    const update = () => {
      if (!header) return;
      if (window.scrollY > 20) {
        header.classList.add('yya');
      } else {
        header.classList.remove('yya');
      }
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  setupRouter() {
    window.addEventListener('hashchange', () => this.handleRoute());
    window.addEventListener('popstate', () => this.handleRoute());
    this.handleRoute();
  }

  handleRoute() {
    let hash = (window.location.hash || '').replace(/^#/, '').trim();
    let pathname = (window.location.pathname || '/').trim();

    let route = '/';
    // 优先判定用户显式 hash 意图
    if (window.location.hash) {
      if (!hash || hash === '/' || hash === '#') {
        route = '/';
        // 若此前处于文章页路径（如 /archives/xxx），同步重置浏览器 pathname 为干净的根路径
        if (pathname !== '/' && pathname !== '/index.html') {
          try {
            window.history.replaceState(null, '', '/#/');
          } catch (e) { }
        }
      } else {
        route = hash;
      }
    } else {
      // 无 hash 状态下以 pathname 为准
      if (!pathname || pathname === '/' || pathname === '/index.html') {
        route = '/';
      } else {
        route = pathname;
      }
    }

    const mainContainer = document.getElementById('content');
    const heroHeader = document.querySelector('.headertop');

    if (this.timelineGraph) {
      this.timelineGraph.destroy();
      this.timelineGraph = null;
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.updateActiveNav();

    const isDark = document.body.classList.contains('dark');
    if (route === '/' || route === '') {
      document.body.classList.add('is-home-route');
      if (mainContainer) mainContainer.classList.remove('post-page-content');
      if (heroHeader) heroHeader.style.display = isDark ? 'block' : 'none';
      this.renderHomePage(mainContainer);
    } else if (route.startsWith('/archives/')) {
      document.body.classList.remove('is-home-route');
      const postId = route.replace('/archives/', '').split('?')[0].split('#')[0];
      if (mainContainer) mainContainer.classList.add('post-page-content');
      if (heroHeader) heroHeader.style.display = 'none';
      this.renderPostPage(mainContainer, postId);
    } else if (route === '/archives') {
      document.body.classList.remove('is-home-route');
      if (mainContainer) mainContainer.classList.remove('post-page-content');
      if (heroHeader) heroHeader.style.display = 'none';
      this.renderArchivesPage(mainContainer);
    } else if (route === '/categories') {
      document.body.classList.remove('is-home-route');
      if (mainContainer) mainContainer.classList.remove('post-page-content');
      if (heroHeader) heroHeader.style.display = 'none';
      this.renderCategoriesPage(mainContainer);
    } else if (route.startsWith('/search/')) {
      document.body.classList.remove('is-home-route');
      if (mainContainer) mainContainer.classList.remove('post-page-content');
      if (heroHeader) heroHeader.style.display = 'none';
      let keyword = route.slice('/search/'.length);
      try { keyword = decodeURIComponent(keyword); } catch (e) { /* 保留原字串 */ }
      this.renderSearchPage(mainContainer, keyword);
    } else if (route === '/readinglist') {
      document.body.classList.remove('is-home-route');
      if (mainContainer) mainContainer.classList.remove('post-page-content');
      if (heroHeader) heroHeader.style.display = 'none';
      this.renderReadingListPage(mainContainer);
    } else {
      document.body.classList.add('is-home-route');
      if (mainContainer) mainContainer.classList.remove('post-page-content');
      if (heroHeader) heroHeader.style.display = isDark ? 'block' : 'none';
      this.renderHomePage(mainContainer);
    }

    this.updateNavIndicator(route);

    // 搜尋頁統一記成 /search，不把訪客的搜尋關鍵字送到第三方
    let viewPath = route || '/';
    if (viewPath.startsWith('/archives/')) {
      viewPath = postViewPath(viewPath.replace('/archives/', '').split('?')[0].split('#')[0]);
    } else if (viewPath.startsWith('/search/')) {
      viewPath = '/search';
    }
    this.trackPageview(viewPath);
  }

  updateNavIndicator(route) {
    const navItems = document.querySelectorAll('.navbar ul.menu li');
    navItems.forEach(li => {
      const link = li.querySelector('a');
      if (!link) return;
      const href = link.getAttribute('href') || '';
      if ((route === '/' || route === '') && (href === '#/' || href === '/' || href === '')) {
        li.classList.add('current-menu-item');
      } else if (route === '/archives' && href === '#/archives') {
        li.classList.add('current-menu-item');
      } else if (route === '/categories' && href === '#/categories') {
        li.classList.add('current-menu-item');
      } else if (route === '/readinglist' && href === '#/readinglist') {
        li.classList.add('current-menu-item');
      } else {
        li.classList.remove('current-menu-item');
      }
    });
  }

  renderHomePage(container) {
    if (!container) return;
    const dict = I18N_DICT[this.currentLang] || I18N_DICT.zh;

    const postItemsHtml = this.posts.map((post, idx) => {
      const isLeft = idx % 2 === 1;
      return `
        <article class="post post-list-thumb ${isLeft ? 'post-list-thumb-left' : ''}" itemscope="" itemtype="http://schema.org/BlogPosting">
          <div class="post-thumb">
            <a href="#/archives/${post.id}">
              <img src="${this.coverSrc(post)}" alt="${post.title}" loading="lazy" class="lazyload" onerror="this.src='/assets/images/feature-bg.jpg'" />
            </a>
          </div>
          <div class="post-content-wrap">
            <div class="post-content">
              <div class="post-date">
                <i class="iconfont icon-time"></i><span>${post.date}</span>
              </div>
              <a href="#/archives/${post.id}" class="post-title">
                <h3>${post.title}</h3>
              </a>
              <div class="post-meta">
                <span><i class="iconfont icon-attention"></i>${this.viewCountPlaceholder(post)}</span>
                <span class="comments-number"><i class="iconfont icon-mark"></i><span>${post.comments}</span></span>
                <span><i class="iconfont icon-file"></i><a href="#/categories">${post.category || dict.uncategorized}</a></span>
              </div>
              <div class="float-content">
                <p>${post.summary}</p>
                <div class="post-bottom">
                  <a href="#/archives/${post.id}" class="button-normal"><i class="iconfont icon-caidan"></i></a>
                </div>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');

    // 三張特色卡片：標題固定英文，點擊進入對應頁面；hover 沿用主題 from_left_and_right 效果
    const features = [
      { href: '#/archives', title: 'Timeline', desc: dict.featureTimelineDesc },
      { href: '#/categories', title: 'Categories', desc: dict.featureCategoriesDesc },
      { href: '#/readinglist', title: 'Reading List', desc: dict.featureReadingDesc }
    ];
    const featureHtml = features.map((f, i) => `
        <div class="top-feature-v2">
          <div class="the-feature square from_left_and_right">
            <a href="${f.href}">
              <div class="img">
                <img src="${this.randomImg(901 + i)}" alt="${f.title}" onerror="this.src='/assets/images/feature-bg.jpg'" />
              </div>
              <div class="info">
                <h3><span>${f.title}</span></h3>
                <p><span>${f.desc}</span></p>
              </div>
            </a>
          </div>
        </div>`).join('');

    container.innerHTML = `
      <div class="top-feature">
        <h1 class="fes-title" style="font-family: 'Ubuntu', sans-serif;">
          <i class="fa fa-anchor" aria-hidden="true"></i>
          <span>${dict.serverNotice}</span>
        </h1>
        ${featureHtml}
      </div>
      <div id="primary" class="content-area">
        <main id="main" class="site-main" role="main">
          <h1 class="main-title" style="font-family: 'Ubuntu', sans-serif;">
            <i class="fa fa-envira" aria-hidden="true"></i>
            <span>${dict.discovery}</span>
          </h1>
          ${postItemsHtml}
        </main>
        <div id="pagination">
          <a href="javascript:void(0)" class="i18n">${dict.allLoaded}</a>
        </div>
      </div>
    `;
    this.fillViewCounts(container);
  }

  // 隨機圖：同一服務依 postid 回傳隨機圖片；不同 slot 讓同頁多張圖各自不同，種子讓每次重新整理都換圖
  // 文章封面輸出用：資料裡的 cover 保持原值；隨機圖 API 的網址加上文章 id，
  // 否則多篇文章共用同一個網址時，瀏覽器只請求一次，所有卡片會拿到同一張圖
  coverSrc(post) {
    const cover = post.cover || '';
    if (!cover.includes('imgapi.xl0408.top')) return cover;
    return `${cover}${cover.includes('?') ? '&' : '?'}k=${encodeURIComponent(post.id)}&t=${this.imgSeed}`;
  }

  randomImg(slot) {
    return `https://imgapi.xl0408.top/index.php?postid=${slot}&type=url&itype=image&t=${this.imgSeed}`;
  }

  // 上下篇導覽：posts.json 依新到舊排序，所以 Previous（較舊）是 idx + 1，Next（較新）是 idx - 1
  renderPostNav(postId) {
    const dict = I18N_DICT[this.currentLang] || I18N_DICT.zh;
    const idx = this.posts.findIndex(p => p.id === postId);
    if (idx < 0) return '';
    const older = this.posts[idx + 1];
    const newer = this.posts[idx - 1];
    if (!older && !newer) return '';
    // 只有一側時改為整列寬度，避免半寬卡片旁留空
    const width = (older && newer) ? 'half' : 'full';
    const card = (post, side, label, slot) => `
      <div class="post-nepre ${width} ${side}">
        <a href="#/archives/${post.id}" rel="${side === 'previous' ? 'prev' : 'next'}">
          <div class="background" style="background-image:url('${this.randomImg(slot)}')"></div>
          <span class="label">${label}</span>
          <div class="info"><h3>${escapeHtml(post.title)}</h3><hr></div>
        </a>
      </div>`;
    return `
      <section class="post-squares nextprev">
        ${older ? card(older, 'previous', dict.prevPost, 801) : ''}
        ${newer ? card(newer, 'next', dict.nextPost, 802) : ''}
      </section>`;
  }

  // 文章排版增強：只加 class 與外層容器，不改文字內容；樣式在 blog-enhancements.css「文章排版」段落
  enhanceArticle(root) {
    // 1. 提示框：引用區塊第一行是「**emoji 標題**」時，依 emoji 分類上色
    const calloutTypes = [
      ['⚠️', 'warning'], ['⛔', 'danger'], ['❌', 'danger'], ['ℹ️', 'info'],
      ['💡', 'tip'], ['✅', 'success'], ['📖', 'note'], ['📝', 'note'], ['📌', 'note'], ['❓', 'note']
    ];
    let seenHeading = false;
    for (const el of root.children) {
      if (/^H[1-3]$/.test(el.tagName)) seenHeading = true;
      if (el.tagName !== 'BLOCKQUOTE') continue;
      const title = el.querySelector(':scope > p:first-child > strong:first-child');
      const label = title ? title.textContent.trim() : '';
      const hit = calloutTypes.find(([emoji]) => label.startsWith(emoji));
      if (hit) {
        el.classList.add('callout', `callout-${hit[1]}`);
        title.classList.add('callout-title');
        // 標題後的 <br>（Markdown 換行）改由區塊排版處理，避免多出一行空白
        if (title.nextSibling && title.nextSibling.nodeName === 'BR') title.nextSibling.remove();
      } else if (!seenHeading) {
        // 第一個標題之前的一般引用：當作導言
        el.classList.add('lead');
      }
    }

    // 2. 表格外包容器：窄螢幕可橫向捲動，圓角邊框也畫在容器上
    root.querySelectorAll('table').forEach(table => {
      if (table.parentElement.classList.contains('table-wrap')) return;
      const wrap = document.createElement('div');
      wrap.className = 'table-wrap';
      table.replaceWith(wrap);
      wrap.appendChild(table);
    });

    // 3. 單獨成段的圖片 → <figure>，以 alt 作為圖說
    root.querySelectorAll('p > img:only-child').forEach(img => {
      const p = img.parentElement;
      if (p.textContent.trim()) return;
      const figure = document.createElement('figure');
      figure.className = 'post-figure';
      figure.appendChild(img);
      if (img.alt) {
        const caption = document.createElement('figcaption');
        caption.textContent = img.alt;
        figure.appendChild(caption);
      }
      p.replaceWith(figure);
    });

    // 4. 折疊題目：加 class 套用問答卡片樣式
    root.querySelectorAll('details').forEach(d => d.classList.add('qa'));
  }

  // 文章開頭兩條提示：上次編輯時間（超過一年加註過時警告）、字數與預估閱讀時間；右側 × 可關閉
  insertPostNotices(articleBody, post) {
    const dict = I18N_DICT[this.currentLang] || I18N_DICT.zh;

    // 編輯時間：posts.json 可選填 updated，未填則用發布日期
    const edited = new Date(post.updated || post.date);
    let agoText = '';
    let isStale = false;
    if (!Number.isNaN(edited.getTime())) {
      const days = Math.max(0, Math.floor((Date.now() - edited.getTime()) / 86400000));
      isStale = days >= 365;
      if (days >= 365) agoText = fmt(dict.agoYears, { n: Math.floor(days / 365) });
      else if (days >= 30) agoText = fmt(dict.agoMonths, { n: Math.floor(days / 30) });
      else if (days >= 1) agoText = fmt(dict.agoDays, { n: days });
      else agoText = dict.agoToday;
    }

    // 字數：正文去掉所有空白後的字元數（中英文都以字元計）；閱讀速度約每秒 10 字
    const chars = articleBody.textContent.replace(/\s+/g, '').length;
    const secs = Math.max(1, Math.ceil(chars / 10));
    const durText = secs < 60
      ? fmt(dict.durSec, { s: secs })
      : fmt(dict.durMinSec, { m: Math.floor(secs / 60), s: secs % 60 });
    const lengthTip = secs > 600 ? dict.lengthLongNotice : dict.lengthOkNotice;

    const toasts = [];
    if (agoText) {
      toasts.push(`<div class="last_time content_toast">${fmt(dict.lastEditNotice, { t: agoText })}${isStale ? dict.staleNotice : ''}<i class="fa fa-times" aria-hidden="true"></i></div>`);
    }
    toasts.push(`<div class="word_count content_toast">${fmt(dict.wordCountNotice, { n: chars, t: durText })}${lengthTip}<i class="fa fa-times" aria-hidden="true"></i></div>`);
    articleBody.insertAdjacentHTML('afterbegin', toasts.join(''));

    // 點 × 先播放主題的 hide 收合動畫，結束後移除節點
    articleBody.querySelectorAll('.content_toast > .fa-times').forEach(btn => {
      btn.addEventListener('click', () => {
        const toast = btn.parentElement;
        toast.classList.add('hide');
        toast.addEventListener('animationend', () => toast.remove(), { once: true });
        setTimeout(() => toast.remove(), 700); // 保險：動畫事件未觸發時仍會移除
      });
    });
  }

  async renderPostPage(container, postId) {
    if (!container) return;
    const dict = I18N_DICT[this.currentLang] || I18N_DICT.zh;

    container.classList.add('post-page-content');
    const heroHeader = document.querySelector('.headertop');
    if (heroHeader) heroHeader.style.display = 'none';

    const post = this.posts.find(p => p.id === postId) || {
      id: postId,
      title: dict.loadingDoc,
      date: '',
      category: '',
      heat: 0,
      cover: '/assets/images/feature-bg.jpg',
      file: `/posts/${postId}.md`
    };

    container.innerHTML = `
      <div class="pattern-center single-center no-select">
        <div class="pattern-attachment-img">
          <img src="${this.coverSrc(post)}" alt="${post.title}" onerror="this.src='/assets/images/feature-bg.jpg'" />
        </div>
        <header class="pattern-header single-header">
          <h1 class="entry-title">${post.title}</h1>
          <p class="entry-census">
            <span>
              <a href="#/"><img src="/assets/images/avatar.png" alt="Bingqing" /></a>
            </span>
            <span><a href="#/">Bingqing</a></span>
            <span class="bull">·</span><span>${post.date}</span>
            <span class="bull">·</span><span>${post.category || dict.uncategorized}</span>
            <span class="bull">·</span><span>${dict.heat} ${this.viewCountPlaceholder(post)}</span>
          </p>
        </header>
      </div>
      <div id="primary" class="content-area">
        <main id="main" class="site-main post-detail-main" role="main">
          <div class="post-layout-wrapper">
            <article class="entry-content article-body">
              <div class="loading-spinner"><i class="fa fa-spinner fa-spin"></i> ${dict.loadingDoc}</div>
            </article>
            <aside class="academic-toc-sidebar">
              <nav class="academic-toc-nav" aria-label="${dict.tocTitle}">
                <div id="toc-list" class="academic-toc-list"></div>
              </nav>
            </aside>
          </div>
          ${this.renderPostNav(postId)}
        </main>
      </div>
    `;
    this.fillViewCounts(container);

    try {
      const res = await fetch(post.file);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      const { html, toc } = renderMarkdown(text);

      const articleBody = container.querySelector('.article-body');
      if (articleBody) {
        articleBody.innerHTML = html;
        this.enhanceArticle(articleBody);
        this.insertPostNotices(articleBody, post);
      }

      const tocContainer = container.querySelector('#toc-list');
      const tocSidebar = container.querySelector('.academic-toc-sidebar');
      if (tocContainer) {
        if (!toc || toc.length === 0) {
          if (tocSidebar) tocSidebar.style.display = 'none';
        } else {
          if (tocSidebar) tocSidebar.style.display = 'block';
          const minLevel = Math.min(...toc.map(item => item.level));
          tocContainer.innerHTML = this.buildTocHtml(toc.map(item => ({
            ...item,
            relLevel: Math.max(1, item.level - minLevel + 1),
          })));

          // 绑定点击平滑滚动并避开粘性吸顶导航栏
          const links = tocContainer.querySelectorAll('.toc-item');
          links.forEach(link => {
            link.addEventListener('click', (e) => {
              e.preventDefault();
              const target = document.getElementById(link.dataset.targetId);
              if (target) {
                // 1. 立即激活被点击项（橙色条定位 + 展开所在章节）
                if (this._setTocActive) {
                  this._setTocActive(link.dataset.targetId);
                } else {
                  links.forEach(l => l.classList.remove('is-active-link'));
                  link.classList.add('is-active-link');
                }

                // 2. 锁定 ScrollSpy，避免在平滑滚动过程中被中间路过的标题误判覆盖
                this._isClickScrolling = true;
                if (this._scrollLockTimer) clearTimeout(this._scrollLockTimer);
                this._scrollLockTimer = setTimeout(() => {
                  this._isClickScrolling = false;
                }, 800);

                // 3. 计算目标精确 top，预留 85px 避开粘性吸顶导航
                const targetRect = target.getBoundingClientRect();
                const absoluteTop = targetRect.top + window.scrollY - 85;
                window.scrollTo({ top: Math.max(0, absoluteTop), behavior: 'smooth' });
              }
            });
          });

          // 初始化目录滚动监听 (ScrollSpy)
          this.initTocScrollSpy(container);
        }
      }

      // 初始化正文图片动态交互 (点击灯箱放大)
      this.initImageLightbox(container);
      // 初始化顶部横幅视差动态效果
      this.initBannerParallax();
    } catch (err) {
      console.error(err);
      const articleBody = container.querySelector('.article-body');
      if (articleBody) {
        articleBody.innerHTML = `<div class="error-msg"><p>无法加载文章内容 (${err.message})</p></div>`;
      }
    }
  }

  /**
   * 把扁平的目录项组成嵌套结构：每个标题的下级标题包进 .toc-sublist，
   * 供滚动时折叠/展开（仿 tocbot collapseDepth: 0）。缩进仍由 toc-level-N 控制。
   */
  buildTocHtml(items) {
    let html = '';
    const openLevels = [];
    items.forEach((item, i) => {
      while (openLevels.length && item.relLevel <= openLevels[openLevels.length - 1]) {
        html += '</div></div>';
        openLevels.pop();
      }
      html += `<a href="#${item.id}" class="toc-item toc-level-${item.relLevel}" data-target-id="${item.id}">${item.text}</a>`;
      const next = items[i + 1];
      if (next && next.relLevel > item.relLevel) {
        html += '<div class="toc-sublist is-collapsed"><div class="toc-sublist-inner">';
        openLevels.push(item.relLevel);
      }
    });
    html += '</div></div>'.repeat(openLevels.length);
    return html;
  }

  initTocScrollSpy(container) {
    const headings = Array.from(container.querySelectorAll('.post-heading'));
    const tocItems = Array.from(container.querySelectorAll('.toc-item'));
    this._setTocActive = null;
    if (!headings.length || !tocItems.length) return;

    if (this._tocScrollHandler) {
      window.removeEventListener('scroll', this._tocScrollHandler);
    }
    if (this._tocRevealTimer) clearTimeout(this._tocRevealTimer);

    const tocList = container.querySelector('#toc-list');
    const tocSidebar = container.querySelector('.academic-toc-sidebar');
    const sublists = Array.from(container.querySelectorAll('.toc-sublist'));
    let currentId = null;

    // 目录本身可滚动时（标题多于一屏），让当前项保持在目录可视范围内
    const revealActive = () => {
      const link = tocItems.find(item => item.dataset.targetId === currentId);
      if (!link || !tocSidebar) return;
      if (tocSidebar.scrollHeight <= tocSidebar.clientHeight + 1) return;
      if (getComputedStyle(tocSidebar).position === 'static') return; // 窄屏目录在正文上方，不处理
      const boxRect = tocSidebar.getBoundingClientRect();
      const linkRect = link.getBoundingClientRect();
      const margin = 40;
      if (linkRect.top < boxRect.top + margin || linkRect.bottom > boxRect.bottom - margin) {
        const top = tocSidebar.scrollTop + (linkRect.top - boxRect.top) - tocSidebar.clientHeight / 3;
        tocSidebar.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      }
    };

    // 激活指定标题：高亮该项，只展开其所在分支（祖先 + 自身下级），其余子目录折叠
    this._setTocActive = (activeId) => {
      if (activeId === currentId) return;
      currentId = activeId;
      const activeLink = tocItems.find(item => item.dataset.targetId === activeId);
      tocItems.forEach(item => item.classList.toggle('is-active-link', item === activeLink));

      const keepOpen = new Set();
      if (activeLink) {
        for (let el = activeLink.parentElement; el && el !== tocList; el = el.parentElement) {
          if (el.classList.contains('toc-sublist')) keepOpen.add(el);
        }
        const own = activeLink.nextElementSibling;
        if (own && own.classList.contains('toc-sublist')) keepOpen.add(own);
      }
      sublists.forEach(list => list.classList.toggle('is-collapsed', !keepOpen.has(list)));

      // 等折叠/展开动画（0.3s）结束、目录高度稳定后再校正目录滚动位置
      if (this._tocRevealTimer) clearTimeout(this._tocRevealTimer);
      this._tocRevealTimer = setTimeout(revealActive, 320);
    };

    this._tocScrollHandler = () => {
      // 用户正在点击跳转时，不被 scroll 事件覆盖，确保橙色指示条稳定停留在点击项
      if (this._isClickScrolling) return;

      let activeId = '';

      // 遍历所有标题的视口物理位置：
      // 当标题滚动到距离视口顶部 130px 以内时判定为当前章节
      for (let i = 0; i < headings.length; i++) {
        const h = headings[i];
        const rect = h.getBoundingClientRect();
        if (rect.top <= 130) {
          activeId = h.id;
        } else {
          break;
        }
      }

      // 若未到达任何标题，则默认激活第一个标题
      if (!activeId && headings.length > 0) {
        activeId = headings[0].id;
      }

      this._setTocActive(activeId);
    };

    window.addEventListener('scroll', this._tocScrollHandler, { passive: true });
    // 初始化时执行一次定位；首次定位不播放折叠动画，避免载入时目录闪动
    if (tocList) tocList.classList.add('toc-instant');
    this._tocScrollHandler();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (tocList) tocList.classList.remove('toc-instant');
    }));
  }

  initBannerParallax() {
    if (this._bannerParallaxHandler) {
      window.removeEventListener('scroll', this._bannerParallaxHandler);
    }

    const bannerImg = document.querySelector('.pattern-attachment-img img');
    if (!bannerImg) return;

    this._bannerParallaxHandler = () => {
      const scrollY = window.scrollY;
      if (scrollY < 600) {
        bannerImg.style.transform = `translate3d(0, ${scrollY * 0.22}px, 0) scale(${1 + scrollY * 0.0003})`;
      }
    };

    window.addEventListener('scroll', this._bannerParallaxHandler, { passive: true });
  }

  initImageLightbox(container) {
    let lightbox = document.getElementById('sakura-lightbox');
    if (!lightbox) {
      lightbox = document.createElement('div');
      lightbox.id = 'sakura-lightbox';
      lightbox.className = 'sakura-lightbox';
      lightbox.innerHTML = '<img src="" alt="preview" />';
      document.body.appendChild(lightbox);

      lightbox.addEventListener('click', () => {
        lightbox.classList.remove('active');
      });

      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox.classList.contains('active')) {
          lightbox.classList.remove('active');
        }
      });
    }

    const lightboxImg = lightbox.querySelector('img');
    const images = container.querySelectorAll('.article-body img');
    images.forEach(img => {
      img.addEventListener('click', () => {
        if (lightboxImg) lightboxImg.src = img.src;
        lightbox.classList.add('active');
      });
    });
  }

  renderArchivesPage(container) {
    if (!container) return;
    const dict = I18N_DICT[this.currentLang] || I18N_DICT.zh;

    // 按年月分组 (如 2026-01, 2025-05, 2025-03)
    const groups = {};
    this.posts.forEach(post => {
      const ym = post.date.slice(0, 7);
      if (!groups[ym]) groups[ym] = [];
      groups[ym].push(post);
    });

    const sortedYm = Object.keys(groups).sort().reverse();
    const groupsHtml = sortedYm.map((ym, idx) => {
      const items = groups[ym].map(p => `
        <div class="archive-item-wrapper diy-project-card-wrapper">
          <span class="ar-circle"></span>
          <div class="brick diy-card-brick">
            <a href="#/archives/${p.id}" class="diy-card-inner">
              <span class="post-item-title">${p.title}</span>
              <span class="diy-card-meta-time"><i class="fa fa-clock-o"></i> ${p.date.slice(5)}</span>
            </a>
          </div>
        </div>
      `).join('');

      // 默认最新月份展开，其余月份折叠，点击标题可自由切换
      const isExpanded = idx === 0 ? 'expanded' : '';

      return `
        <div class="archive-title ${isExpanded}" id="arti-${ym}">
          <div class="archive-title-header" title="${dict.toggleTip}">
            <span class="ar-time"><i class="fa fa-calendar-check-o"></i></span>
            <h3>${ym} <i class="fa fa-chevron-right toggle-indicator"></i></h3>
          </div>
          <div class="archives monlist">
            ${items}
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div id="bm-timeline-graph-hero" class="bm-timeline-graph-hero"></div>
      <div id="primary" class="content-area">
        <article class="post-item page">
          <div id="archives-temp">
            <div id="archives-content">
              ${groupsHtml}
            </div>
          </div>
        </article>
      </div>
    `;

    // 实例化 1:1 Basic Memory 拓扑知识图谱
    const graphHero = container.querySelector('#bm-timeline-graph-hero');
    if (graphHero) {
      this.timelineGraph = new TimelineKnowledgeGraph(graphHero, this.posts);
    }

    // 绑定点击月份展开/折叠交互事件
    const headers = container.querySelectorAll('.archive-title-header');
    headers.forEach(header => {
      header.addEventListener('click', (e) => {
        e.preventDefault();
        const parent = header.closest('.archive-title');
        if (parent) {
          parent.classList.toggle('expanded');
        }
      });
    });
  }

  renderCategoriesPage(container) {
    if (!container) return;
    const dict = I18N_DICT[this.currentLang] || I18N_DICT.zh;

    const catMap = {};
    this.posts.forEach(p => {
      const cat = p.category || dict.uncategorized;
      catMap[cat] = (catMap[cat] || 0) + 1;
    });

    const catsHtml = Object.entries(catMap).map(([cat, count]) => `
      <div class="category-chip" data-category="${cat}">
        <span class="cat-name">${cat}</span>
        <span class="cat-count">${count} ${dict.postsUnit}</span>
      </div>
    `).join('');

    container.innerHTML = `
      <div class="category-page-container">
        <div class="pattern-center no-select">
          <div class="pattern-attachment-img">
            <img src="${this.randomImg(902)}" alt="${dict.categoriesTitle}" onerror="this.src='/assets/images/feature-bg.jpg'" />
          </div>
          <header class="pattern-header">
            <h1 class="entry-title">${dict.categoriesTitle}</h1>
          </header>
        </div>
        <div id="primary" class="content-area">
          <div class="category-chips-wrapper">
            ${catsHtml}
          </div>
          <div id="category-posts-container" class="site-main">
            <!-- 筛选结果将注入此处 -->
          </div>
        </div>
      </div>
    `;

    const chips = container.querySelectorAll('.category-chip');
    const resultBox = container.querySelector('#category-posts-container');
    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        chips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        const cat = chip.dataset.category;
        const filtered = this.posts.filter(p => (p.category || dict.uncategorized) === cat);
        resultBox.innerHTML = `
          <h2 class="category-heading"><i class="fa fa-folder-open"></i> ${dict.categoryPrefix}${cat} (${filtered.length})</h2>
          ${filtered.map(p => `
            <div class="brick cat-brick">
              <a href="#/archives/${p.id}">
                <span class="time">${p.date}</span>
                <span class="title">${p.title}</span>
              </a>
            </div>
          `).join('')}
        `;
      });
    });

    if (chips[0]) chips[0].click();
  }

  renderReadingListPage(container) {
    if (!container) return;
    const dict = I18N_DICT[this.currentLang] || I18N_DICT.zh;

    container.innerHTML = `
      <div class="pattern-center no-select">
        <div class="pattern-attachment-img">
          <img src="${this.randomImg(903)}" alt="${dict.readingListTitle}" onerror="this.src='/assets/images/feature-bg.jpg'" />
        </div>
        <header class="pattern-header">
          <h1 class="entry-title">${dict.readingListTitle}</h1>
        </header>
      </div>
      <div id="primary" class="content-area">
        <article class="entry-content reading-list-card">
          <h2> ${dict.readingSectionTitle}</h2>
          <ul>
            <li><strong>《白鲸》 (Moby Dick)</strong> - 赫尔曼·梅尔维尔 著 <span>${dict.mobyDickLabel}</span></li>
            <li><strong>《深度学习与大语言模型》</strong> - Transformer 架构演进与长上下文推理 <span>${dict.llmBookLabel}</span></li>
            <li><strong>《Designing Data-Intensive Applications (DDIA)》</strong> - Martin Kleppmann <span>${dict.ddiaLabel}</span></li>
            <li><strong>《构建高可用全栈系统与微服务》</strong> - 系统架构与实践 <span>${dict.fullstackLabel}</span></li>
          </ul>
        </article>
      </div>
    `;
  }

  // 全文索引：第一次搜尋時才抓取全部 Markdown 並轉成純文字，之後重複使用同一份
  buildSearchIndex() {
    if (!this._searchIndexPromise) {
      this._searchIndexPromise = Promise.all(this.posts.map(async (post) => {
        let text = '';
        try {
          const res = await fetch(post.file);
          if (res.ok) text = stripMarkdown(await res.text());
        } catch (e) { /* 單篇抓取失敗時只用標題與摘要比對 */ }
        return { post, text };
      }));
    }
    return this._searchIndexPromise;
  }

  // 以空白切出多個關鍵字，全部命中才算符合（不分大小寫）；標題命中的排在前面
  async searchPosts(keyword) {
    const terms = keyword.toLowerCase().split(/\s+/).filter(Boolean);
    if (terms.length === 0) return [];
    const index = await this.buildSearchIndex();
    const results = [];
    for (const { post, text } of index) {
      const meta = [post.title, post.summary, post.category].filter(Boolean).join(' ');
      const haystack = (meta + ' ' + text).toLowerCase();
      if (!terms.every(t => haystack.includes(t))) continue;
      const titleHits = terms.filter(t => post.title.toLowerCase().includes(t)).length;
      results.push({ post, score: titleHits, snippet: this.makeSnippet(text, terms) });
    }
    // 分數相同時維持 posts.json 的新到舊順序（Array.sort 為穩定排序）
    return results.sort((a, b) => b.score - a.score);
  }

  // 取第一個命中位置前後各約 40 字作為摘錄，並以 <mark> 標示關鍵字（先跳脫再標示，避免 XSS）
  makeSnippet(text, terms) {
    const lower = text.toLowerCase();
    const pos = terms.map(t => lower.indexOf(t)).filter(i => i >= 0).sort((a, b) => a - b)[0];
    if (pos === undefined) return '';
    const start = Math.max(0, pos - 40);
    const end = Math.min(text.length, pos + 60);
    let html = escapeHtml(text.slice(start, end));
    const pattern = new RegExp(terms.map(t => escapeRegExp(escapeHtml(t))).join('|'), 'gi');
    html = html.replace(pattern, m => `<mark>${m}</mark>`);
    return (start > 0 ? '…' : '') + html + (end < text.length ? '…' : '');
  }

  // 搜尋結果頁：版面對齊參考站（圓形縮圖、標題、發布日期、摘要），另加命中摘錄
  async renderSearchPage(container, keyword) {
    if (!container) return;
    const dict = I18N_DICT[this.currentLang] || I18N_DICT.zh;
    const safeKeyword = escapeHtml(keyword);
    container.innerHTML = `
      <div class="search-page">
        <header class="search-page-header">
          <h1 class="cat-title">${fmt(dict.searchResultTitle, { q: safeKeyword })}</h1>
          <p class="search-page-count">${dict.searchLoading}</p>
        </header>
        <div class="search-page-list"></div>
      </div>`;

    const results = await this.searchPosts(keyword);
    // 等待期間使用者可能已切到別頁，此時不覆寫畫面
    if (!container.querySelector('.search-page-list')) return;
    container.querySelector('.search-page-count').textContent =
      results.length ? fmt(dict.searchHitCount, { n: results.length }) : dict.searchNoResult;
    container.querySelector('.search-page-list').innerHTML = results.map(({ post, snippet }) => `
      <article class="post post-list">
        <div class="post-entry">
          <div class="feature">
            <a href="#/archives/${post.id}">
              <div class="overlay"><i class="iconfont icon-text"></i></div>
              <img src="${this.coverSrc(post)}" alt="${escapeHtml(post.title)}" loading="lazy" onerror="this.src='/assets/images/feature-bg.jpg'" />
            </a>
          </div>
          <h1 class="entry-title"><a href="#/archives/${post.id}">${escapeHtml(post.title)}</a></h1>
          <div class="p-time"><i class="iconfont icon-time"></i><span>${dict.publishedAt} ${post.date}</span></div>
          <p>${escapeHtml(post.summary || '')}</p>
          ${snippet ? `<p class="search-snippet">${snippet}</p>` : ''}
          <footer class="entry-footer">
            <div class="post-more"><a href="#/archives/${post.id}"><i class="iconfont icon-caidan"></i></a></div>
          </footer>
        </div>
        <hr>
      </article>`).join('');
  }

  setupSearch() {
    const searchToggles = document.querySelectorAll('.js-toggle-search');
    const searchForm = document.querySelector('.js-search');
    const searchInput = document.querySelector('.js-search input');
    const closeBtn = document.querySelector('.search_close');

    if (!searchForm || !searchInput) return;

    searchToggles.forEach(btn => {
      btn.addEventListener('click', () => {
        searchForm.classList.add('is-visible');
        searchInput.focus();
      });
    });

    const closeSearch = () => {
      searchForm.classList.remove('is-visible');
      searchInput.value = '';
      const resultBox = document.getElementById('search-results');
      if (resultBox) resultBox.innerHTML = '';
    };

    if (closeBtn) closeBtn.addEventListener('click', closeSearch);

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && searchForm.classList.contains('is-visible')) {
        closeSearch();
      }
    });

    let resultBox = document.getElementById('search-results');
    if (!resultBox) {
      resultBox = document.createElement('div');
      resultBox.id = 'search-results';
      resultBox.className = 'search-results-box';
      searchForm.querySelector('.search-form__inner').appendChild(resultBox);
    }

    // 即時結果：全文比對；用遞增序號丟棄較慢返回的舊查詢，避免結果閃回
    let querySeq = 0;
    searchInput.addEventListener('input', async () => {
      const dict = I18N_DICT[this.currentLang] || I18N_DICT.zh;
      const q = searchInput.value.trim();
      const seq = ++querySeq;
      if (!q) {
        resultBox.innerHTML = '';
        return;
      }
      const results = await this.searchPosts(q);
      if (seq !== querySeq) return;

      if (results.length === 0) {
        resultBox.innerHTML = `<div class="no-result">${dict.searchNoResult}</div>`;
      } else {
        resultBox.innerHTML = results.map(({ post, snippet }) => `
          <a class="search-item" href="#/archives/${post.id}">
            <h4 class="search-item-title">${escapeHtml(post.title)}</h4>
            <p class="search-item-summary">${snippet || escapeHtml(post.summary || '')}</p>
            <span class="search-item-date">${post.date} · ${escapeHtml(post.category || '')}</span>
          </a>
        `).join('');
      }
    });

    // 點選即時結果：跳轉後關閉浮層
    resultBox.addEventListener('click', (e) => {
      if (e.target.closest('.search-item')) closeSearch();
    });

    // 按 Enter：與參考站一致，進入完整的搜尋結果頁
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = searchInput.value.trim();
      if (!q) return;
      closeSearch();
      window.location.hash = `#/search/${encodeURIComponent(q)}`;
    });

    // 搜尋框一打開就先在背景建索引，使用者輸入時通常已就緒
    searchToggles.forEach(btn => btn.addEventListener('click', () => this.buildSearchIndex()));
  }

  setupBackToTop() {
    const topBtn = document.querySelector('.m-cd-top') || document.querySelector('.cd-top');
    if (!topBtn) return;
    window.addEventListener('scroll', () => {
      if (window.scrollY > 400) {
        topBtn.style.display = 'block';
      } else {
        topBtn.style.display = 'none';
      }
    });

    topBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  setupMobileNav() {
    const openNav = document.querySelector('.openNav');
    const toggle = openNav && openNav.querySelector('.iconflat');
    const moNav = document.getElementById('mo-nav');
    const main = document.getElementById('main-container');
    if (!openNav || !toggle || !moNav || !main) return;

    // 主題 CSS 已定義三者的 .open 狀態：抽屜展開、內容區右移 250px 並加遮罩、「三」變成「×」
    const targets = [moNav, openNav, main];
    let savedScrollY = 0;
    const isOpen = () => moNav.classList.contains('open');

    const open = () => {
      // 開啟時內容區改為 position: fixed，先記住捲動位置，用 top 負值維持畫面不跳回頂部
      savedScrollY = window.scrollY;
      main.style.top = `-${savedScrollY}px`;
      targets.forEach(el => el.classList.add('open'));
    };
    const close = () => {
      if (!isOpen()) return;
      targets.forEach(el => el.classList.remove('open'));
      main.style.top = '';
      window.scrollTo(0, savedScrollY);
    };

    // 只有「三」這個按鈕能開關抽屜；「Hi, Bingqing」只是回首頁的連結
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      isOpen() ? close() : open();
    });

    // 抽屜開啟時，點內容區任何地方（遮罩）只負責收回，不觸發底下的連結
    main.addEventListener('click', (e) => {
      if (!isOpen() || toggle.contains(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
      close();
    }, true);

    // 抽屜內的連結（首頁、時間線、分類、閱讀清單）與搜尋框：點完即收回
    moNav.addEventListener('click', (e) => {
      if (e.target.closest('a[href], .m-search-input')) close();
    });

    // 路由切換（例如瀏覽器返回鍵）時也確保收回
    window.addEventListener('hashchange', close);
  }
}

const boot = () => {
  const app = new SakuraApp();
  app.init();
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
