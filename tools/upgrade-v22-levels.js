#!/usr/bin/env node
'use strict';
// v22: Sawtooth ("鬆弛有度") difficulty curve for 倉鼠美食家 levels 5–200.
// Levels 1–4 are kept exactly as shipped in v21 (onboarding + first brain-teasers).
const fs = require('fs');
const path = require('path');
const Hamster = require('../games/07-hamster/logic.js');
const LEVELS_PATH = path.join(__dirname, '../games/07-hamster/levels.js');
const origLevels = require(process.env.V22_BASE || path.join(__dirname, 'levels-v21-base.js'));

const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function lerp(a, b, t) { return a + (b - a) * Math.max(0, Math.min(1, t)); }

// Macro board size by level (before per-position sawtooth offset)
function macroSize(id) {
  if (id <= 20) return lerp(20, 24, (id - 5) / 15);
  if (id <= 80) return lerp(24, 30, (id - 21) / 59);
  return lerp(30, 36, (id - 81) / 119);
}

// Role per position inside the 10-level cycle
function roleOf(id) {
  const pos = id % 10;
  return { 5: 'hard', 6: 'relief', 7: 'spot', 8: 'build', 9: 'preboss', 0: 'super', 1: 'celeb', 2: 'warm', 3: 'twist', 4: 'prehard' }[pos];
}

function specFor(id, paletteSize) {
  const role = roleOf(id);
  const late = id >= 81, mid = id >= 21 && id < 81;
  const base = macroSize(id);
  const sizeOff = { hard: 1, relief: -2, spot: 0, build: 1, preboss: -1, super: 2, celeb: -3, warm: -1, twist: 0, prehard: 0 }[role];
  let size = Math.round(base + sizeOff);
  size = Math.max(16, Math.min(38, size));

  // Colour targets (distinct colours on the board). Relief always one below the neighbouring peak where possible.
  let colors;
  if (id <= 12) {
    colors = { hard: 6, relief: 4, spot: 5, build: 5, preboss: 5, super: 6, celeb: 4, warm: 5, twist: 5, prehard: 5 }[role];
    if (id <= 9 && role === 'hard') colors = 6;
  } else if (id <= 20) {
    colors = { hard: 7, relief: 6, spot: 6, build: 7, preboss: 6, super: 7, celeb: 6, warm: 6, twist: 6, prehard: 7 }[role];
  } else if (mid) {
    colors = { hard: 7, relief: 6, spot: 7, build: 7, preboss: 7, super: 8, celeb: 6, warm: 6, twist: 7, prehard: 7 }[role];
  } else {
    colors = { hard: 8, relief: 7, spot: 7, build: 8, preboss: 7, super: 9, celeb: 6, warm: 7, twist: 7, prehard: 8 }[role];
  }
  if (id >= 13) colors = Math.max(6, colors);
  colors = Math.min(colors, paletteSize);

  const pace = role === 'hard' ? 'hard' : role === 'super' ? 'super' : (role === 'relief' || role === 'celeb') ? 'easy' : 'normal';

  // Linked chain groups (horizontal, same row)
  let groups = { hard: 3, relief: 1, spot: 0, build: 2, preboss: 1, super: 4, celeb: 0, warm: 1, twist: 2, prehard: 2 }[role];
  if (late) groups += (role === 'super' || role === 'hard') ? 1 : 0;
  if (mid && (role === 'super')) groups += 1;
  // pos 7 spotlight alternates: chains-only on odd tens, blind-only on even tens
  const spotChains = Math.floor(id / 10) % 2 === 1;
  if (role === 'spot') groups = spotChains ? (late ? 2 : 1) : 0;
  if (role === 'celeb' && late) groups = 1;
  if (role === 'twist' && id < 13) groups = 1;

  const allow3 = (role === 'super' && id >= 10) || (role === 'hard' && id >= 25) || (role === 'build' && late);
  const packages = (role === 'hard' || role === 'super') ? 4 : 0;

  // Hidden ? ratio among back-row boxes
  let hideRatio = { hard: 0.5, relief: 0.14, spot: 0.3, build: 0.36, preboss: 0.26, super: 0.6, celeb: 0.12, warm: 0.2, twist: 0.26, prehard: 0.32 }[role];
  if (role === 'spot') hideRatio = spotChains ? 0.12 : (late ? 0.42 : 0.34);
  const hideInLink = (role === 'super' && id >= 10) || (role === 'hard' && id >= 15) || (role === 'build' && id >= 28);

  const cols = 5;
  const minCap = Math.max(8, Math.round(size * (role === 'relief' || role === 'celeb' ? 0.9 : 0.75)));
  const maxCap = Math.max(minCap + 4, Math.round(size * (role === 'super' ? 1.6 : 1.35)));
  return { role, pace, size, cols, colors, groups, allow3, packages, hideRatio, hideInLink, minCap, maxCap,
    trap: role === 'hard' || role === 'super' || role === 'build' || role === 'prehard' };
}

