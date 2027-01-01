'use strict';
// Displayed food-color separation gate.
// Measures the color paintTone() actually puts on food tiles, queue boxes and waiting slots
// (the base stop of toneFill), not only the raw palette stored in level data.
// Fails when any pair of colors used by one level is closer than CIEDE2000 24 or ΔE76 38.
// Color-vision-deficiency pairs below CIEDE2000 10 are listed as warnings only.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const NORMAL_MIN = 24;
const DE76_MIN = 38;
const CVD_WARN = 10;
const ENDLESS = [201, 202, 205, 206, 210, 211, 220, 230, 240, 250, 275, 300, 333, 400, 500, 750, 1000];

function extractFunction(src, name) {
  const start = src.indexOf('function ' + name + '(');
  if (start < 0) throw new Error('missing function ' + name);
  let i = src.indexOf('{', start), depth = 0;
  for (let j = i; j < src.length; j++) {
    const c = src[j];
    if (c === '{') depth++;
    else if (c === '}') { depth--; if (depth === 0) return src.slice(start, j + 1); }
  }
  throw new Error('unterminated function ' + name);
}

// Run the real paintTone() against a stub element and read back the base color it painted.
function displayedColorReader(gameDir) {
  const src = fs.readFileSync(path.join(gameDir, 'game.js'), 'utf8');
  const parts = [];
  const cacheAt = src.indexOf('var softCache');
  if (cacheAt >= 0) {
    const softenEnd = src.indexOf('function petSvg', cacheAt);
    parts.push(src.slice(cacheAt, softenEnd));
  }
  for (const name of ['shade', 'toneFill', 'foodTone', 'relLum', 'contrastRatio', 'paintTone']) {
    if (src.includes('function ' + name + '(')) parts.push(extractFunction(src, name));
  }
  const ctx = { softCache: {} };
  vm.createContext(ctx);
  vm.runInContext(parts.join('\n') + '\nthis.paintTone = paintTone;', ctx);
  return function (hex) {
    let bg = '';
    const el = {
      style: { set background(v) { bg = v; }, get background() { return bg; }, setProperty() {} },
      classList: { toggle() {} }
    };
    ctx.paintTone(el, 1, { 1: hex });
    const m = /#[0-9a-fA-F]{6}/g;
    const stops = String(bg).match(m) || [];
    // toneFill: shade(+58) 0%, shade(+18) 34%, base 62%, shade(-46) 100%
    if (stops.length < 3) throw new Error('paintTone did not paint a gradient for ' + hex + ': ' + bg);
    return stops[2].toUpperCase();
  };
}

const rgb = (h) => { const s = String(h).replace('#', ''); return [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16)); };
const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
function lab(h) {
  const [r, g, b] = rgb(h).map(lin);
  const x = (0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047;
  const y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
  const z = (0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883;
  const f = (t) => t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116;
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
}
function de2000(A, B) {
  const [L1, a1, b1] = A, [L2, a2, b2] = B, rad = Math.PI / 180;
  const C1 = Math.hypot(a1, b1), C2 = Math.hypot(a2, b2), Cb = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Math.pow(Cb, 7) / (Math.pow(Cb, 7) + Math.pow(25, 7))));
  const x1 = (1 + G) * a1, x2 = (1 + G) * a2, c1 = Math.hypot(x1, b1), c2 = Math.hypot(x2, b2);
  const hue = (x, y) => x === 0 && y === 0 ? 0 : (Math.atan2(y, x) / rad + 360) % 360;
  const h1 = hue(x1, b1), h2 = hue(x2, b2);
  let dh = 0;
  if (c1 * c2 !== 0) { dh = h2 - h1; if (dh > 180) dh -= 360; else if (dh < -180) dh += 360; }
  const dL = L2 - L1, dC = c2 - c1, dH = 2 * Math.sqrt(c1 * c2) * Math.sin(dh * rad / 2);
  const Lb = (L1 + L2) / 2, Cpb = (c1 + c2) / 2;
  let hb = h1 + h2;
  if (c1 * c2 !== 0) { if (Math.abs(h1 - h2) <= 180) hb = (h1 + h2) / 2; else hb = (h1 + h2 + (h1 + h2 < 360 ? 360 : -360)) / 2; }
  const T = 1 - 0.17 * Math.cos((hb - 30) * rad) + 0.24 * Math.cos(2 * hb * rad) + 0.32 * Math.cos((3 * hb + 6) * rad) - 0.20 * Math.cos((4 * hb - 63) * rad);
  const SL = 1 + 0.015 * Math.pow(Lb - 50, 2) / Math.sqrt(20 + Math.pow(Lb - 50, 2)), SC = 1 + 0.045 * Cpb, SH = 1 + 0.015 * Cpb * T;
  const RT = -2 * Math.sqrt(Math.pow(Cpb, 7) / (Math.pow(Cpb, 7) + Math.pow(25, 7))) * Math.sin(60 * Math.exp(-Math.pow((hb - 275) / 25, 2)) * rad);
  return Math.sqrt((dL / SL) ** 2 + (dC / SC) ** 2 + (dH / SH) ** 2 + RT * (dC / SC) * (dH / SH));
}
function contrast(a, b) {
  const Y = (h) => { const [r, g, b] = rgb(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const x = Y(a), y = Y(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
// Machado, Oliveira & Fernandes (2009), severity 1.0, linear RGB.
const CVD = {
  protanopia: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deuteranopia: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
  tritanopia: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]]
};
const enc = (x) => { x = Math.max(0, Math.min(1, x)); return Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055)); };
function simulate(h, type) {
  const a = rgb(h).map(lin);
  return '#' + CVD[type].map(row => enc(row.reduce((s, v, i) => s + v * a[i], 0)).toString(16).padStart(2, '0')).join('');
}
const dist = (a, b) => de2000(lab(a), lab(b));

