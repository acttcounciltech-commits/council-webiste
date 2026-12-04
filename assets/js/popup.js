/* Home page pop-up announcements. Content and settings come from Admin > Pop-up announcements.
   Popup.auto() runs on the Home page; Popup.open(list) shows any list (the admin panel uses it for preview). */
window.Popup = (function () {
  const { icon, esc } = UI;
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const KEY = "cec-demo:popup-seen";
  const DEFAULT_SECONDS = 6; // time on each announcement when the admin has not set one
  const msFor = (a) => Math.min(60, Math.max(2, Number(a && a.duration) || DEFAULT_SECONDS)) * 1000;

  // Announcements switched on and inside their dates
  function live(list) {
    const t = Store.todayStr();
    return (list || []).filter((a) => a.active && a.title && (!a.start || a.start <= t) && (!a.end || a.end >= t));
  }
  // Changes whenever the announcements change, so edited ones show again
  const signature = (list) => {
    const str = JSON.stringify(list.map((a) => [a.id, a.title, a.message, a.image, a.button, a.link]));
    let h = 0; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
    return String(h);
  };

  // Two layers of orange water along the bottom of the card
  function wave(seed) {
    const w = 1200, pts = [];
    for (let x = 0; x <= w; x += 10) {
      const y = 14 + Math.sin((x / w) * Math.PI * 2 * 4 + seed) * 5 + Math.sin((x / w) * Math.PI * 2 * 6 + seed * 2) * 2.5;
      pts.push(`${x} ${y.toFixed(1)}`);
    }
    return `M${pts.join(" L")} L${w} 40 L0 40Z`;
  }

  const STAR = `<svg viewBox="0 0 24 24"><path d="M12 1.5c.6 4.8 2.7 7.4 9 10.5-6.3 3.1-8.4 5.7-9 10.5-.6-4.8-2.7-7.4-9-10.5 6.3-3.1 8.4-5.7 9-10.5Z"/></svg>`;
  // Confetti that falls once when the pop-up opens
  const confetti = () => Array.from({ length: 28 }, (_, k) => {
    const shapes = ["", "c", "s"], colors = ["#f97316", "#fdba74", "#fb923c", "#fde68a", "#fff7ed", "#ea580c"].map((c) => (window.Palette ? Palette.map(c) : c));
    return `<i class="${shapes[k % 3]}" style="--x:${(Math.random() * 100).toFixed(1)}vw;--d:${(Math.random() * .5).toFixed(2)}s;--t:${(2.2 + Math.random() * 1.6).toFixed(2)}s;--r:${Math.round(Math.random() * 720 - 360)}deg;--sw:${Math.round(Math.random() * 80 - 40)}px;--c:${colors[k % colors.length]}"></i>`;
  }).join("");

  let root = null, items = [], cur = 0, timer = null, started = 0, left = 0, paused = false, lastFocus = null, isPreview = false;

  function slideHtml(a, i) {
    const words = esc(a.title).split(/\s+/).map((w, k) => `<span class="pop-word" style="--w:${k}"><span>${w}</span></span>`).join(" ");
    return `<div class="pop-slide" data-i="${i}">
      <div class="pop-media ${a.image ? "has-img" : ""}">
        ${a.image ? UI.img(a.image, a.title, { first: true, sizes: "(max-width: 700px) 92vw, 520px" }) : `<div class="pop-badge" aria-hidden="true"><span class="pop-ring"></span><span class="pop-ring"></span><span class="pop-ring"></span><span class="pop-badge-in">${icon("megaphone")}</span><span class="pop-sound"><i></i><i></i><i></i></span></div>`}
        <span class="pop-stars" aria-hidden="true">${STAR.repeat(4)}</span>
      </div>
      <div class="pop-body">
        <span class="pop-kicker pop-in" style="--d:0"><span class="pop-ping" aria-hidden="true"></span>${esc(a.kicker || "Announcement")}</span>
        <h2 class="pop-title" id="pop-title-${i}">${words}</h2>
        <p class="pop-text pop-in" style="--d:3">${esc(a.message || "")}</p>
        <div class="pop-actions pop-in" style="--d:4">
          ${a.link ? `<a class="btn btn-primary pop-cta" href="${esc(UI.cleanHref ? UI.cleanHref(a.link) : a.link)}">${esc(a.button || "Find out more")} ${icon("arrowRight")}</a>` : ""}
          <button class="btn btn-outline pop-later" type="button">${a.link ? "Maybe later" : "Got it"}</button>
        </div>
      </div>
    </div>`;
  }

  function open(list, opts = {}) {
    if (!list || !list.length) return;
    close(true);
    items = list; cur = 0; isPreview = !!opts.preview; lastFocus = document.activeElement;
    const many = items.length > 1;
    root = document.createElement("div");
    root.className = "pop" + (reduce() ? " pop-calm" : "");
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.innerHTML = `<div class="pop-backdrop"></div><div class="pop-confetti" aria-hidden="true">${confetti()}</div>
      <div class="pop-card" tabindex="-1">
        <div class="pop-burst" aria-hidden="true">${Array.from({ length: 16 }, (_, k) => `<i style="--a:${(k * 22.5 + Math.random() * 12).toFixed(1)}deg;--r:${(90 + Math.random() * 90).toFixed(0)}px;--s:${(4 + Math.random() * 5).toFixed(1)}px;--t:${(Math.random() * 0.25).toFixed(2)}s"></i>`).join("")}</div>
        ${many ? `<div class="pop-progress" aria-hidden="true">${items.map(() => `<span><i></i></span>`).join("")}</div>` : ""}
        <button class="pop-close" type="button" aria-label="Close announcements">${icon("x")}</button>
        <div class="pop-stage"></div>
        ${many ? `<div class="pop-foot">
          <button class="pop-arrow" type="button" data-step="-1" aria-label="Previous announcement">${icon("chevronLeft")}</button>
          <div class="pop-dots" role="tablist" aria-label="Announcements">${items.map((a, i) => `<button class="pop-dot" type="button" role="tab" data-go="${i}" aria-label="Announcement ${i + 1} of ${items.length}"></button>`).join("")}</div>
          <button class="pop-arrow" type="button" data-step="1" aria-label="Next announcement">${icon("chevronRight")}</button>
        </div>` : ""}
        <svg class="pop-wave" viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true"><path class="pw-back" d="${wave(1.3)}"/><path class="pw-front" d="${wave(0)}"/></svg>
        ${isPreview ? `<span class="pop-preview-tag">Preview</span>` : ""}
      </div>`;
    document.body.appendChild(root);
    document.documentElement.classList.add("pop-lock");
    document.dispatchEvent(new CustomEvent("popup:open"));
    const card = root.querySelector(".pop-card");
    root.querySelector(".pop-backdrop").onclick = () => close();
    root.querySelector(".pop-close").onclick = () => close();
    root.addEventListener("click", (e) => {
      const st = e.target.closest("[data-step]"), dot = e.target.closest("[data-go]");
      if (st) go(cur + +st.dataset.step, +st.dataset.step);
      if (dot) go(+dot.dataset.go, +dot.dataset.go > cur ? 1 : -1);
      if (e.target.closest(".pop-later")) close();
      if (e.target.closest(".pop-cta") && isPreview) e.preventDefault();
    });
    document.addEventListener("keydown", onKey);
    // swipe between announcements on phones
    let sx = null;
    card.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
    card.addEventListener("touchend", (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (many && Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); });
    show(0, 0);
    requestAnimationFrame(() => root?.classList.add("open")); // it may already be closed
    setTimeout(() => (root?.querySelector(".pop-cta") || root?.querySelector(".pop-later"))?.focus({ preventScroll: true }), reduce() ? 50 : 450);
  }

  function show(i, dir) {
    const stage = root.querySelector(".pop-stage"), old = stage.querySelector(".pop-slide");
    cur = (i + items.length) % items.length;
    const tmp = document.createElement("div");
    tmp.innerHTML = slideHtml(items[cur], cur);
    const next = tmp.firstElementChild;
    const hadFocus = old && old.contains(document.activeElement);
    if (old && dir) {
      old.classList.add(dir > 0 ? "pop-out-l" : "pop-out-r");
      next.classList.add(dir > 0 ? "pop-from-r" : "pop-from-l");
      stage.style.height = old.offsetHeight + "px";
      setTimeout(() => old.remove(), 380);
    } else if (old) old.remove();
    stage.appendChild(next);
    if (old) next.classList.add("pop-again"); // later slides: a quick fade instead of the first-open wipe
    requestAnimationFrame(() => { stage.style.height = next.offsetHeight + "px"; setTimeout(() => (stage.style.height = ""), 420); });
    if (hadFocus) (next.querySelector(".pop-cta") || next.querySelector(".pop-later"))?.focus({ preventScroll: true });
    preload(items[(cur + 1) % items.length]);
    root.setAttribute("aria-labelledby", `pop-title-${cur}`);
    root.querySelectorAll(".pop-dot").forEach((d, k) => { d.classList.toggle("active", k === cur); d.setAttribute("aria-selected", k === cur); });
    root.querySelectorAll(".pop-progress span").forEach((s, k) => { s.classList.toggle("done", k < cur); s.classList.toggle("now", k === cur); });
    restart();
  }
  const go = (i, dir) => { if (root && items.length > 1) show(i, dir); };

  // Each announcement stays for its own time (set in the admin panel), then the next one slides in.
  // After the last one it starts again from the first, until the visitor closes the pop-up.
  function restart() {
    clearTimeout(timer);
    if (items.length < 2) return;
    left = msFor(items[cur]);
    const bar = root.querySelector(".pop-progress .now i");
    if (bar) {
      bar.style.animation = "none"; void bar.offsetWidth; bar.style.animation = "";
      bar.style.animationDuration = left + "ms";
      bar.style.animationPlayState = paused ? "paused" : "running";
    }
    if (!paused) tick();
  }
  function tick() {
    started = performance.now();
    timer = setTimeout(() => go(cur + 1, 1), left);
  }
  const loaded = {};
  function preload(a) {
    if (!a || !a.image || loaded[a.image]) return loaded[a?.image];
    return (loaded[a.image] = new Promise((res) => { const im = new Image(); im.onload = im.onerror = res; im.src = UI.photo(a.image); }));
  }
  function pause(on) {
    if (!root || items.length < 2 || on === paused) return;
    paused = on;
    const bar = root.querySelector(".pop-progress .now i");
    if (bar) bar.style.animationPlayState = on ? "paused" : "running";
    if (on) { clearTimeout(timer); left -= performance.now() - started; } else tick();
  }

  function onKey(e) {
    if (e.key === "Escape") { e.preventDefault(); close(); }
    if (e.key === "ArrowRight" && !e.target.closest("input,textarea")) go(cur + 1, 1);
    if (e.key === "ArrowLeft" && !e.target.closest("input,textarea")) go(cur - 1, -1);
    if (e.key === "Tab") { // keep focus inside the pop-up
      const f = [...root.querySelectorAll("button, a[href]")].filter((x) => x.offsetParent);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  }

  function close(now) {
    if (!root) return;
    clearTimeout(timer); paused = false;
    document.removeEventListener("keydown", onKey);
    const el = root; root = null;
    document.documentElement.classList.remove("pop-lock");
    if (now || reduce()) el.remove();
    else { el.classList.remove("open"); el.classList.add("closing"); setTimeout(() => el.remove(), 420); }
    if (!now) lastFocus?.focus?.({ preventScroll: true });
    if (!now) document.dispatchEvent(new CustomEvent("popup:close"));
  }

  // Button at the bottom right of Home that opens the announcements again at any time
  function launcher(list) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pop-launch";
    btn.setAttribute("aria-label", `Open announcements (${list.length})`);
    btn.innerHTML = `<span class="pl-icon">${icon("megaphone")}<span class="pl-ping" aria-hidden="true"></span></span><span class="pl-text">Announcements</span><span class="pl-count">${list.length}</span>`;
    btn.onclick = () => open(list);
    document.body.appendChild(btn);
    const showBtn = () => setTimeout(() => btn.classList.add("show"), 250);
    document.addEventListener("popup:open", () => btn.classList.remove("show"));
    document.addEventListener("popup:close", showBtn);
    return showBtn;
  }

  // Home page: show once per visit / day / every time, after the loading screen and hero entrance
  let due = false; // one is about to open by itself (Acto waits for it)
  function auto() {
    const cfg = (SEED.site && SEED.site.popup) || {};
    const off = cfg.on === false; // switched off in Admin: no pop-up by itself, but the Announcements button stays
    const list = live(SEED.popups);
    if (!list.length || (window.Palette && Palette.previewing)) return; // no pop-up inside the admin colour preview
    const showBtn = launcher(list);
    const sig = signature(list), freq = cfg.frequency || "load";
    const VISIT = "cec-demo:popup-visit";
    let seen = false;
    try {
      if (freq === "load") {
        // Show it when the site is opened (first time on Home in this visit) and on every refresh.
        // Skip it only when moving between pages after it has already been shown in this visit.
        const nav = performance.getEntriesByType("navigation")[0], type = nav ? nav.type : "navigate";
        let fromSite = false;
        try { fromSite = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
        const shownThisVisit = sessionStorage.getItem(VISIT) === "1";
        seen = type !== "reload" && shownThisVisit && (fromSite || type === "back_forward");
      }
      if (freq === "session") seen = sessionStorage.getItem(KEY) === sig;
      if (freq === "day") seen = localStorage.getItem(KEY) === sig + "|" + Store.todayStr();
    } catch (e) { /* storage blocked: show it */ }
    if (off) seen = true;
    if (!seen) { due = true; preload(list[0]); }

    let fired = false;
    const fire = (delay) => {
      if (fired) return;
      fired = true;
      setTimeout(async () => {
        // already seen (or something else is open): just show the button
        if (seen || document.querySelector(".modal.open, .lightbox.open, .qs.open")) { due = false; return showBtn(); }
        await Promise.race([preload(list[0]), new Promise((r) => setTimeout(r, 500))]);
        open(list); due = false;
        try {
          sessionStorage.setItem(VISIT, "1");
          if (freq === "session") sessionStorage.setItem(KEY, sig);
          if (freq === "day") localStorage.setItem(KEY, sig + "|" + Store.todayStr());
        } catch (e) {}
      }, delay);
    };
    const wait = Math.max(0, Number(cfg.delay ?? 0.3)) * 1000;
    // Wait for the loading screen (first visit) to finish, then open while it slides away
    const loading = () => document.body.classList.contains("is-loading");
    if (!loading()) return fire(wait);
    const mo = new MutationObserver(() => { if (!loading()) { mo.disconnect(); fire(800); } }); // after the curtain has lifted
    mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    // safety net: the loading screen hides itself after 6 seconds at most
    setTimeout(() => { mo.disconnect(); fire(0); }, 6500);
  }

  // Start straight away on Home, without waiting for the 3D lanyard and photo carousel to download
  if (document.documentElement.classList.contains("is-home")) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", auto, { once: true }); else auto();
  }

  return { open, close, auto, live, due: () => due };
})();
