/**
 * 第 201 關起的無盡關卡。同一關號永遠得到同一盤，且無道具可解。
 */
(function (root, factory) {
  var api = factory(root);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.HamsterEndless = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  function deps() {
    var Hamster = root.HamsterLogic || (typeof require === 'function' ? require('./logic.js') : null);
    var FoodArt = root.HamsterFoodArt || (typeof require === 'function' ? require('./food-art.js') : null);
    return { Hamster: Hamster, FoodArt: FoodArt };
  }

  var FOODS = [
    ['草莓', 'strawberry'], ['西瓜', 'watermelon'], ['酪梨', 'avocado'], ['珍珠奶茶', 'boba'], ['三明治', 'sandwich'],
    ['拉麵碗', 'ramen'], ['壽司', 'sushi'], ['漢堡', 'burger'], ['披薩', 'pizza'], ['甜甜圈', 'donut'],
    ['杯子蛋糕', 'cupcake'], ['草莓蛋糕', 'cake'], ['生日蛋糕', 'birthday'], ['布丁', 'pudding'], ['飯糰', 'onigiri'],
    ['炸蝦', 'shrimp'], ['可頌', 'croissant'], ['蝴蝶餅', 'pretzel'], ['塔可', 'taco'], ['薯條', 'fries'],
    ['爆米花', 'popcorn'], ['霜淇淋', 'icecream'], ['刨冰', 'shaved'], ['鬆餅', 'pancake'], ['餅乾', 'cookie'],
    ['櫻桃', 'cherry'], ['水蜜桃', 'peach'], ['鳳梨', 'pineapple'], ['奇異果', 'kiwi'], ['芒果', 'mango'],
    ['檸檬', 'lemon'], ['蘋果', 'apple'], ['橘子', 'orange'], ['香蕉', 'banana'], ['葡萄', 'grapes'],
    ['起司', 'cheese'], ['荷包蛋', 'egg'], ['咖哩飯', 'curry'], ['餃子', 'dumpling'], ['派', 'pie'],
    ['棒棒糖', 'lollipop'], ['蜂蜜', 'honey'], ['抹茶', 'tea'], ['熱狗', 'hotdog'], ['便當', 'bento'],
    ['關東煮', 'oden'], ['糰子', 'dango'], ['玉米', 'corn'], ['番茄', 'tomato'], ['茄子', 'eggplant'],
    ['蘑菇', 'mushroom'], ['花椰菜', 'broccoli'], ['地瓜', 'sweetPotato'], ['胡蘿蔔', 'carrot'], ['培根', 'bacon'],
    ['鬆餅格子', 'waffle'], ['貝果', 'bagel'], ['月餅', 'mooncake'], ['捲餅', 'burrito'], ['沙拉', 'salad'],
    ['火鍋', 'stew'], ['白飯', 'rice'], ['義大利麵', 'spaghetti'], ['魚板', 'fishcake'], ['糖果', 'candy'],
    ['巧克力', 'chocolate'], ['牛奶', 'milk'], ['龍蝦', 'lobster'], ['螃蟹', 'crab'], ['烤雞', 'poultry'],
    ['牛排', 'steak'], ['藍莓', 'blueberry'], ['梨子', 'pear'], ['哈密瓜', 'melon'], ['聖代', 'sundae'],
    ['青蘋果', 'greenApple'], ['洋蔥', 'onion'], ['大蒜', 'garlic'], ['碗粿', 'bowl'],
    ['黑糖珍珠奶茶', 'bobaDelight'], ['豪華叉燒拉麵', 'ramenDeluxe'], ['握壽司拼盤', 'sushiPlatter'], ['三層婚禮蛋糕', 'weddingCake'],
    ['法式馬卡龍塔', 'macaronTower'], ['草莓聖代聖杯', 'sundaeParfait'], ['黃金酥脆可頌', 'goldenCroissant'], ['蜂蜜厚鬆餅塔', 'pancakeTower'],
    ['宇治抹茶生乳捲', 'matchaRoll'], ['糖霜甜甜圈盒', 'donutBox'], ['莓果格紋鬆餅', 'waffleBerry'], ['焦糖布丁派對', 'caramelPudding'],
    ['英式午茶茶壺', 'royalTeapot'], ['杯子蛋糕城堡', 'cupcakeCastle'], ['綜合水果塔', 'fruitTart'], ['櫻花麻糬點心', 'sakuraMochi']
  ];

  var BACKS = ['#FFF8EE', '#FFF3D6', '#F4F7FF', '#F7F1FF', '#F3FFF6'];

  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function paceOf(id) {
    if (id % 15 === 0) return 'super';
    if (id % 7 === 0) return 'hard';
    if (id % 3 === 1) return 'easy';
    return 'normal';
  }

  function peel(Hamster, grid, maxN) {
    var work = grid.map(function (row) { return row.slice(); });
    var boxes = [];
    var guard = 0;
    while (Hamster.countCells(work) > 0 && guard < 2500) {
      guard += 1;
      var cells = Hamster.exposed(work);
      if (!cells.length) throw new Error('揭不開');
      var color = work[cells[0][0]][cells[0][1]];
      var take = [];
      for (var i = 0; i < cells.length && take.length < maxN; i++) {
        if (work[cells[i][0]][cells[i][1]] === color) take.push(cells[i]);
      }
      if (!take.length) throw new Error('沒有可搬的顏色');
      take.forEach(function (cell) { work[cell[0]][cell[1]] = 0; });
      boxes.push({ c: color, n: take.length });
    }
    if (Hamster.countCells(work) > 0) throw new Error('沒揭完');
    return boxes;
  }

  function addEndlessLinks(columns, id) {
    var vcol = (id + 1) % 4;
    if (columns[vcol] && columns[vcol][0] && columns[vcol][1]) {
      columns[vcol][0].link = 'v';
      columns[vcol][1].link = 'v';
      columns[vcol][1].hidden = true;
    }
    var start = id % 3;
    for (var step = 0; step < 3; step++) {
      var left = (start + step) % 3;
      if (left === vcol || left + 1 === vcol) continue;
      if (columns[left] && columns[left][0] && columns[left + 1] && columns[left + 1][0] && !columns[left][0].link && !columns[left + 1][0].link) {
        columns[left][0].link = left + 1;
        columns[left + 1][0].link = left;
        columns[left + 1][0].hidden = id % 2 === 0;
        if (id % 5 === 0 && left + 2 < 4 && columns[left + 2] && columns[left + 2][0] && !columns[left + 2][0].link && left + 2 !== vcol) {
          columns[left + 1][0].link = [left, left + 2];
          columns[left + 2][0].link = left + 1;
        }
        break;
      }
    }
  }

  function pairBoxes(boxes, twice) {
    var out = boxes.map(function (box) { return { c: box.c, n: box.n }; });
    var made = 0;
    for (var i = 1; i < out.length - 1; i++) {
      if (out[i].c && out[i + 1] && out[i + 1].c && !out[i].pair && !out[i + 1].pair) {
        var a = out[i];
        var b = out[i + 1];
        out.splice(i, 2, { pair: [{ c: a.c, n: a.n }, { c: b.c, n: b.n }] });
        made += 1;
        if (!twice || made >= 2) return out;
        i += 1;
      }
    }
    return out;
  }

  function place(units) {
    var columns = [[], [], [], []];
    for (var i = units.length - 1; i >= 0; i--) columns[i % 4].unshift(units[i]);
    return columns;
  }

  function hideBack(columns, id, pace, rand) {
    var backs = [];
    var already = 0;
    columns.forEach(function (col, c) {
      col.forEach(function (box, n) {
        if (box.link && box.hidden) {
          if (n > 0) already += 1;
          return;
        }
        box.hidden = false;
        if (n > 0 && !(box.count > 0)) backs.push({ col: c, n: n });
      });
    });
    var totalBack = 0;
    columns.forEach(function (col) { totalBack += Math.max(0, col.length - 1); });
    var ratio = pace === 'easy' ? 0.48 : pace === 'hard' ? 0.56 : pace === 'super' ? 0.58 : 0.52;
    var want = Math.round(totalBack * ratio);
    want = Math.max(Math.ceil(totalBack * 0.45), Math.min(Math.floor(totalBack * 0.6), want));
    want = Math.max(already, Math.min(backs.length + already, want));
    want = Math.max(0, want - already);
    for (var i = backs.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = backs[i];
      backs[i] = backs[j];
      backs[j] = tmp;
    }
    for (var k = 0; k < want && k < backs.length; k++) columns[backs[k].col][backs[k].n].hidden = true;
  }

  function addBoardCrate(Hamster, level) {
    var h = level.grid.length;
    var w = level.grid[0].length;
    var probe = Hamster.fresh({ grid: level.grid, columns: level.columns, solution: level.solution }, 5);
    var firstClearAt = [];
    for (var r = 0; r < h; r++) {
      var row = [];
      for (var c = 0; c < w; c++) row.push(999999);
      firstClearAt.push(row);
    }
    var totalCleared = 0;
    for (var s = 0; s < level.solution.length; s++) {
      var beforeGrid = probe.grid.map(function (rw) { return rw.slice(); });
      var tap = Hamster.tap(probe, level.solution[s]);
      if (!tap.ok) break;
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
    cands.sort(function (a, b) { return b.minAt - a.minAt; });
    var targets = [120, 100, 25, 15];
    var colors = [1, 2, 3, 4];
    var wantCount = level.pace === 'super' ? 4 : level.pace === 'hard' ? 4 : 3;
    var chosen = [];
    for (var ti = 0; ti < wantCount; ti++) {
      var wantN = targets[ti % targets.length];
      var best = null;
      for (var ci = 0; ci < cands.length; ci++) {
        var cand = cands[ci];
        var overlap = chosen.some(function (ex) {
          return !(cand.r + cand.h + 1 <= ex.r || ex.r + ex.h + 1 <= cand.r || cand.c + cand.w + 1 <= ex.c || ex.c + ex.w + 1 <= cand.c);
        });
        if (overlap || cand.minAt < 16) continue;
        var safeN = Math.min(wantN, Math.max(12, cand.minAt - 4));
        if (!best || Math.abs(safeN - wantN) < Math.abs(best.n - wantN)) {
          best = { r: cand.r, c: cand.c, h: cand.h, w: cand.w, n: safeN, kind: 'crate', global: true, color: colors[chosen.length % colors.length] };
        }
      }
      if (best) {
        var trial = chosen.concat([best]);
        var prev = level.crates;
        level.crates = trial;
        if (Hamster.replay(level).ok) chosen = trial;
        else level.crates = prev;
      }
    }
    if (chosen.length) { level.crates = chosen; return true; }
    delete level.crates;
    return false;
  }

  function addCounted(columns) {
    for (var c = 0; c < columns.length; c++) {
      if (columns[c].length < 3) continue;
      var box = columns[c][2];
      if (!box || box.pair) continue;
      box.count = 4;
      box.hidden = false;
      return true;
    }
    return false;
  }

  function boxColors(box) {
    return box.pair ? box.pair.map(function (part) { return part.c; }) : [box.c];
  }

  function dfsSolve(Hamster, level) {
    var found = null;
    var nodes = 0;
    var seen = {};
    function keyOf(state) {
      return state.grid.map(function (row) { return row.join(''); }).join('/') + '#' +
        state.columns.map(function (col) {
          return col.map(function (box) { return box.c + ':' + box.n + (box.link ? 'L' + box.link : ''); }).join(',');
        }).join('|') + '#' +
        state.slots.map(function (slot) { return slot ? (slot.c + ':' + slot.n) : '_'; }).join(',');
    }
    function walk(state, path) {
      if (found || nodes > 12000) return;
      nodes += 1;
      if (Hamster.countCells(state.grid) === 0) { found = path; return; }
      if (Hamster.clogged(state)) return;
      var key = keyOf(state);
      if (seen[key]) return;
      seen[key] = true;
      var moves = [];
      for (var i = 0; i < state.columns.length; i++) {
        if (!state.columns[i].length) continue;
        var next = Hamster.cloneState(state);
        var tap = Hamster.tap(next, i);
        if (!tap.ok || tap.lose) continue;
        moves.push({ next: next, i: i, left: Hamster.countCells(next.grid), room: Hamster.slotRoom(next) });
      }
      moves.sort(function (a, b) { return a.left - b.left || b.room - a.room; });
      for (var m = 0; m < moves.length; m++) {
        walk(moves[m].next, path.concat([moves[m].i]));
        if (found) return;
      }
    }
    walk(Hamster.fresh(level, 5), []);
    return found;
  }

  function greedySolve(Hamster, level) {
    var state = Hamster.fresh(level, 5);
    var path = [];
    var guard = 0;
    while (Hamster.countCells(state.grid) > 0 && guard < 500) {
      guard += 1;
      var ranked = [];
      for (var i = 0; i < state.columns.length; i++) {
        var col = state.columns[i];
        if (!col.length) continue;
        var top = col[0];
        if (Hamster.columnLocked(state, i) || top.count > 0) continue;
        var need = Hamster.linkNeed(state, i);
        if (Hamster.slotRoom(state) < need) continue;
        var open = boxColors(top).some(function (color) { return !!Hamster.firstExposed(state.grid, color, state.crates); });
        ranked.push({ i: i, score: (open ? 10 : 0) + (need === 2 ? 0 : 1) });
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

  var KEY_COLORS = ['#ff5e5e', '#3bc4ff', '#f6d848'];

  function addKeyLock(Hamster, level) {
    var open = Hamster.exposed(level.grid);
    if (!open.length || !level.solution) return false;
    var want = level.pace === 'super' ? 2 : 1;
    var foundKeys = [];
    var usedCols = {};
    var usedPos = {};
    for (var n = 0; n < open.length && foundKeys.length < want; n++) {
      var cell = open[(level.id + n * 7) % open.length];
      var posKey = cell[0] + ',' + cell[1];
      if (usedPos[posKey]) continue;
      var probe = Hamster.fresh({ grid: level.grid, columns: level.columns, solution: level.solution }, 5);
      var takenAt = -1;
      for (var i = 0; i < level.solution.length; i++) {
        var tap = Hamster.tap(probe, level.solution[i]);
        if (!tap.ok) break;
        if (!probe.grid[cell[0]][cell[1]]) { takenAt = i; break; }
      }
      if (takenAt < 0) continue;
      for (var lock = 0; lock < level.columns.length; lock++) {
        if (usedCols[lock]) continue;
        if (level.solution.slice(0, takenAt + 1).indexOf(lock) >= 0) continue;
        var cand = { r: cell[0], c: cell[1], col: lock, color: KEY_COLORS[foundKeys.length % KEY_COLORS.length] };
        var trial = foundKeys.concat([cand]);
        level.keys = trial;
        level.key = trial[0];
        if (Hamster.replay(level).ok) {
          foundKeys.push(cand);
          usedCols[lock] = true;
          usedPos[posKey] = true;
          break;
        }
      }
    }
    if (foundKeys.length) {
      level.keys = foundKeys;
      level.key = foundKeys[0];
      return true;
    }
    delete level.key;
    delete level.keys;
    return false;
  }

  function addCountdownBox(Hamster, level) {
    if (!level.solution || level.solution.length < 6) return false;
    var probe = Hamster.fresh(level, 5);
    var cleared = 0;
    var colUsed = [0, 0, 0, 0];
    for (var s = 0; s < level.solution.length; s++) {
      var col = level.solution[s];
      if (s >= Math.floor(level.solution.length * 0.35) && cleared >= 8) {
        var arr = level.columns[col];
        var hasV = arr && arr.some(function (b) { return b && b.link === 'v'; });
        var box = !hasV && arr && arr[colUsed[col]];
        if (box && !box.hidden && box.link == null && !(box.count > 0)) {
          box.count = Math.min(14, Math.max(5, Math.floor(cleared * 0.5)));
          if (Hamster.replay(level).ok) return true;
          box.count = 0;
        }
      }
      var before = Hamster.countCells(probe.grid);
      var step = Hamster.tap(probe, col);
      if (!step.ok) break;
      cleared += Math.max(0, before - Hamster.countCells(probe.grid));
      colUsed[col] += 1;
    }
    return false;
  }

  function addSealedCol(Hamster, level) {
    if (level.id < 300 || !level.solution || level.solution.length < 5) return false;
    var probe = Hamster.fresh(level, 5);
    var cleared = 0;
    var seen = {};
    for (var s = 0; s < level.solution.length; s++) {
      var col = level.solution[s];
      if (!seen[col]) {
        seen[col] = true;
        if (s >= 2 && cleared >= 6) {
          level.sealed = [{ col: col, n: Math.min(18, Math.max(5, Math.floor(cleared * 0.6))) }];
          if (Hamster.replay(level).ok) return true;
          delete level.sealed;
        }
      }
      var before = Hamster.countCells(probe.grid);
      var step = Hamster.tap(probe, col);
      if (!step.ok) break;
      cleared += Math.max(0, before - Hamster.countCells(probe.grid));
    }
    return false;
  }

  function boxCap(id, pace) {
    if (pace === 'easy') return 30;
    if (pace === 'hard') return 34;
    if (pace === 'super') return 36;
    return 32;
  }

  function makeLevel(id) {
    var pack = deps();
    var Hamster = pack.Hamster;
    var FoodArt = pack.FoodArt;
    if (!Hamster || !FoodArt) throw new Error('無盡關卡缺少圖庫');
    var pace = paceOf(id);
    for (var attempt = 0; attempt < FOODS.length; attempt++) {
      var rand = rng(id * 97 + attempt * 13 + 11);
      var food = FOODS[(id + attempt) % FOODS.length];
      var baked = FoodArt[food[1]] && FoodArt[food[1]][30];
      if (!baked) continue;
      var grid = baked.grid.map(function (row) { return row.slice(); });
      var palette = {};
      Object.keys(baked.palette).forEach(function (key) { palette[key] = baked.palette[key]; });
      if (rand() < 0.34 && palette[9]) {
        var swap = palette[7];
        palette[7] = palette[9];
        palette[9] = swap;
      }
      var boxes = peel(Hamster, grid, boxCap(id, pace));
      var units = boxes.map(function (box) { return { c: box.c, n: box.n }; });
      var columns = place(units);
      addEndlessLinks(columns, id);
      var solution = units.map(function (_, i) { return i % 4; });
      var level = {
        id: id,
        name: food[0],
        chapter: Math.floor((id - 1) / 10) + 1,
        grid: grid,
        columns: columns,
        solution: solution,
        par: solution.length,
        pace: pace,
        palette: palette,
        dualNest: pace !== 'easy' || id % 3 === 0,
        endless: true
      };
      hideBack(level.columns, id, pace, rand);
      if (id >= 98) {
        addBoardCrate(Hamster, level);
      }
      Hamster.revealTops(level.columns);
      var played = Hamster.replay(level);
      if (!played.ok) {
        var found = greedySolve(Hamster, level) || dfsSolve(Hamster, level);
        if (!found) continue;
        level.solution = found;
        level.par = found.length;
      }
      if (pace === 'hard' || pace === 'super') {
        addKeyLock(Hamster, level);
        addCountdownBox(Hamster, level);
      }
      if (id >= 300 && (pace === 'super' || id % 10 === 0)) addSealedCol(Hamster, level);
      if (!Hamster.replay(level).ok) {
        var again = greedySolve(Hamster, level) || dfsSolve(Hamster, level);
        if (!again) continue;
        level.solution = again;
        level.par = again.length;
      }
      if (Hamster.replay(level).ok && Hamster.validateLevel(level).ok) return level;
    }
    throw new Error('第 ' + id + ' 關無盡生成失敗');
  }

  return { makeLevel: makeLevel, foods: FOODS };
});
