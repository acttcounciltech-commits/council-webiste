/* Home hero: a calm 3D wave of lines, drawn on the graphics card (WebGL) so it moves smoothly.
   A grid of points is lifted by slow, layered noise that rolls toward the viewer. Each row is drawn
   as a thin paper-coloured line over a surface in the hero's own colour, so nearer ridges hide the
   ones behind. Near the pointer the lines rise a little and turn orange.
   The wave is lower in the middle, where the text sits, and higher at the sides.
   A few campus things (boats, books, a laptop, a bag, a calculator, a cap) float in the same scene. Each is
   drawn with the wave's own thin horizontal lines plus a fine outline, stands on the water in 3D, so nearer
   ridges hide it and its base sits below the waterline, and drifts away with the current: it surfaces near
   you, rides the swell toward the horizon, sinks, and comes round again.
   Behind it all, on the horizon, a campus skyline in the same line style: outlines, floor lines and small
   window lights. (The campus: Kommadi hills, the main block with its pillared entrance and emblem, two
   wings, the flag, trees and street lights, the compound wall with its gate and lamps.) Tap a window to switch it
   on or off, or double-tap a block to light it floor by floor; now and then a window switches by itself.
   Weather: sunny (sun over the hills, sparkles, birds), rain (clouds, rain, ripples) or snow (clouds,
   drifting flakes), chosen with the switch in the hero through setWeather().
   With "reduce motion" it draws one still frame. Returns null when WebGL is unavailable,
   and the page keeps its photo slideshow instead. */