function pickPalette(palette, want, id) {
  const keys = Object.keys(palette || {}).map(Number).filter(n => n > 0 && palette[n]).sort((a, b) => a - b);
  const rot = (id * 3) % keys.length;
  const rotated = keys.slice(rot).concat(keys.slice(0, rot));
  const pal = rotated.slice(0, Math.min(want, rotated.length));
  return pal;
}

function buildLayeredGrid(origGrid, palette, spec, id) {
  const size = spec.size;
  const oh = origGrid.length, ow = origGrid[0].length;
  const pal = pickPalette(palette, spec.colors, id);
  const relief = spec.role === 'relief' || spec.role === 'celeb';
  // Relief boards: broad, simple bands (low occlusion). Peaks: many thin concentric layers (deep occlusion).
  const L0 = [pal[0], pal[Math.min(1, pal.length - 1)]];
  const L1 = [pal[Math.min(2, pal.length - 1)], pal[Math.min(3, pal.length - 1)]];
  const L2 = pal.slice(4);
  if (!L2.length) L2.push(pal[pal.length - 1]);
  const grid = Array.from({ length: size }, () => new Array(size).fill(0));
  const mid = Math.floor(size / 2);
  const deep = spec.role === 'hard' || spec.role === 'super';
  const r0 = Math.max(2, Math.floor(size * (relief ? 0.2 : deep ? 0.12 : 0.14)));
  const r1 = r0 + Math.max(2, Math.floor(size * (relief ? 0.24 : 0.16)));
  const coreSpan = Math.max(4, size - r1 * 2);
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const d = Math.min(r, c, size - 1 - r, size - 1 - c);
      const q = (r < mid ? 0 : 2) + (c < mid ? 0 : 1);
      if (d < r0) {
        grid[r][c] = deep ? (d < Math.ceil(r0 / 2) ? L0[0] : L0[1]) : L0[q % 2];
      } else if (d < r1) {
        grid[r][c] = L1[(q + (d & 1)) % 2];
      } else {
        const sr = Math.min(oh - 1, Math.floor((r - r1) * oh / coreSpan));
        const sc = Math.min(ow - 1, Math.floor((c - r1) * ow / coreSpan));
        const origV = origGrid[sr][sc] || 1;
        grid[r][c] = L2[origV % L2.length];
      }
    }
  }
  // Make sure the target colour count is actually present (small boards / relief simplification can drop colours)
  const present = () => { const s = new Set(); grid.forEach(row => row.forEach(v => s.add(v))); return s; };
  let s = present();
  const missing = pal.filter(p => !s.has(p));
  // paint missing colours as small patches inside the core
  missing.forEach((col, k) => {
    const rr = r1 + 1 + (k % 2);
    for (let c = r1 + 1 + k * 2; c < Math.min(size - r1 - 1, r1 + 3 + k * 2); c++) {
      if (rr < size - r1) grid[rr][c] = col;
    }
  });
  s = present();
  if (s.size > spec.colors) {
    const counts = {};
    grid.forEach(row => row.forEach(v => counts[v] = (counts[v] || 0) + 1));
    const keep = [...s].sort((a, b) => counts[b] - counts[a]).slice(0, spec.colors);
    const target = keep[0];
    grid.forEach((row, r) => row.forEach((v, c) => { if (!keep.includes(v)) grid[r][c] = target; }));
  }
  return grid;
}

