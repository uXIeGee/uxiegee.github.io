/**
 * Sakura Petal Falling Canvas Animation
 * 经典 Sakura 樱花花瓣飘落特效
 */
export class SakuraCanvas {
  constructor(canvasId = 'sakura-canvas') {
    this.canvasId = canvasId;
    this.canvas = null;
    this.ctx = null;
    this.petals = [];
    this.maxPetals = 35;
    this.animationId = null;
    this.isRunning = false;
  }

  init() {
    this.canvas = document.getElementById(this.canvasId);
    if (!this.canvas) {
      this.canvas = document.createElement('canvas');
      this.canvas.id = this.canvasId;
      this.canvas.style.position = 'fixed';
      this.canvas.style.top = '0';
      this.canvas.style.left = '0';
      this.canvas.style.width = '100%';
      this.canvas.style.height = '100%';
      this.canvas.style.pointerEvents = 'none';
      this.canvas.style.zIndex = '9999';
      document.body.appendChild(this.canvas);
    }
    this.ctx = this.canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.initPetals();
  }

  resize() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  initPetals() {
    this.petals = [];
    for (let i = 0; i < this.maxPetals; i++) {
      this.petals.push(this.createPetal());
    }
  }

  createPetal() {
    return {
      x: Math.random() * (this.canvas ? this.canvas.width : 1920),
      y: Math.random() * -100,
      size: Math.random() * 8 + 6,
      speedX: Math.random() * 1.5 - 0.5,
      speedY: Math.random() * 1.2 + 0.8,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: Math.random() * 0.03 - 0.015,
      opacity: Math.random() * 0.4 + 0.5
    };
  }

  drawPetal(petal) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(petal.x, petal.y);
    ctx.rotate(petal.rotation);
    ctx.fillStyle = `rgba(255, 183, 197, ${petal.opacity})`;
    
    // 贝塞尔曲线绘制樱花花瓣形态
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(petal.size / 2, -petal.size / 2, petal.size, petal.size / 3, 0, petal.size);
    ctx.bezierCurveTo(-petal.size, petal.size / 3, -petal.size / 2, -petal.size / 2, 0, 0);
    ctx.fill();
    ctx.restore();
  }

  animate() {
    if (!this.isRunning) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let i = 0; i < this.petals.length; i++) {
      const p = this.petals[i];
      p.x += p.speedX;
      p.y += p.speedY;
      p.rotation += p.rotationSpeed;

      if (p.y > this.canvas.height + 20 || p.x < -20 || p.x > this.canvas.width + 20) {
        this.petals[i] = this.createPetal();
      }

      this.drawPetal(p);
    }

    this.animationId = requestAnimationFrame(() => this.animate());
  }

  start() {
    if (this.isRunning) return;
    if (!this.canvas) this.init();
    this.isRunning = true;
    this.canvas.style.display = 'block';
    this.animate();
  }

  stop() {
    this.isRunning = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    if (this.canvas) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.canvas.style.display = 'none';
    }
  }
}
