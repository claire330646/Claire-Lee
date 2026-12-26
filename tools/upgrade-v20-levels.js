#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const Hamster = require('../games/07-hamster/logic.js');
const origLevels = require('../games/07-hamster/levels.js');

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

function specFor(id) {
  if (id === 3) return { pace: 'normal', size: 16, cols: 4, minCap: 11, maxCap: 17, maxColors: 5, wantGroups: 1, packages: 0, hidden: false, hideInLink: false, trap: true };
  if (id === 4) return { pace: 'normal', size: 18, cols: 4, minCap: 13, maxCap: 20, maxColors: 6, wantGroups: 1, packages: 0, hidden: true, hideInLink: false, trap: true };
  if (id === 5) return { pace: 'hard',   size: 20, cols: 5, minCap: 14, maxCap: 22, maxColors: 7, wantGroups: 2, packages: 4, hidden: true, hideInLink: true,  trap: true };
  if (id === 6) return { pace: 'normal', size: 20, cols: 5, minCap: 16, maxCap: 25, maxColors: 7, wantGroups: 2, packages: 2, hidden: true, hideInLink: true,  trap: true };
  if (id === 7) return { pace: 'normal', size: 22, cols: 5, minCap: 17, maxCap: 27, maxColors: 8, wantGroups: 2, packages: 2, hidden: true, hideInLink: true,  trap: true };
  if (id === 8) return { pace: 'hard',   size: 24, cols: 5, minCap: 18, maxCap: 30, maxColors: 8, wantGroups: 3, packages: 4, hidden: true, hideInLink: true,  trap: true };
  if (id === 9) return { pace: 'normal', size: 25, cols: 5, minCap: 20, maxCap: 32, maxColors: 8, wantGroups: 3, packages: 2, hidden: true, hideInLink: true,  trap: true };
  return null;
}

function buildLayeredGrid(origGrid, palette, spec, id) {
  const size = spec.size;
  const oh = origGrid.length;
  const ow = origGrid[0].length;
  const palKeys = Object.keys(palette || {}).map(Number).filter(n => n > 0).sort((a, b) => a - b);
  // Ensure palette[7] or dark outline color exists if needed, pick exact maxColors
  let pal;
  if (id === 3) {
    // High-contrast distinct colors on Cheese Lv.3: Sky Blue, Orange, Cocoa Brown, Mint, Bright Yellow
    pal = [7, 2, 6, 9, 1].filter(k => palette && palette[k]);
  } else {
    const rot = (id * 3) % palKeys.length;
    const rotated = palKeys.slice(rot).concat(palKeys.slice(0, rot));
    pal = rotated.slice(0, Math.min(spec.maxColors, rotated.length));
  }

  // Strict 3-layer occlusion: L0 (outer shell) seals L1 (middle ring) which seals L2 (core)
  const L0 = [pal[0], pal[1]];
  const L1 = [pal[2], pal[3]];
  const L2 = pal.slice(4);
  if (!L2.length) L2.push(pal[pal.length - 1]);

  const grid = Array.from({ length: size }, () => new Array(size).fill(0));
  const mid = Math.floor(size / 2);
  const r0 = spec.pace === 'hard' ? Math.max(2, Math.floor(size * 0.14)) : Math.max(2, Math.floor(size * 0.13));
  const r1 = r0 + Math.max(2, Math.floor(size * 0.17));
  const coreSpan = Math.max(4, size - r1 * 2);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const d = Math.min(r, c, size - 1 - r, size - 1 - c);
      const q = (r < mid ? 0 : 2) + (c < mid ? 0 : 1);
      if (d < r0) {
        // Layer 0 outer rim: alternating ring bands so player must peel L0[0] before L0[1] on hard, or quadrants on normal
        grid[r][c] = (spec.pace === 'hard' || id === 3) ? (d < Math.ceil(r0 / 2) ? L0[0] : L0[1]) : L0[q % 2];
      } else if (d < r1) {
        // Layer 1 middle band strictly sealed behind Layer 0
        grid[r][c] = L1[(q + (d & 1)) % 2];
      } else {
        // Layer 2 core strictly sealed behind Layer 1
        const sr = Math.min(oh - 1, Math.floor((r - r1) * oh / coreSpan));
        const sc = Math.min(ow - 1, Math.floor((c - r1) * ow / coreSpan));
        const origV = origGrid[sr][sc] || 1;
        grid[r][c] = L2[origV % L2.length];
      }
    }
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
  const sortedColors = Object.keys(outsideCounts)
    .map(Number)
    .filter(c => outsideCounts[c] >= 14)
    .sort((a, b) => outsideCounts[b] - outsideCounts[a]);

  if (!sortedColors.length) return null;

  const crates = [];
  for (let i = 0; i < positions.length; i++) {
    const p = positions[i];
    const bindColor = sortedColors[i % sortedColors.length];
    const avail = outsideCounts[bindColor];
    const frac = [0.38, 0.54, 0.68, 0.80][i % 4];
    const n = Math.max(10, Math.min(avail - 3, Math.round(avail * frac)));
    crates.push({
      r: p.r, c: p.c, h: pkgSize, w: pkgSize,
      n, kind: 'package', global: false, bindColor, color: (i % 4) + 1
    });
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
  while (rem > 0 && guard++ < 300) {
    const expByColor = {};
    for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
      if (isExposedCell(r, c)) {
        const col = g[r][c];
        expByColor[col] = (expByColor[col] || 0) + 1;
      }
    }
    const colors = Object.keys(expByColor).map(Number);
    if (!colors.length) break;

    const activeBind = new Set();
    for (const k of cr) if (k.n > 0 && k.bindColor) activeBind.add(k.bindColor);

    colors.sort((a, b) => {
      const ab = activeBind.has(a) ? 1 : 0;
      const bb = activeBind.has(b) ? 1 : 0;
      if (ab !== bb) return bb - ab;
      return expByColor[b] - expByColor[a];
    });

    const pickColor = (colors.length > 1 && rng() < 0.25) ? colors[1] : colors[0];
    const targetCap = minCap + Math.floor(rng() * (maxCap - minCap + 1));

    let taken = 0;
    while (taken < targetCap) {
      let foundR = -1, foundC = -1;
      outer: for (let r = 0; r < h; r++) {
        for (let c = 0; c < w; c++) {
          if (g[r][c] === pickColor && isExposedCell(r, c)) { foundR = r; foundC = c; break outer; }
        }
      }
      if (foundR < 0) break;
      g[foundR][foundC] = 0;
      air[foundR][foundC] = 1;
      floodAirFrom([[foundR, foundC]]);
      taken += 1;
      rem -= 1;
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
    if (merged.length && merged[merged.length - 1].c === b.c && merged[merged.length - 1].n + b.n <= maxCap + 6) {
      merged[merged.length - 1].n += b.n;
    } else {
      merged.push(b);
    }
  }
  return { ok: rem === 0, seq: merged, rem };
}

