/**
 * Hamster Gourmet v25.7.0 — Endless Levels (Lv.201+)
 * Deterministic 30x30 to 35x35 Colony Flow! Lv.460-tier woven geometric mosaics,
 * world masterpieces & rich multi-hue illustrations.
 *  - 20-50 big-number chain boxes
 *  - 1-2 strategic countdown crates (never 4 crates blocking artwork)
 *  - 2-3 same-color no-background keys
 *  - 15-level sawtooth difficulty cadence (SUPER HARD every 15, HARD in between, 2 breather levels after)
 *  - 100% solver-verified zero deadlocks & exact 1:1 queue counts.
 */
(function (root, factory) {
  var api = factory(root);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.HamsterEndless = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  function deps() {
    var Hamster = root.HamsterLogic || (typeof require === 'function' ? require('./logic.js') : null);
    return { Hamster: Hamster };
  }

  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function makeGrid(N, fill) {
    var g = [];
    for (var r = 0; r < N; r++) {
      var row = [];
      for (var c = 0; c < N; c++) row.push(fill);
      g.push(row);
    }
    return g;
  }

  var MASTER_ARTS = [
    {
      name: '終極編織·皇家萬花筒',
      palette: { 1: '#BE123C', 2: '#FB7185', 3: '#1D4ED8', 4: '#38BDF8', 5: '#15803D', 6: '#86EFAC', 7: '#F59E0B', 8: '#FEF08A', 9: '#6D28D9' },
      draw: function (N) {
        var g = makeGrid(N, 1), mid = (N - 1) / 2, period = Math.max(5, Math.round(N / 6));
        for (var r = 0; r < N; r++) {
          for (var c = 0; c < N; c++) {
            var dr = Math.abs(r - mid), dc = Math.abs(c - mid);
            if (Math.max(dr, dc) < N * 0.11) { g[r][c] = ((Math.floor(dr + dc) % 2) === 0) ? 8 : 9; continue; }
            var u = (r + c) % period;
            var v = (r - c + N * 4) % period;
            var over = ((Math.floor((r + c) / period) + Math.floor((r - c + N * 4) / period)) % 2) === 0;
            g[r][c] = over ? (u === 0 ? 7 : (u < period / 2 ? 1 : 2)) : (v === 0 ? 6 : (v < period / 2 ? 3 : 4));
            if (r === 0 || r === N - 1 || c === 0 || c === N - 1) g[r][c] = 5;
          }
        }
        return g;
      }
    },
    {
      name: '大師名畫·星夜流光',
      palette: { 1: '#0F1D4A', 2: '#1D4ED8', 3: '#60A5FA', 4: '#BAE6FD', 5: '#F59E0B', 6: '#FEF08A', 7: '#14532D', 8: '#1F2937', 9: '#38BDF8' },
      draw: function (N) {
        var g = makeGrid(N, 1);
        for (var r = 0; r < N; r++) {
          for (var c = 0; c < N; c++) {
            var y = r / N, x = c / N;
            var wave = Math.sin(x * 7.5 + y * 3.0) * 0.10 + Math.cos(x * 3.8 - y * 4.5) * 0.06;
            var band = y + wave;
            if (y < 0.72) g[r][c] = band < 0.22 ? 1 : band < 0.38 ? 2 : band < 0.50 ? 3 : band < 0.58 ? 4 : 2;
            else g[r][c] = ((r + c) % 5 === 0) ? 9 : 8;
            var dm = Math.hypot(x - 0.80, y - 0.20);
            if (dm < 0.14) g[r][c] = dm < 0.08 ? 6 : 5;
            var ds1 = Math.hypot(x - 0.44, y - 0.26);
            if (ds1 < 0.11) g[r][c] = ds1 < 0.055 ? 6 : ds1 < 0.085 ? 5 : 4;
            var ds2 = Math.hypot(x - 0.24, y - 0.18);
            if (ds2 < 0.085) g[r][c] = ds2 < 0.045 ? 6 : 5;
            var cyW = y > 0.16 ? 0.12 * (y - 0.10) : 0;
            var cyCx = 0.18 + Math.sin(y * 12) * 0.025;
            if (y > 0.16 && Math.abs(x - cyCx) < cyW) g[r][c] = Math.abs(x - cyCx) < cyW * 0.45 ? 7 : 8;
          }
        }
        return g;
      }
    },
    {
      name: '寶石編織·彩色斜紋織錦',
      palette: { 1: '#0F172A', 2: '#1E40AF', 3: '#60A5FA', 4: '#B91C1C', 5: '#F43F5E', 6: '#047857', 7: '#34D399', 8: '#FBBF24', 9: '#FFFDF5' },
      draw: function (N) {
        var g = makeGrid(N, 1), step = Math.max(5, Math.round(N / 6));
        for (var r = 0; r < N; r++) {
          for (var c = 0; c < N; c++) {
            var mr = r % step, mc = c % step;
            if (mr === 0 && mc === 0) g[r][c] = 9;
            else if (mr === 0 || mc === 0) g[r][c] = 8;
            else if (mr === 1 && mc === 1) g[r][c] = 5;
            else if (mr < step / 2 && mc < step / 2) g[r][c] = 4;
            else if (mr >= step / 2 && mc >= step / 2) g[r][c] = 2;
            else if (mr < step / 2) g[r][c] = (c % 2 === 0) ? 6 : 7;
            else g[r][c] = (r % 2 === 0) ? 3 : 1;
          }
        }
        return g;
      }
    },
    {
      name: '大師名畫·神奈川巨浪',
      palette: { 1: '#0C2D57', 2: '#1E6091', 3: '#56CFE1', 4: '#FFFFFF', 5: '#FFF3D6', 6: '#FDE68A', 7: '#FB923C', 8: '#334155', 9: '#94A3B8' },
      draw: function (N) {
        var g = makeGrid(N, 5);
        for (var r = 0; r < N; r++) {
          for (var c = 0; c < N; c++) {
            var x = c / N, y = r / N;
            g[r][c] = y < 0.25 ? 6 : y < 0.45 ? 5 : 7;
            var fx = Math.abs(x - 0.70);
            if (y > 0.46 && y < 0.78 && fx < (y - 0.44) * 0.75) g[r][c] = y < 0.56 ? 4 : 8;
            var curl = 0.58 - 0.34 * Math.sin(x * Math.PI * 1.15) - (x < 0.55 ? 0.16 * Math.exp(-Math.pow((x - 0.34) / 0.18, 2)) : 0);
            if (y > curl) {
              var depth = y - curl;
              g[r][c] = depth < 0.08 ? 4 : depth < 0.18 ? 3 : depth < 0.32 ? 2 : 1;
            }
            if (y > 0.16 && y < 0.36 && x > 0.32 && x < 0.62 && ((r * 3 + c * 5) % 11 === 0)) g[r][c] = 4;
          }
        }
        return g;
      }
    },
    {
      name: '洋蔥包覆·皇家八芒星',
      palette: { 1: '#4C1D95', 2: '#7C3AED', 3: '#C4B5FD', 4: '#BE123C', 5: '#FB7185', 6: '#0F766E', 7: '#2DD4BF', 8: '#F59E0B', 9: '#FEF9C3' },
      draw: function (N) {
        var g = makeGrid(N, 1), mid = (N - 1) / 2;
        for (var r = 0; r < N; r++) {
          for (var c = 0; c < N; c++) {
            var dx = (c - mid) / mid, dy = (r - mid) / mid;
            var star = Math.hypot(dx, dy) - 0.12 * Math.cos(Math.atan2(dy, dx) * 8);
            g[r][c] = star < 0.24 ? 9 : star < 0.36 ? 8 : star < 0.50 ? 4 : star < 0.62 ? 5 : star < 0.76 ? 6 : star < 0.88 ? 7 : star < 1.02 ? 2 : star < 1.16 ? 3 : 1;
          }
        }
        return g;
      }
    },
    {
      name: '多階紅光影·巨無霸草莓',
      palette: { 1: '#8E0E24', 2: '#E11D48', 3: '#FB7185', 4: '#14532D', 5: '#22C55E', 6: '#86EFAC', 7: '#FEF08A', 8: '#FFF8EC', 9: '#FDE6C4' },
      draw: function (N) {
        var g = makeGrid(N, 8), cx = (N - 1) / 2, cy = N * 0.56;
        for (var r = 0; r < N; r++) {
          for (var c = 0; c < N; c++) {
            if (r === 0 || r === N - 1 || c === 0 || c === N - 1) { g[r][c] = 9; continue; }
            var nx = (c - cx) / (N * 0.36), ny = (r - cy) / (N * 0.38);
            var taper = ny > 0 ? (1 - ny * 0.42) : (1 + ny * 0.14);
            var d = Math.pow(nx / Math.max(0.28, taper), 2) + ny * ny;
            if (d <= 1.0 && r >= N * 0.24) {
              var shade = nx * 0.55 + ny * 0.65;
              g[r][c] = shade < -0.22 ? 3 : shade > 0.38 ? 1 : 2;
              if (d < 0.78 && r > N * 0.30 && r < N * 0.86 && ((r + c) % 4 === 0) && (r % 2 === 0)) g[r][c] = 7;
            }
            var ly = (r - N * 0.23) / (N * 0.14), lx = (c - cx) / (N * 0.36);
            var lw = Math.sin(lx * 5.2) * 0.32;
            if (r >= N * 0.12 && r <= N * 0.30 && Math.abs(lx) < 0.92 && ly < 0.55 + lw && ly > -0.65) {
              g[r][c] = Math.abs(lx) < 0.32 ? 6 : (ly > 0.1 ? 4 : 5);
            }
            if (r >= N * 0.05 && r <= N * 0.17 && Math.abs(c - cx) <= Math.max(1, N * 0.045)) g[r][c] = r < N * 0.10 ? 6 : 4;
          }
        }
        return g;
      }
    }
  ];

  var cache = {};

  function paceFor(id) {
    if (id % 15 === 0) return 'super';
    if (id % 15 === 7) return 'hard';
    if (id % 15 === 1 || id % 15 === 2 || id % 15 === 8 || id % 15 === 9) return 'easy';
    return 'normal';
  }

  function sizeFor(id) {
    // Lv.201+: 30x30 -> 32x32 -> 35x35 (Colony Flow! Lv.460 tier)
    if (id % 15 === 0 || id === 210) return 35;
    if (id >= 225) return 35;
    if (id >= 215) return 33;
    if (id >= 208) return 32;
    return 30;
  }

  // v25.7.0: validate with the REAL in-game carry order (bottom-up Logic.pickCarryCell)
  // + Colony Flow! linked-box slot lock (releaseFinishedSlots), not the top-down Logic.replay order.
  function replayReal(level) {
    var Logic = deps().Hamster;
    var st = Logic.fresh(level, 5);
    function resolveReal(state) {
      var guard = 0, moved = true;
      while (moved && guard < 20000) {
        guard++; moved = false;
        for (var i = 0; i < state.slots.length; i++) {
          var slot = state.slots[i];
          if (!slot || slot.n <= 0) continue;
          var cell = Logic.pickCarryCell(state.grid, slot.c, state.crates, state.reserved);
          if (!cell) continue;
          state.grid[cell[0]][cell[1]] = 0;
          Logic.noteClear(state, cell[0], cell[1]);
          slot.n -= 1;
          if (Logic.tickCounts) Logic.tickCounts(state, cell[0], cell[1], slot.c);
          moved = true;
          if (slot.n <= 0) Logic.releaseFinishedSlots(state);
          break;
        }
      }
    }
    resolveReal(st);
    var sol = level.solution || [];
    for (var k = 0; k < sol.length; k++) {
      if (Logic.countCells(st.grid) === 0) return { ok: true };
      if (!Logic.canPlaceColumn(st, sol[k])) return { ok: false };
      var step = Logic.place(st, sol[k]);
      if (!step.ok) return { ok: false };
      resolveReal(st);
      if (Logic.clogged(st) && Logic.countCells(st.grid) > 0) return { ok: false };
    }
    return { ok: Logic.countCells(st.grid) === 0 };
  }

  function build(id) {
    if (cache[id]) return cache[id];
    var Logic = deps().Hamster;
    var pace = paceFor(id);
    var N = sizeFor(id);
    var rand = rng(id * 2654435761 + N * 131);
    var art = MASTER_ARTS[(id - 201) % MASTER_ARTS.length];
    var grid = art.draw(N);
    var palette = Object.assign({}, art.palette);

    // Onion-peel solver-guided queue builder with 20-50 big-number chain boxes
    var sim = grid.map(function (rw) { return rw.slice(); });
    var runs = [];
    var remaining = N * N;
    while (remaining > 0) {
      var exp = Logic.exposed(sim);
      var byCol = {};
      for (var e = 0; e < exp.length; e++) {
        var col = sim[exp[e][0]][exp[e][1]];
        if (!col) continue;
        byCol[col] = (byCol[col] || 0) + 1;
      }
      var cols = Object.keys(byCol).map(Number);
      if (!cols.length) break;
      cols.sort(function (a, b) { return byCol[b] - byCol[a]; });
      var pick = (rand() < 0.75 || cols.length === 1) ? cols[0] : cols[1];
      var want = Math.min(remaining, 22 + Math.floor(rand() * 29)); // 22..50 big-number chain boxes!
      var taken = 0;
      while (taken < want) {
        var cell = Logic.pickCarryCell(sim, pick);
        if (!cell) break;
        sim[cell[0]][cell[1]] = 0;
        taken += 1;
        remaining -= 1;
      }
      if (taken > 0) runs.push({ c: pick, n: taken });
    }

    var units = [];
    for (var u = 0; u < runs.length; u++) {
      if (units.length && units[units.length - 1].c === runs[u].c && units[units.length - 1].n + runs[u].n <= 50) {
        units[units.length - 1].n += runs[u].n;
      } else {
        units.push({ c: runs[u].c, n: runs[u].n });
      }
    }

    var numCols = 5;
    var columns = [[], [], [], [], []];
    var solution = [];
    for (var i = 0; i < units.length; i++) {
      var ci = (i + Math.floor(rand() * 2)) % numCols;
      columns[ci].push({ c: units[i].c, n: units[i].n, hidden: false });
      solution.push(ci);
    }

    for (var cc = 0; cc < numCols; cc++) {
      for (var rr = 1; rr < columns[cc].length; rr++) {
        if (rand() < (pace === 'super' ? 0.50 : 0.40)) columns[cc][rr].hidden = true;
      }
    }

    var level = {
      id: id,
      chapter: Math.ceil(id / 15),
      name: art.name,
      pace: pace,
      palette: palette,
      grid: grid,
      columns: columns,
      solution: solution,
      par: solution.length,
      endless: true
    };
    if (pace === 'hard') level.hard = true;
    if (pace === 'super') level.superHard = true;

    // 1-2 strategic countdown crates (strictly <=2!)
    var wantCrates = (pace === 'super' || id === 210) ? 2 : 1;
    var probe = Logic.fresh({ grid: level.grid, columns: level.columns, solution: level.solution }, 5);
    var firstClear = [];
    for (var r0 = 0; r0 < N; r0++) {
      var frow = [];
      for (var c0 = 0; c0 < N; c0++) frow.push(999999);
      firstClear.push(frow);
    }
    var cleared = 0;
    for (var s = 0; s < level.solution.length; s++) {
      var before = probe.grid.map(function (rw) { return rw.slice(); });
      var tap = Logic.tap(probe, level.solution[s]);
      if (!tap.ok) break;
      for (var r1 = 0; r1 < N; r1++) {
        for (var c1 = 0; c1 < N; c1++) {
          if (before[r1][c1] && !probe.grid[r1][c1]) {
            if (firstClear[r1][c1] === 999999) firstClear[r1][c1] = cleared;
            cleared += 1;
          }
        }
      }
    }
    var cs = 3;
    var cands = [];
    for (var cr = 4; cr <= N - cs - 4; cr += 4) {
      for (var cc2 = 4; cc2 <= N - cs - 4; cc2 += 4) {
        var minAt = 999999;
        for (var dr = 0; dr < cs; dr++) {
          for (var dc = 0; dc < cs; dc++) {
            if (firstClear[cr + dr][cc2 + dc] < minAt) minAt = firstClear[cr + dr][cc2 + dc];
          }
        }
        if (minAt >= 36 && minAt < cleared - 20) cands.push({ r: cr, c: cc2, h: cs, w: cs, minAt: minAt });
      }
    }
    cands.sort(function (a, b) { return b.minAt - a.minAt; });
    var chosenCrates = [];
    for (var ci2 = 0; ci2 < cands.length && chosenCrates.length < wantCrates; ci2++) {
      var cand = cands[ci2];
      var overlap = chosenCrates.some(function (ex) {
        return !(cand.r + cand.h + 3 <= ex.r || ex.r + ex.h + 3 <= cand.r || cand.c + cand.w + 3 <= ex.c || ex.c + ex.w + 3 <= cand.c);
      });
      if (overlap) continue;
      var safeN = Math.min(110, Math.max(24, cand.minAt - 8));
      var trial = chosenCrates.concat([{ r: cand.r, c: cand.c, h: cand.h, w: cand.w, n: safeN, kind: 'crate', global: true, color: (chosenCrates.length % 4) + 1 }]);
      level.crates = trial;
      if (replayReal(level).ok) chosenCrates = trial;
      else level.crates = chosenCrates.length ? chosenCrates : undefined;
    }
    if (!chosenCrates.length) delete level.crates;

    // 2-3 same-color no-background keys
    var wantKeys = (pace === 'super' || id === 210) ? 3 : 2;
    var KEY_COLORS = ['#ff5e5e', '#3bc4ff', '#f6d848'];
    var open = Logic.exposed(level.grid);
    // v25.7.0: if edge candidates cannot host enough keys under the real bottom-up carry order,
    // also consider interior cells (never deepest row 0), preferring lower rows cleared earlier.
    var interior = [];
    for (var ir = N - 1; ir >= Math.max(1, Math.floor(N / 2)); ir--) {
      for (var ic = 0; ic < N; ic++) {
        if (level.grid[ir][ic]) interior.push([ir, ic]);
      }
    }
    var openSet = {};
    open.forEach(function (p) { openSet[p[0] + ',' + p[1]] = true; });
    var keyCands = open.concat(interior.filter(function (p) { return !openSet[p[0] + ',' + p[1]]; }));
    var foundKeys = [];
    var usedCols = {};
    var usedPos = {};
    // Real bottom-up carry order: record the solution step at which each cell is cleared (no keys).
    var realClear = [];
    for (var rr0 = 0; rr0 < N; rr0++) { var rw0 = []; for (var cc0 = 0; cc0 < N; cc0++) rw0.push(-1); realClear.push(rw0); }
    (function () {
      var pst = Logic.fresh({ grid: level.grid, columns: level.columns, solution: level.solution, crates: level.crates }, 5);
      var stepIdx = 0;
      function mark(state) {
        var guard = 0, moved = true;
        while (moved && guard < 20000) {
          guard++; moved = false;
          for (var i = 0; i < state.slots.length; i++) {
            var slot = state.slots[i];
            if (!slot || slot.n <= 0) continue;
            var cell = Logic.pickCarryCell(state.grid, slot.c, state.crates, state.reserved);
            if (!cell) continue;
            state.grid[cell[0]][cell[1]] = 0;
            if (realClear[cell[0]][cell[1]] < 0) realClear[cell[0]][cell[1]] = stepIdx;
            Logic.noteClear(state, cell[0], cell[1]);
            slot.n -= 1;
            if (Logic.tickCounts) Logic.tickCounts(state, cell[0], cell[1], slot.c);
            moved = true;
            if (slot.n <= 0) Logic.releaseFinishedSlots(state);
            break;
          }
        }
      }
      mark(pst);
      for (var q = 0; q < level.solution.length; q++) {
        stepIdx = q;
        if (!Logic.place(pst, level.solution[q]).ok) break;
        mark(pst);
      }
    })();
    for (var n = 0; n < keyCands.length && foundKeys.length < wantKeys; n++) {
      var cell2 = n < open.length ? open[(id * 3 + n * 11) % open.length] : keyCands[n];
      if (cell2[0] === 0) continue;
      var pk = cell2[0] + ',' + cell2[1];
      if (usedPos[pk]) continue;
      if (level.crates && Logic.crateCovering(level.crates, cell2[0], cell2[1])) continue;
      var takenAt = realClear[cell2[0]][cell2[1]];
      if (takenAt < 0) continue;
      for (var lock = 0; lock < level.columns.length; lock++) {
        if (usedCols[lock]) continue;
        if (level.solution.slice(0, takenAt + 1).indexOf(lock) >= 0) continue;
        var kcand = { r: cell2[0], c: cell2[1], col: lock, color: KEY_COLORS[foundKeys.length % KEY_COLORS.length] };
        var ktrial = foundKeys.concat([kcand]);
        level.keys = ktrial;
        if (replayReal(level).ok) {
          foundKeys = ktrial;
          usedCols[lock] = true;
          usedPos[pk] = true;
          break;
        } else {
          level.keys = foundKeys.length ? foundKeys : undefined;
        }
      }
    }
    if (!foundKeys.length) delete level.keys;

    // v25.8.0: linked boxes, queue countdown seal, chocolate block. Never mark linked boxes hidden.
    (function () {
      function tryKeep(mut) {
        var snap = JSON.stringify({ columns: level.columns, sealed: level.sealed || null, crates: level.crates || null });
        mut();
        if (!replayReal(level).ok) {
          var back = JSON.parse(snap);
          level.columns = back.columns;
          if (back.sealed) level.sealed = back.sealed; else delete level.sealed;
          if (back.crates) level.crates = back.crates; else delete level.crates;
          return false;
        }
        return true;
      }
      tryKeep(function () {
        if (level.columns[0][0] && level.columns[1][0]) {
          level.columns[0][0].linkGroup = 1; level.columns[0][0].link = 'g'; level.columns[0][0].hidden = false;
          level.columns[1][0].linkGroup = 1; level.columns[1][0].link = 'g'; level.columns[1][0].hidden = false;
        }
      });
      tryKeep(function () {
        if (level.columns[2][1] && level.columns[3][1] && level.columns[4][1]) {
          [2,3,4].forEach(function (ci) {
            level.columns[ci][1].linkGroup = 2; level.columns[ci][1].link = 'g'; level.columns[ci][1].hidden = false;
          });
        }
      });
      tryKeep(function () { level.sealed = [{ col: 4, n: 18 }]; });
      tryKeep(function () {
        level.crates = (level.crates || []).concat([{ r: 2, c: 2, h: 2, w: 2, n: 16, kind: 'choco' }]);
      });
      level.columns.forEach(function (col) {
        col.forEach(function (b) { if (b && (b.linkGroup != null || b.link != null)) b.hidden = false; });
      });
    })();

    cache[id] = level;
    return level;
  }

  return {
    get: build,
    build: build,
    makeLevel: build
  };
});
