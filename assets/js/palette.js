/* Site colours (Admin > Colours).
   A palette is six colours for light and six for dark: background, surface, text, muted, primary, secondary.
   Everything else on the site (shadows, lines, hover shades, footer, charts, hero drawings, ID cards) is worked
   out from those here and laid over the variables in styles.css. The default palette changes nothing at all.
   Loaded in <head> after store.js, so the right colours are there before the page paints.
   Saved inside the site settings: site.palette (id of the one in use) and site.palettes (the council's own). */
window.Palette = (function () {
  const KEYS = ["bg", "surface", "text", "muted", "primary", "secondary"];
  const P = (id, name, l, d) => ({ id, name, light: Object.fromEntries(KEYS.map((k, i) => [k, l[i]])), dark: Object.fromEntries(KEYS.map((k, i) => [k, d[i]])) });
  const PRESETS = [
    P("default", "Campus orange", ["#d8cebd", "#f3eee5", "#16120e", "#5a5247", "#c94d09", "#8a3a19"], ["#000000", "#0b0b0b", "#ededed", "#8a847c", "#f97316", "#ec8f62"]),
    P("terracotta-sage", "Terracotta and sage", ["#e6e2d6", "#f7f4ec", "#2b2a26", "#66635b", "#c0552d", "#5e7a63"], ["#1c1e1b", "#262a25", "#edeae2", "#a3a89c", "#e07a4f", "#8fae93"]),
    P("charcoal-sand-blue", "Charcoal, sand and electric blue", ["#dccdb2", "#f6efe2", "#22262b", "#50565d", "#1f4fff", "#3d434a"], ["#171a1e", "#212428", "#efe6d6", "#a39c8f", "#3563ff", "#d3c4a5"]),
    P("sea-coral", "Vizag sea and coral", ["#d7e0df", "#f1f5f3", "#12262b", "#4b5f64", "#0f6c7a", "#b8482f"], ["#0c1a1e", "#14262b", "#e6efee", "#93a7aa", "#3fb3c2", "#f08d73"]),
    P("maroon-gold", "Maroon and gold", ["#e6dcc8", "#f8f3e8", "#2a1416", "#655250", "#8c1d2f", "#7d5a12"], ["#1a0f10", "#271819", "#f2e7d6", "#b3a094", "#e0637a", "#d9b25a"]),
    P("forest-marigold", "Forest and marigold", ["#dde2d3", "#f5f6ee", "#17241b", "#52604f", "#1f6b43", "#a65a00"], ["#101812", "#1a251d", "#e9efe4", "#9bab9c", "#57b982", "#f0a940"])
  ];
  const DEFAULT = PRESETS[0];
  // The punch colour: one loud colour for small things that should catch the eye (Registration open, Pinned and New tags,
  // the announcements count, "see more" links, the current tab, the keyboard focus ring). About 10% of the page at most.
  // Saved as site.punch: a colour, "" for none, or not set for the default.
  const PUNCHES = [{ id: "blue", name: "Electric blue", hex: "#1d4ed8" }, { id: "pink", name: "Hot pink", hex: "#db2777" }, { id: "lime", name: "Lime", hex: "#a3e635" }, { id: "off", name: "None", hex: "" }];
  const DEFAULT_PUNCH = PUNCHES[0].hex;

  // ---------- colour maths ----------
  const isHex = (v) => /^#[0-9a-f]{6}$/i.test(String(v || ""));
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const hex = (c) => "#" + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
  // Shades are worked out in OKLCH (lightness, colourfulness, hue as the eye sees them), so a lighter or darker step of any
  // colour looks like the same colour, and mixes never go muddy.
  const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)), gam = (v) => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
  function lab(h) {
    const [r, g, b] = rgb(h).map(lin), l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  }
  function fromLab([L, A, B]) { // may be outside 0..255: see fromLch
    const l = Math.pow(L + 0.3963377774 * A + 0.2158037573 * B, 3), m = Math.pow(L - 0.1055613458 * A - 0.0638541728 * B, 3), s = Math.pow(L - 0.0894841775 * A - 1.291485548 * B, 3);
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map(gam);
  }
  const mix = (a, b, k) => { const x = lab(a), y = lab(b); return hex(fromLab(x.map((v, i) => v + (y[i] - v) * k))); };
  const lch = (h) => { const [L, A, B] = lab(h); return [L, Math.hypot(A, B), Math.atan2(B, A)]; };
  function fromLch(L, C, H) { // too colourful for a screen at this lightness: less colour, same hue
    L = Math.max(0, Math.min(1, L));
    for (let c = Math.max(0, C); ; c -= 0.004) { const x = fromLab([L, Math.max(0, c) * Math.cos(H), Math.max(0, c) * Math.sin(H)]); if (c <= 0 || x.every((v) => v > -1 && v < 256)) return hex(x); }
  }
  const lum = (h) => { const c = rgb(h).map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  // nudge a colour until it can be read on every given background (4.5 to 1), keeping its hue
  function readable(c, backs, min = 4.6) {
    const [l0, ch, hue] = lch(c), dir = lum(backs[0]) > 0.3 ? -1 : 1;
    let out = c;
    for (let l = l0, i = 0; i < 60 && backs.some((b) => contrast(out, b) < min); i++) { l += dir * 0.015; if (l < 0.02 || l > 0.98) break; out = fromLch(l, ch, hue); }
    return out;
  }
  // black-ish or white-ish text for a coloured button, whichever reads better
  const onColour = (c, ink) => (contrast("#ffffff", c) >= Math.min(4, contrast(ink, c)) ? "#ffffff" : ink);

  // ---------- the colours written into styles.css as --k-<hex>, by what they are ----------
  const K = {
    accent: "b4532a ec8f62 5c210c 8c3a1a 3a1407 2a0e05 280e05 461909 f97316 fdba74 fb923c ea580c f0b59a e8946e ea6a12 c94d09 e07a45 8a3a19".split(" "),
    onaccent: ["1a0d03"],
    ink: "1f1b16 1a1713 b5ac9f 2c2721 3d362e 5e554a 140a05 180a04 0e0c0a 0c0a08 14100c 0c0702 140a00 140e08 0e0a06 0c0804 100c08 15120f 0a0806 1c1814".split(" "),
    dark: "000000 1f1f1f 1a1a1a 070707 1c1c1c 050505 121212 161616 0e0e0e 0a0a0a 0d0d0d 0b0b0b".split(" "),
    pale: ["efe9de"],
    paper: "f7f4ee f4efe6 f9f5ee fdfbf7 d8cebd f3eee5 efe9df fbf8f3".split(" ")
  };
  const ACCENT = new Set(K.accent.map((x) => "#" + x)), BACKS = new Set(["f7f4ee", "d8cebd", "efe9df"]);

  // a built-in orange or brown, moved to the palette's primary colour
  function accentShade(h, primary) {
    const [pl, pc, ph] = lch(primary), [l, c] = lch("#" + h), base = ["b4532a", "8a3a19"].includes(h) ? 0.55 : 0.705;
    if (["f97316", "b4532a", "c94d09", "e07a45"].includes(h)) return primary;
    if (l < 0.42) return fromLch(l, Math.min(pc, c) * 0.9, ph);
    if (l > 0.77) return fromLch(Math.max(l, Math.min(0.93, pl + 0.1)), Math.min(pc, c), ph);
    return fromLch(pl + (l - base), pc, ph);
  }
  function inkShade(h, text) { const [, tc, th] = lch(text), [l] = lch("#" + h); return fromLch(Math.max(l, 0.12), Math.min(tc, 0.03), th); }
  function darkShade(h, d) { const v = rgb("#" + h)[0]; return v <= 11 ? mix(d.bg, d.surface, v / 11) : mix(d.surface, d.text, (v - 11) / 255); }

  // ---------- every variable for one mode ----------
  function derive(pal, mode) {
    const c = pal[mode], L = pal.light, D = pal.dark, dark = mode === "dark";
    const cardText = readable(c.primary, [c.bg, c.surface]), second = readable(c.secondary, [c.bg, c.surface]);
    const raised = dark ? mix(c.surface, c.text, 0.06) : mix(mix(c.bg, c.surface, 0.45), c.secondary, 0.07);
    const band = mix(mix(c.bg, c.surface, dark ? 0.3 : 0.4), c.secondary, dark ? 0.03 : 0.08);
    const deep = dark ? mix(c.bg, c.surface, 0.5) : inkShade("1a1713", L.text), t = rgb(c.text).join(", "), p = rgb(c.primary).join(", "), s = rgb(c.secondary).join(", ");
    const on = onColour(c.primary, dark ? c.bg : c.text), hover = dark ? mix(c.primary, "#ffffff", 0.16) : mix(c.primary, "#000000", 0.16);
    const v = {
      "--bg": c.bg, "--card": c.surface, "--raised": raised, "--obj": c.surface, "--beige": band, "--beige-line": `rgba(${s}, .2)`,
      "--line": `rgba(${t}, ${dark ? 0.1 : 0.14})`, "--line-strong": `rgba(${t}, ${dark ? 0.18 : 0.24})`,
      "--text": c.text, "--text-2": mix(c.text, c.muted, dark ? 0.55 : 0.4), "--muted": c.muted,
      "--deep": deep, "--deep-2": dark ? mix(c.surface, c.text, 0.04) : inkShade("2c2721", L.text), "--on-deep": D.text, "--on-deep-2": mix(D.text, deep, 0.28),
      "--accent": c.primary, "--accent-hover": hover, "--accent-ink": cardText, "--accent-soft": `rgba(${p}, ${dark ? 0.18 : 0.16})`, "--on-accent": on,
      "--cta": c.primary, "--cta-hover": hover, "--cta-ink": on, "--dot": c.primary, "--dot-field": `rgba(${s}, .36)`, "--splash": `rgba(${s}, .13)`,
      "--second": c.secondary, "--second-ink": second, "--second-soft": `rgba(${s}, .16)`
    };
    K.accent.forEach((h) => (v[`--k-${h}`] = rgb(accentShade(h, c.primary)).join(", ")));
    K.onaccent.forEach((h) => (v[`--k-${h}`] = rgb(dark ? on : c.text).join(", ")));
    // the water that rises on a hovered card: the primary colour, softened until dark text can be read on it
    let water = c.primary;
    if (!dark) for (let i = 0; i < 40 && Math.min(contrast(c.text, water), contrast(c.muted, water) * 1.6) < 5.6; i++) water = mix(water, c.surface, 0.06);
    const back = dark ? mix(c.primary, "#ffffff", 0.3) : mix(water, c.surface, 0.45), mid = mix(water, back, 0.4);
    v["--water-front"] = water; v["--water-back"] = back;
    K.ink.forEach((h) => (v[`--k-${h}`] = rgb(inkShade(h, L.text)).join(", ")));
    K.dark.forEach((h) => (v[`--k-${h}`] = rgb(darkShade(h, D)).join(", ")));
    K.pale.forEach((h) => (v[`--k-${h}`] = rgb(D.text).join(", ")));
    K.paper.forEach((h) => (v[`--k-${h}`] = rgb(BACKS.has(h) ? L.bg : L.surface).join(", ")));
    // the little waves that rise on a hovered card are pictures, so their colours are swapped inside the picture
    ["--wave-1", "--wave-2", "--wave-3"].forEach((n) => {
      const src = WAVES[n]; if (!src) return;
      v[n] = src.replace(/%23([0-9a-f]{6})/gi, (m, h) => { const w = { f97316: water, fb923c: mid, fdba74: back }[h.toLowerCase()]; return w ? "%23" + w.slice(1) : m; });
    });
    return v;
  }

  // fill, text on the fill, and punch-coloured text that can be read on the page, for each theme
  function punchVars(hex, pal) {
    const L = pal.light, D = pal.dark, [l, c, h] = lch(hex);
    const darkFill = l < 0.62 ? fromLch(0.62, c, h) : hex;
    return {
      light: { "--punch": hex, "--on-punch": onColour(hex, L.text), "--punch-ink": readable(hex, [L.bg, L.surface]) },
      dark: { "--punch": darkFill, "--on-punch": onColour(darkFill, D.bg), "--punch-ink": readable(darkFill, [D.bg, D.surface]) }
    };
  }

  const WAVES = {};
  function readWaves() { // once, before anything is overridden
    if (WAVES.read) return; WAVES.read = true;
    const cs = getComputedStyle(document.documentElement);
    ["--wave-1", "--wave-2", "--wave-3"].forEach((n) => (WAVES[n] = cs.getPropertyValue(n).trim()));
  }
  const block = (sel, v) => `${sel}{${Object.entries(v).map(([k, x]) => `${k}:${x}`).join(";")}}`;
  function css(pal) {
    const L = ':root:not([data-theme="dark"])', D = '[data-theme="dark"]:root';
    return block(L, derive(pal, "light")) + block(D, derive(pal, "dark")) + `
      ${D} body{background:var(--bg)}
      ${D} .nav,${D} .has-hero .nav.scrolled{background:rgba(${rgb(pal.dark.bg).join(", ")}, .88)}
      ${D} .has-hero .nav:not(.scrolled){background:transparent}
      ${D} .loader{background:var(--bg)}
      .hk-line{background:var(--second)}
      .date-chip .m{color:var(--second-ink)}
      .tag.plain{background:var(--second-soft);color:var(--second-ink)}
      .subnav a[aria-current="page"]::after{background:var(--second)}
      .dash .dv-htrack i{background:var(--second)}`;
  }

  // ---------- which palette is in use ----------
  const same = (a, b) => ["light", "dark"].every((m) => KEYS.every((k) => a[m][k].toLowerCase() === b[m][k].toLowerCase()));
  const valid = (p) => !!p && ["light", "dark"].every((m) => p[m] && KEYS.every((k) => isHex(p[m][k])));
  const site = () => (window.SEED && SEED.site) || {};
  const own = () => (site().palettes || []).filter(valid);
  const list = () => [...PRESETS, ...own()];
  const find = (id) => list().find((p) => p.id === id);
  const saved = () => find(site().palette) || DEFAULT;

  // inside the admin panel's preview frame, the colours being edited are used instead of the saved ones
  let previewing = false, frame = null;
  try { frame = window.frameElement; previewing = !!frame && frame.id === "pal-frame"; } catch (e) { /* another site's frame */ }
  let now = DEFAULT;
  const savedPunch = () => { const v = site().punch; return v === "" ? "" : isHex(v) ? v.toLowerCase() : DEFAULT_PUNCH; };
  let punchNow = DEFAULT_PUNCH;
  function setPunch(hex) {
    punchNow = hex === "" ? "" : isHex(hex) ? hex.toLowerCase() : DEFAULT_PUNCH;
    const root = document.documentElement;
    let el = document.getElementById("punch-vars");
    if (!punchNow) { root.removeAttribute("data-punch"); if (el) el.remove(); return; }
    const v = punchVars(punchNow, now);
    if (!el) { el = document.createElement("style"); el.id = "punch-vars"; document.head.appendChild(el); }
    el.textContent = block(':root:not([data-theme="dark"])', v.light) + block('[data-theme="dark"]:root', v.dark);
    root.setAttribute("data-punch", "");
  }
  const isDefault = () => same(now, DEFAULT);

  function apply(pal) {
    now = valid(pal) ? pal : DEFAULT;
    let el = document.getElementById("palette-vars");
    if (isDefault()) { if (el) el.remove(); }
    else {
      readWaves();
      if (!el) { el = document.createElement("style"); el.id = "palette-vars"; document.head.appendChild(el); }
      el.textContent = css(now);
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = isDefault() ? "#b4532a" : now.light.primary;
    if (punchNow) setPunch(punchNow);
  }

  // ---------- for the drawings (hero, ID cards, confetti) ----------
  const mode = () => (document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");
  // one of the site's built-in oranges in the current palette; any other colour comes back unchanged
  const map = (h, m) => { h = String(h).toLowerCase(); return isDefault() || !ACCENT.has(h) ? h : accentShade(h.slice(1), now[m || mode()].primary); };
  const unit = (role, m) => rgb(now[m || mode()][role]).map((x) => x / 255);

  // ---------- readability checks shown in the admin panel ----------
  function check(pal) {
    const out = [];
    for (const m of ["light", "dark"]) {
      const c = pal[m], on = onColour(c.primary, m === "dark" ? c.bg : c.text), worst = (x) => Math.min(contrast(x, c.bg), contrast(x, c.surface));
      out.push({ mode: m, key: "text", label: "Text on the page and cards", ratio: worst(c.text), min: 7 });
      out.push({ mode: m, key: "muted", label: "Small grey text", ratio: worst(c.muted), min: 4.5 });
      out.push({ mode: m, key: "primary", label: "Text on the main buttons", ratio: contrast(on, c.primary), min: 4.5 });
      out.push({ mode: m, key: "primary", label: "Buttons against the page", ratio: contrast(c.primary, c.bg), min: 2.5 });
      out.push({ mode: m, key: "surface", label: "Cards against the page", ratio: contrast(c.surface, c.bg), min: m === "dark" ? 1.04 : 1.15 });
    }
    return out.map((x) => ({ ...x, ok: x.ratio >= x.min - 0.005 }));
  }
  // moves only what fails, as little as possible
  function repair(pal) {
    const p = JSON.parse(JSON.stringify(pal));
    for (const m of ["light", "dark"]) {
      const c = p[m];
      for (let i = 0; i < 30 && contrast(c.surface, c.bg) < (m === "dark" ? 1.04 : 1.15); i++) { if (m === "dark") c.surface = mix(c.surface, "#ffffff", 0.02); else c.bg = mix(c.bg, "#000000", 0.015); }
      c.text = readable(c.text, [c.bg, c.surface], 7); c.muted = readable(c.muted, [c.bg, c.surface], 4.55);
      const [l0, ch, hue] = lch(c.primary), fine = (x) => contrast(onColour(x, m === "dark" ? c.bg : c.text), x) >= 4.5 && contrast(x, c.bg) >= 2.5;
      for (let i = 0; i <= 50 && !fine(c.primary); i++) { const step = 0.01 * i, a = fromLch(l0 - step, ch, hue), b = fromLch(l0 + step, ch, hue); if (fine(a)) c.primary = a; else if (fine(b)) c.primary = b; }
    }
    return p;
  }

  // "Light: background #EDE8DC, surface #F7F4EC, text #2B2A26 ... Dark: ..." -> a palette (missing colours come from base)
  function parse(text, base) {
    const p = JSON.parse(JSON.stringify(base)); let m = "light", n = 0;
    const NAMES = [["muted", /muted|secondary text|subtle|grey|gray/], ["bg", /background|\bbg\b|page/], ["surface", /surface|card|panel/], ["primary", /primary|accent|button|brand/], ["secondary", /secondary/], ["text", /text|ink|foreground/]];
    const re = /\b(light|dark)\b(?=\s*(?:mode|theme)?\s*[:\-–])|([a-z][a-z \t]*?)\s*[:=]?\s*(#[0-9a-f]{6}|#[0-9a-f]{3})\b/gi;
    let x;
    while ((x = re.exec(text))) {
      if (x[1]) { m = x[1].toLowerCase(); continue; }
      const key = (NAMES.find(([, r]) => r.test(x[2].toLowerCase())) || [])[0]; if (!key) continue;
      let v = x[3].toLowerCase(); if (v.length === 4) v = "#" + [...v.slice(1)].map((ch) => ch + ch).join("");
      p[m][key] = v; n++;
    }
    return n ? { palette: p, found: n } : null;
  }

  apply(previewing && frame._palette ? frame._palette : saved());
  setPunch(previewing && frame._punch !== undefined ? frame._punch : savedPunch());
  return { PUNCHES, DEFAULT_PUNCH, savedPunch, setPunch, punchVars, punch: () => punchNow, KEYS, PRESETS, DEFAULT, list, own, find, saved, valid, same, apply, current: () => now, isDefault, previewing, map, unit, contrast, check, repair, parse, onColour, isHex,
    refresh() { document.dispatchEvent(new CustomEvent("themechange")); } };
})();