function planPackages(grid, want) {
  if (!want) return null;
  const h = grid.length, w = grid[0].length;
  const pkgSize = h >= 24 ? 4 : 3;
  const margin = Math.max(3, Math.floor((h - pkgSize * 2) / 3));
  const positions = [
    { r: margin, c: margin },
    { r: margin, c: w - margin - pkgSize },
    { r: h - margin - pkgSize, c: margin },
    { r: h - margin - pkgSize, c: w - margin - pkgSize },
  ].slice(0, want);
  const insideAny = (r, c) => positions.some(p => r >= p.r && r < p.r + pkgSize && c >= p.c && c < p.c + pkgSize);
  const outsideCounts = {};
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const v = grid[r][c];
    if (v && !insideAny(r, c)) outsideCounts[v] = (outsideCounts[v] || 0) + 1;
  }
  const sortedColors = Object.keys(outsideCounts).map(Number).filter(c => outsideCounts[c] >= 14)
    .sort((a, b) => outsideCounts[b] - outsideCounts[a]);
  if (!sortedColors.length) return null;
  const crates = [];
  for (let i = 0; i < positions.length; i++) {
    const p = positions[i];
    const bindColor = sortedColors[i % sortedColors.length];
    const avail = outsideCounts[bindColor];
    const frac = [0.38, 0.54, 0.68, 0.80][i % 4];
    const n = Math.max(10, Math.min(avail - 3, Math.round(avail * frac)));
    crates.push({ r: p.r, c: p.c, h: pkgSize, w: pkgSize, n, kind: 'package', global: false, bindColor, color: (i % 4) + 1 });
  }
  return crates;
}

function peelSequenceFast(grid, crates, minCap, maxCap, rng) {
  const h = grid.length, w = grid[0].length;
  const g = grid.map(row => row.slice());
  const cr = crates ? crates.map(c => Object.assign({}, c)) : [];
  const air = Array.from({ length: h }, () => new Uint8Array(w));
  const seq = [];
  function floodAirFrom(seeds) {
    const q = seeds.slice();
    while (q.length) {
      const [r, c] = q.pop();
      for (let d = 0; d < 4; d++) {
        const nr = r + DIRS[d][0], nc = c + DIRS[d][1];
        if (nr < 0 || nc < 0 || nr >= h || nc >= w) continue;
        if (g[nr][nc] !== 0 || air[nr][nc]) continue;
        air[nr][nc] = 1;
        q.push([nr, nc]);
      }
    }
  }
  function isCovered(r, c) {
    for (let i = 0; i < cr.length; i++) {
      const k = cr[i];
      if (k.n > 0 && r >= k.r && r < k.r + k.h && c >= k.c && c < k.c + k.w) return true;
    }
    return false;
  }
  function isExposedCell(r, c) {
    if (!g[r][c] || isCovered(r, c)) return false;
    if (r === 0 || c === 0 || r === h - 1 || c === w - 1) return true;
    return !!(air[r - 1][c] || air[r + 1][c] || air[r][c - 1] || air[r][c + 1]);
  }
  let rem = 0;
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) if (g[r][c]) rem++;
  let guard = 0;
  while (rem > 0 && guard++ < 400) {
    const expByColor = {};
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
      if (isExposedCell(r, c)) { const col = g[r][c]; expByColor[col] = (expByColor[col] || 0) + 1; }
    }
    const colors = Object.keys(expByColor).map(Number);
    if (!colors.length) break;
    const activeBind = new Set();
    for (const k of cr) if (k.n > 0 && k.bindColor) activeBind.add(k.bindColor);
    colors.sort((a, b) => {
      const ab = activeBind.has(a) ? 1 : 0, bb = activeBind.has(b) ? 1 : 0;
      if (ab !== bb) return bb - ab;
      return expByColor[b] - expByColor[a];
    });
    const pickColor = (colors.length > 1 && rng() < 0.25) ? colors[1] : colors[0];
    const targetCap = minCap + Math.floor(rng() * (maxCap - minCap + 1));
    let taken = 0;
    while (taken < targetCap) {
      let fr = -1, fc = -1;
      outer: for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
        if (g[r][c] === pickColor && isExposedCell(r, c)) { fr = r; fc = c; break outer; }
      }
      if (fr < 0) break;
      g[fr][fc] = 0; air[fr][fc] = 1; floodAirFrom([[fr, fc]]);
      taken += 1; rem -= 1;
      for (const k of cr) {
        if (k.n <= 0) continue;
        if (k.bindColor) { if (pickColor === k.bindColor) k.n -= 1; }
        else if (k.global) k.n -= 1;
      }
    }
    if (taken > 0) seq.push({ c: pickColor, n: taken });
    else break;
  }
  const merged = [];
  for (const b of seq) {
    if (merged.length && merged[merged.length - 1].c === b.c && merged[merged.length - 1].n + b.n <= maxCap + 6) merged[merged.length - 1].n += b.n;
    else merged.push(b);
  }
  return { ok: rem === 0, seq: merged, rem };
}