function usedColors(lv) {
  const s = new Set(lv.grid.flat().filter(x => x > 0).map(Number));
  const walk = (b) => { if (!b) return; if (b.pair) b.pair.forEach(walk); if (b.c > 0) s.add(Number(b.c)); };
  for (const col of lv.columns || []) for (const b of col) walk(b);
  return [...s].sort((a, b) => a - b);
}

function mysteryBackground(gameDir) {
  const css = fs.readFileSync(path.join(gameDir, 'game.css'), 'utf8');
  const m = css.match(/\.ham-box\.is-mystery\s*\{[^}]*background-color:\s*(#[0-9a-fA-F]{6})/);
  return m ? m[1].toUpperCase() : null;
}

function run(gameDir) {
  const display = displayedColorReader(gameDir);
  const levels = require(path.join(gameDir, 'levels.js')).filter(l => l.id >= 1 && l.id <= 200);
  const E = require(path.join(gameDir, 'endless.js'));
  const all = levels.concat(ENDLESS.map(id => (E.getLevel || E.makeLevel)(id)).filter(Boolean));
  const mystery = mysteryBackground(gameDir);
  const report = { levels: all.length, pairs: 0, minDisplayed: Infinity, failingLevels: [], failures: [], cvdWarnings: [], mystery, mysteryPairs: [], numberContrast: [] };
  const seenNumber = new Set();
  for (const lv of all) {
    const cs = usedColors(lv).filter(c => lv.palette && lv.palette[c]);
    const shown = cs.map(c => ({ c, raw: String(lv.palette[c]).toUpperCase(), shown: display(lv.palette[c]) }));
    let bad = false;
    for (const x of shown) {
      if (mystery) report.mysteryPairs.push({ level: lv.id, c: x.c, shown: x.shown, contrast: +contrast(mystery, x.shown).toFixed(2), dE: +dist(mystery, x.shown).toFixed(2) });
      if (!seenNumber.has(x.shown)) {
        seenNumber.add(x.shown);
        const dark = contrast('#4A2C16', x.shown), white = contrast('#FFFFFF', x.shown);
        report.numberContrast.push({ shown: x.shown, ink: dark >= white ? '#4A2C16' : '#FFFFFF', contrast: +Math.max(dark, white).toFixed(2) });
      }
    }
    for (let i = 0; i < shown.length; i++) for (let j = i + 1; j < shown.length; j++) {
      const a = shown[i], b = shown[j];
      const d = dist(a.shown, b.shown);
      report.pairs++;
      const A76 = lab(a.shown), B76 = lab(b.shown);
      const d76 = Math.hypot(A76[0] - B76[0], A76[1] - B76[1], A76[2] - B76[2]);
      report.minDisplayed = Math.min(report.minDisplayed, d);
      report.minDE76 = Math.min(report.minDE76 == null ? Infinity : report.minDE76, d76);
      if (d < NORMAL_MIN || d76 < DE76_MIN) {
        bad = true;
        report.failures.push({ level: lv.id, a: a.c, b: b.c, shownA: a.shown, shownB: b.shown, dE: +d.toFixed(2), dE76: +d76.toFixed(2) });
      }
      for (const t of Object.keys(CVD)) {
        const dc = dist(simulate(a.shown, t), simulate(b.shown, t));
        if (dc < CVD_WARN) report.cvdWarnings.push({ level: lv.id, a: a.c, b: b.c, type: t, dE: +dc.toFixed(2) });
      }
    }
    if (bad) report.failingLevels.push(lv.id);
  }
  report.minDisplayed = +report.minDisplayed.toFixed(2);
  report.minDE76 = +report.minDE76.toFixed(2);
  report.pass = report.failingLevels.length === 0;
  return report;
}

module.exports = { run, NORMAL_MIN, CVD_WARN, helpers: { displayedColorReader, usedColors, ENDLESS, dist, lab, contrast } };
if (require.main === module) {
  const dir = path.resolve(process.argv[2] || __dirname);
  const r = run(dir);
  console.log(JSON.stringify({ levels: r.levels, pairs: r.pairs, minDisplayed: r.minDisplayed, minDE76: r.minDE76, failingLevels: r.failingLevels, cvdWarnings: r.cvdWarnings.length }));
  process.exit(r.pass ? 0 : 1);
}
