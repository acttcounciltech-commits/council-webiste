/* Home hero, second style: students walking across the campus.
   Chosen in Admin > Site settings > Hero animation (or the dashboard toggle); the other style is the wave
   in hero-lines.js. Inspired by Skiper UI's "Crowd Canvas" (Skiper 39), which adapts a CodePen by
   Mikhail Zadvorsky using Open Peeps; rebuilt here in plain canvas with students drawn in code
   (backpacks, ID cards on lanyards, books, laptops, phones, chai), so no image or library is needed.
   Tap a student and they wave and say something; tap a dog and it barks and wags. Follows the light / dark theme, pauses when off
   screen, and draws one still frame with "reduce motion". */
(function () {
  const TAU = Math.PI * 2;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[(Math.random() * a.length) | 0];

  // the site's palette: warm skin tones, quiet clothes, one orange (the ID card) on everyone who wears one
  const SKIN = ["#8d5a3b", "#a8714a", "#c48a5c", "#d9a477", "#6f4630", "#b57d55", "#9a6442"];
  const TOPS = ["#f3ede3", "#2f5d8a", "#3f7d4f", "#a8456b", "#7b7266", "#e9dcc8", "#262626", "#c99a3a", "#5b6f8a", "#b4532a", "#f3ede3", "#2f5d8a"];
  const PANTS = ["#2b3a55", "#1f1b16", "#4a4038", "#6b7a8f", "#c9b79c", "#2b3a55"];
  const HAIR = ["#16110d", "#241810", "#33241a", "#1d1712"];
  const BAGS = ["#b4532a", "#2f5d8a", "#3f7d4f", "#1f1b16", "#7b7266", "#a87a2a", "#a8456b"];
  const SAY = ["Hi!", "Canteen?", "Lab at 2", "Exam tomorrow…", "See you at the fest", "Library?", "Bus is late again", "Got the notes?", "Hackathon tonight!", "Good morning!", "Chai break?", "Class cancelled!"];
  const ID = "#e07a45";

  function student() {
    return {
      skin: pick(SKIN), top: pick(TOPS), pants: pick(PANTS), hair: pick(HAIR), bag: pick(BAGS),
      hairStyle: pick(["short", "short", "side", "long", "long", "pony", "bun", "curly", "cap"]),
      topStyle: pick(["tee", "tee", "hoodie", "shirt", "shirt", "kurta"]),
      backpack: Math.random() < 0.62, lanyard: Math.random() < 0.55, glasses: Math.random() < 0.22, phones: Math.random() < 0.12,
      carry: pick(["none", "none", "none", "books", "books", "laptop", "phone", "cup"]), speed: rand(0.75, 1.25),
      shoe: pick(["#1f1b16", "#1f1b16", "#f3ede3", "#f3ede3", "#8a5a3c", "#2f5d8a", "#b4532a"])
    };
  }

  // ---------- one student, drawn in local units: 100 tall, feet at (0, 0), facing +x ----------
  function drawStudent(ctx, s, ph, waving, t, C, ink, LW) {
    const sn = Math.sin(ph);
    // legs first: thigh, shin, then the ankle. The hip sits so the lower foot always touches the ground,
    // which gives the natural up-and-down of a walk (highest when a leg is straight under the body)
    const THIGH = 21, SHIN = 19.5, SOLE = 3.4;
    const legGeo = (side) => {
      const a = 0.42 * sn * side, kb = 0.1 + 0.62 * Math.max(0, Math.cos(ph) * side);
      const kx = Math.sin(a) * THIGH, ky = Math.cos(a) * THIGH;
      return { a, kb, kx, ky, fx: kx + Math.sin(a - kb) * SHIN, fy: ky + Math.cos(a - kb) * SHIN };
    };
    const LB = legGeo(-1), LF = legGeo(1);
    const hipY = -(Math.max(LB.fy, LF.fy) + SOLE), Y = hipY + 44;
    const top = -77 + Y, shY = -73 + Y, hx = 1.5, hy = -87 + Y;
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const outline = () => { ctx.strokeStyle = ink; ctx.lineWidth = LW; ctx.stroke(); };
    const shape = (fill) => { ctx.fillStyle = fill; ctx.fill(); outline(); };
    const limb = (pts, w, fill) => {
      ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
      ctx.strokeStyle = ink; ctx.lineWidth = w + LW * 2; ctx.stroke();
      ctx.strokeStyle = fill; ctx.lineWidth = w; ctx.stroke();
    };
    const dot = (x, y, r, fill) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); shape(fill); };
    const longSleeve = s.topStyle !== "tee";

    function leg(L) {
      const sa = L.a - L.kb, fx = L.fx, fy = hipY + L.fy;
      // trousers stop a little above the ankle, so the hem sits on the shoe instead of poking out under it
      const hx2 = fx - Math.sin(sa) * 3, hy2 = fy - Math.cos(sa) * 3;
      limb([0, hipY, L.kx, hipY + L.ky, hx2, hy2], 8.2, C(s.pants));
      // the shoe: heel, laced top, round toe and a light sole; it rolls heel-to-toe with the step
      const tilt = Math.max(-0.28, Math.min(0.65, -sa * 0.7));
      ctx.save(); ctx.translate(fx, fy); ctx.rotate(tilt);
      ctx.beginPath();
      ctx.moveTo(-4.2, SOLE - 1.2); ctx.lineTo(-4.2, -1.2); ctx.quadraticCurveTo(-4, -2.6, -2, -2.6);
      ctx.lineTo(2.5, -2.4); ctx.quadraticCurveTo(9.4, -1.4, 9.4, SOLE - 1.2); ctx.closePath(); shape(C(s.shoe));
      ctx.beginPath(); ctx.roundRect(-4.6, SOLE - 1.6, 14.4, 1.9, 0.9); shape(C(s.shoe === "#f3ede3" ? "#d9c7ae" : "#f3ede3"));
      ctx.beginPath(); ctx.moveTo(1.2, -2.2); ctx.lineTo(2.6, -0.4); ctx.moveTo(3.4, -2); ctx.lineTo(4.6, -0.2); ctx.strokeStyle = ink; ctx.lineWidth = LW * 0.6; ctx.stroke();
      ctx.restore();
    }
    function arm(side, mode) {
      const sx = side > 0 ? 1.5 : -0.5;
      let a = -0.45 * sn * side, fa = a + 0.35;
      if (mode === "wave") { a = 2.45; fa = 2.95 + 0.45 * Math.sin(t * 12); }
      else if (mode === "waveFar") { a = 2.3; fa = 2.85 + 0.45 * Math.sin(t * 12); }
      else if (mode === "books" || mode === "cup") { a = 0.2; fa = 1.5; }
      else if (mode === "laptop") { a = 0.1; fa = 1.35; }
      else if (mode === "phone") { a = 0.25; fa = 2.55; }
      const ex = sx + Math.sin(a) * 14, ey = shY + Math.cos(a) * 14, hx2 = ex + Math.sin(fa) * 13, hy2 = ey + Math.cos(fa) * 13;
      return { draw() {
        if (longSleeve) limb([sx, shY, ex, ey, hx2, hy2], 6.5, C(s.top));
        else { limb([sx, shY, ex, ey], 7, C(s.top)); limb([ex, ey, hx2, hy2], 5, C(s.skin)); }
        dot(hx2, hy2, 2.7, C(s.skin));
      }, hx: hx2, hy: hy2 };
    }

    // far side first: back arm, back leg, front leg
    // a student holding something waves with the other (far) hand, so the books, laptop, phone or chai stay put
    const waveFar = waving && s.carry !== "none";
    if (!waveFar) arm(-1, "swing").draw();
    leg(LB); leg(LF);
    // backpack sits behind the body
    if (s.backpack) {
      ctx.beginPath(); ctx.roundRect(-17, top + 3, 12, 25, 4); shape(C(s.bag));
      ctx.beginPath(); ctx.moveTo(-15.5, top + 17); ctx.lineTo(-8, top + 17); outline();
    }
    if (s.topStyle === "hoodie") { ctx.beginPath(); ctx.ellipse(-5, top + 1.5, 6, 4.2, -0.2, 0, TAU); shape(C(s.top)); }
    // neck, then the top
    ctx.beginPath(); ctx.rect(-1.5, hy + 4, 5, top - hy - 2); shape(C(s.skin));
    const bot = s.topStyle === "kurta" ? hipY + 13 : hipY + 2;
    ctx.beginPath();
    ctx.moveTo(-9.5, bot); ctx.lineTo(-9.5, top + 5); ctx.quadraticCurveTo(-9.5, top, -4, top); ctx.lineTo(5, top);
    ctx.quadraticCurveTo(10, top, 10, top + 6); ctx.lineTo(9.5, bot); ctx.closePath(); shape(C(s.top));
    ctx.beginPath();
    if (s.topStyle === "shirt") { ctx.moveTo(1.5, top); ctx.lineTo(4.5, top + 4.5); ctx.lineTo(7.5, top); ctx.moveTo(6.3, top + 5); ctx.lineTo(7.4, bot - 1); }
    else if (s.topStyle === "hoodie") { ctx.moveTo(1, hipY - 7); ctx.lineTo(9.6, hipY - 7); ctx.moveTo(6, top + 1); ctx.lineTo(6.6, top + 9); }
    else if (s.topStyle === "kurta") { ctx.moveTo(5.5, top + 1); ctx.lineTo(6.5, top + 13); }
    outline();
    if (s.backpack) {
      ctx.beginPath(); ctx.moveTo(-2, top + 0.5); ctx.quadraticCurveTo(3.5, top + 12, -1.5, top + 25);
      ctx.strokeStyle = ink; ctx.lineWidth = 2.4 + LW * 2; ctx.stroke(); ctx.strokeStyle = C(s.bag); ctx.lineWidth = 2.4; ctx.stroke();
    }
    if (s.lanyard) {
      ctx.beginPath(); ctx.moveTo(-0.5, top + 0.5); ctx.lineTo(4, top + 15); ctx.lineTo(7, top + 0.5); ctx.strokeStyle = C(ID); ctx.lineWidth = 1.1; ctx.stroke();
      ctx.beginPath(); ctx.roundRect(1.5, top + 14, 5.4, 7, 1); shape(C(ID));
    }

    if (waveFar) arm(-1, "waveFar").draw(); // raised in front of the chest, beside the face
    // head: hair behind, head, face, hair on top
    if (s.hairStyle === "long") {
      ctx.beginPath(); ctx.moveTo(hx - 8.5, hy - 2); ctx.quadraticCurveTo(hx - 12, hy + 10, hx - 7, hy + 15); ctx.lineTo(hx, hy + 13); ctx.lineTo(hx, hy); ctx.closePath(); shape(C(s.hair));
    } else if (s.hairStyle === "pony") {
      ctx.beginPath(); ctx.ellipse(hx - 10, hy + 3, 3.4, 7.5, 0.45 + Math.sin(ph) * 0.18, 0, TAU); shape(C(s.hair));
    } else if (s.hairStyle === "bun") dot(hx - 6.5, hy - 7, 3.7, C(s.hair));
    dot(hx, hy, 8.2, C(s.skin));
    dot(hx - 1.6, hy + 0.6, 2, C(s.skin));
    ctx.beginPath(); ctx.arc(hx + 5, hy - 0.5, 0.95, 0, TAU); ctx.fillStyle = ink; ctx.fill();
    ctx.beginPath(); ctx.moveTo(hx + 4.6, hy + 3.7); ctx.quadraticCurveTo(hx + 6, hy + 4.7, hx + 7.3, hy + 3.3); ctx.strokeStyle = ink; ctx.lineWidth = LW * 0.75; ctx.stroke();
    if (s.hairStyle === "cap") {
      ctx.beginPath(); ctx.arc(hx, hy - 1, 8.8, Math.PI, TAU); ctx.closePath(); shape(C(s.bag));
      limb([hx + 4, hy - 1.3, hx + 13.5, hy - 0.4], 1.8, C(s.bag));
    } else {
      const side = s.hairStyle === "side" || s.hairStyle === "long";
      ctx.beginPath(); ctx.moveTo(hx - 8.6, hy + 0.5);
      ctx.arc(hx, hy, 8.7, Math.PI, Math.PI * (side ? 2.02 : 1.95));
      ctx.quadraticCurveTo(hx + (side ? 4 : 3), hy - (side ? 7 : 6), hx - 3, hy - 3.2);
      ctx.lineTo(hx - 4.6, hy + 2.4); ctx.closePath(); shape(C(s.hair));
      if (s.hairStyle === "curly") for (let k = 0; k < 6; k++) { const an = Math.PI * (1.02 + k * 0.17); dot(hx + Math.cos(an) * 8.2, hy + Math.sin(an) * 8.2, 3.1, C(s.hair)); }
    }
    if (s.glasses) {
      ctx.beginPath(); ctx.arc(hx + 5.2, hy - 0.4, 2.6, 0, TAU); ctx.moveTo(hx + 2.6, hy - 0.6); ctx.lineTo(hx - 1.2, hy - 1.2);
      ctx.strokeStyle = ink; ctx.lineWidth = LW * 0.8; ctx.stroke();
    }
    if (s.phones) {
      ctx.beginPath(); ctx.arc(hx - 0.5, hy - 0.5, 10, Math.PI * 1.12, Math.PI * 1.92); ctx.strokeStyle = ink; ctx.lineWidth = LW * 1.4; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(hx - 1.3, hy + 0.6, 2.8, 3.7, 0, 0, TAU); shape(C("#1f1b16"));
    }

    // near arm, with whatever this student carries
    const mode = s.carry === "none" ? (waving ? "wave" : "swing") : s.carry;
    const fr = arm(1, mode);
    if (mode === "books") {
      [C("#2f5d8a"), C("#b4532a"), C("#e9dcc8")].forEach((c, k) => { ctx.beginPath(); ctx.rect(5, fr.hy - 9.5 + k * 3.2, 13 - k, 3.2); shape(c); });
    } else if (mode === "laptop") {
      ctx.beginPath(); ctx.roundRect(1, fr.hy - 3, 18, 3, 1); shape(C("#9a948c"));
    } else if (mode === "cup") {
      ctx.beginPath(); ctx.moveTo(fr.hx - 2.6, fr.hy - 8); ctx.lineTo(fr.hx + 2.6, fr.hy - 8); ctx.lineTo(fr.hx + 2, fr.hy); ctx.lineTo(fr.hx - 2, fr.hy); ctx.closePath(); shape(C("#f3ede3"));
      ctx.beginPath(); ctx.rect(fr.hx - 2.4, fr.hy - 5.6, 4.8, 2.4); ctx.fillStyle = C("#b4532a"); ctx.fill();
    }
    fr.draw();
    if (mode === "phone") { ctx.beginPath(); ctx.roundRect(fr.hx - 1.2, fr.hy - 6, 3.4, 6.2, 0.8); shape(C("#1f1b16")); }
  }


  // ---------- campus dogs: the friendly indie dogs every Indian campus has ----------
  const DOG_COATS = [["#c98d4e", "#f3e6cf"], ["#8a5a3c", "#e9dcc8"], ["#2b2622", "#f3ede3"], ["#e3cfa8", "#f6efe2"], ["#a8703f", null]];
  const WOOF = ["Woof!", "Woof woof!", "Arf!", "*wags tail*", "Biscuit?"];
  function dog() {
    const [coat, chest] = pick(DOG_COATS);
    return { coat, chest, ear: pick(["up", "up", "flop"]), collar: Math.random() < 0.5, speed: rand(0.8, 1.2) };
  }
  // drawn in the same units as a student (100 = a student's height), feet on y = 0, facing +x
  function drawDog(ctx, g, ph, excited, sleeping, t, C, ink, LW, font) {
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const outline = () => { ctx.strokeStyle = ink; ctx.lineWidth = LW; ctx.stroke(); };
    const shape = (fill) => { ctx.fillStyle = fill; ctx.fill(); outline(); };
    const limb = (pts, w, fill) => {
      ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
      ctx.strokeStyle = ink; ctx.lineWidth = w + LW * 2; ctx.stroke(); ctx.strokeStyle = fill; ctx.lineWidth = w; ctx.stroke();
    };
    const dot = (x, y, r, fill) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); shape(fill); };
    const coat = C(g.coat), shade = C(g.coat === "#2b2622" ? "#1f1b16" : "#7a5236");
    const ear = (hx, hy) => {
      if (g.ear === "up") { ctx.beginPath(); ctx.moveTo(hx - 3, hy - 3.2); ctx.lineTo(hx - 1.2, hy - 9); ctx.lineTo(hx + 1.6, hy - 3.6); ctx.closePath(); shape(coat); }
      else { ctx.beginPath(); ctx.ellipse(hx - 2.2, hy - 1, 2.2, 4.4, 0.45, 0, TAU); shape(shade); }
    };

    if (sleeping) {
      // curled up on the road edge, breathing slowly
      const br = Math.sin(t * 1.8) * 0.5;
      limb([-12, -3.5, -17, -2, -14, 1], 2.8, coat);                       // tail tucked round
      ctx.beginPath(); ctx.ellipse(0, -6.5 - br * 0.5, 15, 6.5 + br, 0, 0, TAU); shape(coat);
      if (g.chest) { ctx.beginPath(); ctx.ellipse(9, -3.6, 4, 2.6, 0, 0, TAU); ctx.fillStyle = C(g.chest); ctx.fill(); }
      limb([6, -1.5, 16, -1], 3.4, coat);                                   // front paws stretched out
      if (g.collar) limb([9.6, -10.5, 10.4, -2.5], 1.6, C("#e07a45"));
      dot(15.5, -5.5, 5.2, coat);                                           // head resting on the paws
      ctx.beginPath(); ctx.ellipse(20.2, -4.2, 3.8, 2.6, 0, 0, TAU); shape(coat);
      dot(23.6, -4.8, 1.1, ink);
      ctx.beginPath(); ctx.arc(16.6, -6.4, 1.3, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = ink; ctx.lineWidth = LW * 0.7; ctx.stroke(); // closed eye
      ear(14.5, -8);
      // little z's drifting up
      ctx.fillStyle = ink; ctx.textBaseline = "alphabetic";
      for (let k = 0; k < 3; k++) {
        const f = ((t * 0.35 + k / 3) % 1);
        ctx.globalAlpha = Math.sin(f * Math.PI) * 0.8; ctx.font = `600 ${4 + f * 3}px ${font}`;
        ctx.fillText("z", 18 + f * 7, -12 - f * 14);
      }
      ctx.globalAlpha = 1;
      return;
    }

    // trotting: diagonal pairs of legs move together; the body sits so the lowest paw touches the road
    const hop = excited ? Math.abs(Math.sin(t * 9)) * 3.5 : 0;
    const LEG = 13, legs = [[9, 0, -1], [-10, Math.PI, -1], [9, Math.PI, 1], [-10, 0, 1]]; // x, phase offset, far(-1) / near(1)
    const ang = legs.map(([, off]) => 0.5 * Math.sin(ph + off));
    const Y = LEG * (1 - Math.max(...ang.map(Math.cos))) - hop, by = -17.5 + Y;
    const leg = (i, fill) => {
      const [lx] = legs[i], a = ang[i], kb = 0.35 * Math.max(0, Math.cos(ph + legs[i][1]));
      const b = a + (lx > 0 ? -kb : kb); // front wrists tuck back, back hocks swing forward
      const kx = lx + Math.sin(a) * LEG * 0.5, ky = by + 4.5 + Math.cos(a) * LEG * 0.5;
      const px = kx + Math.sin(b) * LEG * 0.5, py = ky + Math.cos(b) * LEG * 0.5;
      limb([lx, by + 4.5, kx, ky, px, py], 3.8, fill);
      ctx.beginPath(); ctx.ellipse(px + 1, py + 0.4, 2.4, 1.4, 0, 0, TAU); shape(fill);
    };
    leg(0, shade); leg(1, shade);                                             // far legs, a shade darker
    // curly tail, wagging (faster when excited)
    const wag = Math.sin(t * (excited ? 24 : 9)) * (excited ? 0.45 : 0.25);
    ctx.save(); ctx.translate(-13, by - 2.5); ctx.rotate(-wag);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-7, -4, -6, -11); ctx.quadraticCurveTo(-5, -14, -2, -12.5);
    ctx.strokeStyle = ink; ctx.lineWidth = 3 + LW * 2; ctx.stroke(); ctx.strokeStyle = coat; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
    // body, chest, neck and head
    ctx.beginPath(); ctx.ellipse(0, by, 14, 6.4, 0, 0, TAU); shape(coat);
    if (g.chest) { ctx.beginPath(); ctx.ellipse(10, by + 2.2, 3.6, 3.8, 0, 0, TAU); ctx.fillStyle = C(g.chest); ctx.fill(); }
    const nod = Math.sin(ph * 2) * 0.6, hx = 15.5, hy = by - 7.5 + nod;
    limb([9.5, by - 1.5, hx - 1.5, hy + 1.5], 5.6, coat);
    if (g.collar) limb([10.6, by - 5.2, 13.2, by - 1.8], 1.7, C("#e07a45"));
    dot(hx, hy, 5.8, coat);
    ctx.beginPath(); ctx.ellipse(hx + 5, hy + 1.6, 4.4, 2.9, 0.08, 0, TAU); shape(g.chest ? C(g.chest) : coat);
    dot(hx + 9, hy + 1, 1.2, ink);                                            // nose
    ctx.beginPath(); ctx.arc(hx + 1.8, hy - 1.2, 0.85, 0, TAU); ctx.fillStyle = ink; ctx.fill();
    if (excited) { ctx.beginPath(); ctx.moveTo(hx + 4, hy + 4.2); ctx.quadraticCurveTo(hx + 6.5, hy + 6.8, hx + 8.5, hy + 4.2); ctx.fillStyle = C("#c0504d"); ctx.fill(); outline(); } // happy open mouth
    ear(hx, hy);
    leg(2, coat); leg(3, coat);                                               // near legs on top
  }

  // ---------- the crowd ----------
  function create(host) {
    const cv = document.createElement("canvas");
    cv.className = "hl-canvas hc-canvas"; cv.setAttribute("aria-hidden", "true");
    const ctx = cv.getContext("2d");
    if (!ctx || !ctx.roundRect) return null;
    host.prepend(cv);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, dpr = 1, h0 = 200, roadY = 0, phone = false, peeps = [], dark = false, ink = "#1f1b16", bg = "rgb(239,233,223)", font = "sans-serif";
    let cache = {}, bgRGB = [239, 233, 223];
    // the built-in oranges (ID cards, flag, roofs, some clothes) follow the colours chosen in the admin panel
    const tint = (h) => (window.Palette ? Palette.map(h) : h);
    const hexRgb = (h) => { const n = parseInt(tint(h).slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
    // dark mode keeps the students in full colour with dark outlines (like stickers on the night campus);
    // colours only lose a touch of brightness so they sit with the night
    // the darkest colours (black hair, navy trousers) are lifted a little so they still read against the night
    const C = (hex) => {
      if (cache[hex]) return cache[hex];
      if (!dark) return (cache[hex] = tint(hex));
      let c = hexRgb(hex).map((v) => v * 0.92); const lum = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
      if (lum < 80) { const k = (80 - lum) / 80 * 0.55, to = [96, 86, 78]; c = c.map((v, i) => v + (to[i] - v) * k); }
      return (cache[hex] = `rgb(${c.map(Math.round).join(",")})`);
    };

    function readTheme() {
      dark = document.documentElement.getAttribute("data-theme") === "dark";
      ink = dark ? "#15110d" : "#1f1b16";
      bg = getComputedStyle(host, "::before").backgroundColor || bg; // the hero's colour sits on ::before, under the manta
      const m = bg.match(/\d+(\.\d+)?/g); if (m) bgRGB = [+m[0], +m[1], +m[2]];
      font = getComputedStyle(document.body).fontFamily;
      cache = {};
      if (W) paintScenery();
    }

    // ---------- the campus around them, painted once per size / theme into its own canvas ----------
    // Left: academic block, library, trees, notice board. Right: main building with a clock tower and flag,
    // canteen. Between: lamp posts, a bench, parked bicycles, a dustbin. The middle stays low, so the
    // headline keeps calm space. At night (dark theme) windows and lamps are lit.
    const sc = document.createElement("canvas"), crowdCv = document.createElement("canvas"), cctx = crowdCv.getContext("2d");
    let live = null;
    function paintScenery() {
      sc.width = cv.width; sc.height = cv.height;
      const g = sc.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      const S = h0 / 100, us = phone ? campusU : Math.min(S * 0.74, (W * 0.3) / 260), gy = roadY;
      let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const SI = dark ? "rgba(239, 233, 222, .74)" : "rgba(31, 27, 22, .82)", lw = Math.max(1.1, us * 0.85);
      const F = (hex) => `rgb(${hexRgb(hex).map((v, i) => Math.round(v + (bgRGB[i] - v) * (dark ? 0.26 : 0.04))).join(",")})`;
      g.lineJoin = "round"; g.lineCap = "round";
      const box = (x, y, w, h, fill, r) => { g.beginPath(); if (r) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.fillStyle = fill; g.fill(); g.strokeStyle = SI; g.lineWidth = lw; g.stroke(); };
      const poly = (pts, fill) => { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = SI; g.lineWidth = lw; g.stroke(); };
      const line = (pts, w, col) => { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.strokeStyle = col || SI; g.lineWidth = w || lw; g.stroke(); };
      const thick = (pts, w, fill) => { line(pts, w + lw * 2, SI); line(pts, w, fill); };
      const glow = (x, y, r) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(240, 170, 90, .42)"); gr.addColorStop(1, "rgba(240, 170, 90, 0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
      const win = (x, y, w, h) => {
        const lit = dark && rnd() < 0.6;
        box(x, y, w, h, lit ? "#e9a85a" : F(dark ? "#2a2f36" : "#cfdbe6"));
        if (!dark) line([x + w * 0.3, y + h * 0.75, x + w * 0.7, y + h * 0.25], lw * 0.8, "rgba(255, 255, 255, .8)");
        else line([x, y + h / 2, x + w, y + h / 2], lw * 0.6);
      };
      const sign = (cx, y, text, size) => {
        size = Math.max(10, size); g.font = `700 ${size}px ${font}`; if ("letterSpacing" in g) g.letterSpacing = `${(size * 0.08).toFixed(1)}px`;
        const tw = g.measureText(text).width, half = tw / 2 + size * 0.75;
        cx = Math.max(half + 8, Math.min(W - half - 8, cx)); // never cut off at the screen edge
        box(cx - tw / 2 - size * 0.75, y, tw + size * 1.5, size * 1.75, dark ? "#34435e" : "#2b3a55", size * 0.28);
        g.fillStyle = "#fbf6ee"; g.textBaseline = "middle"; g.textAlign = "center"; g.fillText(text, cx, y + size * 0.92); g.textAlign = "start";
        if ("letterSpacing" in g) g.letterSpacing = "0px";
      };
      const crown = (x, y, k, circles, fill) => {
        g.beginPath(); circles.forEach(([cx, cy, r]) => { g.moveTo(x + (cx + r) * k, y + cy * k); g.arc(x + cx * k, y + cy * k, r * k, 0, TAU); });
        g.strokeStyle = SI; g.lineWidth = lw * 2; g.stroke(); g.fillStyle = fill; g.fill();
      };
      const tree = (x, k, green) => {
        k *= us;
        box(x - 4 * k, gy - 44 * k, 8 * k, 44 * k, F("#6b4a33"));
        line([x, gy - 30 * k, x + 9 * k, gy - 40 * k]);
        crown(x, gy, k, [[0, -66, 26], [-20, -52, 18], [20, -54, 20], [-6, -86, 17], [12, -80, 15]], F(green || "#3f7d4f"));
        line([x - 8 * k, gy - 60 * k, x - 2 * k, gy - 66 * k]); line([x + 8 * k, gy - 74 * k, x + 13 * k, gy - 70 * k]);
      };
      const palm = (x, k) => {
        k *= us; const tx = x + 10 * k, ty = gy - 120 * k;
        thick([x, gy, x + 2 * k, gy - 50 * k, x + 6 * k, gy - 90 * k, tx, ty], 7 * k, F("#8a6a4a"));
        for (let i = 0; i < 6; i++) {
          const an = Math.PI * (1.05 + i * 0.18), len = 44 * k, ex = tx + Math.cos(an) * len, ey = ty + Math.sin(an) * len * 0.55 + 18 * k;
          const mx = tx + Math.cos(an) * len * 0.5, my = ty + Math.sin(an) * len * 0.5 - 8 * k;
          g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(mx - 6 * k, my - 6 * k, ex, ey); g.quadraticCurveTo(mx + 6 * k, my + 8 * k, tx, ty);
          g.fillStyle = F(i % 2 ? "#3f7d4f" : "#4f8a52"); g.fill(); g.strokeStyle = SI; g.lineWidth = lw; g.stroke();
        }
        for (const d of [-1, 1]) { g.beginPath(); g.arc(tx + d * 3 * k, ty + 4 * k, 3.4 * k, 0, TAU); g.fillStyle = F("#6b4a33"); g.fill(); g.strokeStyle = SI; g.lineWidth = lw; g.stroke(); }
      };
      const lamp = (x) => {
        const top = gy - 96 * us;
        line([x, gy, x, top], 2.6 * us); line([x, top, x + 12 * us, top + 2 * us], 2 * us);
        box(x + 7 * us, top + 1 * us, 11 * us, 6 * us, F(dark ? "#e9a85a" : "#f3ede3"), 2 * us);
        if (dark) glow(x + 12 * us, top + 6 * us, 34 * us);
      };
      const bench = (x) => {
        line([x + 4 * us, gy, x + 4 * us, gy - 14 * us], 2 * us); line([x + 40 * us, gy, x + 40 * us, gy - 14 * us], 2 * us);
        box(x, gy - 16 * us, 44 * us, 4 * us, F("#8a5a3c"), 1.5 * us); box(x + 2 * us, gy - 28 * us, 40 * us, 4 * us, F("#8a5a3c"), 1.5 * us);
        line([x + 6 * us, gy - 24 * us, x + 6 * us, gy - 16 * us], 1.6 * us); line([x + 38 * us, gy - 24 * us, x + 38 * us, gy - 16 * us], 1.6 * us);
      };
      const bicycle = (x, col) => {
        const r = 9 * us, y = gy - r, x2 = x + 30 * us;
        for (const cx of [x, x2]) { g.beginPath(); g.arc(cx, y, r, 0, TAU); g.strokeStyle = SI; g.lineWidth = lw * 1.4; g.stroke(); g.beginPath(); g.arc(cx, y, 1.6 * us, 0, TAU); g.fillStyle = SI; g.fill(); }
        line([x, y, x + 12 * us, y - 14 * us, x2 - 4 * us, y - 14 * us, x2, y], 2.2 * us, F(col));
        line([x + 12 * us, y - 14 * us, x + 15 * us, y, x2 - 4 * us, y - 14 * us], 2.2 * us, F(col)); line([x, y, x + 15 * us, y], 2.2 * us, F(col));
        line([x + 10 * us, y - 18 * us, x + 16 * us, y - 18 * us], 2.6 * us); line([x + 12 * us, y - 14 * us, x + 12 * us, y - 18 * us]);
        line([x2 - 4 * us, y - 14 * us, x2 - 6 * us, y - 20 * us, x2 - 1 * us, y - 22 * us], 1.6 * us);
      };
      const notice = (x) => {
        line([x + 6 * us, gy, x + 6 * us, gy - 40 * us], 2.4 * us); line([x + 50 * us, gy, x + 50 * us, gy - 40 * us], 2.4 * us);
        box(x, gy - 74 * us, 56 * us, 38 * us, F("#8a5a3c"), 2 * us);
        [["#f3ede3", 5, 5, 14, 17], ["#e07a45", 22, 4, 12, 11], ["#cfdbe6", 38, 6, 13, 15], ["#f3ede3", 21, 19, 15, 14], ["#e9dcc8", 40, 24, 11, 9]].forEach(([c, a, b, w, h]) => box(x + a * us, gy - 74 * us + b * us, w * us, h * us, F(c)));
      };
      const bin = (x) => { box(x, gy - 20 * us, 13 * us, 20 * us, F("#3f7d4f"), 2 * us); box(x - 1.5 * us, gy - 23 * us, 16 * us, 4 * us, F("#2f5d45"), 1.5 * us); };

      const academic = (x, w, h) => {
        box(x - 4 * us, gy - h - 7 * us, w + 8 * us, 8 * us, F("#d9c7ae"));
        box(x + w * 0.66, gy - h - 30 * us, 28 * us, 18 * us, F("#7b7266"), 3 * us);
        line([x + w * 0.66 + 5 * us, gy - h - 12 * us, x + w * 0.66 + 5 * us, gy - h - 7 * us]); line([x + w * 0.66 + 23 * us, gy - h - 12 * us, x + w * 0.66 + 23 * us, gy - h - 7 * us]);
        box(x, gy - h, w, h, F("#efe6d8"));
        const cols = Math.max(3, Math.round(w / (40 * us))), rows = 4, cw = w / cols, rh = (h - 10 * us) / rows, cx = x + w / 2;
        for (let r = 0; r < rows; r++) {
          if (r) line([x, gy - h + r * rh + 2 * us, x + w, gy - h + r * rh + 2 * us], lw * 0.7);
          for (let c = 0; c < cols; c++) { if (r === rows - 1 && Math.abs(x + (c + 0.5) * cw - cx) < cw * 0.6) continue; win(x + c * cw + cw * 0.25, gy - h + r * rh + rh * 0.28, cw * 0.5, rh * 0.5); }
        }
        box(cx - 15 * us, gy - 32 * us, 30 * us, 32 * us, F("#7a5a43")); line([cx, gy - 32 * us, cx, gy]);
        box(cx - 22 * us, gy - 4 * us, 44 * us, 4 * us, F("#d9c7ae"));
        sign(x + w * 0.34, gy - h - 22 * us, "BLOCK A", 9 * us); // a name board on the roof, above the students' heads
      };
      const library = (x, w, h) => {
        box(x, gy - h, w, h, F("#e3d3bd"));
        poly([x - 8 * us, gy - h, x + w + 8 * us, gy - h, x + w / 2, gy - h - 28 * us], F("#b4532a"));
        box(x - 4 * us, gy - h, w + 8 * us, 13 * us, F("#efe6d8"));
        sign(x + w / 2, gy - h - 1 * us, "LIBRARY", 8.5 * us);
        const n = 5, gap = (w - 16 * us) / (n - 1);
        for (let i = 0; i < n; i++) box(x + 8 * us + i * gap - 4.5 * us, gy - h + 13 * us, 9 * us, h - 19 * us, F("#f3ede3"));
        box(x - 6 * us, gy - 6 * us, w + 12 * us, 6 * us, F("#d9c7ae"));
        box(x + w / 2 - 10 * us, gy - 34 * us, 20 * us, 28 * us, F("#7a5a43"), 1 * us);
      };
      const main = (x, w, h, towerH) => {
        box(x - 4 * us, gy - h - 6 * us, w + 8 * us, 7 * us, F("#d9c7ae"));
        box(x, gy - h, w, h, F("#f3ede3"));
        const rows = 3, rh = (h - 8 * us) / rows, cols = Math.max(4, Math.round(w / (36 * us))), cw = w / cols, tx = x + w / 2;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          const wx = x + c * cw + cw * 0.28; if (Math.abs(wx + cw * 0.22 - tx) < 40 * us) continue;
          win(wx, gy - h + 6 * us + r * rh + rh * 0.22, cw * 0.44, rh * 0.52);
        }
        const tw = 58 * us, top = gy - towerH;
        box(tx - tw / 2, top, tw, towerH, F("#efe6d8"));
        poly([tx - tw / 2 - 7 * us, top, tx + tw / 2 + 7 * us, top, tx, top - 42 * us], F("#b4532a"));
        line([tx, top - 42 * us, tx, top - 82 * us], 2 * us); g.beginPath(); g.arc(tx, top - 84 * us, 2.4 * us, 0, TAU); g.fillStyle = F("#c99a3a"); g.fill(); g.strokeStyle = SI; g.lineWidth = lw; g.stroke();
        live.flag = { x: tx, y: top - 80 * us, w: 38 * us, h: 24 * us };
        box(tx - tw / 2 - 3 * us, top, tw + 6 * us, 6 * us, F("#d9c7ae"));
        const cr = 18 * us, cy = top + 34 * us;
        g.beginPath(); g.arc(tx, cy, cr, 0, TAU); g.fillStyle = F("#fdfbf7"); g.fill(); g.strokeStyle = SI; g.lineWidth = lw * 1.4; g.stroke();
        for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; line([tx + Math.cos(a) * cr * 0.8, cy + Math.sin(a) * cr * 0.8, tx + Math.cos(a) * cr * 0.92, cy + Math.sin(a) * cr * 0.92], lw * 0.8); }
        sign(tx, cy + cr + 8 * us, "CEC", 9 * us);
        for (let i = 0; i < 2; i++) win(tx - 6 * us, cy + cr + 32 * us + i * 30 * us, 12 * us, 20 * us);
        g.beginPath(); g.moveTo(tx - 14 * us, gy); g.lineTo(tx - 14 * us, gy - 24 * us); g.arc(tx, gy - 24 * us, 14 * us, Math.PI, TAU); g.lineTo(tx + 14 * us, gy); g.closePath();
        g.fillStyle = F("#7a5a43"); g.fill(); g.strokeStyle = SI; g.lineWidth = lw; g.stroke();
        box(tx - 22 * us, gy - 4 * us, 44 * us, 4 * us, F("#d9c7ae"));
        live.clock = { x: tx, y: cy, r: cr };
      };
      const canteen = (x, w, h) => {
        box(x, gy - h, w, h, F("#e9dcc8"));
        sign(x + w / 2, gy - h + 4 * us, "CANTEEN", 8.5 * us);
        const ay = gy - h + 24 * us, n = 8, sw = (w + 8 * us) / n;
        for (let i = 0; i < n; i++) {
          const sx = x - 4 * us + i * sw;
          g.beginPath(); g.moveTo(sx, ay); g.lineTo(sx + sw, ay); g.lineTo(sx + sw, ay + 14 * us); g.arc(sx + sw / 2, ay + 14 * us, sw / 2, 0, Math.PI); g.closePath();
          g.fillStyle = F(i % 2 ? "#f3ede3" : "#b4532a"); g.fill(); g.strokeStyle = SI; g.lineWidth = lw; g.stroke();
        }
        box(x + 10 * us, ay + 24 * us, w - 20 * us, gy - ay - 40 * us, F(dark ? "#e9a85a" : "#5b4636"));
        box(x + 6 * us, gy - 16 * us, w - 12 * us, 16 * us, F("#d9c7ae"));
        // a chai kettle and cups on the counter
        box(x + 18 * us, gy - 25 * us, 12 * us, 9 * us, F("#9a948c"), 3 * us); line([x + 30 * us, gy - 22 * us, x + 35 * us, gy - 26 * us], 1.6 * us);
        for (let i = 0; i < 3; i++) box(x + w - 36 * us + i * 9 * us, gy - 22 * us, 6 * us, 6 * us, F("#f3ede3"), 1 * us);
      };

      live = { clock: null, flag: null, us, gy };
      const L0 = phone ? -14 * us : W * 0.012, R0 = phone ? W - 6 * us : W * 0.988;
      // far to near: buildings, trees, then things on the ground
      academic(L0 + 20 * us, 200 * us, 175 * us);
      if (!phone) library(L0 + 252 * us, 128 * us, 88 * us);
      main(R0 - 262 * us, 262 * us, 140 * us, 262 * us);
      if (!phone) canteen(R0 - 418 * us, 132 * us, 84 * us);
      tree(L0 + 4 * us, 1.15, "#3f7d4f");
      tree(L0 + 236 * us, 0.95, "#4f8a52");
      if (!phone) { tree(L0 + 436 * us, 0.95, "#2f6b45"); tree(R0 - 300 * us, 0.85, "#4f8a52"); }
      tree(R0 + 4 * us, 1.1, "#2f6b45");
      if (!phone) {
        notice(L0 + 150 * us);
        lamp(L0 + 398 * us); lamp(R0 - 277 * us); // lamps stand in the gaps beside the library and beside the canteen, never in front of a building
        bicycle(W * 0.4, "#2f5d8a"); bicycle(W * 0.4 + 40 * us, "#b4532a");
        bench(W * 0.55); bin(W * 0.6);
      } else { lamp(W * 0.3); bench(W * 0.62); }
      // the road the students walk on: a painted kerb (like most Indian campuses), asphalt, a lane line and a zebra crossing
      const kh = 5 * us, ky = gy - kh * 0.25, ry = ky + kh;
      g.fillStyle = dark ? "#2a2724" : F("#d3cabd"); g.fillRect(0, ry, W, H - ry);
      for (let x = 0, i = 0; x < W; x += 18 * us, i++) { g.fillStyle = F(i % 2 ? (dark ? "#4a4540" : "#f3ede3") : "#d9b44a"); g.fillRect(x, ky, 18 * us, kh); }
      line([0, ky, W, ky], lw); line([0, ry, W, ry], lw * 0.8);
      const ly = ry + (H - ry) * 0.42, zx = W * 0.5 - 36 * us, zw = 72 * us;
      g.setLineDash([26 * us, 20 * us]); line([-10, ly, W + 10, ly], 2.6 * us, dark ? "rgba(239, 233, 222, .4)" : "rgba(253, 251, 247, .95)"); g.setLineDash([]);
      g.fillStyle = dark ? "#2a2724" : F("#d3cabd"); g.fillRect(zx - 6 * us, ry + 1, zw + 12 * us, H - ry);
      for (let y = ry + 4 * us, i = 0; y < H; y += 9 * us, i++) { g.beginPath(); g.rect(zx - i * 2 * us, y, zw + i * 4 * us, 4.5 * us); g.fillStyle = dark ? "rgba(239, 233, 222, .35)" : "rgba(253, 251, 247, .95)"; g.fill(); }
    }
    // the moving parts of the campus: the clock shows the real time, the flag waves
    function drawLive(t, dy) {
      if (!live) return;
      const { clock: c, flag: f, us } = live;
      ctx.setTransform(dpr, 0, 0, dpr, 0, dpr * dy);
      ctx.lineCap = "round"; ctx.strokeStyle = dark ? "rgba(239, 233, 222, .75)" : "rgba(31, 27, 22, .8)";
      if (c) {
        const d = new Date(), m = d.getMinutes() + d.getSeconds() / 60, hr = (d.getHours() % 12) + m / 60;
        for (const [a, len, w] of [[(hr / 12) * TAU, 0.5, 2], [(m / 60) * TAU, 0.75, 1.4]]) {
          ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + Math.sin(a) * c.r * len, c.y - Math.cos(a) * c.r * len); ctx.lineWidth = w * us; ctx.stroke();
        }
      }
      if (f) {
        const n = 10, wave = (i) => Math.sin(t * 3.2 - i * 0.7) * 3 * us * (i / n);
        ctx.beginPath(); ctx.moveTo(f.x, f.y);
        for (let i = 1; i <= n; i++) ctx.lineTo(f.x + (f.w * i) / n, f.y + wave(i));
        for (let i = n; i >= 0; i--) ctx.lineTo(f.x + (f.w * i) / n, f.y + f.h + wave(i));
        ctx.closePath(); ctx.fillStyle = C("#e07a45"); ctx.fill(); ctx.lineWidth = Math.max(1, us * 0.8); ctx.stroke();
        ctx.save(); ctx.fillStyle = dark ? "rgba(23,23,23,.9)" : "#fdfbf7"; ctx.font = `700 ${9 * us}px ${font}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("CEC", f.x + f.w / 2, f.y + f.h / 2 + wave(5)); ctx.restore();
      }
    }
    // ---------- the sky: drifting clouds, the sun (or the moon and stars at night) and birds now and then.
    // Birds keep to the clear band between the top bar and the headline; everything sits behind the buildings. ----------
    const nav = document.getElementById("nav");
    let sky = null, clouds = [], stars = [], flock = null, nextFlock = 8, skyRead = 0;
    function measureSky() {
      const r = host.getBoundingClientRect(), navB = nav ? Math.max(0, nav.getBoundingClientRect().bottom - (r.top + scrollY)) : 70;
      let gl = Infinity, gr = -Infinity, gt = Infinity, gb = -Infinity;
      if (words) for (const c of words.children) { const b = c.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue; gl = Math.min(gl, b.left - r.left); gr = Math.max(gr, b.right - r.left); gt = Math.min(gt, b.top - r.top); gb = Math.max(gb, b.bottom - r.top); }
      if (gt === Infinity) { gl = W * 0.2; gr = W * 0.8; gt = H * 0.25; gb = H * 0.5; }
      const band = Math.max(40, gt - navB), k = phone ? 0.72 : 1, low = Math.max(navB + 60, roof - 24);
      sky = { navB, gl, gr, gt, gb, band, k, low, birdLane: navB + band * 0.45,
        sun: { x: W - (phone ? 34 : Math.max(70, W * 0.09)), y: navB + band * (phone ? 0.42 : 0.48), r: phone ? 13 : 24 } };
      // clouds spread from the top band down to the rooftops, each drifting at its own pace
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const n = phone ? 4 : 6;
      clouds = Array.from({ length: n }, (_, i) => ({ w: (70 + rnd() * 90) * k, y: navB + 18 * k + ((i + rnd() * 0.8) / n) * Math.max(30, low - navB - 40 * k), x0: rnd(), v: (4 + rnd() * 6) * k }));
      stars = [];
      for (let i = 0; i < (phone ? 22 : 44); i++) {
        const x = rnd() * W, y = navB + 6 + rnd() * Math.max(20, low - navB - 10);
        const inText = x > gl - 14 && x < gr + 14 && y > gt - 10 && y < gb + 10, nearMoon = Math.hypot(x - sky.sun.x, y - sky.sun.y) < sky.sun.r * 2.2;
        if (!inText && !nearMoon) stars.push({ x, y, r: 0.7 + rnd() * 1.1, p: rnd() * TAU });
      }
    }
    function drawCloud(x, y, w) {
      const h = w * 0.34;
      ctx.beginPath(); ctx.roundRect(x, y - h * 0.42, w, h * 0.42, h * 0.21);
      for (const [cx, cy, cr] of [[0.27, 0.42, 0.42], [0.52, 0.66, 0.6], [0.76, 0.4, 0.4]]) { ctx.moveTo(x + w * cx + h * cr, y - h * cy); ctx.arc(x + w * cx, y - h * cy, h * cr, 0, TAU); }
      ctx.fill();
    }
    function drawSky(t, show) {
      if (!sky) return;
      const { k, sun } = sky, SI = dark ? "rgba(239, 233, 222, .74)" : "rgba(31, 27, 22, .82)";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineJoin = "round"; ctx.lineCap = "round";
      // stars (night only), twinkling
      if (dark) for (const s of stars) { ctx.globalAlpha = 0.3 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.5 + s.p)); ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fillStyle = "#efe9de"; ctx.fill(); }
      ctx.globalAlpha = 1;
      // the sun, slowly turning its rays; at night a crescent moon with a soft glow
      if (!dark) {
        ctx.save(); ctx.translate(sun.x, sun.y); ctx.rotate(t * 0.12);
        ctx.strokeStyle = "#e9a23b"; ctx.lineWidth = 2 * k;
        for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * sun.r * 1.38, Math.sin(a) * sun.r * 1.38); ctx.lineTo(Math.cos(a) * sun.r * (i % 2 ? 1.62 : 1.78), Math.sin(a) * sun.r * (i % 2 ? 1.62 : 1.78)); ctx.stroke(); }
        ctx.restore();
        ctx.beginPath(); ctx.arc(sun.x, sun.y, sun.r, 0, TAU); ctx.fillStyle = "#f6c453"; ctx.fill(); ctx.strokeStyle = SI; ctx.lineWidth = 1.4 * k; ctx.stroke();
      } else {
        const gl = ctx.createRadialGradient(sun.x, sun.y, sun.r * 0.6, sun.x, sun.y, sun.r * 3); gl.addColorStop(0, "rgba(239, 230, 208, .18)"); gl.addColorStop(1, "rgba(239, 230, 208, 0)");
        ctx.fillStyle = gl; ctx.fillRect(sun.x - sun.r * 3, sun.y - sun.r * 3, sun.r * 6, sun.r * 6);
        ctx.beginPath(); ctx.arc(sun.x, sun.y, sun.r, -Math.PI / 2, Math.PI / 2, true); ctx.ellipse(sun.x - sun.r * 0.18, sun.y, sun.r * 0.52, sun.r, 0, Math.PI / 2, -Math.PI / 2, false); ctx.closePath();
        ctx.fillStyle = "#efe6d0"; ctx.fill(); ctx.strokeStyle = SI; ctx.lineWidth = 1.3 * k; ctx.stroke();
      }
      // clouds: soft, no outline, so the headline in front of them stays calm
      ctx.fillStyle = dark ? "rgba(239, 233, 222, .07)" : "rgba(255, 255, 255, .72)";
      for (const c of clouds) { const span = W + c.w * 2, x = ((c.x0 * span + (still ? 0 : c.v * t)) % span) - c.w; drawCloud(x, c.y, c.w); }
      if (!show || still) return;
      // birds: a small flock crosses now and then, left to right
      if (!flock && t > nextFlock) flock = { t0: t, n: 3 + ((Math.random() * 3) | 0), y: sky.birdLane + (Math.random() - 0.5) * sky.band * 0.25, v: (38 + Math.random() * 18) * (phone ? 0.8 : 1) };
      if (flock) {
        const lead = -30 + (t - flock.t0) * flock.v; ctx.strokeStyle = SI; ctx.lineWidth = 1.4 * k;
        for (let i = 0; i < flock.n; i++) {
          const x = lead - Math.ceil(i / 2) * 15 * k, y = flock.y + Math.ceil(i / 2) * (i % 2 ? -6 : 6) * k + Math.sin(t * 2 + i) * 1.5 * k, f = Math.sin(t * 9 + i * 1.7) * 2.6 * k;
          ctx.beginPath(); ctx.moveTo(x - 6 * k, y - 2 * k - f); ctx.quadraticCurveTo(x - 3 * k, y - 4.5 * k - f, x, y); ctx.quadraticCurveTo(x + 3 * k, y - 4.5 * k - f, x + 6 * k, y - 2 * k - f); ctx.stroke();
        }
        if (lead - Math.ceil(flock.n / 2) * 15 * k > W + 20) { flock = null; nextFlock = t + 14 + Math.random() * 12; }
      }
    }

    function place(p, first) {
      if (p.kind === "sleep") {
        // a dog asleep near the far kerb, off to one side so the middle stays clear
        p.g = dog(); p.d = rand(0.02, 0.12); p.dir = Math.random() < 0.5 ? 1 : -1; p.h = h0 * (0.6 + 0.5 * p.d);
        p.base = roadY + h0 * 0.06 + (H + h0 * 0.12 - roadY - h0 * 0.06) * p.d; p.v = 0;
        p.x = Math.random() < 0.5 ? rand(0.06, 0.26) * W : rand(0.74, 0.94) * W; p.ph = 0; p.wave = 0; p.say = ""; return;
      }
      if (p.kind === "dog") {
        p.g = dog(); p.d = rand(0.15, 1); p.dir = Math.random() < 0.5 ? 1 : -1; p.h = h0 * (0.6 + 0.5 * p.d);
        p.base = roadY + h0 * 0.06 + (H + h0 * 0.12 - roadY - h0 * 0.06) * p.d; p.v = p.h * 0.5 * p.g.speed;
        p.x = first ? rand(0, W) : p.dir > 0 ? -p.h * 0.4 : W + p.h * 0.4; p.ph = rand(0, TAU); p.wave = 0; p.say = ""; return;
      }
      p.s = student(); p.d = Math.random(); p.dir = Math.random() < 0.5 ? 1 : -1;
      p.h = h0 * (0.6 + 0.5 * p.d);
      p.base = roadY + h0 * 0.06 + (H + h0 * 0.12 - roadY - h0 * 0.06) * p.d; // spread across the road, far side to near side
      p.v = p.h * 0.4 * p.s.speed;
      p.x = first ? rand(-p.h * 0.2, W + p.h * 0.2) : p.dir > 0 ? -p.h * 0.3 : W + p.h * 0.3;
      p.ph = rand(0, TAU); p.wave = 0; p.say = "";
    }
    // phones: the words are on top and the picture gets the rest of the screen to itself (the "stage", under the buttons)
    const words = host.querySelector(".hero-text");
    const stageTop = (r) => (words && r.width < 760 ? Math.round(words.getBoundingClientRect().bottom - r.top) : 0);
    let campusU = 1, roof = 0;
    function resize() {
      const r = host.getBoundingClientRect();
      dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; phone = W < 760;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); crowdCv.width = cv.width; crowdCv.height = cv.height;
      h0 = Math.max(110, Math.min(phone ? 190 : 250, H * (phone ? 0.24 : 0.28)));
      const st = phone ? Math.max(230, H - stageTop(r) - 14) : 0;
      if (phone) h0 = Math.max(100, Math.min(170, st * 0.4));
      roadY = H - h0 * (phone ? 0.5 : 0.46); // the far kerb of the road; the buildings stand behind it
      campusU = Math.min((st - h0 * 0.5) / 352, W / 478); roof = phone ? roadY - campusU * 200 : roadY - h0 * 1.3; // the whole campus fits: 352 units to the top of the flag, 478 from side to side
      readTheme(); measureSky();
      const n = Math.max(10, Math.min(60, Math.round(W / (phone ? 34 : 38))));
      peeps = Array.from({ length: n }, () => { const p = {}; place(p, true); return p; });
      // and the campus dogs: two trotting on the road (one on phones) and one asleep by the kerb
      for (const kind of phone ? ["dog", "sleep"] : ["dog", "dog", "sleep"]) { const p = { kind }; place(p, true); peeps.push(p); }
      peeps.sort((a, b) => a.base - b.base);
    }

    function render(t, intro) {
      if (!cv.width || !cv.height || !sc.width) return; // hidden or not laid out yet: nothing to draw
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
      // entrance: the crowd rises into view from the bottom edge (no fading, so limbs never look see-through)
      const lift = (1 - intro) * h0 * 1.25;
      drawSky(t, intro > 0.98);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(sc, 0, Math.round(lift * 0.2 * dpr));
      drawLive(t, lift * 0.2);
      cctx.setTransform(1, 0, 0, 1, 0, 0); cctx.clearRect(0, 0, crowdCv.width, crowdCv.height);
      let haze = 0;
      for (const p of peeps) {
        // a little air between the rows: the students already drawn (further back) get a thin veil of the
        // background colour; "source-atop" keeps the veil on the students only, never on the campus
        if (haze < 2 && p.d > (haze ? 0.7 : 0.4)) {
          cctx.setTransform(1, 0, 0, 1, 0, 0); cctx.globalCompositeOperation = "source-atop"; cctx.globalAlpha = haze ? 0.14 : 0.26;
          cctx.fillStyle = bg; cctx.fillRect(0, 0, crowdCv.width, crowdCv.height); cctx.globalAlpha = 1; cctx.globalCompositeOperation = "source-over"; haze++;
        }
        const u = p.h / 100;
        cctx.setTransform(dpr * u, 0, 0, dpr * u, dpr * p.x, dpr * (p.base + lift * (0.6 + 0.4 * p.d)));
        cctx.beginPath(); cctx.ellipse(p.kind ? 2 : 1, 0.6, p.kind ? 17 : 13, 2.4, 0, 0, TAU); cctx.fillStyle = dark ? "rgba(0,0,0,.4)" : "rgba(31,27,22,.1)"; cctx.fill();
        if (p.dir < 0) cctx.scale(-1, 1);
        if (p.kind) drawDog(cctx, p.g, p.ph, p.wave > 0, p.kind === "sleep", t, C, ink, (1.5 + 0.9 * p.d) / u, font);
        else drawStudent(cctx, p.s, p.ph, p.wave > 0, t, C, ink, (1.5 + 0.9 * p.d) / u);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(crowdCv, 0, 0);
      // speech bubbles on top of everyone
      for (const p of peeps) if (p.wave > 0 && p.say && intro > 0.98) {
        const fade = Math.min(1, p.wave / 0.3), fs = phone ? 12 : 13;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = fade;
        ctx.font = `500 ${fs}px ${font}`;
        const tw = ctx.measureText(p.say).width, bw = tw + 20, bh = fs + 14;
        const bx = Math.max(8, Math.min(W - bw - 8, p.x - bw / 2 + p.dir * p.h * (p.kind ? 0.16 : 0.06))), by = p.base - p.h * (p.kind === "sleep" ? 0.24 : p.kind ? 0.46 : 1.02) - bh - 6;
        ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 10);
        const tx = p.x + p.dir * p.h * (p.kind ? 0.16 : 0); ctx.moveTo(tx - 5, by + bh); ctx.lineTo(tx, by + bh + 7); ctx.lineTo(tx + 5, by + bh);
        ctx.fillStyle = dark ? "#171717" : "#fdfbf7"; ctx.fill(); ctx.strokeStyle = dark ? "rgba(239, 233, 222, .8)" : ink; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.beginPath(); ctx.rect(tx - 4, by + bh - 2, 8, 3); ctx.fill();
        ctx.fillStyle = dark ? "#efe9de" : "#1f1b16"; ctx.textBaseline = "middle"; ctx.fillText(p.say, bx + 10, by + bh / 2 + 0.5);
      }
      ctx.globalAlpha = 1;
    }

    let raf = 0, visible = true, last = performance.now(), introAt = 0, t = 0;
    function frame(now) {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      if (!introAt && document.body.classList.contains("loaded")) introAt = now;
      if (introAt && !skyRead && now - introAt > 1700) { skyRead = 1; measureSky(); }
      const intro = still ? 1 : introAt ? 1 - Math.pow(1 - Math.min(1, (now - introAt) / 1400), 3) : 0;
      if (!still) for (const p of peeps) {
        p.x += p.dir * p.v * dt;
        p.ph += ((p.v * dt) / (p.h * (p.kind ? 0.36 : 0.8))) * TAU;
        if (p.wave > 0) p.wave -= dt;
        if ((p.dir > 0 && p.x > W + p.h * 0.35) || (p.dir < 0 && p.x < -p.h * 0.35)) { place(p, false); peeps.sort((a, b) => a.base - b.base); }
      }
      render(t, intro);
      if (!still && visible && !document.hidden) raf = requestAnimationFrame(frame);
    }
    const wake = () => { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };

    // tap a student: they wave and say something
    const hit = (e) => {
      if (e.target.closest && e.target.closest("a, button, input, select, textarea, .hero-rail")) return null;
      const r = host.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      for (let i = peeps.length - 1; i >= 0; i--) {
        const p = peeps[i], cx = p.x + p.dir * p.h * (p.kind ? 0.03 : 0), hw = p.kind ? p.h * 0.22 : p.h * 0.15, top = p.kind === "sleep" ? 0.16 : p.kind ? 0.44 : 1;
        if (Math.abs(x - cx) < hw && y < p.base + 4 && y > p.base - p.h * top) return p;
      }
      return null;
    };
    host.addEventListener("pointermove", (e) => { host.style.cursor = hit(e) ? "pointer" : ""; }, { passive: true });
    host.addEventListener("click", (e) => {
      const p = hit(e); if (!p) return;
      const lines = p.kind === "sleep" ? ["Zzz…", "Five more minutes…", "*yawns*"] : p.kind ? WOOF : SAY;
      p.wave = 2.4; p.say = pick(lines.filter((w) => w !== p.say));
      if (still) { frame(performance.now()); setTimeout(() => { p.wave = 0; frame(performance.now()); }, 2400); } else wake();
    });
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) wake(); }).observe(host);
    document.addEventListener("visibilitychange", wake);
    document.addEventListener("themechange", () => requestAnimationFrame(() => { readTheme(); if (still) frame(performance.now()); else wake(); }));
    // re-lay out when the hero changes size (window resize, or a page that loaded hidden becoming visible)
    let rt, lastSize = "";
    const sizeKey = (r) => `${Math.round(r.width)}x${Math.round(r.height)}x${stageTop(r)}`;
    const relayout = () => { clearTimeout(rt); rt = setTimeout(() => { const r = host.getBoundingClientRect(), key = sizeKey(r); if (key === lastSize) return; lastSize = key; resize(); if (still) frame(performance.now()); else wake(); }, 120); };
    addEventListener("resize", relayout);
    if (window.ResizeObserver) { const ro = new ResizeObserver(relayout); ro.observe(host); if (words) ro.observe(words); }
    resize(); { const r = host.getBoundingClientRect(); lastSize = sizeKey(r); }
    if (still) { frame(performance.now()); setInterval(() => frame(performance.now()), 30000); } else wake();
    // the loading screen may still be up; start walking in once it has gone
    const waitLoaded = setInterval(() => { if (document.body.classList.contains("loaded")) { clearInterval(waitLoaded); if (still) frame(performance.now()); else wake(); } }, 100);
    return { redraw: () => frame(performance.now()), perch: () => (phone ? { right: 190 * campusU, feet: roadY - 181 * campusU } : null), sky: () => (H ? roof / H : 0.6) }; // sky: how far down it reaches (0 top, 1 bottom)
  }

  window.HeroCrowd = { create };
})();
