// MadoromiTV Lore graphics: deterministic canvas renderer.
// window.renderFrame(spec, t) draws one frame of `spec` at time t (seconds).
'use strict';
const W = 1920, H = 1080;
const C = {
  night: '#0B0812', magenta: '#BE0078', purple: '#8205B3', cyan: '#36D6E7',
  gold: '#E9C98B', goldHi: '#FFF6E6', goldLo: '#B98A4E', title: '#EED3A0',
  lavender: '#D9B7F2', white: '#F2EEF8', box: 'rgba(23,14,36,0.86)',
};
const SERIF = '"Lore Serif"', SANS = '"Lore Sans"', JP = '"Lore JP"';
const IMG = {};
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');

window.ready = (async () => {
  const fonts = [
    new FontFace('Lore Serif', 'url(kit/GFSBaskerville.otf)'),
    new FontFace('Lore Sans', 'url(kit/Inter-Medium.otf)'),
    new FontFace('Lore JP', 'url(kit/NotoSerifJP-subset.woff2)'),
  ];
  for (const f of fonts) { await f.load(); document.fonts.add(f); }
  const names = ['crystal-still', 'rune-ring', 'title-rule', 'glow-violet', 'vignette', 'chapter-shade'];
  await Promise.all(names.map(n => new Promise((res, rej) => {
    const im = new Image(); im.onload = () => { IMG[n] = im; res(); }; im.onerror = rej; im.src = `kit/${n}.png`;
  })));
  return true;
})();

// ---------- easing / timing ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const E = {
  lin: k => k,
  out: k => 1 - Math.pow(1 - k, 3),
  inOut: k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2,
  in: k => k * k * k,
  outBack: k => { const c1 = 1.2, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); },
};
const prog = (t, t0, t1, ease = E.out) => ease(clamp((t - t0) / (t1 - t0)));
const kf = (t, t0, t1, v0, v1, ease = E.out) => lerp(v0, v1, prog(t, t0, t1, ease));
// in/out envelope: rises over [a,b], falls over [c,d]
const env = (t, a, b, c, d) => Math.min(prog(t, a, b, E.out), 1 - prog(t, c, d, E.inOut));

function rng(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let x = Math.imul(seed ^ seed >>> 15, 1 | seed);
    x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x;
    return ((x ^ x >>> 14) >>> 0) / 4294967296;
  };
}

// ---------- text ----------
function font(family, size, italic = false) { return `${italic ? 'italic ' : ''}${size}px ${family}`; }
function charAdvances(str, family, size, track, italic) {
  ctx.save(); ctx.font = font(family, size, italic);
  const chars = [...str];
  const adv = chars.map((ch, i) => {
    // kerning-aware advance: width(prefix+ch) - width(prefix)
    const pre = chars.slice(0, i).join('');
    return ctx.measureText(pre + ch).width - ctx.measureText(pre).width + (i < chars.length - 1 ? track * size / 1000 : 0);
  });
  ctx.restore();
  return { chars, adv, width: adv.reduce((a, b) => a + b, 0) };
}
function textWidth(str, family, size, track = 0, italic = false) {
  return charAdvances(str, family, size, track, italic).width;
}
function goldFill(c, y, size) {
  const g = c.createLinearGradient(0, y - size * 0.78, 0, y + size * 0.12);
  g.addColorStop(0, C.goldHi); g.addColorStop(0.5, C.gold); g.addColorStop(1, C.goldLo);
  return g;
}
// Draw text with tracking; per-character alpha/offset via o.charFx(i,n) -> {a, dy}
function drawText(c, str, x, y, o) {
  const { family = SERIF, size = 40, track = 0, align = 'center', italic = false } = o;
  const m = charAdvances(str, family, size, track, italic);
  let cx = align === 'center' ? x - m.width / 2 : align === 'right' ? x - m.width : x;
  c.save();
  c.font = font(family, size, italic);
  c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  c.fillStyle = o.fill === 'gold' ? goldFill(c, y, size) : (o.fill || C.white);
  if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = o.glowBlur || 24; }
  const base = o.alpha == null ? 1 : o.alpha;
  m.chars.forEach((ch, i) => {
    const fx = o.charFx ? o.charFx(i, m.chars.length) : { a: 1, dy: 0 };
    const a = base * fx.a;
    if (a > 0.002 && ch !== ' ') { c.globalAlpha = a; c.fillText(ch, cx, y + (fx.dy || 0)); }
    cx += m.adv[i];
  });
  c.restore();
  return m.width;
}
// Largest size <= size so that text fits maxW
function fitSize(str, family, size, track, maxW, italic = false, min = 20) {
  let s = size;
  while (s > min && textWidth(str, family, s, track, italic) > maxW) s -= 2;
  return s;
}
function wrap(str, family, size, track, maxW, italic = false) {
  const words = str.split(' '); const lines = []; let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (cur && textWidth(test, family, size, track, italic) > maxW) { lines.push(cur); cur = w; } else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}