function buildColumnsAndSolution(seq, spec, id, rng) {
  const numCols = spec.cols;
  const columns = Array.from({ length: numCols }, () => []);
  const solution = [];

  // Put early outer-rim boxes into 1-2 primary cols and seed the other cols with buried inner-layer trap boxes at row 0!
  const splitPoint = Math.max(3, Math.floor(seq.length * (spec.pace === 'hard' ? 0.42 : 0.36)));
  const primaryCol = (id % 2 === 0) ? 0 : (numCols - 1);
  const trapCols = [];
  for (let c = 0; c < numCols; c++) if (c !== primaryCol) trapCols.push(c);
  const colOrder = Array.from({ length: numCols }, (_, i) => i);

  let madeGroups = 0;
  let nextLinkAt = Math.min(seq.length - 2, splitPoint + trapCols.length);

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
    cands.sort((a, b) => a.h0 !== b.h0 ? a.h0 - b.h0 : Math.abs(a.base - 1) - Math.abs(b.base - 1));
    return cands[0].base;
  }

  function pickEqualizingCol(pool) {
    let bestC = pool[0], bestH = Infinity;
    for (const c of pool) {
      const h = columns[c].length + rng() * 0.05;
      if (h < bestH) { bestH = h; bestC = c; }
    }
    return bestC;
  }

  let i = 0;
  while (i < seq.length) {
    const sz = 2;
    if (madeGroups < spec.wantGroups && i >= nextLinkAt && i + sz <= seq.length) {
      let baseCol = findSameRowSlice(sz, madeGroups === 0);
      if (baseCol < 0) baseCol = findSameRowSlice(sz, false);
      if (baseCol >= 0) {
        const colsUsed = [baseCol, baseCol + 1];
        const sharedRow = columns[baseCol].length;
        for (let k = 0; k < sz; k++) {
          const colIdx = colsUsed[k];
          const mate = colsUsed[1 - k];
          const hideLinked = !!(spec.hideInLink && sharedRow >= 1 && k === 1);
          columns[colIdx].push({
            c: seq[i + k].c,
            n: seq[i + k].n,
            hidden: hideLinked,
            link: mate
          });
        }
        solution.push(colsUsed[0]);
        i += sz;
        madeGroups += 1;
        const remain = seq.length - i;
        const gap = Math.max(1, Math.floor(remain / Math.max(1, spec.wantGroups - madeGroups + 1)));
        nextLinkAt = i + Math.min(2, gap);
        continue;
      }
    }

    let pool;
    if (spec.trap && i < splitPoint) {
      pool = [primaryCol];
    } else if (spec.trap && i >= splitPoint) {
      const emptyTrap = trapCols.filter(c => columns[c].length < 1);
      if (emptyTrap.length) pool = emptyTrap;
      else {
        const minTrap = Math.min(...trapCols.map(c => columns[c].length));
        const minAll = Math.min(...colOrder.map(c => columns[c].length));
        pool = minTrap <= minAll + 1 ? trapCols : colOrder;
      }
    } else {
      pool = colOrder;
    }

    const colIdx = pickEqualizingCol(pool);
    const depth = columns[colIdx].length;
    const wantHidden = !!(spec.hidden && depth >= 1 && (
      spec.pace === 'hard' ? rng() < 0.42 : rng() < 0.34
    ));
    columns[colIdx].push({ c: seq[i].c, n: seq[i].n, hidden: wantHidden });
    solution.push(colIdx);
    i += 1;
  }

  // Ensure at least 2 hidden boxes when spec.hidden is true
  if (spec.hidden) {
    let hidCount = 0;
    columns.forEach(col => col.forEach((b, r) => { if (r > 0 && b.hidden) hidCount++; }));
    if (hidCount < 2) {
      for (let c = 0; c < columns.length && hidCount < 3; c++) {
        for (let r = 1; r < columns[c].length && hidCount < 3; r++) {
          if (!columns[c][r].hidden && columns[c][r].link == null) {
            columns[c][r].hidden = true;
            hidCount++;
          }
        }
      }
    }
  }

  return { columns, solution };
}

