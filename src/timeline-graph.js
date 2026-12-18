/**
 * 1:1 Basic Memory 知识图谱网络拓扑 (Timeline Knowledge Graph)
 * - 镜像复刻 Basic Memory (https://basicmemory.com/) 核心知识星图
 * - 9 个钴蓝核心节点 (对应博文标题与发布时间)
 * - 35 条相互交织的关系连线 (Relations)
 * - 支持 2D 有机浮动呼吸 / 3D 空间球形投影旋转
 * - 悬浮高亮聚光、全量元数据 Tooltip、点击直达文章详情页
 */

export class TimelineKnowledgeGraph {
  constructor(container, posts = []) {
    this.container = container;
    this.posts = posts;
    this.is3D = false;
    this.animId = null;
    this.time = 0;
    this.hoveredNodeIndex = -1;
    this.isDragging = false;
    this.lastMousePos = { x: 0, y: 0 };
    this.rotation = { x: 0.15, y: 0.2 };
    this.targetRotation = { x: 0.15, y: 0.2 };
    this.rotVelocity = { x: 0, y: 0.003 };

    this.initDOM();
    this.initData();
    this.setupEvents();
    this.startAnimation();
  }

  initDOM() {
    this.container.innerHTML = `
      <div class="bm-graph-hero-section no-select">
        <div class="bm-graph-container" id="bm-graph-container">
          <div class="bm-graph-box">
            <canvas id="bm-timeline-canvas" class="bm-timeline-canvas"></canvas>
            <div class="bm-graph-tooltip" id="bm-graph-tooltip"></div>
          </div>
          <div class="bm-graph-meta-row">
            <p class="bm-graph-meta-text" id="bm-graph-meta-text">9 notes · 35 relations</p>
            <div class="bm-graph-toggle-pill" role="tablist">
              <button type="button" class="bm-pill-btn active" id="bm-btn-2d" data-mode="2d">2D</button>
              <button type="button" class="bm-pill-btn" id="bm-btn-3d" data-mode="3d">3D</button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.canvas = this.container.querySelector('#bm-timeline-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.tooltip = this.container.querySelector('#bm-graph-tooltip');
    this.box = this.container.querySelector('.bm-graph-box');
    this.btn2D = this.container.querySelector('#bm-btn-2d');
    this.btn3D = this.container.querySelector('#bm-btn-3d');
    this.metaText = this.container.querySelector('#bm-graph-meta-text');
  }

  initData() {
    // 镜像图 3 的 9 个基准拓扑分布点
    const layout2D = [
      { u: 0.42, v: 0.13, r: 15 }, // 0: Top Center (Get Started)
      { u: 0.51, v: 0.30, r: 15 }, // 1: Upper Mid (Markdown)
      { u: 0.70, v: 0.28, r: 15 }, // 2: Top Right (Help)
      { u: 0.30, v: 0.39, r: 15 }, // 3: Mid Left (Semantic Memory)
      { u: 0.52, v: 0.51, r: 15 }, // 4: Center (The Toolbox)
      { u: 0.72, v: 0.54, r: 24 }, // 5: Mid Right (Featured Big Node, Getting Started)
      { u: 0.31, v: 0.60, r: 15 }, // 6: Lower Left (Welcome)
      { u: 0.44, v: 0.76, r: 15 }, // 7: Bottom Mid-Left (Import & Sync)
      { u: 0.63, v: 0.76, r: 15 }  // 8: Bottom Mid-Right (Structure)
    ];

    // 对应 3D 球坐标分布 (球半径 R ~ 180)
    const sphereR = 190;
    const layout3D = [
      { x: -20,  y: -140, z: 100 },
      { x: 10,   y: -70,  z: 160 },
      { x: 130,  y: -80,  z: 100 },
      { x: -140, y: -30,  z: 110 },
      { x: 10,   y: 10,   z: 180 },
      { x: 150,  y: 20,   z: 90 },
      { x: -130, y: 70,   z: 100 },
      { x: -40,  y: 130,  z: 110 },
      { x: 90,   y: 130,  z: 110 }
    ];

    this.nodes = layout2D.map((pos, idx) => {
      const p = this.posts[idx % this.posts.length] || {
        id: `post-${idx}`,
        title: `文章笔记 ${idx + 1}`,
        date: `2026-0${idx + 1}-01`,
        summary: '知识图谱节点文章'
      };

      // 提取精炼显示标题与日期（优先去除冗余长后缀/前缀，保持图谱排版美观度）
      let rawTitle = p.title || '';
      let displayTitle = rawTitle
        .replace(/安卓手机抓包解决.*?(微信读书同步失败)/, '$1')
        .replace(/-DataWhale.*/, '')
        .replace(/_DataWhale.*/, '')
        .replace(/_VibeCoding.*/, '')
        .replace(/核心技术拆解与对比/, '')
        .replace(/下载至本地运行记录/, '本地运行')
        .replace(/及新型架构/, '及新架构')
        .replace(/及配置/, '')
        .trim();
      if (displayTitle.length > 11) {
        displayTitle = displayTitle.slice(0, 10) + '…';
      }

      return {
        id: p.id,
        fullTitle: p.title,
        displayTitle: displayTitle,
        date: p.date || '2026-10-01',
        summary: p.summary || '',
        u: pos.u,
        v: pos.v,
        baseRadius: pos.r,
        radius: pos.r,
        x3d: layout3D[idx].x,
        y3d: layout3D[idx].y,
        z3d: layout3D[idx].z,
        currX: 0,
        currY: 0,
        currZ: 0,
        currR: pos.r
      };
    });

    // 建立 35 条相互交织的拓扑连线 (图 3 标准)
    this.edges = [];
    const n = this.nodes.length;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        // 9 个节点共 36 对可能连接，去掉 1 条即为精确的 35 relations
        if (!(i === 0 && j === 8)) {
          this.edges.push([i, j]);
        }
      }
    }

    if (this.metaText) {
      this.metaText.textContent = `${this.nodes.length} notes · ${this.edges.length} relations`;
    }

    this.resizeCanvas();
    requestAnimationFrame(() => this.resizeCanvas());
  }

  resizeCanvas() {
    if (!this.box || !this.canvas) return;
    const rect = this.box.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    this.width = rect.width || 680;
    this.height = rect.height || 480;

    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;

    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setupEvents() {
    window.addEventListener('resize', this.onResize = () => this.resizeCanvas());

    this.btn2D.addEventListener('click', () => this.setMode(false));
    this.btn3D.addEventListener('click', () => this.setMode(true));

    this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
    this.canvas.addEventListener('mouseleave', () => this.onMouseLeave());
    this.canvas.addEventListener('click', (e) => this.onClick(e));

    // 3D 鼠标拖拽交互
    this.canvas.addEventListener('mousedown', (e) => {
      if (!this.is3D) return;
      this.isDragging = true;
      this.lastMousePos = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('mouseup', () => {
      this.isDragging = false;
    });

    window.addEventListener('mousemove', (e) => {
      if (this.is3D && this.isDragging) {
        const dx = e.clientX - this.lastMousePos.x;
        const dy = e.clientY - this.lastMousePos.y;
        this.targetRotation.y += dx * 0.008;
        this.targetRotation.x += dy * 0.008;
        this.lastMousePos = { x: e.clientX, y: e.clientY };
      }
    });
  }

  setMode(is3D) {
    this.is3D = is3D;
    if (this.btn2D && this.btn3D) {
      if (is3D) {
        this.btn3D.classList.add('active');
        this.btn2D.classList.remove('active');
      } else {
        this.btn2D.classList.add('active');
        this.btn3D.classList.remove('active');
      }
    }
    this.hideTooltip();
  }

  onMouseMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    let foundIdx = -1;
    // 逆序查找，优先匹配上方节点
    for (let i = this.nodes.length - 1; i >= 0; i--) {
      const node = this.nodes[i];
      const dx = mouseX - node.currX;
      const dy = mouseY - node.currY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= node.currR + 10) {
        foundIdx = i;
        break;
      }
    }

    this.hoveredNodeIndex = foundIdx;
    if (foundIdx !== -1) {
      this.canvas.style.cursor = 'pointer';
      this.showTooltip(this.nodes[foundIdx]);
    } else {
      this.canvas.style.cursor = this.is3D ? (this.isDragging ? 'grabbing' : 'grab') : 'default';
      this.hideTooltip();
    }
  }

  onMouseLeave() {
    this.hoveredNodeIndex = -1;
    this.hideTooltip();
    this.isDragging = false;
  }

  onClick(e) {
    if (this.hoveredNodeIndex !== -1) {
      const node = this.nodes[this.hoveredNodeIndex];
      window.location.hash = `#/archives/${node.id}`;
    }
  }

  showTooltip(node) {
    if (!this.tooltip) return;
    this.tooltip.innerHTML = `
      <div class="bm-tip-header">
        <span class="bm-tip-badge">Note</span>
        <span class="bm-tip-date">${node.date}</span>
      </div>
      <div class="bm-tip-title">${node.fullTitle}</div>
      ${node.summary ? `<div class="bm-tip-summary">${node.summary}</div>` : ''}
      <div class="bm-tip-footer">点击阅读全文 <span>›</span></div>
    `;

    // 计算 Tooltip 坐标
    let left = node.currX;
    let top = node.currY - node.currR - 14;

    this.tooltip.style.left = `${left}px`;
    this.tooltip.style.top = `${top}px`;
    this.tooltip.classList.add('visible');
  }

  hideTooltip() {
    if (this.tooltip) {
      this.tooltip.classList.remove('visible');
    }
  }

  updatePhysics() {
    this.time += 0.02;

    if (this.is3D) {
      // 3D 惯性缓动
      if (!this.isDragging) {
        this.targetRotation.y += this.rotVelocity.y;
      }
      this.rotation.x += (this.targetRotation.x - this.rotation.x) * 0.1;
      this.rotation.y += (this.targetRotation.y - this.rotation.y) * 0.1;

      const cosY = Math.cos(this.rotation.y);
      const sinY = Math.sin(this.rotation.y);
      const cosX = Math.cos(this.rotation.x);
      const sinX = Math.sin(this.rotation.x);

      const cx = this.width / 2;
      const cy = this.height / 2 - 10;
      const fov = 420;

      this.nodes.forEach((node, i) => {
        // Y 轴旋转
        const x1 = node.x3d * cosY + node.z3d * sinY;
        const z1 = -node.x3d * sinY + node.z3d * cosY;

        // X 轴旋转
        const y2 = node.y3d * cosX - z1 * sinX;
        const z2 = node.y3d * sinX + z1 * cosX;

        // 透视投影
        const scale = fov / (fov + z2);
        node.currX = cx + x1 * scale;
        node.currY = cy + y2 * scale;
        node.currZ = z2;
        node.currR = Math.max(6, node.baseRadius * scale);
      });
    } else {
      // 2D 有机浮动呼吸
      this.nodes.forEach((node, i) => {
        const driftX = Math.sin(this.time * 1.1 + i * 1.3) * 3.5;
        const driftY = Math.cos(this.time * 1.3 + i * 1.7) * 3.5;

        node.currX = node.u * this.width + driftX;
        node.currY = node.v * this.height + driftY;
        node.currZ = 0;
        node.currR = node.baseRadius;
      });
    }
  }

  render() {
    if (!this.ctx || !this.width || !this.height) return;
    this.ctx.clearRect(0, 0, this.width, this.height);

    const isDark = document.body.classList.contains('dark');

    // 1. 绘制关系连线 (Relations)
    this.edges.forEach(([i, j]) => {
      const n1 = this.nodes[i];
      const n2 = this.nodes[j];

      const isConnectedToHover = (this.hoveredNodeIndex === i || this.hoveredNodeIndex === j);

      this.ctx.beginPath();
      this.ctx.moveTo(n1.currX, n1.currY);
      this.ctx.lineTo(n2.currX, n2.currY);

      if (isConnectedToHover) {
        this.ctx.strokeStyle = '#2563eb';
        this.ctx.lineWidth = 1.8;
      } else {
        this.ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.18)' : 'rgba(165, 160, 150, 0.45)';
        this.ctx.lineWidth = 1.0;
      }
      this.ctx.stroke();
    });

    // 2. 绘制节点及排版文字
    // 3D 模式下按景深 Z 排序绘制
    const sortedNodes = [...this.nodes].sort((a, b) => a.currZ - b.currZ);

    sortedNodes.forEach(node => {
      const isHovered = (this.hoveredNodeIndex === this.nodes.indexOf(node));
      const r = isHovered ? node.currR * 1.18 : node.currR;

      // 节点主体：图 3 标志性亮钴蓝圆点
      this.ctx.beginPath();
      this.ctx.arc(node.currX, node.currY, r, 0, Math.PI * 2);
      this.ctx.fillStyle = '#2b7fff';
      if (isHovered) {
        this.ctx.shadowColor = 'rgba(43, 127, 255, 0.6)';
        this.ctx.shadowBlur = 16;
      } else {
        this.ctx.shadowColor = 'rgba(43, 127, 255, 0.35)';
        this.ctx.shadowBlur = 8;
      }
      this.ctx.fill();
      this.ctx.shadowBlur = 0;

      // 节点文字标注：图 3 风格（标题 + 日期时间）
      const textY = node.currY + r + 6;
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'top';

      // 标题
      this.ctx.font = '500 11.5px "JetBrains Mono", Menlo, Consolas, monospace';
      this.ctx.fillStyle = isHovered
        ? '#fe9600'
        : (isDark ? '#f3f4f6' : '#27272a');
      this.ctx.fillText(node.displayTitle, node.currX, textY);

      // 时间
      this.ctx.font = '400 10px "JetBrains Mono", Menlo, Consolas, monospace';
      this.ctx.fillStyle = isHovered
        ? '#fe9600'
        : (isDark ? '#9ca3af' : '#71717a');
      this.ctx.fillText(node.date, node.currX, textY + 14);
    });
  }

  startAnimation() {
    const loop = () => {
      this.updatePhysics();
      this.render();
      this.animId = requestAnimationFrame(loop);
    };
    this.animId = requestAnimationFrame(loop);
  }

  destroy() {
    if (this.animId) cancelAnimationFrame(this.animId);
    window.removeEventListener('resize', this.onResize);
    this.hideTooltip();
    if (this.container) this.container.innerHTML = '';
  }
}
