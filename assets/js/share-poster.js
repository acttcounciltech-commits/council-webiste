/* Share an event or story as a poster: the tall picture made by tools/share_previews.py plus a ready caption with the link.
   Phones: the share sheet sends both, so WhatsApp gets the picture with the caption under it.
   Computers (or a phone that cannot share files): a small window to download the poster and copy the caption. */
(function () {
  const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const DL = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>';
  const COPY = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
  const SEND = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/></svg>';
  const key = (kind, x) => (kind === "event" ? "event-" : "story-") + x.slug;
  const posterOf = (kind, x) => (window.SHARE && SHARE.poster && SHARE.poster[key(kind, x)]) || "";
  const linkOf = (kind, x) => new URL((kind === "event" ? "event?slug=" : "post?slug=") + encodeURIComponent(x.slug), location.href).href;
  const day = (s) => { const [y, m, d] = s.split("-").map(Number); return `${WD[new Date(y, m - 1, d).getDay()]}, ${UI.fmtDate(s)}`; };

  function caption(kind, x) {
    const link = linkOf(kind, x), lines = [`*${x.title}*`];
    if (kind === "event") {
      const when = !x.end || x.end === x.start ? day(x.start) : UI.fmtRange(x.start, x.end);
      lines.push(`🗓️ ${when}${x.time ? " · " + x.time : ""}`);
      if (x.venue) lines.push(`📍 ${x.venue}`);
      if (x.summary) lines.push("", x.summary);
      const [st, words] = UI.regStatus(x);
      lines.push("");
      if (st === "open") lines.push(`✅ ${words}`, `👉 Register: ${link}`);
      else if (st === "ask") lines.push(`✋ ${words}`, `👉 Details: ${link}`);
      else lines.push(`👉 Details: ${link}`);
    } else {
      if (x.excerpt) lines.push(x.excerpt);
      lines.push("", `📖 Read the story: ${link}`);
    }
    lines.push("", "— CEC ACTT Council, Chaitanya Engineering College");
    return lines.join("\n");
  }

  // the picture is fetched early, so the share sheet opens straight away when the button is pressed
  const ready = {};
  function prepare(kind, x) {
    const src = posterOf(kind, x);
    if (src && !ready[src]) ready[src] = fetch(src).then((r) => (r.ok ? r.blob() : null)).catch(() => null);
    return ready[src] || Promise.resolve(null);
  }

  async function share(kind, x) {
    const src = posterOf(kind, x), text = caption(kind, x), phone = matchMedia("(pointer: coarse)").matches;
    if (phone && navigator.share) {
      try {
        const blob = src ? await prepare(kind, x) : null;
        const file = blob && new File([blob], `${x.slug}-poster.jpg`, { type: "image/jpeg" });
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text }); return; }
        if (!src) { await navigator.share({ text }); return; }
      } catch (err) { if (err.name === "AbortError") return; }
    }
    open(kind, x, src, text);
  }

  // the small share box: the poster and title on top, then four plain choices
  const ICON = {
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
    chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
  };
  const svg = (d) => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  function open(kind, x, src, text) {
    document.getElementById("sp-dlg")?.remove();
    const sl = window.shareLink && shareLink(kind === "event" ? "event" : "story", x.slug), link = sl && sl !== location.href ? sl : linkOf(kind, x); // the share page carries the preview card
    const sub = kind === "event" ? [!x.end || x.end === x.start ? day(x.start) : UI.fmtRange(x.start, x.end), x.venue].filter(Boolean).join(" · ") : ["Story", x.date && UI.fmtDate(x.date)].filter(Boolean).join(" · ");
    const opt = (tag, attrs, ic, label) => `<${tag} class="sp-opt" ${attrs}><span class="sp-ic">${svg(ic)}</span><span class="sp-l">${label}</span></${tag}>`;
    const d = document.createElement("dialog");
    d.id = "sp-dlg"; d.className = "sp-dlg"; d.setAttribute("aria-labelledby", "sp-h");
    d.innerHTML = `<div class="sp-in">
      <div class="sp-head"><h2 id="sp-h">Share</h2><button class="icon-btn" type="button" data-sp="close" aria-label="Close">${UI.icon("x")}</button></div>
      <div class="sp-card">${src ? `<img class="sp-img" src="${UI.esc(src)}" alt="" width="1080" height="1350">` : ""}
        <div class="sp-meta"><strong>${UI.esc(x.title)}</strong><span>${UI.esc(sub)}</span></div></div>
      <div class="sp-opts">
        ${opt("a", `href="https://wa.me/?text=${encodeURIComponent(text)}" target="_blank" rel="noopener"`, ICON.chat, "WhatsApp")}
        ${opt("button", 'type="button" data-sp="link"', ICON.link, "Copy link")}
        ${src ? opt("a", `href="${UI.esc(src)}" download="${UI.esc(x.slug)}-poster.jpg"`, DL.replace(/^<svg[^>]*>|<\/svg>$/g, ""), "Save poster") : ""}
        ${opt("button", 'type="button" data-sp="text"', COPY.replace(/^<svg[^>]*>|<\/svg>$/g, ""), "Copy text")}
      </div>
      <p class="sp-note" aria-live="polite"></p>
    </div>`;
    document.body.appendChild(d);
    const close = () => { d.close(); d.remove(); };
    d.querySelector('[data-sp="close"]').onclick = close;
    d.addEventListener("click", (e) => { if (e.target === d) close(); });
    d.addEventListener("close", () => d.remove());
    const note = d.querySelector(".sp-note");
    const copy = async (b, value, said) => {
      try { await navigator.clipboard.writeText(value); } catch (err) { const t = document.createElement("textarea"); t.value = value; d.appendChild(t); t.select(); document.execCommand("copy"); t.remove(); }
      const ic = b.querySelector(".sp-ic"), was = ic.innerHTML;
      b.classList.add("done"); ic.innerHTML = svg(ICON.check); note.textContent = said;
      clearTimeout(b._t); b._t = setTimeout(() => { b.classList.remove("done"); ic.innerHTML = was; note.textContent = ""; }, 1800);
    };
    d.querySelector('[data-sp="link"]').onclick = (e) => copy(e.currentTarget, link, "Link copied");
    d.querySelector('[data-sp="text"]').onclick = (e) => copy(e.currentTarget, text, "Text copied, with the link in it");
    d.showModal();
  }

  window.SharePoster = { share, prepare, caption, icon: svg(ICON.share), has: (kind, x) => !!posterOf(kind, x) };
})();
