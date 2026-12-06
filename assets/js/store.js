/* Keeps all site content in one place and reads/writes through either:
   1. Supabase (when window.CEC_BACKEND = { url, anonKey } is set in assets/js/config.js)
   2. Browser localStorage (demo fallback when CEC_BACKEND is null)

   Public student pages use only lightweight REST fetch() calls (zero Auth/SDK scripts loaded);
   only admin.html loads the pinned local Supabase Auth/Storage/Realtime SDK. */

window.Store = (function () {
  const KEY = "cec-demo:";
  const CACHE_KEY = "cec-cache:bundle";
  const clone = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));

  const SECTIONS = {
    site: "Site settings, hero photos and social links",
    about: "About page text",
    mission: "Vision, mission and objectives",
    councils: "Councils and their heads",
    leaders: "Council leader profiles",
    bearers: "Office bearers by year",
    faculty: "Faculty advisors",
    events: "Events",
    notices: "Notices",
    popups: "Pop-up announcements on the Home page",
    posts: "Blog posts",
    gallery: "Gallery photos",
    guide: "Student's guide links and documents",
    opportunities: "Opportunities",
    projects: "Student projects",
    achievements: "Student achievements",
    testimonials: "Student voices",
    faqs: "Help desk questions and answers",
    volunteerRoles: "Volunteer roles",
    feedbackPositions: "Who students can send feedback to",
    feedback: "Inbox: feedback, questions, ideas, registrations and join requests"
  };
  const EDITABLE = Object.keys(SECTIONS);
  const PUBLIC_KEYS = [...EDITABLE.filter((n) => n !== "feedback"), "fests"];
  const ORIGINAL = clone(SEED);

  const cfg = window.CEC_BACKEND;
  const hasSupabase = !!(
    cfg && typeof cfg.url === "string" && typeof cfg.anonKey === "string" &&
    /^https?:\/\//i.test(cfg.url.trim()) && cfg.anonKey.trim() &&
    !/YOUR_PROJECT_REF|YOUR_SUPABASE/i.test(cfg.url + cfg.anonKey)
  );
  const mode = hasSupabase ? "supabase" : "demo";
  const baseUrl = hasSupabase ? cfg.url.trim().replace(/\/+$/, "") : "";
  const anonKey = hasSupabase ? cfg.anonKey.trim() : "";
  const isAdminPage = /\/admin\.html$/i.test(location.pathname) || /(^|\/)admin$/i.test(location.pathname);

  let _pendingPasswordSetup = null;
  if (hasSupabase && isAdminPage) {
    try {
      const h = new URLSearchParams((location.hash || "").replace(/^#/, ""));
      const s = new URLSearchParams(location.search || "");
      const t = h.get("type") || s.get("type");
      if (t === "recovery" || t === "invite") _pendingPasswordSetup = t;
    } catch (e) {}
  }

  let _lastError = "";
  let _lastConflict = null;
  // _loadedVersions tracks ONLY the section versions currently matching SEED in this browser.
  // Polling remote metadata updates _remoteMeta ONLY so conflict detection is never masked.
  let _loadedVersions = {};
  let _remoteMeta = {};
  let _sbClient = null;
  let _readyPromise = null;

  const setError = (msg) => { _lastError = msg || ""; return false; };
  const friendlyError = (err) => {
    if (!err) return "";
    const msg = String(err.message || err.error_description || err || "").trim();
    if (/failed to fetch|networkerror|load failed|timeout|not connect|abort/i.test(msg)) {
      return "Could not reach the server. Check your internet connection and try again.";
    }
    return msg || "Something went wrong. Please try again.";
  };
  const emit = (name, detail) => {
    try { document.dispatchEvent(new CustomEvent(name, { detail })); } catch (e) {}
  };
  const readJson = (storage, k) => {
    try { const raw = storage.getItem(k); return raw == null ? null : JSON.parse(raw); } catch (e) { return null; }
  };
  const writeJson = (storage, k, v) => {
    try { storage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; }
  };

  // ---- Synchronous startup hydration before any page script or Palette runs ----
  const demoBackend = {
    read(name) { const raw = localStorage.getItem(KEY + name); return raw == null ? undefined : JSON.parse(raw); },
    write(name, value) { localStorage.setItem(KEY + name, JSON.stringify(value)); },
    remove(name) { localStorage.removeItem(KEY + name); }
  };

  if (mode === "demo") {
    EDITABLE.forEach((n) => {
      try { const v = demoBackend.read(n); if (v !== undefined) SEED[n] = v; } catch (e) {}
    });
    _readyPromise = Promise.resolve(false);
  } else {
    const cached = readJson(localStorage, CACHE_KEY);
    // (a published page carries the content it was built with: SEED._version. An older copy in this browser is ignored.)
    if (cached && cached.data && typeof cached.data === "object" && !(Number(SEED._version) > Number(cached.version))) {
      PUBLIC_KEYS.forEach((k) => { if (cached.data[k] !== undefined) SEED[k] = cached.data[k]; });
      if (cached.data._version != null) SEED._version = cached.data._version;
    }
    SEED.feedback = [];
  }

  // ---- Lightweight REST RPC fetch helper for public anonymous reads & submissions ----
  async function anonRpc(fn, args = {}) {
    const hdrs = { apikey: anonKey, "Content-Type": "application/json" };
    if (!anonKey.startsWith("sb_publishable_")) hdrs.Authorization = "Bearer " + anonKey;
    const ctrl = typeof AbortController === "function" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 12000) : null;
    try {
      const res = await fetch(`${baseUrl}/rest/v1/rpc/${fn}`, {
        method: "POST",
        headers: hdrs,
        body: JSON.stringify(args),
        signal: ctrl ? ctrl.signal : undefined
      });
      const text = await res.text();
      let data = null;
      try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
      if (!res.ok) {
        const msg = (data && (data.message || data.hint || data.details)) || `Request failed (${res.status})`;
        const err = new Error(msg);
        err.code = data && data.code;
        throw err;
      }
      return data;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  // ---- Admin-only pinned local Supabase client (loaded via vendor script on admin.html) ----
  function getAdminClient() {
    if (mode !== "supabase") return null;
    if (_sbClient) return _sbClient;
    if (!window.supabase || typeof window.supabase.createClient !== "function") {
      throw new Error("Admin SDK not loaded on this page.");
    }
    _sbClient = window.supabase.createClient(baseUrl, anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: isAdminPage }
    });
    return _sbClient;
  }

  function applyBundle(data, silent = false) {
    if (!data || typeof data !== "object") return;
    writeJson(localStorage, CACHE_KEY, { version: data._version, data });
    PUBLIC_KEYS.forEach((k) => { if (data[k] !== undefined) SEED[k] = clone(data[k]); });
    if (data._version != null) SEED._version = data._version;
    if (window.Palette) {
      try { Palette.apply(Palette.saved()); Palette.refresh(); } catch (e) {}
    }
    if (!silent) emit("store:updated", { version: data._version });
  }

  async function syncIfStale(force = false) {
    if (mode !== "supabase") return false;
    const cached = readJson(localStorage, CACHE_KEY);
    if (!force) {
      const v = await anonRpc("get_site_version");
      const have = SEED._version != null ? SEED._version : cached && cached.version;
      if (have != null && String(have) === String(v)) return false;
    }
    const bundle = await anonRpc("get_site_bundle");
    if (bundle) {
      applyBundle(bundle);
      return true;
    }
    return false;
  }

  if (mode === "supabase") {
    _readyPromise = syncIfStale(false).catch(() => false);
  }

  // Launch pictures for the events (made for the site's launch, until the council has its own photos of each event).
  // An event still showing its first college photo, or none, shows its launch picture. A photo chosen or uploaded in Admin always wins.
  const P0 = "assets/img/photos/", LAUNCH = {
    "coding-marathon": "computer-lab.jpg", "git-github-workshop": "computer-lab.jpg", "nss-blood-donation": "awareness-3.jpg",
    "genai-masterclass": "guest-lecture.jpg", "sankranti-celebrations": "", "inter-department-cricket": "", "ideathon-2027": "",
    "sports-day-2026": "sports-day-1.jpg", "teachers-day-2026": "teachers-day-1.jpg", "sih-2026-internal-hackathon": "hackathon-3.jpg", "engineers-day-2026": "engineers-day-3.jpg"
  };
  const launchPic = (e) => {
    const was = e && Object.prototype.hasOwnProperty.call(LAUNCH, e.slug) ? LAUNCH[e.slug] : null;
    return was !== null && (e.image || "") === (was && P0 + was) ? { ...e, image: P0 + "event-" + e.slug + ".jpg" } : e;
  };
  // The same for the blog stories: a story whose first photo is still the one it started with gets its launch cover in front.
  // Its other photos stay. Once Admin changes the story's first photo, the story shows that instead.
  const BLOG = {
    "start-with-ai-in-second-year": "computer-lab.jpg", "my-first-hackathon": "hackathon-5.jpg", "free-tools-for-students": "students.jpg",
    "core-jobs-after-engineers-day": "engineers-day-2.jpg", "engineers-day-2026": "engineers-day-1.jpg", "sih-2026-internal-hackathon-in-photos": "hackathon-1.jpg",
    "teachers-day-2026": "teachers-day-1.jpg", "sports-day-2026": "sports-day-1.jpg", "awareness-campaign-2026": "awareness-1.jpg"
  };
  const blogPic = (p) => {
    const was = p && Object.prototype.hasOwnProperty.call(BLOG, p.slug) ? BLOG[p.slug] : null, ph = (p && p.photos) || [];
    return was && ph[0] && ph[0].src === P0 + was ? { ...p, photos: [{ src: P0 + "blog-" + p.slug + ".jpg", caption: p.title }, ...ph] } : p;
  };
  // And for the Home slideshow: a slide still showing its first college photo shows its launch picture. A photo changed in Admin wins.
  const HOME = {
    [P0 + "hero-1.jpg"]: "home-sih-hackathon.jpg", [P0 + "hero-5.jpg"]: "home-students.jpg", [P0 + "hero-2.jpg"]: "home-engineers-day.jpg",
    [P0 + "hero-3.jpg"]: "home-audience.jpg", [P0 + "hero-4.jpg"]: "home-teachers-day.jpg"
  };
  const get = (name) => {
    const v = clone(SEED[name]);
    if (!Array.isArray(v)) return v;
    return name === "events" ? v.map(launchPic) : name === "posts" ? v.map(blogPic) : v;
  };

  function parseConflict(err) {
    const msg = String((err && err.message) || "");
    if (!msg.startsWith("CONFLICT|")) return null;
    const parts = msg.split("|");
    // Format from save_section: CONFLICT|by|ver|at; from save_sections: CONFLICT|section|by|ver|at
    if (parts.length >= 5) {
      return { section: parts[1], by: parts[2] || "Another admin", version: Number(parts[3]) || 0, updatedAt: parts[4] || "" };
    }
    return { by: parts[1] || "Another admin", version: Number(parts[2]) || 0, updatedAt: parts[3] || "" };
  }

  function commitSectionMeta(name, metaRow) {
    if (!metaRow || metaRow.version == null) return;
    const entry = {
      version: Number(metaRow.version),
      updated_at: metaRow.updated_at,
      updated_by: metaRow.updated_by,
      updated_by_name: metaRow.updated_by_name
    };
    _loadedVersions[name] = entry.version;
    _remoteMeta[name] = entry;
  }

  function updateLocalCache(updatedNames, siteVer) {
    if (siteVer != null) SEED._version = siteVer;
    const cached = readJson(localStorage, CACHE_KEY) || { version: SEED._version || 1, data: {} };
    updatedNames.forEach((n) => {
      if (n !== "feedback") cached.data[n] = clone(SEED[n]);
    });
    if (SEED._version != null) { cached.version = SEED._version; cached.data._version = SEED._version; }
    writeJson(localStorage, CACHE_KEY, cached);
    if (updatedNames.includes("site") && window.Palette) {
      try { Palette.apply(Palette.saved()); Palette.refresh(); } catch (e) {}
    }
  }

  function set(name, value, opts = {}) {
    if (!EDITABLE.includes(name)) throw new Error(name + " is not editable");
    _lastError = "";
    _lastConflict = null;
    if (mode === "demo") {
      try { demoBackend.write(name, value); SEED[name] = clone(value); return true; }
      catch (e) { setError("This browser's storage is full or turned off. Try fewer or smaller photos."); alert("Could not save: " + _lastError); return false; }
    }
    return (async () => {
      emit("store:save", { state: "saving", section: name });
      try {
        const sb = getAdminClient();
        let metaRow = null;
        if (name === "feedback") {
          const { error } = await sb.rpc("replace_section", { p_name: name, p_value: value });
          if (error) throw error;
          metaRow = { version: 1, updated_at: new Date().toISOString(), site_version: SEED._version };
        } else {
          const expected = !opts.force && _loadedVersions[name] != null ? Number(_loadedVersions[name]) : null;
          const { data, error } = await sb.rpc("save_section", { p_name: name, p_value: value, p_expected_version: expected });
          if (error) {
            const c = parseConflict(error);
            if (c) {
              _lastConflict = { section: name, ...c };
              _lastError = `${c.by} changed this section after you loaded it. Reload latest content before saving so their changes aren't overwritten.`;
              emit("store:save", { state: "conflict", section: name, conflict: _lastConflict, message: _lastError });
              return false;
            }
            throw error;
          }
          metaRow = data || {};
          commitSectionMeta(name, metaRow);
        }
        SEED[name] = clone(value);
        updateLocalCache([name], metaRow.site_version);
        emit("store:save", { state: "saved", section: name, at: metaRow.updated_at || new Date().toISOString() });
        return true;
      } catch (err) {
        const msg = friendlyError(err);
        setError(msg);
        emit("store:save", { state: "error", section: name, message: msg });
        return false;
      }
    })();
  }

  // Atomic multi-section save (e.g. councils + leaders, site + feedbackPositions, about + mission)
  function setMany(items, opts = {}) {
    _lastError = "";
    _lastConflict = null;
    if (mode === "demo") {
      for (const it of items) { if (!set(it.name, it.value, opts)) return false; }
      return true;
    }
    return (async () => {
      const label = items.map((x) => x.name).join(", ");
      emit("store:save", { state: "saving", section: label });
      try {
        const sb = getAdminClient();
        const payload = items.map((it) => ({
          name: it.name,
          value: it.value,
          expected_version: !opts.force && _loadedVersions[it.name] != null ? Number(_loadedVersions[it.name]) : null
        }));
        const { data, error } = await sb.rpc("save_sections", { p_items: payload });
        if (error) {
          const c = parseConflict(error);
          if (c) {
            _lastConflict = c;
            _lastError = `${c.by} changed ${SECTIONS[c.section] || c.section || "this section"} after you loaded it. Reload latest content before saving.`;
            emit("store:save", { state: "conflict", section: c.section || items[0].name, conflict: _lastConflict, message: _lastError });
            return false;
          }
          throw error;
        }
        let latestSiteVer = SEED._version;
        items.forEach((it) => {
          SEED[it.name] = clone(it.value);
          const m = data && data[it.name];
          if (m) {
            commitSectionMeta(it.name, m);
            if (m.site_version != null) latestSiteVer = m.site_version;
          }
        });
        updateLocalCache(items.map((x) => x.name), latestSiteVer);
        emit("store:save", { state: "saved", section: label, at: new Date().toISOString() });
        return true;
      } catch (err) {
        const msg = friendlyError(err);
        setError(msg);
        emit("store:save", { state: "error", section: label, message: msg });
        return false;
      }
    })();
  }

  function reset(name) {
    if (mode === "demo") {
      (name ? [name] : EDITABLE).forEach((n) => {
        try { demoBackend.remove(n); } catch (e) {}
        SEED[n] = clone(ORIGINAL[n]);
      });
      return true;
    }
    return (async () => {
      const targets = name
        ? (name === "feedback" ? [] : [name])
        : ["councils", ...EDITABLE.filter((n) => n !== "feedback" && n !== "councils")];
      return await setMany(targets.map((n) => ({ name: n, value: clone(ORIGINAL[n]) })), { force: true });
    })();
  }

  const isEdited = (name) => {
    if (mode === "demo") {
      try { return demoBackend.read(name) !== undefined; } catch (e) { return false; }
    }
    if (name === "feedback") return false;
    return JSON.stringify(SEED[name]) !== JSON.stringify(ORIGINAL[name]);
  };

  function orderedImportNames(data) {
    const names = Object.keys(data).filter((n) => EDITABLE.includes(n));
    return [
      ...(names.includes("councils") ? ["councils"] : []),
      ...names.filter((n) => n !== "councils" && n !== "feedback"),
      ...(names.includes("feedback") ? ["feedback"] : [])
    ];
  }

  function exportAll() {
    if (mode === "demo") {
      const data = {};
      EDITABLE.forEach((n) => (data[n] = clone(SEED[n])));
      return { app: "cec-student-council", version: 1, exported: new Date().toISOString(), data };
    }
    return (async () => {
      const [bundle, inboxRows] = await Promise.all([anonRpc("get_site_bundle"), inbox.load()]);
      const data = {};
      EDITABLE.forEach((n) => {
        data[n] = n === "feedback" ? clone(inboxRows || []) : clone((bundle && bundle[n]) ?? SEED[n]);
      });
      return { app: "cec-student-council", version: 1, exported: new Date().toISOString(), data };
    })();
  }

  function importAll(file) {
    const data = file && file.data;
    if (!data || typeof data !== "object") throw new Error("This is not a site backup file.");
    const names = orderedImportNames(data);
    if (!names.length) throw new Error("The backup has no site content in it.");
    if (mode === "demo") {
      for (const n of names) if (!set(n, data[n])) return 0;
      return names.length;
    }
    return (async () => {
      const pubNames = names.filter((n) => n !== "feedback");
      if (pubNames.length) {
        if (!(await setMany(pubNames.map((n) => ({ name: n, value: data[n] })), { force: true }))) {
          throw new Error(_lastError || "Could not restore site content");
        }
      }
      if (names.includes("feedback")) {
        if (!(await set("feedback", data.feedback, { force: true }))) {
          throw new Error(_lastError || "Could not restore inbox messages");
        }
      }
      await inbox.load().catch(() => {});
      return names.length;
    })();
  }

  // syncLoadedMeta=true ONLY when SEED was just synced from server; focus polls pass syncLoadedMeta=false!
  async function loadMeta(syncLoadedMeta = true) {
    if (mode !== "supabase") return {};
    const sb = getAdminClient();
    const { data, error } = await sb.rpc("get_section_meta");
    if (!error && data && typeof data === "object") {
      _remoteMeta = data;
      if (syncLoadedMeta) {
        Object.entries(data).forEach(([k, m]) => {
          if (m && m.version != null) _loadedVersions[k] = Number(m.version);
        });
      }
    }
    return { ..._remoteMeta };
  }

  async function eventRegCounts() {
    if (mode === "demo") {
      const out = {};
      const evs = SEED.events || [];
      (SEED.feedback || []).filter((f) => f.type === "Registration").forEach((f) => {
        const slug = f.eventSlug || (evs.find((e) => e.title === f.event) || {}).slug;
        if (slug) out[slug] = (out[slug] || 0) + 1;
      });
      return out;
    }
    try { return (await anonRpc("get_event_reg_counts")) || {}; } catch (e) { return {}; }
  }

  // Visitor count. Does nothing until the counter is set up in Supabase.
  function countView(path) { if (mode === "supabase") anonRpc("count_view", { p_path: path }).catch(() => {}); }
  async function viewStats(days) {
    const sb = mode === "supabase" && getAdminClient();
    if (!sb) return null;
    const { data, error } = await sb.rpc("get_view_stats", { p_days: days || 30 });
    return error ? null : data;
  }

  let _lastSentId = "";
  function send(msg) {
    _lastError = "";
    const trap = [...document.querySelectorAll('input[name="cec_extra"]')].map((i) => i.value).find(Boolean);
    _lastSentId = "";
    if (mode === "demo") {
      const list = get("feedback") || [];
      const id = "f" + Date.now() + Math.random().toString(36).slice(2, 8);
      list.unshift({ id, date: todayStr(), ...msg });
      _lastSentId = id;
      return set("feedback", list);
    }
    return (async () => {
      try {
        const id = await anonRpc("submit_message", { p: trap ? { ...msg, website: trap } : msg });
        _lastSentId = typeof id === "string" && id !== "ok" ? id : ""; // the registration's own code, used for its QR ticket
        return true;
      } catch (err) {
        setError(friendlyError(err));
        return false;
      }
    })();
  }

  const inbox = {
    async load() {
      if (mode === "demo") return get("feedback") || [];
      const sb = getAdminClient();
      const { data, error } = await sb.rpc("get_inbox");
      if (error) throw new Error(friendlyError(error));
      SEED.feedback = Array.isArray(data) ? data : [];
      return clone(SEED.feedback);
    },
    async setDone(id, done) {
      _lastError = "";
      if (mode === "demo") {
        const list = get("feedback") || [];
        const f = list.find((x) => x.id === id);
        if (!f) return false;
        f.done = !!done;
        return set("feedback", list);
      }
      try {
        const sb = getAdminClient();
        const { error } = await sb.from("messages").update({ done: !!done }).eq("id", id);
        if (error) { setError(friendlyError(error)); return false; }
        const f = (SEED.feedback || []).find((x) => x.id === id);
        if (f) f.done = !!done;
        return true;
      } catch (err) {
        return setError(friendlyError(err));
      }
    },
    // QR check-in at the door: saves (or clears) the time a registered student arrived.
    // Returns "ok", "already" (someone checked them in a moment ago) or "" when it failed.
    async setCheckin(id, on) {
      _lastError = "";
      const at = on ? new Date().toISOString() : null;
      if (mode === "demo") {
        const list = get("feedback") || [];
        const f = list.find((x) => x.id === id);
        if (!f) return setError("That registration was not found."), "";
        if (on && f.checkedIn) return "already";
        if (at) f.checkedIn = at; else delete f.checkedIn;
        return set("feedback", list) ? "ok" : "";
      }
      try {
        const sb = getAdminClient();
        const { data: row, error: e1 } = await sb.from("messages").select("extra").eq("id", id).maybeSingle();
        if (e1) { setError(friendlyError(e1)); return ""; }
        if (!row) { setError("That registration was not found."); return ""; }
        const extra = { ...(row.extra || {}) };
        if (on && extra.checkedIn) return "already";
        if (at) extra.checkedIn = at; else delete extra.checkedIn;
        let q = sb.from("messages").update({ extra }).eq("id", id);
        if (on) q = q.is("extra->>checkedIn", null); // two phones scanning the same code: only the first counts
        const { data, error } = await q.select("id");
        if (error) { setError(friendlyError(error)); return ""; }
        if (on && (!data || !data.length)) return "already";
        const f = (SEED.feedback || []).find((x) => x.id === id);
        if (f) { if (at) f.checkedIn = at; else delete f.checkedIn; }
        return "ok";
      } catch (err) {
        setError(friendlyError(err)); return "";
      }
    },
    async remove(id) {
      _lastError = "";
      if (mode === "demo") {
        return set("feedback", (get("feedback") || []).filter((f) => f.id !== id));
      }
      try {
        const sb = getAdminClient();
        const { error } = await sb.from("messages").delete().eq("id", id);
        if (error) { setError(friendlyError(error)); return false; }
        SEED.feedback = (SEED.feedback || []).filter((f) => f.id !== id);
        return true;
      } catch (err) {
        return setError(friendlyError(err));
      }
    },
    async subscribe(onChange) {
      if (mode !== "supabase") return () => {};
      const sb = getAdminClient();
      const ch = sb.channel("cec-inbox-live")
        .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, (payload) => {
          try { onChange(payload); } catch (e) {}
        })
        .subscribe();
      return () => { try { sb.removeChannel(ch); } catch (e) {} };
    }
  };

  async function history(section = null) {
    if (mode !== "supabase") return [];
    const sb = getAdminClient();
    const { data, error } = await sb.rpc("get_section_history", { p_name: section });
    if (error) throw new Error(friendlyError(error));
    return Array.isArray(data) ? data : [];
  }

  async function restore(historyId) {
    _lastError = "";
    if (mode !== "supabase") return false;
    try {
      const sb = getAdminClient();
      const { data, error } = await sb.rpc("restore_section_version", { p_history_id: Number(historyId) });
      if (error) throw error;
      if (data && data.section) commitSectionMeta(data.section, data);
      await syncIfStale(true);
      return true;
    } catch (err) {
      return setError(friendlyError(err));
    }
  }

  async function upload(blob, folder = "gallery", nameHint = "photo") {
    _lastError = "";
    if (mode !== "supabase" || !blob) return null;
    try {
      const sb = getAdminClient();
      const safeFolder = String(folder || "gallery").replace(/[^a-z0-9_-]/gi, "").toLowerCase() || "gallery";
      const safeName = String(nameHint || "photo").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "photo";
      const ext = blob.type === "image/png" ? "png" : blob.type === "image/webp" ? "webp" : blob.type === "application/pdf" ? "pdf" : "jpg";
      const path = `${safeFolder}/${safeName}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.${ext}`;
      const { error } = await sb.storage.from("media").upload(path, blob, {
        contentType: blob.type || "image/jpeg",
        cacheControl: "31536000",
        upsert: false
      });
      if (error) { setError(friendlyError(error)); return null; }
      const { data } = sb.storage.from("media").getPublicUrl(path);
      return data && data.publicUrl ? data.publicUrl : null;
    } catch (err) {
      setError(friendlyError(err));
      return null;
    }
  }

  const storage = {
    async listAll() {
      if (mode !== "supabase") return [];
      const sb = getAdminClient();
      const folders = ["events", "posts", "gallery", "hero", "pages", "popups", "people", "docs", ""];
      const files = [];
      for (const f of folders) {
        const { data, error } = await sb.storage.from("media").list(f, { limit: 1000 });
        if (error || !Array.isArray(data)) continue;
        for (const item of data) {
          if (!item || !item.id || item.name === ".emptyFolderPlaceholder") continue;
          const path = f ? `${f}/${item.name}` : item.name;
          const { data: pub } = sb.storage.from("media").getPublicUrl(path);
          files.push({
            path,
            url: pub && pub.publicUrl ? pub.publicUrl : "",
            size: item.metadata && item.metadata.size,
            created_at: item.created_at
          });
        }
      }
      return files;
    },
    async remove(paths) {
      if (mode !== "supabase" || !paths || !paths.length) return true;
      try {
        const sb = getAdminClient();
        const { error } = await sb.storage.from("media").remove(paths);
        if (error) { setError(friendlyError(error)); return false; }
        return true;
      } catch (err) {
        return setError(friendlyError(err));
      }
    }
  };

  // Two-step sign-in: after the password, an admin who set up an authenticator app types its 6-digit code.
  // Until then the session is "aal1" and the database treats it as not an admin (see is_admin() in
  // supabase/migrations/20261206000001_two_step_login.sql), so a stolen password alone opens nothing.
  async function needsCode(sb) {
    try {
      const { data, error } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
      return !error && !!data && data.nextLevel === "aal2" && data.currentLevel !== "aal2";
    } catch (e) { return false; }
  }
  const mfa = {
    // the authenticator apps this admin has set up (only finished ones)
    async factors() {
      if (mode !== "supabase") return [];
      const { data, error } = await getAdminClient().auth.mfa.listFactors();
      if (error) throw new Error(friendlyError(error));
      return (data && data.totp) || [];
    },
    // step 1 of setting up: a QR code (an SVG picture as a data: address) and the same key as text
    async start() {
      if (mode !== "supabase") return { ok: false, error: "Two-step sign-in needs the real database." };
      try {
        const sb = getAdminClient();
        const { data: list } = await sb.auth.mfa.listFactors();
        // a setup that was started but never finished blocks a new one, so clear it first
        for (const f of (list && list.all) || []) if (f.factor_type === "totp" && f.status !== "verified") await sb.auth.mfa.unenroll({ factorId: f.id }).catch(() => {});
        const { data, error } = await sb.auth.mfa.enroll({ factorType: "totp", friendlyName: "Authenticator app " + new Date().toISOString().slice(0, 10) });
        if (error) return { ok: false, error: friendlyError(error) };
        return { ok: true, factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret };
      } catch (err) { return { ok: false, error: friendlyError(err) }; }
    },
    // step 2 of setting up, and every sign-in after it: check a 6-digit code
    async verify(code, factorId) {
      if (mode !== "supabase") return { ok: false, error: "Two-step sign-in needs the real database." };
      try {
        const sb = getAdminClient();
        let id = factorId;
        if (!id) { const f = await mfa.factors(); id = f[0] && f[0].id; }
        if (!id) return { ok: false, error: "No authenticator app is set up for this account." };
        const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: id, code: String(code || "").replace(/\s+/g, "") });
        if (error) return { ok: false, error: /invalid|expired/i.test(error.message) ? "That code is wrong or has expired. Type the newest code from the app." : friendlyError(error) };
        return { ok: true };
      } catch (err) { return { ok: false, error: friendlyError(err) }; }
    },
    // remove an authenticator app (the database asks for a fresh code first: the session must be aal2)
    async remove(factorId) {
      if (mode !== "supabase") return { ok: false, error: "Two-step sign-in needs the real database." };
      try {
        const { error } = await getAdminClient().auth.mfa.unenroll({ factorId });
        if (error) return { ok: false, error: friendlyError(error) };
        return { ok: true };
      } catch (err) { return { ok: false, error: friendlyError(err) }; }
    }
  };

  const auth = {
    mfa,
    pendingPasswordSetup: () => _pendingPasswordSetup,
    clearPendingPasswordSetup: () => { _pendingPasswordSetup = null; },
    async status() {
      if (mode === "demo") {
        const ok = sessionStorage.getItem("cec-demo:admin") === "1";
        return { mode, signedIn: ok, isAdmin: ok, admin: ok ? { display_name: "Demo Admin", role: "owner", email: "" } : null, session: null };
      }
      try {
        const sb = getAdminClient();
        const { data: { session }, error } = await sb.auth.getSession();
        if (error) return { mode, signedIn: false, isAdmin: false, admin: null, session: null, error: friendlyError(error) };
        if (!session) return { mode, signedIn: false, isAdmin: false, admin: null, session: null };
        const { data: admin, error: aErr } = await sb.rpc("get_my_admin");
        if (aErr) return { mode, signedIn: true, isAdmin: false, admin: null, session, error: friendlyError(aErr) };
        return { mode, signedIn: true, isAdmin: !!admin, admin: admin || null, session, needsCode: await needsCode(sb) };
      } catch (err) {
        return { mode, signedIn: false, isAdmin: false, admin: null, session: null, error: friendlyError(err) };
      }
    },
    async signIn(email, password) {
      _lastError = "";
      if (mode === "demo") {
        sessionStorage.setItem("cec-demo:admin", "1");
        return { ok: true, admin: { display_name: "Demo Admin", role: "owner", email: "" } };
      }
      try {
        const sb = getAdminClient();
        const { data, error } = await sb.auth.signInWithPassword({ email: String(email || "").trim(), password });
        if (error) return { ok: false, error: /invalid login/i.test(error.message) ? "Wrong email or password." : friendlyError(error) };
        const { data: admin, error: aErr } = await sb.rpc("get_my_admin");
        if (aErr) return { ok: false, error: friendlyError(aErr) };
        if (!admin) {
          await sb.auth.signOut().catch(() => {});
          return { ok: false, error: "This account is not listed as a council admin. Ask a council owner to grant access." };
        }
        return { ok: true, admin, session: data.session, needsCode: await needsCode(sb) };
      } catch (err) {
        return { ok: false, error: friendlyError(err) };
      }
    },
    async signOut() {
      _pendingPasswordSetup = null;
      if (mode === "demo") { sessionStorage.removeItem("cec-demo:admin"); return true; }
      SEED.feedback = [];
      try { const sb = getAdminClient(); await sb.auth.signOut(); } catch (e) {}
      return true;
    },
    async resetPassword(email) {
      if (mode !== "supabase") return { ok: false, error: "Password reset emails are available with Supabase." };
      try {
        const sb = getAdminClient();
        const redirectTo = location.origin + location.pathname;
        const { error } = await sb.auth.resetPasswordForEmail(String(email || "").trim(), { redirectTo });
        if (error) return { ok: false, error: friendlyError(error) };
        return { ok: true };
      } catch (err) {
        return { ok: false, error: friendlyError(err) };
      }
    },
    async updatePassword(newPassword) {
      if (mode !== "supabase") return { ok: false, error: "Not available in demo mode." };
      try {
        const sb = getAdminClient();
        const { error } = await sb.auth.updateUser({ password: newPassword });
        if (error) return { ok: false, error: friendlyError(error) };
        _pendingPasswordSetup = null;
        return { ok: true };
      } catch (err) {
        return { ok: false, error: friendlyError(err) };
      }
    },
    onChange(fn) {
      if (mode !== "supabase") return () => {};
      try {
        const sb = getAdminClient();
        const { data } = sb.auth.onAuthStateChange((event, session) => {
          if (event === "PASSWORD_RECOVERY") _pendingPasswordSetup = "recovery";
          fn(event, session);
        });
        return () => { try { data && data.subscription && data.subscription.unsubscribe(); } catch (e) {} };
      } catch (e) {
        return () => {};
      }
    }
  };

  const admins = {
    async list() {
      if (mode !== "supabase") return [];
      const sb = getAdminClient();
      const { data, error } = await sb.rpc("get_admins");
      if (error) throw new Error(friendlyError(error));
      return Array.isArray(data) ? data : [];
    },
    async add(email, displayName, role = "editor") {
      if (mode !== "supabase") return { ok: false, error: "Requires Supabase." };
      try {
        const sb = getAdminClient();
        const { data, error } = await sb.rpc("add_admin_by_email", {
          p_email: String(email || "").trim(),
          p_display_name: String(displayName || "").trim(),
          p_role: role
        });
        if (error) return { ok: false, error: friendlyError(error) };
        return { ok: true, data };
      } catch (err) {
        return { ok: false, error: friendlyError(err) };
      }
    },
    async setRole(userId, role) {
      if (mode !== "supabase") return { ok: false, error: "Requires Supabase." };
      try {
        const sb = getAdminClient();
        const { error } = await sb.rpc("update_admin_role", { p_user_id: userId, p_role: role });
        if (error) return { ok: false, error: friendlyError(error) };
        return { ok: true };
      } catch (err) {
        return { ok: false, error: friendlyError(err) };
      }
    },
    async remove(userId) {
      if (mode !== "supabase") return { ok: false, error: "Requires Supabase." };
      try {
        const sb = getAdminClient();
        const { error } = await sb.rpc("remove_admin", { p_user_id: userId });
        if (error) return { ok: false, error: friendlyError(error) };
        return { ok: true };
      } catch (err) {
        return { ok: false, error: friendlyError(err) };
      }
    }
  };

  const byStart = (a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0);
  const todayStr = () => {
    const t = new Date();
    return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
  };

  return {
    SECTIONS, mode, get ready() { return _readyPromise; },
    get, set, setMany, reset, isEdited, exportAll, importAll,
    sync: () => syncIfStale(true),
    lastError: () => _lastError,
    lastSentId: () => _lastSentId,
    lastConflict: () => _lastConflict,
    loadedVersions: () => ({ ..._loadedVersions }),
    meta: () => ({ ..._remoteMeta }),
    loadMeta,
    history, restore,
    inbox, upload, storage, auth, admins, eventRegCounts, countView, viewStats,
    site: () => SEED.site,
    homeSlides: () => ((SEED.site && SEED.site.heroSlides) || []).map((s) => (s && HOME[s.src] ? { ...s, src: P0 + HOME[s.src] } : s)),
    events: () => get("events").sort(byStart),
    upcomingEvents: () => { const t = todayStr(); return get("events").filter((e) => (e.end || e.start) >= t).sort(byStart); },
    pastEvents: () => { const t = todayStr(); return get("events").filter((e) => (e.end || e.start) < t).sort(byStart).reverse(); },
    notices: () => get("notices").sort((a, b) => (b.pinned - a.pinned) || (a.date < b.date ? 1 : -1)),
    posts: () => get("posts").sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)),
    findEvent: (slug) => get("events").find((e) => e.slug === slug),
    findPost: (slug) => get("posts").find((p) => p.slug === slug),
    opportunities: () => {
      const t = todayStr();
      return get("opportunities")
        .filter((o) => !o.deadline || o.deadline >= t)
        .sort((a, b) => (!a.deadline - !b.deadline) || (a.deadline < b.deadline ? -1 : a.deadline > b.deadline ? 1 : 0));
    },
    send,
    todayStr
  };
})();