function buildColumnsAndSolution(seq, spec, id, rng) {
  const numCols = spec.cols;
  const columns = Array.from({ length: numCols }, () => []);
  const solution = [];
  const hardLike = spec.trap;
  const splitPoint = Math.floor(seq.length * (spec.pace === 'super' ? 0.5 : spec.pace === 'hard' ? 0.44 : 0.24));
  const primaryCol = (id % 2 === 0) ? 0 : (numCols - 1);
  const trapCols = [];
  for (let c = 0; c < numCols; c++) if (c !== primaryCol) trapCols.push(c);
  const colOrder = Array.from({ length: numCols }, (_, i) => i);
  const wantGroups = Math.min(spec.groups, Math.max(0, Math.floor(seq.length / 3)));
  let madeGroups = 0;
  let nextLinkAt = hardLike ? Math.min(seq.length - 3, splitPoint + trapCols.length) : Math.min(seq.length - 3, 3);

  function findSameRowSlice(sz, preferTrap) {
    const cands = [];
    for (let base = 0; base <= numCols - sz; base++) {
      const h0 = columns[base].length;
      let same = true;
      for (let k = 1; k < sz; k++) if (columns[base + k].length !== h0) { same = false; break; }
      if (!same) continue;
      let allTrap = true;
      for (let k = 0; k < sz; k++) if (!trapCols.includes(base + k)) { allTrap = false; break; }
      if (preferTrap && !allTrap) continue;
      cands.push({ base, h0 });
    }
    if (!cands.length) return -1;
    cands.sort((a, b) => (a.h0 !== b.h0 ? a.h0 - b.h0 : Math.abs(a.base - 1) - Math.abs(b.base - 1)));
    return cands[0].base;
  }
  function pickEqualizingCol(pool) {
    let bestC = pool[0], bestH = Infinity;
    for (const c of pool) { const h = columns[c].length + rng() * 0.05; if (h < bestH) { bestH = h; bestC = c; } }
    return bestC;
  }

  let i = 0;
  while (i < seq.length) {
    const want3 = spec.allow3 && i + 3 <= seq.length && (spec.pace === 'super' || madeGroups % 2 === 1);
    const sz = want3 ? 3 : 2;
    if (madeGroups < wantGroups && i >= nextLinkAt && i + 2 <= seq.length) {
      let useSz = sz;
      let baseCol = findSameRowSlice(useSz, hardLike && madeGroups === 0);
      if (baseCol < 0 && useSz === 3) { useSz = 2; baseCol = findSameRowSlice(2, hardLike && madeGroups === 0); }
      if (baseCol < 0) { baseCol = findSameRowSlice(useSz, false); }
      if (baseCol < 0 && useSz === 3) { useSz = 2; baseCol = findSameRowSlice(2, false); }
      if (baseCol >= 0 && i + useSz <= seq.length) {
        const colsUsed = [];
        for (let k = 0; k < useSz; k++) colsUsed.push(baseCol + k);
        const sharedRow = columns[baseCol].length;
        for (let k = 0; k < useSz; k++) {
          const colIdx = colsUsed[k];
          const mates = [];
          if (k > 0) mates.push(colsUsed[k - 1]);
          if (k < useSz - 1) mates.push(colsUsed[k + 1]);
          const hideLinked = !!(spec.hideInLink && (sharedRow >= 1 || (id >= 20 && k === useSz - 1 && colsUsed[k - 1] !== 0)) && (k === useSz - 1 || (useSz === 3 && k === 1)));
          columns[colIdx].push({ c: seq[i + k].c, n: seq[i + k].n, hidden: hideLinked, link: mates.length === 1 ? mates[0] : mates });
        }
        solution.push(colsUsed[0]);
        i += useSz;
        madeGroups += 1;
        const remain = seq.length - i;
        const gap = Math.max(1, Math.floor(remain / Math.max(1, wantGroups - madeGroups + 1)));
        nextLinkAt = i + Math.min(2, gap);
        continue;
      }
    }
    let pool;
    if (hardLike && i < splitPoint) pool = [primaryCol];
    else if (hardLike && i >= splitPoint) {
      const emptyTrap = trapCols.filter(c => columns[c].length < 1);
      if (emptyTrap.length) pool = emptyTrap;
      else {
        const minTrap = Math.min(...trapCols.map(c => columns[c].length));
        const minAll = Math.min(...colOrder.map(c => columns[c].length));
        pool = minTrap <= minAll + 1 ? trapCols : colOrder;
      }
    } else pool = colOrder;
    const colIdx = pickEqualizingCol(pool);
    columns[colIdx].push({ c: seq[i].c, n: seq[i].n, hidden: false });
    solution.push(colIdx);
    i += 1;
  }
  // Assign ? blind boxes on unlinked back-row boxes to hit the role's hide ratio.
  const cand = [];
  let back = 0, alreadyHidden = 0;
  columns.forEach((col, c) => col.forEach((b, r) => {
    if (r === 0) return;
    back++;
    if (b.hidden) { alreadyHidden++; return; }
    if (b.link == null) cand.push([c, r]);
  }));
  const wantHidden = Math.max(1, Math.round(back * spec.hideRatio));
  // shuffle candidates deterministically
  for (let k = cand.length - 1; k > 0; k--) { const j = Math.floor(rng() * (k + 1)); [cand[k], cand[j]] = [cand[j], cand[k]]; }
  let hid = alreadyHidden;
  for (const [c, r] of cand) {
    if (hid >= wantHidden) break;
    if (hid >= back - 1) break;
    columns[c][r].hidden = true; hid++;
  }
  // never leave an unlinked top box hidden
  columns.forEach(col => { if (col[0] && col[0].hidden && col[0].link == null) col[0].hidden = false; });
  return { columns, solution };
}

