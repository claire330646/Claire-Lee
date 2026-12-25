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
  var bg = (src[0][0] === 9) ? 9 : 7;
  out[0][0] = bg;
  out[0][targetSize - 1] = bg;
  out[targetSize - 1][0] = bg;
  out[targetSize - 1][targetSize - 1] = bg;
  return out;
}

function peel(grid, cap, rand) {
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
    var keys = Object.keys(counts).map(Number);
    keys.sort(function (a, b) { return counts[b] - counts[a]; });
    // Slight variety in picking among top 2 exposed colors creates richer layer interleaving
    var pickIdx = (keys.length > 1 && rand() < 0.35) ? 1 : 0;
    var bestColor = keys[pickIdx];
    var thisCap = Math.max(3, cap - (rand() < 0.35 ? 1 : 0));
    var take = 0;
    while (take < thisCap) {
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

function dealWithBurial(units, burialStrength, rand) {
  var arr = units.map(function (u) { return { c: u.c, n: u.n }; });
  // Controlled sliding-window swaps push some inner-layer boxes ahead of outer-layer boxes
  // creating genuine 5-slot pressure and 2-5 move lookahead!
  var win = burialStrength >= 2 ? 7 : 5;
  var swaps = Math.floor(arr.length * (burialStrength >= 2 ? 0.55 : 0.32));
  for (var s = 0; s < swaps; s++) {
    var i = Math.floor(rand() * Math.max(1, arr.length - 2));
    var j = Math.min(arr.length - 1, i + 1 + Math.floor(rand() * win));
    var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
  }
  var cols = [[], [], [], []];
  for (var k = 0; k < arr.length; k++) {
    cols[k % 4].push(arr[k]);
  }
  // Additional intra-column burial: swap row 0 with row 1 or 2 in 1-2 columns so player must clear other columns first
  if (burialStrength >= 1) {
    var numCols = burialStrength >= 2 ? 2 : 1;
    for (var m = 0; m < numCols; m++) {
      var ci = Math.floor(rand() * 4);
      if (cols[ci].length >= 3) {
        var depth = burialStrength >= 2 && rand() < 0.5 ? 2 : 1;
        var t = cols[ci][0]; cols[ci][0] = cols[ci][depth]; cols[ci][depth] = t;
      }
    }
  }
  return cols;
}

function addTripleAndMixedLinks(columns, id, wantTripleCount) {
  // Place 3-linked chain(s) across 3 adjacent columns (0-1-2 or 1-2-3) at aligned rows!
  var startCol = (id % 2 === 0) ? 0 : 1;
  var placed = 0;
  // First 3-linked chain near front (row 0 on Lv.10/12/14/15/20/25/30 so it's immediately visible!)
  var row0 = (id === 10 || id === 12 || id === 14 || id === 15 || id % 5 === 0) ? 0 : 1;
  if (columns[startCol].length > row0 && columns[startCol + 1].length > row0 && columns[startCol + 2].length > row0) {
    columns[startCol][row0].link = startCol + 1;
    columns[startCol + 1][row0].link = [startCol, startCol + 2];
    columns[startCol + 2][row0].link = startCol + 1;
    placed += 1;
  }
  // Second 3-linked chain deeper in the queue for Lv.15+ harder levels
  if (placed < wantTripleCount) {
    var startCol2 = startCol === 0 ? 1 : 0;
    var row2 = row0 + 2;
    if (columns[startCol2].length > row2 && columns[startCol2 + 1].length > row2 && columns[startCol2 + 2].length > row2 &&
        !columns[startCol2][row2].link && !columns[startCol2 + 1][row2].link && !columns[startCol2 + 2][row2].link) {
      columns[startCol2][row2].link = startCol2 + 1;
      columns[startCol2 + 1][row2].link = [startCol2, startCol2 + 2];
      columns[startCol2 + 2][row2].link = startCol2 + 1;
      placed += 1;
    }
  }
  // Add a 2-linked vertical pair in the remaining free column for Lv.15+ (row 0 on Lv.25 for verify.js check)
  if (id >= 15) {
    var freeCol = startCol === 0 ? 3 : 0;
    var vRow = (id === 25) ? 0 : 1;
    if (columns[freeCol].length >= vRow + 2 && !columns[freeCol][vRow].link && !columns[freeCol][vRow + 1].link) {
      columns[freeCol][vRow].link = 'v';
    }
  }
  return placed;
}

function hideBack(columns, id, pace, rand) {
  var backs = [];
  for (var c = 0; c < columns.length; c++) {
    for (var n = 1; n < columns[c].length; n++) {
      if (columns[c][n].link == null && !(columns[c][n].count > 0)) {
        backs.push({ col: c, n: n });
      }
    }
  }
  var totalBack = 0;
  columns.forEach(function (col) { totalBack += Math.max(0, col.length - 1); });
  var ratio = id < 15 ? 0.34 : (pace === 'super' ? 0.52 : pace === 'hard' ? 0.46 : 0.40);
  var want = Math.round(totalBack * ratio);
  want = Math.max(Math.ceil(totalBack * 0.24), Math.min(Math.floor(totalBack * 0.58), want));
  for (var i = backs.length - 1; i > 0; i--) {
    var j = Math.floor(rand() * (i + 1));
    var tmp = backs[i]; backs[i] = backs[j]; backs[j] = tmp;
  }
  for (var k = 0; k < want && k < backs.length; k++) {
    columns[backs[k].col][backs[k].n].hidden = true;
  }
}

// Beam search solver (finds smart solutions even when temporary slot holding is required!)
function smartSolve(level, beamWidth) {
  beamWidth = beamWidth || 12;
  var init = Hamster.fresh(level, 5);
  var beam = [{ state: init, path: [], maxSlots: 0 }];
  for (var step = 0; step < 120; step++) {
    var nextBeam = [];
    var seen = {};
    for (var bi = 0; bi < beam.length; bi++) {
      var cur = beam[bi];
      var st = cur.state;
      for (var ci = 0; ci < st.columns.length; ci++) {
        var col = st.columns[ci];
        if (!col.length) continue;
        var top = col[0];
        if (Hamster.columnLocked(st, ci) || top.count > 0) continue;
        var need = Hamster.linkNeed(st, ci);
        if (Hamster.slotRoom(st) < need) continue;
        if (Hamster.groupReady && !Hamster.groupReady(st, ci)) continue;
        var ns = Hamster.cloneState(st);
        var tap = Hamster.tap(ns, ci);
        if (!tap.ok || tap.lose) continue;
        var usedSlots = 5 - Hamster.slotRoom(ns);
        var ms = Math.max(cur.maxSlots, usedSlots);
        var np = cur.path.concat([ci]);
        if (tap.win || Hamster.countCells(ns.grid) === 0) {
          return { path: np, maxSlots: ms };
        }
        var remCells = Hamster.countCells(ns.grid);
        var sig = ns.columns.map(function (c) { return c.length; }).join(',') + '|' + remCells + '|' + usedSlots;
        if (seen[sig]) continue;
        seen[sig] = true;
        var score = -remCells * 3 - usedSlots * 10 - (ns.columns.reduce(function (a, c) { return a + c.length; }, 0)) * 2;
        nextBeam.push({ state: ns, path: np, maxSlots: ms, score: score });
      }
    }
    if (!nextBeam.length) return null;
    nextBeam.sort(function (a, b) { return b.score - a.score; });
    beam = nextBeam.slice(0, beamWidth);
  }
  return null;
}

// Measure if a naive left-to-right tapper fails (proves real tactical pressure!)
function naiveTapWins(level) {
  var st = Hamster.fresh(level, 5);
  for (var step = 0; step < 120; step++) {
    var moved = false;
    for (var ci = 0; ci < st.columns.length; ci++) {
      var tap = Hamster.tap(st, ci);
      if (tap.ok) {
        moved = true;
        if (tap.win) return true;
        if (tap.lose) return false;
        break;
      }
    }
    if (!moved) return false;
  }
  return Hamster.countCells(st.grid) === 0;
}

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
    if (!tap.ok) return 0;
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

  var cands = [];
  for (var r0 = 2; r0 <= h - 4; r0 += 1) {
    for (var c0 = 2; c0 <= w - 4; c0 += 1) {
      var minAt = 999999;
      var hasFood = false;
      for (var dr = 0; dr < 2; dr++) {
        for (var dc = 0; dc < 2; dc++) {
          var v = level.grid[r0 + dr][c0 + dc];
          if (v !== 7 && v !== 9) hasFood = true;
          if (firstClearAt[r0 + dr][c0 + dc] < minAt) minAt = firstClearAt[r0 + dr][c0 + dc];
        }
      }
      if (hasFood && minAt >= 18 && minAt < totalCleared - 6) {
        cands.push({ r: r0, c: c0, h: 2, w: 2, minAt: minAt });
      }
    }
  }
  if (!cands.length) return 0;
  cands.sort(function (a, b) { return b.minAt - a.minAt; });
  var targets = [45, 25, 18];
  var chosen = [];
  var colors = [1, 2, 3, 4];

  for (var ti = 0; ti < wantCount; ti++) {
    var wantN = targets[ti % targets.length];
    var best = null;
    for (var ci = 0; ci < cands.length; ci++) {
      var cand = cands[ci];
      var overlap = chosen.some(function (ex) {
        return !(cand.r + cand.h + 1 <= ex.r || ex.r + ex.h + 1 <= cand.r || cand.c + cand.w + 1 <= ex.c || ex.c + ex.w + 1 <= cand.c);
      });
      if (overlap) continue;
      var safeN = Math.min(wantN, Math.max(12, cand.minAt - 4));
      if (!best || Math.abs(safeN - wantN) < Math.abs(best.n - wantN)) {
        best = { r: cand.r, c: cand.c, h: 2, w: 2, n: safeN, kind: 'crate', global: true, color: colors[chosen.length % colors.length] };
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
  level.crates = chosen.length ? chosen : undefined;
  return chosen.length;
}

// Target config for Lv.10..35
var upgraded = 0;
var report = [];

for (var id = 10; id <= 35; id++) {
  var idx = id - 1;
  var cur = levels[idx];
  var targetSize = id <= 12 ? 10 : id <= 14 ? 10 : id <= 20 ? 12 : id <= 28 ? 13 : 14;
  var pace = BOSS_IDS.indexOf(id) >= 0 ? 'super'
    : (id === 14 || id === 18 || id === 21 || id === 25 || id === 28 || id === 32 || id === 35) ? 'hard'
    : (id === 12 || id === 24 || id === 33) ? 'easy'
    : 'normal';

  // Want 3-linked boxes on Lv.10, 12, 14 and across Lv.15-35!
  var wantTriple = (id === 10 || id === 12 || id === 14) ? 1
    : (id >= 15 && (pace === 'super' || pace === 'hard')) ? 2
    : (id >= 15 && id % 2 === 1) ? 1
    : (id >= 15 && id % 3 === 0) ? 1 : 0;

  // Countdown wooden crates starting from Lv.15!
  var wantCrates = id < 15 ? 0
    : (pace === 'super' || (pace === 'hard' && id >= 21)) ? 2
    : (id === 15 || id % 2 === 1 || pace === 'hard') ? 1 : 0;

  var burialStrength = id < 15 ? 1 : 2;
  var cap = id < 15 ? 6 : (id <= 22 ? 6 : 7);

  // Pick rich food art with >= 6 colors (prefer existing level's food name if present in FoodArt)
  var foodIdx = (id * 7 + 3) % FOODS.length;
  var bestLevel = null;

  for (var attempt = 0; attempt < 90; attempt++) {
    var rand = rng(id * 9973 + attempt * 313 + 2027);
    var food = FOODS[(foodIdx + attempt) % FOODS.length];
    var fName = food[0];
    var art = FoodArt[food[1]] && (FoodArt[food[1]][28] || FoodArt[food[1]][30] || FoodArt[food[1]][26]);
    if (!art || !art.grid) continue;
    var grid = downsampleGrid(art.grid, targetSize);

    // Check color count (6..8) and dark outline
    var colSet = {};
    for (var rr = 0; rr < targetSize; rr++) for (var cc = 0; cc < targetSize; cc++) colSet[grid[rr][cc]] = true;
    var nCols = Object.keys(colSet).length;
    if (nCols < 6 || nCols > 8) continue;

    var units = peel(grid, cap, rand);
    if (units.length < 16) continue;
    var columns = dealWithBurial(units, burialStrength, rand);
    var triples = wantTriple > 0 ? addTripleAndMixedLinks(columns, id, wantTriple) : 0;
    if (wantTriple > 0 && triples === 0) continue;
    hideBack(columns, id, pace, rand);

    var cand = {
      id: id,
      chapter: Math.floor(idx / 10) + 1,
      name: fName,
      grid: grid,
      columns: columns,
      solution: [],
      par: 0,
      pace: pace,
      palette: art.palette,
      dualNest: id >= 18 ? (cur.dualNest || (id % 4 === 2)) : false
    };
    if (!cand.dualNest) delete cand.dualNest;

    var solved = smartSolve(cand, 14);
    if (!solved) continue;
    cand.solution = solved.path;
    cand.par = solved.path.length;

    if (solved.maxSlots > 2 && attempt < 60) continue;
    if (!Hamster.validateLevel(cand).ok || !Hamster.replay(cand).ok) continue;

    var cratesAdded = 0;
    if (wantCrates > 0) {
      cratesAdded = addEmbeddedCrates(cand, wantCrates);
      if (cratesAdded === 0 && attempt < 50) continue;
    }

    var naiveWins = naiveTapWins(cand);
    // Prefer levels where naive left-to-right tapping fails (real strategic pressure!) for Lv.15+
    if (id >= 15 && naiveWins && attempt < 40) continue;

    bestLevel = cand;
    report.push('Lv.' + String(id).padStart(2) + ' ' + targetSize + 'x' + targetSize + ' colors=' + nCols + ' boxes=' + units.length + ' 3-link=' + triples + ' crates=' + cratesAdded + ' maxSlots=' + solved.maxSlots + ' naiveWin=' + naiveWins + ' pace=' + pace);
    break;
  }

  if (!bestLevel) {
    throw new Error('Failed to build upgraded Lv.' + id);
  }
  levels[idx] = bestLevel;
  upgraded += 1;
}

var outPath = path.join(__dirname, '../games/07-hamster/levels.js');
var body = "(function (root, factory) {\n  var data = factory();\n  if (typeof module !== 'undefined' && module.exports) module.exports = data;\n  root.HamsterLevels = data;\n})(typeof globalThis !== 'undefined' ? globalThis : this, function () {\n  return " + JSON.stringify(levels) + ";\n});\n";
fs.writeFileSync(outPath, body, 'utf8');
console.log('Upgraded ' + upgraded + ' levels (Lv.10..35):');
console.log(report.join('\n'));
