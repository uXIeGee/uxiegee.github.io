import { renderMarkdown } from './markdown.js';
import { SakuraCanvas } from './sakura-canvas.js';
import { DitherBackground } from './dither-background.js';
import { TimelineKnowledgeGraph } from './timeline-graph.js';

const I18N_DICT = {
  zh: {
    home: '首頁',
    timeline: '時間線',
    categories: '分類',
    readingList: '閱讀清單',
    memos: '記事板',
    excalidraw: '繪圖板',
    tools: '工具板',
    prevBg: '上一張背景圖',
    nextBg: '下一張背景圖',
    emailMe: '寄信給我',
    topicsTitle: '主題',
    featuredLlmTitle: '大型語言模型',
    featuredLlmDesc: 'LLM 原理、架構演進與 Vibe Coding 原型實作',
    featuredToolsTitle: '工具與效率技巧',
    featuredToolsDesc: 'Obsidian 外掛客製、封包擷取同步與視覺化',
    featuredArchiveTitle: '技術歸檔',
    featuredArchiveDesc: '依月份瀏覽所有文章',
    discovery: '最新文章',
    allLoaded: '共 {n} 篇，已全部顯示',
    readMore: '閱讀全文',
    latestBadge: '最新',
    timelineTitle: '時間線',
    toggleTip: '點擊展開或收合該月份文章',
    categoriesTitle: '文章分類',
    postsUnit: '篇',
    categoryPrefix: '分類：',
    readingListTitle: '閱讀清單',
    readingSectionTitle: '正在研讀與思考',
    mobyDickLabel: '[沉思中]',
    llmBookLabel: '[研讀中]',
    ddiaLabel: '[複習中]',
    fullstackLabel: '[已完成]',
    loadingDoc: '正在解析 Markdown 文件',
    cannotLoadDoc: '無法載入文章內容',
    tocTitle: '文章目錄',
    backHome: '返回首頁',
    viewTimeline: '查看時間線',
    heat: '瀏覽',
    uncategorized: '未分類',
    searchPlaceholder: '搜尋標題或內容',
    searchPrompt: '輸入關鍵字即時搜尋文章',
    searchNoResult: '找不到相關文章',
    mSearchPlaceholder: '搜尋文章',
    openMenu: '開啟選單',
    searchLabel: '搜尋文章',
    toDark: '切換為深色模式',
    toLight: '切換為淺色模式',
    bmBadgeText: 'Basic Memory 知識協作空間已上線 →',
    bmTitleW1: 'Knowledge',
    bmTitleW2: 'Management.',
    bmTitleSub: 'AI Native.',
    bmLedeText: '沉澱你的筆記、決策與工作流程，支援你、你的 AI 工具與整個團隊。',
    bmTryFree: '立即體驗 ›',
    bmSeeAction: '查看運作方式 →'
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
    topicsTitle: 'Topics',
    featuredLlmTitle: 'Large Language Models',
    featuredLlmDesc: 'LLM foundations, architecture & Vibe Coding practices',
    featuredToolsTitle: 'Productivity & Tooling',
    featuredToolsDesc: 'Obsidian plugins, packet capture sync & visualization',
    featuredArchiveTitle: 'Technical Archives',
    featuredArchiveDesc: 'Browse every post by month',
    discovery: 'Latest posts',
    allLoaded: '{n} posts, all shown',
    readMore: 'Read post',
    latestBadge: 'Latest',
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
    mSearchPlaceholder: 'Search posts',
    openMenu: 'Open menu',
    searchLabel: 'Search posts',
    toDark: 'Switch to dark mode',
    toLight: 'Switch to light mode',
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
    this.setupRouter();
    this.setupHeaderScroll();
    this.setupSearch();
    this.setupBackToTop();
    this.setupMobileNav();
    this.setupKeyboardButtons();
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
      // 「減少動態效果」開啟時不播放飄落花瓣
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.sakuraCanvas.start();
      }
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
      const dict = I18N_DICT[this.currentLang] || I18N_DICT.zh;
      const label = isDark ? dict.toLight : dict.toDark;
      themeToggleBtn.setAttribute('title', label);
      themeToggleBtn.setAttribute('aria-label', label);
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
    document.documentElement.lang = (lang === 'zh' ? 'zh-TW' : 'en');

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

    // 5b. 只有圖示的按鈕需要可讀名稱，讀螢幕軟體與 tooltip 才知道它做什麼
    const searchBtn = document.querySelector('.site-top-actions .searchbox');
    if (searchBtn) {
      searchBtn.setAttribute('aria-label', dict.searchLabel);
      searchBtn.title = dict.searchLabel;
    }
    const menuBtn = document.querySelector('.openNav');
    if (menuBtn) menuBtn.setAttribute('aria-label', dict.openMenu);
    const themeBtn = document.getElementById('header-theme-toggle');
    if (themeBtn) {
      const label = document.body.classList.contains('dark') ? dict.toLight : dict.toDark;
      themeBtn.setAttribute('aria-label', label);
      themeBtn.title = label;
    }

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
    } else if (route === '/categories' || route.startsWith('/categories/')) {
      document.body.classList.remove('is-home-route');
      if (mainContainer) mainContainer.classList.remove('post-page-content');
      if (heroHeader) heroHeader.style.display = 'none';
      // 首頁主題卡會帶分類名稱進來（#/categories/语言模型），用來預選對應分類
      const presetCat = route.startsWith('/categories/')
        ? decodeURIComponent(route.slice('/categories/'.length))
        : '';
      this.renderCategoriesPage(mainContainer, presetCat);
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
      } else if (route.startsWith('/categories') && href === '#/categories') {
        li.classList.add('current-menu-item');
      } else if (route === '/readinglist' && href === '#/readinglist') {
        li.classList.add('current-menu-item');
      } else {
        li.classList.remove('current-menu-item');
      }
    });
  }

  // 分類名稱（posts.json 內的資料值）對應到主題卡的配色代號；新增分類時在這裡補一行
  static TOPIC_KEYS = { '语言模型': 'llm', '工具技巧': 'tools' };

  // 以程式產生的封面：分類名＋流水號，不依賴外部圖床，也不會因圖片失效留白
  renderCover(post, number) {
    const topic = SakuraApp.TOPIC_KEYS[post.category] || 'other';
    return `
      <div class="post-cover" data-topic="${topic}" aria-hidden="true">
        <span class="post-cover-cat">${post.category || ''}</span>
        <span class="post-cover-no">No.${String(number).padStart(2, '0')}</span>
      </div>
    `;
  }

  renderHomePage(container) {
    if (!container) return;
    const dict = I18N_DICT[this.currentLang] || I18N_DICT.zh;
    const total = this.posts.length;
    const countOf = (cat) => this.posts.filter(p => p.category === cat).length;

    // 主題卡：名稱與篇數常駐顯示，連結帶分類名稱，讓分類頁預選對應分類
    const topics = [
      { key: 'llm', href: '#/categories/' + encodeURIComponent('语言模型'), title: dict.featuredLlmTitle, desc: dict.featuredLlmDesc, count: countOf('语言模型') },
      { key: 'tools', href: '#/categories/' + encodeURIComponent('工具技巧'), title: dict.featuredToolsTitle, desc: dict.featuredToolsDesc, count: countOf('工具技巧') },
      { key: 'archive', href: '#/archives', title: dict.featuredArchiveTitle, desc: dict.featuredArchiveDesc, count: total }
    ];
    const topicsHtml = topics.map(t => `
      <a class="topic-tile" data-topic="${t.key}" href="${t.href}">
        <span class="topic-name">${t.title}</span>
        <span class="topic-desc">${t.desc}</span>
        <span class="topic-count">${t.count} ${dict.postsUnit}</span>
      </a>
    `).join('');

    // posts.json 依日期新到舊排列：第一篇當精選，其餘用緊湊列表
    // 流水號用「總數 - 索引」，讓最舊的一篇是 No.01
    const [latest, ...rest] = this.posts;
    const metaHtml = (post) => `
      <span class="post-meta-cat">${post.category || dict.uncategorized}</span>
      <span class="post-meta-sep" aria-hidden="true">·</span>
      <span class="post-meta-views">${dict.heat} ${post.heat}</span>
    `;

    const featureHtml = latest ? `
      <article class="post-feature" itemscope="" itemtype="http://schema.org/BlogPosting">
        <a class="post-feature-cover" href="#/archives/${latest.id}" tabindex="-1" aria-hidden="true">
          ${this.renderCover(latest, total)}
        </a>
        <div class="post-feature-body">
          <p class="post-feature-kicker"><span class="post-badge">${dict.latestBadge}</span><time datetime="${latest.date}">${latest.date}</time></p>
          <h3 class="post-feature-title"><a href="#/archives/${latest.id}">${latest.title}</a></h3>
          <p class="post-feature-summary">${latest.summary}</p>
          <p class="post-meta">${metaHtml(latest)}</p>
          <a class="post-read-more" href="#/archives/${latest.id}" aria-label="${dict.readMore}：${latest.title}">${dict.readMore} <span aria-hidden="true">→</span></a>
        </div>
      </article>
    ` : '';

    const rowsHtml = rest.map((post, idx) => `
      <li>
        <article class="post-row" itemscope="" itemtype="http://schema.org/BlogPosting">
          <time class="post-row-date" datetime="${post.date}">${post.date}</time>
          <div class="post-row-main">
            <h3 class="post-row-title"><a href="#/archives/${post.id}">${post.title}</a></h3>
            <p class="post-row-summary">${post.summary}</p>
            <p class="post-meta">${metaHtml(post)}</p>
          </div>
          <span class="post-row-no" aria-hidden="true">No.${String(total - 1 - idx).padStart(2, '0')}</span>
        </article>
      </li>
    `).join('');

    container.innerHTML = `
      <h1 class="visually-hidden">Bingqing 的部落格</h1>
      <section class="home-topics" aria-labelledby="home-topics-title">
        <h2 class="home-section-title" id="home-topics-title">${dict.topicsTitle}</h2>
        <div class="topic-grid">${topicsHtml}</div>
      </section>
      <div id="primary" class="content-area home-feed">
        <main id="main" class="site-main" role="main" aria-labelledby="home-feed-title">
          <h2 class="home-section-title" id="home-feed-title">${dict.discovery}</h2>
          ${featureHtml}
          <ol class="post-rows">${rowsHtml}</ol>
        </main>
        <p class="feed-end">${dict.allLoaded.replace('{n}', total)}</p>
      </div>
    `;
  }

  async renderPostPage(container, postId) {
    if (!container) return;
    const dict = I18N_DICT[this.currentLang] || I18N_DICT.zh;

    container.classList.add('post-page-content');
    const heroHeader = document.querySelector('.headertop');
    if (heroHeader) heroHeader.style.display = 'none';

    const post = this.posts.find(p => p.id === postId) || {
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
          <img src="${post.cover || '/assets/images/feature-bg.jpg'}" alt="${post.title}" onerror="this.src='/assets/images/feature-bg.jpg'" />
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
            <span class="bull">·</span><span>${dict.heat} ${post.heat}</span>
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
          <div class="post-footer-nav">
            <a href="#/" class="back-link"><i class="fa fa-arrow-left"></i> ${dict.backHome}</a>
            <a href="#/archives" class="back-link">${dict.viewTimeline} <i class="fa fa-arrow-right"></i></a>
          </div>
        </main>
      </div>
    `;

    try {
      const res = await fetch(post.file);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      const { html, toc } = renderMarkdown(text);

      const articleBody = container.querySelector('.article-body');
      if (articleBody) articleBody.innerHTML = html;

      const tocContainer = container.querySelector('#toc-list');
      const tocSidebar = container.querySelector('.academic-toc-sidebar');
      if (tocContainer) {
        if (!toc || toc.length === 0) {
          if (tocSidebar) tocSidebar.style.display = 'none';
        } else {
          if (tocSidebar) tocSidebar.style.display = 'block';
          const minLevel = Math.min(...toc.map(item => item.level));
          tocContainer.innerHTML = toc.map(item => {
            const relLevel = Math.max(1, item.level - minLevel + 1);
            return `<a href="#${item.id}" class="toc-item toc-level-${relLevel}" data-target-id="${item.id}">${item.text}</a>`;
          }).join('');

          // 绑定点击平滑滚动并避开粘性吸顶导航栏
          const links = tocContainer.querySelectorAll('.toc-item');
          links.forEach(link => {
            link.addEventListener('click', (e) => {
              e.preventDefault();
              const target = document.getElementById(link.dataset.targetId);
              if (target) {
                // 1. 立即给当前点击项添加 is-active-link，使橙色条立刻准确定位到被点击项
                links.forEach(l => l.classList.remove('is-active-link'));
                link.classList.add('is-active-link');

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
        articleBody.innerHTML = `<div class="error-msg"><p>${dict.cannotLoadDoc} (${err.message})</p></div>`;
      }
    }
  }

  initTocScrollSpy(container) {
    const headings = Array.from(container.querySelectorAll('.post-heading'));
    const tocItems = Array.from(container.querySelectorAll('.toc-item'));
    if (!headings.length || !tocItems.length) return;

    if (this._tocScrollHandler) {
      window.removeEventListener('scroll', this._tocScrollHandler);
    }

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

      tocItems.forEach(item => {
        if (item.dataset.targetId === activeId) {
          item.classList.add('is-active-link');
        } else {
          item.classList.remove('is-active-link');
        }
      });
    };

    window.addEventListener('scroll', this._tocScrollHandler, { passive: true });
    // 初始化时执行一次定位
    this._tocScrollHandler();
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

  renderCategoriesPage(container, presetCat = '') {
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
            <img src="/assets/images/feature-bg.jpg" alt="${dict.categoriesTitle}" />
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

    // 有指定分類就選它，找不到（或沒指定）才退回第一個
    const preset = [...chips].find(c => c.dataset.category === presetCat);
    (preset || chips[0])?.click();
  }

  renderReadingListPage(container) {
    if (!container) return;
    const dict = I18N_DICT[this.currentLang] || I18N_DICT.zh;

    container.innerHTML = `
      <div class="pattern-center no-select">
        <div class="pattern-attachment-img">
          <img src="/assets/images/feature-bg.jpg" alt="${dict.readingListTitle}" />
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

    searchInput.addEventListener('input', () => {
      const dict = I18N_DICT[this.currentLang] || I18N_DICT.zh;
      const q = searchInput.value.trim().toLowerCase();
      if (!q) {
        resultBox.innerHTML = '';
        return;
      }
      const matches = this.posts.filter(p =>
        p.title.toLowerCase().includes(q) ||
        (p.summary && p.summary.toLowerCase().includes(q)) ||
        (p.category && p.category.toLowerCase().includes(q))
      );

      if (matches.length === 0) {
        resultBox.innerHTML = `<div class="no-result">${dict.searchNoResult}</div>`;
      } else {
        resultBox.innerHTML = matches.map(m => `
          <div class="search-item" onclick="window.location.hash='#/archives/${m.id}'; document.querySelector('.search_close').click();">
            <h4 class="search-item-title">${m.title}</h4>
            <p class="search-item-summary">${m.summary}</p>
            <span class="search-item-date">${m.date} · ${m.category}</span>
          </div>
        `).join('');
      }
    });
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
    const openBtn = document.querySelector('.openNav');
    const moNav = document.getElementById('mo-nav');
    if (openBtn && moNav) {
      // aria-expanded 跟著抽屜開關同步，讀螢幕軟體才知道選單目前狀態
      const setOpen = (isOpen) => {
        moNav.classList.toggle('open', isOpen);
        openBtn.classList.toggle('open', isOpen);
        openBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      };
      openBtn.addEventListener('click', () => {
        setOpen(!moNav.classList.contains('open'));
      });
      document.addEventListener('click', (e) => {
        if (!moNav.contains(e.target) && !openBtn.contains(e.target)) {
          setOpen(false);
        }
      });
      // 點選抽屜內的連結後收起抽屜，否則換頁後選單仍蓋在內容上
      moNav.querySelectorAll('.menu a').forEach(a => {
        a.addEventListener('click', () => setOpen(false));
      });
    }
  }

  // 用 div[role=button] 做的按鈕預設不吃鍵盤，補上 Enter / 空白鍵觸發 click
  setupKeyboardButtons() {
    document.addEventListener('keydown', (e) => {
      const el = e.target;
      if (!(el instanceof HTMLElement)) return;
      if (el.getAttribute('role') !== 'button' || el.tagName === 'BUTTON' || el.tagName === 'A') return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        el.click();
      }
    });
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