function countColors(grid) { const s = new Set(); grid.forEach(r => r.forEach(v => s.add(v))); return s.size; }

const out = origLevels.map(orig => {
  const id = orig.id;
  if (id <= 4) return orig;
  const paletteSize = Object.keys(orig.palette || {}).length;
  const spec = specFor(id, paletteSize);
  let built = null;
  for (let attempt = 0; attempt < 12 && !built; attempt++) {
    const rng = mulberry32(id * 7919 + attempt * 541 + 2222);
    const grid = buildLayeredGrid(orig.grid, orig.palette, spec, id);
    const crates = planPackages(grid, spec.packages);
    if (spec.packages && (!crates || crates.length < spec.packages)) continue;
    const peeled = peelSequenceFast(grid, crates, spec.minCap, spec.maxCap, rng);
    if (!peeled.ok) continue;
    const { columns, solution } = buildColumnsAndSolution(peeled.seq, spec, id, rng);
    const cand = {
      id, name: orig.name, chapter: Math.floor((id - 1) / 10) + 1, pace: spec.pace,
      par: solution.length, palette: orig.palette, grid, columns, solution
    };
    if (crates && crates.length) cand.crates = crates;
    if (orig.dualNest) cand.dualNest = true;
    if (id === 50 || id === 200) {
      const firstTap = {};
      solution.forEach((cIdx, stepIdx) => { if (firstTap[cIdx] == null) firstTap[cIdx] = stepIdx; });
      const order = Object.keys(firstTap).map(Number).sort((a, b) => firstTap[b] - firstTap[a]);
      for (const lockCol of order) {
        if (firstTap[lockCol] < 1) continue;
        const keyCand = Object.assign({}, cand, { key: { r: 0, c: 0, col: lockCol } });
        if (Hamster.replay(keyCand).ok) { cand.key = keyCand.key; break; }
      }
      if (!cand.key) continue;
    }
    const info = Hamster.validateLevel(cand);
    const rep = Hamster.replay(cand);
    if (!info.ok || !rep.ok) continue;
    built = cand;
  }
  if (!built) throw new Error('Failed to build Lv.' + id);
  return built;
});