(function () {
  const VS = `
    attribute vec2 aPos;
    uniform mat4 uMVP;
    uniform float uTime, uRise, uAspect, uHotK, uCalm;
    uniform vec2 uMouse;
    varying float vFade, vHot;
    float hash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
    }
    float fbm(vec2 p) {
      float v = 0.0, a = 0.5;
      for (int k = 0; k < 4; k++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
      return v;
    }
    float height(float x, float z) {
      vec2 q = vec2(x * 0.7, z * 0.7 + uTime * 0.09);
      float h = fbm(q) - 0.42;
      h += 0.06 * sin(x * 1.6 + uTime * 0.35 + z * 0.9);
      float sides = uCalm + 0.9 * smoothstep(0.2, 1.6, abs(x));   // calm under the text, taller at the edges
      return h * 0.62 * sides * uRise;
    }
    void main() {
      float x = aPos.x, z = aPos.y;
      float y = height(x, z);
      vec4 c = uMVP * vec4(x, y, z, 1.0);
      vec2 d = (c.xy / c.w - uMouse) * vec2(uAspect, 1.0);
      float hot = exp(-dot(d, d) * 9.0) * uHotK;
      vHot = hot;
      vFade = smoothstep(-7.4, -2.2, z); vFade *= vFade;  // distant rows melt into the horizon instead of crowding it
      gl_Position = uMVP * vec4(x, y + hot * 0.14, z, 1.0);
    }`;
  const FS = `
    precision mediump float;
    uniform vec3 uColor, uHotColor;
    uniform float uAlpha, uLines;
    varying float vFade, vHot;
    void main() {
      if (uLines < 0.5) { gl_FragColor = vec4(uColor, 1.0); return; }
      vec3 col = mix(uColor, uHotColor, clamp(vHot * 1.4, 0.0, 1.0));
      gl_FragColor = vec4(col, uAlpha * (0.03 + 0.97 * vFade));
    }`;

  // ---- tiny matrix helpers ----
  function perspective(fov, aspect, near, far) {
    const f = 1 / Math.tan(fov / 2), nf = 1 / (near - far);
    return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
  }
  function lookAt(e, c, up) {
    let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2], l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
    let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx; l = Math.hypot(xx, xy, xz); xx /= l; xy /= l; xz /= l;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return [xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1];
  }
  function mul(a, b) {
    const o = new Array(16);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; }
    return o;
  }
  // ---- the same wave in JavaScript, for the floating things ----
  const fr = (v) => v - Math.floor(v);
  function hash(x, y) {
    let a = fr(x * 0.1031), b = fr(y * 0.1031), c = fr(x * 0.1031);
    const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33);
    a += d; b += d; c += d;
    return fr((a + b) * c);
  }
  function noise(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
    const top = a + (b - a) * ux, bot = c + (d - c) * ux;
    return top + (bot - top) * uy;
  }
  function fbm(x, y) { let v = 0, a = 0.5; for (let k = 0; k < 4; k++) { v += a * noise(x, y); x = x * 2.03 + 1.7; y = y * 2.03 + 9.2; a *= 0.5; } return v; }
  const smooth = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
  function waveHeight(x, z, t, calm, rise) {
    let h = fbm(x * 0.7, z * 0.7 + t * 0.09) - 0.42;
    h += 0.06 * Math.sin(x * 1.6 + t * 0.35 + z * 0.9);
    return h * 0.62 * (calm + 0.9 * smooth(0.2, 1.6, Math.abs(x))) * rise;
  }

  // ---- the floating things: line drawings in the same ink as the wave ----
  // Shapes are filled with the hero's own colour, so the wave lines pass behind them; open strokes use fill="none".
  // One small orange detail each (class "o").
  const N = 'fill="none"';
  const ART = {
    boat: `
      <path d="M33 9V42" ${N}/>
      <path d="M35.5 12.5Q47 24 52.5 38H35.5Z"/>
      <path d="M35.5 25.5H45.5M35.5 31.5H49" ${N} opacity=".55"/>
      <path d="M30.5 17L17 38H30.5Z"/>
      <path d="M9 42H55L47.5 52.5Q46.5 54.5 43.5 54.5H20.5Q17.5 54.5 16.5 52.5Z"/>
      <path d="M13 46.5H51" ${N} opacity=".55"/>
      <circle cx="24" cy="50" r="1.6"/><circle cx="32" cy="50" r="1.6"/><circle cx="40" cy="50" r="1.6"/>
      <path class="o" d="M33 9L41.5 11.8L33 14.6" ${N}/>`,
    paperboat: `
      <path d="M17.5 34L32 11.5L46.5 34Z"/>
      <path d="M32 11.5V34" ${N} opacity=".55"/>
      <path d="M5.5 34H58.5L48 48.5H16Z"/>
      <path d="M16 34L32 41.5L48 34" ${N} opacity=".55"/>
      <path class="o" d="M25 44.5H39" ${N}/>`,
    books: `
      <rect x="9.5" y="42" width="45" height="10.5" rx="2.2"/>
      <path d="M46 44.5V50M49.5 44.5V50" ${N} opacity=".55"/><path d="M15 47.2H31" ${N} opacity=".55"/>
      <g transform="rotate(-4 32 36)"><rect x="13.5" y="31" width="39" height="10.5" rx="2.2"/>
        <path d="M44.5 33.5V39M48 33.5V39" ${N} opacity=".55"/><path d="M19 36.2H33" ${N} opacity=".55"/></g>
      <g transform="rotate(5 32 25)"><rect x="11.5" y="19.5" width="39" height="10.5" rx="2.2"/>
        <path d="M42.5 22V27.5M46 22V27.5" ${N} opacity=".55"/><path d="M17 24.7H29" ${N} opacity=".55"/>
        <path class="o" d="M33.5 30V37L36 34.6L38.5 37V30" ${N}/></g>
      <path d="M22 14.5Q22 11 25.5 11Q29 11 29 14.5Q29 18.5 25.5 19.5Q22 18.5 22 14.5Z"/><path d="M25.5 11Q25.5 8.5 27.5 7.5" ${N}/>`,
    laptop: `
      <rect x="14" y="11.5" width="36" height="27" rx="3.2"/>
      <rect x="17.5" y="15" width="29" height="20" rx="1.4"/>
      <path d="M24.5 24Q26.5 21.5 28.5 24M35.5 24Q37.5 21.5 39.5 24" ${N}/>
      <path class="o" d="M27.5 28.5Q32 32 36.5 28.5" ${N}/>
      <path d="M7.5 39H56.5L52.5 46.5H11.5Z"/>
      <path d="M27 43H37" ${N}/><path d="M14.5 42.2H23M41 42.2H49.5" ${N} opacity=".55"/>`,
    bag: `
      <path d="M26 16.5Q26 10 32 10Q38 10 38 16.5" ${N}/>
      <path d="M15.5 22Q11 30 13.5 45M48.5 22Q53 30 50.5 45" ${N} opacity=".55"/>
      <rect x="15.5" y="15" width="33" height="39.5" rx="11"/>
      <path d="M15.6 27Q32 33.5 48.4 27" ${N}/>
      <rect class="o" x="29.5" y="28.6" width="5" height="4" rx="1.2" ${N}/>
      <rect x="21" y="36" width="22" height="14.5" rx="5"/>
      <path d="M21 41H43" ${N} opacity=".55"/><path d="M32 41V44.5" ${N}/><circle cx="32" cy="45.6" r="1.1"/>`,
    calculator: `
      <rect x="16" y="8" width="32" height="48" rx="6"/>
      <rect x="20" y="12.5" width="24" height="10" rx="2"/>
      <path d="M36 17.5H40.5M30.5 17.5H33" ${N}/>
      ${[0, 1, 2].map((r) => [0, 1, 2].map((c) => `<rect x="${20.2 + c * 8.4}" y="${27 + r * 7.4}" width="6.4" height="4.8" rx="1.4"/>`).join("")).join("")}
      <rect x="20.2" y="49.2" width="14.8" height="4.2" rx="1.4"/>
      <rect class="o" x="37" y="49.2" width="7" height="4.2" rx="1.4" ${N}/>`,
    cap: `
      <path d="M8 26L32 15L56 26L32 37Z"/>
      <path d="M18 31.5V42Q32 49.5 46 42V31.5" />
      <path d="M18 31.5L32 37L46 31.5" ${N} opacity=".55"/>
      <path class="o" d="M32 26L49 30.5V41" ${N}/><path class="o" d="M47 41H51L50 46.5H48Z" ${N}/>
      <circle cx="32" cy="26" r="1.4"/>`
  };
  // Each thing keeps to a lane across the screen (sx: 0 left, 1 right) and travels from zNear (close) to zFar
  // (toward the horizon) once per period, in seconds; ph staggers them. size is its height in px at middle distance.
  const FLOATS_WIDE = [
    { kind: "boat", sx: 0.1, zNear: 0.35, zFar: -3.4, period: 40, ph: 0.05, size: 150 },
    { kind: "paperboat", sx: 0.21, zNear: 0.3, zFar: -3.6, period: 44, ph: 0.55, size: 104 },
    { kind: "laptop", sx: 0.3, zNear: 0.35, zFar: -2.6, period: 38, ph: 0.3, size: 112 },
    { kind: "calculator", sx: 0.7, zNear: 0.35, zFar: -2.6, period: 36, ph: 0.75, size: 86 },
    { kind: "books", sx: 0.82, zNear: 0.35, zFar: -3.2, period: 42, ph: 0.15, size: 120 },
    { kind: "bag", sx: 0.92, zNear: 0.3, zFar: -3.4, period: 46, ph: 0.62, size: 118 },
    { kind: "cap", sx: 0.52, zNear: 0.32, zFar: -0.75, period: 16, ph: 0.4, size: 96 }
  ];
  const FLOATS_PHONE = [
    { kind: "boat", sx: 0.2, zNear: 0.55, zFar: -2.6, period: 36, ph: 0.1, size: 108 },
    { kind: "paperboat", sx: 0.5, zNear: 0.62, zFar: -0.4, period: 18, ph: 0.5, size: 80 },
    { kind: "books", sx: 0.82, zNear: 0.5, zFar: -2.4, period: 40, ph: 0.35, size: 90 },
    { kind: "laptop", sx: 0.28, zNear: 0.62, zFar: -1.6, period: 34, ph: 0.7, size: 88 },
    { kind: "calculator", sx: 0.74, zNear: 0.62, zFar: -1.4, period: 30, ph: 0.92, size: 68 }
  ];

  // ---- the campus skyline on the horizon ----
  // A paper cut-out campus in two layers: landmarks (clock tower, domed auditorium, the college gateway arch,
  // a hall with a pointed roof, blocks) and round campus trees between them, in one unbroken row. Each
  // silhouette is filled with horizontal lines spaced like the wave's own rows and traced with a clean outline.
  // Every window has its own state that the visitor can switch by tapping.
  const CVS = `
    attribute vec3 aP; attribute vec3 aW;          // window: seed (2.5 = tower beacon), on (0..1), pop (0..1)
    uniform mat4 uMVP; uniform float uGrow, uPx, uPointMode, uPar; uniform vec3 uOff;
    varying vec3 vW; varying float vFar;
    void main() {
      vec3 p = aP; p.y *= uGrow; p += uOff;         // the campus rises with the wave; sky pieces are moved by uOff
      p.x += uPar * (-aP.z - 8.0) * 0.05;           // layers slide a little with the pointer: depth
      gl_Position = uMVP * vec4(p, 1.0);
      vW = aW;
      vFar = 1.0 - 0.45 * smoothstep(-9.0, -10.6, aP.z);
      gl_PointSize = uPointMode > 0.5 ? uPx * (aW.x > 3.5 ? (aW.x - 3.0) * 2.4 : aW.x > 1.5 ? 2.6 : 0.7 + 0.35 * aW.y + 1.1 * aW.z) * mix(0.8, 1.0, vFar) : 1.0;
    }`;
  const CFS = `
    precision mediump float;
    uniform vec3 uCol, uDim; uniform float uA, uMode, uTime;
    varying vec3 vW; varying float vFar;
    void main() {
      if (uMode > 2.5) { // the light of a street lamp
        float f = vW.z < 1.5 ? pow(max(0.0, 1.0 - length(vW.xy)), 2.2) : pow(1.0 - vW.y, 1.1) * (1.0 - smoothstep(0.25, 1.0, abs(vW.x))) * 0.62;
        gl_FragColor = vec4(uCol, uA * f); return;
      }
      if (uMode < 1.5) { gl_FragColor = vec4(uCol, uA); return; }
      vec2 d = gl_PointCoord - 0.5; float r = dot(d, d);
      if (r > 0.25) discard;
      float s = fract(vW.x);
      bool lamp = vW.x > 3.5, beacon = vW.x > 1.5 && !lamp;
      float glow = lamp ? 0.88 + 0.12 * sin(uTime * 1.3 + s * 10.0)
                 : beacon ? 0.35 + 0.65 * step(0.5, fract(uTime * 0.55)) : 0.82 + 0.18 * sin(uTime * (0.6 + s) + s * 40.0);
      float on = vW.x > 1.5 ? 1.0 : vW.y;
      vec3 col = mix(uDim, uCol, on);
      float a = mix(0.18, glow, on) * vFar;
      float shape = lamp ? smoothstep(0.25, 0.0, r) * (0.55 + 0.45 * step(r, 0.03)) : smoothstep(0.25, 0.06, r);   // lamps: a bright core in a soft halo
      gl_FragColor = vec4(col, uA * a * shape);
    }`;

  // ---- one campus piece: what is inside it (for the wave-style lines), its outline, its solid fill,
  // where its windows are, and any small lamps ----
  const TAU = Math.PI * 2;
  const arcPts = (cx0, cy0, r, a0, a1, n = 18) => { const pts = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * (i / n); pts.push([cx0 + Math.cos(a) * r, cy0 + Math.sin(a) * r]); } return pts; };
  const rectFill = (x0, y0, x1, y1) => [x0, y0, x1, y0, x1, y1, x0, y0, x1, y1, x0, y1];
  function shapeOf(sp) {
    const { type, x0 = 0, x1 = 0 } = sp, w = x1 - x0, cx = (x0 + x1) / 2, h = sp.h || 0;
    if (type === "hills") { // the hills of Kommadi behind the campus
      const H = (x) => sp.peaks.reduce((a, [px, ph, pw]) => Math.max(a, ph * Math.exp(-(((x - px) / pw) ** 2))), 0.12);
      const pts = []; for (let x = x0; x <= x1 + 1e-6; x += 0.08) pts.push([x, H(x)]);
      const f = []; for (let i = 0; i < pts.length - 1; i++) f.push(...rectFill(pts[i][0], 0, pts[i + 1][0], Math.min(pts[i][1], pts[i + 1][1])), pts[i][0], Math.min(pts[i][1], pts[i + 1][1]), pts[i + 1][0], Math.min(pts[i][1], pts[i + 1][1]), pts[i][1] > pts[i + 1][1] ? pts[i][0] : pts[i + 1][0], Math.max(pts[i][1], pts[i + 1][1]));
      return { inside: (x, y) => x >= x0 && x <= x1 && y <= H(x), outline: [pts], fill: [f], windows: false };
    }
    if (type === "block") { // a building: floors, pilasters like the campus's brown pillars, a parapet
      const ol = [[[x0, 0], [x0, h], [x1, h], [x1, 0]], [[x0 - 0.02, h], [x1 + 0.02, h]], [[x0, h - 0.05], [x1, h - 0.05]]];
      if (sp.pil) for (let x = x0 + sp.pil; x < x1 - 0.05; x += sp.pil) ol.push([[x, 0], [x, h - 0.05]]);
      return { inside: (x, y) => x >= x0 && x <= x1 && y <= h, outline: ol, fill: [rectFill(x0, 0, x1, h)], windows: sp.windows !== false, gap: sp.pil ? 0.03 : 0, pil: sp.pil };
    }
    if (type === "portico") { // the entrance: a slab on pillars, steps below
      const n = sp.n || 4, ph = h, pw = 0.045, cols = [];
      for (let i = 0; i < n; i++) cols.push(x0 + 0.06 + i * ((w - 0.12) / (n - 1)));
      const ol = [[[x0, ph], [x1, ph], [x1, ph + 0.07], [x0, ph + 0.07], [x0, ph]], [[x0 - 0.06, 0.02], [x1 + 0.06, 0.02]], [[x0 - 0.03, 0.05], [x1 + 0.03, 0.05]]];
      cols.forEach((c) => ol.push([[c - pw / 2, 0.05], [c - pw / 2, ph]], [[c + pw / 2, 0.05], [c + pw / 2, ph]]));
      const f = [rectFill(x0, ph, x1, ph + 0.07)]; cols.forEach((c) => f.push(rectFill(c - pw / 2, 0, c + pw / 2, ph)));
      return { inside: (x, y) => (x >= x0 && x <= x1 && y >= ph && y <= ph + 0.07) || cols.some((c) => Math.abs(x - c) <= pw / 2 && y <= ph), outline: ol, fill: f, windows: false,
        lamps: [[cx, ph - 0.05, 1]] };
    }
    if (type === "emblem") { // a round emblem on top of the main block
      const r = sp.r, cy = sp.y; const ring = arcPts(cx, cy, r, 0, TAU, 32), f = [];
      for (let i = 0; i < ring.length - 1; i++) f.push(cx, cy, ring[i][0], ring[i][1], ring[i + 1][0], ring[i + 1][1]);
      return { inside: () => false, outline: [ring, arcPts(cx, cy, r * 0.7, 0, TAU, 28), [[cx - r * 0.35, cy - r * 0.15], [cx, cy + r * 0.4], [cx + r * 0.35, cy - r * 0.15]]], fill: [f], windows: false };
    }
    if (type === "tree") {
      const r = sp.r, ty = h - r; const crown = arcPts(cx, ty, r, 0, TAU, 28), f = [];
      for (let i = 0; i < crown.length - 1; i++) f.push(cx, ty, crown[i][0], crown[i][1], crown[i + 1][0], crown[i + 1][1]);
      return { inside: (x, y) => ((x - cx) ** 2 + (y - ty) ** 2 <= r * r) || (Math.abs(x - cx) <= 0.025 && y <= ty), outline: [crown, [[cx - 0.025, 0], [cx - 0.025, ty - r * 0.92]], [[cx + 0.025, 0], [cx + 0.025, ty - r * 0.92]]],
        fill: [f, rectFill(cx - 0.025, 0, cx + 0.025, ty)], windows: false };
    }
    if (type === "street") { // a street light: a post on a base, a curved arm over the road and the lamp head
      const k = sp.k || 1, dir = cx > 0 ? -1 : 1, a = 0.11 * k, hx = cx + dir * a * 2, hy = h - 0.015, hw = 0.06 * k, arm = [];
      for (let i = 0; i <= 12; i++) { const q = Math.PI * (1 - i / 12); arm.push([cx + dir * a * (1 + Math.cos(q)), h - 0.015 + Math.sin(q) * 0.09]); }
      const ol = [[[cx - 0.012 * k, 0.09], [cx - 0.009 * k, hy]], [[cx + 0.012 * k, 0.09], [cx + 0.009 * k, hy]],
        [[cx - 0.04 * k, 0], [cx - 0.026 * k, 0.09], [cx + 0.026 * k, 0.09], [cx + 0.04 * k, 0]], arm, arm.map(([x, y]) => [x, y + 0.014]),
        [[hx - hw * 0.45, hy + 0.01], [hx + hw * 0.45, hy + 0.01], [hx + hw, hy - 0.045], [hx - hw, hy - 0.045], [hx - hw * 0.45, hy + 0.01]]];
      return { inside: () => false, outline: ol, fill: [], windows: false, lamps: [[hx, hy - 0.055, 1.5]], glow: [hx, hy - 0.05] };
    }
    if (type === "wall") { // the compound wall with a gateway and two lamp posts
      const g0 = sp.gate[0], g1 = sp.gate[1], wh = h, pil = 0.08, ph = wh + 0.12;
      const ol = [[[x0, 0], [x0, wh], [g0 - pil, wh]], [[g1 + pil, wh], [x1, wh], [x1, 0]], [[g0 - pil, 0], [g0 - pil, ph], [g0, ph], [g0, 0]], [[g1, 0], [g1, ph], [g1 + pil, ph], [g1 + pil, 0]],
        [[g0 - pil / 2, ph], [g0 - pil / 2, ph + 0.16]], [[g1 + pil / 2, ph], [g1 + pil / 2, ph + 0.16]]];
      for (let x = x0 + 0.3; x < x1; x += 0.3) if (x < g0 - pil - 0.05 || x > g1 + pil + 0.05) ol.push([[x, 0], [x, wh]]);
      return { inside: (x, y) => x >= x0 && x <= x1 && ((y <= wh && (x < g0 - pil || x > g1 + pil)) || (y <= ph && ((x >= g0 - pil && x <= g0) || (x >= g1 && x <= g1 + pil)))),
        outline: ol, fill: [rectFill(x0, 0, g0, wh), rectFill(g1, 0, x1, wh), rectFill(g0 - pil, 0, g0, ph), rectFill(g1, 0, g1 + pil, ph)], windows: false,
        lamps: [[g0 - pil / 2, ph + 0.18, 1.4], [g1 + pil / 2, ph + 0.18, 1.4]] };
    }
    if (type === "pole") return { inside: () => false, outline: [[[cx - 0.008, 0], [cx - 0.008, h]], [[cx + 0.008, 0], [cx + 0.008, h]], [[cx - 0.05, 0], [cx + 0.05, 0]]], fill: [], windows: false, flag: [cx + 0.008, h] };
    return { inside: () => false, outline: [], fill: [], windows: false };
  }

  // ---- the campus: one college, laid out around its main block ----
  // Layers from back to front, each on its own plane: hills, wings, main block, the grounds in front.
  function campusLayout(phone) {
    const kx = phone ? 0.42 : 1.75, ky = phone ? 0.62 : 1;   // wide on computers, so the wings reach out past the headline
    const X = (x) => x * kx, Y = (y) => y * ky;
    const piece = (o) => ({ ...o, x0: X(o.x0 ?? 0), x1: X(o.x1 ?? 0), h: Y(o.h ?? 0), r: (o.r || 0) * (phone ? 0.6 : 1), y: Y(o.y ?? 0), pil: o.pil ? o.pil * Math.min(kx, 1.15) : 0,
      peaks: o.peaks ? o.peaks.map(([a, b, c]) => [X(a), Y(b), X(c)]) : undefined, gate: o.gate ? o.gate.map(X) : undefined });
    return [
      { name: "hills", z: -12.5, alpha: 0.42, shapes: [piece({ type: "hills", x0: -16, x1: 16, peaks: [[-9, 2.6, 3.2], [-4.5, 1.9, 2.4], [0.5, 2.3, 2.8], [5.5, 2.8, 3.0], [11, 2.2, 3.4]] })] },
      { name: "wings", z: -9.05, alpha: 0.85, shapes: [
        piece({ type: "block", x0: -3.55, x1: -3.1, h: 1.38, windows: false, pil: 0 }),
        piece({ type: "block", x0: -3.1, x1: -0.95, h: 1.12, pil: 0.36 }),
        piece({ type: "block", x0: 0.95, x1: 3.1, h: 1.12, pil: 0.36 }),
        piece({ type: "block", x0: 3.1, x1: 3.55, h: 1.38, windows: false, pil: 0 })] },
      { name: "main", z: -8.7, alpha: 1, shapes: [
        piece({ type: "block", x0: -0.98, x1: 0.98, h: 1.5, pil: 0.33 }),
        piece({ type: "emblem", x0: -0.2, x1: 0.2, y: 1.66, r: 0.13 })] },
      { name: "porch", z: -8.45, alpha: 1, shapes: [piece({ type: "portico", x0: -0.5, x1: 0.5, h: 0.42, n: 4 })] },
      { name: "grounds", z: -8.0, alpha: 1, shapes: [
        piece({ type: "wall", x0: -5.4, x1: 5.4, h: 0.14, gate: [-0.42, 0.42] }),
        piece({ type: "pole", x0: -2.05, x1: -2.05, h: 1.85 }),
        piece({ type: "tree", x0: -3.75, x1: -3.25, h: 0.66, r: 0.25 }), piece({ type: "tree", x0: -3.25, x1: -2.85, h: 0.5, r: 0.19 }),
        piece({ type: "tree", x0: 2.95, x1: 3.35, h: 0.52, r: 0.2 }), piece({ type: "tree", x0: 3.35, x1: 3.85, h: 0.7, r: 0.26 }),
        ...(phone ? [-2.3, 2.3] : [-2.6, 2.6]).map((x) => piece({ type: "street", x0: x, x1: x, h: 0.82, k: phone ? 0.55 : 1 }))] }
    ];
  }

  function buildCity(phone) {
    let seed = 20261; const r = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const DY = 0.07, layers = [], wins = [], blds = [], glow = [];
    let flag = null;
    campusLayout(phone).forEach((L) => {
      const fill = [], outline = [], scan = [], z = L.z;
      const shapes = L.shapes.map((sp) => ({ sp, s: shapeOf(sp) }));
      shapes.forEach(({ sp, s }) => {
        s.fill.forEach((f) => { for (let i = 0; i < f.length; i += 2) fill.push(f[i], f[i + 1], z); });
        s.outline.forEach((pl) => { for (let i = 0; i < pl.length - 1; i++) outline.push(pl[i][0], pl[i][1], z + 0.004, pl[i + 1][0], pl[i + 1][1], z + 0.004); });
        if (s.flag) flag = { x: s.flag[0], y: s.flag[1], z: z + 0.006 };
        if (s.glow) { // its light: a halo around the lamp, a soft cone down to the ground, and a pool on the ground (x, y, z and where in the light)
          const [gx, gy] = s.glow, k = phone ? 0.55 : 1, quad = (a, b, c, d, kind) => [[a, -1, -1], [b, 1, -1], [c, 1, 1], [a, -1, -1], [c, 1, 1], [d, -1, 1]].forEach(([p, u, v]) => glow.push(p[0], p[1], z + 0.02, u, v, kind));
          const R = 0.95 * k, P = 1.05 * k;
          quad([gx - R, gy + R], [gx + R, gy + R], [gx + R, gy - R], [gx - R, gy - R], 1);
          for (let i = 0; i < 12; i++) { // the cone, in narrow strips
            const u0 = i / 6 - 1, u1 = (i + 1) / 6 - 1, A = [gx + u0 * 0.05 * k, gy, u0, 0], B = [gx + u1 * 0.05 * k, gy, u1, 0], C = [gx + u1 * P * 0.92, 0, u1, 1], D = [gx + u0 * P * 0.92, 0, u0, 1];
            [A, B, C, A, C, D].forEach((p) => glow.push(p[0], p[1], z + 0.02, p[2], p[3], 2));
          }
          quad([gx - P, 0.14], [gx + P, 0.14], [gx + P, -0.14], [gx - P, -0.14], 1);
        }
        (s.lamps || []).forEach(([lx, ly, size]) => wins.push({ x: lx, y: ly, z: z + 0.012, seed: 3 + size, b: -1, row: 0, col: 0, lit: true }));
        if (s.windows) {
          const b = blds.length; blds.push({ x0: sp.x0, x1: sp.x1, h: sp.h, z });
          // windows in bays between the pilasters, on every other line, like real floors
          const bay = s.pil || 0.1, perBay = s.pil ? 2 : 1;
          for (let y = DY * 1.5, row = 0; y < sp.h - 0.12; y += DY * 2, row++) {
            let col = 0;
            for (let bx = sp.x0; bx < sp.x1 - 0.04; bx += bay) for (let k = 0; k < perBay; k++, col++) {
              const x = bx + (k + 0.5) * (Math.min(bay, sp.x1 - bx) / perBay);
              if (x > sp.x0 + 0.04 && x < sp.x1 - 0.04 && !(L.name === "main" && Math.abs(x - (sp.x0 + sp.x1) / 2) < 0.52 && y < 0.6)) wins.push({ x, y, z: z + 0.012, seed: r(), b, row, col, lit: r() < 0.32 });
            }
          }
        }
      });
      const insideAny = (x, y) => shapes.some(({ s }) => s.inside(x, y));
      const xs = L.shapes.map((q) => [q.x0, q.x1]).flat(), x0 = Math.min(...xs) - 0.2, x1 = Math.max(...xs) + 0.2;
      const maxH = Math.max(...L.shapes.map((q) => (q.h || 0) + 0.3), ...(L.shapes[0].peaks ? L.shapes[0].peaks.map((p) => p[1]) : [0]));
      for (let y = DY * 0.5; y < maxH; y += DY) {
        let start = null;
        for (let x = x0; x <= x1 + 0.006; x += 0.006) {
          const inside = insideAny(x, y);
          if (inside && start === null) start = x;
          if (!inside && start !== null) { if (x - start > 0.02) scan.push(start, y, z + 0.002, x - 0.006, y, z + 0.002); start = null; }
        }
      }
      layers.push({ name: L.name, alpha: L.alpha, fill: new Float32Array(fill), outline: new Float32Array(outline), scan: new Float32Array(scan) });
    });
    return { layers, wins, blds, flag, glow: new Float32Array(glow) };
  }

  // ---- sprites: each thing is a picture standing upright on the water ----
  const SVS = `
    attribute vec2 aCorner;
    uniform mat4 uMVP;
    uniform vec3 uPos;
    uniform vec2 uSize;
    uniform float uRoll;
    varying vec2 vUV;
    void main() {
      vec2 c = vec2(aCorner.x * uSize.x, (aCorner.y - 0.24) * uSize.y);   // the waterline sits 24% up the picture
      float cs = cos(uRoll), sn = sin(uRoll);
      vec2 r = vec2(c.x * cs - c.y * sn, c.x * sn + c.y * cs);
      vUV = vec2(aCorner.x + 0.5, 1.0 - aCorner.y);
      gl_Position = uMVP * vec4(uPos.x + r.x, uPos.y + r.y, uPos.z, 1.0);
    }`;
  const SFS = `
    precision mediump float;
    uniform sampler2D uTex;
    uniform vec3 uBg, uInk, uHot;
    uniform float uInkK;
    varying vec2 vUV;
    void main() {
      vec4 t = texture2D(uTex, vUV);
      if (t.a < 0.5) discard;                       // outside the shape: the water shows
      vec3 col = mix(uBg, uInk, clamp(t.r, 0.0, 1.0) * uInkK);   // inside: hero colour with the line work on top
      col = mix(col, uHot, clamp(t.g, 0.0, 1.0) * min(1.0, uInkK * 1.3));
      gl_FragColor = vec4(col, 1.0);
    }`;
  // Turn a drawing into a texture: R = lines (outline + horizontal hatching like the wave), G = orange detail, A = shape
  const TEX = 256;
  function svgImage(inner, attrs, style) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${TEX}" height="${TEX}" ${attrs}>${style ? `<style>${style}</style>` : ""}${inner}</svg>`;
    return new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); });
  }
  async function lineTexture(kind) {
    const base = 'stroke-linecap="round" stroke-linejoin="round"';
    const [shape, lines, orange] = await Promise.all([
      svgImage(ART[kind], `fill="#fff" stroke="#fff" stroke-width="2.2" ${base}`),
      svgImage(ART[kind], `fill="none" stroke="#fff" stroke-width="1.15" ${base}`),
      svgImage(ART[kind], `fill="none" stroke="#fff" stroke-width="1.3" ${base}`, "path,rect,circle{stroke:transparent}.o{stroke:#fff}")
    ]);
    if (!shape || !lines || !orange) return null;
    const c = document.createElement("canvas"); c.width = c.height = TEX;
    const g = c.getContext("2d", { willReadFrequently: true });
    const read = (draw) => { g.clearRect(0, 0, TEX, TEX); g.globalCompositeOperation = "source-over"; draw(); return g.getImageData(0, 0, TEX, TEX).data; };
    const A = read(() => g.drawImage(shape, 0, 0, TEX, TEX));
    const L = read(() => g.drawImage(lines, 0, 0, TEX, TEX));
    const O = read(() => g.drawImage(orange, 0, 0, TEX, TEX));
    // the wave's own lines, running across the shape
    const Hh = read(() => {
      g.drawImage(shape, 0, 0, TEX, TEX);
      g.globalCompositeOperation = "source-in"; g.fillStyle = "#fff";
      for (let y = 8; y < TEX; y += 15) g.fillRect(0, y, TEX, 3.4);
    });
    const out = new Uint8Array(TEX * TEX * 4);
    for (let i = 0; i < TEX * TEX; i++) {
      out[i * 4] = Math.max(L[i * 4 + 3], Hh[i * 4 + 3]);
      out[i * 4 + 1] = O[i * 4 + 3];
      out[i * 4 + 3] = A[i * 4 + 3];
    }
    return out;
  }

  const rgb = (css) => { const m = String(css).match(/\d+(\.\d+)?/g) || [21, 18, 15]; return [m[0] / 255, m[1] / 255, m[2] / 255]; };

  function create(host) {
    const cv = document.createElement("canvas");
    cv.className = "hl-canvas";
    cv.setAttribute("aria-hidden", "true");
    const gl = cv.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "low-power" });
    if (!gl) return null;

    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
    const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return null;
    const prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    host.prepend(cv);

    // ---- the floating things, drawn in the same 3D scene as the wave ----
    const sprog = (() => {
      const v = sh(gl.VERTEX_SHADER, SVS), f = sh(gl.FRAGMENT_SHADER, SFS);
      if (!v || !f) return null;
      const pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
      return gl.getProgramParameter(pr, gl.LINK_STATUS) ? pr : null;
    })();
    const SU = {};
    if (sprog) ["uMVP", "uPos", "uSize", "uRoll", "uTex", "uBg", "uInk", "uHot", "uInkK"].forEach((n) => (SU[n] = gl.getUniformLocation(sprog, n)));
    const aCorner = sprog ? gl.getAttribLocation(sprog, "aCorner") : -1;
    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-0.5, 0, 0.5, 0, -0.5, 1, 0.5, 1]), gl.STATIC_DRAW);
    const textures = {};
    if (sprog) Object.keys(ART).forEach((kind) => lineTexture(kind).then((px) => {
      if (!px) return;
      const tx = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tx);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, TEX, TEX, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      textures[kind] = tx;
      wake();
    }));
    let floats = [], mvp = null, calm = 0.32, unitH = 0.001;
    // the skyline program and buffers
    const cprog = (() => {
      const v = sh(gl.VERTEX_SHADER, CVS), f = sh(gl.FRAGMENT_SHADER, CFS);
      if (!v || !f) return null;
      const pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
      return gl.getProgramParameter(pr, gl.LINK_STATUS) ? pr : null;
    })();
    const CU = {};
    if (cprog) ["uMVP", "uGrow", "uTime", "uPx", "uMode", "uPointMode", "uPar", "uOff", "uCol", "uDim", "uA"].forEach((n) => (CU[n] = gl.getUniformLocation(cprog, n)));
    const cP = cprog ? gl.getAttribLocation(cprog, "aP") : -1, cW = cprog ? gl.getAttribLocation(cprog, "aW") : -1;
    let cityLayers = [], winBuf = gl.createBuffer(), cityFlag = null, glowN = 0;
    const glowBuf = gl.createBuffer();
    const flagBuf = gl.createBuffer(), flagData = new Float32Array(3 * 2 * 40);
    let wins = [], blds = [], winData = null, cityGrow = 0, cityDirty = false;
    function loadCity(phone) {
      buildSky(phone);
      const c = buildCity(phone);
      const up = (arr) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); return { b, n: arr.length / 3 }; };
      cityLayers = c.layers.map((L) => ({ name: L.name, alpha: L.alpha, fill: up(L.fill), outline: up(L.outline), scan: up(L.scan) }));
      cityFlag = c.flag; glowN = c.glow.length / 6;
      gl.bindBuffer(gl.ARRAY_BUFFER, glowBuf); gl.bufferData(gl.ARRAY_BUFFER, c.glow, gl.STATIC_DRAW);
      wins = c.wins.map((w) => ({ ...w, on: w.lit ? 1 : 0, cur: w.lit ? 1 : 0, pop: 0, wait: 0, user: false }));
      blds = c.blds;
      winData = new Float32Array(wins.length * 6);
      wins.forEach((w, i) => winData.set([w.x, w.y, w.z, w.seed, w.cur, 0], i * 6));
      gl.bindBuffer(gl.ARRAY_BUFFER, winBuf); gl.bufferData(gl.ARRAY_BUFFER, winData, gl.DYNAMIC_DRAW);
    }
    // windows ease toward their state; a switched-on window pops a little
    function stepWindows(dt) {
      let changed = false;
      for (let i = 0; i < wins.length; i++) {
        const w = wins[i];
        if (w.wait > 0) { w.wait -= dt; if (w.wait <= 0) { w.wait = 0; w.on = w.next; if (w.on) w.pop = 1; } changed = true; }
        if (Math.abs(w.cur - w.on) > 0.002) { w.cur = still ? w.on : w.cur + (w.on - w.cur) * Math.min(1, dt * 0.012); changed = true; } else w.cur = w.on;
        if (w.pop > 0.003) { w.pop = still ? 0 : w.pop * Math.pow(0.003, dt / 1000); changed = true; } else w.pop = 0;
        if (changed) { winData[i * 6 + 4] = w.cur; winData[i * 6 + 5] = w.pop; }
      }
      if (changed) { gl.bindBuffer(gl.ARRAY_BUFFER, winBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, winData); }
      cityDirty = changed;
      return changed;
    }
    function drawCity(t, rise) {
      if (!cprog || !mvp || !cityLayers.length) return;
      const dark = document.documentElement.getAttribute("data-theme") === "dark";
      cityGrow = 0.12 + 0.88 * rise;
      gl.useProgram(cprog);
      gl.uniformMatrix4fv(CU.uMVP, false, new Float32Array(mvp));
      gl.uniform1f(CU.uGrow, cityGrow); gl.uniform1f(CU.uTime, t); gl.uniform1f(CU.uPar, m.x); gl.uniform3f(CU.uOff, 0, 0, 0);
      gl.uniform1f(CU.uPx, (phoneNow ? 2.8 : 3.2) * Math.min(2, devicePixelRatio || 1));
      if (cW >= 0) gl.disableVertexAttribArray(cW);
      gl.enableVertexAttribArray(cP);
      const draw = (buf, mode) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf.b); gl.vertexAttribPointer(cP, 3, gl.FLOAT, false, 0, 0); gl.drawArrays(mode, 0, buf.n); };
      const fade = 0.3 + 0.7 * rise;
      // The hills are only marked in depth, never filled, so they still hide the sun's lower half but the manta
      // (under this canvas) flies in front of them
      gl.uniform1f(CU.uMode, 0); gl.uniform1f(CU.uPointMode, 0); gl.depthMask(true); gl.colorMask(false, false, false, false);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 2);
      cityLayers.forEach((L) => { if (L.name === "hills") draw(L.fill, gl.TRIANGLES); });
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.colorMask(true, true, true, true);
      drawSky(t, fade, dark);
      gl.enableVertexAttribArray(cP);
      cityLayers.forEach((L) => {
        const far = L.name === "hills";
        // solid silhouette in the hero colour, so the front layer hides the back one
        gl.uniform1f(CU.uMode, 0); gl.uniform1f(CU.uPointMode, 0); gl.uniform3f(CU.uCol, bg[0], bg[1], bg[2]); gl.uniform1f(CU.uA, 1);
        gl.depthMask(true); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 2);
        if (!far) draw(L.fill, gl.TRIANGLES);
        gl.disable(gl.POLYGON_OFFSET_FILL);
        // the wave-style lines across the shapes, then the outline on top
        gl.depthMask(false);
        gl.uniform1f(CU.uMode, 1); gl.uniform3f(CU.uCol, ink[0], ink[1], ink[2]);
        gl.uniform1f(CU.uA, (far ? (dark ? 0.12 : 0.1) : (dark ? 0.3 : 0.26)) * L.alpha * fade); draw(L.scan, gl.LINES);
        gl.uniform1f(CU.uA, (far ? (dark ? 0.3 : 0.26) : (dark ? 0.66 : 0.58)) * L.alpha * fade); draw(L.outline, gl.LINES);
      });
      // the flag waving on its pole: only its outline
      if (cityFlag) {
        const N = 10, fw = (phoneNow ? 0.22 : 0.42), fh = (phoneNow ? 0.15 : 0.26), segs = [];
        const P = (u, v) => [cityFlag.x + u * fw, cityFlag.y - v * fh + Math.sin(t * 3.2 - u * 5) * 0.035 * u * (still ? 0 : 1), cityFlag.z];
        for (let i = 0; i < N; i++) { const u0 = i / N, u1 = (i + 1) / N; segs.push(...P(u0, 0), ...P(u1, 0), ...P(u0, 1), ...P(u1, 1)); }
        segs.push(...P(1, 0), ...P(1, 1));
        flagData.set(segs.slice(0, flagData.length));
        gl.bindBuffer(gl.ARRAY_BUFFER, flagBuf); gl.bufferData(gl.ARRAY_BUFFER, flagData, gl.DYNAMIC_DRAW);
        gl.vertexAttribPointer(cP, 3, gl.FLOAT, false, 0, 0);
        gl.uniform1f(CU.uMode, 1); gl.uniform3f(CU.uCol, ink[0], ink[1], ink[2]); gl.uniform1f(CU.uA, (dark ? 0.7 : 0.62) * fade);
        gl.drawArrays(gl.LINES, 0, segs.length / 3);
      }
      // the street lights: in the dark theme each one lights the air and the ground around it; by day only a trace
      if (glowN && cW >= 0) {
        gl.uniform1f(CU.uMode, 3); gl.uniform3f(CU.uCol, 1.0, dark ? 0.72 : 0.6, dark ? 0.36 : 0.2); gl.uniform1f(CU.uA, (dark ? 0.7 : 0.14) * rise);
        gl.bindBuffer(gl.ARRAY_BUFFER, glowBuf);
        gl.vertexAttribPointer(cP, 3, gl.FLOAT, false, 24, 0);
        gl.enableVertexAttribArray(cW); gl.vertexAttribPointer(cW, 3, gl.FLOAT, false, 24, 12);
        gl.drawArrays(gl.TRIANGLES, 0, glowN);
        gl.disableVertexAttribArray(cW);
      }
      // windows (on: warm light, off: a faint dot) and the lamps
      gl.uniform1f(CU.uMode, 2); gl.uniform1f(CU.uPointMode, 1);
      gl.uniform3f(CU.uCol, ...(dark ? [1.0, 0.6, 0.22] : [0.91, 0.42, 0.08])); gl.uniform3f(CU.uDim, ink[0], ink[1], ink[2]);
      gl.uniform1f(CU.uA, (dark ? 0.95 : 0.85) * rise);
      gl.bindBuffer(gl.ARRAY_BUFFER, winBuf);
      gl.vertexAttribPointer(cP, 3, gl.FLOAT, false, 24, 0);
      if (cW >= 0) { gl.enableVertexAttribArray(cW); gl.vertexAttribPointer(cW, 3, gl.FLOAT, false, 24, 12); }
      gl.drawArrays(gl.POINTS, 0, wins.length);
      if (cW >= 0) gl.disableVertexAttribArray(cW);
      gl.depthMask(true);
      // back to the wave
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    }
    // ---- tapping the skyline: a window switches on or off; a building lights up floor by floor ----
    function screenOf(x, y, z) { const q = project(x + m.x * (-z - 8) * 0.05, y * cityGrow, z); return [q[0], q[1]]; }
    function buildingAt(px, py) {
      for (let i = blds.length - 1; i >= 0; i--) { // front row was added last, so it is checked first
        const b = blds[i], [ax, ay] = screenOf(b.x0, 0, b.z), [bx, by] = screenOf(b.x1, b.h, b.z);
        if (px >= ax && px <= bx && py >= by && py <= ay) return i;
      }
      return -1;
    }
    // double-tap a building: all its windows light up floor by floor (or switch off if they were all on)
    function lightBuilding(px, py) {
      if (!mvp || cityGrow < 0.5) return false;
      const bi = buildingAt(px, py);
      if (bi < 0) return false;
      const mine = wins.filter((w) => w.b === bi), allOn = mine.every((w) => w.on);
      mine.forEach((w) => { w.user = true; w.next = allOn ? 0 : 1; w.wait = 1 + w.row * 70 + w.col * 18; });
      return true;
    }
    function tapCity(px, py) {
      if (!mvp || !wins.length || cityGrow < 0.5) return false;
      const reach = phoneNow ? 22 : 16;
      let best = -1, bd = reach * reach;
      wins.forEach((w, i) => { if (w.seed > 1.5) return; const [sx, sy] = screenOf(w.x, w.y, w.z), d = (sx - px) ** 2 + (sy - py) ** 2; if (d < bd) { bd = d; best = i; } });
      if (best >= 0) { const w = wins[best]; w.on = w.on ? 0 : 1; w.wait = 0; w.user = true; if (w.on) w.pop = 1; return true; }
      const bi = buildingAt(px, py);
      if (bi < 0) return false;
      const mine = wins.filter((w) => w.b === bi), allOn = mine.every((w) => w.on);
      mine.forEach((w) => { w.user = true; w.next = allOn ? 0 : 1; w.wait = 1 + w.row * 70 + w.col * 18; }); // floor by floor
      return true;
    }
    host.addEventListener("click", (e) => {
      if (e.target.closest("a, button, input, select, textarea")) return;
      const r = host.getBoundingClientRect();
      if (tapCity(e.clientX - r.left, e.clientY - r.top)) wake();
    });
    host.addEventListener("dblclick", (e) => {
      if (e.target.closest("a, button, input, select, textarea")) return;
      const r = host.getBoundingClientRect();
      if (lightBuilding(e.clientX - r.left, e.clientY - r.top)) { e.preventDefault(); getSelection()?.removeAllRanges(); wake(); }
    });
    host.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || !blds.length) return;
      const r = host.getBoundingClientRect(), over = !e.target.closest("a, button") && buildingAt(e.clientX - r.left, e.clientY - r.top) >= 0;
      host.style.cursor = over ? "pointer" : "";
    }, { passive: true });
    // now and then a window somewhere switches on or off by itself
    setInterval(() => {
      if (still || !visible || document.hidden || !wins.length) return;
      for (let k = 0; k < 3; k++) {
        const w = wins[Math.floor(Math.random() * wins.length)];
        if (w.user || w.seed > 1.5 || w.wait) continue;
        w.on = w.on ? 0 : 1; if (w.on) w.pop = 0.6;
      }
    }, 1600);
    function buildFloats(phone) { floats = (phone ? FLOATS_PHONE : FLOATS_WIDE).map((f) => ({ ...f })); }
    function project(x, y, z) {
      const M = mvp;
      const cx = M[0] * x + M[4] * y + M[8] * z + M[12], cy = M[1] * x + M[5] * y + M[9] * z + M[13], cw = M[3] * x + M[7] * y + M[11] * z + M[15];
      return [(cx / cw * 0.5 + 0.5) * W, (0.5 - cy / cw * 0.5) * H, cw, cx / cw, cy / cw];
    }
    function drawFloats(t, riseK, rise) {
      if (!sprog || !mvp) return;
      gl.useProgram(sprog);
      gl.uniformMatrix4fv(SU.uMVP, false, new Float32Array(mvp));
      gl.uniform3f(SU.uBg, bg[0], bg[1], bg[2]); gl.uniform3f(SU.uInk, ink[0], ink[1], ink[2]); gl.uniform3f(SU.uHot, hotCol[0], hotCol[1], hotCol[2]);
      gl.uniform1i(SU.uTex, 0); gl.activeTexture(gl.TEXTURE0);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(aCorner); gl.vertexAttribPointer(aCorner, 2, gl.FLOAT, false, 0, 0);
      gl.disable(gl.BLEND);
      floats.forEach((f, i) => {
        const tx = textures[f.kind];
        if (!tx) return;
        // where it is on its trip: surfaces near you, drifts toward the horizon, sinks, comes round again
        const p = still ? f.ph : fr(t / f.period + f.ph);
        const z = f.zNear + (f.zFar - f.zNear) * p;
        const a = project(0, 0, z), b = project(1, 0, z);
        const x = (f.sx * W - a[0]) / (b[0] - a[0]) + (still ? 0 : Math.sin(t * 0.17 + f.ph * 6.3) * 0.12);
        let y = waveHeight(x, z, t, calm, riseK);
        const q = project(x, y, z), dx = (q[3] - m.x) * aspect, dy = q[4] - m.y;
        y += Math.exp(-(dx * dx + dy * dy) * 9) * m.k * 0.14; // lifted by the pointer like the lines
        const h = f.size * unitH;
        const afloat = smooth(0, 0.1, p) * (1 - smooth(0.86, 1, p)) * smooth(0.15 + i * 0.06, 0.65 + i * 0.06, rise);
        y -= (1 - afloat) * h * 1.05; // under the water before it surfaces and after it sinks
        const e = 0.14, slope = (waveHeight(x + e, z, t, calm, riseK) - waveHeight(x - e, z, t, calm, riseK)) / (2 * e);
        const roll = Math.atan(slope) * 0.9 + (still ? 0 : Math.sin(t * 1.1 + f.ph * 9) * 0.05);
        const fade = smooth(-7.4, -2.2, z), k = inkAlpha * (0.03 + 0.97 * fade * fade);
        gl.uniform3f(SU.uPos, x, y, z); gl.uniform2f(SU.uSize, h, h); gl.uniform1f(SU.uRoll, roll); gl.uniform1f(SU.uInkK, k);
        gl.bindTexture(gl.TEXTURE_2D, tx);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      });
      gl.enable(gl.BLEND);
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    }

    const U = {}; ["uCalm", "uMVP", "uTime", "uRise", "uAspect", "uHotK", "uMouse", "uColor", "uHotColor", "uAlpha", "uLines"].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let NX = 0, NZ = 0, lineCount = 0, triCount = 0, W = 0, H = 0, aspect = 1, bg = [0.08, 0.07, 0.06];
    const vbo = gl.createBuffer(), ibLines = gl.createBuffer(), ibTris = gl.createBuffer();
    const aPos = gl.getAttribLocation(prog, "aPos");

    function buildGrid(phone) {
      NX = phone ? 140 : 260; NZ = phone ? 56 : 80;
      const X0 = -4.2, X1 = 4.2, Z0 = -7.6, Z1 = 0.9;
      const pos = new Float32Array(NX * NZ * 2);
      for (let r = 0; r < NZ; r++) for (let c = 0; c < NX; c++) {
        const i = (r * NX + c) * 2;
        pos[i] = X0 + (X1 - X0) * (c / (NX - 1));
        pos[i + 1] = Z0 + (Z1 - Z0) * Math.pow(r / (NZ - 1), 0.85);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
      const lines = [], tris = [];
      for (let r = 0; r < NZ; r++) for (let c = 0; c < NX - 1; c++) {
        const a = r * NX + c; lines.push(a, a + 1);
        if (r < NZ - 1) tris.push(a, a + 1, a + NX, a + 1, a + NX + 1, a + NX);
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibLines); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(lines), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibTris); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(tris), gl.STATIC_DRAW);
      lineCount = lines.length; triCount = tris.length;
    }

    // colours follow the site theme: paper lines on ink (dark), ink lines on paper (light)
    let ink = [0.937, 0.914, 0.871], inkAlpha = 0.78, hotCol = [0.976, 0.451, 0.086];
    function readTheme() {
      const dark = document.documentElement.getAttribute("data-theme") === "dark";
      bg = rgb(getComputedStyle(host, "::before").backgroundColor); // the hero's colour sits on ::before, under the manta
      ink = dark ? [0.937, 0.914, 0.871] : [0.122, 0.106, 0.086];
      inkAlpha = dark ? 0.78 : 0.72;
      hotCol = dark ? [0.976, 0.451, 0.086] : [0.918, 0.42, 0.07];
      if (window.Palette && !Palette.isDefault()) { ink = Palette.unit("text"); hotCol = Palette.unit("primary"); } // colours chosen in the admin panel
    }
    let phoneNow = null;
    const words = host.querySelector(".hero-text"), roofY = () => blds.reduce((a, b) => Math.min(a, project(0, b.h, b.z)[1]), H);
    function resize() {
      const r = host.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), phone = r.width < 760;
      W = r.width; H = r.height; aspect = W / H;
      const cw = Math.round(W * dpr), ch = Math.round(H * dpr);
      if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; } // setting the size, even to the same, wipes the picture and stalls a frame
      gl.viewport(0, 0, cv.width, cv.height);
      if (phone !== phoneNow) { phoneNow = phone; buildGrid(phone); buildFloats(phone); loadCity(phone); }
      readTheme();
      // camera: low over the wave, looking across it; on phones a little higher so the wave sits lower
      const eye = phone ? [0, 1.05, 1.9] : [0, 0.78, 1.7], at = phone ? [0, 0.43, -1.6] : [0, 0.48, -1.6]; // horizon just under the text
      const proj = perspective(phone ? 0.95 : 0.78, aspect, 0.05, 20), view = lookAt(eye, at, [0, 1, 0]);
      mvp = mul(proj, view);
      if (phone && words) { // phones: slide the whole scene down until the rooftops are clear of the buttons above
        const down = words.getBoundingClientRect().bottom - r.top + Math.max(64, H * 0.09) - roofY();
        if (down > 0) { proj[9] = (down * 2) / H; mvp = mul(proj, view); }
      }
      gl.uniformMatrix4fv(U.uMVP, false, new Float32Array(mvp));
      // world height of 1 px at middle distance, so sizes can be given in pixels
      unitH = (2.3 * 2) / ((1 / Math.tan((phone ? 0.95 : 0.78) / 2)) * H);
      gl.uniform1f(U.uAspect, aspect);
      calm = phone ? 0.75 : 0.32;
      gl.uniform1f(U.uCalm, calm); // a phone only sees the middle of the wave, so it gets more height there
    }

    // =====================================================================
    // Weather: sunny, rain or snow, chosen with the switch in the hero. Changes blend over about a second.
    //  sunny: a sun rising over the hills with turning rays, sunlight sparkling on the water, birds gliding
    //  rain:  clouds drift in, the sun sinks behind the hills, slanted rain, ripple rings on the water
    //  snow:  clouds drift in, soft flakes drift down and sway
    // =====================================================================
    const WEATHER = { sunny: [1, 0, 0], rain: [0, 1, 0], snow: [0, 0, 1] };
    let wTarget = [1, 0, 0], wNow = [1, 0, 0], weatherName = "sunny";
    function setWeather(name, instant) {
      weatherName = WEATHER[name] ? name : "sunny";
      wTarget = WEATHER[weatherName].slice();
      if (instant || still) wNow = wTarget.slice();
      wake();
    }
    // rain and snow are drawn straight on the screen, over the whole scene
    const WVS = `
      attribute vec3 aR;
      uniform float uTime, uMode, uPx;
      varying float vA;
      void main() {
        if (uMode < 0.5) {             // a raindrop: two ends of a short slanted streak
          float sp = 1.6 + 1.2 * fract(aR.x * 7.31);
          float y = 1.2 - fract(aR.y + uTime * sp * 0.42) * 2.5;
          float x = aR.x * 2.6 - 1.3 + (1.2 - y) * 0.1;
          float len = 0.035 + 0.05 * fract(aR.x * 3.17);
          gl_Position = vec4(vec2(x, y) + vec2(-0.1, 1.0) * len * aR.z, 0.0, 1.0);
          gl_PointSize = 1.0;
          vA = 0.22 + 0.4 * fract(aR.y * 5.7);
        } else {                       // a snowflake drifting down and swaying
          float sp = 0.05 + 0.07 * fract(aR.x * 5.13);
          float y = 1.15 - fract(aR.y + uTime * sp) * 2.35;
          float x = aR.x * 2.6 - 1.3 + 0.035 * sin(uTime * 0.7 + aR.y * 23.0) + 0.02 * sin(uTime * 1.9 + aR.x * 31.0);
          gl_Position = vec4(x, y, 0.0, 1.0);
          gl_PointSize = uPx * (0.8 + 1.6 * aR.z);
          vA = 0.35 + 0.55 * aR.z;
        }
      }`;
    const WFS = `
      precision mediump float;
      uniform vec3 uCol; uniform float uK, uPoint;
      varying float vA;
      void main() {
        float a = vA * uK;
        if (uPoint > 0.5) { vec2 d = gl_PointCoord - 0.5; float r = dot(d, d); if (r > 0.25) discard; a *= smoothstep(0.25, 0.02, r); }
        gl_FragColor = vec4(uCol, a);
      }`;
    const wprog = (() => {
      const v = sh(gl.VERTEX_SHADER, WVS), f = sh(gl.FRAGMENT_SHADER, WFS);
      if (!v || !f) return null;
      const pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
      return gl.getProgramParameter(pr, gl.LINK_STATUS) ? pr : null;
    })();
    const WU = {};
    if (wprog) ["uTime", "uMode", "uPx", "uCol", "uK", "uPoint"].forEach((n) => (WU[n] = gl.getUniformLocation(wprog, n)));
    const wA = wprog ? gl.getAttribLocation(wprog, "aR") : -1;
    let wseed = 4242; const wr = () => ((wseed = (wseed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const RAIN = 700, SNOW = 420;
    const rainData = new Float32Array(RAIN * 6); for (let i = 0; i < RAIN; i++) { const x = wr(), y = wr(); rainData.set([x, y, 0, x, y, 1], i * 6); }
    const snowData = new Float32Array(SNOW * 3); for (let i = 0; i < SNOW; i++) snowData.set([wr(), wr(), wr()], i * 3);
    const mkBuf = (arr, usage) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr, usage || gl.STATIC_DRAW); return { b, n: arr.length / 3 }; };
    const rainBuf = mkBuf(rainData), snowBuf = mkBuf(snowData), dynBuf = gl.createBuffer();

    // ---- the sky: a sun with wave-style lines inside it, and line-drawn clouds ----
    const sky = { sun: null, clouds: [] };
    function buildSky(phone) {
      const R = phone ? 0.36 : 0.62, fill = [], outline = [], scan = [];
      const ring = arcPts(0, 0, R, 0, TAU, 48);
      for (let i = 0; i < ring.length - 1; i++) { fill.push(0, 0, 0, ring[i][0], ring[i][1], 0, ring[i + 1][0], ring[i + 1][1], 0); outline.push(ring[i][0], ring[i][1], 0.004, ring[i + 1][0], ring[i + 1][1], 0.004); }
      for (let y = -R + 0.05; y < R; y += phone ? 0.05 : 0.065) { const hw = Math.sqrt(R * R - y * y) - 0.02; if (hw > 0.02) scan.push(-hw, y, 0.002, hw, y, 0.002); }
      sky.sun = { R, pos: phone ? [1.55, 1.42, -12.75] : [6.0, 2.05, -12.75], fill: mkBuf(new Float32Array(fill)), outline: mkBuf(new Float32Array(outline)), scan: mkBuf(new Float32Array(scan)) };
      // clouds: puffs on a flat base, filled with lines like everything else
      const bumps = [[-0.6, 0.05, 0.28], [-0.2, 0.18, 0.38], [0.25, 0.12, 0.32], [0.62, 0.0, 0.24]];
      const top = (x) => bumps.reduce((a, [dx, dy, r]) => (Math.abs(x - dx) < r ? Math.max(a, dy + Math.sqrt(r * r - (x - dx) ** 2)) : a), -1);
      const spots = phone ? [[-1.45, 2.0, 0.62], [0.3, 2.35, 0.5], [1.65, 1.95, 0.7]] : [[-6.2, 2.7, 1.5], [-2.2, 3.25, 1.1], [2.6, 3.05, 1.3], [6.7, 2.65, 1.6]];
      sky.clouds = spots.map(([cx, cy, k]) => {
        const f = [], o = [], sc = [], pts = [];
        for (let x = -0.9; x <= 0.9; x += 0.02) { const tY = top(x); if (tY > 0) pts.push([x, tY]); }
        for (let i = 0; i < pts.length - 1; i++) {
          const [a, ay] = pts[i], [b, by] = pts[i + 1];
          f.push(a * k, 0, 0, b * k, 0, 0, b * k, by * k, 0, a * k, 0, 0, b * k, by * k, 0, a * k, ay * k, 0);
          o.push(a * k, ay * k, 0.004, b * k, by * k, 0.004);
        }
        o.push(pts[0][0] * k, 0, 0.004, pts[pts.length - 1][0] * k, 0, 0.004, pts[0][0] * k, 0, 0.004, pts[0][0] * k, pts[0][1] * k, 0.004, pts[pts.length - 1][0] * k, 0, 0.004, pts[pts.length - 1][0] * k, pts[pts.length - 1][1] * k, 0.004);
        for (let y = 0.04; y < 0.6; y += 0.06) { let st = null; for (let x = -0.92; x <= 0.92; x += 0.01) { const inn = top(x) >= y; if (inn && st === null) st = x; if (!inn && st !== null) { sc.push(st * k, y * k, 0.002, (x - 0.01) * k, y * k, 0.002); st = null; } } }
        return { pos: [cx, cy, -12.3], fill: mkBuf(new Float32Array(f)), outline: mkBuf(new Float32Array(o)), scan: mkBuf(new Float32Array(sc)) };
      });
    }
    // drawn inside drawCity, before the campus, so the hills and buildings sit in front of the sky
    function drawSky(t, fade, dark) {
      if (!sky.sun) return;
      const [sun, rain, snow] = wNow, cloudK = Math.max(rain, snow * 0.85);
      const draw = (buf, mode) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf.b); gl.vertexAttribPointer(cP, 3, gl.FLOAT, false, 0, 0); gl.drawArrays(mode, 0, buf.n); };
      gl.uniform1f(CU.uGrow, 1);
      gl.enableVertexAttribArray(cP);
      // the sun: it sinks behind the hills when the weather turns
      const S = sky.sun, sy = S.pos[1] - (1 - sun) * (S.R * 2 + 1.7);
      if (sun > 0.01) {
        gl.uniform3f(CU.uOff, S.pos[0], sy, S.pos[2]);
        gl.uniform1f(CU.uMode, 0); gl.uniform3f(CU.uCol, bg[0], bg[1], bg[2]); gl.uniform1f(CU.uA, 1);
        gl.depthMask(true); gl.colorMask(false, false, false, false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 2); draw(S.fill, gl.TRIANGLES); gl.disable(gl.POLYGON_OFFSET_FILL); gl.colorMask(true, true, true, true);
        gl.depthMask(false);
        gl.uniform1f(CU.uMode, 1); gl.uniform3f(CU.uCol, hotCol[0], hotCol[1], hotCol[2]);
        gl.uniform1f(CU.uA, (dark ? 0.55 : 0.5) * fade); draw(S.scan, gl.LINES);
        gl.uniform1f(CU.uA, 0.9 * fade); draw(S.outline, gl.LINES);
        // rays, turning slowly
        const rays = [], n = 14, a0 = t * 0.08;
        for (let i = 0; i < n; i++) { const a = a0 + (i / n) * TAU, r1 = S.R * 1.28, r2 = S.R * (i % 2 ? 1.5 : 1.7); rays.push(Math.cos(a) * r1, Math.sin(a) * r1, 0.004, Math.cos(a) * r2, Math.sin(a) * r2, 0.004); }
        gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(rays), gl.DYNAMIC_DRAW); gl.vertexAttribPointer(cP, 3, gl.FLOAT, false, 0, 0);
        gl.uniform1f(CU.uA, 0.75 * fade); gl.drawArrays(gl.LINES, 0, rays.length / 3);
      }
      // clouds slide in from the sides for rain and snow
      if (cloudK > 0.01) sky.clouds.forEach((C) => {
        const side = Math.sign(C.pos[0]) || 1, off = side * (1 - cloudK) * (phoneNow ? 4 : 10);
        gl.uniform3f(CU.uOff, C.pos[0] + off, C.pos[1], C.pos[2]);
        gl.uniform1f(CU.uMode, 0); gl.uniform3f(CU.uCol, bg[0], bg[1], bg[2]); gl.uniform1f(CU.uA, 1);
        gl.depthMask(true); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 2); draw(C.fill, gl.TRIANGLES); gl.disable(gl.POLYGON_OFFSET_FILL);
        gl.depthMask(false);
        gl.uniform1f(CU.uMode, 1); gl.uniform3f(CU.uCol, ink[0], ink[1], ink[2]);
        gl.uniform1f(CU.uA, (dark ? 0.22 : 0.2) * cloudK * fade); draw(C.scan, gl.LINES);
        gl.uniform1f(CU.uA, (dark ? 0.5 : 0.45) * cloudK * fade); draw(C.outline, gl.LINES);
      });
      gl.depthMask(true);
      gl.uniform3f(CU.uOff, 0, 0, 0); gl.uniform1f(CU.uGrow, cityGrow);
    }

    // ---- in front: sparkles and birds (sun), ripples (rain), then the rain and snow themselves ----
    const glints = Array.from({ length: 70 }, () => ({ a: wr(), b: wr(), c: wr() }));
    const birds = [{ x: -9, y: 2.75, v: 0.32, ph: 0 }, { x: -7.6, y: 2.95, v: 0.32, ph: 1.4 }, { x: -6.8, y: 2.6, v: 0.32, ph: 2.6 }, { x: 2, y: 3.3, v: 0.22, ph: 4.0 }];
    const ripples = Array.from({ length: 40 }, () => ({ ph: wr(), x: 0, z: 0, last: 1 }));
    function drawWeatherFront(t, riseK) {
      const [sun, rain, snow] = wNow, dark = document.documentElement.getAttribute("data-theme") === "dark", kx = phoneNow ? 0.42 : 1.75;
      if (cprog && mvp && (sun > 0.01 || rain > 0.01)) {
        gl.useProgram(cprog);
        gl.uniformMatrix4fv(CU.uMVP, false, new Float32Array(mvp));
        gl.uniform1f(CU.uGrow, 1); gl.uniform3f(CU.uOff, 0, 0, 0); gl.uniform1f(CU.uPar, 0); gl.uniform1f(CU.uTime, t);
        if (cW >= 0) gl.disableVertexAttribArray(cW);
        gl.enableVertexAttribArray(cP); gl.depthMask(false);
        const lines = (arr, col, a) => { gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.DYNAMIC_DRAW); gl.vertexAttribPointer(cP, 3, gl.FLOAT, false, 0, 0);
          gl.uniform1f(CU.uMode, 1); gl.uniform1f(CU.uPointMode, 0); gl.uniform3f(CU.uCol, col[0], col[1], col[2]); gl.uniform1f(CU.uA, a); gl.drawArrays(gl.LINES, 0, arr.length / 3); };
        if (sun > 0.01 && sky.sun) {
          // birds gliding across the sky, wings beating now and then
          const seg = [];
          birds.forEach((b) => {
            const span = phoneNow ? 0.1 : 0.16, x = ((((b.x + t * b.v) % 18) + 27) % 18 - 9) * (phoneNow ? 0.32 : 1), y = b.y * (phoneNow ? 0.72 : 1) + 0.08 * Math.sin(t * 0.6 + b.ph), z = -11.2;
            const flap = Math.sin(t * 4.5 + b.ph) * (0.5 + 0.5 * Math.sin(t * 0.7 + b.ph));
            [-1, 1].forEach((d) => { const mx = x + d * span * 0.5, my = y + span * (0.12 + 0.22 * flap), tx = x + d * span, ty = y + span * (0.32 + 0.4 * flap); seg.push(x, y, z, mx, my, z, mx, my, z, tx, ty, z); });
          });
          lines(seg, ink, (dark ? 0.7 : 0.62) * sun);
          // sunlight sparkling on the water, in a column under the sun
          const S = sky.sun, sx = S.pos[0], sz = S.pos[2], pts = [];
          glints.forEach((g) => {
            const z = -6.6 + 7.0 * g.a, along = (1.7 - z) / (1.7 - sz), spread = 0.06 + 0.5 * (1 - along);
            const x = sx * along + (g.b - 0.5) * 2 * spread * (phoneNow ? 0.5 : 1);
            pts.push(x, waveHeight(x, z, t, calm, riseK) + 0.012, z, g.c, 1, 0);
          });
          gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.DYNAMIC_DRAW);
          gl.vertexAttribPointer(cP, 3, gl.FLOAT, false, 24, 0);
          if (cW >= 0) { gl.enableVertexAttribArray(cW); gl.vertexAttribPointer(cW, 3, gl.FLOAT, false, 24, 12); }
          gl.uniform1f(CU.uMode, 2); gl.uniform1f(CU.uPointMode, 1); gl.uniform3f(CU.uCol, hotCol[0], hotCol[1], hotCol[2]); gl.uniform3f(CU.uDim, hotCol[0], hotCol[1], hotCol[2]);
          gl.uniform1f(CU.uPx, (phoneNow ? 2.2 : 2.6) * Math.min(2, devicePixelRatio || 1)); gl.uniform1f(CU.uA, 0.9 * sun);
          gl.drawArrays(gl.POINTS, 0, glints.length);
          if (cW >= 0) gl.disableVertexAttribArray(cW);
        }
        if (rain > 0.01) {
          // ripple rings where drops land on the water
          const seg = [], xr = phoneNow ? 1.5 : 4.4, rs = phoneNow ? 0.7 : 1;
          ripples.forEach((rp) => {
            const k = (t / 1.1 + rp.ph) % 1;
            if (k < rp.last || !rp.z) { rp.x = (wr() * 2 - 1) * xr; rp.z = -5.5 + wr() * 6; }
            rp.last = k;
            const y = waveHeight(rp.x, rp.z, t, calm, riseK) + 0.006, r = (0.03 + 0.2 * k) * rs, n = 16;
            for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = ((i + 1) / n) * TAU; seg.push(rp.x + Math.cos(a) * r, y, rp.z + Math.sin(a) * r * 0.9, rp.x + Math.cos(b) * r, y, rp.z + Math.sin(b) * r * 0.9); }
          });
          lines(seg, ink, (dark ? 0.32 : 0.3) * rain);
        }
        gl.depthMask(true);
        gl.useProgram(prog);
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
      }
      // rain and snow over the whole picture
      if (wprog && (rain > 0.01 || snow > 0.01)) {
        gl.useProgram(wprog);
        gl.disable(gl.DEPTH_TEST);
        gl.uniform1f(WU.uTime, t); gl.uniform3f(WU.uCol, ink[0], ink[1], ink[2]);
        gl.uniform1f(WU.uPx, (phoneNow ? 2.0 : 2.4) * Math.min(2, devicePixelRatio || 1));
        gl.enableVertexAttribArray(wA);
        if (rain > 0.01) { gl.bindBuffer(gl.ARRAY_BUFFER, rainBuf.b); gl.vertexAttribPointer(wA, 3, gl.FLOAT, false, 0, 0); gl.uniform1f(WU.uMode, 0); gl.uniform1f(WU.uPoint, 0); gl.uniform1f(WU.uK, rain * (dark ? 0.9 : 0.8)); gl.drawArrays(gl.LINES, 0, rainBuf.n); }
        if (snow > 0.01) { gl.bindBuffer(gl.ARRAY_BUFFER, snowBuf.b); gl.vertexAttribPointer(wA, 3, gl.FLOAT, false, 0, 0); gl.uniform1f(WU.uMode, 1); gl.uniform1f(WU.uPoint, 1); gl.uniform1f(WU.uK, snow * (dark ? 0.95 : 0.6)); gl.drawArrays(gl.POINTS, 0, snowBuf.n); }
        gl.enable(gl.DEPTH_TEST);
        gl.useProgram(prog);
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
      }
    }

    const m = { x: 0, y: -2, tx: 0, ty: -2, k: 0, tk: 0 };
    let start = performance.now(), riseAt = 0, raf = 0, visible = true, last = start;
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    function frame(now) {
      raf = 0;
      const dt = Math.min(50, now - last); last = now;
      if (!riseAt && document.body.classList.contains("loaded")) riseAt = now;
      const rise = still ? 1 : riseAt ? 1 - Math.pow(1 - Math.min(1, (now - riseAt) / 2600), 3) : 0;
      const f = 1 - Math.pow(0.001, dt / 1000); // frame-rate independent easing
      m.x += (m.tx - m.x) * Math.min(1, f * 6); m.y += (m.ty - m.y) * Math.min(1, f * 6); m.k += (m.tk - m.k) * Math.min(1, f * 2.5);
      const t = still ? 12 : (now - start) / 1000;
      let wBusy = false;
      for (let i = 0; i < 3; i++) { const d = wTarget[i] - wNow[i]; if (Math.abs(d) > 0.002) { wNow[i] += d * Math.min(1, dt * 0.0026); wBusy = true; } else wNow[i] = wTarget[i]; }

      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); // the sky is see-through: the hero's colour and the manta (manta.js) are behind it
      // 0. the campus skyline on the horizon; the water drawn next hides the foot of each building
      stepWindows(dt);
      drawCity(t, rise);
      gl.uniform1f(U.uTime, t); gl.uniform1f(U.uRise, 0.22 + 0.78 * rise); // a gentle swell while loading, full height after
      gl.uniform2f(U.uMouse, m.x, m.y); gl.uniform1f(U.uHotK, m.k);
      gl.uniform3f(U.uColor, bg[0], bg[1], bg[2]); gl.uniform3f(U.uHotColor, hotCol[0], hotCol[1], hotCol[2]);
      // 1. the surface, in the background colour, pushed back a touch so the lines win
      gl.uniform1f(U.uLines, 0); gl.depthMask(true);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibTris); gl.drawElements(gl.TRIANGLES, triCount, gl.UNSIGNED_SHORT, 0);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      // 2. the floating things, so nearer ridges hide them and lines behind them are hidden
      drawFloats(t, 0.22 + 0.78 * rise, rise);
      gl.uniform1f(U.uTime, t); gl.uniform1f(U.uRise, 0.22 + 0.78 * rise);
      gl.uniform2f(U.uMouse, m.x, m.y); gl.uniform1f(U.uHotK, m.k);
      gl.uniform3f(U.uHotColor, hotCol[0], hotCol[1], hotCol[2]);
      // 3. the lines, in the paper colour
      gl.uniform1f(U.uLines, 1); gl.uniform3f(U.uColor, ink[0], ink[1], ink[2]); gl.uniform1f(U.uAlpha, inkAlpha);
      gl.depthMask(false);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibLines); gl.drawElements(gl.LINES, lineCount, gl.UNSIGNED_SHORT, 0);
      gl.depthMask(true);
      // 4. the weather in front: sparkles, birds, ripples, rain and snow
      drawWeatherFront(t, 0.22 + 0.78 * rise);

      const busy = !still || rise < 1 || cityDirty || wBusy || Math.abs(m.k - m.tk) > 0.01 || Math.abs(m.x - m.tx) > 0.002;
      if (busy && visible && !document.hidden) raf = requestAnimationFrame(frame);
    }
    function wake() { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }

    host.addEventListener("pointermove", (e) => {
      const r = host.getBoundingClientRect();
      m.tx = ((e.clientX - r.left) / r.width) * 2 - 1; m.ty = 1 - ((e.clientY - r.top) / r.height) * 2; m.tk = 1;
      if (m.k < 0.02) { m.x = m.tx; m.y = m.ty; }
      wake();
    }, { passive: true });
    host.addEventListener("pointerleave", () => { m.tk = 0; wake(); });
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); }).observe(host);
    document.addEventListener("visibilitychange", wake);
    document.addEventListener("themechange", () => requestAnimationFrame(() => { readTheme(); wake(); }));
    let rt; const again = () => { clearTimeout(rt); rt = setTimeout(() => { resize(); wake(); }, 120); };
    // a phone's address bar showing or hiding while you scroll is not a real resize: the picture keeps its size, so leave it running
    addEventListener("resize", () => { const r = host.getBoundingClientRect(); if (Math.round(r.width) === Math.round(W) && Math.round(r.height) === Math.round(H)) return; again(); });
    if (words && window.ResizeObserver) { let was = 0; new ResizeObserver(() => { const b = Math.round(words.offsetHeight); if (was && b !== was && W < 760) again(); was = b; }).observe(words); }
    cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); host.classList.remove("hl-on"); cv.remove(); });
    // the wave rises once the loading screen has gone; check for that for a few seconds
    const waitLoaded = setInterval(() => { if (document.body.classList.contains("loaded")) { clearInterval(waitLoaded); wake(); } }, 100);
    setTimeout(() => clearInterval(waitLoaded), 15000);

    host.classList.add("hl-on"); // set first, so the theme colours below are read from the wave's own background
    resize();
    wake();
    return {
      redraw: wake,
      setWeather, weather: () => weatherName,
      // how far down the manta may fly (0 top, 1 bottom): a little below the rooftops
      perch: () => (W < 760 ? { right: W / 2 + 42, feet: H - 14 } : null),
      sky: () => { if (!mvp) return 0.4; const base = project(0, 0, -9)[1], roof = blds.reduce((a, b) => Math.min(a, project(0, b.h, b.z)[1]), base); return (roof * 0.5 + base * 0.5) / H; },
      // read-out for checking the skyline: counts, and where building i sits on screen with how many of its windows are on
      city: () => ({ lit: wins.filter((w) => w.on || w.next).length, total: wins.length, buildings: blds.length }),
      building: (i) => { const b = blds[i]; if (!b) return null; const [ax, ay] = screenOf(b.x0, 0, b.z), [bx, by] = screenOf(b.x1, b.h, b.z);
        const mine = wins.filter((w) => w.b === i); return { x: (ax + bx) / 2, y: (ay + by) / 2, lit: mine.filter((w) => w.on || (w.wait && w.next)).length, windows: mine.length }; }
    };
  }

  window.HeroLines = { create };
})();
