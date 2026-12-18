/**
 * DitherBackground - WebGL2 Shader Background
 * Extracted 1:1 from https://basicmemory.com
 * Running Bayer 8x8 matrix dithering on FBM noise waves
 */

export class DitherBackground {
  constructor(canvasId = 'bm-dither-canvas') {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;

    this.gl = null;
    this.program = null;
    this.animId = null;
    this.startTime = performance.now();
    this.uniforms = {};
    // 系統開啟「減少動態效果」時只畫一張靜態畫面，不跑逐幀動畫
    this.reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    // 1:1 Basic Memory shader parameters (tuned for clear visibility matching Figure 4)
    this.config = {
      waveSpeed: 0.02,
      waveFrequency: 2.2,
      waveAmplitude: 0.35,
      colorSteps: 4.0,
      pixelSize: 3.0,
      lightInk: [0.18, 0.42, 0.32], // Mossy pine green matching Basic Memory
      darkInk: [0.34, 0.67, 0.53],
      lightOpacity: 0.46,
      darkOpacity: 0.0
    };

    this.init();
  }

  init() {
    this.gl = this.canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      powerPreference: 'low-power',
      premultipliedAlpha: false
    });

    if (!this.gl) {
      console.warn('WebGL2 not supported, falling back to CSS texture');
      return;
    }

    const vsSource = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}`;

    const fsSource = `#version 300 es
precision highp float;

out vec4 fragColor;

uniform vec2 u_resolution;
uniform float u_time;
uniform float u_waveSpeed;
uniform float u_waveFrequency;
uniform float u_waveAmplitude;
uniform float u_colorSteps;
uniform float u_pixelSize;
uniform vec3 u_ink;
uniform float u_opacity;