// Post-pass 1: some levels id>=20 keep a linked ? box on the front row (existing v16 rule).
for (const lv of out) {
  if (lv.id < 20) continue;
  let ok = false;
  for (let ci = 0; ci < lv.columns.length && !ok; ci++) {
    const b = lv.columns[ci][0];
    if (!b || b.link == null || b.hidden) continue;
    b.hidden = true;
    if (Hamster.replay(lv).ok && Hamster.validateLevel(lv).ok) ok = true; else b.hidden = false;
  }
}
// Post-pass 2: levels 13+ must keep a dark outline colour; rename the rarest non-7/9 colour to an unused dark palette colour.
function lumOf(hex) { const n = parseInt(String(hex).slice(1), 16); return ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.6 + (n & 255) * 0.1; }
function outlinedOf(lv) {
  if (lv.grid.some(r => r.indexOf(8) >= 0)) return true;
  return lv.grid.some(r => r.some(c => c !== 7 && c !== 9 && lv.palette[c] && lumOf(lv.palette[c]) < 110));
}
out.forEach((lv, i) => {
  if (i < 12 || outlinedOf(lv)) return;
  const used = new Set();
  lv.grid.forEach(r => r.forEach(v => used.add(v)));
  const dark = Object.keys(lv.palette).map(Number).filter(k => k !== 7 && k !== 9 && !used.has(k) && lumOf(lv.palette[k]) < 110);
  if (!dark.length) throw new Error('No dark outline colour for Lv.' + lv.id);
  const cnt = {};
  lv.grid.forEach(r => r.forEach(v => { cnt[v] = (cnt[v] || 0) + 1; }));
  const src = Object.keys(cnt).map(Number).filter(k => k !== 7 && k !== 9).sort((a, b) => cnt[a] - cnt[b])[0];
  const dst = dark[0];
  lv.grid.forEach(r => r.forEach((v, c) => { if (v === src) r[c] = dst; }));
  lv.columns.forEach(col => col.forEach(b => { if (b.c === src) b.c = dst; }));
  (lv.crates || []).forEach(k => { if (k.bindColor === src) k.bindColor = dst; });
});

const fileText = "(function (root, factory) {\n  var data = factory();\n  if (typeof module !== 'undefined' && module.exports) module.exports = data;\n  root.HamsterLevels = data;\n})(typeof globalThis !== 'undefined' ? globalThis : this, function () {\n  return " + JSON.stringify(out) + ";\n});\n";
fs.writeFileSync(process.env.V22_OUT || LEVELS_PATH, fileText, 'utf8');
console.log('Wrote levels', out.length);
