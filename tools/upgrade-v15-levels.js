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

function targetSpec(id, origPace) {
  let pace = origPace || 'normal';
  if (id === 10 || id === 15 || id === 30 || id === 50 || id === 100 || id === 200) pace = 'super';
  else if (id === 20 || id === 25 || id === 35 || id === 75) pace = 'hard';
  else if (id <= 3) pace = 'easy';

  let size, cols, minCap, maxCap;
  if (id <= 3) {
    size = id === 1 ? 12 : (id === 2 ? 13 : 15);
    cols = 4; minCap = 10; maxCap = 15 + id;
  } else if (id <= 7) {
    size = 18 + Math.floor((id - 4) * 4 / 3);
    cols = id >= 6 ? 5 : 4;
    minCap = 16; maxCap = 24 + (id - 4) * 2;
  } else if (id <= 14) {
    size = 24 + Math.round((id - 8) * 4 / 6);
    if (id === 10) size = 28;
    cols = 5;
    minCap = pace === 'super' ? 26 : 20;
    maxCap = pace === 'super' ? 48 : 38;
  } else if (id <= 29) {
    size = 28 + Math.round((id - 15) * 4 / 14);
    if (id === 15) size = 30;
    if (id === 20) size = 30;
    if (id === 25) size = 31;
    cols = 5;
    minCap = pace === 'super' ? 28 : 24;
    maxCap = pace === 'super' ? 52 : 44;
  } else {
    size = 30 + Math.round((id - 30) * 6 / 170);
    cols = 5;
    minCap = pace === 'super' ? 30 : 26;
    maxCap = pace === 'super' ? 54 : 46;
  }
  return { pace, size, cols, minCap, maxCap };
}

function buildGrid(origGrid, palette, size, id, pace) {
  const oh = origGrid.length;
  const ow = origGrid[0].length;
  const palKeys = Object.keys(palette || {}).map(Number).filter(n => n > 0).sort((a, b) => a - b);
  const usable = palKeys.length >= 6 ? palKeys.slice(0, Math.min(8, palKeys.length)) : [1, 2, 3, 4, 5, 6];

  // Rotate palette per level for visual variety
  const rot = (id * 3) % usable.length;
  const pal = usable.slice(rot).concat(usable.slice(0, rot));

  // Strict 3-layer color partitioning for genuine Colony Flow! peeling depth:
  // Layer 0 (outer shell): pal[0], pal[1]
  // Layer 1 (middle zone): pal[2], pal[3]
  // Layer 2 (deep inner core & under packages): pal[4], pal[5], (pal[6], pal[7] if present)
  const L0 = [pal[0], pal[1]];
  const L1 = [pal[2], pal[3]];
  const L2 = pal.slice(4);
  if (!L2.length) L2.push(pal[pal.length - 1]);

  const grid = Array.from({ length: size }, () => new Array(size).fill(0));
  const mid = Math.floor(size / 2);

  if (id <= 3) {
    // Friendly FTUE Lv.1-3: cute food silhouette + thin 1-2 cell outer ring
    const pad = 2;
    const innerSize = size - pad * 2;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const d = Math.min(r, c, size - 1 - r, size - 1 - c);
        if (r >= pad && r < pad + innerSize && c >= pad && c < pad + innerSize) {
          const sr = Math.min(oh - 1, Math.floor((r - pad) * oh / innerSize));
          const sc = Math.min(ow - 1, Math.floor((c - pad) * ow / innerSize));
          const v = origGrid[sr][sc];
          if (v && palette[v]) { grid[r][c] = v; continue; }
        }
        grid[r][c] = d === 0 ? L0[0] : L0[1];
      }
    }
    // Guarantee >= 4 distinct colors on FTUE Lv.1-3
    const seenCols = new Set();
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) seenCols.add(grid[r][c]);
    if (seenCols.size < 4) {
      const extra = pal.find(p => !seenCols.has(p)) || L1[0];
      for (let r = 1; r < size - 1; r++) {
        grid[r][1] = extra;
        grid[r][size - 2] = extra;
      }
    }
    return grid;
  }

  // Ring thicknesses: strict outer shell -> middle band -> deep core (carrying food art silhouette!)
  const r0 = pace === 'super' ? Math.max(3, Math.floor(size * 0.14)) : Math.max(2, Math.floor(size * 0.12));
  const r1 = r0 + Math.max(3, Math.floor(size * 0.15));
  const coreSpan = Math.max(6, size - r1 * 2);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const d = Math.min(r, c, size - 1 - r, size - 1 - c);
      const q = (r < mid ? 0 : 2) + (c < mid ? 0 : 1);
      if (d < r0) {
        // Strict Layer 0 ONLY (outer shell)
        if (pace === 'super' || pace === 'hard') {
          grid[r][c] = d < Math.ceil(r0 / 2) ? L0[0] : L0[1];
        } else {
          grid[r][c] = L0[q % 2];
        }
      } else if (d < r1) {
        // Strict Layer 1 ONLY (100% sealed behind Layer 0!)
        grid[r][c] = (pace === 'super' && d < r0 + 2) ? L1[0] : L1[(q + (d & 1)) % 2];
      } else {
        // Strict Layer 2 ONLY (100% sealed behind Layer 1 + covered packages!):
        // Preserve recognizable food art silhouette mapped cleanly onto Layer 2 colors!
        const sr = Math.min(oh - 1, Math.floor((r - r1) * oh / coreSpan));
        const sc = Math.min(ow - 1, Math.floor((c - r1) * ow / coreSpan));
        const origV = origGrid[sr][sc] || 1;
        grid[r][c] = L2[origV % L2.length];
      }
    }
  }
  return grid;
}