vec4 mod289(vec4 x) {
  return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec4 permute(vec4 x) {
  return mod289(((x * 34.0) + 1.0) * x);
}

vec4 taylorInvSqrt(vec4 r) {
  return 1.79284291400159 - 0.85373472095314 * r;
}

vec2 fade(vec2 t) {
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

float coherentNoise(vec2 p) {
  vec4 pi = floor(p.xyxy) + vec4(0.0, 0.0, 1.0, 1.0);
  vec4 pf = fract(p.xyxy) - vec4(0.0, 0.0, 1.0, 1.0);
  pi = mod289(pi);

  vec4 ix = pi.xzxz;
  vec4 iy = pi.yyww;
  vec4 fx = pf.xzxz;
  vec4 fy = pf.yyww;
  vec4 i = permute(permute(ix) + iy);
  vec4 gx = fract(i * (1.0 / 41.0)) * 2.0 - 1.0;
  vec4 gy = abs(gx) - 0.5;
  vec4 tx = floor(gx + 0.5);
  gx -= tx;

  vec2 g00 = vec2(gx.x, gy.x);
  vec2 g10 = vec2(gx.y, gy.y);
  vec2 g01 = vec2(gx.z, gy.z);
  vec2 g11 = vec2(gx.w, gy.w);
  vec4 norm = taylorInvSqrt(
    vec4(dot(g00, g00), dot(g01, g01), dot(g10, g10), dot(g11, g11))
  );
  g00 *= norm.x;
  g01 *= norm.y;
  g10 *= norm.z;
  g11 *= norm.w;

  float n00 = dot(g00, vec2(fx.x, fy.x));
  float n10 = dot(g10, vec2(fx.y, fy.y));
  float n01 = dot(g01, vec2(fx.z, fy.z));
  float n11 = dot(g11, vec2(fx.w, fy.w));
  vec2 fadeXY = fade(pf.xy);
  vec2 nx = mix(vec2(n00, n01), vec2(n10, n11), fadeXY.x);
  return 2.3 * mix(nx.x, nx.y, fadeXY.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 1.0;
  float frequency = u_waveFrequency;

  for (int octave = 0; octave < 4; octave++) {
    value += amplitude * abs(coherentNoise(p));
    p *= frequency;
    amplitude *= u_waveAmplitude;
  }

  return value;
}

float pattern(vec2 p) {
  vec2 shifted = p - u_time * u_waveSpeed;
  return fbm(p + fbm(shifted));
}

const float bayer8x8[64] = float[64](
   0.0/64.0, 48.0/64.0, 12.0/64.0, 60.0/64.0,  3.0/64.0, 51.0/64.0, 15.0/64.0, 63.0/64.0,
  32.0/64.0, 16.0/64.0, 44.0/64.0, 28.0/64.0, 35.0/64.0, 19.0/64.0, 47.0/64.0, 31.0/64.0,
   8.0/64.0, 56.0/64.0,  4.0/64.0, 52.0/64.0, 11.0/64.0, 59.0/64.0,  7.0/64.0, 55.0/64.0,
  40.0/64.0, 24.0/64.0, 36.0/64.0, 20.0/64.0, 43.0/64.0, 27.0/64.0, 39.0/64.0, 23.0/64.0,
   2.0/64.0, 50.0/64.0, 14.0/64.0, 62.0/64.0,  1.0/64.0, 49.0/64.0, 13.0/64.0, 61.0/64.0,
  34.0/64.0, 18.0/64.0, 46.0/64.0, 30.0/64.0, 33.0/64.0, 17.0/64.0, 45.0/64.0, 29.0/64.0,
  10.0/64.0, 58.0/64.0,  6.0/64.0, 54.0/64.0,  9.0/64.0, 57.0/64.0,  5.0/64.0, 53.0/64.0,
  42.0/64.0, 26.0/64.0, 38.0/64.0, 22.0/64.0, 41.0/64.0, 25.0/64.0, 37.0/64.0, 21.0/64.0
);

float ditherValue(vec2 uv, float value) {
  vec2 pixel = floor(uv * u_resolution / u_pixelSize);
  int x = int(mod(pixel.x, 8.0));
  int y = int(mod(pixel.y, 8.0));
  float threshold = bayer8x8[y * 8 + x] - 0.25;
  float stepSize = 1.0 / (u_colorSteps - 1.0);
  float adjusted = clamp(value + threshold * stepSize - 0.2, 0.0, 1.0);
  return floor(adjusted * (u_colorSteps - 1.0) + 0.5) / (u_colorSteps - 1.0);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  vec2 field = uv - 0.5;
  field.x *= u_resolution.x / u_resolution.y;

  float value = ditherValue(uv, pattern(field));
  float alpha = smoothstep(0.08, 0.92, value) * u_opacity;
  fragColor = vec4(u_ink, alpha);
}`;

    const vs = this.compileShader(this.gl.VERTEX_SHADER, vsSource);
    const fs = this.compileShader(this.gl.FRAGMENT_SHADER, fsSource);
    if (!vs || !fs) return;

    this.program = this.gl.createProgram();
    this.gl.attachShader(this.program, vs);
    this.gl.attachShader(this.program, fs);
    this.gl.linkProgram(this.program);

    if (!this.gl.getProgramParameter(this.program, this.gl.LINK_STATUS)) {
      console.warn('Program link failed:', this.gl.getProgramInfoLog(this.program));
      return;
    }

    this.gl.useProgram(this.program);

    // Quad geometry
    const posLoc = this.gl.getAttribLocation(this.program, 'position');
    const buffer = this.gl.createBuffer();
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, buffer);
    this.gl.bufferData(
      this.gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      this.gl.STATIC_DRAW
    );
    this.gl.enableVertexAttribArray(posLoc);
    this.gl.vertexAttribPointer(posLoc, 2, this.gl.FLOAT, false, 0, 0);

    // Locate uniforms
    const uList = [
      'u_resolution', 'u_time', 'u_waveSpeed', 'u_waveFrequency',
      'u_waveAmplitude', 'u_colorSteps', 'u_pixelSize', 'u_ink', 'u_opacity'
    ];
    for (const name of uList) {
      this.uniforms[name] = this.gl.getUniformLocation(this.program, name);
    }

    this.gl.uniform1f(this.uniforms.u_waveSpeed, this.config.waveSpeed);
    this.gl.uniform1f(this.uniforms.u_waveFrequency, this.config.waveFrequency);
    this.gl.uniform1f(this.uniforms.u_waveAmplitude, this.config.waveAmplitude);
    this.gl.uniform1f(this.uniforms.u_colorSteps, this.config.colorSteps);
    this.gl.uniform1f(this.uniforms.u_pixelSize, this.config.pixelSize);

    this.updateTheme();

    window.addEventListener('resize', () => {
      this.resize();
      // 靜態模式沒有逐幀迴圈，尺寸改變後要手動重畫一次
      if (this.reduceMotion.matches) this.render();
    });
    // 使用者中途切換系統設定時：關閉 → 恢復動畫；開啟 → 下一幀起停止排程
    this.reduceMotion.addEventListener('change', () => {
      if (!this.reduceMotion.matches && !this.animId) this.render();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (this.animId) cancelAnimationFrame(this.animId);
        this.animId = null;
      } else {
        this.startTime = performance.now();
        this.render();
      }
    });

    this.resize();
    this.render();
  }

  compileShader(type, source) {
    const s = this.gl.createShader(type);
    this.gl.shaderSource(s, source);
    this.gl.compileShader(s);
    if (!this.gl.getShaderParameter(s, this.gl.COMPILE_STATUS)) {
      console.warn('Shader compile failed:', this.gl.getShaderInfoLog(s));
      this.gl.deleteShader(s);
      return null;
    }
    return s;
  }

  updateTheme() {
    if (!this.gl || !this.uniforms.u_ink) return;
    const isDark = document.body.classList.contains('dark');
    const ink = isDark ? this.config.darkInk : this.config.lightInk;
    const opacity = isDark ? this.config.darkOpacity : this.config.lightOpacity;
    this.gl.uniform3f(this.uniforms.u_ink, ink[0], ink[1], ink[2]);
    this.gl.uniform1f(this.uniforms.u_opacity, opacity);
    // 靜態模式下切換深淺色後重畫，否則畫面停在舊配色
    if (this.reduceMotion.matches && this.program) this.render();
  }

  resize() {
    if (!this.gl || !this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const w = Math.floor(window.innerWidth * dpr);
    const h = Math.floor(window.innerHeight * dpr);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      this.gl.viewport(0, 0, w, h);
      this.gl.uniform2f(this.uniforms.u_resolution, w, h);
    }
  }

  render(timestamp = performance.now()) {
    if (!this.gl) return;
    const time = (timestamp - this.startTime) / 1000;
    this.gl.uniform1f(this.uniforms.u_time, time);
    this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4);
    if (this.reduceMotion.matches) {
      this.animId = null;
      return;
    }
    this.animId = requestAnimationFrame((t) => this.render(t));
  }
}
