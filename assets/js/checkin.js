/* QR check-in at the door (only for events where Admin turned on "QR check-in at the door").
   - Students: after registering, a QR ticket that stays on their phone (this browser) and can be saved as a picture.
   - Admin > Check-in: a camera scanner. Phones with a built-in QR reader (most Android phones) use it; others load jsQR.
   The QR holds only the registration's random code, nothing personal. Two small libraries load from jsDelivr only when needed,
   pinned to one version and checked against their fingerprint (integrity), so a changed file is refused. */
(function () {
  const PREFIX = "CECACTT:";
  const LIBS = {
    qr: ["https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js", "sha256-GK45n4EYK8nekW6cd7GV3yDMWNby1VpisIWimfG/F4A=", () => window.qrcode],
    scan: ["https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js", "sha256-vEDIoVGWI2sjFNsIVvcsoLSZgM1UE7jIUqc0n1/uCFk=", () => window.jsQR]
  };
  const loading = {};
  function lib(name) {
    const [src, sri, get] = LIBS[name];
    if (get()) return Promise.resolve(get());
    if (!loading[name]) loading[name] = new Promise((ok, no) => {
      const s = document.createElement("script");
      s.src = src; s.integrity = sri; s.crossOrigin = "anonymous"; s.async = true;
      s.onload = () => (get() ? ok(get()) : no(new Error("The QR tool did not start.")));
      s.onerror = () => { delete loading[name]; s.remove(); no(new Error("Could not load the QR tool. Check the internet and try again.")); };
      document.head.appendChild(s);
    });
    return loading[name];
  }

  // ---- tickets kept in this browser: { [eventSlug]: { id, name, roll, branch, at } } ----
  const KEY = "cec-tickets";
  const all = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } };
  const ticket = (slug) => all()[slug] || null;
  function keep(slug, t) { try { const a = all(); a[slug] = { ...t, at: new Date().toISOString() }; localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }

  const codeOf = (id) => PREFIX + id;
  // what a scan gives back: the registration code, or "" when it is not one of ours
  function parse(text) {
    const t = String(text || "").trim();
    const id = t.startsWith(PREFIX) ? t.slice(PREFIX.length) : "";
    return /^[A-Za-z0-9-]{6,64}$/.test(id) ? id : "";
  }

  // a crisp QR drawn on a canvas, black on white with a quiet edge, so any phone camera reads it
  async function draw(canvas, text, px) {
    const qrcode = await lib("qr");
    const q = qrcode(0, "M"); q.addData(text); q.make();
    const n = q.getModuleCount(), cells = n + 8, scale = Math.max(2, Math.floor(px / cells)), size = cells * scale;
    canvas.width = canvas.height = size;
    const g = canvas.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, size, size); g.fillStyle = "#000";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect((c + 4) * scale, (r + 4) * scale, scale, scale);
    return canvas;
  }

  // the ticket as one picture to keep in the phone's gallery, in the look of the council's event posters:
  // the event photo with the council mark, title, date, time and venue, then a paper ticket stub with the QR and who it belongs to
  const BG = "#140d08", RUST = "#b4532a", PEACH = "#f4b48f", INK = "#1d140d", PAPER = "#fbf6ef";
  const GLYPH = {
    calendar: "M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM16 2v4M8 2v4M3 10h18",
    clock: "M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0ZM12 6v6l4 2",
    mapPin: "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0Z"
  };
  const photoOf = (src) => new Promise((ok) => {
    if (!src) return ok(null);
    const im = new Image(); im.crossOrigin = "anonymous"; im.decoding = "async";
    im.onload = () => ok(im); im.onerror = () => ok(null);
    im.src = (UI.photo && UI.photo(src)) || src;
    setTimeout(() => ok(null), 6000);
  });
  async function picture(ev, t) {
    const W = 1080, X = 64, c = document.createElement("canvas"), g = c.getContext("2d");
    c.width = W; c.height = 2600; // trimmed to fit at the end
    const SERIF = "'DM Serif Display', Georgia, serif", SANS = "Inter, system-ui, sans-serif";
    try { await Promise.all([document.fonts.load(`80px ${SERIF}`), document.fonts.load(`600 30px ${SANS}`), document.fonts.load(`400 30px ${SANS}`)]); } catch (e) {}
    const font = (w, px, fam = SANS) => `${w} ${px}px ${fam}`;
    const lines = (text, max) => { const out = []; let line = ""; for (const w of String(text || "").split(/\s+/)) { const t2 = line ? line + " " + w : w; if (g.measureText(t2).width > max && line) { out.push(line); line = w; } else line = t2; } if (line) out.push(line); return out; };
    const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
    const glyph = (name, x, y, s, color) => { g.save(); g.translate(x, y); g.scale(s / 24, s / 24); g.strokeStyle = color; g.lineWidth = 2; g.lineCap = g.lineJoin = "round"; g.stroke(new Path2D(GLYPH[name])); g.restore(); };
    g.fillStyle = BG; g.fillRect(0, 0, W, c.height);

    // the photo on top, darkened so the words read, fading into the page colour
    const PH = 1000, im = await photoOf(ev.image);
    if (im) {
      const k = Math.max(W / im.width, PH / im.height), w = im.width * k, h = im.height * k;
      g.drawImage(im, (W - w) / 2, (PH - h) * 0.35, w, h);
    } else {
      const glow = g.createRadialGradient(W * 0.85, 120, 0, W * 0.85, 120, 760);
      glow.addColorStop(0, "#7a3a1c"); glow.addColorStop(1, "rgba(122,58,28,0)");
      g.fillStyle = glow; g.fillRect(0, 0, W, PH);
    }
    const sh = g.createLinearGradient(0, 0, 0, PH);
    [[0, .62], [.2, .22], [.4, .35], [.66, .9], [1, 1]].forEach(([at, a]) => sh.addColorStop(at, `rgba(20,13,8,${a})`));
    g.fillStyle = sh; g.fillRect(0, 0, W, PH);

    // the council mark and name, and the ticket label
    rr(X, 64, 88, 88, 22); g.fillStyle = RUST; g.fill();
    g.fillStyle = "#fff"; g.textAlign = "center"; g.font = font(400, 34, SERIF);
    g.fillText("AC", X + 44, 104); g.fillText("TT", X + 44, 136);
    g.textAlign = "left"; g.font = font(600, 36); g.fillText("CEC ACTT Council", X + 110, 102);
    g.fillStyle = "rgba(255,255,255,.74)"; g.font = font(400, 25); g.fillText("Chaitanya Engineering College, Kommadi", X + 110, 138);

    // kicker, title and the event's facts
    const council = (UI.COUNCILS && UI.COUNCILS[ev.council] && UI.COUNCILS[ev.council].name) || "";
    const kick = [ev.type, council && council + " Council"].filter(Boolean).join("  ·  ");
    g.font = font(400, 92, SERIF); let tl = lines(ev.title, W - 2 * X);
    let fs = 92; if (tl.length > 3) { fs = 72; g.font = font(400, fs, SERIF); tl = lines(ev.title, W - 2 * X); }
    const facts = [["calendar", UI.fmtRange(ev.start, ev.end)], ev.time && ["clock", ev.time], ev.venue && ["mapPin", ev.venue]].filter(Boolean);
    let y = Math.max(300, PH - 150 - tl.length * fs * 1.04 - facts.length * 58);
    if (kick) { g.fillStyle = PEACH; g.font = font(600, 30); g.fillText(kick, X, y); y += 26; }
    g.fillStyle = "#fff"; g.font = font(400, fs, SERIF);
    for (const l of tl) { y += fs * 1.04; g.fillText(l, X, y); }
    y += 30; g.font = font(500, 34);
    for (const [ic, txt] of facts) { y += 58; glyph(ic, X, y - 30, 34, PEACH); g.fillStyle = "#fff"; g.fillText(txt, X + 56, y); }

    // the ticket stub: paper with notches, the QR on the left, the student on the right
    y = Math.max(y + 64, PH - 20);
    const CX = 48, CW = W - 96, PAD = 40, QS = 380, colX = CX + PAD + QS + 44, colW = CX + CW - PAD - colX;
    g.font = font(400, 46, SERIF); const nm = lines(t.name || "", colW).slice(0, 3);
    const rest = [["Roll number", t.roll], ["Branch and year", t.branch]].filter(([, v]) => v);
    const rightH = 40 + nm.length * 54 + rest.length * 96;
    const topH = Math.max(QS, rightH) + PAD * 2, botH = 112, CH = topH + botH, cy = y;
    rr(CX, cy, CW, CH, 28); g.fillStyle = PAPER; g.fill();
    g.fillStyle = RUST; g.fillRect(CX, cy + 28, 10, topH - 56); // a rust edge, like the posters' wave
    const q = await draw(document.createElement("canvas"), codeOf(t.id), QS);
    g.drawImage(q, CX + PAD, cy + PAD, QS, QS);
    let ry = cy + PAD + Math.max(0, (QS - rightH) / 2) + 26;
    g.fillStyle = "#8a6f5c"; g.font = font(600, 22); g.fillText("Entry ticket for", colX, ry);
    g.fillStyle = INK; g.font = font(400, 46, SERIF);
    for (const l of nm) { ry += 54; g.fillText(l, colX, ry); }
    for (const [label, v] of rest) {
      ry += 52; g.fillStyle = "#8a6f5c"; g.font = font(500, 22); g.fillText(label, colX, ry);
      g.fillStyle = INK; g.font = font(600, 30); ry += 40;
      const vl = lines(v, colW); g.fillText(vl.length > 1 ? vl[0] + "…" : vl[0] || "", colX, ry);
    }
    // the tear line between the two halves of the stub
    const ty = cy + topH;
    g.fillStyle = BG; for (const nx of [CX, CX + CW]) { g.beginPath(); g.arc(nx, ty, 22, 0, Math.PI * 2); g.fill(); }
    g.strokeStyle = "rgba(29,20,13,.25)"; g.lineWidth = 3; g.setLineDash([12, 12]);
    g.beginPath(); g.moveTo(CX + 40, ty); g.lineTo(CX + CW - 40, ty); g.stroke(); g.setLineDash([]);
    g.fillStyle = "#4a3a2e"; g.font = font(500, 27); g.fillText("Show this at the door. It is scanned once.", CX + PAD, ty + 68);
    g.textAlign = "right"; g.fillStyle = RUST; g.font = font(600, 26);
    g.fillText("No. " + String(t.id).replace(/-/g, "").slice(0, 6).toUpperCase(), CX + CW - PAD, ty + 68);

    // the site's address and the two-tone wave the posters end with
    y = cy + CH + 70; g.textAlign = "center"; g.fillStyle = "rgba(255,255,255,.62)"; g.font = font(400, 26);
    g.fillText("cecacttcouncil.vercel.app", W / 2, y);
    const H = y + 70, wave = (top, amp, color, alpha) => {
      g.globalAlpha = alpha; g.fillStyle = color; g.beginPath(); g.moveTo(0, H);
      for (let x = 0; x <= W; x += 12) g.lineTo(x, top + Math.sin(x / W * Math.PI * 3) * amp);
      g.lineTo(W, H); g.closePath(); g.fill(); g.globalAlpha = 1;
    };
    wave(H - 22, 6, PEACH, .55); wave(H - 12, 5, RUST, 1);
    const out = document.createElement("canvas"); out.width = W; out.height = H;
    out.getContext("2d").drawImage(c, 0, 0);
    return out;
  }

  const DL = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>';
  const TICK = '<svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24" fill="none"/><path fill="none" d="M15 27l7 7 15-16"/></svg>';

  // the window after registering (and from "You're registered" / "Show my QR ticket" later):
  // the event's details and, when the event uses check-in, the QR ticket to download
  function show(ev, t, opts = {}) {
    const { esc, icon, fmtRange } = UI;
    const fresh = !!opts.fresh, qr = !!(t && t.id), who = t || opts.who || null;
    const facts = [["calendar", fmtRange(ev.start, ev.end)], ev.time && ["clock", ev.time], ev.venue && ["mapPin", ev.venue]].filter(Boolean);
    document.getElementById("qr-ticket")?.remove();
    const m = document.createElement("div");
    m.className = "modal open"; m.id = "qr-ticket";
    m.innerHTML = `<div class="modal-box rs-box" role="dialog" aria-modal="true" aria-labelledby="rs-title">
      <button class="icon-btn rs-x" type="button" data-x aria-label="Close">${icon("x")}</button>
      <div class="rs-top">
        <span class="rs-tick${fresh ? " play" : ""}">${TICK}</span>
        <h2 id="rs-title">${fresh ? "You're registered" : qr ? "Your ticket" : "You're registered"}</h2>
        <p class="rs-ev">${esc(ev.title)}</p>
      </div>
      <ul class="rs-facts">${facts.map(([ic, txt]) => `<li>${icon(ic)}<span>${esc(txt)}</span></li>`).join("")}</ul>
      ${qr ? `<div class="qt-card">
          <canvas class="qt-qr" role="img" aria-label="QR code for your entry"></canvas>
          <p class="qt-name">${esc(t.name || "")}</p>
          <p class="qt-meta">${esc([t.roll, t.branch].filter(Boolean).join(" · "))}</p>
        </div>
        <p class="qt-how">Show this QR code at the door. Download it to keep it in your photos, even without internet.</p>`
      : ev.checkin ? `<p class="rs-note">${fresh ? "Your QR ticket couldn't be made on this phone." : "Your QR ticket isn't saved on this phone."} At the door, just give your roll number${who && who.roll ? ` (${esc(who.roll)})` : ""}.</p>`
      : fresh ? `<p class="rs-note">See you there${who && who.name ? `, ${esc(who.name.split(" ")[0])}` : ""}. Your registration is with the council.</p>` : ""}
      <div class="m-actions rs-actions">
        ${qr ? `<button class="btn btn-primary" type="button" data-save>${DL} Download ticket</button>` : ""}
        <button class="btn ${qr ? "btn-outline" : "btn-primary"}" type="button" data-x>Done</button>
      </div>
    </div>`;
    document.body.appendChild(m);
    document.body.style.overflow = "hidden";
    const back = document.activeElement;
    const close = () => { m.remove(); document.body.style.overflow = ""; removeEventListener("keydown", onKey); back?.focus?.(); };
    const onKey = (e) => { if (e.key === "Escape") close(); };
    addEventListener("keydown", onKey);
    m.addEventListener("click", (e) => { if (e.target === m || e.target.closest("[data-x]")) close(); });
    if (qr) {
      const cv = m.querySelector(".qt-qr");
      draw(cv, codeOf(t.id), 360).catch(() => { cv.replaceWith(Object.assign(document.createElement("p"), { className: "qt-how", textContent: "The QR code could not load. Check the internet and open this again. At the door you can also give your roll number." })); });
      m.querySelector("[data-save]").onclick = async (e) => {
        const b = e.currentTarget; b.disabled = true;
        try {
          const c = await picture(ev, t);
          const blob = await new Promise((r) => c.toBlob(r, "image/png"));
          const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `${ev.slug}-ticket.png`;
          document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
          UI.toast("Ticket saved to your downloads");
        } catch (err) { UI.toast("Couldn't save the picture. Take a screenshot instead."); }
        b.disabled = false;
      };
    }
    setTimeout(() => (m.querySelector("[data-save]") || m.querySelector(".rs-actions .btn"))?.focus({ preventScroll: true }), 60);
  }

  // ---- the scanner for Admin > Check-in ----
  // start(video, onCode) -> Promise<stop()>. onCode gets the text of each QR code seen; one held in view counts once, until it has been away for 2.5 s.
  async function scanner(video, onCode) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error("This browser can't use the camera. Open Admin in Chrome or Safari, or find students by name below.");
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }); }
    catch (err) { throw new Error(err && err.name === "NotAllowedError" ? "Camera permission was turned down. Allow the camera for this site in the browser settings, then try again." : "Couldn't open the camera. Close other apps that use it and try again."); }
    video.srcObject = stream; video.setAttribute("playsinline", ""); video.muted = true;
    await video.play().catch(() => {});
    let detect = null;
    try { if ("BarcodeDetector" in window && (await BarcodeDetector.getSupportedFormats()).includes("qr_code")) { const d = new BarcodeDetector({ formats: ["qr_code"] }); detect = async () => (await d.detect(video)).map((x) => x.rawValue); } } catch (e) {}
    if (!detect) {
      const jsQR = await lib("scan");
      const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true });
      detect = async () => {
        const w = video.videoWidth, h = video.videoHeight; if (!w || !h) return [];
        const k = Math.min(1, 640 / Math.max(w, h)); c.width = Math.round(w * k); c.height = Math.round(h * k);
        g.drawImage(video, 0, 0, c.width, c.height);
        const r = jsQR(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: "dontInvert" });
        return r ? [r.data] : [];
      };
    }
    let live = true, last = "", lastAt = 0, timer = 0;
    const tick = async () => {
      if (!live) return;
      try {
        if (video.readyState >= 2) for (const text of await detect()) {
          const now = Date.now();
          if (text === last && now - lastAt < 2500) { lastAt = now; continue; } // still the same ticket in view: once is enough
          last = text; lastAt = now; onCode(text);
        }
      } catch (e) {}
      if (live) timer = setTimeout(tick, 120);
    };
    tick();
    return () => { live = false; clearTimeout(timer); stream.getTracks().forEach((t) => t.stop()); video.srcObject = null; };
  }

  window.Checkin = { codeOf, parse, ticket, keep, show, draw, scanner };
})();
