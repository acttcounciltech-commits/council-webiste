/* Shared layout: navbar, footer, icons and small helpers used by every page. */
(function () {
  const ICONS = {
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
    arrowLeft: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    mapPin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    pin: '<path d="M12 17v5M9 10.8V4h6v6.8l2.5 3.2H6.5Z"/>',
    external: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    bus: '<path d="M8 6v6M16 6v6M2 12h20M7 18h10M4 18V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
    map: '<path d="M14.1 5.1 9 3 3 5.5v15.5l6-2.5 5.1 2.1 5.9-2.6V2.5Z"/><path d="M9 3v15.5M15 5.5V21"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15Z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 0 20 15.3 15.3 0 0 1 0-20"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z"/>',
    trash: '<path d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/>',
    instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
    youtube: '<path d="M2.5 17a24 24 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.6 49.6 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24 24 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.6 49.6 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/>',
    facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
    twitter: '<path d="M4 4l16 16M20 4 4 20"/>',
    linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    pen: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z"/>',
    megaphone: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
    drop: '<path d="M12 3s6.5 6.6 6.5 11.2a6.5 6.5 0 0 1-13 0C5.5 9.6 12 3 12 3Z"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'
  };

  const icon = (name, cls = "") =>
    `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;

  const COUNCILS = {
    general: { name: "General", color: "var(--c-general)", hex: "#7b7266" },
    scitech: { name: "Technical", color: "var(--c-scitech)", hex: "#2f5d8a" },
    cultural: { name: "Cultural", color: "var(--c-cultural)", hex: "#a8456b" },
    sports: { name: "Sports", color: "var(--c-sports)", hex: "#3f7d4f" },
    media: { name: "Media", color: "var(--c-media)", hex: "#a87a2a" },
    mess: { name: "Hostel & Canteen", color: "var(--c-mess)", hex: "#8a5a3c" }
  };
  (SEED.councils || []).forEach((c) => { if (COUNCILS[c.slug] && c.name) COUNCILS[c.slug].name = c.name.replace(/ Council$/, ""); });

  // A face photo that fails to load shows the person's initials instead. This is a listener, not onerror="" on the
  // picture, because the site's security rules (Content-Security-Policy) block scripts written inside the HTML.
  document.addEventListener("error", (e) => {
    const im = e.target;
    if (!(im instanceof HTMLImageElement) || !im.parentNode) return;
    if (im.dataset.initialsText != null) im.parentNode.textContent = im.dataset.initialsText;
    else if (im.dataset.initials != null) { const sp = document.createElement("span"); sp.textContent = im.dataset.initials; im.parentNode.replaceChild(sp, im); }
  }, true);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const parseDate = (s) => { const [y, m, d] = String(s).split("-").map(Number); return new Date(y, m - 1, d); };
  const today = () => { const t = new Date(); t.setHours(0, 0, 0, 0); return t; };
  const fmtDate = (s) => { const d = parseDate(s); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
  const fmtRange = (a, b) => {
    if (!b || a === b) return fmtDate(a);
    const x = parseDate(a), y = parseDate(b);
    if (x.getMonth() === y.getMonth() && x.getFullYear() === y.getFullYear()) return `${x.getDate()}–${y.getDate()} ${MONTHS[y.getMonth()]} ${y.getFullYear()}`;
    return `${fmtDate(a)} – ${fmtDate(b)}`;
  };
  const initials = (name) => String(name || "?").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const PALETTE = ["#7b7266", "#2f5d8a", "#a8456b", "#3f7d4f", "#a87a2a", "#8a5a3c"];
  const colorFor = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return PALETTE[h % PALETTE.length]; };
  const param = (k) => new URLSearchParams(location.search).get(k);
  const pageFile = (p = location.pathname) => {
    const f = String(p || "").split("/").pop() || "index.html";
    return f.includes(".") ? f : `${f}.html`;
  };
  // Links typed in Admin may only be web, email or phone links (or a page of this site): a javascript: or data: link
  // would run code when pressed, so it becomes "#". Browsers ignore spaces and control characters in a link, so this does too.
  const safeUrl = (u) => {
    const s = String(u ?? "").trim(), bare = s.replace(/[\u0000-\u0020\u007f-\u009f]/g, "");
    const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(bare);
    return scheme && !/^(https?|mailto|tel)$/i.test(scheme[1]) ? "#" : s;
  };
  const cleanHref = (u) => {
    const s = safeUrl(u);
    if (!s || /^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(s)) return s;
    if (/^index\.html([?#]|$)/i.test(s)) return "/" + s.replace(/^index\.html/i, "");
    return s.replace(/^([a-z0-9/_-]+)\.html(?=[?#]|$)/i, "$1");
  };
  const slugify = (s) => String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  const councilTag = (c) => COUNCILS[c] ? `<span class="tag tag-${c}">${COUNCILS[c].name}</span>` : "";
  const dateChip = (s) => { const d = parseDate(s); return `<div class="date-chip"><div class="m">${MONTHS[d.getMonth()]}</div><div class="d">${d.getDate()}</div></div>`; };

  const FULL_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  // Events without a photo get a poster-like date instead of an empty block
  const coverDate = (s) => { const d = parseDate(s); return `<div class="cover-date"><span class="cd-d">${d.getDate()}</span><span class="cd-m">${FULL_MONTHS[d.getMonth()]}</span></div>`; };

  // Photos. The college photos have WebP copies in two sizes (see DIMS: [width, height]), which are 3 to 8 times lighter than the
  // JPGs; link previews keep the JPGs. Photos uploaded in Admin are WebP already. Width and height keep the page from jumping.
  const DIMS = { "awareness-1": [1152, 648], "awareness-2": [1152, 648], "awareness-3": [1152, 648], "computer-lab": [1024, 683], "engineers-day-1": [1400, 756], "engineers-day-2": [1400, 756], "engineers-day-3": [1400, 756], "engineers-day-4": [1400, 756], "felicitation": [1400, 788], "guest-lecture": [1152, 648], "hackathon-1": [1400, 756], "hackathon-2": [1400, 756], "hackathon-3": [1400, 756], "hackathon-4": [1400, 756], "hackathon-5": [1400, 756], "hero-1": [1600, 864], "hero-2": [1600, 864], "hero-3": [1600, 864], "hero-4": [1600, 864], "hero-5": [1024, 576], "sih-2026-poster": [1400, 933], "sports-day-1": [1400, 756], "sports-day-2": [1400, 756], "sports-day-3": [1400, 756], "students": [1024, 683], "teachers-day-1": [1400, 756], "teachers-day-2": [1400, 756], "teachers-day-3": [1400, 756], "teachers-day-4": [1400, 756], "event-engineers-day-2026": [1400, 840], "event-sih-2026-internal-hackathon": [1400, 840], "event-teachers-day-2026": [1400, 840], "event-sports-day-2026": [1400, 840], "event-ideathon-2027": [1400, 840], "event-inter-department-cricket": [1400, 840], "event-sankranti-celebrations": [1400, 840], "event-nss-blood-donation": [1400, 933], "event-genai-masterclass": [1400, 840], "event-git-github-workshop": [1400, 840], "event-coding-marathon": [1400, 933], "blog-start-with-ai-in-second-year": [1400, 840], "blog-my-first-hackathon": [1400, 840], "blog-free-tools-for-students": [1400, 840], "blog-core-jobs-after-engineers-day": [1400, 840], "blog-engineers-day-2026": [1400, 840], "blog-sih-2026-internal-hackathon-in-photos": [1400, 840], "blog-teachers-day-2026": [1400, 840], "blog-sports-day-2026": [1400, 840], "blog-awareness-campaign-2026": [1400, 840], "home-sih-hackathon": [1600, 960], "home-students": [1600, 960], "home-engineers-day": [1600, 960], "home-audience": [1600, 960], "home-teachers-day": [1600, 960], "page-about": [1600, 1067], "page-blog": [1600, 1067], "page-calendar": [1600, 1200], "page-community": [1600, 898], "page-events": [1600, 1001], "page-faculty": [1600, 1065], "page-help": [1600, 1200], "page-join": [1600, 1200], "page-notices": [1600, 1067], "page-office-bearers": [1600, 1056], "page-opportunities": [1600, 800] };
  const local = (src) => { const m = /^\/?(assets\/img\/photos\/([\w-]+))\.jpe?g$/i.exec(src || ""); return m && DIMS[m[2]] ? [m[1], ...DIMS[m[2]]] : null; };
  const photo = (src, small) => { const p = local(src); return p ? `${p[0]}${small ? "-640" : ""}.webp` : src || ""; };
  function img(src, alt, o = {}) {
    const p = local(src), a = `${o.cls ? ` class="${o.cls}"` : ""} alt="${esc(alt || "")}"${o.first ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${o.more || ""}`;
    if (!p) return `<img src="${esc(src)}"${a}>`;
    return `<img src="${p[0]}.webp" srcset="${p[0]}-640.webp 640w, ${p[0]}.webp ${p[1]}w" sizes="${o.sizes || "(max-width: 700px) 92vw, 420px"}" width="${p[1]}" height="${p[2]}"${a}>`;
  }

  // The Gallery page tabs. A photo's tab is the one picked in Admin, or is worked out from its caption.
  const GALLERY_KINDS = [["events", "Events"], ["workshops", "Workshops"], ["competitions", "Competitions"], ["guests", "Guest Sessions"], ["campus", "Campus Activities"]];
  function galleryKind(g) {
    if (GALLERY_KINDS.some(([k]) => k === g.kind)) return g.kind;
    const t = String(g.caption || "").toLowerCase();
    if (/workshop|masterclass|hands-on|training/.test(t)) return "workshops";
    if (/hackathon|ideathon|\bsih\b|competition|contest|quiz|league|tournament/.test(t)) return "competitions";
    if (/guest|lecture|\btalk\b|speaker|expert/.test(t)) return "guests";
    if (/awareness|campaign|\bdrive\b|\bnss\b|\bcamp\b|campus|students at|\blab\b/.test(t)) return "campus";
    return "events";
  }
  // Whether a student can still sign up: ["open" | "closed" | "ask" | "", words]
  // The last day to sign up: the closing date, or the extra time an admin gave. Days are counted in India.
  const regEnd = (e) => (e.regClose ? (e.regExtra && e.regExtra > e.regClose ? e.regExtra : e.regClose) : "");
  const indiaDay = () => { try { return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); } catch (x) { return Store.todayStr(); } };
  const regClosed = (e) => { const d = regEnd(e); return !!d && d < indiaDay(); };
  function regStatus(e) {
    const t = Store.todayStr();
    if ((e.end || e.start) < t) return ["", "Completed"];
    if (regClosed(e)) return ["closed", "Registration closed"]; // for every way of signing up
    if ((e.reg || "site") === "none") return ["ask", "Sign up with the council"];
    const d = regEnd(e);
    return ["open", !d ? "Registration open" : d !== e.regClose ? `Extra time: open until ${fmtDate(d)}` : `Registration open until ${fmtDate(d)}`];
  }
  // Past events lead to their photo story when there is one
  function eventCard(e) {
    const past = (e.end || e.start) < Store.todayStr(), story = past && Store.posts().find((p) => p.event === e.slug), [st, words] = regStatus(e);
    return `<a class="card event-card reveal" href="${story ? `post?slug=${encodeURIComponent(story.slug)}` : `event?slug=${encodeURIComponent(e.slug)}`}">
      <div class="event-cover cover-${e.council}">${e.image ? `${img(e.image, `${e.title}, ${e.venue}`, { cls: "cover-img" })}${dateChip(e.start)}` : coverDate(e.start)}</div>
      <div class="event-body">
        <div class="ev-tags">${councilTag(e.council)}${e.type && e.type !== "Event" ? `<span class="tag plain">${esc(e.type)}</span>` : ""}</div>
        <h3>${esc(e.title)}</h3>
        <p class="muted small">${esc(e.summary)}</p>
        <div class="meta" style="margin-top:auto;padding-top:8px">
          <span>${icon("calendar")}${fmtRange(e.start, e.end)}</span>
          ${e.time && !past ? `<span>${icon("clock")}${esc(e.time)}</span>` : ""}
          ${past ? "" : `<span>${icon("mapPin")}${esc(e.venue)}</span>`}
        </div>
        ${past ? "" : `<span class="ev-status ${st}">${words}</span>`}
        <span class="post-more">${past ? "View Highlights" : "View Details"} ${icon("arrowRight")}</span>
      </div></a>`;
  }

  // A notice counts as new for 3 days after its date
  const isNewNotice = (n) => (today() - parseDate(n.date)) / 86400000 <= 3;
  const newTag = (n) => (isNewNotice(n) ? `<span class="tag-new">New</span>` : "");

  function noticeCard(n) {
    return `<article class="card notice ${n.pinned ? "pinned" : ""}">
      ${dateChip(n.date)}
      <div class="body">
        <div class="head">${newTag(n)}${n.pinned ? `<span class="tag tag-pinned plain">${icon("pin")} Pinned</span>` : ""}<span class="tag plain">${esc(n.category)}</span></div>
        <h3>${esc(n.title)}</h3>
        <p class="muted small" style="margin-top:4px">${esc(n.body)}</p>
        ${n.link ? `<a class="btn btn-ghost btn-sm" href="${esc(safeUrl(n.link))}" target="_blank" rel="noopener">${icon("file")} View attachment</a>` : ""}
      </div></article>`;
  }

  // Blog posts: a story from an event with its photos
  const postCover = (p) => p.photos?.[0]?.src || "";
  const readTime = (p) => Math.max(1, Math.round(String(p.body || "").split(/\s+/).length / 200));
  function postCard(p, big) {
    const n = p.photos?.length || 0, cover = postCover(p);
    return `<a class="card post-card ${big ? "post-big" : ""} reveal" href="post?slug=${encodeURIComponent(p.slug)}">
      <div class="post-cover">${cover ? img(cover, p.photos[0].caption || p.title, { cls: "cover-img", sizes: big ? "(max-width: 900px) 92vw, 720px" : "" }) : ""}
        ${n ? `<span class="post-count">${icon("image")}${n} ${n === 1 ? "photo" : "photos"}</span>` : ""}</div>
      <div class="post-body">
        <div class="post-meta"><span class="post-cat">${esc(p.category || "Event reports")}</span><span>${fmtDate(p.date)}</span></div>
        <h3>${esc(p.title)}</h3>
        <p class="muted small">${esc(p.excerpt || "")}</p>
        <span class="post-more">Read Story ${icon("arrowRight")}</span>
      </div></a>`;
  }

  // Who wrote a story: a council or the Student Council ("Media Council"), or a student ("Sowmya, CSE, 3rd year").
  // The bio is the one typed in Admin > Blog posts, or the council's own description.
  function author(p) {
    const full = String(p.author || "Student Council").trim(), [name, ...rest] = full.split(/\s*,\s*/);
    const c = (SEED.councils || []).find((x) => x.name.toLowerCase() === full.toLowerCase());
    const team = !!c || /council|team|club/i.test(full);
    const bio = String(p.authorBio || "").trim() || (c ? c.description : team ? "CEC ACTT Council, the student council of Chaitanya Engineering College, Kommadi, is elected by students every year." : "");
    return { name, team, bio, line: rest.join(" · "), initials: name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase(),
      link: c ? ["about#councils", `About the ${c.name}`] : team ? ["about", "About the council"] : ["blog", "More stories"] };
  }

  // Opportunities: what it is, who runs it, and how long is left to apply
  const OPP_TYPES = { Internship: "Internships", Hackathon: "Hackathons & competitions", Scholarship: "Scholarships & fellowships", Startup: "Startup opportunities", Programme: "External programmes" };
  function dueText(o) {
    if (!o.deadline) return ["Dates on the website", ""];
    const n = Math.round((parseDate(o.deadline) - today()) / 86400000);
    if (n < 0) return ["Closed", ""];
    if (n === 0) return ["Closes today", "soon"];
    if (n <= 10) return [`Closes in ${n} ${n === 1 ? "day" : "days"}`, "soon"];
    return [`Apply by ${fmtDate(o.deadline)}`, ""];
  }
  function oppCard(o) {
    const ext = /^https?:/.test(o.link || ""), [due, soon] = dueText(o);
    return `<a class="card opp-card reveal" href="${esc(cleanHref(o.link || "opportunities"))}"${ext ? ' target="_blank" rel="noopener"' : ""}>
      <div class="opp-top"><span class="tag plain">${esc(o.type)}</span><span class="opp-due ${soon}">${icon("clock")}${due}</span></div>
      <h3>${esc(o.title)}</h3>
      <p class="opp-org">${esc(o.org)}</p>
      <p class="opp-desc">${esc(o.desc)}</p>
      <span class="opp-go">${ext ? "Open the website" : "See details"} ${icon(ext ? "external" : "arrowRight")}</span></a>`;
  }

  // The council's mark: the four letters of ACTT, two by two
  const MARK_TXT = `<span class="bm-t"><i>AC</i><i>TT</i></span>`;
  const MARK = `<span class="brand-mark bm" aria-hidden="true">${MARK_TXT}</span>`;

  // the soft light on a people card follows the mouse (one listener for the whole page)
  document.addEventListener("pointermove", (e) => {
    const c = e.target && e.target.closest ? e.target.closest(".card.person") : null; if (!c) return;
    const r = c.getBoundingClientRect(); c.style.setProperty("--mx", `${e.clientX - r.left}px`); c.style.setProperty("--my", `${e.clientY - r.top}px`);
  }, { passive: true });

  function personCard(p) {
    return `<div class="card person reveal">
      ${p.photo ? `<div class="avatar has-ph"><img src="${esc(photo(p.photo))}" alt="" loading="lazy" data-initials-text="${esc(initials(p.name))}"></div>` : `<div class="avatar">${initials(p.name)}</div>`}
      <h3>${esc(p.name)}</h3>
      <div class="role">${esc(p.role)}</div>
      ${p.bio ? `<p class="person-bio">${esc(p.bio)}</p>` : ""}
      <div class="contact">
        ${p.phone ? `<a class="icon-btn" href="tel:${esc(p.phone.replace(/\s/g, ""))}" title="${esc(p.phone)}" aria-label="Call ${esc(p.name)}">${icon("phone")}</a>` : ""}
        ${p.email ? `<a class="icon-btn" href="mailto:${esc(p.email)}" title="${esc(p.email)}" aria-label="Email ${esc(p.name)}">${icon("mail")}</a>` : ""}
      </div></div>`;
  }

  // A short list of places to go, plus one action. Everything else sits inside these pages or in the footer.
  // Home is in the phone menu only: on a computer the logo takes you home.
  const NAV = [
    ["/", "Home"],
    ["about", "About"],
    ["events", "Events"],
    ["blog", "Blog"],
    ["opportunities", "Opportunities"],
    ["community", "Community"],
    ["help", "Help desk"]
  ];

  // Wording the site first came with. If Admin still holds it, the newer wording is shown; anything typed in Admin since then wins.
  const OLD_DEFAULTS = ["Student Council", "Campus life at CEC, run by its students",
    "The student body of Chaitanya Engineering College, Kommadi. We bring students together through events, sports and student welfare.",
    "The Student Council is the student body of Chaitanya Engineering College (CEC), Kommadi, Visakhapatnam. It brings students from every branch together for all-round growth: technical, cultural, social and sporting.",
    "A campus where every student, from any branch or year, has a say in how college life works and a fair chance to lead, build and perform.",
    "We plan events students want to attend, carry student concerns to the management and follow them up, and open doors to internships, competitions and clubs.",
    "Represent every branch and year through elected office bearers"];
  const isOldDefault = (t) => OLD_DEFAULTS.includes(String(t || "").trim());
  const siteName = (s) => (!s.name || isOldDefault(s.name) ? "CEC ACTT Council" : s.name);
  const siteTagline = (s) => (!s.tagline || isOldDefault(s.tagline) ? "A student-led initiative fostering technological exploration, continuous learning, innovation and collaboration." : s.tagline);

  let _navBound = false;
  function renderNav() {
    const site = Store.site();
    const file = pageFile();
    const activeMap = { "post.html": "blog", "event.html": "events", "calendar.html": "events", "gallery.html": "events",
      "office-bearers.html": "about", "faculty.html": "about", "leaders.html": "about",
      "guide.html": "community", "feedback.html": "help", "index.html": "/" };
    const current = activeMap[file] || file.replace(/\.html$/i, "");
    const el = document.getElementById("nav");
    if (!el) return;
    // No transitions while the navbar first appears: otherwise Home's floating navbar slides and re-blurs into place
    el.className = "nav nav-instant";
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove("nav-instant")));
    el.innerHTML = `<div class="container nav-inner">
      <a class="brand" href="/">${MARK}<span>${esc(siteName(site))}<small>${esc(site.institute)}</small></span></a>
      <div class="nav-right">
        <button class="search-btn" type="button" aria-label="Search the site" title="Search (Ctrl + K)">${icon("search")}<span class="sb-label">Search</span><kbd>Ctrl K</kbd></button>
        <button class="theme-toggle" type="button" aria-label="Switch theme">${icon("moon", "i-moon")}${icon("sun", "i-sun")}</button>
        <button class="nav-toggle" aria-label="Open menu" aria-expanded="false">${icon("menu", "i-menu")}${icon("x", "i-x")}</button>
      </div>
      <ul class="nav-links"><li class="nav-search-li"><button class="nav-search-item" type="button">${icon("search")} Search</button></li>${NAV.map(([h, l]) => `<li${h === "/" ? ' class="nav-home"' : ""}><a href="${h}" class="${h === current ? "active" : ""}"${h === current ? ' aria-current="page"' : ""}>${l}${h === current ? '<span class="nav-ind" aria-hidden="true"></span>' : ""}</a></li>`).join("")}<li><a href="join" class="nav-cta ${current === "join" ? "active" : ""}">Join us</a></li></ul>
    </div>`;
    const btn = el.querySelector(".nav-toggle"), links = el.querySelector(".nav-links");
    // Phone menu: the page behind stops scrolling, and a tap outside, Escape or Back closes it
    function setMenu(open) {
      links.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open);
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.documentElement.classList.toggle("menu-open", open);
      onScroll();
    }
    function onScroll() { el.classList.toggle("scrolled", scrollY > 8); }
    const tt = el.querySelector(".theme-toggle");
    const label = () => tt.setAttribute("aria-label", Theme.get() === "dark" ? "Switch to light theme" : "Switch to dark theme");
    btn.addEventListener("click", () => setMenu(!links.classList.contains("open")));
    links.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
    if (!_navBound) {
      _navBound = true;
      document.addEventListener("click", (e) => {
        const nav = document.getElementById("nav"), ul = nav?.querySelector(".nav-links");
        if (ul?.classList.contains("open") && !nav.contains(e.target)) {
          ul.classList.remove("open");
          nav.querySelector(".nav-toggle")?.setAttribute("aria-expanded", "false");
          document.documentElement.classList.remove("menu-open");
        }
      });
      document.addEventListener("keydown", (e) => {
        const nav = document.getElementById("nav"), ul = nav?.querySelector(".nav-links");
        if (e.key === "Escape" && ul?.classList.contains("open")) {
          ul.classList.remove("open");
          const b = nav.querySelector(".nav-toggle");
          if (b) { b.setAttribute("aria-expanded", "false"); b.focus(); }
          document.documentElement.classList.remove("menu-open");
        }
      });
      addEventListener("pageshow", () => {
        const nav = document.getElementById("nav"), ul = nav?.querySelector(".nav-links");
        if (ul?.classList.contains("open")) { ul.classList.remove("open"); document.documentElement.classList.remove("menu-open"); }
      });
      document.addEventListener("themechange", () => {
        const b = document.getElementById("nav")?.querySelector(".theme-toggle");
        if (b) b.setAttribute("aria-label", Theme.get() === "dark" ? "Switch to light theme" : "Switch to dark theme");
      });
      addEventListener("scroll", () => {
        const nav = document.getElementById("nav");
        if (nav) nav.classList.toggle("scrolled", scrollY > 8);
      }, { passive: true });
    }
    label();
    tt.addEventListener("click", () => Theme.toggle(tt));
    el.querySelector(".search-btn").addEventListener("click", () => openSearch());
    el.querySelector(".nav-search-item").addEventListener("click", () => { setMenu(false); openSearch(); });
    if (/Mac|iPhone|iPad/.test(navigator.platform)) el.querySelector(".search-btn kbd").textContent = "⌘ K";
    onScroll();
  }

  function renderFooter() {
    const el = document.getElementById("footer");
    if (!el) return;
    const s = Store.site();
    el.className = "footer";
    el.innerHTML = `<div class="container">
      <div class="footer-grid">
        <div>
          <a class="brand" href="/">${MARK}<span>${esc(siteName(s))}<small>${esc(s.institute)}</small></span></a>
          <p class="small" style="max-width:300px">${esc(siteTagline(s))}</p>
          <div class="socials">${s.socials.map((x) => `<a href="${esc(safeUrl(x.url))}" target="_blank" rel="noopener" aria-label="${esc(x.label)}">${icon(x.icon)}</a>`).join("")}</div>
        </div>
        <div><h4>On Campus</h4><ul>
          <li><a href="about">About Us</a></li><li><a href="calendar">Calendar</a></li>
          <li><a href="notices">Notices</a></li><li><a href="gallery">Gallery</a></li>
          <li><a href="opportunities">Opportunities</a></li><li><a href="help">Help Desk</a></li></ul></div>
        <div><h4>The Council</h4><ul>
          <li><a href="about">About the Council</a></li><li><a href="office-bearers">Office Bearers</a></li>
          <li><a href="faculty">Faculty Advisors</a></li><li><a href="community">Community</a></li>
          <li><a href="join">Join Us</a></li></ul></div>
        <div><h4>Contact</h4><ul class="footer-contact">
          <li>${icon("mapPin")}<span>${esc(s.address)}<br><a href="${esc(safeUrl(s.mapUrl))}" target="_blank" rel="noopener" style="color:var(--on-deep);text-decoration:underline;text-underline-offset:3px">Get directions</a></span></li>
          <li>${icon("phone")}<a href="tel:${esc(s.phone.replace(/\s/g, ""))}">${esc(s.phone)}</a></li>
          <li>${icon("mail")}<a href="mailto:${esc(s.email)}">${esc(s.email)}</a></li></ul></div>
      </div>
      <div class="footer-wordmark" aria-hidden="true">Chaitanya Engineering College</div>
      <div class="footer-bottom"><span>© ${new Date().getFullYear()} ${esc(siteName(s))}. All rights reserved.</span><span>${Store.mode === "supabase" ? `<a href="admin">Admin</a>` : `Demo build · Photos from the college gallery, names and contacts are samples · <a href="admin">Admin</a>`}</span></div>
    </div>`;
  }

  // ---- Pagination ----
  // UI.page(list, page, per) gives one page of a list; UI.pager(el, {...}) draws the page buttons into el.
  const page = (list, n, per) => list.slice((n - 1) * per, n * per);
  function pager(el, { total, per, page: cur, onChange, target, label = "items", param = "" }) {
    if (!el) return;
    const pages = Math.ceil(total / per);
    if (pages <= 1) { el.innerHTML = ""; el.hidden = true; return; }
    el.hidden = false;
    cur = Math.min(Math.max(1, cur), pages);
    // 1 … 4 5 6 … 12: first, last and the pages around the current one
    const nums = [];
    for (let i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - cur) <= 1) nums.push(i);
    const parts = [];
    nums.forEach((n, i) => { if (i && n - nums[i - 1] > 1) parts.push("…"); parts.push(n); });
    const from = (cur - 1) * per + 1, to = Math.min(total, cur * per);
    el.className = "pager";
    if (param === "page") { // each page of a list has its own address for Google, unless a filter is on
      const others = [...new URLSearchParams(location.search).keys()].some((k) => k !== "page");
      setSeo({ canonical: location.pathname + (cur > 1 && !others ? `?page=${cur}` : "") });
    }
    el.setAttribute("aria-label", "Pages");
    // With a param the buttons are real links (?page=2), so Google can follow them and they open in a new tab
    const link = (n, cls, attrs, inner) => param && n >= 1 && n <= pages
      ? `<a class="${cls}" href="${esc(pageHref(param, n))}" data-pg="${n}" ${attrs}>${inner}</a>` : `<button class="${cls}" type="button" data-pg="${n}" ${n < 1 || n > pages ? "disabled" : ""} ${attrs}>${inner}</button>`;
    el.innerHTML = `${link(cur - 1, "pg-btn pg-prev", 'aria-label="Previous page"', `${icon("chevronLeft")}<span>Previous</span>`)}
      <div class="pg-nums">${parts.map((n) => n === "…" ? `<span class="pg-gap" aria-hidden="true">…</span>`
        : link(n, `pg-num ${n === cur ? "active" : ""}`, `${n === cur ? 'aria-current="page"' : ""} aria-label="Page ${n}"`, n)).join("")}</div>
      <span class="pg-mini">Page ${cur} of ${pages}</span>
      ${link(cur + 1, "pg-btn pg-next", 'aria-label="Next page"', `<span>Next</span>${icon("chevronRight")}`)}
      <p class="pg-info">Showing ${from}–${to} of ${total} ${label}</p>`;
    el.onclick = (e) => {
      const b = e.target.closest("[data-pg]");
      if (!b || b.disabled || e.ctrlKey || e.metaKey || e.shiftKey) return; // Ctrl + click opens the page in a new tab
      e.preventDefault();
      const n = +b.dataset.pg;
      if (n === cur) return;
      onChange(n);
      const t = typeof target === "string" ? document.querySelector(target) : target;
      if (t && t.getBoundingClientRect().top < 0) t.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      const again = el.querySelector(b.classList.contains("pg-num") ? `[data-pg="${n}"].pg-num` : `.${b.classList.contains("pg-prev") ? "pg-prev" : "pg-next"}:not([disabled])`) || el.querySelector(`[data-pg="${n}"].pg-num`);
      // on a phone the page numbers are hidden, so the button that is left keeps the focus
      (again?.offsetParent ? again : el.querySelector(".pg-btn:not([disabled])"))?.focus({ preventScroll: true });
    };
  }
  // Reads and writes ?page=N so a page of results can be shared or reloaded
  const urlPage = (param = "page") => Math.max(1, parseInt(new URLSearchParams(location.search).get(param), 10) || 1);
  function pageHref(param, n) {
    const u = new URL(location.href);
    if (n > 1) u.searchParams.set(param, n); else u.searchParams.delete(param);
    u.hash = "";
    return u.pathname + u.search;
  }
  function setUrlPage(n, param = "page") {
    const u = new URL(location.href);
    if (n > 1) u.searchParams.set(param, n); else u.searchParams.delete(param);
    history.replaceState(null, "", u);
  }
  // A whole paged list in one call: draws one page into #id and the page buttons into #id-pages (hidden while everything fits).
  // Returns set(newList), used by tabs and filters; it goes back to the first page.
  function paginate(id, list, { per, card, label, param = "", target, empty = "", after }) {
    const box = document.getElementById(id), nav = document.getElementById(id + "-pages");
    let pg = param ? urlPage(param) : 1;
    const draw = () => {
      pg = Math.min(pg, Math.max(1, Math.ceil(list.length / per)));
      box.innerHTML = list.length ? page(list, pg, per).map((x, i) => card(x, (pg - 1) * per + i, i)).join("") : empty;
      pager(nav, { total: list.length, per, page: pg, label, param, target: target || "#" + id, onChange: (n) => { pg = n; draw(); } });
      if (param) setUrlPage(pg, param);
      reveal();
      if (after) after(box);
    };
    draw();
    return (next, newPer) => { list = next; per = newPer || per; pg = 1; draw(); };
  }

  // ---- Faster page changes: fetch a page as soon as its link is pressed or hovered ----
  // Kept as one fixed text: the build lists its fingerprint in each page's security rules (build/build.mjs), so if you change it, rebuild.
  const PREFETCH_RULES = '{"prefetch":[{"source":"document","where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":"/admin*"}}]},"eagerness":"moderate"}]}';
  function prefetchPages() {
    if (!HTMLScriptElement.supports || !HTMLScriptElement.supports("speculationrules")) return;
    const rules = document.createElement("script");
    rules.type = "speculationrules";
    rules.textContent = PREFETCH_RULES;
    document.head.appendChild(rules);
  }

  // ---- Back to top: on long pages, once the visitor has scrolled a long way ----
  function renderToTop() {
    if (document.body.classList.contains("admin-body")) return;
    const b = document.createElement("button");
    b.type = "button"; b.className = "to-top"; b.setAttribute("aria-label", "Back to top");
    b.innerHTML = icon("arrowRight");
    b.onclick = () => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    document.body.appendChild(b);
    let shown = false;
    const check = () => { const on = scrollY > innerHeight * 1.6; if (on !== shown) { shown = on; b.classList.toggle("show", on); } };
    addEventListener("scroll", check, { passive: true }); check();
  }

  // ---- Way-finding: a "Back to ..." button and a tab bar for pages that belong together ----
  const PAGE_NAMES = { "index.html": "Home", "about.html": "About us", "office-bearers.html": "Office bearers",
    "faculty.html": "Faculty advisors", "events.html": "Events", "event.html": "the event", "calendar.html": "Calendar", "gallery.html": "Gallery",
    "blog.html": "Blog", "post.html": "the story", "opportunities.html": "Opportunities", "community.html": "Community", "help.html": "Help desk",
    "join.html": "Join us", "notices.html": "Notices" };
  const PAGE_GROUPS = [
    ["About us", [["about", "About us"], ["office-bearers", "Office bearers"], ["faculty", "Faculty advisors"]]],
    ["Events", [["events", "Events & workshops"], ["calendar", "Calendar"], ["gallery", "Gallery"]]]
  ];
  function renderWayfinding() {
    const file = pageFile();
    if (file === "admin.html") return;
    const slug = file.replace(/\.html$/i, "");
    const crumb = document.querySelector(".breadcrumb");
    // Came here from another page of the site: offer a one-tap way back to it
    try {
      const ref = document.referrer ? new URL(document.referrer) : null;
      const from = ref && ref.origin === location.origin ? pageFile(ref.pathname) : "";
      if (crumb && from && from !== file && PAGE_NAMES[from] && history.length > 1) {
        const b = document.createElement("button");
        b.type = "button"; b.className = "back-link";
        b.innerHTML = `${icon("arrowLeft")}<span>Back to ${esc(PAGE_NAMES[from])}</span>`;
        b.onclick = () => history.back();
        crumb.before(b);
      }
    } catch (e) { /* no referrer: the breadcrumb is enough */ }
    // Pages that belong together get a tab bar under the header
    const group = PAGE_GROUPS.find(([, items]) => items.some(([h]) => h === slug));
    const header = document.querySelector(".page-header");
    if (!group || !header) return;
    let nav = document.querySelector(".subnav"); // already there when the page was rendered before publishing (build/build.mjs)
    if (!nav) { header.insertAdjacentHTML("afterend", subnavHtml(slug)); nav = header.nextElementSibling; }
    // on a narrow phone, slide the bar so the current page's tab is in view (without moving the page)
    const cur = nav.querySelector('[aria-current="page"]'), box = nav.firstElementChild;
    if (cur && box.scrollWidth > box.clientWidth) box.scrollLeft = cur.offsetLeft - (box.clientWidth - cur.offsetWidth) / 2;
  }
  function subnavHtml(slug) {
    const group = PAGE_GROUPS.find(([, items]) => items.some(([h]) => h === slug));
    return !group ? "" : `<nav class="subnav" aria-label="${esc(group[0])} pages"><div class="container"><span class="subnav-label">${esc(group[0])}</span>${group[1].map(([h, l]) =>
      `<a href="${h}"${h === slug ? ' aria-current="page"' : ""}>${esc(l)}</a>`).join("")}</div></nav>`;
  }

  // ---- Announcement banner (turned on in Admin > Site settings) ----
  function renderAnnouncement() {
    document.querySelector(".announce")?.remove();
    const a = Store.site().announcement;
    const file = pageFile();
    if (!a || !a.on || !a.text || file === "admin.html") return;
    const key = "cec-demo:announce-closed";
    try { if (sessionStorage.getItem(key) === a.text) return; } catch (e) {}
    const el = document.createElement("aside");
    el.className = "announce";
    el.setAttribute("aria-label", "Announcement");
    el.innerHTML = `<span class="announce-dot" aria-hidden="true"></span><p>${esc(a.text)}</p>
      ${a.link ? `<a class="announce-link" href="${esc(cleanHref(a.link))}">${esc(a.label || "Read more")} ${icon("arrowRight")}</a>` : ""}
      <button class="icon-btn" type="button" aria-label="Close announcement">${icon("x")}</button>`;
    el.querySelector("button").onclick = () => { el.remove(); try { sessionStorage.setItem(key, a.text); } catch (e) {} };
    document.body.appendChild(el);
  }

  // ---- Council leaders ----
  function leader(slug) {
    const c = SEED.councils.find((x) => x.slug === slug);
    if (!c) return null;
    return { slug, council: c, ...c.secretary, ...(SEED.leaders?.[slug] || {}) };
  }
  const leaders = () => SEED.councils.map((c) => leader(c.slug));
  function portrait(l, cls = "") {
    return l.photo
      ? `<div class="portrait ${cls}"><img src="${esc(l.photo)}" alt="${esc(l.name)}" data-initials="${esc(initials(l.name))}" loading="lazy"></div>`
      : `<div class="portrait ${cls}" aria-hidden="true">${l.backdrop && /big|d|sm/.test(cls) ? img(l.backdrop, "", { cls: "portrait-bg" }) : ""}<span>${initials(l.name)}</span></div>`;
  }

  function toast(msg) {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.innerHTML = `${icon("check")} ${esc(msg)}`;
    t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2600);
  }

  // Split a heading into words so they can rise one after another
  function splitWords(el) {
    if (el.dataset.split) return;
    el.dataset.split = "1";
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute("aria-label", el.textContent.trim());
    el.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${Math.min(i, 8)}">${esc(w)}</span></span>`).join(" ");
    el.classList.add("split");
  }

  let io;
  function reveal(root = document) {
    if (!("IntersectionObserver" in window)) { root.querySelectorAll(".reveal, .split, .img-reveal").forEach((e) => e.classList.add("in")); return; }
    io = io || new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -40px 0px" });
    root.querySelectorAll(".reveal:not(.in), .split:not(.in), .img-reveal:not(.in)").forEach((e) => io.observe(e));
  }


  // ---- Live panel on the right of each inner page header ----
  const PHOTO = (f) => `assets/img/photos/${f}`;
  function daysUntil(dateStr) {
    const n = Math.round((parseDate(dateStr) - today()) / 86400000);
    return n <= 0 ? "Today" : n === 1 ? "Tomorrow" : `In ${n} days`;
  }
  const panelHead = (label) => `<p class="ph-label">${esc(label)}</p>`;
  const count = (n) => `<span class="ph-count" data-to="${n}">0</span>`;

  const PANELS = {
    "events.html": () => {
      const all = Store.upcomingEvents(), e = all[0];
      if (!e) return "";
      const d = parseDate(e.start), WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const target = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 9, 0); // events start 9 AM unless told otherwise
      return `<a class="ticket" href="event?slug=${encodeURIComponent(e.slug)}" aria-label="Next up: ${esc(e.title)}">
        <div class="tk-stub" aria-hidden="true"><span class="tk-m">${MONTHS[d.getMonth()]}</span><span class="tk-d">${d.getDate()}</span><span class="tk-w">${WD[d.getDay()]}</span></div>
        <div class="tk-body">
          <p class="tk-label">Next up · ${esc(COUNCILS[e.council]?.name || "")}</p>
          <strong class="tk-title">${esc(e.title)}</strong>
          <span class="tk-venue">${icon("mapPin")}${esc(e.venue)}</span>
          <div class="tk-count" data-target="${target.getTime()}">
            <div><span class="tk-n" data-u="d">00</span><span class="tk-u">days</span></div>
            <div><span class="tk-n" data-u="h">00</span><span class="tk-u">hrs</span></div>
            <div><span class="tk-n" data-u="m">00</span><span class="tk-u">min</span></div>
          </div>
        </div>
      </a>
      <p class="tk-more">${all.length} events coming up · <a href="calendar">Open calendar</a></p>`;
    },
    // Calendar: a page torn from a desk calendar, with this week underneath
    "calendar.html": () => {
      const t = today(), ts = Store.todayStr(), ym = ts.slice(0, 7), evs = Store.events();
      const FULLM = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
      const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const left = evs.filter((e) => (e.end || e.start) >= ts && e.start.slice(0, 7) <= ym && (e.end || e.start).slice(0, 7) >= ym).length;
      const mon = new Date(t); mon.setDate(t.getDate() - ((t.getDay() + 6) % 7));
      const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(mon); d.setDate(mon.getDate() + i); return d; });
      return `<div class="pp-cal">
        <div class="pc-rings" aria-hidden="true"><i></i><i></i></div>
        <p class="pc-month">${FULLM[t.getMonth()]} ${t.getFullYear()}</p>
        <div class="pc-page"><span class="pc-day">${t.getDate()}</span><span class="pc-wd">${DAYS[t.getDay()]}</span></div>
        <div class="pc-week" aria-label="This week">${week.map((d) => { const k = key(d), has = evs.some((e) => e.start <= k && (e.end || e.start) >= k);
          return `<span class="${k === ts ? "on" : ""}"><small>${"MTWTFSS"[(d.getDay() + 6) % 7]}</small>${d.getDate()}${has ? `<i aria-label="event"></i>` : ""}</span>`; }).join("")}</div>
        <p class="pc-foot">${left ? `<span class="ph-count" data-to="${left}">0</span> ${left === 1 ? "event" : "events"} left this month` : "No more events this month"}</p></div>`;
    },
    // Blog: the front of a folded campus paper, with the latest story as its headline
    "blog.html": () => {
      const all = Store.posts(), p = all[0];
      if (!p) return "";
      const cats = (Store.site().blogCategories || []).map((c) => [c, all.filter((x) => (x.category || "Event reports") === c).length]).filter(([, n]) => n);
      return `<a class="pp-paper" href="post?slug=${encodeURIComponent(p.slug)}" aria-label="Latest story: ${esc(p.title)}">
        <div class="pn-mast"><span>Blogs & insights</span><span>${fmtDate(p.date)}</span></div>
        <p class="pn-kicker">Latest · ${esc(p.category || "Event reports")}</p>
        <strong class="pn-head">${esc(p.title)}</strong>
        <p class="pn-dek">${esc(p.excerpt || "")}</p>
        <div class="pn-index">${cats.map(([c, n]) => `<span>${esc(c)} <b>${n}</b></span>`).join("")}</div></a>`;
    },
    // About: the council's own stamp, and the six people it elected
    "about.html": () => {
      const year = Object.keys(SEED.bearers).sort().reverse()[0], ob = (SEED.bearers[year] || []).length;
      return `<div class="pp-seal">
        <div class="ps-top"><span class="ps-stamp" aria-hidden="true">${MARK_TXT}</span>
          <div><p class="ps-label">Council ${esc(year)}</p><strong>Elected by students</strong></div></div>
        <div class="ph-faces">${UI.leaders().map((l) => `<button data-open="${l.slug}" title="${esc(l.name)}, ${esc(l.role)}" aria-label="Open the profile of ${esc(l.name)}">${portrait(l, "face")}</button>`).join("")}</div>
        <p class="ps-foot"><span><b class="ph-count" data-to="${SEED.councils.length}">0</b> councils</span><span><b class="ph-count" data-to="${ob}">0</b> office bearers</span><span>Tap a face</span></p></div>`;
    },
    "notices.html": () => {
      const all = Store.notices(), pinned = all.filter((n) => n.pinned), top = pinned[0] || all[0];
      if (!top) return "";
      const back = Math.min(2, Math.max(1, (pinned.length || 1) - 1 + 1));
      const d = parseDate(top.date);
      return `<a class="board" href="#list" aria-label="${pinned.length} pinned notices. Newest: ${esc(top.title)}">
        <div class="sheets">
          ${back > 1 ? `<div class="sheet s3" aria-hidden="true"></div>` : ""}
          <div class="sheet s2" aria-hidden="true"></div>
          <div class="sheet s1">
            <span class="pin" aria-hidden="true"></span>
            <span class="sh-meta">${top.pinned ? "Pinned" : "Latest"} · ${esc(top.category)}</span>
            <strong class="sh-title">${esc(top.title)}</strong>
            <span class="sh-date">${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}</span>
          </div>
        </div>
      </a>
      <p class="tk-more"><span class="ph-count" data-to="${pinned.length}">0</span> pinned · ${all.length} notices on the board</p>`;
    },
    // Office bearers: the President's visiting card, with the next card behind it
    "office-bearers.html": () => {
      const year = Object.keys(SEED.bearers).sort().reverse()[0], list = SEED.bearers[year] || [];
      const pres = list.find((b) => b.role === "President") || list[0], vp = list.find((b) => b !== pres);
      if (!pres) return "";
      return `<div class="pp-vcard">
        ${vp ? `<div class="pv-back" aria-hidden="true"><span>${esc(vp.name)}</span><small>${esc(vp.role)}</small></div>` : ""}
        <div class="pv-card">
          <div class="pv-top">${MARK}<span class="pv-year">${esc(year)}</span></div>
          <strong class="pv-name">${esc(pres.name)}</strong>
          <span class="pv-role">${esc(pres.role)}, CEC ACTT Council</span>
          <div class="pv-lines">
            ${pres.phone ? `<a href="tel:${esc(pres.phone.replace(/\s/g, ""))}">${icon("phone")}${esc(pres.phone)}</a>` : ""}
            ${pres.email ? `<a href="mailto:${esc(pres.email)}">${icon("mail")}${esc(pres.email)}</a>` : ""}
          </div>
        </div></div>`;
    },
    // Opportunities: the closing dates, nearest first, counted in days
    "opportunities.html": () => {
      const all = Store.opportunities(), dated = all.filter((o) => o.deadline).slice(0, 3);
      const days = (o) => Math.max(0, Math.round((parseDate(o.deadline) - today()) / 86400000));
      return `<div class="pp-dates">
        <p class="pd-head"><span>Closing soon</span><span>Days left</span></p>
        ${dated.length ? dated.map((o) => `<a class="pd-row" href="${esc(cleanHref(o.link || "opportunities"))}"${/^https?:/.test(o.link || "") ? ' target="_blank" rel="noopener"' : ""}>
          <span><strong>${esc(o.title)}</strong><small>${esc(o.org)} · ${fmtDate(o.deadline)}</small></span>
          <b class="${days(o) <= 10 ? "soon" : ""}">${days(o)}</b></a>`).join("") : `<p class="pd-none">No fixed deadlines right now</p>`}
        <p class="pd-foot">${all.length} open · ${all.length - all.filter((o) => o.deadline).length} with dates on their website</p></div>`;
    },
    // Join us: a volunteer sign-up sheet on a clipboard
    "join.html": () => {
      const roles = (SEED.volunteerRoles || []).slice(0, 4);
      return `<a class="pp-clip" href="#volunteer" aria-label="See the ${(SEED.volunteerRoles || []).length} open volunteer roles">
        <span class="pk-clip" aria-hidden="true"></span>
        <div class="pk-sheet"><p class="pk-title">Volunteer sign-up</p>
        <ul>${roles.map((r) => `<li><span class="pk-box" aria-hidden="true"></span><span>${esc(r.title)}</span></li>`).join("")}
          <li class="pk-name"><span>Your name</span><span class="pk-line" aria-hidden="true"></span></li></ul>
        <p class="pk-foot">${(SEED.volunteerRoles || []).length} roles open · first-years welcome</p></div></a>`;
    },
    // Community: one student's words, taped to the wall
    "community.html": () => {
      const v = (SEED.testimonials || [])[0];
      const n = [(SEED.projects || []).length, (SEED.achievements || []).length, (SEED.testimonials || []).length];
      return `<a class="pp-note" href="#voices">
        <span class="pt-tape" aria-hidden="true"></span>
        ${v ? `<blockquote>${esc(v.quote)}</blockquote><div class="pt-by">${portrait({ name: v.name }, "xs")}<span><strong>${esc(v.name)}</strong><small>${esc(v.detail)}</small></span></div>` : ""}
        <p class="pt-foot"><span><b>${n[0]}</b> projects</span><span><b>${n[1]}</b> achievements</span><span><b>${n[2]}</b> voices</span></p></a>`;
    },
    // Help desk: a question and the council's answer, as a short conversation
    "help.html": () => {
      const f = (SEED.faqs || [])[0], ym = Store.todayStr().slice(0, 7);
      const foot = Store.mode === "supabase"
        ? `${(SEED.faqs || []).length} FAQs &amp; anonymous support`
        : (() => { const n = (Store.get("feedback") || []).filter((x) => (x.date || "").slice(0, 7) === ym).length; return `${n} ${n === 1 ? "message" : "messages"} this month`; })();
      return `<a class="pp-chat" href="#faq" aria-label="Frequently asked questions">
        ${f ? `<p class="pq-q"><span>${esc(f.q)}</span></p><p class="pq-a">${MARK}<span>${esc(f.a.split(". ")[0].replace(/\.$/, ""))}.</span></p>` : ""}
        <p class="pq-foot"><span class="pq-dot" aria-hidden="true"></span>Replies in about 3 working days · ${foot}</p></a>`;
    },
    // Gallery: a few prints dropped on the table
    "gallery.html": () => {
      const pics = SEED.gallery.slice(0, 3);
      return `<a class="pp-prints" href="#gallery" aria-label="${SEED.gallery.length} photos in the gallery">
        <div class="pg-stack">${pics.map((g, i) => `<figure style="--i:${i}">${img(g.src, g.caption, { sizes: "220px" })}</figure>`).join("")}</div>
        <p class="pg-cap"><b class="ph-count" data-to="${SEED.gallery.length}">0</b> photos from this semester</p></a>`;
    }
  };

  // A photo from the college for each page header (the page's own world)
  const HEADER_PHOTOS = {
    "events.html": "page-events.jpg", "calendar.html": "page-calendar.jpg", "blog.html": "page-blog.jpg",
    "notices.html": "page-notices.jpg", "office-bearers.html": "page-office-bearers.jpg",
    "faculty.html": "page-faculty.jpg", "about.html": "page-about.jpg", "gallery.html": "hackathon-1.jpg",
    "opportunities.html": "page-opportunities.jpg", "community.html": "page-community.jpg", "help.html": "page-help.jpg", "join.html": "page-join.jpg"
  };

  // The photo behind a page's title: the one uploaded in Admin (Site settings → Page-top photos), else the standard one above
  const headerPhoto = (file) => {
    const own = (window.SEED && SEED.site && SEED.site.pageTops) || {}, key = String(file || "").replace(/\.html$/i, "");
    return (typeof own[key] === "string" && own[key].trim()) || (HEADER_PHOTOS[file] ? PHOTO(HEADER_PHOTOS[file]) : "");
  };
  const headerImg = (src) => img(src, "", { cls: "ph-bg", first: true, sizes: "100vw", more: ` aria-hidden="true" data-ph="${esc(src)}"` });

  function renderHeaderPanel() {
    const file = pageFile();
    const header = document.querySelector(".page-header"), box = header?.querySelector(".container");
    if (!box) return;
    const src = headerPhoto(file), had = header.querySelector(".ph-bg");
    if (had && src && had.dataset.ph && had.dataset.ph !== src) had.remove(); // a photo changed in Admin since the page was published
    if (src && !header.querySelector(".ph-bg")) {
      header.classList.add("has-photo");
      header.insertAdjacentHTML("afterbegin", headerImg(src));
    }
    const build = PANELS[file];
    if (!build) return;
    const html = build();
    if (!html) return;
    let side = box.querySelector(".ph-side"); // already there when the page was rendered before publishing (build/build.mjs)
    if (side) side.innerHTML = html;
    else {
      const text = document.createElement("div");
      text.className = "ph-text";
      while (box.firstChild) text.appendChild(box.firstChild);
      box.appendChild(text);
      box.insertAdjacentHTML("beforeend", `<div class="ph-side">${html}</div>`);
    }
    box.classList.add("has-panel");
    // Councils: jump buttons press the page's own tabs
    box.querySelectorAll("[data-jump]").forEach((b) => b.addEventListener("click", () => {
      document.querySelector(`.tab[data-c="${b.dataset.jump}"]`)?.click();
      document.getElementById("tabs")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }));
    // Events ticket: live countdown, updates every 20 seconds
    const tc = box.querySelector(".tk-count");
    if (tc) {
      const pad = (n) => String(n).padStart(2, "0");
      const tick = () => {
        let ms = Math.max(0, +tc.dataset.target - Date.now());
        const dd = Math.floor(ms / 86400000); ms -= dd * 86400000;
        const hh = Math.floor(ms / 3600000); ms -= hh * 3600000;
        const mm = Math.floor(ms / 60000);
        const vals = { d: pad(dd), h: pad(hh), m: pad(mm) };
        tc.querySelectorAll(".tk-n").forEach((el) => {
          const v = vals[el.dataset.u];
          if (el.textContent !== v) { el.textContent = v; el.classList.remove("flip"); void el.offsetWidth; el.classList.add("flip"); }
        });
      };
      setTimeout(tick, 500); setInterval(tick, 20000);
    }
    // Numbers count up once, after the panel has risen in
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => box.querySelectorAll(".ph-count").forEach((el) => {
      const to = +el.dataset.to, start = performance.now(), dur = reduce ? 0 : 1100;
      const step = (t) => { const k = dur ? Math.min(1, (t - start) / dur) : 1; el.textContent = Math.round(to * (1 - Math.pow(1 - k, 4))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }), reduce ? 0 : 450);
  }


  // ---- Quick search (Ctrl/Cmd + K, or "/") across events, blog posts, notices, leaders and pages ----
  function searchIndex() {
    const out = [];
    const PAGES = [["Home", "/"], ["About us", "about"], ["Events & workshops", "events"], ["Blogs & insights", "blog"],
      ["Opportunities", "opportunities"], ["Community", "community"], ["Help desk", "help"], ["Join the council", "join"],
      ["Council leaders", "about#leadership"], ["Calendar", "calendar"], ["Notices", "notices"], ["Student's guide", "community#guide"],
      ["Give feedback", "help#ask"], ["Office bearers", "office-bearers"], ["Faculty advisors", "faculty"], ["Gallery", "gallery"]];
    PAGES.forEach(([t, u]) => out.push({ group: "Pages", title: t, sub: "", url: u, icon: "arrowRight" }));
    Store.events().forEach((e) => out.push({ group: "Events", title: e.title, sub: `${fmtRange(e.start, e.end)} · ${e.venue}`, url: `event?slug=${encodeURIComponent(e.slug)}`, icon: "calendar", extra: e.summary }));
    Store.posts().forEach((p) => out.push({ group: "Blog", title: p.title, sub: `${fmtDate(p.date)} · ${p.author || ""}`, url: `post?slug=${encodeURIComponent(p.slug)}`, icon: "image", extra: p.excerpt }));
    Store.notices().forEach((n) => out.push({ group: "Notices", title: n.title, sub: `${n.category} · ${fmtDate(n.date)}`, url: "notices", icon: "bell", extra: n.body }));
    leaders().forEach((l) => out.push({ group: "Leaders", title: l.name, sub: `${l.role} · ${l.council.name}`, url: `about#${l.slug}`, icon: "users", extra: l.asks || "" }));
    Store.opportunities().forEach((o) => out.push({ group: "Opportunities", title: o.title, sub: `${o.org} · ${dueText(o)[0]}`, url: cleanHref(o.link || "opportunities"), icon: "globe", extra: `${o.type} ${o.desc}`, external: /^https?:/.test(o.link || "") }));
    (SEED.faqs || []).forEach((f) => out.push({ group: "Help desk", title: f.q, sub: f.a, url: "help#faq", icon: "message" }));
    SEED.guide.links.forEach((g) => out.push({ group: "Student's guide", title: g.title, sub: g.desc, url: g.url, icon: "external", external: true }));
    return out;
  }
  let searchEl = null;
  function openSearch() {
    if (!searchEl) {
      searchEl = document.createElement("div");
      searchEl.className = "qs";
      searchEl.innerHTML = `<div class="qs-scrim" data-qs-close></div>
        <div class="qs-panel" role="dialog" aria-modal="true" aria-label="Search the site">
          <label class="qs-input">${icon("search")}<input type="search" placeholder="Search events, stories, notices, people" aria-label="Search" autocomplete="off"><kbd>Esc</kbd></label>
          <div class="qs-results" role="listbox"></div>
        </div>`;
      document.body.appendChild(searchEl);
      const input = searchEl.querySelector("input"), results = searchEl.querySelector(".qs-results");
      const all = searchIndex();
      let shown = [], sel = 0;
      const draw = () => {
        const q = input.value.trim().toLowerCase();
        const words = q.split(/\s+/).filter(Boolean);
        shown = (q ? all.filter((r) => words.every((w) => `${r.title} ${r.sub} ${r.extra || ""} ${r.group}`.toLowerCase().includes(w)))
          .sort((a, b) => (b.title.toLowerCase().startsWith(q) - a.title.toLowerCase().startsWith(q)))
          : all.filter((r) => r.group === "Pages").slice(0, 7)).slice(0, 12);
        sel = Math.min(sel, Math.max(0, shown.length - 1));
        let last = "";
        results.innerHTML = shown.length ? shown.map((r, i) => {
          const head = r.group !== last ? `<p class="qs-group">${esc(r.group)}</p>` : "";
          last = r.group;
          return `${head}<a class="qs-item ${i === sel ? "on" : ""}" role="option" aria-selected="${i === sel}" data-i="${i}" href="${esc(safeUrl(r.url))}"${r.external ? ' target="_blank" rel="noopener"' : ""}>
            <span class="qs-ico">${icon(r.icon)}</span><span class="qs-text"><strong>${esc(r.title)}</strong>${r.sub ? `<span>${esc(r.sub)}</span>` : ""}</span></a>`;
        }).join("") : `<p class="qs-empty">No results for "${esc(input.value)}"</p>`;
      };
      const move = (d) => { if (!shown.length) return; sel = (sel + d + shown.length) % shown.length; draw(); results.querySelector(".qs-item.on")?.scrollIntoView({ block: "nearest" }); };
      input.addEventListener("input", () => { sel = 0; draw(); });
      input.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
        else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
        else if (e.key === "Enter") { const a = results.querySelector(".qs-item.on"); if (a) { e.preventDefault(); a.click(); closeSearch(); } }
      });
      results.addEventListener("mousemove", (e) => { const a = e.target.closest(".qs-item"); if (a && +a.dataset.i !== sel) { sel = +a.dataset.i; results.querySelectorAll(".qs-item").forEach((x) => x.classList.toggle("on", +x.dataset.i === sel)); } });
      results.addEventListener("click", (e) => { if (e.target.closest(".qs-item")) closeSearch(); });
      searchEl.addEventListener("click", (e) => { if (e.target.closest("[data-qs-close]")) closeSearch(); });
      searchEl._draw = draw;
    }
    searchEl._last = document.activeElement;
    searchEl.classList.add("open");
    document.body.style.overflow = "hidden";
    const input = searchEl.querySelector("input");
    input.value = "";
    searchEl._draw();
    setTimeout(() => input.focus(), 30);
  }
  function closeSearch() {
    if (!searchEl) return;
    searchEl.classList.remove("open");
    document.body.style.overflow = "";
    searchEl._last?.focus?.();
  }
  addEventListener("keydown", (e) => {
    const typing = e.target.matches?.("input, textarea, select, [contenteditable]");
    if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) { e.preventDefault(); searchEl?.classList.contains("open") ? closeSearch() : openSearch(); }
    else if (e.key === "/" && !typing) { e.preventDefault(); openSearch(); }
    else if (e.key === "Escape" && searchEl?.classList.contains("open")) closeSearch();
  });

  let _customSchemaSet = false;
  function seoBase() {
    const can = document.querySelector('link[rel="canonical"]')?.getAttribute("href");
    try { if (can && /^https?:/i.test(can)) return new URL(can).origin; } catch (e) {}
    return /^https?:\/\/(?!localhost|127\.0\.0\.1)/i.test(location.origin) ? location.origin : "https://cecacttcouncil.vercel.app";
  }
  function absSeoUrl(u) {
    const s = String(u || "");
    if (!s) return seoBase() + "/";
    if (/^https?:\/\//i.test(s)) return s;
    const base = seoBase();
    return base + (s.startsWith("/") ? s : "/" + s);
  }
  function setMetaTag(attr, key, content) {
    if (!content) return;
    let el = document.head.querySelector(`meta[${attr}="${key}"]`);
    if (!el) {
      el = document.createElement("meta");
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute("content", content);
  }
  function setJsonLd(id, data) {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement("script");
      el.type = "application/ld+json";
      el.id = id;
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify(data);
  }
  function setSeo(opts = {}) {
    if (opts.title) {
      document.title = opts.title;
      setMetaTag("property", "og:title", opts.title);
      setMetaTag("name", "twitter:title", opts.title);
    }
    if (opts.description) {
      setMetaTag("name", "description", opts.description);
      setMetaTag("property", "og:description", opts.description);
      setMetaTag("name", "twitter:description", opts.description);
    }
    if (opts.canonical) {
      const canUrl = absSeoUrl(opts.canonical);
      let link = document.head.querySelector('link[rel="canonical"]');
      if (!link) { link = document.createElement("link"); link.rel = "canonical"; document.head.appendChild(link); }
      link.href = canUrl;
      setMetaTag("property", "og:url", canUrl);
    }
    if (opts.image) {
      const imgUrl = absSeoUrl(opts.image);
      setMetaTag("property", "og:image", imgUrl);
      setMetaTag("name", "twitter:image", imgUrl);
      const alt = opts.imageAlt || opts.title; // the picture is this page's own, so describe it with this page's words
      setMetaTag("property", "og:image:alt", alt);
      setMetaTag("name", "twitter:image:alt", alt);
    }
    if (opts.type) setMetaTag("property", "og:type", opts.type);
    if (opts.noindex === true) setMetaTag("name", "robots", "noindex, follow");
    if (opts.schema) {
      _customSchemaSet = true;
      setJsonLd("ld-page", opts.schema);
    }
  }
  function orgSchema(base) {
    const s = Store.site();
    return {
      "@type": "Organization",
      "@id": `${base}/#organization`,
      "name": siteName(s),
      "alternateName": ["CEC Council", "CEC ACTT", "ACTT Council", "ACTT Council CEC", "CEC Student Council"],
      "description": s.tagline || "The student council of Chaitanya Engineering College, Kommadi, Visakhapatnam.", // the one line search engines and AI answers quote
      "url": `${base}/`,
      "email": s.email && !/@example\./i.test(s.email) ? s.email : undefined, // a made-up address is never given to search engines
      "telephone": s.phone || undefined,
      "logo": `${base}/assets/img/apple-touch-icon.png`,
      "parentOrganization": {
        "@type": "CollegeOrUniversity",
        "name": s.institute || "Chaitanya Engineering College",
        "url": s.collegeUrl || "https://cec.ac.in/"
      },
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Chaitanya Valley, Kommadi, Madhurawada",
        "addressLocality": "Visakhapatnam",
        "addressRegion": "Andhra Pradesh",
        "postalCode": "530048",
        "addressCountry": "IN"
      },
      "sameAs": (s.socials || []).map((x) => x.url).filter((u) => /^https?:\/\//i.test(u) && !/^https:\/\/(instagram|youtube|linkedin)\.com\/?$/i.test(u))
    };
  }
  function breadcrumbSchema(base, items) {
    return {
      "@type": "BreadcrumbList",
      "itemListElement": items.map(([name, url], i) => ({
        "@type": "ListItem",
        "position": i + 1,
        "name": name,
        "item": absSeoUrl(url)
      }))
    };
  }
  function eventJsonLd(e, base) {
    const venue = e.venue || "Chaitanya Engineering College, Kommadi";
    return {
      "@type": "Event",
      "name": e.title,
      "startDate": e.start,
      "endDate": e.end || e.start,
      "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
      "eventStatus": "https://schema.org/EventScheduled",
      "description": e.summary || e.description || "",
      "image": absSeoUrl(e.image || `assets/img/share/event-${e.slug}.jpg`),
      "url": `${base}/event?slug=${encodeURIComponent(e.slug)}`,
      "location": {
        "@type": "Place",
        "name": venue,
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "Chaitanya Engineering College, Kommadi",
          "addressLocality": "Visakhapatnam",
          "addressRegion": "Andhra Pradesh",
          "addressCountry": "IN"
        }
      },
      "organizer": { "@type": "Organization", "name": "CEC ACTT Council", "url": `${base}/` },
      // every council event is free to attend; this is what search engines read as "Free"
      "isAccessibleForFree": true,
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "INR",
        "availability": "https://schema.org/InStock",
        "url": `${base}/event?slug=${encodeURIComponent(e.slug)}`
      }
    };
  }
  function renderPageSchema() {
    if (_customSchemaSet) return;
    const file = pageFile();
    if (file === "admin.html" || file === "404.html" || document.querySelector('meta[name="robots"][content*="noindex"]')) return;
    const base = seoBase(), s = Store.site();
    const pageUrl = file === "index.html" ? `${base}/` : `${base}/${file.replace(/\.html$/, "")}`;
    const desc = document.querySelector('meta[name="description"]')?.getAttribute("content") || s.tagline || "";
    const graph = [];
    if (file === "index.html") {
      graph.push(orgSchema(base));
      graph.push({ "@type": "WebSite", "@id": `${base}/#website`, "name": "CEC ACTT Council", "alternateName": ["CEC Council", "CEC ACTT", "ACTT Council", "ACTT Council CEC", "CEC Student Council"], "url": `${base}/`, "inLanguage": "en-IN", "publisher": { "@id": `${base}/#organization` } });
      setJsonLd("ld-site", { "@context": "https://schema.org", "@graph": graph });
      return;
    }
    const crumbs = {
      "about.html": [["Home", "/"], ["About us", "about"]],
      "office-bearers.html": [["Home", "/"], ["About us", "about"], ["Office bearers", "office-bearers"]],
      "faculty.html": [["Home", "/"], ["About us", "about"], ["Faculty advisors", "faculty"]],
      "events.html": [["Home", "/"], ["Events", "events"]],
      "calendar.html": [["Home", "/"], ["Events", "events"], ["Calendar", "calendar"]],
      "gallery.html": [["Home", "/"], ["Events", "events"], ["Gallery", "gallery"]],
      "notices.html": [["Home", "/"], ["Notices", "notices"]],
      "blog.html": [["Home", "/"], ["Blog", "blog"]],
      "opportunities.html": [["Home", "/"], ["Opportunities", "opportunities"]],
      "community.html": [["Home", "/"], ["Community", "community"]],
      "help.html": [["Home", "/"], ["Help desk", "help"]],
      "join.html": [["Home", "/"], ["Join us", "join"]]
    };
    if (crumbs[file]) graph.push(breadcrumbSchema(base, crumbs[file]));
    const pageType = file === "about.html" ? "AboutPage" : file === "help.html" || file === "join.html" ? "ContactPage" : file === "blog.html" ? "Blog" : ["events.html", "calendar.html", "notices.html", "opportunities.html", "gallery.html", "office-bearers.html", "faculty.html"].includes(file) ? "CollectionPage" : "WebPage";
    graph.push({ "@type": pageType, "name": document.title, "description": desc, "url": pageUrl, "inLanguage": "en-IN" });
    if (file === "events.html" || file === "calendar.html") {
      const evs = (Store.upcomingEvents().length ? Store.upcomingEvents() : Store.events()).slice(0, 12);
      if (evs.length) graph.push({ "@type": "ItemList", "itemListElement": evs.map((e, i) => ({ "@type": "ListItem", "position": i + 1, "item": eventJsonLd(e, base) })) });
    } else if (file === "help.html" && (SEED.faqs || []).length) {
      graph.push({ "@type": "FAQPage", "mainEntity": SEED.faqs.map((f) => ({ "@type": "Question", "name": f.q, "acceptedAnswer": { "@type": "Answer", "text": f.a } })) });
    }
    setJsonLd("ld-page", { "@context": "https://schema.org", "@graph": graph });
  }

  window.UI = { safeUrl, isOldDefault, regStatus, regEnd, regClosed, GALLERY_KINDS, galleryKind, author, img, photo, headerPhoto, headerParts: (file) => ({ photo: headerPhoto(file) ? headerImg(headerPhoto(file)) : "",
    side: PANELS[file] ? PANELS[file]() : "", subnav: subnavHtml(file.replace(/\.html$/i, "")) }), photoWidth: (n) => DIMS[n]?.[0], HEADER_PHOTOS, OPP_TYPES, oppCard, dueText, ICONS, page, pager, paginate, urlPage, setUrlPage, isNewNotice, newTag, openSearch, splitWords, leader, leaders, portrait, icon, esc, cleanHref, setSeo, seoBase, absSeoUrl, breadcrumbSchema, eventJsonLd, fmtDate, fmtRange, parseDate, today, MONTHS, initials, colorFor, param, slugify, COUNCILS, councilTag, dateChip, eventCard, noticeCard, postCard, postCover, readTime, personCard, toast, reveal };

  // ---- Phones: long blocks start folded, with a button that opens them. The words stay in the page for Google and screen readers. ----
  function folds() {
    if (!matchMedia("(max-width: 760px)").matches) return;
    document.querySelectorAll("[data-fold]").forEach((el) => {
      const h = +el.dataset.fold;
      if (el.dataset.folded || el.scrollHeight < h + 120) return;
      el.dataset.folded = "1"; el.classList.add("fold"); el.style.setProperty("--fold", h + "px");
      const b = document.createElement("button");
      b.type = "button"; b.className = "fold-btn"; b.setAttribute("aria-expanded", "false");
      if (el.id) b.setAttribute("aria-controls", el.id);
      const set = (open) => {
        el.classList.toggle("open", open); b.setAttribute("aria-expanded", open);
        b.innerHTML = `${open ? "Show less" : el.dataset.more || "Read more"} ${icon("chevronDown")}`;
      };
      b.onclick = () => { const open = !el.classList.contains("open"); set(open); if (!open) el.scrollIntoView({ block: "center" }); };
      el.addEventListener("focusin", () => set(true)); // a keyboard user never lands on something hidden
      el.after(b); set(false);
    });
  }
  // ---- A private visitor count: which page was opened, nothing about who opened it ----
  function countVisit() {
    try {
      if (Store.mode !== "supabase" || navigator.webdriver || /^(localhost|127\.)/.test(location.hostname) || /admin/.test(location.pathname)) return;
      const slug = param("slug"), path = (location.pathname.replace(/\.html$/, "").replace(/\/index$/, "/").replace(/(.)\/$/, "$1")) + (slug ? `?slug=${slug}` : "");
      const key = "cec-v:" + path; // a refresh in the same tab is not a new visit
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
      setTimeout(() => Store.countView(path), 2500);
    } catch (e) {}
  }
  document.addEventListener("DOMContentLoaded", () => { setTimeout(folds, 0); countVisit(); });

  // ---- Forms: one hidden box. People never see it; spam robots fill in everything. ----
  document.addEventListener("DOMContentLoaded", () => document.querySelectorAll("form.form").forEach((f) => {
    const d = document.createElement("div"); d.className = "hp"; d.setAttribute("aria-hidden", "true");
    d.innerHTML = `<input type="text" name="cec_extra" tabindex="-1" autocomplete="off">`;
    f.append(d);
  }));

  document.addEventListener("DOMContentLoaded", () => {
    renderNav(); renderFooter(); renderAnnouncement(); renderToTop(); prefetchPages(); renderPageSchema();
    // Thin orange reading-progress line along the top of the page
    const bar = document.createElement("div");
    bar.className = "read-progress"; bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    let ticking = false;
    const updateBar = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
      ticking = false;
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(updateBar); } }, { passive: true });
    addEventListener("resize", updateBar);
    updateBar();
    renderHeaderPanel();
    renderWayfinding();
    document.querySelectorAll(".section-head h2, .page-header h1, .split-me").forEach(splitWords);
    document.querySelectorAll(".about-photo, .gallery-strip .ph, .detail-cover, .portrait.big").forEach((e) => e.classList.add("img-reveal"));
    document.querySelectorAll("[data-icon]").forEach((e) => (e.innerHTML = icon(e.dataset.icon) + e.innerHTML));
    reveal();
  });

  // When Supabase delivers a newer bundle in the background, refresh public pages cleanly once
  document.addEventListener("store:updated", (ev) => {
    if (searchEl) { searchEl.remove(); searchEl = null; }
    if (pageFile() === "admin.html") { renderNav(); renderFooter(); return; }
    const typing = Array.from(document.querySelectorAll("main input:not([type=hidden]):not([type=checkbox]):not([type=radio]), main textarea"))
      .some((el) => el.value !== el.defaultValue);
    if (typing || window.CEC_LIVE_RENDER) { renderNav(); renderFooter(); renderAnnouncement(); return; }
    const v = String((ev && ev.detail && ev.detail.version) ?? SEED._version ?? "");
    const key = "cec-cache:reloaded-v";
    try {
      if (v && sessionStorage.getItem(key) !== v) {
        sessionStorage.setItem(key, v);
        if (sessionStorage.getItem(key) === v) {
          sessionStorage.setItem("cec-cache:skip-loader", "1");
          location.reload();
          return;
        }
      }
    } catch (e) {}
    renderNav(); renderFooter(); renderAnnouncement();
  });
})();