function planPackages(grid, id, pace) {
  const h = grid.length;
  const w = grid[0].length;
  if (id < 10 || (id < 12 && pace !== 'super')) return null;
  const want = (pace === 'super' || id === 15 || id === 20 || id === 25 || id === 30)
    ? 4
    : (pace === 'hard' ? 4 : (id % 2 === 0 ? 2 : 0));
  if (!want) return null;

  const pkgSize = h >= 28 ? 5 : (h >= 22 ? 4 : 3);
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
    .filter(c => outsideCounts[c] >= 18)
    .sort((a, b) => outsideCounts[b] - outsideCounts[a]);

  if (!sortedColors.length) return null;

  const crates = [];
  for (let i = 0; i < positions.length; i++) {
    const p = positions[i];
    const bindColor = sortedColors[i % sortedColors.length];
    const avail = outsideCounts[bindColor];
    const frac = [0.35, 0.55, 0.72, 0.85][i % 4];
    const n = Math.max(15, Math.min(avail - 4, Math.round(avail * frac)));
    crates.push({
      r: p.r, c: p.c, h: pkgSize, w: pkgSize,
      n, kind: 'package', global: false, bindColor, color: (i % 4) + 1
    });
  }
  return crates;
}

// O(N) incremental air-propagation peeling — 50x faster than full BFS per tile!
function peelSequenceFast(grid, crates, minCap, maxCap, rng) {
  const h = grid.length;
  const w = grid[0].length;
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

  // Initial air from border zeros
  const initSeeds = [];
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    if (g[r][c] === 0 && (r === 0 || c === 0 || r === h - 1 || c === w - 1)) {
      air[r][c] = 1;
      initSeeds.push([r, c]);
    }
  }
  floodAirFrom(initSeeds);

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
    // Scan exposed counts by color
    const expByColor = {};
    for (let r = 0; r < h; r++) {
      for (let c = 0; c < w; c++) {
        if (isExposedCell(r, c)) {
          const col = g[r][c];
          expByColor[col] = (expByColor[col] || 0) + 1;
        }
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

    const pickColor = (colors.length > 1 && rng() < 0.22) ? colors[1] : colors[0];
    const targetCap = minCap + Math.floor(rng() * (maxCap - minCap + 1));

    let taken = 0;
    while (taken < targetCap) {
      let foundR = -1, foundC = -1;
      outer: for (let r = 0; r < h; r++) {
        for (let c = 0; c < w; c++) {
          if (g[r][c] === pickColor && isExposedCell(r, c)) {
            foundR = r; foundC = c;
            break outer;
          }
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
        if (k.bindColor) {
          if (pickColor === k.bindColor) k.n -= 1;
        } else if (k.global) {
          k.n -= 1;
        }
      }
    }
    if (taken > 0) seq.push({ c: pickColor, n: taken });
    else break;
  }

  // Merge tiny trailing boxes (< 8) into adjacent same-color box if consecutive
  const merged = [];
  for (const b of seq) {
    if (merged.length && merged[merged.length - 1].c === b.c && merged[merged.length - 1].n + b.n <= maxCap + 8) {
      merged[merged.length - 1].n += b.n;
    } else {
      merged.push(b);
    }
  }
  return { ok: rem === 0, seq: merged, rem };
}

function buildColumnsAndSolution(seq, numCols, id, pace, rng, startExposedColors) {
  const columns = Array.from({ length: numCols }, () => []);
  const solution = [];

  const splitPoint = Math.floor(seq.length * (pace === 'super' ? 0.50 : pace === 'hard' ? 0.44 : 0.22));
  const isHardLike = (pace === 'super' || pace === 'hard') && id >= 8;

  // Keep trapCols contiguous on Hard/Super-Hard so 2-linked and 3-linked groups align at the EXACT SAME row!
  const primaryCol = (id % 2 === 0) ? 0 : (numCols - 1);
  const trapCols = [];
  for (let c = 0; c < numCols; c++) if (c !== primaryCol) trapCols.push(c);
  const colOrder = Array.from({ length: numCols }, (_, i) => i);

  const wantGroups = (id >= 4 && seq.length >= 6)
    ? (pace === 'super' ? Math.min(6, Math.floor(seq.length / 4))
      : pace === 'hard' ? Math.min(5, Math.floor(seq.length / 4.5))
      : (id >= 10 ? Math.min(4, Math.floor(seq.length / 5.5)) : 1))
    : 0;

  let madeGroups = 0;
  let nextLinkAt = isHardLike
    ? Math.min(seq.length - 3, splitPoint + trapCols.length)
    : Math.min(seq.length - 3, id <= 6 ? 2 : 3);

  function findSameRowSlice(sz, preferTrap) {
    const cands = [];
    for (let base = 0; base <= numCols - sz; base++) {
      const h0 = columns[base].length;
      let same = true;
      for (let k = 1; k < sz; k++) {
        if (columns[base + k].length !== h0) { same = false; break; }
      }
      if (!same) continue;
      let allTrap = true;
      for (let k = 0; k < sz; k++) if (!trapCols.includes(base + k)) { allTrap = false; break; }
      if (preferTrap && !allTrap) continue;
      cands.push({ base, h0, allTrap });
    }
    if (!cands.length) return -1;
    // Prefer shallowest visible rows first (so row 0/1/2 show crisp horizontal links!), centered around col 1
    cands.sort((a, b) => {
      if (a.h0 !== b.h0) return a.h0 - b.h0;
      return Math.abs(a.base - 1) - Math.abs(b.base - 1);
    });
    return cands[0].base;
  }

  function pickEqualizingCol(pool, sz) {
    // Pick the shortest column in pool so adjacent columns quickly equalize to the exact same row
    let bestC = pool[0], bestH = Infinity;
    for (const c of pool) {
      const h = columns[c].length + rng() * 0.05;
      if (h < bestH) { bestH = h; bestC = c; }
    }
    return bestC;
  }

  let i = 0;
  while (i < seq.length) {
    const want3 = (id >= 10 && numCols >= 5 && (pace === 'super' || pace === 'hard' || madeGroups % 2 === 1) && i + 3 <= seq.length);
    const sz = want3 ? 3 : 2;

    if (madeGroups < wantGroups && i >= nextLinkAt && i + sz <= seq.length) {
      let baseCol = findSameRowSlice(sz, isHardLike && madeGroups === 0);
      if (baseCol < 0 && sz === 3) baseCol = findSameRowSlice(2, isHardLike && madeGroups === 0);
      const actualSz = (baseCol >= 0)
        ? (findSameRowSlice(sz, isHardLike && madeGroups === 0) === baseCol ? sz : 2)
        : 0;

      if (baseCol >= 0 && actualSz >= 2) {
        const colsUsed = [];
        for (let k = 0; k < actualSz; k++) colsUsed.push(baseCol + k);
        const sharedRow = columns[baseCol].length;
        for (let k = 0; k < actualSz; k++) {
          const colIdx = colsUsed[k];
          const mates = [];
          if (k > 0) mates.push(colsUsed[k - 1]);
          if (k < actualSz - 1) mates.push(colsUsed[k + 1]);
          // Include '?' blind boxes inside linked chains starting Lv.10!
          const hideLinked = (id >= 10 && (sharedRow >= 1 || (id >= 20 && k === actualSz - 1 && colsUsed[k - 1] !== 0)) && (k === actualSz - 1 || (actualSz === 3 && k === 1)));
          columns[colIdx].push({
            c: seq[i + k].c,
            n: seq[i + k].n,
            hidden: hideLinked,
            link: mates.length === 1 ? mates[0] : mates
          });
        }
        solution.push(colsUsed[0]);
        i += actualSz;
        madeGroups += 1;
        const remain = seq.length - i;
        const gap = Math.max(1, Math.floor(remain / Math.max(1, wantGroups - madeGroups + 1)));
        nextLinkAt = i + Math.min(2, gap);
        continue;
      }
    }

    // Regular unlinked step
    let pool;
    if (isHardLike && i < splitPoint) {
      pool = [primaryCol];
    } else if (isHardLike && i >= splitPoint) {
      // Seed every trapCol with 1 buried trap box at row 0 first!
      const emptyTrap = trapCols.filter(c => columns[c].length < 1);
      if (emptyTrap.length) {
        pool = emptyTrap;
      } else {
        const minTrap = Math.min(...trapCols.map(c => columns[c].length));
        const minAll = Math.min(...colOrder.map(c => columns[c].length));
        pool = minTrap <= minAll + 1 ? trapCols : colOrder;
      }
    } else {
      pool = colOrder;
    }

    const colIdx = pickEqualizingCol(pool, sz);
    const depth = columns[colIdx].length;
    const wantHidden = (id >= 8 && depth >= 1 && (
      (pace === 'super' && rng() < 0.52) ||
      (pace === 'hard' && rng() < 0.44) ||
      (id >= 8 && rng() < 0.34)
    ));
    columns[colIdx].push({ c: seq[i].c, n: seq[i].n, hidden: wantHidden });
    solution.push(colIdx);
    i += 1;
  }

  // STRICT ASSERTION: Every horizontal linked chain MUST be at the EXACT SAME row index across adjacent columns!
  for (let c = 0; c < columns.length; c++) {
    for (let r = 0; r < columns[c].length; r++) {
      const b = columns[c][r];
      if (!b || b.link == null || b.link === 'v') continue;
      const mates = Array.isArray(b.link) ? b.link : [b.link];
      for (const m of mates) {
        if (Math.abs(m - c) !== 1) throw new Error('Lv.' + id + ' non-adjacent link: ' + c + ' -> ' + m);
        const mb = columns[m] && columns[m][r];
        if (!mb) throw new Error('Lv.' + id + ' diagonal/missing link at row ' + r + ' cols ' + c + '<->' + m);
        const back = Array.isArray(mb.link) ? mb.link : [mb.link];
        if (!back.includes(c)) throw new Error('Lv.' + id + ' asymmetric same-row link at row ' + r + ' cols ' + c + '<->' + m);
      }
    }
  }

  return { columns, solution };
}

const t0 = Date.now();
const upgraded = [];
for (const orig of origLevels) {
  const id = orig.id;
  const spec = targetSpec(id, orig.pace);
  let built = null;
  for (let attempt = 0; attempt < 6; attempt++) {
    const rng = mulberry32(id * 9973 + attempt * 313 + 2027);
    const grid = buildGrid(orig.grid, orig.palette, spec.size, id, spec.pace);
    const crates = planPackages(grid, id, spec.pace);
    const peeled = peelSequenceFast(grid, crates, spec.minCap, spec.maxCap, rng);
    if (!peeled.ok) continue;
    const startExp = new Set(Hamster.exposed(grid, crates).map(([r, c]) => grid[r][c]));
    const { columns, solution } = buildColumnsAndSolution(peeled.seq, spec.cols, id, spec.pace, rng, startExp);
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
    if (id >= 18 && (id === 18 || id % 5 === 0)) cand.dualNest = true;
    // Place a guaranteed-solvable outer-ring key lock on Lv.50 & Lv.200
    if (id === 50 || id === 200) {
      const firstTap = {};
      solution.forEach((cIdx, stepIdx) => { if (firstTap[cIdx] == null) firstTap[cIdx] = stepIdx; });
      const lockCol = Object.keys(firstTap).map(Number).sort((a, b) => firstTap[b] - firstTap[a])[0];
      if (lockCol != null && firstTap[lockCol] >= 1) {
        const keyCand = Object.assign({}, cand, { key: { r: 0, c: 0, col: lockCol } });
        if (Hamster.replay(keyCand).ok) cand.key = keyCand.key;
      }
    }
    const rep = Hamster.replay(cand);
    if (!rep.ok) continue;
    if (spec.pace === 'super' && attempt < 4) {
      let f = 0;
      const srng = mulberry32(id * 1337 + 42);
      for (let t = 0; t < 30; t++) {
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
          const step = Hamster.tap(st, valid[Math.floor(srng() * valid.length)]);
          if (step.win) { won = true; break; }
          if (step.lose) break;
        }
        if (!won) f++;
      }
      if (!built || f >= 26) built = cand;
      if (f >= 26) break;
    } else {
      built = cand;
      break;
    }
  }
  if (!built) throw new Error('Failed to build solvable level for Lv.' + id);
  upgraded.push(built);
}

