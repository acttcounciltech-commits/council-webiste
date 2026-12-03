/* Acto, the council's owl: a small mascot that lives on every public page.
   He stands beside the main button or form on screen, flies to the next one as you scroll, and waits in the corner
   when there is no free place. He wakes up and waves when the page opens, watches what is typed, looks puzzled when
   a form needs fixing, celebrates when it is sent, gets excited over main buttons and falls asleep when left alone.
   He never covers text or buttons: a place is used only when it is empty. He is drawn here (no library, no pictures);
   styles are in assets/css/mascot.css. "Hide Acto" in his bubble, or at the bottom of the page, turns him off. */
(function () {
  "use strict";
  const me = document.currentScript;
  if (window.top !== window || document.getElementById("acto") || !document.querySelector("main")) return;
  const KEY = "cec-acto", SEEN = "cec-acto-seen";
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), fine = matchMedia("(hover: hover) and (pointer: fine)");
  const $ = (s, r) => (r || document).querySelector(s), html = document.documentElement;
  const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch (e) { return null; } };
  const parts = location.pathname.replace(/\.html$/, "").split("/").filter(Boolean);
  const pageKey = (parts[0] === "pages" ? parts[1] : parts[parts.length - 1]) || "index";

  // ---------- what he says ----------
  const go = (href) => () => { location.href = href; };
  const focus = (sel) => () => { const f = $(sel); if (!f) return; f.scrollIntoView({ block: "center", behavior: calm.matches ? "auto" : "smooth" }); f.focus({ preventScroll: true }); };
  const HELLO = {
    index: "Hello! I'm Acto, the council's owl. Want to see what's on?",
    about: "Hello! I'm Acto. This page is about the people I work with.",
    events: "Hello! I'm Acto. Pick an event to read more.",
    calendar: "Hello! I'm Acto. Every date is on this page.",
    gallery: "Hello! I'm Acto. Tap a photo to see it bigger.",
    blog: "Hello! I'm Acto. These are stories from campus.",
    notices: "Hello! I'm Acto. New notices are kept here.",
    opportunities: "Hello! I'm Acto. Check the closing dates first.",
    help: "Hello! I'm Acto. Ask the council anything here.",
    join: "Hello! I'm Acto. Want to join the council?",
    community: "Hello! I'm Acto. Share what you have made.",
  };
  const TIPS = {
    index: ["Scroll down. I'll come with you.", "Tap the moon or sun at the top to change the colours."],
    about: ["Want to work with them? Look at the Join page."],
    events: ["Use the buttons to see one kind of event.", "Old events are further down the page."],
    calendar: ["Use the arrows to change the month."],
    gallery: ["The buttons above the photos choose one kind."],
    help: ["Messages are anonymous unless you change that.", "Your question may already be answered above."],
    join: ["Only the name and email are a must."],
    community: ["You can send an idea too."],
    event: ["You can share this event with a friend.", "Add it to your calendar so you don't forget."],
    any: ["Hoo-hoo! That tickles.", "You can search the whole site from the top of the page.", "I'm an owl. I work best at night.", "Leave me alone for a while and I fall asleep."],
  };
  const bare = (t) => (t || "").replace("Hello! I'm Acto. ", ""); // he says his name once a visit
  const tips = (TIPS[pageKey] || []).concat(TIPS.any);
  const lastOf = (sel) => { const l = [...document.querySelectorAll(sel)].filter((e) => e.offsetWidth); return l[l.length - 1]; };
  const ctaBtn = () => $(".cta-band .cta-actions .btn");
  // the places he likes, in page order: what he stands by, where, and what he says there
  const PLACES = [
    { id: "modal", modal: true, at: () => $(".modal.open #reg-form") && $(".modal.open .modal-box"), spots: ["side-r", "side-l"], say: "Fill this in to register.", label: "Start", act: focus("#r-name") },
    { id: "hero", at: () => lastOf("#hero .hero-actions .btn"), spots: ["perch", "right", "left", "under"], say: "Want to see what's on?", label: "See events", act: go("events") },
    { id: "head", at: () => $(".page-header .container"), box: () => $(".page-header .has-panel > :last-child"), spots: ["top", "corner", "title"], say: HELLO[pageKey] },
    { id: "reg", at: () => { const b = $("#reg-btn"); return b && b.offsetWidth && !b.disabled && b; }, spots: ["right", "left", "top"], say: "Want to come? Register here.", label: "Register", act: () => $("#reg-btn").click() },
    {
      id: "form", at: () => $("form#form [type=submit]"), box: () => $("form#form"), spots: ["floor", "right", "inner", "top"],
      say: { help: "Ask the council. You can stay anonymous.", join: "Want to join? Start with your name.", community: "Made something? Show everyone." }[pageKey] || "Fill this in.",
      label: { help: "Write a message", community: "Share it" }[pageKey] || "Start",
      act: focus(pageKey === "help" ? "#message" : "form#form input:not([type=hidden]):not([type=checkbox]):not([tabindex='-1'])"),
    },
    { id: "cta", at: () => lastOf(".cta-band .cta-actions .btn"), box: () => $(".cta-band"), spots: ["right", "inner", "on", "top"], say: pageKey === "index" ? "Got an idea? Tell the council." : "Want to do more? Start here.", label: () => (ctaBtn() || {}).textContent || "Go", act: () => { const b = ctaBtn(); if (b) b.click(); } },
  ];

  // ---------- the drawing ----------
  const eye = (x, id) => `<circle class="ac-iris" cx="${x}" cy="51" r="15"/><g clip-path="url(#${id})"><g class="ac-eyes"><circle class="ac-pupil" cx="${x}" cy="51" r="10.5"/><circle class="ac-white" cx="${x + 4}" cy="46.5" r="3.6"/><circle class="ac-white" cx="${x - 3.5}" cy="55" r="1.7"/></g><rect class="ac-lid" x="${x - 17}" y="34" width="34" height="34"/></g>`;
  const SVG = `<svg viewBox="0 0 120 132" aria-hidden="true" focusable="false">
  <defs><clipPath id="ac-el"><circle cx="42" cy="51" r="15"/></clipPath><clipPath id="ac-er"><circle cx="78" cy="51" r="15"/></clipPath></defs>
  <ellipse class="ac-shadow" cx="60" cy="127" rx="32" ry="4"/>
  <g class="ac-body">
    <path class="ac-foot" d="M40 117c-4 0-8 3-9 8 3 1 5 0 6-2 0 3 2 4 4 4s4-1 4-4c1 2 4 3 6 2 0-5-4-8-11-8Z"/>
    <path class="ac-foot" d="M80 117c-7 0-11 3-11 8 2 1 5 0 6-2 0 3 2 4 4 4s4-1 4-4c1 2 3 3 6 2-1-5-5-8-9-8Z"/>
    <g class="ac-wl"><path class="ac-wing" d="M23 60C8 70 4 92 12 108c9-2 18-12 19-26Z"/><path class="ac-feather" d="M14 88q4 4 9 1M13 98q4 3 8 0"/></g>
    <g class="ac-wr"><path class="ac-wing" d="M97 60c15 10 19 32 11 48-9-2-18-12-19-26Z"/><path class="ac-feather" d="M106 88q-4 4-9 1M107 98q-4 3-8 0"/></g>
    <path class="ac-plume" d="M60 22c29 0 42 21 42 52 0 30-15 47-42 47S18 104 18 74C18 43 31 22 60 22Z"/>
    <path class="ac-belly" d="M60 68c19 0 29 12 29 26 0 15-12 24-29 24s-29-9-29-24c0-14 10-26 29-26Z"/>
    <path class="ac-scallop" d="M37 95q4 5 8 0M75 95q4 5 8 0M39 105q4 5 8 0M73 105q4 5 8 0"/>
    <g class="ac-tag"><path class="ac-cord" d="M38 78Q50 89 60 92Q70 89 82 78"/><rect class="ac-card" x="50" y="91" width="20" height="21" rx="3.5"/><path class="ac-card-top" d="M53.5 91h13a3.5 3.5 0 0 1 3.5 3.5v1H50v-1a3.5 3.5 0 0 1 3.5-3.5Z"/><text class="ac-letter" x="60" y="108.5">A</text></g>
    <g class="ac-head">
      <g class="ac-tl"><path class="ac-deep" d="M20 44C13 25 14 10 21 5c10 5 20 13 26 23Z"/></g>
      <g class="ac-tr"><path class="ac-deep" d="M100 44c7-19 6-34-1-39-10 5-20 13-26 23Z"/></g>
      <path class="ac-plume" d="M60 17c28 0 43 14 43 35 0 20-18 32-43 32S17 72 17 52C17 31 32 17 60 17Z"/>
      <path class="ac-shine" d="M36 28c6-5 15-8 25-8 8 0 14 1 20 4-9-1-29-1-45 4Z"/>
      <g class="ac-face">
        <path class="ac-deep" d="M60 21c5 5 7 12 6 20h-12c-1-8 1-15 6-20Z"/>
        <circle class="ac-disc" cx="42" cy="52" r="23"/><circle class="ac-disc" cx="78" cy="52" r="23"/>
        <ellipse class="ac-blush" cx="28" cy="69" rx="6" ry="4"/><ellipse class="ac-blush" cx="92" cy="69" rx="6" ry="4"/>
        <g class="ac-open">${eye(42, "ac-el")}${eye(78, "ac-er")}</g>
        <path class="ac-line ac-arcs" d="M32 55q10-13 20 0M68 55q10-13 20 0"/>
        <path class="ac-line ac-shut" d="M32 52q10 9 20 0M68 52q10 9 20 0"/>
        <circle class="ac-glass" cx="42" cy="51" r="17.5"/><circle class="ac-glass" cx="78" cy="51" r="17.5"/><path class="ac-glass" d="M58.5 48q1.5-2 3 0"/>
        <path class="ac-line ac-brow" d="M30 30l17-4M74 25l16 8"/>
        <path class="ac-mouth" d="M51 66q9 24 18 0Z"/>
        <path class="ac-beak" d="M60 59c4 0 6.5 2 6.5 4.5 0 3.5-4 6-6.5 10-2.5-4-6.5-6.5-6.5-10C53.5 61 56 59 60 59Z"/>
      </g>
    </g>
  </g>
  <g class="ac-q"><text x="100" y="18">?</text></g>
  <g class="ac-z ac-z1"><text x="96" y="22">z</text></g><g class="ac-z ac-z2"><text x="96" y="22">z</text></g><g class="ac-z ac-z3"><text x="96" y="22">z</text></g>
  </svg>`;

  const root = document.createElement("div");
  root.id = "acto"; root.className = "acto"; root.dataset.mood = "sleep";
  root.innerHTML = `<div class="acto-fly"><div class="acto-hop"><button class="acto-btn" type="button" aria-label="Acto, the council's owl. Press for a tip">${SVG}</button></div></div>
    <div class="acto-say" data-at="right" role="status"><p></p><div class="acto-row"></div><button class="acto-x" type="button" aria-label="Close">×</button></div>`;
  const hop = $(".acto-hop", root), btn = $(".acto-btn", root), say = $(".acto-say", root), svg = $("svg", root);
  say.style.display = "none";

  // ---------- moods ----------
  let base = "idle", mood = "sleep", moodT = 0;
  const paint = (m) => { if (mood !== m) { mood = m; root.dataset.mood = m; } };
  const feel = (m, ms) => { clearTimeout(moodT); paint(m); if (ms) moodT = setTimeout(() => paint(base), ms); };
  const rest = (m) => { base = m; clearTimeout(moodT); paint(m); };

  // ---------- speech ----------
  let sayT = 0, sayY = 0;
  let offT = 0;
  const hush = () => { clearTimeout(sayT); clearTimeout(offT); say.classList.remove("show"); offT = setTimeout(() => { say.style.display = "none"; }, 320); };
  function speak(text, o) {
    o = o || {};
    if (!text || !root.classList.contains("on") || root.classList.contains("gone")) return;
    clearTimeout(sayT);
    $("p", say).textContent = text;
    const row = $(".acto-row", say); row.textContent = "";
    const add = (cls, label, fn) => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.textContent = label; b.onclick = fn; row.append(b); };
    if (o.act) add("acto-go", typeof o.label === "function" ? o.label() : o.label, () => { hush(); feel("happy", 900); o.act(); });
    if (o.off) add("acto-off", "Hide Acto", () => show(false));
    clearTimeout(offT); say.style.display = ""; placeSay(); void say.offsetWidth; sayY = scrollY;
    say.classList.add("show");
    sayT = setTimeout(function end() { if (say.matches(":hover") || say.contains(document.activeElement)) sayT = setTimeout(end, 1500); else hush(); }, o.ms || Math.max(5200, text.length * 85));
  }
  function placeSay() { // the side with the fewest words underneath
    const r = root.getBoundingClientRect(), w = say.offsetWidth, h = say.offsetHeight, vw = html.clientWidth;
    const box = { right: [r.right + 14, r.top + r.height * .58 - h], left: [r.left - 14 - w, r.top + r.height * .58 - h], "right-low": [r.right + 14, r.top + r.height * .42], "left-low": [r.left - 14 - w, r.top + r.height * .42], "top-right": [r.left + 8, r.top - 12 - h], "top-left": [r.right - 8 - w, r.top - 12 - h], "bottom-right": [r.left + 8, r.bottom + 12], "bottom-left": [r.right - 8 - w, r.bottom + 12] };
    const roof = here && here.modal ? 6 : navEnd() + 6, floor = innerHeight - 6;
    let best = "right", cost = 1e9;
    for (const k in box) {
      if (/^[rl]/.test(k)) box[k][2] = box[k][1] < roof ? roof - box[k][1] : Math.min(0, floor - box[k][1] - h); // slide it down or up to fit
      box[k][1] += box[k][2] || 0;
      const x = box[k][0], y = box[k][1], out = (x < 6 ? 6 - x : 0) + (x + w > vw - 6 ? x + w - vw + 6 : 0) + (y < roof - 1 ? roof - y : 0) + (y + h > floor + 1 ? y + h - floor : 0);
      const c = out * 100 + covered(x, y, w, h, 6, 3) * 10 + (/^[tb]/.test(k) ? 1 : 0);
      if (c < cost) { cost = c; best = k; }
    }
    say.dataset.at = best; say.style.translate = "";
    if (box[best][2]) say.style.translate = "0 " + box[best][2] + "px";
    if (/^[tb]/.test(best)) { const x = box[best][0]; if (x < 8) say.style.translate = 8 - x + "px"; else if (x + w > vw - 8) say.style.translate = vw - 8 - x - w + "px"; }
  }

  // ---------- is this patch of the page free? (counts the points that sit on text, pictures or controls) ----------
  const CTRL = "a,button,input,select,textarea,img,video,summary,[role=button],[role=radio],.ph-panel,.ticket,.board,.date-chip";
  const onText = (el, x, y) => {
    for (const n of el.childNodes) if (n.nodeType === 3 && n.data.trim()) {
      const g = document.createRange(); g.selectNodeContents(n);
      for (const q of g.getClientRects()) if (x > q.left - 5 && x < q.right + 5 && y > q.top - 3 && y < q.bottom + 3) return true;
    }
    return false;
  };
  function covered(x, y, w, h, n, strict) {
    let hit = 0; n = n || 4;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const px = x + 3 + (w - 6) * i / (n - 1), py = y + 3 + (h - 10) * j / (n - 1);
      if (px < 0 || py < 0 || px >= innerWidth || py >= innerHeight) continue;
      const els = document.elementsFromPoint(px, py).filter((e) => !root.contains(e) && e !== html && e !== document.body);
      const near = els.slice(0, 8), ctrl = near.some((e) => e.matches(CTRL) && !e.closest("#slides") && !e.matches(".ph-bg"));
      if (ctrl) hit += strict || 1; else if (near.some((e) => onText(e, px, py))) hit++;
    }
    return hit;
  }

  // ---------- where he stands ----------
  let here = null, mode = "", flight = null, ready = false, pending = null;
  const W = () => root.offsetWidth, H = () => root.offsetHeight;
  const navEnd = () => { const n = $("#nav"); return n ? Math.max(0, n.getBoundingClientRect().bottom) : 0; };
  function spotFor(p) {
    const el = p.at(); if (!el) return null;
    const r = el.getBoundingClientRect(), box = p.box && p.box(), b = box && box.getBoundingClientRect(), w = W(), h = H(), vw = html.clientWidth, vh = innerHeight;
    if (!r.width || r.bottom < navEnd() || r.top > vh) return null;
    const at = {
      right: () => [r.right + 10, r.bottom - h + 3], left: () => [r.left - w - 10, r.bottom - h + 3],
      top: () => (b ? [b.right - w - Math.min(40, b.width * .08), b.top - h + 5] : [r.right - w - 8, r.top - h + 5]),
      floor: () => [r.right + 12, (b || r).bottom - h + 4], inner: () => [(b || r).right - w - 24, r.bottom - h + 3],
      on: () => [r.right - w - 8, r.top - h + 5], under: () => [r.right - w - 8, r.bottom + 6],
      title: () => { const t = $("h1", el), q = t && t.getBoundingClientRect(); return t ? [html.clientWidth - w - 12, q.bottom - h + 3] : [-999, 0]; }, // phones: at the end of the title's line
      perch: () => { const s = window.CEC_PERCH && window.CEC_PERCH(), q = s && el.closest("section").getBoundingClientRect(); return s ? [q.left + s.right - w, q.top + s.feet - h + 3] : [-999, 0]; },
      corner: () => { const s = el.closest("section").getBoundingClientRect(); return [r.right - parseFloat(getComputedStyle(el).paddingRight) - w, s.bottom - h + 4]; },
      "side-r": () => [r.right + 14, Math.min(r.bottom, vh) - h - 24], "side-l": () => [r.left - w - 14, Math.min(r.bottom, vh) - h - 24],
    };
    for (const k of p.spots) {
      const x = at[k]()[0], y = at[k]()[1];
      if (x < 4 || x + w > vw - 4 || y < (p.modal ? 4 : navEnd() + 2) || y + h > vh - 2) continue;
      if (!p.modal && covered(x, y, w, h)) continue;
      return { x, y, k };
    }
    return null;
  }
  function dockSpot() {
    const a = $(".announce"), ar = a && a.offsetWidth && a.getBoundingClientRect(), narrow = html.clientWidth < 1180;
    const bottom = ar && ar.top > innerHeight / 2 ? innerHeight - ar.top - 4 : 6, w = W(), h = H(), y = innerHeight - bottom - h, peek = narrow && bottom === 6, cut = peek ? h * .46 : 0;
    const free = (x) => !covered(x, y + cut, w, h - cut), left = narrow ? 8 : 18, right = html.clientWidth - w - left;
    const x = free(left) ? left : free(right) ? right : null; // nowhere free: he stays out of sight
    return { x: x === null ? left : x, y, k: "dock", peek, gone: x === null };
  }
  function put(m, x, y) { // m: "page" scrolls with the page, "win" stays in the window
    mode = m; root.style.position = m === "page" ? "absolute" : "fixed";
    root.style.left = root.style.top = "0px";
    if (m === "page") { const o = root.getBoundingClientRect(); x -= o.left; y -= o.top; }
    root.style.left = Math.round(x) + "px"; root.style.top = Math.round(y) + "px";
  }
  function mark(p, s) {
    here = p;
    root.classList.toggle("docked", !p); root.classList.toggle("in-modal", !!(p && p.modal)); root.classList.toggle("peek", !!s.peek); root.classList.toggle("gone", !!s.gone);
    root.dataset.side = s.k === "left" || s.k === "on" || s.k === "side-l" ? "left" : "right";
    put(p && !p.modal ? "page" : "win", s.x, s.y);
  }
  function moveTo(p, s) {
    const from = root.getBoundingClientRect(), fresh = p !== here;
    if (fresh) hush();
    mark(p, s);
    if (say.classList.contains("show")) placeSay();
    const dx = from.left - s.x, dy = from.top - s.y, far = Math.hypot(dx, dy);
    if (calm.matches || far < 14) { if (fresh) arrive(); return; }
    if (!fresh && far < 90) { hop.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 260, easing: "ease-out" }); return; } // the page grew a little: just step over
    if (flight) { flight.onfinish = null; flight.cancel(); }
    const ms = Math.min(1100, 420 + far * .55), up = Math.min(90, 26 + far * .12), N = 14, fr = [];
    clearTimeout(moodT); paint("fly");
    svg.style.setProperty("--lean", Math.max(-16, Math.min(16, -dx / 30)) + "deg");
    for (let i = 0; i <= N; i++) { const t = i / N, e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; fr.push({ transform: `translate(${(dx * (1 - e)).toFixed(1)}px, ${(dy * (1 - e) - Math.sin(Math.PI * t) * up).toFixed(1)}px)` }); }
    flight = hop.animate(fr, { duration: ms });
    flight.onfinish = () => { flight = null; paint(base); arrive(); soon(120); };
  }
  const told = () => { try { return JSON.parse(sessionStorage.getItem(SEEN) || "[]"); } catch (e) { return []; } };
  const tell = (id) => { try { sessionStorage.setItem(SEEN, JSON.stringify([...new Set(told().concat(id))])); } catch (e) {} };
  function arrive() {
    if (pending) { const f = pending; pending = null; f(); return; }
    if (!here || !here.say || (/^(hero|head)$/.test(here.id) && html.clientWidth <= 760)) return; // on phones his bubble would hide the picture or the title: he speaks when tapped
    const id = pageKey + ":" + here.id, a = document.activeElement;
    if (told().includes(id) || (a && a.matches("input,textarea,select"))) return;
    tell(id);
    if (here.id !== "head") feel("point", 2600);
    speak(bare(here.say), { label: here.label, act: here.act, off: true });
  }
  function settle() { // choose the best place now
    if (!ready || flight) return;
    const modal = !!$(".modal.open");
    let best = null, bs = null, score = 1e9;
    for (const p of PLACES) {
      if (modal !== !!p.modal) continue;
      const s = spotFor(p); if (!s) continue;
      const typing = p.id === "form" && p.box() && p.box().contains(document.activeElement);
      const c = typing ? -1 : Math.abs(s.y + H() / 2 - innerHeight * .55) - (p === here ? 120 : 0);
      if (c < score) { score = c; best = p; bs = s; }
    }
    if (!best) bs = dockSpot();
    const r = root.getBoundingClientRect();
    if (best === here && Math.hypot(r.left - bs.x, r.top - bs.y) < 2) { root.classList.toggle("peek", !!bs.peek); root.classList.toggle("gone", !!bs.gone); return; }
    if (best === here && !best) { mark(null, bs); return; }
    moveTo(best, bs);
  }
  let settleT = 0, raf = 0;
  function soon(ms) { clearTimeout(settleT); settleT = setTimeout(settle, ms || 200); }
  function onScroll() {
    awake(); soon(220);
    if (!here && say.classList.contains("show") && Math.abs(scrollY - sayY) > 160) hush();
    if (raf) return;
    raf = requestAnimationFrame(() => { // his place has left the screen: fly to the corner at once
      raf = 0;
      if (!ready || flight || !here || here.modal) return;
      const r = root.getBoundingClientRect();
      if (r.bottom < navEnd() + 20 || r.top > innerHeight - 20) moveTo(null, dockSpot());
    });
  }

  // ---------- eyes ----------
  let lookT = 0, lx = 0, ly = 0;
  function look(x, y) {
    lx = x; ly = y; if (lookT) return;
    lookT = requestAnimationFrame(() => {
      lookT = 0;
      const r = btn.getBoundingClientRect(), dx = lx - (r.left + r.width / 2), dy = ly - (r.top + r.height * .4), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 140);
      svg.style.setProperty("--ex", (dx / d * k).toFixed(2)); svg.style.setProperty("--ey", (dy / d * k).toFixed(2));
    });
  }
  const ahead = () => { svg.style.setProperty("--ex", "0"); svg.style.setProperty("--ey", "0"); };
  function lookAtField(f) { // roughly where the typing is
    const r = f.getBoundingClientRect(), run = (f.value || "").length * 7.6, wide = Math.max(40, r.width - 28);
    look(r.left + 14 + (f.tagName === "SELECT" ? wide / 2 : run % wide), r.top + (f.tagName === "TEXTAREA" ? Math.min(r.height - 14, 18 + Math.floor(run / wide) * 24) : r.height / 2));
  }

  // ---------- awake and asleep ----------
  let idleT = 0, idleT2 = 0;
  function awake() {
    clearTimeout(idleT); clearTimeout(idleT2);
    if (!ready) return;
    if (base === "drowsy" || base === "sleep") { const deep = base === "sleep"; base = "idle"; if (!flight) feel(deep ? "wake" : "idle", deep ? 800 : 0); }
    idleT = setTimeout(() => { if (base === "idle" && !say.classList.contains("show")) { ahead(); rest("drowsy"); } }, 24000);
    idleT2 = setTimeout(() => { hush(); ahead(); rest("sleep"); }, 32000);
  }

  // ---------- joy and trouble ----------
  function confetti() {
    if (calm.matches) return;
    const c = document.createElement("div"); c.className = "acto-bits";
    const hues = ["#f59a2e", "#b4532a", "#2f5d8a", "#3f7d4f", "#e8b84a", "#a8456b"];
    for (let i = 0; i < 22; i++) {
      const b = document.createElement("i"), a = -Math.PI * (.08 + .84 * Math.random()), d = 60 + Math.random() * 80;
      b.style.background = hues[i % 6]; b.style.animationDelay = Math.random() * .12 + "s";
      b.style.setProperty("--x", Math.cos(a) * d + "px"); b.style.setProperty("--y", Math.sin(a) * d + 50 * Math.random() + "px"); b.style.setProperty("--r", Math.random() * 700 - 350 + "deg");
      c.append(b);
    }
    root.append(c); setTimeout(() => c.remove(), 1600);
  }
  function celebrate(text) { const f = () => { feel("party", 2600); confetti(); speak(text, { ms: 6000 }); }; settle(); if (flight) pending = f; else f(); }
  function puzzled(text, field) {
    settle();
    if (flight) { pending = () => puzzled(text, field); return; }
    feel("confused", 6000); speak(text, field ? { label: "Fix it", act: () => field.focus(), ms: 7000 } : { ms: 7000 });
    if (field) lookAtField(field);
  }

  // ---------- forms ----------
  const FORM = "form#form, form#reg-form", inForm = (t) => t && t.matches && t.matches("input,textarea,select") && t.id !== "website" && t.closest(FORM) && t;
  function watchErrors() {
    document.querySelectorAll("#error, #r-err").forEach((e) => {
      if (e.dataset.acto) return; e.dataset.acto = "1";
      new MutationObserver(() => { // the form's own message is shown: he says it too
        if (e.hidden || !e.textContent.trim()) return;
        setTimeout(() => puzzled(e.textContent.trim(), inForm(document.activeElement)), 40);
      }).observe(e, { attributes: true, attributeFilter: ["hidden"], childList: true, subtree: true });
    });
  }
  function wireForms() {
    document.addEventListener("focusin", (e) => {
      const f = inForm(e.target); if (!f) return;
      awake(); if (mood !== "confused") { hush(); if (flight) base = "watch"; else rest("watch"); } else base = "watch";
      lookAtField(f); soon(260);
    });
    document.addEventListener("input", (e) => {
      const f = inForm(e.target); if (!f) return;
      if (mood === "confused") { hush(); rest("watch"); }
      lookAtField(f); awake();
    });
    document.addEventListener("focusout", (e) => {
      const f = inForm(e.target); if (!f) return;
      base = "idle";
      if (f.type === "email" && f.value.trim() && !f.checkValidity() && f.offsetWidth) { puzzled("That email looks wrong. Try one like name@gmail.com", f); return; }
      setTimeout(() => { if (inForm(document.activeElement)) return; if (mood === "watch") paint("idle"); ahead(); }, 60);
    });
    document.addEventListener("reset", (e) => { // both forms are emptied only after they were sent
      if (!e.target.matches || !e.target.matches(FORM)) return;
      base = "idle"; const reg = e.target.id === "reg-form";
      setTimeout(() => celebrate(reg ? "You're registered. See you there!" : "Sent! Thank you."), reg ? 400 : 120);
    });
  }

  // ---------- on and off ----------
  function show(on) {
    store(KEY, on ? "" : "off");
    const t = $(".acto-toggle"); if (t) t.textContent = on ? "Hide Acto" : "Show Acto";
    if (on) return start();
    hush(); ready = false; root.classList.remove("on"); clearTimeout(idleT); clearTimeout(idleT2);
  }
  function footerLink() {
    const f = $(".footer-bottom span:last-child"); if (!f || $(".acto-toggle")) return;
    const b = document.createElement("button"); b.type = "button"; b.className = "acto-toggle"; b.textContent = store(KEY) === "off" ? "Show Acto" : "Hide Acto";
    b.onclick = () => show(store(KEY) === "off"); f.append(" · ", b);
  }
  const blocked = () => html.classList.contains("pop-lock") || html.classList.contains("menu-open") || document.body.classList.contains("is-loading");
  function start() {
    if (store(KEY) === "off" || ready) return;
    if (blocked()) { setTimeout(start, 400); return; }
    rest("sleep"); ahead();
    let p = null, s = null; // the first place: no flight
    for (const q of PLACES) { const t = !q.modal && spotFor(q); if (t) { p = q; s = t; break; } }
    mark(p, s || dockSpot());
    root.classList.add("on");
    const first = !told().includes("hello");
    setTimeout(() => { // he wakes up
      if (!root.classList.contains("on")) return;
      ready = true; rest("idle"); feel("wake", 800); awake(); watchErrors();
      setTimeout(() => {
        if (flight || mood === "confused" || base === "watch") return;
        const id = here && pageKey + ":" + here.id;
        feel("wave", first ? 2600 : 1300);
        if (!first && (!here || told().includes(id))) return;
        if (here && /^(hero|head)$/.test(here.id) && html.clientWidth <= 760) return;
        tell("hello"); if (here) tell(id);
        const h = here || {};
        speak(first ? HELLO[pageKey] || "Hello! I'm Acto, the council's owl." : bare(h.say), { label: h.label, act: h.act, off: true, ms: 8000 });
      }, 820);
      setTimeout(settle, 1700); setTimeout(settle, 4200); // the headings have finished appearing
    }, first ? 1100 : 500);
  }

  // ---------- everything else he notices ----------
  function wire() {
    let n = 0;
    btn.addEventListener("click", () => {
      awake(); if (flight) return;
      feel("laugh", 1300);
      speak(tips[n++ % tips.length], { off: true, label: here && here.label, act: here && here.act });
    });
    $(".acto-x", say).addEventListener("click", () => { hush(); btn.focus({ preventScroll: true }); });
    addEventListener("keydown", (e) => { awake(); if (e.key === "Escape") hush(); });
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", () => { hush(); soon(150); });
    addEventListener("pointerdown", awake, { passive: true });
    let last = 0;
    addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      if (e.timeStamp - last > 400) { last = e.timeStamp; awake(); }
      if (ready && fine.matches && !inForm(document.activeElement)) look(e.clientX, e.clientY);
    }, { passive: true });
    document.addEventListener("pointerover", (e) => {
      if (!ready || flight || e.pointerType === "touch" || !e.target.closest || !e.target.closest(".btn-primary, .btn-hero, .btn-light, .nav-cta")) return;
      if (mood !== "party" && mood !== "confused") feel("excited", 1400);
    });
    document.addEventListener("click", () => { soon(350); setTimeout(watchErrors, 400); });
    document.addEventListener("popup:close", () => soon(300));
    if (window.ResizeObserver) new ResizeObserver(() => soon(250)).observe(document.body);
    const tuck = () => { // out of the way of the phone's menu and keyboard
      const vv = window.visualViewport, typing = vv && vv.height < innerHeight - 140 && !here;
      root.style.display = html.classList.contains("menu-open") || typing ? "none" : "";
    };
    let cls = html.className;
    new MutationObserver(() => { if (cls === html.className) return; cls = html.className; tuck(); soon(120); }).observe(html, { attributes: true, attributeFilter: ["class"] });
    new MutationObserver(() => soon(80)).observe(document.body, { attributes: true, attributeFilter: ["style"] });
    if (window.visualViewport) visualViewport.addEventListener("resize", tuck);
    wireForms();
  }

  const css = document.createElement("link");
  css.rel = "stylesheet"; css.href = me.src.replace("/js/mascot.js", "/css/mascot.css");
  css.onload = () => { document.body.append(root); wire(); footerLink(); start(); };
  const begin = () => document.head.append(css);
  if (document.readyState === "complete") begin(); else addEventListener("load", begin);
})();