/* Phones and tablets: the water in a card rises as you pass or tap it (styles.css, wave-on) */
(function () {
  if (!window.matchMedia || !("IntersectionObserver" in window)) return;
  const touch = matchMedia("(hover: none), (pointer: coarse), (max-width: 760px)"), CARDS = ".notice, .event-card, .post-card";
  const timers = new WeakMap(), dropTimers = new WeakMap(), shownAt = new WeakMap(), mid = new Set();
  function wave(card, on) {
    clearTimeout(timers.get(card));
    clearTimeout(dropTimers.get(card));
    if (on) {
      if (!card.classList.contains("wave-on")) shownAt.set(card, performance.now());
      card.classList.add("wave-live", "wave-on");
      return;
    }
    const elapsed = performance.now() - (shownAt.get(card) || 0);
    const hold = Math.max(0, 900 - elapsed); // keep the wave visible long enough to see on fast swipes
    const lower = () => {
      if (mid.has(card)) return;
      card.classList.remove("wave-on");
      timers.set(card, setTimeout(() => { if (!card.classList.contains("wave-on")) card.classList.remove("wave-live"); }, 1100));
    };
    if (hold > 40) dropTimers.set(card, setTimeout(lower, hold));
    else lower();
  }
  const io = new IntersectionObserver((list) => list.forEach((e) => {
    const active = touch.matches && e.isIntersecting && (e.intersectionRatio >= 0.25 || e.intersectionRect.height >= (window.innerHeight || 700) * 0.35);
    if (active) mid.add(e.target); else mid.delete(e.target);
    if (active || e.target.classList.contains("wave-on")) wave(e.target, active);
  }), { rootMargin: "-10% 0px -10% 0px", threshold: [0, 0.25, 0.5] });
  const known = new WeakSet();
  const look = () => document.querySelectorAll(CARDS).forEach((c) => { if (!known.has(c)) { known.add(c); io.observe(c); } });
  const refresh = () => {
    mid.clear();
    document.querySelectorAll(CARDS).forEach((c) => { io.unobserve(c); io.observe(c); });
  };
  let t = 0;
  function begin() {
    look();
    new MutationObserver(() => { clearTimeout(t); t = setTimeout(look, 120); }).observe(document.body, { childList: true, subtree: true });
    document.addEventListener("pointerdown", (e) => {
      const c = touch.matches && e.target.closest && e.target.closest(CARDS); if (!c) return;
      wave(c, true);
      setTimeout(() => { if (!mid.has(c)) wave(c, false); }, 1800);
    }, { passive: true });
    if (touch.addEventListener) touch.addEventListener("change", refresh);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", begin, { once: true }); else begin();
})();
