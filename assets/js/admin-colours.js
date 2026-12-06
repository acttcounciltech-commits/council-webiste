/* Admin > Colours: pick a ready-made palette or make one, see it on the real site, then use it.
   The colour maths and the list of palettes are in palette.js. Nothing changes for visitors until
   "Use these colours" is pressed, and "Back to default colours" always restores the original. */
window.AdminColours = (function () {
  const LABELS = { bg: ["Background", "The page behind everything"], surface: ["Cards", "Cards, panels and the top bar"], text: ["Text", "Headings and main text"],
    muted: ["Small text", "Dates, hints and captions"], primary: ["Main colour", "Buttons, links, dots and drawings"], secondary: ["Second colour", "Tags, small lines and soft bands"] };
  const PAGES = [["/", "Home"], ["events", "Events"], ["blog", "Blog"], ["about", "About us"], ["help", "Help desk"]];
  const copy = (o) => JSON.parse(JSON.stringify(o));
  let draft = null, base = null, mode = "light", page = "/", punch = null; // kept while the admin panel is open

  function start(pal) { base = copy(pal); draft = copy(pal); }

  function panel(p, { head, icon, esc, render }) {
    if (!draft) { start(Palette.saved()); mode = Theme.get() === "dark" ? "dark" : "light"; }
    if (punch === null) punch = Palette.savedPunch();
    const inUse = Palette.saved(), isOwn = (pal) => !Palette.PRESETS.some((x) => x.id === pal.id);
    const changed = () => !Palette.same(draft, base);
    const strip = (pal) => ["light", "dark"].map((m) => `<span class="pal-strip">${Palette.KEYS.map((k) => `<i style="background:${pal[m][k]}"></i>`).join("")}</span>`).join("");

    p.innerHTML = head("Colours", "Choose the colours of the whole website. Visitors see a change only after you press “Use these colours”.",
      `<button class="btn btn-outline" id="pal-default" type="button">${icon("refresh")} Back to default colours</button>`) + `
      <section aria-labelledby="pal-h1"><h2 class="pal-h" id="pal-h1">Palettes</h2>
        <div class="pal-cards">${Palette.list().map((pal) => `<div class="pal-card ${base.id === pal.id ? "on" : ""}">
            <button type="button" data-pick="${esc(pal.id)}" aria-pressed="${base.id === pal.id}"><span class="pal-swatch">${strip(pal)}</span>
              <span class="pal-name">${esc(pal.name)}</span><span class="pal-state">${inUse.id === pal.id ? "In use" : pal.id === "default" ? "Default" : isOwn(pal) ? "Yours" : "Ready-made"}</span></button>
            ${isOwn(pal) ? `<button type="button" class="pal-del" data-del="${esc(pal.id)}" aria-label="Delete ${esc(pal.name)}" title="Delete">${icon("trash")}</button>` : ""}</div>`).join("")}</div></section>

      <section class="card pal-punch" aria-labelledby="pal-h4"><h2 class="pal-h" id="pal-h4">Punch colour</h2>
        <p class="small muted">One strong colour for small things that should catch the eye: Registration open, Pinned and New tags, the announcements count, “see more” links and the current tab. The site makes it lighter in the dark theme and keeps text on it easy to read.</p>
        <div class="pp-list" role="group" aria-label="Punch colour">${Palette.PUNCHES.map((x) => `<button type="button" class="pp-opt" data-punch="${x.hex}" aria-pressed="false"><i class="${x.hex ? "" : "none"}" style="${x.hex ? `background:${x.hex}` : ""}"></i>${x.name}</button>`).join("")}
          <span class="pp-own"><span class="pal-well"><input type="color" id="pp-well" aria-label="Your own punch colour"></span><input class="input pal-hex" id="pp-hex" maxlength="7" spellcheck="false" aria-label="Punch colour code" placeholder="#1D4ED8"></span></div>
        <div class="pp-sample" aria-hidden="true">Looks like: <span class="ev-status open">Registration open</span><span class="tag-new">New</span></div>
        <div class="pp-bar"><span id="pp-status" role="status"></span><button class="btn btn-primary btn-sm" type="button" id="pp-use">${icon("check")} Use this punch colour</button></div>
      </section>

      <div class="pal-work">
        <section class="card pal-edit" aria-labelledby="pal-h2">
          <div class="pal-edit-h"><h2 class="pal-h" id="pal-h2">Adjust</h2>
            <div class="pal-seg" role="radiogroup" aria-label="Which theme to adjust">${["light", "dark"].map((m) => `<button type="button" role="radio" data-mode="${m}" aria-checked="${m === mode}">${icon(m === "light" ? "sun" : "moon")}${m === "light" ? "Light" : "Dark"}</button>`).join("")}</div></div>
          <div id="pal-fields"></div>
          <div id="pal-checks" aria-live="polite"></div>
          <details class="pal-paste"><summary>Paste a palette</summary>
            <textarea class="textarea" id="pal-text" rows="4" aria-label="Palette text" placeholder="Light: background #EDE8DC, surface #F7F4EC, text #2B2A26, muted text #66635B, primary #C4572E, secondary #5E7A63&#10;Dark: background #1C1E1B, ..."></textarea>
            <button class="btn btn-outline btn-sm" type="button" id="pal-read">Read the colours</button></details>
        </section>
        <section class="pal-prev" aria-labelledby="pal-h3">
          <div class="pal-edit-h"><h2 class="pal-h" id="pal-h3">Preview</h2>
            <label class="sr-only" for="pal-page">Page to preview</label><select class="select pal-page" id="pal-page">${PAGES.map(([f, l]) => `<option value="${f}" ${f === page ? "selected" : ""}>${l}</option>`).join("")}</select></div>
          <div class="pal-frame"><iframe id="pal-frame" title="Preview of the website in these colours" tabindex="-1"></iframe></div>
        </section>
      </div>
      <div class="pal-bar"><span id="pal-status" role="status"></span>
        <div><button class="btn btn-ghost" type="button" id="pal-undo">Undo changes</button>
        <button class="btn btn-outline" type="button" id="pal-save">Save as a new palette</button>
        <button class="btn btn-primary" type="button" id="pal-use">${icon("check")} Use these colours</button></div>
        <form id="pal-namer" hidden><label for="pal-newname">Name this palette</label><input class="input" id="pal-newname" maxlength="40" required autocomplete="off">
          <button class="btn btn-primary" type="submit" id="pal-name-ok">Save</button><button class="btn btn-ghost" type="button" id="pal-name-no">Cancel</button></form></div>`;

    const $ = (id) => document.getElementById(id), frame = $("pal-frame");

    // ---- the real site in a frame, scaled down to fit ----
    function fit() {
      const w = frame.parentElement.clientWidth; if (!w) return;
      const wide = w < 420 ? 390 : 1280, k = w / wide, h = Math.round((w < 420 ? 620 : Math.max(420, Math.min(640, innerHeight - 260))) / k);
      frame.style.width = wide + "px"; frame.style.height = h + "px"; frame.style.transform = `scale(${k})`; frame.parentElement.style.height = Math.round(h * k) + "px";
    }
    function show() { // repaint the frame with the draft
      frame._palette = copy(draft); frame._punch = punch;
      const w = frame.contentWindow, d = frame.contentDocument;
      if (!w || !w.Palette || !d) return;
      d.documentElement.setAttribute("data-theme", mode); d.documentElement.style.colorScheme = mode;
      w.Palette.apply(copy(draft)); if (w.Palette.setPunch) w.Palette.setPunch(punch); w.Palette.refresh();
    }
    frame._palette = copy(draft); frame._punch = punch;
    frame.addEventListener("load", show);
    frame.src = page;
    $("pal-page").onchange = (e) => { page = e.target.value; frame.src = page; };

    // ---- the six colours ----
    function fields() {
      $("pal-fields").innerHTML = Palette.KEYS.map((k) => `<div class="pal-field"><span class="pal-well" style="background:${draft[mode][k]}"><input type="color" id="pc-${k}" value="${draft[mode][k]}" aria-label="${LABELS[k][0]} colour, ${mode} theme"></span>
        <label for="pc-${k}"><strong>${LABELS[k][0]}</strong><small>${LABELS[k][1]}</small></label>
        <input class="input pal-hex" id="ph-${k}" value="${draft[mode][k].toUpperCase()}" maxlength="7" spellcheck="false" aria-label="${LABELS[k][0]} colour code, ${mode} theme"></div>`).join("");
      Palette.KEYS.forEach((k) => {
        $("pc-" + k).oninput = (e) => set(k, e.target.value, "hex");
        $("ph-" + k).oninput = (e) => {
          let v = e.target.value.trim(); if (v && v[0] !== "#") v = "#" + v;
          const ok = Palette.isHex(v); e.target.setAttribute("aria-invalid", !ok); if (ok) set(k, v.toLowerCase(), "well");
        };
        $("ph-" + k).onblur = (e) => { e.target.value = draft[mode][k].toUpperCase(); e.target.removeAttribute("aria-invalid"); };
      });
    }
    let raf = 0;
    function set(k, v, other) {
      draft[mode][k] = v.toLowerCase();
      $("pc-" + k).parentElement.style.background = v;
      if (other === "hex") $("ph-" + k).value = v.toUpperCase(); else $("pc-" + k).value = v;
      cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { checks(); status(); show(); });
    }

    // ---- can people read it? ----
    function checks() {
      const all = Palette.check(draft), here = all.filter((c) => c.mode === mode), bad = all.filter((c) => !c.ok), away = bad.filter((c) => c.mode !== mode).length;
      $("pal-checks").innerHTML = `<h3 class="pal-h3">Easy to read?</h3><ul class="pal-list">${here.map((c) => `<li class="${c.ok ? "ok" : "bad"}">${icon(c.ok ? "check" : "x")}<span>${c.label}</span><b>${c.ok ? "Good" : "Too faint"}<small>${c.ratio.toFixed(1)} to 1</small></b></li>`).join("")}</ul>
        ${away ? `<p class="small muted">${away === 1 ? "1 colour needs" : away + " colours need"} attention in the ${mode === "light" ? "dark" : "light"} theme too.</p>` : ""}
        ${bad.length ? `<button class="btn btn-outline btn-sm" type="button" id="pal-fix">Fix these for me</button>` : ""}`;
      const fix = $("pal-fix"); if (fix) fix.onclick = () => { draft = { ...Palette.repair(draft), id: draft.id, name: draft.name }; fields(); checks(); status(); show(); };
    }
    function status() {
      const ch = changed(), bad = Palette.check(draft).some((c) => !c.ok);
      $("pal-status").textContent = ch ? `${base.name}, with your changes${bad ? ". Some text is hard to read" : ""}` : base.id === inUse.id ? `${base.name} is in use on the site` : `${base.name} is not in use yet`;
      $("pal-undo").hidden = !ch;
      $("pal-use").disabled = !ch && base.id === inUse.id;
    }

    // ---- saving (inside the site settings, like the hero style) ----
    let busy = false;
    async function store(change, message) {
      if (busy) return false;
      busy = true;
      const useBtn = $("pal-use"), saveBtn = $("pal-save"), defBtn = $("pal-default");
      [useBtn, saveBtn, defBtn].forEach((b) => { if (b) b.disabled = true; });
      try {
        const site = Store.get("site"); change(site);
        if (!(await Store.set("site", site))) {
          UI.toast(Store.lastError() || "Could not save colours");
          return false;
        }
        UI.toast(message);
        return true;
      } finally {
        busy = false;
        [useBtn, saveBtn, defBtn].forEach((b) => { if (b) b.disabled = false; });
        status();
      }
    }
    function use(id) { Palette.apply(Palette.find(id) || Palette.DEFAULT); Palette.refresh(); }
    function saveNew(suggest, thenUse) {
      const form = $("pal-namer"), box = $("pal-newname"), buttons = form.previousElementSibling;
      const close = () => { form.hidden = true; buttons.hidden = false; };
      form.hidden = false; buttons.hidden = true; box.value = suggest.slice(0, 40); $("pal-name-ok").textContent = thenUse ? "Save and use" : "Save"; box.focus(); box.select();
      $("pal-name-no").onclick = close; box.onkeydown = (e) => { if (e.key === "Escape") close(); };
      form.onsubmit = async (e) => { e.preventDefault(); const name = box.value.trim(); if (name) await keep(name, thenUse); };
    }
    async function keep(name, thenUse) {
      const pal = { id: "own-" + Date.now().toString(36), name, light: copy(draft.light), dark: copy(draft.dark) };
      if (await store((s) => { s.palettes = [...(s.palettes || []), pal]; if (thenUse) s.palette = pal.id; }, thenUse ? `${name} is now on the site` : `${name} saved`)) { start(pal); if (thenUse) use(pal.id); render(); }
    }
    $("pal-save").onclick = () => saveNew(changed() ? `My ${base.name}` : `${base.name} copy`, false);
    $("pal-use").onclick = async () => {
      if (Palette.check(draft).some((c) => !c.ok) && !confirm("Some text will be hard to read in these colours. Use them anyway?")) return;
      if (!changed()) { if (await store((s) => (s.palette = base.id), `${base.name} is now on the site`)) { use(base.id); render(); } return; }
      if (isOwn(base)) { // one of the council's own: update it
        const pal = { ...copy(draft), id: base.id, name: base.name };
        if (await store((s) => { s.palettes = (s.palettes || []).map((x) => (x.id === pal.id ? pal : x)); s.palette = pal.id; }, `${pal.name} is now on the site`)) { start(pal); use(pal.id); render(); }
      } else await saveNew(`My ${base.name}`, true); // ready-made palettes never change, so the edited one is saved under a new name
    };
    $("pal-undo").onclick = () => { start(base); fields(); checks(); status(); show(); };
    $("pal-default").onclick = async () => {
      if (inUse.id !== "default" && !(await store((s) => { delete s.palette; }, "Back to the default colours"))) return;
      start(Palette.DEFAULT); use("default"); render();
    };
    p.querySelectorAll("[data-pick]").forEach((b) => (b.onclick = () => {
      if (changed() && !confirm("Leave your changes? They are not saved.")) return;
      start(Palette.find(b.dataset.pick)); const y = scrollY; render(); scrollTo(0, y); const again = document.querySelector(`[data-pick="${CSS.escape(b.dataset.pick)}"]`); if (again) again.focus({ preventScroll: true });
    }));
    p.querySelectorAll("[data-del]").forEach((b) => (b.onclick = async () => {
      const pal = Palette.find(b.dataset.del); if (!pal || !confirm(`Delete “${pal.name}”?${inUse.id === pal.id ? " It is in use, so the site goes back to the default colours." : ""}`)) return;
      if (await store((s) => { s.palettes = (s.palettes || []).filter((x) => x.id !== pal.id); if (s.palette === pal.id) delete s.palette; }, `${pal.name} deleted`)) { if (base.id === pal.id) start(Palette.saved()); use(Palette.saved().id); render(); }
    }));
    p.querySelectorAll("[data-mode]").forEach((b) => (b.onclick = () => {
      mode = b.dataset.mode; p.querySelectorAll("[data-mode]").forEach((x) => x.setAttribute("aria-checked", x === b)); fields(); checks(); show();
    }));
    p.querySelector(".pal-seg").addEventListener("keydown", (e) => { if (!/^Arrow/.test(e.key)) return; e.preventDefault(); const o = p.querySelector('[data-mode][aria-checked="false"]'); o.click(); o.focus(); });
    $("pal-read").onclick = () => {
      const r = Palette.parse($("pal-text").value, draft);
      if (!r) return UI.toast("No colours found. Write them like: background #EDE8DC");
      draft = { ...r.palette, id: draft.id, name: draft.name }; fields(); checks(); status(); show(); UI.toast(`${r.found} colours read`);
    };

    // ---- the punch colour: picked here, seen in the frame and the sample, saved on its own ----
    function punchUi() {
      const inUsePunch = Palette.savedPunch(), named = Palette.PUNCHES.find((x) => x.hex === punch);
      p.querySelectorAll("[data-punch]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.punch === punch));
      $("pp-well").value = punch || Palette.DEFAULT_PUNCH; $("pp-well").parentElement.style.background = punch || "transparent";
      if (document.activeElement !== $("pp-hex")) $("pp-hex").value = punch ? punch.toUpperCase() : "";
      const sample = p.querySelector(".pp-sample"); sample.hidden = !punch;
      if (punch) { // the sample gets the shades worked out for the theme the admin panel is in, without changing the panel itself
        const v = Palette.punchVars(punch, Palette.current())[Theme.get() === "dark" ? "dark" : "light"];
        sample.style.cssText = Object.entries(v).map(([k, x]) => `${k}:${x}`).join(";");
        sample.querySelectorAll("span").forEach((el) => (el.style.cssText = "background:var(--punch);color:var(--on-punch)"));
      }
      const label = named ? named.name : punch.toUpperCase();
      $("pp-status").textContent = punch === inUsePunch ? (punch ? `${label} is in use on the site` : "No punch colour on the site") : `${punch ? label : "None"}: not on the site yet`;
      $("pp-use").disabled = punch === inUsePunch;
    }
    const pickPunch = (v) => { punch = v; punchUi(); show(); };
    p.querySelectorAll("[data-punch]").forEach((b) => (b.onclick = () => pickPunch(b.dataset.punch)));
    $("pp-well").oninput = (e) => pickPunch(e.target.value.toLowerCase());
    $("pp-hex").oninput = (e) => { let v = e.target.value.trim(); if (v && v[0] !== "#") v = "#" + v; const ok = Palette.isHex(v); e.target.setAttribute("aria-invalid", !ok && !!v); if (ok) pickPunch(v.toLowerCase()); };
    $("pp-hex").onblur = (e) => { e.target.removeAttribute("aria-invalid"); punchUi(); };
    $("pp-use").onclick = async () => {
      const v = punch, named = Palette.PUNCHES.find((x) => x.hex === v);
      if (await store((s) => { s.punch = v; }, v ? `${named ? named.name : v.toUpperCase()} is now the punch colour` : "Punch colour turned off")) { Palette.setPunch(v); render(); }
    };

    fields(); checks(); status(); fit(); punchUi();
    removeEventListener("resize", panel._fit); panel._fit = () => { if (document.getElementById("pal-frame") === frame) fit(); }; addEventListener("resize", panel._fit);
  }
  return { panel };
})();