// stagger reveal of characters between t0 and t1
const reveal = (t, t0, t1, rise = 14, each = 0.45) => (i, n) => {
  const span = t1 - t0, start = t0 + (n > 1 ? (span * (1 - each)) * i / (n - 1) : 0);
  const k = prog(t, start, start + span * each, E.out);
  return { a: k, dy: (1 - k) * rise };
};

// ---------- shapes / images ----------
function img(c, name, cx, cy, w, h, alpha = 1, rot = 0) {
  if (alpha <= 0.002) return;
  c.save(); c.globalAlpha = alpha; c.translate(cx, cy); if (rot) c.rotate(rot);
  c.drawImage(IMG[name], -w / 2, -h / 2, w, h); c.restore();
}
function crystal(c, cx, cy, h, alpha, t, glow = true) {
  const w = h * 0.8;
  if (glow) img(c, 'glow-violet', cx, cy, h * 3.2, h * 3.2 * 1080 / 1920, alpha * 0.55);
  img(c, 'crystal-still', cx, cy + Math.sin(t * 2) * h * 0.07, w, h, alpha);
}
function ring(c, cx, cy, d, alpha, t, spin = 0.035) {
  img(c, 'rune-ring', cx, cy, d, d, alpha, t * spin);
}
function rule(c, cx, y, w, alpha, sx = 1) {
  if (alpha <= 0 || sx <= 0) return;
  img(c, 'title-rule', cx, y, w * sx, 4, alpha);
}
function roundRect(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function scrim(c, a) {
  if (a <= 0) return;
  c.save(); c.globalAlpha = a;
  const g = c.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 1150);
  g.addColorStop(0, 'rgba(11,8,18,0.62)'); g.addColorStop(1, 'rgba(11,8,18,0.92)');
  c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
}
function embers(c, t, a, seed = 7, n = 46, area = [0, 0, W, H]) {
  if (a <= 0) return;
  const r = rng(seed); c.save();
  for (let i = 0; i < n; i++) {
    const x0 = area[0] + r() * area[2], y0 = area[1] + r() * area[3], sp = 12 + r() * 26, sz = 1 + r() * 2.6;
    const ph = r() * 10, gold = r() < 0.6;
    const y = ((y0 - t * sp) % area[3] + area[3]) % area[3] + area[1];
    const x = x0 + Math.sin(t * 0.6 + ph) * 14;
    const tw = 0.45 + 0.55 * Math.sin(t * 1.7 + ph * 3) ** 2;
    c.globalAlpha = a * tw * 0.8;
    c.fillStyle = gold ? C.gold : C.cyan; c.shadowColor = c.fillStyle; c.shadowBlur = 8;
    c.beginPath(); c.arc(x, y, sz, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}
function kicker(c, str, y, a, o = {}) {
  return drawText(c, str.toUpperCase(), W / 2, y, { family: SANS, size: o.size || 24, track: o.track || 600, fill: o.fill || C.lavender, alpha: a, align: o.align || 'center' });
}

// ---------- graphics ----------
const G = {};

// Chapter card · 3.5 s · follows MadoromiLore_Graphics.jsx
G.chapter = (c, t, s) => {
  const out = prog(t, 2.85, 3.45, E.inOut), vis = 1 - out;
  img(c, 'chapter-shade', W / 2, H / 2, W, H, kf(t, 0, 0.5, 0, 1) * vis);
  const rs = kf(t, 0, 1.2, 0.9, 1) + out * 0.1;
  ring(c, 960, 520, 640 * rs, kf(t, 0.1, 0.8, 0, 0.22) * vis, t);
  crystal(c, 960, kf(t, 0, 1.0, 392, 372), 58, kf(t, 0.1, 0.7, 0, 1) * vis, t);
  kicker(c, `Chapter ${s.num}`, 456, kf(t, 0.25, 0.75, 0, 1) * vis);
  const size = fitSize(s.title, SERIF, s.size || 104, 60, 1500);
  drawText(c, s.title, 960, 572, { family: SERIF, size, track: 60, fill: 'gold', alpha: vis, glow: 'rgba(233,201,139,0.28)', glowBlur: 22, charFx: reveal(t, 0.3, 1.25) });
  rule(c, 960, 616, 900, vis, kf(t, 0.6, 1.4, 0, 0.8));
  if (s.sub) {
    const ss = fitSize(s.sub, SERIF, 38, 0, 1400, true);
    drawText(c, s.sub, 960, 681, { family: SERIF, size: ss, italic: true, fill: C.white, alpha: 0.82 * kf(t, 0.9, 1.5, 0, 1) * vis });
  }
};

// Lower third · 6 s
G.lower = (c, t, s) => {
  const X0 = 110, Y0 = 840, h = 130;
  const out = prog(t, 5.3, 5.9, E.inOut), vis = 1 - out;
  const tw = textWidth(s.title, SERIF, 52, 0);
  const sub = (s.sub || '').toUpperCase();
  const sw = sub ? textWidth(sub, SANS, 20, 280) : 0;
  const w = Math.max(436, 112 + Math.max(tw, sw) + 46);
  const wipe = kf(t, 0, 0.7, 0, 1, E.inOut);
  c.save();
  c.beginPath(); c.rect(X0 - 4, Y0 - 4, (w + 8) * wipe, h + 8); c.clip();
  c.globalAlpha = vis;
  roundRect(c, X0, Y0, w, h, 10); c.fillStyle = C.box; c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.12)'; c.lineWidth = 1.5; c.stroke();
  const bar = c.createLinearGradient(0, Y0, 0, Y0 + h);
  bar.addColorStop(0, C.magenta); bar.addColorStop(0.55, C.purple); bar.addColorStop(1, C.cyan);
  c.fillStyle = bar; c.fillRect(X0, Y0 + 10, 4, h - 20);
  c.restore();
  crystal(c, X0 + 59, Y0 + 66, 44, kf(t, 0.25, 0.7, 0, 1) * vis, t, false);
  const slide = kf(t, 0.35, 0.95, 94, 0);
  c.save(); c.beginPath(); c.rect(X0 + 90, Y0, w - 90, h); c.clip();
  drawText(c, s.title, X0 + 112 + slide, Y0 + 66, { family: SERIF, size: 52, fill: 'gold', align: 'left', alpha: kf(t, 0.35, 0.95, 0, 1) * vis });
  if (sub) drawText(c, sub, X0 + 112 + slide * 1.2, Y0 + 104, { family: SANS, size: 20, track: 280, fill: C.white, align: 'left', alpha: 0.72 * kf(t, 0.5, 1.1, 0, 1) * vis });
  c.restore();
};

// Quote card · 5 s (6 s for long quotes): gold italic serif over a scrim
G.quote = (c, t, s) => {
  const D = s.dur, out = prog(t, D - 0.7, D - 0.1, E.inOut), vis = 1 - out;
  scrim(c, kf(t, 0, 0.6, 0, 1) * vis);
  embers(c, t, 0.5 * vis, 11);
  let size = s.size || 66;
  let lines = wrap(s.text, SERIF, size, 10, 1400, true);
  while (lines.length > 3 && size > 44) { size -= 4; lines = wrap(s.text, SERIF, size, 10, 1400, true); }
  const lh = size * 1.3, blockH = (lines.length - 1) * lh;
  const y0 = 560 - blockH / 2 + (s.kicker ? 20 : 0);
  if (s.kicker) kicker(c, s.kicker, y0 - size - 30, kf(t, 0.15, 0.7, 0, 1) * vis);
  lines.forEach((ln, i) => {
    const a = i * 0.28;
    drawText(c, ln, 960, y0 + i * lh, { family: SERIF, size, track: 10, italic: true, fill: 'gold', alpha: vis, glow: 'rgba(233,201,139,0.25)', glowBlur: 20, charFx: reveal(t, 0.3 + a, 1.2 + a, 10, 0.5) });
  });
  const ry = y0 + blockH + 52;
  rule(c, 960, ry, 900, vis, kf(t, 0.9, 1.7, 0, 0.6));
  if (s.by) drawText(c, s.by.toUpperCase(), 960, ry + 50, { family: SANS, size: 20, track: 320, fill: C.white, alpha: 0.72 * kf(t, 1.2, 1.8, 0, 1) * vis });
};

// Word card · 2.5 s: a character's dedicated word
G.word = (c, t, s) => {
  const D = s.dur, out = prog(t, D - 0.5, D - 0.05, E.inOut), vis = 1 - out;
  scrim(c, 0.75 * kf(t, 0, 0.35, 0, 1) * vis);
  ring(c, 960, 548, kf(t, 0, 1.2, 600, 660), kf(t, 0, 0.5, 0, 0.16) * vis, t);
  if (s.kicker) kicker(c, s.kicker, 468, kf(t, 0.05, 0.4, 0, 1) * vis);
  const size = fitSize(s.word, SERIF, 150, 60, 1600);
  drawText(c, s.word, 960, 618, { family: SERIF, size, track: 60, fill: 'gold', alpha: vis, glow: 'rgba(233,201,139,0.4)', glowBlur: 34, charFx: reveal(t, 0.12, 0.7, 18, 0.5) });
  rule(c, 960, 664, 900, vis, kf(t, 0.35, 0.95, 0, 0.5));
};

// Sequence card · names revealed one at a time with gold dots between (e.g. Sarah · Garnet · Dagger)
G.trio = (c, t, s) => {
  const D = s.dur, out = prog(t, D - 0.7, D - 0.1, E.inOut), vis = 1 - out;
  scrim(c, kf(t, 0, 0.6, 0, 1) * vis);
  embers(c, t, 0.45 * vis, 23);
  const sep = s.sep || '  ·  ';
  let size = s.size || 92;
  const full = s.items.join(sep);
  size = fitSize(full, SERIF, size, 40, 1600);
  const total = textWidth(full, SERIF, size, 40);
  let x = 960 - total / 2;
  if (s.kicker) kicker(c, s.kicker, 450, kf(t, 0.1, 0.6, 0, 1) * vis);
  const step = s.step || 0.75;
  s.items.forEach((it, i) => {
    const t0 = 0.35 + i * step;
    const a = prog(t, t0, t0 + 0.55) * vis;
    const w = drawText(c, it, x, 590, { family: SERIF, size, track: 40, fill: 'gold', align: 'left', alpha: a, glow: 'rgba(233,201,139,0.3)', glowBlur: 24, charFx: (j, n) => ({ a: 1, dy: (1 - prog(t, t0, t0 + 0.55)) * 16 }) });
    x += w;
    if (i < s.items.length - 1) {
      const sw = drawText(c, sep, x, 590, { family: SERIF, size, track: 40, fill: C.lavender, align: 'left', alpha: 0.7 * prog(t, t0 + 0.4, t0 + 0.8) * vis });
      x += sw;
    }
  });
  if (s.sub) drawText(c, s.sub, 960, 668, { family: SERIF, size: 36, italic: true, fill: C.white, alpha: 0.8 * kf(t, 0.35 + s.items.length * step, 0.95 + s.items.length * step, 0, 1) * vis });
};

// Word grid · 8 s: up to 8 items in rows of 4 (name over word)
G.grid = (c, t, s) => {
  const D = s.dur, out = prog(t, D - 0.7, D - 0.1, E.inOut), vis = 1 - out;
  scrim(c, kf(t, 0, 0.6, 0, 1) * vis);
  embers(c, t, 0.4 * vis, 31);
  const n = s.items.length, cols = Math.min(4, n), rows = Math.ceil(n / cols);
  const cw = 400, rh = s.items[0].name ? 190 : 150;
  const top = 540 - (rows - 1) * rh / 2 + (s.title ? 70 : 0);
  if (s.kicker) kicker(c, s.kicker, top - (s.title ? 220 : 130), kf(t, 0.1, 0.6, 0, 1) * vis);
  if (s.title) drawText(c, s.title, 960, top - 140, { family: SERIF, size: 64, italic: true, fill: 'gold', alpha: vis, glow: 'rgba(233,201,139,0.25)', glowBlur: 20, charFx: reveal(t, 0.25, 1.0, 10) });
  s.items.forEach((it, i) => {
    const r = Math.floor(i / cols), k = i % cols, inRow = Math.min(cols, n - r * cols);
    const cx = 960 + (k - (inRow - 1) / 2) * cw, cy = top + r * rh;
    const t0 = (s.title ? 1.0 : 0.4) + i * 0.28, a = prog(t, t0, t0 + 0.6) * vis, dy = (1 - prog(t, t0, t0 + 0.6)) * 16;
    if (it.name) drawText(c, it.name.toUpperCase(), cx, cy - 58 + dy, { family: SANS, size: 20, track: 360, fill: C.lavender, alpha: a });
    const ws = fitSize(it.word, SERIF, 62, 30, cw - 40);
    drawText(c, it.word, cx, cy + dy, { family: SERIF, size: ws, track: 30, fill: 'gold', alpha: a, glow: 'rgba(233,201,139,0.3)', glowBlur: 18 });
    rule(c, cx, cy + 30 + dy, 260, a * 0.8, 1);
  });
};

// Duo card · two kanji with romaji and meaning (tatemae / honne)
G.duo = (c, t, s) => {
  const D = s.dur, out = prog(t, D - 0.7, D - 0.1, E.inOut), vis = 1 - out;
  scrim(c, kf(t, 0, 0.6, 0, 1) * vis);
  embers(c, t, 0.45 * vis, 41);
  s.items.forEach((it, i) => {
    const cx = 960 + (i ? 1 : -1) * 380, t0 = 0.3 + i * 1.1, a = prog(t, t0, t0 + 0.7) * vis, dy = (1 - prog(t, t0, t0 + 0.7)) * 20;
    drawText(c, it.jp, cx, 560 + dy, { family: JP, size: 170, track: 80, fill: 'gold', alpha: a, glow: 'rgba(233,201,139,0.35)', glowBlur: 30 });
    drawText(c, it.romaji, cx, 650 + dy, { family: SERIF, size: 48, italic: true, fill: C.white, alpha: a * 0.9 });
    drawText(c, it.meaning.toUpperCase(), cx, 702 + dy, { family: SANS, size: 20, track: 320, fill: C.lavender, alpha: a * 0.85 });
  });
  const la = kf(t, 0.8, 1.6, 0, 1) * vis;
  if (la > 0) { c.save(); c.globalAlpha = la * 0.5; const g = c.createLinearGradient(0, 380, 0, 720); g.addColorStop(0, 'rgba(233,201,139,0)'); g.addColorStop(0.5, C.gold); g.addColorStop(1, 'rgba(233,201,139,0)'); c.fillStyle = g; c.fillRect(959, 380, 2, 340); c.restore(); }
  if (s.kicker) kicker(c, s.kicker, 330, kf(t, 0.1, 0.6, 0, 1) * vis);
};

// Spoiler card · 4 s, opaque night background
G.spoiler = (c, t, s) => {
  const D = s.dur, vis = Math.min(kf(t, 0, 0.35, 0, 1), 1 - prog(t, D - 0.45, D - 0.05, E.inOut));
  c.save(); c.globalAlpha = vis; c.fillStyle = C.night; c.fillRect(0, 0, W, H); c.restore();
  img(c, 'glow-violet', 960, 520, W * 1.1, H * 1.1, 0.7 * vis);
  img(c, 'vignette', 960, 540, W, H, vis);
  embers(c, t, 0.55 * vis, 51);
  ring(c, 960, 520, 700, 0.14 * vis, t);
  crystal(c, 960, 330, 74, kf(t, 0.15, 0.7, 0, 1) * vis, t);
  kicker(c, 'Spoiler warning', 452, kf(t, 0.25, 0.7, 0, 1) * vis, { fill: '#E46AB0' });
  const size = fitSize(s.title, SERIF, 84, 40, 1500);
  drawText(c, s.title, 960, 566, { family: SERIF, size, track: 40, fill: 'gold', alpha: vis, glow: 'rgba(233,201,139,0.3)', glowBlur: 24, charFx: reveal(t, 0.35, 1.2) });
  rule(c, 960, 612, 900, vis, kf(t, 0.7, 1.4, 0, 0.7));
  if (s.sub) drawText(c, s.sub, 960, 672, { family: SERIF, size: fitSize(s.sub, SERIF, 38, 0, 1400, true), italic: true, fill: C.white, alpha: 0.82 * kf(t, 1.0, 1.6, 0, 1) * vis });
};

// Title card / intro · 8 s alpha overlay (composited over fog for the .mp4 version)
G.title = (c, t, s) => {
  const D = s.dur, out = prog(t, D - 0.9, D - 0.1, E.inOut), vis = 1 - out;
  embers(c, t, kf(t, 0, 1.5, 0, 0.9) * vis, 61, 70);
  ring(c, 960, 520, kf(t, 0, 2.5, 940, 1000) * (1 + out * 0.08), kf(t, 0.1, 1.6, 0, 0.3) * vis, t, 0.02);
  const cy = kf(t, 0.3, 1.8, 236, 214);
  crystal(c, 960, cy, 190, kf(t, 0.3, 1.4, 0, 1) * vis, t);
  // kicker MADOROMI · LORE
  const ka = kf(t, 0.9, 1.6, 0, 1) * vis;
  const k1 = 'MADOROMI', k2 = '  ·  ', k3 = 'LORE';
  const w1 = textWidth(k1, SANS, 24, 600), w2 = textWidth(k2, SANS, 24, 600), w3 = textWidth(k3, SANS, 24, 600);
  let kx = 960 - (w1 + w2 + w3 + 2 * 24 * 0.6) / 2;
  drawText(c, k1, kx, 400, { family: SANS, size: 24, track: 600, fill: '#D63C9C', align: 'left', alpha: ka }); kx += w1 + 14.4;
  drawText(c, k2, kx, 400, { family: SANS, size: 24, track: 600, fill: C.lavender, align: 'left', alpha: ka * 0.7 }); kx += w2 + 14.4;
  drawText(c, k3, kx, 400, { family: SANS, size: 24, track: 600, fill: C.cyan, align: 'left', alpha: ka });
  // title on its own layer so a light sweep can pass over it
  const T = s.title.toUpperCase();
  const size = fitSize(T, SERIF, s.size || 120, 120, 1640);
  const off = G._off || (G._off = Object.assign(document.createElement('canvas'), { width: W, height: H }));
  const o = off.getContext('2d'); o.clearRect(0, 0, W, H);
  drawText(o, T, 960, 560, { family: SERIF, size, track: 120, fill: 'gold', charFx: reveal(t, 1.2, 2.5, 18, 0.4) });
  const sw = prog(t, 3.0, 4.4, E.inOut);
  if (sw > 0 && sw < 1) {
    o.save(); o.globalCompositeOperation = 'source-atop';
    const sx = lerp(-300, W + 300, sw); const g = o.createLinearGradient(sx - 160, 0, sx + 160, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,250,235,0.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    o.fillStyle = g; o.fillRect(0, 0, W, H); o.restore();
  }
  c.save(); c.globalAlpha = vis; c.shadowColor = 'rgba(233,201,139,0.3)'; c.shadowBlur = 26; c.drawImage(off, 0, 0); c.restore();
  rule(c, 960, 616, 900, vis, kf(t, 2.2, 3.0, 0, 0.92));
  if (s.sub) {
    const ss = fitSize(s.sub, SERIF, 44, 30, 1500, true);
    drawText(c, s.sub, 960, 690, { family: SERIF, size: ss, track: 30, italic: true, fill: C.lavender, alpha: 0.9 * kf(t, 2.7, 3.5, 0, 1) * vis });
  }
};

window.renderFrame = (spec, t) => {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  G[spec.type](ctx, t, spec);
};
