'use strict';
var fs = require('fs');
var path = require('path');
var Hamster = require('../games/07-hamster/logic.js');
var FoodArt = require('../games/07-hamster/food-art.js');
var Endless = require('../games/07-hamster/endless.js');
var levels = require('../games/07-hamster/levels.js');

var FOODS = Endless.foods;
var BOSS_IDS = [15, 30, 45, 50, 65, 80, 95, 110, 125, 140, 155, 170, 185, 200];

function rng(seed) {
  var s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function downsampleGrid(src, targetSize) {
  var sh = src.length;
  var sw = src[0].length;
  if (sh === targetSize && sw === targetSize) return src.map(function (r) { return r.slice(); });
  var out = [];
  for (var r = 0; r < targetSize; r++) {
    var row = [];
    var sr = Math.min(sh - 1, Math.floor((r + 0.5) * sh / targetSize));
    for (var c = 0; c < targetSize; c++) {
      var sc = Math.min(sw - 1, Math.floor((c + 0.5) * sw / targetSize));
      row.push(src[sr][sc]);
    }
    out.push(row);
  }
  // Ensure 4 corners remain framed with background color 7 (or 9)
  var bg = (src[0][0] === 9) ? 9 : 7;
  out[0][0] = bg;
  out[0][targetSize - 1] = bg;
  out[targetSize - 1][0] = bg;
  out[targetSize - 1][targetSize - 1] = bg;
  return out;
}

function peel(grid, cap) {
  var g = grid.map(function (r) { return r.slice(); });
  var boxes = [];
  var guard = 0;
  while (Hamster.countCells(g) > 0 && guard < 1200) {
    guard += 1;
    var open = Hamster.exposed(g);
    if (!open.length) break;
    var counts = {};
    for (var i = 0; i < open.length; i++) {
      var col = g[open[i][0]][open[i][1]];
      counts[col] = (counts[col] || 0) + 1;
    }
    var bestColor = 0;
    var bestCount = -1;
    Object.keys(counts).forEach(function (k) {
      if (counts[k] > bestCount) { bestCount = counts[k]; bestColor = Number(k); }
    });
    var take = 0;
    while (take < cap) {
      var cell = Hamster.firstExposed(g, bestColor);
      if (!cell) break;
      g[cell[0]][cell[1]] = 0;
      take += 1;
    }
    if (take > 0) boxes.push({ c: bestColor, n: take });
    else break;
  }
  return boxes;
}

function place(units) {
  var cols = [[], [], [], []];
  for (var i = 0; i < units.length; i++) cols[i % 4].push(units[i]);
  return cols;
}

function addMixedLinks(columns, id) {
  // Horizontal link at row 0 or row 1
  if (columns[0].length >= 2 && columns[1].length >= 2) {
    if (id % 3 === 0) {
      // Staggered diagonal link: col 0 row 0 <-> col 1 row 1 (mechanically unlocks when col 1 row 0 is cleared!)
      columns[0][0].link = 1;
      columns[1][1].link = 0;
    } else {
      columns[0][0].link = 1;
      columns[1][0].link = 0;
    }
  }
  // Vertical link in col 2 or 3
  var vCol = id % 2 === 0 ? 2 : 3;
  if (columns[vCol].length >= 3) {
    columns[vCol][1].link = 'v';
  }
  // Additional staggered diagonal link deeper in col 2 <-> col 3
  if (columns[2].length >= 4 && columns[3].length >= 4) {
    columns[2][2].link = 3;
    columns[3][3].link = 2;
  }
}

function hideBack(columns, id, pace, rand) {
  var backs = [];
  for (var c = 0; c < columns.length; c++) {
    for (var n = 1; n < columns[c].length; n++) {
      if (!columns[c][n].link && !(columns[c][n].count > 0)) {
        backs.push({ col: c, n: n });
      }
    }
  }
  var totalBack = 0;
  columns.forEach(function (col) { totalBack += Math.max(0, col.length - 1); });
  var ratio = pace === 'super' ? 0.50 : pace === 'hard' ? 0.44 : 0.36;
  var want = Math.round(totalBack * ratio);
  want = Math.max(Math.ceil(totalBack * 0.25), Math.min(Math.floor(totalBack * 0.58), want));
  for (var i = backs.length - 1; i > 0; i--) {
    var j = Math.floor(rand() * (i + 1));
    var tmp = backs[i]; backs[i] = backs[j]; backs[j] = tmp;
  }
  for (var k = 0; k < want && k < backs.length; k++) {
    columns[backs[k].col][backs[k].n].hidden = true;
  }
}

function greedySolve(level) {
  var state = Hamster.fresh(level, 5);
  var path = [];
  var guard = 0;
  while (Hamster.countCells(state.grid) > 0 && guard < 800) {
    guard += 1;
    var ranked = [];
    for (var i = 0; i < state.columns.length; i++) {
      var col = state.columns[i];
      if (!col.length) continue;
      var top = col[0];
      if (Hamster.columnLocked(state, i) || top.count > 0) continue;
      var need = Hamster.linkNeed(state, i);
      if (Hamster.slotRoom(state) < need) continue;
      if (Hamster.groupReady && !Hamster.groupReady(state, i)) continue;
      var open = !!Hamster.firstExposed(state.grid, top.c, state.crates);
      ranked.push({ i: i, score: (open ? 10 : 0) + (need === 2 ? 0 : 1) + (col.length * 0.05) });
    }
    ranked.sort(function (a, b) { return b.score - a.score; });
    var picked = null;
    for (var r = 0; r < ranked.length; r++) {
      var next = Hamster.cloneState(state);
      var tap = Hamster.tap(next, ranked[r].i);
      if (tap.ok && !tap.lose) { picked = { state: next, tap: tap, i: ranked[r].i }; break; }
    }
    if (!picked) return null;
    state = picked.state;
    path.push(picked.i);
    if (picked.tap.win) return path;
  }
  return Hamster.countCells(state.grid) === 0 ? path : null;
}

// Compute exact safe global countdown wooden crates by simulating the level's solution
// and recording when each 2x2 or 3x3 interior region's tiles are first cleared!
function addEmbeddedCrates(level, wantCount) {
  var h = level.grid.length;
  var w = level.grid[0].length;
  var probe = Hamster.fresh({
    grid: level.grid,
    columns: level.columns,
    solution: level.solution,
    key: level.key,
    keys: level.keys,
    sealed: level.sealed
  }, 5);
  var firstClearAt = [];
  for (var r = 0; r < h; r++) {
    var row = [];
    for (var c = 0; c < w; c++) row.push(999999);
    firstClearAt.push(row);
  }
  var totalCleared = 0;
  for (var s = 0; s < level.solution.length; s++) {
    var beforeGrid = probe.grid.map(function (row) { return row.slice(); });
    var tap = Hamster.tap(probe, level.solution[s]);
    if (!tap.ok) return false;
    var stepCleared = 0;
    for (var rr = 0; rr < h; rr++) {
      for (var cc = 0; cc < w; cc++) {
        if (beforeGrid[rr][cc] && !probe.grid[rr][cc]) {
          stepCleared += 1;
          if (firstClearAt[rr][cc] === 999999) firstClearAt[rr][cc] = totalCleared;
        }
      }
    }
    totalCleared += stepCleared;
  }

  // Candidate non-overlapping 2x2 or 3x3 regions in the interior
  var cands = [];
  var ch = h >= 22 ? 3 : 2;
  var cw = w >= 22 ? 3 : 2;
  for (var r0 = 2; r0 <= h - ch - 2; r0 += 2) {
    for (var c0 = 2; c0 <= w - cw - 2; c0 += 2) {
      var minAt = 999999;
      var hasFood = false;
      for (var dr = 0; dr < ch; dr++) {
        for (var dc = 0; dc < cw; dc++) {
          var v = level.grid[r0 + dr][c0 + dc];
          if (v !== 7 && v !== 9) hasFood = true;
          if (firstClearAt[r0 + dr][c0 + dc] < minAt) minAt = firstClearAt[r0 + dr][c0 + dc];
        }
      }
      if (hasFood && minAt >= 15 && minAt < totalCleared - 8) {
        cands.push({ r: r0, c: c0, h: ch, w: cw, minAt: minAt });
      }
    }
  }
  if (!cands.length) return false;

  // Pick up to wantCount well-spaced crates with varied target countdowns (e.g. 15, 25, 100, 120)
  cands.sort(function (a, b) { return b.minAt - a.minAt; });
  var targets = [120, 100, 25, 15];
  var chosen = [];
  var colors = [1, 2, 3, 4];

  for (var ti = 0; ti < wantCount; ti++) {
    var wantN = targets[ti % targets.length];
    var best = null;
    for (var ci = 0; ci < cands.length; ci++) {
      var cand = cands[ci];
      // Check non-overlapping with margin
      var overlap = chosen.some(function (ex) {
        return !(cand.r + cand.h + 1 <= ex.r || ex.r + ex.h + 1 <= cand.r || cand.c + cand.w + 1 <= ex.c || ex.c + ex.w + 1 <= cand.c);
      });
      if (overlap) continue;
      // Safe n must be <= cand.minAt - 2 so crate opens strictly before any tile inside it is needed
      var safeN = Math.min(wantN, Math.max(12, cand.minAt - 4));
      if (cand.minAt < 16) continue;
      if (!best || Math.abs(safeN - wantN) < Math.abs(best.n - wantN)) {
        best = { r: cand.r, c: cand.c, h: cand.h, w: cand.w, n: safeN, kind: 'crate', global: true, color: colors[chosen.length % colors.length] };
      }
    }
    if (best) {
      var trial = chosen.concat([best]);
      var prevCrates = level.crates;
      level.crates = trial;
      if (Hamster.replay(level).ok) {
        chosen = trial;
      } else {
        level.crates = prevCrates;
      }
    }
  }
  if (chosen.length) {
    level.crates = chosen;
    return true;
  }
  return false;
}

function addKeyLock(level) {
  var open = Hamster.exposed(level.grid, level.crates);
  if (!open.length) return false;
  for (var i = 0; i < Math.min(open.length, 24); i++) {
    var cell = open[(level.id + i * 5) % open.length];
    var probe = Hamster.fresh({ grid: level.grid, columns: level.columns, crates: level.crates, solution: level.solution }, 5);
    var takenAt = -1;
    for (var s = 0; s < level.solution.length; s++) {
      var tap = Hamster.tap(probe, level.solution[s]);
      if (!tap.ok) break;
      if (!probe.grid[cell[0]][cell[1]]) { takenAt = s; break; }
    }
    if (takenAt < 0) continue;
    for (var lock = 0; lock < 4; lock++) {
      if (level.solution.slice(0, takenAt + 1).indexOf(lock) >= 0) continue;
      level.key = { r: cell[0], c: cell[1], col: lock, color: '#ff5e5e' };
      if (Hamster.replay(level).ok) return true;
      delete level.key;
    }
  }
  return false;
}

var upgraded60 = 0;
var upgraded100 = 0;

for (var i = 59; i < levels.length; i++) {
  var oldLv = levels[i];
  var id = oldLv.id;
  var pace = BOSS_IDS.indexOf(id) >= 0 ? 'super' : (oldLv.pace || 'normal');

  if (id <= 99) {
    // Upgrade Lv.60–99 to 18x18 .. 24x24 dense intricate mosaics!
    var targetSize = id < 70 ? 18 : id < 80 ? 20 : id < 90 ? 22 : 24;
    var cap = id < 70 ? 30 : id < 80 ? 32 : id < 90 ? 34 : 36;
    var wantCrates = id < 70 ? 2 : id < 85 ? 3 : 4;
    var built = null;
    for (var att = 0; att < FOODS.length; att++) {
      var food = FOODS[(id * 3 + att) % FOODS.length];
      var baked = FoodArt[food[1]] && (FoodArt[food[1]][28] || FoodArt[food[1]][30] || FoodArt[food[1]][26]);
      if (!baked) continue;
      var grid = downsampleGrid(baked.grid, targetSize);
      var palette = {};
      Object.keys(baked.palette).forEach(function (k) { palette[k] = baked.palette[k]; });
      var boxes = peel(grid, cap);
      var units = boxes.map(function (b) { return { c: b.c, n: b.n }; });
      var columns = place(units);
      addMixedLinks(columns, id);
      var rand = rng(id * 131 + att * 17 + 7);
      hideBack(columns, id, pace, rand);
      Hamster.revealTops(columns);
      var cand = {
        id: id,
        name: food[0],
        chapter: Math.floor((id - 1) / 10) + 1,
        grid: grid,
        columns: columns,
        solution: units.map(function (_, idx) { return idx % 4; }),
        par: units.length,
        pace: pace,
        palette: palette,
        dualNest: pace !== 'easy' || id % 2 === 0
      };
      if (!Hamster.replay(cand).ok) {
        var sol = greedySolve(cand);
        if (!sol) continue;
        cand.solution = sol;
        cand.par = sol.length;
      }
      addEmbeddedCrates(cand, wantCrates);
      if (pace === 'hard' || pace === 'super' || id % 5 === 0) addKeyLock(cand);
      if (Hamster.validateLevel(cand).ok && Hamster.replay(cand).ok) {
        built = cand;
        break;
      }
    }
    if (!built) throw new Error('Failed to build Lv.' + id);
    levels[i] = built;
    upgraded60 += 1;
  } else {
    // Enrich Lv.100–200 with up to 4 embedded color-coded countdown wooden crates (keeping their 28x28/30x30 grids & links intact)
    var savedCrates = oldLv.crates;
    delete oldLv.crates;
    if (addEmbeddedCrates(oldLv, 4) && Hamster.validateLevel(oldLv).ok && Hamster.replay(oldLv).ok) {
      upgraded100 += 1;
    } else {
      if (savedCrates) oldLv.crates = savedCrates;
    }
  }
}

var out = '(function (root, factory) {\n  var data = factory();\n  if (typeof module !== \'undefined\' && module.exports) module.exports = data;\n  root.HAMSTER_LEVELS = data;\n})(typeof globalThis !== \'undefined\' ? globalThis : this, function () {\n  return ' + JSON.stringify(levels) + ';\n});\n';
fs.writeFileSync(path.join(__dirname, '../games/07-hamster/levels.js'), out, 'utf8');
console.log('Upgraded Lv.60-99:', upgraded60, 'Enriched Lv.100-200:', upgraded100);
for (var id of [60, 75, 85, 95, 100, 150, 200]) {
  var l = levels[id - 1];
  console.log('Lv', l.id, l.pace, l.grid.length + 'x' + l.grid[0].length, 'maxN=' + Math.max.apply(null, l.columns.reduce(function (a, b) { return a.concat(b); }, []).map(function (b) { return b.n; })), 'crates=' + (l.crates ? l.crates.map(function (c) { return c.n; }).join('/') : '0'));
}
