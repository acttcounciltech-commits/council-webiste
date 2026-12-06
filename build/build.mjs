/* Server-side rendering for the council website. Vercel runs this on every deploy (see vercel.json):

     node build/build.mjs            writes the finished site to _site/

   The pages on the site draw themselves in the visitor's browser. This script runs the very same page code here,
   with the newest content from Supabase, and saves what it draws into the HTML. So Google, WhatsApp and readers
   without JavaScript get whole pages, and everyone else sees the content sooner. In the browser the same code then
   runs again and takes over.

   Every event and every story gets a page of its own, and sitemap.xml is written from the live content.
   If Supabase cannot be reached, or one page fails, the plain file is published instead: nothing breaks.
   It needs no packages and no secrets (only the public key that is already in assets/js/config.js). */
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url))), OUT = join(ROOT, "_site"), SITE = "https://cecacttcouncil.vercel.app";
const read = (p) => readFileSync(join(ROOT, p), "utf8").replace(/\r\n/g, "\n");
const write = (p, s) => { mkdirSync(dirname(join(OUT, p)), { recursive: true }); writeFileSync(join(OUT, p), s); };
const hash = (s) => createHash("sha256").update(s).digest("hex").slice(0, 10);
process.env.TZ = "Asia/Kolkata"; // dates on the pages are the college's dates

// ---------- the files themselves ----------
const SKIP = new Set(["_site", "build", "supabase", "docs", "tools", "node_modules", "README.md", "vercel.json",
  "feedback.html", "guide.html", "leaders.html"]); // the last three moved: vercel.json redirects them
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(ROOT)) if (!SKIP.has(f) && !f.startsWith(".") && !f.endsWith(".log")) cpSync(join(ROOT, f), join(OUT, f), { recursive: true });

