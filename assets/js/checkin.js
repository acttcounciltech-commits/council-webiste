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

  // the ticket as one picture to keep in the phone's gallery
  async function picture(ev, t, when) {
    const W = 720, H = 1200, c = document.createElement("canvas"), g = c.getContext("2d"); // trimmed to fit at the end
    c.width = W; c.height = H;
    g.fillStyle = "#faf7f2"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#c2410c"; g.fillRect(0, 0, W, 10);
    const font = (w, s) => `${w} ${s}px Inter, system-ui, sans-serif`;
    const wrap = (text, x, y, max, lh) => { const words = String(text).split(/\s+/); let line = ""; for (const w of words) { const t2 = line ? line + " " + w : w; if (g.measureText(t2).width > max && line) { g.fillText(line, x, y); y += lh; line = w; } else line = t2; } g.fillText(line, x, y); return y; };
    g.textAlign = "center";
    g.fillStyle = "#7a6f62"; g.font = font(500, 22); g.fillText("CEC ACTT Council · Entry ticket", W / 2, 64);
    g.fillStyle = "#16120e"; g.font = font(600, 38); let y = wrap(ev.title, W / 2, 120, W - 96, 46);
    g.fillStyle = "#5e554a"; g.font = font(400, 24); y = wrap(when, W / 2, y + 42, W - 96, 32);
    const q = await draw(document.createElement("canvas"), codeOf(t.id), 440);
    const qs = 440; g.drawImage(q, (W - qs) / 2, y + 36, qs, qs); y += 36 + qs;
    g.fillStyle = "#16120e"; g.font = font(600, 30); g.fillText(t.name || "", W / 2, y + 56);
    g.fillStyle = "#5e554a"; g.font = font(400, 24); g.fillText([t.roll, t.branch].filter(Boolean).join(" · "), W / 2, y + 94);
    const end = y + 164, out = document.createElement("canvas"); out.width = W; out.height = end;
    g.fillStyle = "#7a6f62"; g.font = font(400, 21); g.fillText("Show this at the door. It works once.", W / 2, end - 40);
    out.getContext("2d").drawImage(c, 0, 0);
    return out;
  }

  // the window a student sees after registering, and again from the event page
  function show(ev, t, opts = {}) {
    const { esc, icon, fmtRange } = UI;
    const when = [fmtRange(ev.start, ev.end), ev.time, ev.venue].filter(Boolean).join(" · ");
    document.getElementById("qr-ticket")?.remove();
    const m = document.createElement("div");
    m.className = "modal open"; m.id = "qr-ticket";
    m.innerHTML = `<div class="modal-box qt-box" role="dialog" aria-modal="true" aria-labelledby="qt-title">
      <div class="head"><div><h2 id="qt-title">${opts.fresh ? "You're registered" : "Your ticket"}</h2><p class="muted small" style="margin-top:4px">${esc(ev.title)}</p></div>
        <button class="icon-btn" type="button" data-x aria-label="Close">${icon("x")}</button></div>
      <div class="qt-card">
        <canvas class="qt-qr" role="img" aria-label="QR code for your entry"></canvas>
        <p class="qt-name">${esc(t.name || "")}</p>
        <p class="qt-meta">${esc([t.roll, t.branch].filter(Boolean).join(" · "))}</p>
        <p class="qt-meta">${esc(when)}</p>
      </div>
      <p class="qt-how">Show this QR code at the door. It stays on this page, and you can save it as a picture too.</p>
      <div class="m-actions"><button class="btn btn-outline" type="button" data-x>Close</button><button class="btn btn-primary" type="button" data-save>${icon("image")} Save as picture</button></div>
    </div>`;
    document.body.appendChild(m);
    document.body.style.overflow = "hidden";
    const back = document.activeElement;
    const close = () => { m.remove(); document.body.style.overflow = ""; removeEventListener("keydown", esc2); back?.focus?.(); };
    const esc2 = (e) => { if (e.key === "Escape") close(); };
    addEventListener("keydown", esc2);
    m.addEventListener("click", (e) => { if (e.target === m || e.target.closest("[data-x]")) close(); });
    const cv = m.querySelector(".qt-qr");
    draw(cv, codeOf(t.id), 360).catch(() => { cv.replaceWith(Object.assign(document.createElement("p"), { className: "qt-how", textContent: "The QR code could not load. Check the internet and open this again. At the door you can also give your roll number." })); });
    m.querySelector("[data-save]").onclick = async (e) => {
      const b = e.currentTarget; b.disabled = true;
      try {
        const c = await picture(ev, t, when);
        const blob = await new Promise((r) => c.toBlob(r, "image/png"));
        const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `${ev.slug}-ticket.png`;
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      } catch (err) { UI.toast("Couldn't save the picture. Take a screenshot instead."); }
      b.disabled = false;
    };
    setTimeout(() => m.querySelector("[data-save]").focus(), 60);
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