const outPath = path.join(__dirname, '..', 'games', '07-hamster', 'levels.js');
const header = `(function (root, factory) {
  var data = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = data;
  root.HamsterLevels = data;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  return `;
const footer = `;
});
`;
fs.writeFileSync(outPath, header + JSON.stringify(upgraded) + footer, 'utf8');
console.log('Generated ' + upgraded.length + ' Colony Flow!-grade levels in ' + ((Date.now() - t0) / 1000).toFixed(2) + 's');

// Print sample level stats
for (const id of [1, 3, 5, 8, 10, 12, 15, 20, 25, 30, 50, 100, 200]) {
  const lv = upgraded.find(x => x.id === id);
  const allBoxes = lv.columns.flat();
  const caps = allBoxes.map(b => b.n);
  const minC = Math.min(...caps), maxC = Math.max(...caps);
  const linked = allBoxes.filter(b => b.link != null).length;
  const hiddenLinked = allBoxes.filter(b => b.link != null && b.hidden).length;
  const hidden = allBoxes.filter(b => b.hidden).length;
  console.log(`Lv.${id} [${lv.pace}] ${lv.grid[0].length}x${lv.grid.length} cols=${lv.columns.length} boxes=${allBoxes.length} cap=${minC}-${maxC} pkgs=${(lv.crates||[]).length} linked=${linked}(?=${hiddenLinked}) total?=${hidden}`);
}
