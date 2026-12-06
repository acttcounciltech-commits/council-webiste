/* Home loading screen, two styles chosen in Admin (Site settings → Home page → Loading screen):
   "campus": the college is drawn in thin lines and its windows light up as the site loads.
   "stars":  small specks gather into ACTT, an orange wave fills the letters, then they burst
             and the screen lifts away in strips.
   index.html sets the progress with CecLoader.set(0..1) and ends it with CecLoader.finish(reveal). */
window.CecLoader = (function () {
  const box = document.getElementById("loader");
  if (!box || !window.requestAnimationFrame) return null;
  const style = box.dataset.style === "stars" ? "stars" : "campus";
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, at, parent) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; };
  const css = (v, fb) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || fb;
  let k = 0, raf = 0, stopped = false;
  const api = { style, set(p) { if (Number.isFinite(p)) k = Math.max(k, Math.min(1, p)); }, min: style === "stars" ? 2400 : 1500, finish: null };

  /* ---------- campus ---------- */
  if (style === "campus") {
    const wins = [], wg = box.querySelector(".lc-wins"), wv = box.querySelector(".lc-wave");
    const add = (x, y) => wins.push(el("rect", { class: "lc-win", x, y, width: 10, height: 12, rx: 1.5 }, wg));
    for (const y of [172, 196]) for (let i = 0; i < 5; i++) { add(122 + i * 20, y); add(422 + i * 20, y); }
    for (const y of [124, 148, 172]) for (let i = 0; i < 7; i++) add(246 + i * 22, y);
    for (let i = wins.length - 1; i > 0; i--) { const j = (i * 7919) % (i + 1); [wins[i], wins[j]] = [wins[j], wins[i]]; } // a fixed shuffle
    [[246, 3, .03, 0], [257, 2.5, .026, 1.4], [268, 2, .022, 2.6]].forEach(([y, a, f, p], i) => {
      let d = ""; for (let x = 20; x <= 620; x += 8) d += (x === 20 ? "M" : "L") + x + " " + (y + Math.sin(x * f + p) * a).toFixed(1);
      el("path", { class: "lc-line lc-soft", pathLength: 1, d, style: `animation-delay:${.9 + i * .15}s` }, wv);
    });
    let lit = -1;
    const frame = () => {
      const n = Math.floor(k * wins.length);
      if (n !== lit) { lit = n; wins.forEach((w, i) => w.classList.toggle("on", i < n)); }
      if (!stopped) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    api.finish = (reveal) => {
      k = 1; wins.forEach((w) => w.classList.add("on"));
      setTimeout(() => { box.classList.add("full"); setTimeout(() => { stopped = true; reveal(); box.classList.add("done"); setTimeout(() => box.remove(), 900); }, still ? 100 : 380); }, still ? 0 : 350);
    };
    return api;
  }

  /* ---------- stars ---------- */
  const cv = box.querySelector(".ls-cv"), cx = cv.getContext("2d"), slot = box.querySelector(".ls-slot");
  const lq = document.createElement("canvas"), lx = lq.getContext("2d"), mk = document.createElement("canvas");
  const o = { P: [], W: 0, H: 0, mouse: { x: -1e4, y: -1e4 }, done: 0, burst: 0, t0: performance.now(), ready: false };
  const colours = () => { o.ink = css("--text", "#1f1b16"); o.hot = css("--cta", "#f97316"); o.acc = css("--accent", "#b4532a"); };
  const FONT = '"DM Serif Display", Georgia, serif';
  function build() {
    const r = box.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    o.W = r.width; o.H = r.height; o.dpr = dpr; o.small = o.W < 760;
    cv.width = Math.round(o.W * dpr); cv.height = Math.round(o.H * dpr); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const s = slot.getBoundingClientRect(), w = Math.max(1, Math.round(s.width)), h = Math.max(1, Math.round(s.height));
    const oc = document.createElement("canvas"); oc.width = w; oc.height = h; const g = oc.getContext("2d");
    let fs = h * 1.02; g.font = `400 ${fs}px ${FONT}`;
    const mw = g.measureText("ACTT").width; if (mw > w * .96) fs *= w * .96 / mw;
    const write = (c) => { c.font = `400 ${fs}px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#000"; c.fillText("ACTT", w / 2, h / 2 + fs * .06); };
    write(g);
    const data = g.getImageData(0, 0, w, h).data, step = Math.max(3, Math.round(w / 150)), P = [];
    let minY = h, maxY = 0;
    for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) if (data[(y * w + x) * 4 + 3] > 140) {
      minY = Math.min(minY, y); maxY = Math.max(maxY, y);
      P.push({ tx: s.left + x + (Math.random() - .5) * step * .7, ty: s.top + y + (Math.random() - .5) * step * .7, x: Math.random() * o.W, y: Math.random() * o.H,
        vx: 0, vy: 0, r: .8 + Math.random() * 1.1, hot: Math.random() < .14, th: Math.min(.6, (x / w) * .44 + Math.random() * .16), a: 0, s: 1 }); // they gather in the first 60%, so the fill has time to rise
    }
    // a few never join, drifting like Manta's specks
    for (let i = 0, n = o.small ? 45 : 90; i < n; i++) P.push({ x: Math.random() * o.W, y: Math.random() * o.H, vx: 0, vy: 0, r: .6 + Math.random() * 1.2, hot: Math.random() < .2, th: 9, a: 0, s: 1 });
    if (still) P.forEach((p) => { if (p.th < 9) { p.x = p.tx; p.y = p.ty; } p.a = 1; });
    mk.width = lq.width = Math.round(w * dpr); mk.height = lq.height = Math.round(h * dpr);
    const m = mk.getContext("2d"); m.setTransform(dpr, 0, 0, dpr, 0, 0); write(m);
    o.bubs = Array.from({ length: 18 }, (_, i) => ({ x: w * (.04 + .92 * ((i * .618) % 1)), sp: .22 + (i * 13 % 7) / 25, ph: (i * .37) % 1, r: 1 + (i * 37 % 10) / 6 }));
    // keep specks that already found their place where they were
    if (o.P.length) P.forEach((p, i) => { const q = o.P[i]; if (q) { p.x = q.x; p.y = q.y; } });
    o.P = P; o.s = { left: s.left, top: s.top, w, h, minY, maxY }; colours(); o.ready = true;
  }
  function frame(now) {
    if (stopped) return;
    raf = requestAnimationFrame(frame);
    if (!o.ready) return;
    const { W, H, P, mouse, s } = o, time = (now - o.t0) / 1000, ccx = W / 2, ccy = H / 2;
    cx.clearRect(0, 0, W, H);
    // the orange surface inside the letters
    const L = Math.max(0, Math.min(1, (k - .2) / .8)), over = o.done ? Math.min(1, (now - o.done) / 500) : 0, span = s.maxY - s.minY + 16;
    const lev = s.maxY + 5 - span * (L + over * (1.12 - L)), amp = (still ? 0 : 5) * (1 - over);
    const surf = (x) => lev + Math.sin(x * .035 + time * 2.4) * amp + Math.sin(x * .013 - time * 1.6) * amp * .5;
    const groups = { ink: [], hot: [], inkFree: [], hotFree: [] }, streaks = { ink: [], hot: [] };
    for (const p of P) {
      const joined = k >= p.th && !o.burst;
      if (o.burst) {
        if (!p.kick) { const dx = p.x - ccx, dy = p.y - ccy, d = Math.hypot(dx, dy) || 1, f = 3 + Math.random() * 7; p.vx += dx / d * f; p.vy += dy / d * f - 1; p.kick = 1; p.s = 1; if (p.th < 9) p.hot = Math.random() < .6; }
        p.vx *= .97; p.vy *= .97;
      } else if (joined) {
        // a soft spring with a little sideways pull, so each speck curves in rather than shooting straight
        const dx = p.tx - p.x, dy = p.ty - p.y;
        p.vx += dx * .009 - dy * .0025; p.vy += dy * .009 + dx * .0025; p.vx *= .87; p.vy *= .87; p.a = Math.min(1, p.a + .05);
        // under the orange surface a settled speck melts into it
        const under = Math.abs(dx) + Math.abs(dy) < 3 && p.ty - s.top > surf(p.tx - s.left) + 1; p.s += ((under ? 0 : 1) - p.s) * .14;
      } else {
        const ang = Math.sin(p.x * .0035 + time * .35) * 2.2 + Math.cos(p.y * .004 - time * .25) * 2.2;
        p.vx += Math.cos(ang) * .035; p.vy += Math.sin(ang) * .035; p.vx *= .965; p.vy *= .965; p.a = Math.min(.42, p.a + .015);
        if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10; if (p.y < -10) p.y = H + 10; if (p.y > H + 10) p.y = -10;
      }
      const mx = p.x - mouse.x, my = p.y - mouse.y, md = mx * mx + my * my;
      if (md < 6400 && !o.burst && p.s > .5) { const d = Math.sqrt(md) || 1, f = (80 - d) * .05; p.vx += mx / d * f; p.vy += my / d * f; }
      p.x += p.vx; p.y += p.vy;
      if (still && joined) { p.x = p.tx; p.y = p.ty; }
      const r = p.r * p.s; if (r < .15) continue;
      if (Math.abs(p.vx) + Math.abs(p.vy) > 2.2 && (p.a > .05 || o.burst)) streaks[p.hot ? "hot" : "ink"].push(p);
      else (joined || o.burst ? groups[p.hot ? "hot" : "ink"] : groups[p.hot ? "hotFree" : "inkFree"]).push([p, r]);
    }
    const la = o.burst ? Math.max(0, 1 - (now - o.burst) / 200) : 1;
    if (la > 0 && lev < s.maxY + 4) {
      const { w, h, minY, maxY } = s, d = o.dpr;
      lx.setTransform(d, 0, 0, d, 0, 0); lx.globalCompositeOperation = "source-over"; lx.clearRect(0, 0, w, h);
      const body = (off, f) => { lx.beginPath(); lx.moveTo(-10, h + 10); for (let x = -10; x <= w + 10; x += 8) lx.lineTo(x, f(x + off)); lx.lineTo(w + 10, h + 10); lx.closePath(); lx.fill(); };
      lx.fillStyle = o.acc; lx.globalAlpha = .45; body(60, (x) => surf(x * .9) - 4);
      const gr = lx.createLinearGradient(0, minY, 0, maxY); gr.addColorStop(0, o.hot); gr.addColorStop(1, o.acc);
      lx.fillStyle = gr; lx.globalAlpha = 1; body(0, surf);
      if (!o.done && k > .25) { lx.fillStyle = "#fff"; lx.globalAlpha = .55; lx.beginPath(); for (const b of o.bubs) { const u = (time * b.sp + b.ph) % 1, y = maxY - u * (maxY - lev), x = b.x + Math.sin(time * 2 + b.ph * 9) * 3; if (y > surf(x) + 5) { lx.moveTo(x + b.r, y); lx.arc(x, y, b.r, 0, 6.2832); } } lx.fill(); }
      if (o.done) { const sx = (now - o.done) / 700 * (w + 300) - 150, sg = lx.createLinearGradient(sx - 80, 0, sx + 80, 0); sg.addColorStop(0, "rgba(255,255,255,0)"); sg.addColorStop(.5, "rgba(255,255,255,.6)"); sg.addColorStop(1, "rgba(255,255,255,0)"); lx.fillStyle = sg; lx.globalAlpha = 1; lx.fillRect(0, 0, w, h); }
      lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalAlpha = 1; lx.globalCompositeOperation = "destination-in"; lx.drawImage(mk, 0, 0); lx.globalCompositeOperation = "source-over";
      cx.globalAlpha = la; cx.drawImage(lq, s.left, s.top, w, h); cx.globalAlpha = 1;
    }
    const fade = o.burst ? Math.max(0, 1 - (now - o.burst) / 750) : 1;
    const dots = (list, colour, alpha) => { if (!list.length) return; cx.fillStyle = colour; cx.globalAlpha = alpha; cx.beginPath(); for (const [p, r] of list) { cx.moveTo(p.x + r, p.y); cx.arc(p.x, p.y, r, 0, 6.2832); } cx.fill(); };
    dots(groups.inkFree, o.ink, .32 * fade); dots(groups.hotFree, o.hot, .5 * fade);
    dots(groups.ink, o.ink, .9 * fade);
    if (!o.small) { cx.shadowColor = o.hot; cx.shadowBlur = 6; } // the glow is costly on phones
    dots(groups.hot, o.hot, fade); cx.shadowBlur = 0;
    for (const key of ["ink", "hot"]) {
      const list = streaks[key]; if (!list.length) continue;
      cx.strokeStyle = key === "hot" ? o.hot : o.ink; cx.globalAlpha = .55 * fade; cx.lineCap = "round";
      for (const p of list) { const sp = Math.hypot(p.vx, p.vy), len = Math.min(16, sp * 1.4) / sp; cx.lineWidth = p.r * 1.3; cx.beginPath(); cx.moveTo(p.x - p.vx * len, p.y - p.vy * len); cx.lineTo(p.x, p.y); cx.stroke(); }
    }
    cx.globalAlpha = 1;
    if (o.burst && now - o.burst > 900) stopped = true; // all gone: stop drawing
  }
  const start = () => { try { build(); } catch (e) { o.ready = false; } };
  // the letters are drawn in the site's serif, so wait for it (briefly)
  Promise.race([document.fonts && document.fonts.load ? document.fonts.load(`400 100px ${FONT}`) : Promise.resolve(), new Promise((r) => setTimeout(r, 900))]).then(start, start);
  raf = requestAnimationFrame(frame);
  box.addEventListener("pointermove", (e) => { o.mouse.x = e.clientX; o.mouse.y = e.clientY; });
  box.addEventListener("pointerleave", () => { o.mouse.x = o.mouse.y = -1e4; });
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (!o.burst && o.ready && Math.abs(box.getBoundingClientRect().width - o.W) > 40) build(); }, 200); });
  new MutationObserver(colours).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "style"] });
  api.finish = (reveal) => {
    k = 1; o.done = performance.now();
    setTimeout(() => {
      o.burst = performance.now(); box.classList.add("full", "lift"); reveal();
      setTimeout(() => { stopped = true; box.classList.add("done"); setTimeout(() => box.remove(), 800); }, still ? 200 : 1400);
    }, still ? 100 : 750);
  };
  return api;
})();
