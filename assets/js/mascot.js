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
  const S = window.Store, D = window.SEED || {};
  const counts = () => ({
    councils: (D.councils || []).length || 6,
    upcoming: S && S.upcomingEvents ? S.upcomingEvents().length : 0,
    events: S && S.events ? S.events().length : 0,
    notices: S && S.notices ? S.notices().length : 0,
    posts: S && S.posts ? S.posts().length : 0,
    opps: S && S.opportunities ? S.opportunities().length : 0,
    photos: (D.gallery || []).length,
    roles: (D.volunteerRoles || []).length,
    faqs: (D.faqs || []).length
  });
  // "1 event", "9 events", "no events": so Acto never says "1 events" or "0 opportunities"
  const many = (n, one, more) => (n === 0 ? `no ${more}` : n === 1 ? `1 ${one}` : `${n} ${more}`);
  const andList = (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} & ${xs[xs.length - 1]}`);
  const welcome = (c) => {
    const got = [[c.upcoming, "event", "events"], [c.notices, "notice", "notices"], [c.opps, "opportunity", "opportunities"]].filter((x) => x[0]);
    if (!got.length) return "Welcome to CEC ACTT Council — have a look around.";
    return `Welcome to CEC ACTT Council — ${andList(got.map((x) => many(...x)))} ${got.length === 1 && got[0][0] === 1 ? "awaits" : "await"}.`;
  };
  const whatsOn = (c) => {
    const got = [many(c.upcoming, "upcoming event", "upcoming events"), many(c.notices, "campus update", "campus updates")].filter((x) => !x.startsWith("no "));
    return got.length ? `What's On: ${andList(got)} — tap a card!` : "What's On: new events & campus updates appear here soon.";
  };
  const socialItems = () => (((S && S.site ? S.site() : D.site) || {}).socials || []).filter((x) => x && x.label && !/college/i.test(x.label));
  const socialList = () => {
    const names = socialItems().map((x) => x.label.trim()).filter(Boolean);
    if (!names.length) return "Instagram, YouTube & LinkedIn";
    if (names.length === 1) return names[0];
    return `${names.slice(0, -1).join(", ")} & ${names[names.length - 1]}`;
  };
  const socialMsg = (label) => {
    const t = String(label || "").trim().toLowerCase();
    if (t.includes("insta")) return "Instagram: event reels, campus stories & quick updates!";
    if (t.includes("you")) return "YouTube: aftermovies, cultural nights & stage highlights!";
    if (t.includes("linked")) return "LinkedIn: placements, hackathons & official council news!";
    if (/(^|\W)fb(\W|$)|face/.test(t)) return "Facebook: community photos, albums & alumni updates!";
    if (/\bx\b|twit/.test(t)) return "X: real-time campus announcements & live event threads!";
    if (/college|official web/.test(t)) return "Official CEC website: academics, notices & campus portals.";
    return `Follow CEC ACTT Council on ${label || socialList()}!`;
  };
  const slugNow = () => new URLSearchParams(location.search).get("slug");
  const helloFor = (key) => {
    const c = counts();
    if (key === "event") {
      const ev = S && S.findEvent ? S.findEvent(slugNow()) : null;
      return ev
        ? `Hello! I'm Acto. Viewing ${ev.title} at ${ev.venue || "campus"} — check timing, registration and sharing here.`
        : "Hello! I'm Acto. Here you'll find event timings, venue, organising council, live seat counts, and quick registration.";
    }
    if (key === "post") {
      const po = S && S.findPost ? S.findPost(slugNow()) : null;
      return po
        ? `Hello! I'm Acto. Reading "${po.title}" — check author details in the sidebar and tap any photo below for full-screen view.`
        : "Hello! I'm Acto. Read this campus story, see the author profile, and tap any photo to open the light-box viewer.";
    }
    const map = {
      index: `Hello! I'm Acto. ${welcome(c)}`,
      about: `Hello! I'm Acto. Explore ${many(c.councils, "student council", "student councils")}, secretaries & 8 CEC branches here.`,
      "office-bearers": "Hello! I'm Acto. Switch academic years or call/email any office bearer directly.",
      faculty: "Hello! I'm Acto. Meet the faculty advisors mentoring CEC ACTT Council's teams.",
      events: c.events ? `Hello! I'm Acto. Filter ${many(c.events, "event", "events")} & workshops, or open Calendar view.` : "Hello! I'm Acto. New events & workshops appear here soon — or open Calendar view.",
      calendar: "Hello! I'm Acto. Colour-coded campus dates by council — tap any event for info.",
      gallery: c.photos ? `Hello! I'm Acto. Browse ${many(c.photos, "campus photo", "campus photos")} by tab, or tap any photo to zoom.` : "Hello! I'm Acto. Campus photos appear here soon.",
      blog: c.posts ? `Hello! I'm Acto. Read ${many(c.posts, "campus story", "campus stories")}, tech explainers & hackathon recaps.` : "Hello! I'm Acto. Campus stories, tech explainers & hackathon recaps appear here soon.",
      notices: c.notices ? `Hello! I'm Acto. ${many(c.notices, "official notice", "official notices")} — pinned circulars stay right on top.` : "Hello! I'm Acto. No official notices right now — check back soon.",
      opportunities: c.opps ? `Hello! I'm Acto. ${many(c.opps, "open opportunity", "open internships, hackathons & scholarships")} listed by due date.` : "Hello! I'm Acto. No open opportunities right now — new internships & scholarships appear here by due date.",
      help: c.faqs ? `Hello! I'm Acto. Check ${many(c.faqs, "campus FAQ", "campus FAQs")} or message a council officer anonymously.` : "Hello! I'm Acto. Message a council officer anonymously — campus FAQs appear here soon.",
      join: c.roles ? `Hello! I'm Acto. ${many(c.roles, "volunteer role", "volunteer roles")} & council teams — all branches welcome!` : "Hello! I'm Acto. Council teams are open to all branches — volunteer roles appear here soon.",
      community: "Hello! I'm Acto. Student projects, achievements & Student's Guide links live here.",
    };
    return map[key] || "Hello! I'm Acto, the council's owl.";
  };
  const tipsFor = (key) => {
    const c = counts();
    const pageTips = {
      index: [
        `Home of CEC ACTT Council: ${many(c.councils, "student council", "student councils")} serving CEC, Kommadi.`,
        "Scroll down for What's On, Opportunities, Campus Stories & Semester Timeline.",
        "Switch hero weather (Sunny, Rain, Snow) or tap Alerts at the bottom right.",
      ],
      about: [
        "Tap any leader's ID card or row below for office hours, room & team.",
        "Use 'Two-up' or swipe horizontally to browse every council leader.",
      ],
      "office-bearers": [
        "Use year tabs above to view past and current executive councils.",
        "See About Us for club leads, timings, and council descriptions.",
      ],
      faculty: [
        "Faculty advisors mentor technical clubs, Cultural Day, NSS & Sports Day.",
      ],
      events: [
        "Past events open 'View Highlights' with full event photo stories.",
        "Filter by Events, Workshops & Masterclasses, or Hackathons.",
      ],
      calendar: [
        "Switch Month / List view or use Left/Right arrows to change months.",
        "Click any colour-coded event to see venue, registration & Calendar save.",
      ],
      gallery: [
        "Filter by Workshops, Competitions, Guest Sessions, or Campus Activities.",
        "Scroll down to 'Highlights from Our Journey' for recap galleries.",
      ],
      blog: [
        "Filter by AI & Tech, Student Articles, Industry Insights, or Event Reports.",
      ],
      notices: [
        "Filter by category or search keywords — recent posts show a 'New' tag.",
        "Look for 'View attachment' on official circulars and exam schedules.",
      ],
      opportunities: [
        "Amber deadlines close within 10 days — pitch missed ones on Community.",
      ],
      help: [
        "Replies take ~3 working days; safety complaints go to college the same day.",
        "Pick 'Event support' to attach an event directly to your message.",
      ],
      join: [
        "Tap 'Apply' on any role to pre-fill the application form below.",
        "Only your name and email are needed — first-years are welcome!",
        `Follow us on ${socialList()} via the 'Follow us' links!`,
      ],
      community: [
        "Scroll to Student's Guide for Exam Section, Library, Hostel & T&P portals.",
        "Submit projects, ideas, or photo albums right in the form below.",
      ],
      event: [
        "Share any event on WhatsApp with the Share button.",
        "Need team info or certificates? Use the Help Desk link in the sidebar.",
      ],
      post: [
        "Swipe or use arrow keys inside the photo viewer; press Esc to close.",
        "Linked events appear in the sidebar so you can jump to details.",
      ],
    };
    return (pageTips[key] || []).concat([
      `Live snapshot: ${many(c.upcoming, "upcoming event", "upcoming events")}, ${many(c.notices, "notice", "notices")}, ${many(c.opps, "opportunity", "opportunities")}.`,
      `Follow CEC ACTT Council on ${socialList()} — links are in the footer!`,
      "Press Ctrl + K (or '/') anytime to search events, notices, leaders & FAQs.",
      "Tap the sun/moon icon for Dark Mode, or 'Hide Acto' to hide me anytime.",
    ]);
  };
  const bare = (t) => String(t || "").replace(/^Hello!\s*I'm Acto(?:\.|!|\s*[—-])\s*/i, ""); // he says his name once a visit
  const lastOf = (sel) => { const l = [...document.querySelectorAll(sel)].filter((e) => e.offsetWidth); return l[l.length - 1]; };
  const ctaBtn = () => $(".cta-band .cta-actions .btn");
  // the places he likes, in page order: what he stands by, where, and what he says there
  const PLACES = [
    { id: "modal", modal: true, at: () => $(".modal.open #reg-form") && $(".modal.open .modal-box"), spots: ["side-r", "side-l"], say: "Fill in your name, roll number, branch & email to register.", label: "Start", act: focus("#r-name") },
    { id: "hero", at: () => lastOf("#hero .hero-actions .btn"), spots: ["perch", "right", "left", "under"], say: () => { const n = counts().upcoming; return n ? `Explore ${many(n, "upcoming event", "upcoming events")}, notices & campus stories.` : "Explore events, notices & campus stories."; }, label: "See events", act: go("events") },
    { id: "head", at: () => $(".page-header .container"), box: () => $(".page-header .has-panel > :last-child"), spots: ["top", "corner", "title"], say: () => helloFor(pageKey) },
    { id: "reg", at: () => { const b = $("#reg-btn"); return b && b.offsetWidth && !b.disabled && b; }, spots: ["right", "left", "top"], say: "Spots open — register with your roll number and email.", label: "Register", act: () => $("#reg-btn").click() },
    {
      id: "form", at: () => $("form#form [type=submit]"), box: () => $("form#form"), spots: ["floor", "right", "inner", "top"],
      say: { help: "Keep Anonymous checked to send without saving your email.", join: "Pick a team or volunteer role — only name & email needed.", community: "Share a student project, campus idea, or event photos here." }[pageKey] || "Fill this in to reach the council.",
      label: { help: "Write a message", community: "Share it" }[pageKey] || "Start",
      act: focus(pageKey === "help" ? "#message" : "form#form input:not([type=hidden]):not([type=checkbox]):not([tabindex='-1'])"),
    },
    { id: "cta", at: () => lastOf(".cta-band .cta-actions .btn"), box: () => $(".cta-band"), spots: ["right", "inner", "on", "top"], say: pageKey === "index" ? "Got an idea or want to join a council? Start here." : "Want to take part in CEC ACTT Council? Jump in here.", label: () => (ctaBtn() || {}).textContent || "Go", act: () => { const b = ctaBtn(); if (b) b.click(); } },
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
    <div class="acto-say acto-pop" data-at="right" role="status"><svg class="acto-shade" aria-hidden="true"><filter id="ac-shade" x="-30%" y="-30%" width="160%" height="180%"><feGaussianBlur in="SourceAlpha" stdDeviation="7"/><feOffset dx="5" dy="9"/><feComposite in2="SourceAlpha" operator="out"/></filter><path/></svg><span class="acto-glass" aria-hidden="true"></span><svg class="acto-cloud" aria-hidden="true"><path/></svg><p></p><div class="acto-row"></div><button class="acto-x" type="button" aria-label="Close">×</button></div>
    <div class="acto-type acto-pop" data-at="right" aria-hidden="true"><svg class="acto-shade"><path/></svg><span class="acto-glass"></span><svg class="acto-cloud"><path/></svg><i></i><i></i><i></i></div>`;
  const hop = $(".acto-hop", root), btn = $(".acto-btn", root), say = $(".acto-say", root), dots = $(".acto-type", root), svg = $(".acto-btn svg", root);
  say.style.display = "none";

  // ---------- moods ----------
  let base = "idle", mood = "sleep", moodT = 0;
  const paint = (m) => { if (mood !== m) { mood = m; root.dataset.mood = m; } };
  const feel = (m, ms) => { clearTimeout(moodT); paint(m); if (ms) moodT = setTimeout(() => paint(base), ms); };
  const rest = (m) => { base = m; clearTimeout(moodT); paint(m); };

  // ---------- sound (soft synthesized owl tones, zero external files) ----------
  const AC = window.AudioContext || window.webkitAudioContext;
  let ac = null;
  function unlockAudio() {
    if (!AC) return null;
    if (!ac) try { ac = new AC(); } catch (e) { return null; }
    if (ac.state === "suspended") ac.resume().catch(() => {});
    return ac;
  }
  function sound(kind, fromGesture) {
    if (!AC) return;
    const ctx = fromGesture ? unlockAudio() : ac;
    if (!ctx || ctx.state !== "running") return;
    const tone = (start, f1, f2, dur, peak, type = "sine") => {
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f1, start);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, f2), start + dur);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(peak, start + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(start); osc.stop(start + dur + 0.02);
    };
    const t = ctx.currentTime + 0.01;
    if (kind === "hoot") { // double warm owl hoo-hoooo
      tone(t, 540, 425, 0.095, 0.055);
      tone(t + 0.145, 485, 340, 0.19, 0.07);
    } else if (kind === "chirp") {
      tone(t, 640, 820, 0.065, 0.028);
    } else if (kind === "party") {
      tone(t, 523.25, 523.25, 0.09, 0.04, "triangle");
      tone(t + 0.085, 659.25, 659.25, 0.09, 0.04, "triangle");
      tone(t + 0.17, 783.99, 783.99, 0.16, 0.05, "triangle");
    } else if (kind === "hmm") {
      tone(t, 430, 330, 0.14, 0.035);
    }
  }

  // ---------- speech ----------
  let sayT = 0;
  let offT = 0;
  let lastSpoken = null;
  const hush = () => {
    clearTimeout(sayT); clearTimeout(offT);
    say.classList.remove("show");
    offT = setTimeout(() => { say.style.display = "none"; }, 300);
  };
  function speak(text, o) {
    o = o || {};
    if (!text || !root.classList.contains("on")) return;
    clearTimeout(sayT); clearTimeout(offT);
    lastSpoken = { text, o };
    $("p", say).textContent = text;
    const row = $(".acto-row", say); row.textContent = "";
    const add = (cls, label, fn) => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.textContent = label; b.onclick = fn; row.append(b); };
    if (o.act) add("acto-go", typeof o.label === "function" ? o.label() : o.label, () => { hush(); feel("happy", 900); o.act(); });
    if (o.off) add("acto-off", "Hide Acto", () => show(false));
    say.style.display = ""; placeSay(); void say.offsetWidth;
    say.classList.add("show");
    sayT = setTimeout(function end() {
      if ((fine.matches && say.matches(":hover")) || say.contains(document.activeElement)) sayT = setTimeout(end, 800);
      else hush();
    }, Math.max(o.ms || 0, Math.min(9500, Math.max(4500, 2600 + text.length * 62 + (o.act ? 1200 : 0))))); // time to read it calmly
  }
  function placeSay() { place(say); }
  function place(el) { // on the side with the fewest words underneath, clear of buttons and the pills at the bottom
    const r = root.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight, vw = html.clientWidth, vh = vpHeight(), drop = here === FIELD ? r.height * .44 : 0; // the hidden lower half of him
    const box = { right: [r.right + 14, r.top + r.height * .62 - h], left: [r.left - 14 - w, r.top + r.height * .62 - h], "right-low": [r.right + 14, r.top + r.height * .38], "left-low": [r.left - 14 - w, r.top + r.height * .38], "top-right": [r.left + 6, r.top - 12 - h], "top-left": [r.right - 6 - w, r.top - 12 - h], "bottom-right": [r.left + 6, r.bottom + 16 - drop], "bottom-left": [r.right - 6 - w, r.bottom + 16 - drop] };
    const roof = here && here.modal ? 14 : navEnd() + 14, floor = vh - floorPad();
    const avoid = [$(".pop-launch.show"), $(".to-top.show"), $(".announce")].filter((e) => e && e.offsetWidth).map((e) => e.getBoundingClientRect());
    const keys = [...document.querySelectorAll("#hero .hero-actions .btn")].filter((e) => e.offsetWidth).map((e) => e.getBoundingClientRect()); // the Home buttons: never under the bubble, but it may sit close to them
    const f = here === FIELD && FIELD.f; if (f) avoid.push(f.getBoundingClientRect()); // never over the words being typed
    let best = "right", bestDx = 0, bestDy = 0, cost = 1e9;
    for (const k in box) {
      let x = box[k][0], y = box[k][1], dx = 0, dy = 0;
      if (f && (k[0] === "b") !== FIELD.inside) continue;
      if (/^[rl]/.test(k)) dy = y < roof ? roof - y : Math.min(0, floor - y - h);
      if (f && !FIELD.inside && /^[rl]/.test(k)) dy = Math.min(dy, f.getBoundingClientRect().top - 5 - h - y);
      if (/^[tb]/.test(k)) dx = x < 8 ? 8 - x : Math.min(0, vw - 8 - w - x);
      if (keys.length && /^[rl]/.test(k)) dx = x < 6 ? 6 - x : Math.min(0, vw - 6 - w - x); // on Home, slide a side bubble in to fit rather than cover a button
      const fx = x + dx, fy = y + dy;
      const onHim = /^[rl]/.test(k) ? Math.max(0, k[0] === "r" ? r.right - fx : fx + w - r.left) : 0; // how far it then reaches over Acto himself
      const out = (fx < 6 ? 6 - fx : 0) + (fx + w > vw - 6 ? fx + w - vw + 6 : 0) + (fy < roof - 1 ? roof - fy : 0) + (fy + h > floor + 1 ? fy + h - floor : 0);
      const gap = f ? 2 : 12, hitCorner = avoid.some((b) => fx < b.right + gap && fx + w > b.left - gap && fy < b.bottom + gap && fy + h > b.top - gap) || keys.some((b) => fx < b.right + 2 && fx + w > b.left - 2 && fy < b.bottom + 2 && fy + h > b.top - 2) ? 500 : 0;
      const c = hitCorner + out * 100 + onHim * 12 + covered(fx, fy, w, h, 6, 3) * 10 + (/^[tb]/.test(k) ? 1 : 0);
      if (c < cost) { cost = c; best = k; bestDx = dx; bestDy = dy - (k[0] === "b" ? drop : 0); }
    }
    el.dataset.at = best;
    el.style.translate = bestDx || bestDy ? `${bestDx}px ${bestDy}px` : "";
    cloud(el, r.left + r.width / 2 - box[best][0] - bestDx, r.top + r.height * .4 - box[best][1] - bestDy - (best[0] === "b" ? drop : 0));
  }
  // the cloud: round puffs of different sizes around the words, and a curved tail that points at Acto
  const PUFFS = [1.35, .72, 1.2, .85, 1.4, .68, 1.15, .95];
  function cloud(el, ax, ay) {
    const w = el.offsetWidth, h = el.offsetHeight, tiny = el === dots, B = tiny ? 8 : 15, a = w / 2 - B, b = h / 2 - B, pts = [], M = 240, pw = tiny ? 1 : 2 / 2.8;
    let len = 0;
    for (let i = 0; i <= M; i++) {
      const t = i / M * Math.PI * 2, c = Math.cos(t), q = Math.sin(t), x = w / 2 + a * Math.sign(c) * Math.abs(c) ** pw, y = h / 2 + b * Math.sign(q) * Math.abs(q) ** pw;
      if (i) len += Math.hypot(x - pts[i - 1].x, y - pts[i - 1].y);
      pts.push({ x, y, l: len });
    }
    const at = (l) => { l = ((l % len) + len) % len; let i = 1; while (i < M && pts[i].l < l) i++; const p = pts[i - 1], n = pts[i], k = (l - p.l) / (n.l - p.l || 1); return [p.x + (n.x - p.x) * k, p.y + (n.y - p.y) * k]; };
    let near = pts[0], d = 1e9;
    for (const p of pts) { const q = Math.hypot(p.x - ax, p.y - ay); if (q < d) { d = q; near = p; } }
    const half = tiny ? 5 : 9, n = Math.max(tiny ? 6 : 7, Math.min(13, Math.round(len / (tiny ? 26 : 70)))), sizes = Array.from({ length: n }, (_, i) => PUFFS[(i * 3 + n) % PUFFS.length]), sum = sizes.reduce((x, y) => x + y, 0);
    const shape = (o) => {
    const f = (v) => (v + o).toFixed(1), n1 = (v) => v.toFixed(1), s = at(near.l + half), e = at(near.l - half);
    let l = near.l + half, from = s;
    let path = `M${f(s[0])} ${f(s[1])}`;
    sizes.forEach((z) => { l += (len - 2 * half) * z / sum; const to = at(l), r = Math.hypot(to[0] - from[0], to[1] - from[1]) * .575; path += `A${n1(r)} ${n1(r)} 0 0 1 ${f(to[0])} ${f(to[1])}`; from = to; });
    const dist = Math.max(1, Math.hypot(ax - near.x, ay - near.y)), ux = (ax - near.x) / dist, uy = (ay - near.y) / dist, L = Math.max(12, Math.min(dist - 10, tiny ? 18 : 30)), bend = L * .3 * (ux < 0 ? 1 : -1);
    const tip = [near.x + ux * L, near.y + uy * L], mid = (p, k) => `${f(p[0] + (tip[0] - p[0]) * k - uy * bend)} ${f(p[1] + (tip[1] - p[1]) * k + ux * bend)}`;
    path += `Q${mid(e, .5)} ${f(tip[0])} ${f(tip[1])}Q${mid(s, .5)} ${f(s[0])} ${f(s[1])}Z`;
    return path;
    };
    const d0 = shape(0);
    el.querySelectorAll("svg path").forEach((e) => e.setAttribute("d", d0));
    $(".acto-glass", el).style.clipPath = `path("${shape(40)}")`;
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
  function covered(x, y, w, h, n, strict, small) { // small: a big card that is one link does not count as a control
    let hit = 0; n = n || 4;
    const veil = $(".qs.open") || $(".modal.open"); // a window is open: what lies under it does not count
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const px = x + 3 + (w - 6) * i / (n - 1), py = y + 3 + (h - 10) * j / (n - 1);
      if (px < 0 || py < 0 || px >= innerWidth || py >= innerHeight) continue;
      const els = document.elementsFromPoint(px, py).filter((e) => !root.contains(e) && e !== html && e !== document.body && (!veil || veil.contains(e)));
      const near = els.slice(0, 8), ctrl = near.some((e) => e.matches(CTRL) && !(small && e.matches("a, img") && e.offsetWidth > 100) && !e.closest("#slides") && !e.matches(".ph-bg"));
      if (ctrl) hit += strict || 1; else if (near.some((e) => onText(e, px, py))) hit++;
    }
    return hit;
  }

  // ---------- where he stands ----------
  let here = null, flight = "", ready = false, pending = null;
  const W = () => root.offsetWidth, H = () => root.offsetHeight;
  const navEnd = () => { const n = $("#nav"); return n ? Math.max(0, n.getBoundingClientRect().bottom) : 0; };
  const vpHeight = () => (window.visualViewport ? window.visualViewport.height : innerHeight);
  const floorPad = () => {
    const a = $(".announce"), ar = a && a.offsetWidth && a.getBoundingClientRect();
    const popUp = $(".pop-launch.show"), topBtn = $(".to-top.show");
    let pad = 8;
    if (ar && ar.top > vpHeight() / 2) pad = Math.max(pad, vpHeight() - ar.top + 6);
    if (popUp && popUp.offsetWidth) pad = Math.max(pad, vpHeight() - popUp.getBoundingClientRect().top + 8);
    if (topBtn && topBtn.offsetWidth) pad = Math.max(pad, vpHeight() - topBtn.getBoundingClientRect().top + 8);
    return pad;
  };
  function spotFor(p) {
    const el = p.at(); if (!el) return null;
    const r = el.getBoundingClientRect(), box = p.box && p.box(), b = box && box.getBoundingClientRect(), w = W(), h = H(), vw = html.clientWidth, vh = vpHeight();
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
  // whenever something is typed, he looks over the top edge of that field
  const FIELD = { id: "field", f: null, modal: false, inside: false };
  function fieldSpot() {
    const f = isTextInput(document.activeElement); if (!f || root.contains(f)) return null;
    FIELD.inside = false;
    const over = f.closest(".qs.open, .modal.open"), el = f.closest(".qs-panel") || f, r = el.getBoundingClientRect(), w = W(), h = H(), vis = h * .56, y = r.top - vis, vh = vpHeight();
    if (f.closest(".qs") && y < 2) { // phones: no room above the search, so he stands in its free end
      const q = f.closest(".qs-input").getBoundingClientRect(); FIELD.f = f; FIELD.modal = FIELD.inside = true;
      return { x: q.right - w - 6, y: q.bottom - vis, k: "field" };
    }
    if (r.width < w + 40 || y < (over ? 2 : navEnd() + 2) || r.top > vh - 20) return null;
    let best = null, cost = 1e9;
    [r.right - w - 10, r.right - w - 66, r.left + r.width * .66 - w / 2, r.left + r.width * .4].forEach((x, i) => {
      const c = covered(x, y, w, vis, 4, 2) * 10 + i; if (c < cost) { cost = c; best = { x, y, k: "field" }; }
    });
    if (cost > 60) return null;
    FIELD.f = f; FIELD.modal = !!over;
    return best;
  }
  // any card he can stand on: the free top edge nearest to him
  const ledges = new WeakMap();
  function ledge() {
    const w = W(), h = H(), vw = html.clientWidth, vh = vpHeight(), top = navEnd() + 4, list = [];
    document.querySelectorAll("main .card, main .notice, main .event-card, main .post-card, main details, main figure").forEach((e) => {
      const r = e.getBoundingClientRect(), y = r.top - h + 5;
      if (r.width < 120 || y < top || r.top > vh - 24) return;
      for (const x of [r.right - w - 10, r.left + 10]) if (x > 4 && x + w < vw - 4) list.push({ e, x, y, k: "top", d: Math.hypot(x - px, y - py) });
    });
    for (const s of list.sort((a, b) => a.d - b.d).slice(0, 8)) if (!covered(s.x, s.y, w, h)) {
      if (!ledges.has(s.e)) ledges.set(s.e, { id: "ledge" });
      return { p: ledges.get(s.e), s };
    }
    return null;
  }
  function dockSpot() {
    const vw = html.clientWidth, vh = vpHeight(), w = W(), h = H(), bottom = floorPad();
    const lo = navEnd() + 10, hi = Math.max(lo, vh - bottom - h);
    const margin = vw <= 760 ? 10 : 18, rightFirst = px + w / 2 >= vw / 2;
    const cornerY = hi, sides = rightFirst ? [vw - w - margin, margin] : [margin, vw - w - margin];
    // Try keeping Acto fully visible in the clearest margin or corner on every device size
    const freeX = sides.find((q) => !covered(q, cornerY, w, h, 4, 2, true));
    if (freeX !== undefined) return { x: freeX, y: cornerY, k: "dock" };
    const at = Math.max(lo, Math.min(hi, py));
    let best = null, cost = 1e9;
    for (let i = 0; i < 9; i++) for (const r of [rightFirst, !rightFirst]) {
      const y = at + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 48; if (y < lo || y > hi) continue;
      const x = r ? vw - w - margin : margin;
      const c = covered(x, y, w, h, 4, 2, true) * 100 + Math.abs(y - at) + (r === rightFirst ? 0 : 24);
      if (c < cost) { cost = c; best = { x, y, k: "dock", hit: c }; }
      if (cost < 1) return best;
    }
    if (best && best.hit < 250) return best;
    // Only lightly tuck at the viewport edge on cramped mobile views when every spot hits text
    const tuckX = rightFirst ? vw - w : 0;
    return { x: tuckX, y: at, k: vw >= 900 ? "dock" : "peek", peek: vw >= 900 ? undefined : (rightFirst ? "r" : "l") };
  }
  // He is always fixed to the window and moved with one transform. flight: "" standing, "travel" following the scroll, "land" going to a place
  let px = 0, py = 0, vx = 0, vy = 0, gx = 0, gy = 0, aim = { x: 0, y: 0, page: false }, lean = 0, loop = 0, lastT = 0, lastY = 0, lastScroll = 0, baseY = 0, soft = false, sidePref = null;
  const stamp = () => { root.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0)`; };
  function jump() { // stand exactly on the place
    flight = ""; px = Math.round(aim.x); py = Math.round(aim.y - (aim.page ? scrollY : 0)); vx = vy = lean = 0; baseY = scrollY;
    root.classList.remove("flying"); root.style.removeProperty("--flap"); hop.style.transform = ""; stamp(); tuck(); if (root.dataset.typing) typeCloud();
  }
  function mark(p, s) {
    here = p;
    root.classList.toggle("docked", !p); root.classList.toggle("in-modal", !!(p && p.modal)); root.classList.toggle("at-field", p === FIELD);
    root.classList.toggle("over", p === FIELD && !!FIELD.f.closest(".qs"));
    root.classList.toggle("peek", !!s.peek); root.classList.toggle("peek-r", s.peek === "r"); root.classList.toggle("peek-l", s.peek === "l");
    root.dataset.side = s.k === "left" || s.k === "on" || s.k === "side-l" ? "left" : "right";
    const page = !!p && !p.modal; aim = { x: s.x, y: s.y + (page ? scrollY : 0), page };
  }
  function fly(how) { // start the loop (preserving current velocity so transitions feel seamless)
    flight = how; gx = px; gy = py; lastY = baseY = scrollY; root.classList.add("flying");
    if (!loop) { lastT = performance.now(); loop = requestAnimationFrame(tick); }
  }
  function moveTo(p, s) {
    const fresh = p !== here, was = flight;
    if (fresh) hush();
    mark(p, s);
    const dx = s.x - px, dy = s.y - py, far = Math.hypot(dx, dy);
    if (calm.matches || far < 3 || (!was && far < 14)) { jump(); if (was) paint(base); if (say.classList.contains("show")) placeSay(); if (fresh || was) arrive(); return; }
    soft = !was && !fresh && far < 90; // the page grew a little: just step over
    dots.classList.remove("show");
    if (!soft) { clearTimeout(moodT); paint("fly"); if (!was) vy -= Math.min(220, 50 + far * .4); }
    fly("land");
  }
  function takeoff() { // visitor scrolls: follow immediately along the live scroll lane
    hush(); clearTimeout(moodT); paint("fly"); here = null; soft = false;
    root.classList.remove("peek", "peek-r", "peek-l", "in-modal", "at-field", "over"); root.classList.add("docked"); dots.classList.remove("show");
    sidePref = px + W() / 2 < html.clientWidth * .32;
    fly("travel");
  }
  function lane(y) { // live scroll-coupled flight corridor scaled across phones, tablets and desktops
    const vw = html.clientWidth, vh = vpHeight(), w = W(), h = H(), top = navEnd() + 10;
    const span = Math.max(1, html.scrollHeight - vh), narrow = vw <= 760;
    const edge = narrow ? 8 : Math.max(16, Math.min(48, vw * .028));
    const sway = (narrow ? 10 : 28) * (.5 + .5 * Math.sin(y / 190));
    const p = Math.max(0, Math.min(1, y / span)), bottomSafe = narrow ? Math.max(92, floorPad() + 6) : Math.max(82, floorPad());
    const room = Math.max(48, vh - top - h - bottomSafe);
    const tx = sidePref ? edge + sway : vw - w - edge - sway;
    const ty = Math.max(top, Math.min(vh - h - bottomSafe, top + room * (.14 + .68 * p) + Math.sin(y / 130) * (narrow ? 6 : 11)));
    return [tx, ty];
  }
  function damp(c, t, v, time, dt, max) { // a soft spring without overshoot: [place, speed]
    const o = 2 / time, x = o * dt, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x), lim = max * time, d = Math.max(-lim, Math.min(lim, c - t)), q = (v + o * d) * dt;
    return [c - d + (d + q) * e, (v - o * q) * e];
  }
  function tick(now) {
    loop = 0;
    if (!flight) return;
    const dt = Math.max(.001, Math.min(.04, (now - lastT) / 1000)), sy = scrollY, ds = sy - lastY, go = flight === "travel";
    lastT = now; lastY = sy;
    let tx = aim.x, ty = aim.y - (aim.page ? sy : 0);
    if (go) [tx, ty] = lane(sy);
    const k = 1 - Math.exp(-dt / (go ? .055 : soft ? .03 : .08)), time = go ? .17 : soft ? .1 : .15;
    gx += (tx - gx) * k; gy += (ty - gy) * k;
    [px, vx] = damp(px, gx, vx, time, dt, 2800); [py, vy] = damp(py, gy, vy, time, dt, 2800);
    if (go) {
      const vh = vpHeight(), lo = navEnd() + 4, hi = Math.max(lo, vh - H() - 6);
      if (py < lo) { py = lo; vy = Math.max(0, vy); }
      else if (py > hi) { py = hi; vy = Math.min(0, vy); }
    }
    const vScroll = ds / dt;
    const speed = Math.hypot(vx, vy) + (go ? Math.min(900, Math.abs(vScroll) * .35) : 0);
    if (!soft) root.style.setProperty("--flap", Math.max(105, Math.min(185, Math.round(185 - speed * .09))) + "ms");
    const tilt = soft ? 0 : Math.max(-20, Math.min(20, vx * .026 + (go ? Math.max(-14, Math.min(14, ds * .24)) * (sidePref ? 1 : -1) : 0)));
    lean += (tilt - lean) * (1 - Math.exp(-dt / .085));
    stamp();
    if (!soft) hop.style.transform = `translate3d(0, ${(Math.sin(now / 160) * (go ? 3.5 : 2)).toFixed(2)}px, 0) rotate(${lean.toFixed(2)}deg)`;
    if (!go && Math.hypot(tx - px, ty - py) < 1.6 && Math.hypot(vx, vy) < 30) { const step = soft; jump(); if (!step) paint(base); if (say.classList.contains("show")) placeSay(); arrive(); soon(120); return; }
    loop = requestAnimationFrame(tick);
  }
  const told = () => { try { return JSON.parse(sessionStorage.getItem(SEEN) || "[]"); } catch (e) { return []; } };
  const tell = (id) => { try { sessionStorage.setItem(SEEN, JSON.stringify([...new Set(told().concat(id))])); } catch (e) {} };
  const sayText = (p) => (p ? (typeof p.say === "function" ? p.say() : p.say) : "");
  let lastSpotKey = "";
  function stopDetails() {
    if (here && /^(modal|reg|form)$/.test(here.id)) {
      const txt = bare(sayText(here));
      if (txt) return { key: `${pageKey}:${here.id}`, text: txt, label: here.label, act: here.act };
    }
    const c = counts(), vh = vpHeight(), topEdge = navEnd(), probe = topEdge + (vh - topEdge) * 0.42;
    const blocks = [...document.querySelectorAll("main section, main > article, main > .container, .page-header, .cta-band, .quick-tiles, #timeline, .who-block, #mission, #up, #now-block, #past, #faq, #volunteer, .socials, .contact-card:has(.social-list), button#share, footer#footer")].filter((e) => e.offsetHeight > 0);
    let active = null, bestScore = 1e9;
    for (const el of blocks) {
      const r = el.getBoundingClientRect();
      if (r.bottom <= topEdge + 12 || r.top >= vh - 12) continue;
      const inside = probe >= r.top && probe <= r.bottom;
      const dist = inside ? 0 : Math.min(Math.abs(probe - r.top), Math.abs(probe - r.bottom)) + 1000;
      const score = dist + Math.min(999, r.height * 0.25); // prefer specific inner sections containing probe
      if (score < bestScore) { bestScore = score; active = el; }
    }
    if (!active) return null;
    if (active.matches(".socials, .contact-card:has(.social-list)")) return { key: `${pageKey}:socials`, text: `Follow CEC ACTT Council on ${socialList()} for reels & updates!`, noAct: true };
    if (active.matches("button#share")) return { key: `${pageKey}:share-btn`, text: "Share this link with friends — ready for WhatsApp & social apps!", noAct: true };
    if (active.matches("footer#footer")) return { key: `${pageKey}:footer`, text: `Links, ${socialList()} socials, dark mode & Hide Acto live here.`, noAct: true };
    if (active.matches(".quick-tiles")) return { key: `${pageKey}:quick`, text: "Quick Links: jump straight to About, Calendar, Gallery, Opportunities, Help or Blog.", noAct: true };
    if (active.matches(".cta-band")) {
      const b = ctaBtn();
      return { key: `${pageKey}:cta`, text: pageKey === "index" ? "Got an idea or want to join a council? Start here." : "Want to take part in CEC ACTT Council? Jump in here.", label: b ? b.textContent : "Go", act: () => { if (b) b.click(); } };
    }
    if (active.matches("#hero, .page-header")) return { key: `${pageKey}:top`, text: bare(helloFor(pageKey)), noAct: true };
    const id = active.id || [...active.querySelectorAll("[id]")].map((x) => x.id).find((x) => /^(whats-on|opps|posts|about|timeline|gallery|story|vision|mission|principles|what-we-do|leadership|departments|up|now-block|past|moments|highlights|projects|achievements|voices|share|guide|faq|ask|volunteer|apply|contact|featured|view|people|list|photos)$/.test(x)) || "";
    const MAP = {
      "whats-on": whatsOn(c),
      events: whatsOn(c),
      opps: c.opps ? `Opportunities: ${many(c.opps, "open opportunity", "open internships, challenges & fellowships")}.` : "Opportunities: new internships & fellowships appear here soon.",
      posts: c.posts ? `Campus Stories: ${many(c.posts, "student article", "student articles")}, AI explainers & event recaps.` : "Campus Stories: student articles & event recaps appear here soon.",
      about: `About Us: CEC ACTT Council connects 8 engineering branches across ${many(c.councils, "council", "councils")}.`,
      timeline: c.events ? `Semester at a Glance: ${many(c.events, "event", "events")} mapped month by month.` : "Semester at a Glance: events appear here month by month.",
      gallery: c.photos ? `Campus Moments: explore ${many(c.photos, "photo", "photos")} or tap Gallery to filter by activity.` : "Campus Moments: tap Gallery to see campus photos.",
      story: `Our Story: CEC ACTT Council brings all 8 branches together at CEC, Kommadi.`,
      vision: "Our Vision: build an active culture of learning, innovation & collaboration.",
      mission: "Our Mission: student-run events, workshops & open communication with management.",
      principles: "Core Principles: curiosity, innovation, collaboration & integrity.",
      "what-we-do": "What We Do: workshops, hackathons, technical talks & student collaborations.",
      leadership: "Leadership: tap any council ID card or 'Who to talk to' for room, timings & team.",
      departments: `6 Councils: General, Technical, Cultural, Sports, Media & Hostel/Canteen.`,
      up: "Upcoming Events: pick a tab above or open any card for venue & registration.",
      "now-block": "Happening Now: live campus sessions & events running right now.",
      past: "Past Events: tap completed events to read full photo-story highlights.",
      moments: c.photos ? `Photo Gallery: filter ${many(c.photos, "photo", "photos")} by Events, Workshops, Competitions or Guests.` : "Photo Gallery: campus photos appear here soon.",
      highlights: "Journey Highlights: curated photo recaps of major CEC ACTT Council events.",
      projects: "Project Showcase: student-built tech, hardware & software projects at CEC.",
      achievements: "Achievements: Smart India Hackathon teams, sports medals & NSS honours.",
      voices: "Student Voices: stories from members on how the council helped them grow.",
      share: pageKey === "community" && "Contribute: share an idea, project, article, or event photo album.",
      guide: "Student's Guide: quick portals for Exam Section, Library, Hostel, Canteen & T&P.",
      faq: c.faqs ? `FAQs: ${many(c.faqs, "common answer", "common answers")} on events, certificates, council rules & feedback.` : "FAQs: answers on events, certificates & council rules appear here soon.",
      ask: "Ask the Council: message an office bearer (anonymous mode keeps email hidden).",
      volunteer: c.roles ? `Volunteer Roles: ${many(c.roles, "open team", "open teams")} — tap Apply on any card to pre-fill.` : "Volunteer Roles: new teams appear here soon.",
      apply: "Join Us: pick a council team or volunteer role — only name & email needed.",
      contact: "Contact Info: CEC council office timings, key officers & official socials.",
      featured: c.posts > 1 ? `Featured Story: tap above for ${c.posts} student stories, or filter by category.` : "Featured Story: tap above to read it.",
      photos: "Story Photos: tap any photo here to browse full-screen with captions.",
      view: "Campus Calendar: switch Month/List view or click an event for full details.",
      people: pageKey === "faculty" ? "Faculty Advisors: coordinators mentoring our 6 student councils." : "Office Bearers: switch year tabs above or tap Phone/Email to reach out.",
      list: pageKey === "notices" ? (c.notices ? `Official Notices: ${many(c.notices, "notice", "notices")} — pinned items stay on top.` : "Official Notices: none right now — check back soon.") : (c.opps ? `Open Opportunities: ${many(c.opps, "listing", "listings")} sorted by upcoming deadlines.` : "Open Opportunities: none right now — check back soon.")
    };
    const key = `${pageKey}:${id || (active.classList.contains("who-block") ? "who" : active.className.split(" ")[0]) || "sec"}`;
    if (active.classList.contains("who-block")) return { key: `${pageKey}:who`, text: "Who to talk to: pick an issue to open the responsible secretary's profile.", noAct: true };
    if (id && MAP[id]) return { key, text: MAP[id], noAct: true };
    if (active.querySelector(".more-events")) return { key: `${pageKey}:more`, text: c.upcoming ? `More Upcoming Events: explore ${many(c.upcoming, "upcoming campus activity", "upcoming campus activities")}.` : "More Events: explore what the council has planned.", noAct: true };
    if (active.querySelector("#photos")) return { key: `${pageKey}:photos`, text: "Story Photos: tap any photo here to browse full-screen with captions.", noAct: true };
    if (active.classList.contains("post-more-sec")) return { key: `${pageKey}:more-posts`, text: c.posts > 1 ? `More Stories: explore all ${c.posts} campus stories and event reports.` : "More Stories: explore campus stories and event reports.", noAct: true };
    if (pageKey === "event" && S && S.findEvent) {
      const ev = S.findEvent(slugNow());
      if (ev) return { key: `${pageKey}:detail`, text: `${ev.title} (${ev.venue || "CEC"}) — check the schedule, register or share it.`, noAct: true };
    }
    const h2 = $("h2, h1", active);
    if (h2 && h2.textContent.trim()) return { key: `${pageKey}:${slugify(h2.textContent)}`, text: `${h2.textContent.trim()} — tap any item here to explore details.`, noAct: true };
    return { key, text: bare(helloFor(pageKey)), noAct: true };
  }
  const slugify = (s) => String(s || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").slice(0, 24);
  function arrive() {
    if (pending) { const f = pending; pending = null; f(); return; }
    const a = document.activeElement;
    if (a && a.matches("input,textarea,select")) return;
    const info = stopDetails();
    if (!info || !info.text || info.key === lastSpotKey) return;
    lastSpotKey = info.key;
    feel(here && here.id !== "head" ? "point" : "wave", 2000);
    sound("chirp", false);
    speak(info.text, { label: info.noAct ? null : info.label, act: info.noAct ? null : info.act });
  }
  function settle() { // choose the best place now
    if (!ready || flight === "land") return;
    if (flight === "travel" && performance.now() - lastScroll < 280) { soon(160); return; }
    const modal = !!$(".modal.open");
    let best = null, bs = fieldSpot(), score = 1e9;
    if (bs) best = FIELD;
    else for (const p of PLACES) {
      if (modal !== !!p.modal) continue;
      const s = spotFor(p); if (!s) continue;
      const typing = p.id === "form" && p.box() && p.box().contains(document.activeElement);
      const c = typing ? -1 : Math.abs(s.y + H() / 2 - vpHeight() * .55) - (p === here ? 120 : 0);
      if (c < score) { score = c; best = p; bs = s; }
    }
    if (!best && !modal) { const l = ledge(); if (l) { best = l.p; bs = l.s; } }
    if (!best) bs = dockSpot();
    if (!flight && best === here && Math.hypot(px - bs.x, py - bs.y) < 2) { mark(best, bs); arrive(); return; }
    moveTo(best, bs);
  }
  let settleT = 0;
  function soon(ms) { clearTimeout(settleT); settleT = setTimeout(settle, ms || 200); }
  function onScroll() {
    lastScroll = performance.now(); awake(); soon(300);
    if (!ready || $(".modal.open") || html.classList.contains("pop-lock")) return;
    const moved = Math.abs(scrollY - baseY);
    if (calm.matches) {
      if (aim.page) { py = Math.round(aim.y - scrollY); stamp(); }
      else { const [tx, ty] = lane(scrollY); px = Math.round(tx); py = Math.round(ty); stamp(); }
      if (say.classList.contains("show") && moved > 160) hush();
      return;
    }
    if (flight === "travel") return;
    if (here === FIELD && FIELD.f === document.activeElement) { // the page moves a little under the keyboard: he stays on the field
      const t = FIELD.f.getBoundingClientRect().top;
      if (t > navEnd() + 30 && t < vpHeight() - 10) { if (!flight) { py = Math.round(aim.y - (aim.page ? scrollY : 0)); stamp(); baseY = scrollY; } return; }
    }
    if ((mood === "confused" || mood === "party") && moved < 60) { // keep form feedback anchored briefly before flying
      if (aim.page && !flight) { py = Math.round(aim.y - scrollY); stamp(); }
      if (py > navEnd() - 20 && py < vpHeight() - 40) return;
    }
    if (moved > 2) takeoff();
    else if (aim.page && !flight) { py = Math.round(aim.y - scrollY); stamp(); }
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
  function celebrate(text) { const f = () => { feel("party", 2600); confetti(); sound("party", false); speak(text); }; settle(); if (flight) pending = f; else f(); }
  function puzzled(text, field, retry) {
    settle();
    if (flight) { pending = () => puzzled(text, field, retry); return; }
    feel("confused", 4000); sound("hmm", false);
    speak(text, retry ? { label: "Try again", act: retry } : field ? { label: "Fix it", act: () => field.focus() } : {});
    if (field) lookAtField(field);
  }

  // ---------- forms & typing ----------
  const FORM = "form#form, form#reg-form", inForm = (t) => t && t.matches && t.matches("input,textarea,select") && t.id !== "website" && t.closest(FORM) && t;
  const isTextInput = (t) => t && t.matches && (t.matches("textarea, [contenteditable=''], [contenteditable='true']") || (t.matches("input") && !/^(hidden|checkbox|radio|button|submit|reset|file|color|range)$/i.test(t.type || "text"))) && t.id !== "website" && t;
  let typeActT = 0;
  const typeCloud = () => { // the small cloud with three dots
    if (flight || mood === "confused" || mood === "party" || !root.classList.contains("on")) return;
    if (say.classList.contains("show")) hush();
    if (!dots.classList.contains("show")) { place(dots); dots.classList.add("show"); }
  };
  const startTyping = (f) => {
    clearTimeout(typeActT);
    if (!ready) return;
    const fresh = !root.dataset.typing;
    root.dataset.typing = "1";
    if (f) lookAtField(f);
    if (fresh && here !== FIELD) soon(30);
    typeCloud();
    if (!calm.matches) $(".acto-glass", dots).parentNode.animate([{ scale: 1 }, { scale: 1.09 }, { scale: 1 }], { duration: 200, easing: "ease-out" }); // every key is felt
    typeActT = setTimeout(stopTyping, 1300);
  };
  const stopTyping = () => { clearTimeout(typeActT); delete root.dataset.typing; dots.classList.remove("show"); };
  function watchErrors() {
    document.querySelectorAll("#error, #r-err").forEach((e) => {
      if (e.dataset.acto) return; e.dataset.acto = "1";
      new MutationObserver(() => { // the form's own message is shown: he says it too
        if (e.hidden || !e.textContent.trim()) return;
        setTimeout(() => { // a box to fix has the cursor; otherwise the sending itself failed, so he offers to send again
          const form = e.closest("form"), sentBad = form && form.id === "reg-form" && !form.querySelector("[aria-invalid=true]"); // the registration form marks its bad boxes in red
          const field = sentBad ? null : inForm(document.activeElement);
          puzzled(e.textContent.trim(), field, !field && form ? () => form.requestSubmit() : null);
        }, 40);
      }).observe(e, { attributes: true, attributeFilter: ["hidden"], childList: true, subtree: true });
    });
  }
  function wireForms() {
    document.addEventListener("focusin", (e) => {
      const f = inForm(e.target), txt = isTextInput(e.target);
      if (!f && !txt) return;
      awake();
      if (f) { if (mood !== "confused") { hush(); if (flight) base = "watch"; else rest("watch"); } else base = "watch"; soon(260); }
      lookAtField(f || txt); if (txt) soon(180);
    });
    document.addEventListener("input", (e) => {
      const f = inForm(e.target), txt = isTextInput(e.target);
      if (!f && !txt) return;
      if (f && mood === "confused") { hush(); rest("watch"); }
      if (txt) { awake(); startTyping(txt); }
      else if (f) { lookAtField(f); awake(); }
    });
    document.addEventListener("focusout", (e) => {
      const f = inForm(e.target), txt = isTextInput(e.target);
      if (!f && !txt) return;
      stopTyping();
      if (f) base = "idle";
      if (f && f.type === "email" && f.value.trim() && !f.checkValidity() && f.offsetWidth) { setTimeout(() => puzzled("That email looks wrong. Try one like name@gmail.com", f), 40); return; } // after the next field has the focus
      setTimeout(() => { if (inForm(document.activeElement) || isTextInput(document.activeElement)) return; if (mood === "watch") paint("idle"); ahead(); soon(120); }, 60);
    });
    document.addEventListener("reset", (e) => { // both forms are emptied only after they were sent
      if (!e.target.matches || !e.target.matches(FORM)) return;
      stopTyping(); base = "idle"; const reg = e.target.id === "reg-form";
      setTimeout(() => celebrate(reg ? "You're registered. See you there!" : "Sent! Thank you."), reg ? 400 : 120);
    });
  }

  // ---------- on and off ----------
  function show(on) {
    store(KEY, on ? "" : "off");
    const t = $(".acto-toggle"); if (t) t.textContent = on ? "Hide Acto" : "Show Acto";
    backTab();
    if (on) return start();
    away();
  }
  // while he is hidden, he looks in from the left edge of the screen: one press brings him back
  let tab = null, from = null;
  function backTab() {
    const off = store(KEY) === "off";
    if (off && !tab) {
      tab = document.createElement("button"); tab.type = "button"; tab.className = "acto-back"; tab.title = "Show Acto"; tab.setAttribute("aria-label", "Show Acto, the council's owl");
      tab.innerHTML = SVG.replace('viewBox="0 0 120 132"', 'viewBox="10 -4 100 116"').replace(/ac-e([lr])/g, "ac-b$1"); // its own eye masks
      tab.onclick = (e) => { const r = tab.getBoundingClientRect(); from = [-W(), r.top - 20]; late = true; show(true); if (!e.detail) btn.focus({ preventScroll: true }); };
      document.body.append(tab); void tab.offsetWidth;
    }
    if (tab) { tab.classList.toggle("show", off); tab.tabIndex = off ? 0 : -1; }
  }
  function away() { // out of sight, with nothing left running
    G.forEach(clearTimeout); G.length = 0; clearTimeout(waitT); stopTyping(); hush();
    if (loop) { cancelAnimationFrame(loop); loop = 0; }
    ready = false; flight = ""; here = pending = null; base = "idle"; lastSpotKey = "";
    clearTimeout(moodT); clearTimeout(idleT); clearTimeout(idleT2); clearTimeout(settleT);
    paint("sleep"); root.classList.remove("on", "flying", "peek", "peek-r", "peek-l", "in-modal", "at-field", "over");
    root.style.removeProperty("--flap"); hop.style.transform = "";
  }
  function footerLink() {
    const f = $(".footer-bottom span:last-child"); if (!f || $(".acto-toggle")) return;
    const b = document.createElement("button"); b.type = "button"; b.className = "acto-toggle"; b.textContent = store(KEY) === "off" ? "Show Acto" : "Hide Acto";
    b.onclick = () => show(store(KEY) === "off"); f.append(" · ", b);
  }
  const popup = () => !!$(".pop") || html.classList.contains("pop-lock") || (typeof Popup !== "undefined" && !!Popup.due && Popup.due()); // an announcement is open or about to open
  const blocked = () => popup() || html.classList.contains("menu-open") || document.body.classList.contains("is-loading");
  const G = []; // the timers of his greeting
  let waitT = 0, late = false;
  function greet() {
    if (flight === "land") { pending = greet; return; }
    if (flight || mood === "confused" || base === "watch") return;
    const first = !told().includes("hello"), id = here && pageKey + ":" + here.id, fromPopup = late;
    late = false; feel("wave", first || fromPopup ? 2200 : 1300);
    if (!first && !fromPopup && (!here || told().includes(id))) return;
    const a = document.activeElement;
    if (a && a.matches("input,textarea,select")) return;
    tell("hello"); if (here) tell(id);
    const cur = stopDetails();
    lastSpotKey = (cur && cur.key) || `${pageKey}:top`;
    sound("chirp", false);
    speak("Hello! I'm Acto, the council's owl.");
  }
  function start() {
    clearTimeout(waitT);
    if (store(KEY) === "off" || ready || root.classList.contains("on")) return;
    if (blocked()) { if (popup()) late = true; waitT = setTimeout(start, 100); return; }
    let p = null, s = null;
    for (const q of PLACES) { const t = !q.modal && spotFor(q); if (t) { p = q; s = t; break; } }
    if (late && !calm.matches) { // announcement just finished closing: fly in fresh and greet now
      G.push(setTimeout(() => {
        if (store(KEY) === "off" || ready) return;
        if (blocked()) { start(); return; }
        rest("idle"); ahead(); ready = true; here = null;
        px = from ? from[0] : html.clientWidth + 16; py = from ? from[1] : navEnd() + vpHeight() * .16; vx = from ? 160 : -120; vy = 0; from = null; stamp();
        root.classList.remove("peek", "peek-r", "peek-l"); root.classList.add("on"); awake(); watchErrors();
        const hi = () => { if (!blocked()) G.push(setTimeout(greet, 100)); };
        pending = hi; settle(); if (!flight) { pending = null; hi(); }
      }, 80));
      return;
    }
    rest("sleep"); ahead(); // the first place: no flight
    mark(p, s || dockSpot()); jump();
    root.classList.add("on");
    G.push(setTimeout(() => { // he wakes up
      ready = true; rest("idle"); feel("wake", 800); awake(); watchErrors();
      G.push(setTimeout(greet, 820), setTimeout(settle, 1700), setTimeout(settle, 4200)); // the headings have finished appearing
    }, told().includes("hello") ? 500 : 1100));
  }

  function tuck() { // out of the way of the phone's menu and open keyboard
    const vv = window.visualViewport, a = document.activeElement;
    const typing = vv && vv.height < innerHeight - 150 && a && a.matches("input,textarea,select") && !flight && (!here || here.id === "ledge");
    root.classList.toggle("tucked", html.classList.contains("menu-open") || !!typing);
  }

  // ---------- everything else he notices ----------
  function wire() {
    let n = 0;
    btn.addEventListener("click", () => {
      awake(); if (flight) return;
      feel("laugh", 1100);
      sound("hoot", true);
      if (!say.classList.contains("show")) {
        const info = stopDetails();
        if (info && info.text) return speak(info.text, { label: info.noAct ? null : info.label, act: info.noAct ? null : info.act, off: true });
        if (lastSpoken) return speak(lastSpoken.text, { ...lastSpoken.o, off: true });
      }
      const list = tipsFor(pageKey), showAct = here && here.id !== "hero";
      speak(list[n++ % list.length], { off: true, label: showAct && here.label, act: showAct && here.act });
    });
    $(".acto-x", say).addEventListener("click", () => { hush(); btn.focus({ preventScroll: true }); });
    addEventListener("keydown", (e) => { awake(); if (e.key === "Escape") hush(); });
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", () => { hush(); soon(150); });
    addEventListener("pointerdown", awake, { passive: true });
    addEventListener("click", () => (window.requestIdleCallback || setTimeout)(() => unlockAudio()), { once: true }); // starting the sound takes a moment: never while a finger is scrolling
    let last = 0;
    addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      if (e.timeStamp - last > 400) { last = e.timeStamp; awake(); }
      if (ready && fine.matches && !inForm(document.activeElement)) look(e.clientX, e.clientY);
    }, { passive: true });
    let lastSocEl = null;
    const reactSocial = (soc) => {
      if (!soc || soc === lastSocEl) return;
      lastSocEl = soc;
      if (mood !== "party" && mood !== "confused") feel("excited", 1400);
      sound("chirp", false);
      const msg = soc.id === "share"
        ? "Share this link with friends — comes with a social preview card!"
        : socialMsg(soc.getAttribute("aria-label") || soc.textContent);
      speak(msg);
    };
    document.addEventListener("pointerover", (e) => {
      if (!ready || flight || !e.target || !e.target.closest) return;
      const soc = e.target.closest(".socials a, .social-list a, button#share");
      if (soc) {
        if (e.pointerType !== "touch") reactSocial(soc);
        return;
      }
      if (e.pointerType === "touch" || !e.target.closest(".btn-primary, .btn-hero, .btn-light, .nav-cta")) return;
      if (mood !== "party" && mood !== "confused") feel("excited", 1400);
    });
    document.addEventListener("pointerout", (e) => {
      if (lastSocEl && (!e.relatedTarget || !lastSocEl.contains(e.relatedTarget))) lastSocEl = null;
    });
    document.addEventListener("focusin", (e) => {
      if (!ready || flight || !e.target || !e.target.closest) return;
      reactSocial(e.target.closest(".socials a, .social-list a, button#share"));
    });
    document.addEventListener("focusout", (e) => {
      if (lastSocEl && (!e.relatedTarget || !lastSocEl.contains(e.relatedTarget))) lastSocEl = null;
    });
    document.addEventListener("click", () => { soon(350); setTimeout(watchErrors, 400); });
    document.addEventListener("popup:open", () => { if (store(KEY) === "off") return; away(); late = true; start(); }); // he waits until it is closed
    if (window.ResizeObserver) new ResizeObserver(() => soon(250)).observe(document.body);
    let cls = html.className;
    new MutationObserver(() => { if (cls === html.className) return; cls = html.className; tuck(); soon(120); }).observe(html, { attributes: true, attributeFilter: ["class"] });
    new MutationObserver(() => soon(80)).observe(document.body, { attributes: true, attributeFilter: ["style"] });
    if (window.visualViewport) visualViewport.addEventListener("resize", () => { tuck(); if (isTextInput(document.activeElement)) soon(120); });
    document.addEventListener("scroll", (e) => { // a form that scrolls inside its own window
      if (here !== FIELD || !FIELD.modal || e.target === document || !e.target.contains || !e.target.contains(FIELD.f)) return;
      if (flight) return; const s = fieldSpot(); if (!s) { soon(60); return; }
      aim.x = s.x; aim.y = s.y; px = Math.round(s.x); py = Math.round(s.y); stamp();
    }, { passive: true, capture: true });
    wireForms();
  }

  // other scripts can ask him to say something that went wrong (the event page does, when registration closes mid-form)
  window.CECActo = { say: (text) => { if (ready && root.classList.contains("on") && text) puzzled(String(text), null); } };

  const css = document.createElement("link");
  css.rel = "stylesheet"; css.href = me.src.replace("/js/mascot.js", "/css/mascot.css");
  css.onload = () => { document.body.append(root); wire(); footerLink(); backTab(); start(); };
  const begin = () => document.head.append(css);
  if (document.readyState === "complete") begin(); else addEventListener("load", begin);
})();