function randomFailRate(cand, seed) {
  const rng = mulberry32(seed);
  let fails = 0;
  const trials = 40;
  for (let t = 0; t < trials; t++) {
    const st = Hamster.fresh(cand, 5);
    let won = false;
    for (let g = 0; g < 160; g++) {
      if (Hamster.countCells(st.grid) === 0) { won = true; break; }
      if (Hamster.clogged(st)) break;
      const valid = [];
      for (let c = 0; c < st.columns.length; c++) {
        if (!st.columns[c].length) continue;
        const cp = Hamster.cloneState(st);
        if (Hamster.place(cp, c).ok) valid.push(c);
      }
      if (!valid.length) break;
      const step = Hamster.tap(st, valid[Math.floor(rng() * valid.length)]);
      if (step.win) { won = true; break; }
    }
    if (!won) fails++;
  }
  return fails / trials;
}

const out = origLevels.map(orig => {
  const spec = specFor(orig.id);
  if (!spec) return orig;
  let best = null, bestFail = -1;
  for (let attempt = 0; attempt < 20; attempt++) {
    const rng = mulberry32(orig.id * 7919 + attempt * 541 + 2026);
    const grid = buildLayeredGrid(orig.grid, orig.palette, spec, orig.id);
    const crates = planPackages(grid, spec.packages);
    const peeled = peelSequenceFast(grid, crates, spec.minCap, spec.maxCap, rng);
    if (!peeled.ok) continue;
    const { columns, solution } = buildColumnsAndSolution(peeled.seq, spec, orig.id, rng);
    const cand = {
      id: orig.id,
      name: orig.name,
      chapter: Math.floor((orig.id - 1) / 10) + 1,
      pace: spec.pace,
      par: solution.length,
      palette: orig.palette,
      grid,
      columns,
      solution
    };
    if (crates && crates.length) cand.crates = crates;
    const info = Hamster.validateLevel(cand);
    const rep = Hamster.replay(cand);
    if (!info.ok || !rep.ok) continue;
    let hasLink = false;
    columns.forEach(col => col.forEach(b => { if (b.link != null) hasLink = true; }));
    if (spec.wantGroups > 0 && !hasLink) continue;
    const fr = randomFailRate(cand, orig.id * 313 + attempt);
    if (fr > bestFail) {
      bestFail = fr;
      best = cand;
    }
    if (fr >= 0.70) break;
  }
  if (!best) throw new Error('Failed to build Lv.' + orig.id);
  console.log(`Upgraded Lv.${orig.id}: pace=${best.pace} ${best.grid.length}x${best.grid[0].length} cols=${best.columns.length} blindTapFail=${Math.round(bestFail*100)}%`);
  return best;
});

const fileText = "(function (root, factory) {\n  var data = factory();\n  if (typeof module !== 'undefined' && module.exports) module.exports = data;\n  root.HamsterLevels = data;\n})(typeof globalThis !== 'undefined' ? globalThis : this, function () {\n  return " + JSON.stringify(out) + ";\n});\n";
fs.writeFileSync(path.join(__dirname, '../games/07-hamster/levels.js'), fileText, 'utf8');
console.log('Wrote updated games/07-hamster/levels.js');
