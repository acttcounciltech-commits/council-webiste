/* Draws the CEC Student Council ID card (front and back) and the lanyard strap as images.
   The card is 1024 x 1440 (the lanyard card's 1.6 : 2.25 shape). The lanyard cuts a slot
   about 60-110px from the top, so nothing important is drawn there. */

const W = 1024, H = 1440;
const INK = "#1f1b16", INK2 = "#3a332b", PAPER = "#fdfbf7", DEEP = "#1a1713";
let ORANGE = "#f97316", ORANGE_INK = "#1a0d03";
// the card and strap follow the colours chosen in Admin > Colours
function colours() {
  const P = window.Palette;
  if (!P || P.isDefault()) { ORANGE = "#f97316"; ORANGE_INK = "#1a0d03"; return; }
  ORANGE = P.current().light.primary; ORANGE_INK = P.onColour(ORANGE, P.current().light.text);
}
const dots = (a) => { const n = parseInt(ORANGE.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
const SERIF = '"Instrument Serif", Georgia, serif';
const SANS = '"Instrument Sans", system-ui, sans-serif';

let fontsReady = null;
function loadFonts() {
  if (!fontsReady) {
    fontsReady = Promise.all([
      document.fonts.load(`400 80px ${SERIF}`),
      document.fonts.load(`400 32px ${SANS}`),
      document.fonts.load(`500 32px ${SANS}`),
      document.fonts.load(`600 32px ${SANS}`)
    ]).catch(() => {});
  }
  return fontsReady;
}

const imgCache = new Map();
function loadImg(src) {
  if (!src) return Promise.resolve(null);
  if (!imgCache.has(src)) {
    imgCache.set(src, new Promise((resolve) => {
      // Uploaded photos come from the storage server, another web address. They must be asked for in
      // "anonymous" mode, or the browser will not let the finished card be saved as a picture.
      const other = /^https?:/i.test(src) && new URL(src, location.href).origin !== location.origin;
      const get = (url, retry) => {
        const im = new Image();
        if (other) im.crossOrigin = "anonymous";
        im.onload = () => resolve(im);
        // a copy kept from before without that permission fails once: ask again for a fresh one
        im.onerror = () => (retry ? get(url + (url.includes("?") ? "&" : "?") + "card=1", false) : resolve(null));
        im.src = url;
      };
      get(src, other);
    }));
  }
  return imgCache.get(src);
}

function rounded(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// fills the box; "top" says how much of the part cut off comes from the top (0.5 = the middle of the photo)
function cover(ctx, im, x, y, w, h, top = 0.5) {
  const s = Math.max(w / im.width, h / im.height);
  const iw = im.width * s, ih = im.height * s;
  ctx.drawImage(im, x + (w - iw) / 2, y + (h - ih) * top, iw, ih);
}

function wrap(ctx, text, maxWidth) {
  const words = text.split(" "), lines = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function fitText(ctx, text, font, size, maxWidth) {
  let s = size;
  do { ctx.font = font.replace("{s}", s); s -= 2; } while (ctx.measureText(text).width > maxWidth && s > 20);
}

function initials(name) { return String(name).split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase(); }

function dotGrid(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  for (let gy = y; gy < y + h; gy += 22) for (let gx = x; gx < x + w; gx += 22) { ctx.beginPath(); ctx.arc(gx, gy, 2.2, 0, Math.PI * 2); ctx.fill(); }
}

/* Front of the card */
export async function drawFront(l, { year, councilName, index }) {
  await loadFonts(); colours();
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);

  // header band (the lanyard slot cuts through its top)
  ctx.fillStyle = DEEP; ctx.fillRect(0, 0, W, 306);
  ctx.save(); ctx.globalAlpha = 0.5; dotGrid(ctx, W - 230, 150, 220, 160, dots(.55)); ctx.restore();
  ctx.fillStyle = "#efe9de"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
  fitText(ctx, "Chaitanya Engineering College", `400 {s}px ${SERIF}`, 64, W - 140);
  ctx.fillText("Chaitanya Engineering College", W / 2, 205);
  fitText(ctx, "Student Council · Kommadi, Visakhapatnam", `500 {s}px ${SANS}`, 40, W - 140); ctx.fillStyle = "#e2d9cb";
  ctx.fillText(`Student Council · Kommadi, Visakhapatnam`, W / 2, 262);
  ctx.fillStyle = ORANGE; ctx.fillRect(0, 298, W, 8);

  // portrait tile: real photo if there is one, otherwise a faded campus photo with serif initials
  // the tile is 4:5, the shape asked for in the admin panel, so a 4:5 photo shows whole
  const px = 272, py = 348, pw = 480, ph = 600;
  ctx.save(); rounded(ctx, px, py, pw, ph, 36); ctx.clip();
  ctx.fillStyle = "#2a2520"; ctx.fillRect(px, py, pw, ph);
  const face = await loadImg(l.photo), im = face || await loadImg(l.backdrop);
  if (im) {
    if (!face) ctx.filter = "grayscale(1) contrast(1.1) brightness(.55)";
    cover(ctx, im, px, py, pw, ph, face ? 0.22 : 0.5); // a taller photo keeps the face, near its top
    ctx.filter = "none";
  }
  if (!face) {
    ctx.fillStyle = "rgba(239,233,222,.95)"; ctx.font = `400 230px ${SERIF}`; ctx.textAlign = "center";
    ctx.fillText(initials(l.name), px + pw / 2, py + ph / 2 + 80);
  }
  ctx.restore();
  ctx.strokeStyle = "rgba(31,27,22,.12)"; ctx.lineWidth = 2; rounded(ctx, px, py, pw, ph, 36); ctx.stroke();

  // name, role, council
  ctx.textAlign = "center"; ctx.fillStyle = INK;
  fitText(ctx, l.name, `400 {s}px ${SERIF}`, 100, W - 140);
  ctx.fillText(l.name, W / 2, 1044);
  fitText(ctx, l.role, `600 {s}px ${SANS}`, 54, W - 160); ctx.fillStyle = INK;
  ctx.fillText(l.role, W / 2, 1110);
  const cn = councilName + (l.branch ? `  ·  ${l.branch}, ${l.year}` : "");
  fitText(ctx, cn, `500 {s}px ${SANS}`, 42, W - 200);
  const tw = ctx.measureText(cn).width;
  ctx.fillStyle = ORANGE; ctx.beginPath(); ctx.arc(W / 2 - tw / 2 - 22, 1165, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = INK2; ctx.fillText(cn, W / 2 + 8, 1179);

  // validity line
  ctx.strokeStyle = "rgba(31,27,22,.22)"; ctx.lineWidth = 2; ctx.setLineDash([10, 10]); ctx.beginPath(); ctx.moveTo(70, 1222); ctx.lineTo(W - 70, 1222); ctx.stroke(); ctx.setLineDash([]);
  ctx.font = `500 36px ${SANS}`; ctx.fillStyle = INK2; ctx.textAlign = "left";
  ctx.fillText(`Valid for ${year}`, 70, 1280);
  ctx.textAlign = "right"; ctx.fillText(`ID  CEC-SC-${String(year).slice(2, 4)}-${String(index + 1).padStart(2, "0")}`, W - 70, 1280);

  // orange stripe
  ctx.fillStyle = ORANGE; ctx.fillRect(0, 1310, W, 130);
  ctx.fillStyle = ORANGE_INK; ctx.textAlign = "left"; ctx.font = `700 46px ${SANS}`;
  ctx.fillText("Council leader", 70, 1391);
  ctx.textAlign = "right"; ctx.font = `400 64px ${SERIF}`; ctx.fillText("SC", W - 70, 1395);
  return c.toDataURL("image/png");
}

/* Back of the card */
export async function drawBack(l) {
  await loadFonts(); colours();
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  ctx.fillStyle = DEEP; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.45; dotGrid(ctx, 40, 980, 300, 260, dots(.6)); ctx.restore();

  ctx.textAlign = "center"; ctx.fillStyle = "#efe9de"; ctx.font = `400 60px ${SERIF}`;
  const lines = wrap(ctx, "If found, please return to the Student Council office", W - 200);
  lines.forEach((t, i) => ctx.fillText(t, W / 2, 330 + i * 70));
  ctx.fillStyle = "#e2d9cb";
  fitText(ctx, "Kommadi, Madhurawada, Visakhapatnam 530048", `500 {s}px ${SANS}`, 38, W - 140);
  ctx.fillText("Chaitanya Engineering College", W / 2, 330 + lines.length * 70 + 46);
  ctx.fillText("Kommadi, Madhurawada, Visakhapatnam 530048", W / 2, 330 + lines.length * 70 + 98);

  if (l.hours) {
    ctx.fillStyle = "rgba(239,233,222,.08)"; rounded(ctx, 120, 700, W - 240, 170, 24); ctx.fill();
    ctx.fillStyle = "#d4cabb"; ctx.font = `500 34px ${SANS}`; ctx.fillText("Office hours", W / 2, 752);
    ctx.fillStyle = "#f3ede3"; fitText(ctx, l.hours, `600 {s}px ${SANS}`, 44, W - 280); ctx.fillText(l.hours, W / 2, 806);
    ctx.fillStyle = "#d4cabb"; fitText(ctx, l.room || "", `500 {s}px ${SANS}`, 36, W - 280); ctx.fillText(l.room || "", W / 2, 852);
  }

  // barcode
  ctx.fillStyle = PAPER; rounded(ctx, 262, 980, 500, 170, 18); ctx.fill();
  ctx.fillStyle = DEEP;
  let x = 292, seed = [...l.name].reduce((a, ch) => a + ch.charCodeAt(0), 7);
  while (x < 732) { seed = (seed * 9301 + 49297) % 233280; const w = 3 + (seed % 4) * 2; ctx.fillRect(x, 1005, w, 120); x += w + 3 + (seed % 3) * 2; }

  ctx.fillStyle = ORANGE; ctx.fillRect(0, 1310, W, 130);
  ctx.fillStyle = ORANGE_INK; ctx.textAlign = "center"; fitText(ctx, l.email || "studentcouncil@example.edu", `600 {s}px ${SANS}`, 42, W - 140);
  ctx.fillText(l.email || "studentcouncil@example.edu", W / 2, 1390);
  return c.toDataURL("image/png");
}

/* Lanyard strap: a wide image that repeats along the band, its height spans the band width */
export async function drawStrap() {
  await loadFonts(); colours();
  const c = document.createElement("canvas"); c.width = 1400; c.height = 160;
  const ctx = c.getContext("2d");
  ctx.fillStyle = ORANGE; ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = "rgba(26,13,3,.25)"; ctx.fillRect(0, 14, c.width, 3); ctx.fillRect(0, c.height - 17, c.width, 3);
  ctx.fillStyle = ORANGE_INK; ctx.textBaseline = "middle"; ctx.font = `600 60px ${SANS}`;
  const unit = "CEC Student Council";
  let x = 40;
  while (x < c.width) {
    ctx.fillText(unit, x, c.height / 2 + 2);
    x += ctx.measureText(unit).width + 40;
    ctx.beginPath(); ctx.arc(x - 20, c.height / 2, 7, 0, Math.PI * 2); ctx.fill();
    x += 20;
  }
  return c.toDataURL("image/png");
}
