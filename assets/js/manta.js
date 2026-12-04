/* The council's manta: a ray made of a few thousand particles that swims behind the whole site.
   One fixed canvas sits under the page (z-index -1), so cards, photos and text are always in front of it.
   On Home it flies in the sky of the hero: the wave's water and skyline, or the campus and the students, are
   drawn in front, and the sky is see-through (hero-lines.js / hero-crowd.js report where the sky ends through
   window.CEC_SKY). There, and only there, it follows the
   pointer. Below the hero, and on every other page, it roams the window at random and takes no notice of it.
   It is a real 3D shape that flaps, glides, banks, now and then rolls over, and leaves a trail of embers.
   Particles part around the pointer and spring back; a click near it scatters them. It goes faint behind text
   that sits straight on the page. Colours follow light / dark and the palette chosen in the admin panel.
   With "reduce motion" it is one still drawing. It draws less by itself on slow devices. */
(function () {
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
  const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // ---------- the shape, seen from above: x forward, z to the right, y up; a = 0 at the spine, 1 at the wing tip ----------
  const SPAN = 1.3, INK = 0, SOFT = 1, HOT = 2, EYE = 3;
  const lead = (a) => 0.55 - 0.1 * smooth(0.02, 0.22, a) - 0.76 * Math.pow(a, 1.75);
  const trail = (a) => -0.56 + 0.36 * Math.sin(Math.PI * 0.86 * Math.pow(a, 0.78));
  const thick = (a, c) => 0.17 * Math.pow(1 - a, 1.7) * Math.sqrt(Math.max(0, Math.sin(Math.PI * clamp(c, 0.02, 0.98))));

  function build(count) {
    seed = 7;
    const P = [], add = (x, y, z, kind, size, tail) => P.push([x, y, z, kind, size, rnd(), tail || 0]);
    const ember = (a) => rnd() < smooth(0.62, 1, a) * 0.85; // the ink warms into orange toward the wing tips
    for (let i = 0; i < count * 0.62; i++) { // wings and back, denser toward the edges
      const s = rnd() < 0.5 ? -1 : 1, a = Math.pow(rnd(), 0.82), c = rnd() < 0.34 ? (rnd() < 0.6 ? Math.pow(rnd(), 3) : 1 - Math.pow(rnd(), 3)) : rnd();
      const x = mix(lead(a), trail(a), c), top = rnd() < 0.8;
      const chevron = top && a > 0.1 && a < 0.42 && Math.abs(x - (0.24 - 0.62 * a)) < 0.045; // the shoulder marks real mantas have
      const edge = c < 0.04 || c > 0.965;
      add(x, thick(a, c) * (top ? 1 : -0.55), s * a * SPAN, chevron || ember(a) ? HOT : edge ? INK : SOFT, chevron ? 1.2 : top ? 0.95 : 0.72);
    }
    const E = Math.round(count * 0.2); // the outline
    for (let i = 0; i < E; i++) {
      const a = Math.pow(i / E, 0.9), front = rnd() < 0.56;
      add(front ? lead(a) : trail(a), 0, (i % 2 ? 1 : -1) * a * SPAN, ember(a) ? HOT : INK, front ? 1.15 : 0.95);
    }
    for (let i = 0; i < count * 0.055; i++) { // head fins, curling forward and in
      const s = i % 2 ? 1 : -1, t = Math.pow(rnd(), 0.9), w = (rnd() - 0.5) * 0.07 * (1 - t * 0.6);
      add(0.5 + 0.33 * t, 0.02 - 0.12 * t * t + w * 0.6, s * (0.15 + 0.055 * Math.sin(t * 2.6) - 0.085 * t * t + w), t > 0.55 + rnd() * 0.4 ? HOT : INK, 1.05);
    }
    for (let i = 0; i < count * 0.02; i++) { const z = (rnd() - 0.5) * 0.27; add(0.56 - z * z * 1.2, -0.02, z, INK, 0.85); } // mouth
    for (let i = 0; i < count * 0.025; i++) { const t = rnd(); add(mix(0.42, -0.54, t), thick(0, t) + 0.012, (rnd() - 0.5) * 0.02, INK, 0.9); } // spine
    for (let i = 0; i < count * 0.05; i++) { const t = Math.pow(rnd(), 1.15), r = 0.018 * (1 - t); add(-0.54 - t, 0.01 + (rnd() - 0.5) * r, (rnd() - 0.5) * r * 2, rnd() < smooth(0.6, 1, t) ? HOT : INK, 1 - 0.35 * t, 1 + t); } // tail
    for (const s of [-1, 1]) for (let i = 0; i < Math.max(14, count * 0.007); i++) { const an = rnd() * TAU, r = Math.sqrt(rnd()) * 0.03; add(0.415 + Math.cos(an) * r, 0.075 + Math.sin(an) * r * 0.5, s * (0.2 + Math.sin(an) * r * 0.7), EYE, 1.2); }
    return P.sort((p, q) => p[3] - q[3]); // kind by kind, so each colour is drawn in one go
  }

  function start() {
    if (document.body.classList.contains("admin-body") || document.getElementById("manta")) return;
    const cv = document.createElement("canvas"); cv.id = "manta"; cv.setAttribute("aria-hidden", "true");
    const ctx = cv.getContext("2d"); if (!ctx) return;
    document.body.prepend(cv);

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, dpr = 1, phone = false, pts = [], N = 0, ox, oy, vx, vy, plankton = [], col, sprites, skip = 1, lean = 1;
    const M = { x: 0, y: 0, vx: 40, vy: -8, yaw: -0.4, roll: 0, spin: 0, spinAt: 16, flap: 0, amp: 1, speed: 1, t: 0, depth: 1, show: 0 };
    const ptr = { x: 0, y: 0, v: 0, on: false, idle: 9 };
    let wave = null, startle = 0, zones = [], region = { t: 0, b: 0, sky: 0 }, sinceLook = 1;

    // ---------- colours ----------
    function colours() {
      const dark = document.documentElement.getAttribute("data-theme") === "dark";
      col = dark ? { ink: "239,233,222", soft: "239,233,222", hot: "249,115,22", eye: "255,190,120", a: 0.95, aura: 0.1 } : { ink: "31,27,22", soft: "52,44,36", hot: "201,77,9", eye: "176,62,4", a: 0.9, aura: 0.09 };
      if (window.Palette && Palette.isDefault && !Palette.isDefault()) { // colours chosen in the admin panel
        const c = (r) => Palette.unit(r).map((v) => Math.round(v * 255)).join(",");
        col.ink = col.soft = c("text"); col.hot = col.eye = c("primary");
      }
      const dot = (c, halo) => {
        const k = document.createElement("canvas"); k.width = k.height = 32; const g = k.getContext("2d"), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
        if (halo) { gr.addColorStop(0, `rgba(${c},1)`); gr.addColorStop(0.3, `rgba(${c},.95)`); gr.addColorStop(0.42, `rgba(${c},.26)`); gr.addColorStop(1, `rgba(${c},0)`); }
        else { gr.addColorStop(0, `rgba(${c},1)`); gr.addColorStop(0.62, `rgba(${c},.95)`); gr.addColorStop(1, `rgba(${c},0)`); }
        g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return k;
      };
      const aura = document.createElement("canvas"); aura.width = aura.height = 128; const g = aura.getContext("2d"), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, `rgba(${col.hot},1)`); gr.addColorStop(0.4, `rgba(${col.hot},.38)`); gr.addColorStop(1, `rgba(${col.hot},0)`); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      sprites = { kind: [dot(col.ink), dot(col.soft), dot(col.hot, dark), dot(col.eye, true)], grow: [1.75, 1.75, dark ? 3.3 : 1.85, 3.1], aura };
    }

    // ---------- sizes ----------
    function rebuild() {
      pts = build(Math.round(phone ? 1600 : 3300)).map((p) => ({ x: p[0], y: p[1], z: p[2], kind: p[3], size: p[4], rnd: p[5], tail: p[6], reach: Math.min(1, Math.abs(p[2]) / SPAN), lift: Math.pow(Math.min(1, Math.abs(p[2]) / SPAN), 1.45) })); N = pts.length;
      ox = new Float32Array(N); oy = new Float32Array(N); vx = new Float32Array(N); vy = new Float32Array(N);
      plankton = Array.from({ length: phone ? 22 : 54 }, () => ({ x: rnd() * W, y: rnd() * H, z: 0.4 + rnd() * 0.9, p: rnd() * TAU, hot: rnd() < 0.25 }));
    }
    const dust = () => { for (let i = 0; i < N; i++) { const an = rnd() * TAU, r = 120 + rnd() * 380; ox[i] = Math.cos(an) * r; oy[i] = Math.sin(an) * r; } }; // it gathers out of loose dust
    function resize() {
      const first = !W, was = phone;
      W = document.documentElement.clientWidth; H = innerHeight; phone = W < 760; dpr = Math.min(lean < 1 ? 1 : 1.75, devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + "px"; cv.style.height = H + "px";
      if (first || was !== phone) rebuild();
      look();
    }
    const unit = () => clamp(Math.min(W, H * 1.2) * 0.165, 66, 176) * M.depth;

    // ---------- what is on screen: how much sky there is, and which text sits straight on the page ----------
    const hero = document.getElementById("hero");
    function look() {
      region.t = 0; region.b = H; region.sky = 0;
      if (hero && window.CEC_SKY) {
        const r = hero.getBoundingClientRect(), end = r.top + r.height * window.CEC_SKY();
        if (end > H * 0.3) { region.t = 70; region.b = Math.min(H, end); region.sky = 1; region.hero = r.bottom;
          const words = phone && hero.querySelector(".hero-text"); // phones: it flies in the clear sky under the words, not behind them
          if (words) region.t = Math.max(70, Math.min(words.getBoundingClientRect().bottom, region.b - 90)); }
      }
      zones = [];
      const u = unit(), range = document.createRange();
      for (const el of document.querySelectorAll("main h1, main h2, main h3, main p, main li")) {
        const b = el.getBoundingClientRect();
        if (b.bottom < M.y - u * 2.4 || b.top > M.y + u * 2.4 || b.right < M.x - u * 2.6 || b.left > M.x + u * 2.6 || !b.width) continue;
        range.selectNodeContents(el); const q = range.getBoundingClientRect(); // the words themselves, not the empty line beside them
        if (q.width) zones.push([q.left, q.top, q.right, q.bottom, el.tagName === "H1" ? (phone ? 0.75 : 0.55) : phone && region.sky ? 0.42 : 0.26]);
        if (zones.length > 13) break;
      }
    }
    // Where there is open page to be seen in: it picks, every few seconds, the emptiest of a few places (not under a card or photo)
    const solid = new Set(["IMG", "CANVAS", "VIDEO", "INPUT", "TEXTAREA", "SELECT", "BUTTON", "IFRAME"]);
    function covered(x, y) {
      for (let el = document.elementFromPoint(x, y); el && el !== document.body; el = el.parentElement) {
        if (solid.has(el.tagName)) return 1;
        const c = getComputedStyle(el), a = /rgba?\(([^)]+)\)/.exec(c.backgroundColor);
        if (c.backgroundImage.includes("url(") || (a && (a[1].split(/[ ,/]+/)[3] ?? 1) > 0.5)) return 1;
      }
      return 0;
    }
    let spot = null, nextSpot = 0, pace = 1, wob = 0;
    function choose() {
      const u = unit(); let best = null, top = -9;
      for (let k = 0; k < 10; k++) {
        const x = W * (0.07 + 0.86 * Math.random()), y = H * (0.16 + 0.7 * Math.random());
        let s = Math.min(1, Math.hypot(x - M.x, y - M.y) / (W * 0.4)) * 1.3 + Math.random() * 0.4; // not too near where it already is
        for (const [dx, dy] of [[0, 0], [-0.8, -0.3], [0.8, 0.3], [0.3, -0.7], [-0.3, 0.7]]) s -= covered(clamp(x + dx * u, 1, W - 2), clamp(y + dy * u, 1, H - 2)) * 0.6;
        if (s > top) { top = s; best = [x, y]; }
      }
      spot = best; nextSpot = M.t + 3.5 + Math.random() * 6; pace = 0.7 + Math.random() * 0.75; wob = Math.random() * TAU; // sometimes lazy, sometimes quick
    }
    function hush(x, y) { // 1 on open page, down to 0.26 behind words (0.55 behind a page's big title)
      let k = 1;
      for (let i = 0; i < zones.length; i++) {
        const z = zones[i], d = Math.max(z[0] - x, x - z[2], z[1] - y, y - z[3]);
        if (d < 26) { const v = d <= 2 ? z[4] : z[4] + (1 - z[4]) * ((d - 2) / 24); if (v < k) k = v; }
      }
      return k;
    }

    // ---------- where it wants to go ----------
    function steer(dt) {
      const t = M.t, u = unit(), sky = region.sky;
      let gx, gy; const top = region.t, h = Math.max(60, region.b - top);
      if (sky) { // round the headline rather than over it: a wide, slow loop in the sky
        const an = t * 0.2 + 2.5, c = Math.cos(an), side = Math.sign(c) * Math.pow(Math.abs(c), 0.55); // it lingers at the sides
        gx = W * (0.5 + (phone ? 0.32 : 0.385) * side + 0.03 * Math.sin(t * 0.7)); gy = top + h * (0.48 + 0.33 * Math.sin(an) + 0.06 * Math.sin(t * 0.9));
      } else {
        if (!spot || t > nextSpot || Math.hypot(spot[0] - M.x, spot[1] - M.y) < u * 0.7) choose();
        gx = spot[0] + Math.sin(t * 0.8 + wob) * u * 0.8; gy = spot[1] + Math.cos(t * 0.6 + wob) * u * 0.7; // never a straight line
      }
      ptr.idle += dt;
      const dx = ptr.x - M.x, dy = ptr.y - M.y, d = Math.hypot(dx, dy);
      // In the hero it follows the pointer, gliding in a small circle round it when it stops. It stays in the sky, so over
      // the water or the road it keeps level with the pointer from above.
      const follow = sky && ptr.on && ptr.y < region.hero, k = follow ? 1.9 : sky ? 1 : pace;
      if (follow) { const still = smooth(0.2, 1.2, ptr.idle), an = t * 1.15; gx = ptr.x + Math.cos(an) * u * 0.9 * still; gy = ptr.y + Math.sin(an) * u * 0.65 * still; }
      gx = clamp(gx, u * 0.5, W - u * 0.5); gy = clamp(gy, top + u * 0.35, region.b - u * (sky ? 0.75 : 0.35));
      let ax = (gx - M.x) * 0.5 * k * k - M.vx * 0.62 * k, ay = (gy - M.y) * 0.5 * k * k - M.vy * 0.62 * k;
      if (startle > 0) { const q = Math.max(60, d); ax -= (dx / q) * 560 * startle; ay -= (dy / q) * 560 * startle; startle = Math.max(0, startle - dt * 1.1); }
      const m = Math.hypot(ax, ay), lim = 400 * k * k; if (m > lim) { ax *= lim / m; ay *= lim / m; }
      M.vx += ax * dt; M.vy += ay * dt;
      const sp = Math.hypot(M.vx, M.vy), max = u * 2 * k; if (sp > max) { M.vx *= max / sp; M.vy *= max / sp; }
      M.x += M.vx * dt; M.y += M.vy * dt;
      if (sp > 5) { // it faces the way it swims and leans into its turns
        const want = Math.atan2(M.vy / 0.8, M.vx), df = Math.atan2(Math.sin(want - M.yaw), Math.cos(want - M.yaw)), turn = df * Math.min(1, dt * (follow ? 3.4 : 2.1));
        M.yaw += turn; M.roll += (clamp((turn / Math.max(dt, 0.001)) * 0.6, -0.8, 0.8) - M.roll) * Math.min(1, dt * 2.4);
      }
      M.speed += (clamp(sp / (u * 0.9), 0.5, 1.8) - M.speed) * Math.min(1, dt * 2);
      M.amp = 0.62 + 0.38 * Math.sin(t * 0.41) * Math.sin(t * 0.17 + 1); // a few strong beats, then a glide
      M.flap += dt * (1.0 + 1.35 * M.speed) * (0.75 + 0.35 * M.amp);
      M.depth += ((sky ? 0.84 : 1) * (1 + 0.1 * Math.sin(t * 0.23)) - M.depth) * Math.min(1, dt * 1.4); // smaller and further away in the sky
      if (t > M.spinAt) { const k = (t - M.spinAt) / 2.6; M.spin = TAU * smooth(0, 1, k); if (k >= 1) { M.spin = 0; M.spinAt = t + 22 + Math.random() * 16; } } // and now and then it rolls right over
      M.show += (1 - M.show) * Math.min(1, dt * 1.6);
    }

    // ---------- 3D to screen ----------
    let cy, sy, cr, sr, U, up = 0, out = [0, 0, 0]; const cp = Math.cos(0.92), sp = Math.sin(0.92);
    function pose() { const r = M.roll + M.spin; cy = Math.cos(M.yaw); sy = Math.sin(M.yaw); cr = Math.cos(r); sr = Math.sin(r); U = unit(); }
    function project(x, y, z, tail, a = Math.min(1, Math.abs(z) / SPAN), l = Math.pow(a, 1.45)) {
      const f = M.flap;
      if (tail) { const q = tail - 1; y += Math.sin(f - q * 3.2) * 0.1 * q; z += Math.sin(f * 0.55 - q * 2.6) * 0.16 * q - M.roll * 0.35 * q * q; up = 0; }
      else { // a travelling wave: the tips follow the shoulders, the back of the wing follows the front
        const ph = f - a * 1.55 + (x - 0.1) * 0.75, A = l * (0.55 + 0.45 * M.amp), s = Math.sin(ph);
        y += A * (0.5 * s + 0.1) + 0.02 * Math.sin(f); z *= 1 - 0.13 * A * Math.abs(s); x -= 0.07 * A * Math.cos(ph); up = A * Math.cos(ph);
      }
      const Y = y * cr - z * sr, z1 = y * sr + z * cr, X = x * cy - z1 * sy, Z = x * sy + z1 * cy, d = 1 / (1 - (Y * sp + Z * cp) * 0.16);
      out[0] = M.x + X * U * d; out[1] = M.y + (Z * sp - Y * cp) * U * d; out[2] = d;
    }

    // ---------- embers left behind by the wing tips and the tail ----------
    const embers = Array.from({ length: 170 }, () => ({ life: 0 })); let nextEmber = 0, owed = 0;
    function shed(dt) {
      owed += dt * (14 + 26 * M.speed) * (phone ? 0.5 : 1);
      while (owed > 1) {
        owed--; const which = rnd(), e = embers[nextEmber = (nextEmber + 1) % embers.length];
        if (which < 0.4) project(trail(0.97), 0, SPAN * 0.97); else if (which < 0.8) project(trail(0.97), 0, -SPAN * 0.97); else project(-1.5, 0, 0, 1.96);
        e.x = out[0]; e.y = out[1]; e.vx = M.vx * 0.12 + (rnd() - 0.5) * 12; e.vy = M.vy * 0.12 + (rnd() - 0.5) * 12; e.max = e.life = 1.4 + rnd() * 1.8; e.s = 0.6 + rnd() * 0.9;
      }
    }

    function render(dt) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H); pose();
      const A = col.a * M.show * (region.sky ? 1 : 0.86), size = clamp(U / 104, 0.8, 1.6) * (1 + 0.22 * (skip - 1)), kinds = sprites.kind;
      // a soft warm light under it
      ctx.globalAlpha = col.aura * M.show * hush(M.x, M.y); const ar = U * 1.75; ctx.drawImage(sprites.aura, M.x - ar, M.y - ar * 0.8, ar * 2, ar * 1.6);
      // drifting specks, pushed along by the wings
      for (const s of plankton) {
        const dx = s.x - M.x, dy = s.y - M.y, d2 = dx * dx + dy * dy, R = U * 1.7, k = d2 < R * R ? 1 - Math.sqrt(d2) / R : 0;
        s.x += (Math.sin(M.t * 0.3 + s.p) * 5 * s.z + (dx * 0.9 + M.vx * 0.5) * k) * dt; s.y += (-6 * s.z + Math.cos(M.t * 0.4 + s.p) * 4 + (dy * 0.9 + M.vy * 0.5) * k) * dt;
        if (s.x < -10) s.x = W + 10; if (s.x > W + 10) s.x = -10; if (s.y < -10) s.y = H + 10; if (s.y > H + 10) s.y = -10;
        const q = 2.6 * s.z; ctx.globalAlpha = clamp((0.2 + 0.16 * Math.sin(M.t + s.p)) * A, 0, 1); ctx.drawImage(kinds[s.hot ? HOT : INK], s.x, s.y, q, q);
      }
      for (const e of embers) {
        if (e.life <= 0) continue; e.life -= dt; if (e.life <= 0) continue;
        e.x += e.vx * dt; e.y += (e.vy - 4) * dt; e.vx *= 1 - dt * 0.8; e.vy *= 1 - dt * 0.8;
        const k = e.life / e.max, q = e.s * size * sprites.grow[HOT] * (0.5 + 0.7 * k); ctx.globalAlpha = 0.75 * k * k * A * hush(e.x, e.y); ctx.drawImage(kinds[HOT], e.x - q / 2, e.y - q / 2, q, q);
      }
      // the manta: every particle is on a spring, pushed by the pointer and by a click's ripple
      const R = U * 0.62, R2 = R * R, push = 1500 + 2600 * Math.min(1, ptr.v / 900), damp = Math.exp(-dt * 5.2), quiet = zones.length > 0;
      if (wave) { wave.r += dt * 900; if (wave.r > wave.max) wave = null; }
      for (let i = 0; i < N; i += skip) {
        const p = pts[i], kind = p.kind; project(p.x, p.y, p.z, p.tail, p.reach, p.lift);
        let x = out[0] + ox[i], y = out[1] + oy[i], fx = -ox[i] * 34, fy = -oy[i] * 34;
        if (ptr.on) { const dx = x - ptr.x, dy = y - ptr.y, d2 = dx * dx + dy * dy; if (d2 < R2) { const d = Math.sqrt(d2) || 1, k = 1 - d / R, g = k * k * push * (0.6 + 0.8 * p.rnd) / d; fx += dx * g; fy += dy * g; } }
        if (wave) { const dx = x - wave.x, dy = y - wave.y, d = Math.hypot(dx, dy) || 1, g = 1 - Math.abs(d - wave.r) / 80; if (g > 0) { const q = g * 8200 * (0.4 + p.rnd) / d; fx += dx * q; fy += dy * q; } }
        vx[i] = (vx[i] + fx * dt) * damp; vy[i] = (vy[i] + fy * dt) * damp; ox[i] += vx[i] * dt; oy[i] += vy[i] * dt;
        const loose = Math.min(1, (Math.abs(ox[i]) + Math.abs(oy[i])) / 120), tw = 0.84 + 0.16 * Math.sin(M.t * 2 + p.rnd * 40);
        const al = (kind === SOFT ? 0.6 : kind === EYE ? 1 : 0.88) * A * tw * (0.76 + 1.3 * (out[2] - 0.9)) * (1 + 0.3 * up) * (1 - 0.35 * loose) * (quiet ? hush(x, y) : 1);
        if (al < 0.02) continue;
        const s = p.size * size * out[2] * sprites.grow[kind]; ctx.globalAlpha = al > 1 ? 1 : al; ctx.drawImage(kinds[kind], x - s / 2, y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
    }

    // ---------- running ----------
    const ready = () => !document.body.classList.contains("is-loading"); // Home: wait for the loading screen
    let raf = 0, last = 0, slow = 0, seen = 0, gap = 17;
    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (now - last < 10.5) return; // smooth, without working twice as hard on 144 Hz screens
      const real = now - last, dt = Math.min(0.034, real / 1000); last = now;
      if (!ready()) return;
      M.t += dt; ptr.v *= Math.exp(-dt * 4);
      if ((sinceLook += dt) > 0.14) { sinceLook = 0; look(); }
      const t0 = performance.now(); steer(dt); shed(dt); render(dt); const cost = performance.now() - t0;
      gap = gap * 0.95 + Math.min(real, 60) * 0.05; // how long frames really take, painting included
      if (++seen > 90) { slow = slow * 0.97 + cost * 0.03; if ((slow > 9 || gap > 23) && skip < 4) { lean = 0.5; skip++; slow = 4; gap = 17; seen = 45; resize(); } } // this device is struggling (a slow phone): fewer particles
    }
    function run() {
      if (document.hidden) { cancelAnimationFrame(raf); raf = 0; return; }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }
    function stillFrame() {
      look(); ox.fill(0); oy.fill(0); M.show = 1; M.yaw = -0.5; M.flap = 0.9; M.roll = 0.12; M.depth = region.sky ? 0.84 : 1;
      M.x = W * (phone ? 0.68 : 0.83); M.y = region.sky ? region.t + (region.b - region.t) * 0.5 : H * 0.36; look(); render(0);
    }
    const KEY = "cec-manta"; // it carries on from where it was on the last page
    function restore() {
      let s = null; try { s = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) {}
      if (s && Date.now() - s.at < 6000) { Object.assign(M, { x: s.x * W, y: s.y * H, vx: s.vx, vy: s.vy, yaw: s.yaw, flap: s.flap, t: s.t, spinAt: Math.max(s.spinAt, s.t + 4), show: 0.9 }); return; }
      M.t = 1 + Math.random() * 8; M.spinAt = M.t + 14; M.x = W * 0.78; M.y = region.t + (region.b - region.t) * 0.42; dust();
    }
    addEventListener("pagehide", () => { if (M.show > 0.2) try { sessionStorage.setItem(KEY, JSON.stringify({ x: M.x / W, y: M.y / H, vx: M.vx, vy: M.vy, yaw: M.yaw, flap: M.flap, t: M.t, spinAt: M.spinAt, at: Date.now() })); } catch (e) {} });

    colours(); resize();
    if (still) {
      const go = () => (ready() ? stillFrame() : setTimeout(go, 120)); go();
      let sT; addEventListener("scroll", () => { clearTimeout(sT); sT = setTimeout(stillFrame, 60); }, { passive: true });
    } else {
      restore(); run();
      const move = (e) => { if (ptr.on) ptr.v = Math.min(1600, Math.max(ptr.v, Math.hypot(e.clientX - ptr.x, e.clientY - ptr.y) * 22)); ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = true; ptr.idle = 0; };
      addEventListener("pointermove", move, { passive: true });
      addEventListener("pointerdown", (e) => { move(e); const u = unit(); if (Math.hypot(ptr.x - M.x, ptr.y - M.y) < u * 1.7) { wave = { x: ptr.x, y: ptr.y, r: 0, max: u * 3.4 }; startle = 1; } }, { passive: true });
      for (const n of ["pointerup", "pointercancel"]) addEventListener(n, (e) => { if (e.pointerType === "touch") ptr.on = false; }, { passive: true });
      document.documentElement.addEventListener("pointerleave", () => (ptr.on = false));
      let sY = scrollY, spotY = scrollY; addEventListener("scroll", () => { const d = scrollY - sY; sY = scrollY; M.vy -= clamp(d, -50, 50) * 1.1; sinceLook = 1; if (Math.abs(scrollY - spotY) > 260) { spotY = scrollY; nextSpot = 0; } }, { passive: true }); // the page flows past it
      document.addEventListener("visibilitychange", run);
    }
    document.addEventListener("themechange", () => requestAnimationFrame(() => { colours(); if (still) stillFrame(); }));
    let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (phone && document.documentElement.clientWidth === W && Math.abs(innerHeight - H) < 120) return; resize(); if (still) stillFrame(); }, 140); }); // a phone's address bar hiding is not a resize
    window.CECManta = { state: M, pointer: ptr, region: () => region, count: () => Math.ceil(N / skip), cost: () => slow, place: (x, y, yaw) => { M.x = x; M.y = y; if (yaw != null) M.yaw = yaw; ox.fill(0); oy.fill(0); M.show = 1; } };
  }
  document.readyState === "loading" ? addEventListener("DOMContentLoaded", start) : start();
})();