// ---------- the newest content ----------
async function liveContent() {
  const box = { window: {} };
  vm.runInNewContext(read("assets/js/config.js"), box);
  const c = box.window.CEC_BACKEND;
  if (!c) return null;
  const r = await fetch(c.url.replace(/\/+$/, "") + "/rest/v1/rpc/get_site_bundle", {
    method: "POST", headers: { apikey: c.anonKey, "Content-Type": "application/json" }, body: "{}", signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error("Supabase answered " + r.status);
  const d = await r.json();
  if (!d || !d.site || !Array.isArray(d.events)) throw new Error("the answer had no content");
  return d;
}
let live = null;
try { live = await liveContent(); } catch (e) { console.warn("! No live content (" + e.message + "): the pages are published without it."); }

// ---------- a very small stand-in for the browser ----------
// It only remembers what the page code writes into elements that have an id, and into <head>. Everything else does nothing.
const VOID = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/;
function findById(html, id) { // the inside of <x id="…"> … </x>: [from, to] or null
  const m = new RegExp(`<([a-zA-Z][\\w-]*)(?=[^>]*\\sid="${id.replace(/[^\w-]/g, "")}")[^>]*>`).exec(html);
  if (!m || VOID.test(m[1])) return null;
  const tag = m[1].toLowerCase(), re = new RegExp(`<(/?)${tag}(?=[\\s>/])[^>]*>`, "gi");
  re.lastIndex = m.index + m[0].length;
  for (let depth = 1, t; (t = re.exec(html));) if (!(depth += t[1] ? -1 : 1)) return [m.index + m[0].length, t.index];
  return null;
}
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const attr = (s) => esc(s).replace(/"/g, "&quot;");
const dummy = () => { // takes any use at all
  const p = new Proxy(function () {}, {
    get: (t, k) => k === "contains" || k === "matches" ? () => false : k === Symbol.toPrimitive ? () => "" : k === Symbol.iterator ? function* () {} : k === "length" ? 0 : k === "then" ? undefined
      : k === "textContent" || k === "innerHTML" || k === "value" || k === "className" ? "" : k === "nodeType" ? 1 : /^(firstChild|firstElementChild|lastChild|nextSibling|nextElementSibling|previousElementSibling|parentNode|parentElement)$/.test(String(k)) ? null : p,
    set: () => true, apply: () => p, construct: () => p, has: () => true });
  return p;
};

function render(file, search = "") {
  let html = read(file), open = true;
  const none = dummy();
  const listeners = {}, els = new Map();
  const el = (id) => {
    if (els.has(id)) return els.get(id);
    const set = (v) => { const r = open && findById(html, id); if (r) html = html.slice(0, r[0]) + v + html.slice(r[1]); };
    const get = () => { const r = findById(html, id); return r ? html.slice(...r) : ""; };
    const cls = (v) => { // the class of an element in the page
      html = html.replace(new RegExp(`<[^>]*\\sid="${id}"[^>]*>`), (m) => m.replace(/ class="[^"]*"/, "").slice(0, -1) + ` class="${attr(v)}">`);
    };
    const own = { id, dataset: {}, style: none, classList: none, hidden: false };
    const e = new Proxy(own, {
      get: (t, k) => k === "innerHTML" ? get() : k === "textContent" ? get().replace(/<[^>]+>/g, "") : k === "querySelectorAll" ? () => []
        : k === "remove" ? () => { const m = new RegExp(`<([a-zA-Z][\\w-]*)(?=[^>]*\\sid="${id}")[^>]*>`).exec(html), r = m && findById(html, id); if (r) html = html.slice(0, m.index) + html.slice(html.indexOf(">", r[1]) + 1); }
        : k in t ? t[k] : none[k],
      set: (t, k, v) => { if (k === "innerHTML") set(String(v)); else if (k === "textContent") set(esc(v)); else if (k === "className") cls(String(v)); else t[k] = v; return true; } });
    els.set(id, e);
    return e;
  };
  // <head>: meta, canonical and JSON-LD
  const head = { tags: new Map() };
  const headTag = (key, replaceRe, markup) => {
    const h = html.indexOf("</head>");
    let top = html.slice(0, h); const tail = html.slice(h);
    const m = replaceRe.exec(top);
    html = m ? top.slice(0, m.index) + markup + top.slice(m.index + m[0].length) + tail : top + "  " + markup + "\n" + tail;
  };
  const metaRe = (a, k) => new RegExp(`<meta[^>]*\\b${a}="${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>`);
  const headEl = (tag) => {
    const a = {}, o = {
      setAttribute(k, v) { a[k] = v; flush(); }, getAttribute: (k) => a[k],
      set id(v) { a.id = v; }, get id() { return a.id; }, set type(v) { a.type = v; }, set rel(v) { a.rel = v; }, set href(v) { a.href = v; flush(); },
      set textContent(v) { a.text = v; flush(); }, get textContent() { return a.text || ""; } };
    const flush = () => {
      if (tag === "meta" && a.content) { const k = a.name ? "name" : "property"; headTag(a[k], metaRe(k, a[k]), `<meta ${k}="${attr(a[k])}" content="${attr(a.content)}">`); }
      if (tag === "link" && a.rel === "canonical" && a.href) headTag("canonical", /<link[^>]*rel="canonical"[^>]*>/, `<link rel="canonical" href="${attr(a.href)}">`);
      if (tag === "script" && /ld\+json/.test(a.type || "") && a.text) headTag(a.id, new RegExp(`<script[^>]*id="${a.id}"[^>]*>[\\s\\S]*?</script>`), `<script type="application/ld+json" id="${a.id}">${a.text.replace(/</g, "\\u003c")}</script>`);
    };
    return new Proxy(o, { get: (t, k) => k in t ? t[k] : none[k], set: (t, k, v) => { if (k in t) t[k] = v; return true; } });
  };
  const document = new Proxy({
    get title() { return /<title>(.*?)<\/title>/s.exec(html)?.[1] || ""; },
    set title(v) { html = html.replace(/<title>.*?<\/title>/s, () => `<title>${esc(v)}</title>`); },
    getElementById: (id) => { if (id === "ld-page" || id === "ld-site") return head.tags.get(id) || null; return new RegExp(`\\sid="${id}"`).test(html) ? el(id) : null; },
    querySelector: (s) => {
      const byId = /^#([\w-]+)$/.exec(s); if (byId) return document.getElementById(byId[1]);
      const meta = /^meta\[(name|property)="([^"]+)"\]$/.exec(s);
      if (meta) { const t = metaRe(meta[1], meta[2]).exec(html)?.[0]; return t ? { getAttribute: (k) => new RegExp(`\\b${k}="([^"]*)"`).exec(t)?.[1]?.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&") } : null; }
      if (/noindex/.test(s)) return null;
      if (s === ".hero-title") return { set textContent(v) { html = html.replace(/(<h1[^>]*class="[^"]*hero-title[^"]*"[^>]*>)[\s\S]*?(<\/h1>)/, (m, a, b) => a + esc(v) + b); } };
      return none;
    },
    querySelectorAll: () => [], createElement: (t) => (/^(meta|link|script)$/.test(t) ? headEl(t) : none),
    head: { querySelector: (s) => { const m = /^meta\[(name|property)="([^"]+)"\]$/.exec(s); if (!m) return null; const e = headEl("meta"); e.setAttribute(m[1], m[2]); return e; },
      appendChild: (e) => { if (e && e.id) head.tags.set(e.id, e); return e; } },
    addEventListener: (n, f) => (listeners[n] ||= []).push(f), dispatchEvent: () => true, readyState: "loading", referrer: "", cookie: "", hidden: false,
  }, { get: (t, k) => k in t ? t[k] : none, set: (t, k, v) => { if (k === "title") t.title = v; return true; } });

  const store = { getItem: () => null, setItem() {}, removeItem() {} };
  const path = "/" + (file === "index.html" ? "" : file.replace(/\.html$/, ""));
  const win = {
    document, localStorage: store, sessionStorage: store, console: { log() {}, warn() {}, error() {}, info() {} },
    location: { pathname: path, search, hash: "", href: SITE + path + search, origin: SITE, hostname: "cecacttcouncil.vercel.app", protocol: "https:", host: "cecacttcouncil.vercel.app", reload() {}, replace() {} },
    history: none, navigator: { userAgent: "build", maxTouchPoints: 0, onLine: true }, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }),
    addEventListener: (n, f) => (listeners[n] ||= []).push(f), removeEventListener() {}, dispatchEvent: () => true,
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {}, requestIdleCallback: () => 0,
    IntersectionObserver: dummy(), ResizeObserver: dummy(), MutationObserver: dummy(), Image: dummy(), CustomEvent: class {}, Event: class {}, HTMLElement: class {}, HTMLScriptElement: class {},
    fetch: () => new Promise(() => {}), performance: { now: () => 0, getEntriesByType: () => [] }, getComputedStyle: () => none,
    innerWidth: 1280, innerHeight: 800, scrollX: 0, scrollY: 0, scrollTo() {}, devicePixelRatio: 1, CSS: { escape: (s) => s, supports: () => false }, alert() {},
    URL, URLSearchParams, TextEncoder, TextDecoder, AbortController, queueMicrotask, structuredClone, Intl,
  };
  win.window = win.self = win.globalThis = win;
  const ctx = vm.createContext(win);
  const run = (code, name) => vm.runInContext(code, ctx, { filename: name, timeout: 8000 });
  run(read("assets/js/config.js"), "config.js");
  run(read("assets/js/data.js"), "data.js");
  win.__live = JSON.stringify(live);
  run("Object.assign(SEED, JSON.parse(__live));", "live");
  for (const f of ["theme.js", "palette.js", "store.js", "layout.js", "share.js"]) run(read("assets/js/" + f), f);
  // the page's own code: the inline scripts of <body>
  const body = html.slice(html.indexOf("<body"));
  for (const m of body.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*(?:ld\+json|"module"))[^>]*>([\s\S]*?)<\/script>/g)) run(m[1], file);
  for (const f of listeners.DOMContentLoaded || []) { try { f({}); } catch (e) { if (process.env.DEBUG) console.log(file, e.stack.slice(0, 300)); /* the nav, footer and schema come first; the rest is decoration */ } }
  open = false;
  // the page's own address is now in the HTML, so the small script that works it out in the browser is not needed
  if (search) html = html.replace(/\s*<script>\(function \(\) \{ var s = new URLSearchParams\(location\.search\)[^\n]*?<\/script>/, "");
  // the page header as the browser completes it: photo, side panel and the tab bar under it
  const hm = /<section class="page-header[^>]*>|<header class="page-header[^>]*>|<div class="page-header[^>]*>/.exec(html);
  if (hm) {
    const parts = win.UI.headerParts(file), tag = /^<(\w+)/.exec(hm[0])[1];
    const inside = (from, t) => { const re = new RegExp(`<(/?)${t}(?=[\s>])[^>]*>`, "g"); re.lastIndex = from; for (let d = 1, x; (x = re.exec(html));) if (!(d += x[1] ? -1 : 1)) return [x.index, re.lastIndex]; };
    const end = inside(hm.index + hm[0].length, tag), box = /<div class="container[^>]*>/.exec(html.slice(hm.index, end[0]));
    if (box) {
      const b0 = hm.index + box.index, b1 = b0 + box[0].length, be = inside(b1, "div");
      html = html.slice(0, hm.index) + (parts.photo ? hm[0].replace("page-header", "page-header has-photo") + parts.photo : hm[0]) + html.slice(hm.index + hm[0].length, b0)
        + (parts.side ? box[0].replace('class="container', 'class="container has-panel') + `<div class="ph-text">${html.slice(b1, be[0])}</div><div class="ph-side">${parts.side}</div>` : html.slice(b0, be[0]))
        + html.slice(be[0], end[1]) + parts.subnav + html.slice(end[1]);
    }
  }
  // the header photo starts loading with the page instead of after the scripts
  // (a photo uploaded in Admin comes from Supabase storage, a full https address with one size)
  const hsrc = win.UI.headerPhoto(file) || "", hp = /^assets\/img\/photos\/([\w-]+)\.jpe?g$/i.exec(hsrc)?.[1];
  if (hp && win.UI.photoWidth(hp)) html = html.replace("</head>", `  <link rel="preload" as="image" fetchpriority="high" imagesrcset="assets/img/photos/${hp}-640.webp 640w, assets/img/photos/${hp}.webp ${win.UI.photoWidth(hp)}w" imagesizes="100vw">\n</head>`);
  else if (/^https:\/\//.test(hsrc)) html = html.replace("</head>", `  <link rel="preload" as="image" fetchpriority="high" href="${hsrc.replace(/"/g, "&quot;")}">\n</head>`);
  // without JavaScript nothing may stay hidden waiting for an animation, and Home's loading screen must not cover the page
  html = html.replace("</head>", `  <noscript><style>.reveal, .img-reveal > img, .img-reveal > span { opacity: 1 !important; transform: none !important; } .loader { display: none !important; } body.is-loading { overflow: auto !important; }</style></noscript>
</head>`);
  if (/undefined<\/|\[object Object\]/.test(html.replace(/<script[\s\S]*?<\/script>/g, ""))) throw new Error("drew 'undefined'");
  return html;
}

// ---------- the pages ----------
let baked = 0;
const PAGES = ["index", "about", "office-bearers", "faculty", "events", "calendar", "gallery", "notices", "blog", "opportunities", "community", "help", "join"];
// Visitors get the newest content in one file, so a first visit need not draw old content and reload. Admin keeps the original.
let swap = (h) => h;
if (live) {
  const js = read("assets/js/data.js") + "\n/* the content as it was when this copy was published */\nObject.assign(window.SEED, " + JSON.stringify(live).replace(/</g, "\\u003c").replace(/\u2028|\u2029/g, " ") + ");\n";
  write("assets/js/data-live.js", js);
  swap = (h) => h.replace(/assets\/js\/data\.js\?v=[\w-]+/, "assets/js/data-live.js?v=" + hash(js));
}
const bake = (file, search, to) => {
  let html;
  try { html = live ? render(file, search) : read(file); if (live) baked++; } catch (e) { console.warn(`! ${to}: ${e.message} (published without its content)`); html = read(file); }
  write(to, swap(html));
};
for (const p of PAGES) bake(p + ".html", "", p + ".html");
write("404.html", swap(read("404.html")));
// Events and stories: /event?slug=x and /post?slug=x are sent to these files by the rewrites in vercel.json
for (const [page, list] of [["event", live?.events], ["post", live?.posts]]) {
  rmSync(join(OUT, page + ".html"), { force: true });
  write(`pages/${page}.html`, swap(read(page + ".html")));
  for (const x of list || []) if (/^[a-z0-9-]+$/.test(x.slug || "")) bake(page + ".html", "?slug=" + x.slug, `pages/${page}/${x.slug}.html`);
}

// ---------- the sitemap ----------
if (live) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  const day = (d) => (/^\d{4}-\d\d-\d\d$/.test(d || "") && d <= today ? `<lastmod>${d}</lastmod>` : ""); // never a date in the future
  const url = (loc, mod = "") => `  <url><loc>${SITE}${loc}</loc>${mod}</url>\n`;
  let s = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
  const newest = (list) => list.map((x) => x.date || "").filter((d) => d <= today).sort().pop() || "";
  const changed = { blog: newest(live.posts || []), notices: newest(live.notices || []) };
  for (const p of PAGES) s += url(p === "index" ? "/" : "/" + p, day(changed[p]));
  for (const e of live.events) s += url("/event?slug=" + encodeURIComponent(e.slug), day(e.end || e.start));
  for (const p of live.posts) s += url("/post?slug=" + encodeURIComponent(p.slug), day(p.date));
  write("sitemap.xml", s + "</urlset>\n");

  // ---------- llms.txt: a plain summary of the site for AI tools (https://llmstxt.org) ----------
  const one = (t) => String(t || "").replace(/\s+/g, " ").trim();
  const metaOf = (p) => { const m = /<meta name="description" content="([^"]*)"/.exec(read(p + ".html")); return m ? m[1].replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"') : ""; };
  const titleOf = (p) => { const m = /<title>(.*?)<\/title>/s.exec(read(p + ".html")); return one(m ? m[1].split(" · ")[0].replace(/&amp;/g, "&") : p); };
  const dmy = (d) => (/^\d{4}-\d\d-\d\d$/.test(d || "") ? new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "");
  const site = live.site || {};
  const evs = [...(live.events || [])].filter((e) => /^[a-z0-9-]+$/.test(e.slug || "")).sort((a, b) => (b.start || "").localeCompare(a.start || ""));
  const posts = [...(live.posts || [])].filter((p) => /^[a-z0-9-]+$/.test(p.slug || "")).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  let t = `# CEC ACTT Council\n\n> ${one(site.tagline || "The student council of Chaitanya Engineering College, Kommadi, Visakhapatnam.")}\n\n`;
  t += `CEC ACTT Council is the student council of ${one(site.institute || "Chaitanya Engineering College")}, Kommadi, Visakhapatnam, Andhra Pradesh, India. `
    + `It runs campus events, workshops, hackathons, sports and cultural programmes, posts official notices, shares opportunities such as internships and scholarships, and publishes student stories. `
    + `All council events are free for students. College website: ${site.collegeUrl || "https://cec.ac.in/"}\n\n`;
  t += `## Main pages\n\n` + PAGES.map((p) => `- [${p === "index" ? "Home" : titleOf(p)}](${SITE}${p === "index" ? "/" : "/" + p}): ${one(metaOf(p))}`).join("\n") + "\n\n";
  t += `## Events\n\n` + evs.map((e) => `- [${one(e.title)}](${SITE}/event?slug=${e.slug}): ${[dmy(e.start) + (e.end && e.end !== e.start ? " to " + dmy(e.end) : ""), one(e.venue)].filter(Boolean).join(", ")}. ${one(e.summary)}`).join("\n") + "\n\n";
  t += `## Blog\n\n` + posts.map((p) => `- [${one(p.title)}](${SITE}/post?slug=${p.slug}): ${[dmy(p.date), one(p.excerpt)].filter(Boolean).join(". ")}`).join("\n") + "\n\n";
  t += `## Optional\n\n- [Sitemap](${SITE}/sitemap.xml): every public page\n`;
  write("llms.txt", t);
}
// ---------- fingerprints ----------
// Every style and script a page asks for as "file?v=..." gets a fingerprint of the file itself, so a changed file
// always gets a new address. Browsers can then keep these files for a year (see vercel.json) and never use an old one.
const prints = new Map();
const print = (f) => { if (!prints.has(f)) { const p = join(OUT, f); prints.set(f, existsSync(p) ? hash(readFileSync(p)) : null); } return prints.get(f); };
const stampAll = (dir) => {
  for (const d of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, d.name);
    if (d.isDirectory()) stampAll(p);
    else if (d.name.endsWith(".html")) {
      const h = readFileSync(p, "utf8"), n = h.replace(/(assets\/(?:css|js)\/[\w./-]+?\.(?:css|js))\?v=[\w-]+/g, (m, f) => { const v = print(f); return v ? `${f}?v=${v}` : m; });
      if (n !== h) writeFileSync(p, n);
    }
  }
};
stampAll(OUT);

// ---------- only our own scripts may run ----------
// Each page gets a Content-Security-Policy <meta> listing the fingerprint (sha256) of every script written inside it.
// The browser then runs those scripts and the files from this site, and refuses any other script, so text that slips
// into a page (an injection) cannot run. It works together with the wider policy in vercel.json: a browser obeys both.
// Run this last: any change to a page after it would change the fingerprints.
const JS_TYPE = /^(?:|text\/javascript|application\/javascript|module)$/i;
// layout.js adds a small inline script of prefetch rules on every page (type="speculationrules"); it needs a fingerprint too
const rulesText = (/const PREFETCH_RULES = '([^']+)';/.exec(readFileSync(join(ROOT, "assets/js/layout.js"), "utf8")) || [])[1];
if (!rulesText) throw new Error("PREFETCH_RULES not found in layout.js");
const RULES_SUM = `'sha256-${createHash("sha256").update(rulesText, "utf8").digest("base64")}'`;
const guardAll = (dir) => {
  for (const d of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, d.name);
    if (d.isDirectory()) { guardAll(p); continue; }
    if (!d.name.endsWith(".html")) continue;
    const h = readFileSync(p, "utf8");
    if (h.includes('http-equiv="Content-Security-Policy"')) throw new Error(`${p} already has a policy`);
    const sums = new Set();
    for (const m of h.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      const attrs = m[1], type = (/\btype\s*=\s*["']?([^"'\s>]*)/i.exec(attrs) || [, ""])[1];
      if (/\bsrc\s*=/i.test(attrs) || !JS_TYPE.test(type)) continue; // files from this site, and data such as ld+json
      // browsers read CR LF as LF before they take the fingerprint
      sums.add(`'sha256-${createHash("sha256").update(m[2].replace(/\r\n?/g, "\n"), "utf8").digest("base64")}'`);
    }
    const meta = `<meta http-equiv="Content-Security-Policy" content="script-src ${["'self'", RULES_SUM, ...sums].join(" ")}">`;
    const at = /<meta charset[^>]*>/i.exec(h) || /<head[^>]*>/i.exec(h);
    if (!at) continue;
    const i = at.index + at[0].length;
    writeFileSync(p, h.slice(0, i) + "\n  " + meta + h.slice(i));
  }
};
guardAll(OUT);

console.log(`Built _site: ${baked} pages with their content${live ? ", content version " + live._version : ""}.`);
if (!existsSync(join(OUT, "index.html"))) process.exit(1);
