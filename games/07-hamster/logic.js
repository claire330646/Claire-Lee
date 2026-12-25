/**
 * 倉鼠搬家。開局棋盤全滿，外圈是背景色。只有貼到棋盤外或已清空通道的方塊才搬得走。
 * 箱子上的數字是這批倉鼠最多能搬的同色格數。沒有通道時箱子留在暫存槽。
 */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.HamsterLogic = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  function cloneGrid(grid) {
    return grid.map(function (row) { return row.slice(); });
  }

  function cloneBox(box) {
    if (!box) return null;
    if (box.pair) return { pair: box.pair.map(cloneBox), hidden: !!box.hidden, count: box.count || 0, link: box.link == null ? null : box.link };
    return { c: box.c, n: box.n, hidden: !!box.hidden, count: box.count || 0, link: box.link == null ? null : box.link };
  }

  function cloneKey(key) {
    if (!key) return null;
    return { r: key.r, c: key.c, col: key.col, got: !!key.got };
  }

  function cloneCrates(crates) {
    if (!crates || !crates.length) return null;
    return crates.map(function (crate) {
      return { r: crate.r, c: crate.c, h: crate.h || 2, w: crate.w || 2, n: crate.n || 0 };
    });
  }

  function crateCovering(crates, r, c) {
    if (!crates) return null;
    for (var i = 0; i < crates.length; i++) {
      var crate = crates[i];
      if (crate.n > 0 && r >= crate.r && r < crate.r + crate.h && c >= crate.c && c < crate.c + crate.w) return crate;
    }
    return null;
  }

  function besideCrate(crate, r, c) {
    if (r >= crate.r && r < crate.r + crate.h && c >= crate.c && c < crate.c + crate.w) return false;
    var nearR = r >= crate.r - 1 && r <= crate.r + crate.h;
    var nearC = c >= crate.c - 1 && c <= crate.c + crate.w;
    if (!nearR || !nearC) return false;
    var touchR = r >= crate.r && r < crate.r + crate.h;
    var touchC = c >= crate.c && c < crate.c + crate.w;
    return touchR || touchC;
  }

  function cloneState(state) {
    return {
      grid: cloneGrid(state.grid),
      columns: state.columns.map(function (col) { return col.map(cloneBox); }),
      slots: state.slots.map(cloneBox),
      slotCap: state.slotCap,
      key: cloneKey(state.key),
      locks: state.locks ? state.locks.slice() : null,
      crates: cloneCrates(state.crates),
      dualNest: !!state.dualNest,
      reserved: state.reserved ? state.reserved.map(function (row) { return row.slice(); }) : null
    };
  }

  function revealTops(columns) {
    columns.forEach(function (col) {
      if (col[0] && !(col[0].hidden && col[0].link)) col[0].hidden = false;
    });
  }

  function fresh(level, slotCap) {
    var key = level.key ? { r: level.key.r, c: level.key.c, col: level.key.col, got: false } : null;
    var locks = null;
    if (key) {
      locks = level.columns.map(function (_, i) { return i === key.col; });
    }
    var state = {
      grid: cloneGrid(level.grid),
      columns: level.columns.map(function (col) { return col.map(cloneBox); }),
      slots: emptySlots(slotCap || 5),
      slotCap: slotCap || 5,
      key: key,
      locks: locks,
      crates: cloneCrates(level.crates),
      dualNest: !!level.dualNest,
      reserved: null
    };
    revealTops(state.columns);
    return state;
  }

  function emptySlots(n) {
    var slots = [];
    for (var i = 0; i < n; i++) slots.push(null);
    return slots;
  }

  function countCells(grid) {
    var n = 0;
    grid.forEach(function (row) { row.forEach(function (cell) { if (cell) n += 1; }); });
    return n;
  }

  function colorCounts(grid) {
    var bag = {};
    grid.forEach(function (row) {
      row.forEach(function (cell) {
        if (!cell) return;
        bag[cell] = (bag[cell] || 0) + 1;
      });
    });
    return bag;
  }

  /** 貼到外面或已連到外面的空格，才算搬得到。 */
  function exposed(grid, crates) {
    var h = grid.length;
    var w = grid[0].length;
    var air = [];
    for (var r = 0; r < h; r++) air.push([]);
    var q = [];
    for (var rr = 0; rr < h; rr++) {
      for (var cc = 0; cc < w; cc++) {
        if (grid[rr][cc]) continue;
        if (rr === 0 || cc === 0 || rr === h - 1 || cc === w - 1) {
          air[rr][cc] = true;
          q.push([rr, cc]);
        }
      }
    }
    while (q.length) {
      var cur = q.pop();
      for (var d = 0; d < DIRS.length; d++) {
        var nr = cur[0] + DIRS[d][0];
        var nc = cur[1] + DIRS[d][1];
        if (nr < 0 || nc < 0 || nr >= h || nc >= w) continue;
        if (grid[nr][nc] || air[nr][nc]) continue;
        air[nr][nc] = true;
        q.push([nr, nc]);
      }
    }
    var cells = [];
    for (var r = 0; r < h; r++) {
      for (var c = 0; c < w; c++) {
        if (!grid[r][c]) continue;
        var ok = r === 0 || c === 0 || r === h - 1 || c === w - 1;
        if (!ok) {
          for (var k = 0; k < DIRS.length; k++) {
            var ar = r + DIRS[k][0];
            var ac = c + DIRS[k][1];
            if (ar < 0 || ac < 0 || ar >= h || ac >= w || air[ar][ac]) { ok = true; break; }
          }
        }
        if (ok && !crateCovering(crates, r, c)) cells.push([r, c]);
      }
    }
    return cells;
  }

  function firstExposed(grid, color, crates, reserved) {
    var cells = exposed(grid, crates);
    for (var i = 0; i < cells.length; i++) {
      var r = cells[i][0];
      var c = cells[i][1];
      if (grid[r][c] !== color) continue;
      if (reserved && reserved[r] && reserved[r][c]) continue;
      return cells[i];
    }
    return null;
  }

  function holeCenter(grid) {
    return (grid[0].length - 1) / 2;
  }

  /** 實機搬運：由下往上、同列由洞口中央往兩側。reserved 仍佔盤面，不能重選。 */
  function pickCarryCell(grid, color, crates, reserved) {
    var cells = exposed(grid, crates);
    var mid = holeCenter(grid);
    var best = null;
    for (var i = 0; i < cells.length; i++) {
      var r = cells[i][0];
      var c = cells[i][1];
      if (grid[r][c] !== color) continue;
      if (reserved && reserved[r] && reserved[r][c]) continue;
      if (!best) { best = cells[i]; continue; }
      if (r > best[0]) { best = cells[i]; continue; }
      if (r < best[0]) continue;
      var dist = Math.abs(c - mid);
      var bestDist = Math.abs(best[1] - mid);
      if (dist < bestDist || (dist === bestDist && c < best[1])) best = cells[i];
    }
    return best;
  }

  function boxList(box) {
    if (!box) return [];
    return box.pair ? box.pair.slice() : [box];
  }

  function slotRoom(state) {
    var n = 0;
    state.slots.forEach(function (slot) { if (!slot) n += 1; });
    return n;
  }

  function tickCounts(state, r, c) {
    state.columns.forEach(function (col) {
      col.forEach(function (box) {
        if (box && box.count > 0) box.count -= 1;
      });
    });
    if (!state.crates || r == null) return;
    state.crates.forEach(function (crate) {
      if (crate.n > 0 && besideCrate(crate, r, c)) crate.n -= 1;
    });
  }

  function keySurroundClear(state) {
    var key = state.key;
    if (!key || key.got) return false;
    if (!state.grid[key.r] || !state.grid[key.r][key.c]) return true;
    var dirs = DIRS;
    for (var i = 0; i < dirs.length; i++) {
      var nr = key.r + dirs[i][0];
      var nc = key.c + dirs[i][1];
      if (nr < 0 || nc < 0 || nr >= state.grid.length || nc >= state.grid[0].length) continue;
      if (state.grid[nr][nc]) return false;
    }
    return true;
  }

  function noteClear(state, r, c) {
    if (!state.key || state.key.got) return;
    if ((state.key.r === r && state.key.c === c) || keySurroundClear(state)) {
      state.key.got = true;
      if (state.locks) state.locks[state.key.col] = false;
    }
  }

  function columnLocked(state, colIndex) {
    return !!(state.locks && state.locks[colIndex]);
  }

  /** 把槽裡的倉鼠能搬的都搬走。搬完的槽清空。每搬走一格，計數蓋箱倒數 1。 */
  function resolve(state) {
    var guard = 0;
    var moved = true;
    while (moved && guard < 2500) {
      guard += 1;
      moved = false;
      for (var i = 0; i < state.slots.length; i++) {
        var slot = state.slots[i];
        if (!slot || slot.n <= 0) continue;
        var cell = firstExposed(state.grid, slot.c, state.crates, state.reserved);
        if (!cell) continue;
        state.grid[cell[0]][cell[1]] = 0;
        noteClear(state, cell[0], cell[1]);
        slot.n -= 1;
        tickCounts(state, cell[0], cell[1]);
        moved = true;
        if (slot.n <= 0) state.slots[i] = null;
        break;
      }
    }
  }

  function queuesEmpty(state) {
    return state.columns.every(function (col) { return !col.length; });
  }

  function canFinishWithSlots(state) {
    var copy = cloneState(state);
    resolve(copy);
    return countCells(copy.grid) === 0;
  }

  function carryStep(state, limit) {
    var moved = 0;
    var cap = Math.max(1, limit || 1);
    while (moved < cap) {
      var stepped = false;
      for (var i = 0; i < state.slots.length; i++) {
        var slot = state.slots[i];
        if (!slot || slot.n <= 0) continue;
        var cell = firstExposed(state.grid, slot.c, state.crates, state.reserved);
        if (!cell) continue;
        state.grid[cell[0]][cell[1]] = 0;
        noteClear(state, cell[0], cell[1]);
        slot.n -= 1;
        tickCounts(state, cell[0], cell[1]);
        if (slot.n <= 0) state.slots[i] = null;
        moved += 1;
        stepped = true;
        break;
      }
      if (!stepped) break;
    }
    return moved;
  }

  function linkMates(box) {
    if (!box || box.link == null || box.link === 'v') return [];
    if (Array.isArray(box.link)) return box.link.filter(function (n) { return typeof n === 'number'; });
    if (typeof box.link === 'number') return [box.link];
    return [];
  }

  function linkedCols(state, colIndex) {
    var col = state.columns[colIndex];
    var top = col && col[0];
    if (!top || top.link == null) return [colIndex];
    if (top.link === 'v' && col[1]) return [colIndex];
    var seen = {};
    var stack = [colIndex];
    while (stack.length) {
      var i = stack.pop();
      if (seen[i]) continue;
      seen[i] = true;
      var front = state.columns[i] && state.columns[i][0];
      linkMates(front).forEach(function (mate) {
        if (Math.abs(mate - i) !== 1) return;
        var other = state.columns[mate] && state.columns[mate][0];
        if (!other) return;
        var back = linkMates(other);
        if (back.indexOf(i) >= 0 || other.link === i) stack.push(mate);
      });
    }
    var cols = Object.keys(seen).map(Number).sort(function (a, b) { return a - b; });
    return cols.length ? cols : [colIndex];
  }

  // 某一欄（前排或更深處）是否還有連到 fromColIdx 的連動夥伴。
  function mateStillExistsInCol(state, mateColIdx, fromColIdx) {
    var col = state.columns[mateColIdx];
    if (!col) return false;
    for (var k = 0; k < col.length; k++) {
      var b = col[k];
      if (!b || b.link == null || b.link === 'v') continue;
      if (linkMates(b).indexOf(fromColIdx) >= 0) return true;
      if (b.pair) {
        for (var q = 0; q < b.pair.length; q++) if (linkMates(b.pair[q]).indexOf(fromColIdx) >= 0) return true;
      }
    }
    return false;
  }

  function groupReady(state, colIndex) {
    var cols = linkedCols(state, colIndex);
    if (cols.length < 2) return true;
    for (var i = 0; i < cols.length; i++) {
      var c = cols[i];
      var front = state.columns[c] && state.columns[c][0];
      if (!front) return false;
      if (front.link === 'v') continue;
      var mates = linkMates(front);
      if (!mates.length) {
        if (cols.length >= 2) return false;
        continue;
      }
      for (var m = 0; m < mates.length; m++) {
        var mate = mates[m];
        if (cols.indexOf(mate) >= 0) {
          var other = state.columns[mate] && state.columns[mate][0];
          if (!other) return false;
          var back = linkMates(other);
          if (back.indexOf(c) < 0 && other.link !== c) {
            // 前排那一格不是回連的夥伴：若真正的夥伴還在該欄深處，就不能先單獨派出。
            if (mateStillExistsInCol(state, mate, c)) return false;
          }
          continue;
        }
        // 夥伴還沒到前排（仍活著）→ 擋住，避免連動被拆開。
        if (mateStillExistsInCol(state, mate, c)) return false;
        // 夥伴已不存在（被道具移除等）→ 忽略這個失效連結，避免永久卡死。
      }
    }
    return true;
  }

  function takeLinked(state, colIndex) {
    var cols = linkedCols(state, colIndex);
    var taken = [];
    if (cols.length >= 2) {
      cols.forEach(function (i) { taken.push(state.columns[i].shift()); });
    } else if (state.columns[colIndex][0] && state.columns[colIndex][0].link === 'v' && state.columns[colIndex][1]) {
      taken.push(state.columns[colIndex].shift());
      taken.push(state.columns[colIndex].shift());
    } else {
      taken.push(state.columns[colIndex].shift());
    }
    taken.forEach(function (box) {
      if (!box) return;
      box.link = null;
      boxList(box).forEach(function (one) { one.hidden = false; one.link = null; });
    });
    return taken;
  }

  function linkNeed(state, colIndex) {
    var cols = linkedCols(state, colIndex);
    var n = 0;
    cols.forEach(function (i) {
      var col = state.columns[i];
      var top = col && col[0];
      if (!top) return;
      if (top.link === 'v' && col[1]) n += 2;
      else n += boxList(top).length;
    });
    return Math.max(1, n);
  }

  function place(state, colIndex) {
    var col = state.columns[colIndex];
    if (!col || !col.length) return { ok: false, reason: 'empty' };
    var top = col[0];
    var cols = linkedCols(state, colIndex);
    for (var c = 0; c < cols.length; c++) {
      if (columnLocked(state, cols[c])) return { ok: false, reason: 'locked' };
      var front = state.columns[cols[c]][0];
      if (front && front.count > 0) return { ok: false, reason: 'counted' };
    }
    if (columnLocked(state, colIndex)) return { ok: false, reason: 'locked' };
    if (top.count > 0) return { ok: false, reason: 'counted' };
    if (!groupReady(state, colIndex)) return { ok: false, reason: 'linkedWait' };
    var need = linkNeed(state, colIndex);
    if (slotRoom(state) < need) return { ok: false, reason: need > 1 ? 'pair' : 'full' };
    var taken = takeLinked(state, colIndex);
    revealTops(state.columns);
    var boxes = [];
    taken.forEach(function (box) { boxes = boxes.concat(boxList(box)); });
    for (var i = 0; i < boxes.length; i++) {
      for (var s = 0; s < state.slots.length; s++) {
        if (!state.slots[s]) { state.slots[s] = boxes[i]; break; }
      }
    }
    return { ok: true };
  }

  function clogged(state) {
    if (countCells(state.grid) === 0) return false;
    if (slotRoom(state) > 0 && !queuesEmpty(state)) return false;
    for (var i = 0; i < state.slots.length; i++) {
      var slot = state.slots[i];
      if (slot && firstExposed(state.grid, slot.c, state.crates, state.reserved)) return false;
    }
    return true;
  }

  function tap(state, colIndex) {
    var step = place(state, colIndex);
    if (!step.ok) return step;
    resolve(state);
    return { ok: true, win: countCells(state.grid) === 0, lose: clogged(state) };
  }

  function replay(level) {
    var state = fresh(level, 5);
    var clicks = level.solution || [];
    for (var i = 0; i < clicks.length; i++) {
      var step = tap(state, clicks[i]);
      if (!step.ok) return { ok: false, at: i, reason: step.reason };
      if (step.lose) return { ok: false, at: i, reason: 'lose' };
    }
    return { ok: countCells(state.grid) === 0, state: state };
  }

  function boxSupply(columns) {
    var bag = {};
    columns.forEach(function (col) {
      col.forEach(function (box) {
        boxList(box).forEach(function (one) {
          bag[one.c] = (bag[one.c] || 0) + one.n;
        });
      });
    });
    return bag;
  }

  function validateLevel(level) {
    var errors = [];
    if (!level || !level.grid || !level.grid.length) errors.push('沒有棋盤');
    var width = level.grid[0] ? level.grid[0].length : 0;
    level.grid.forEach(function (row) {
      if (row.length !== width) errors.push('列寬不一');
    });
    var cells = colorCounts(level.grid);
    var supply = boxSupply(level.columns || []);
    Object.keys(cells).forEach(function (color) {
      if ((supply[color] || 0) < cells[color]) errors.push('顏色 ' + color + ' 箱子不夠');
    });
    var played = replay(level);
    if (!played.ok) errors.push('解法過不了');
    var colors = {};
    level.grid.forEach(function (row) { row.forEach(function (cell) { if (cell) colors[cell] = true; }); });
    return {
      ok: errors.length === 0,
      errors: errors,
      colors: Object.keys(colors).length,
      cells: countCells(level.grid)
    };
  }

  function addSlot(state) {
    if (state.slotCap >= 6) return false;
    state.slotCap = 6;
    state.slots.push(null);
    resolve(state);
    return true;
  }

  function shuffleColumns(state, rng) {
    state.columns.forEach(function (col) {
      var start = col[0] && col[0].link === 'v' ? 2 : 1;
      for (var i = col.length - 1; i > start; i--) {
        var j = start + Math.floor(rng() * (i - start + 1));
        var tmp = col[i];
        col[i] = col[j];
        col[j] = tmp;
      }
    });
    return true;
  }

  function returnSlot(state, index, colIndex) {
    var slot = state.slots[index];
    if (!slot) return false;
    var col = state.columns[colIndex] || state.columns[0];
    if (!col) return false;
    state.slots[index] = null;
    col.unshift({ c: slot.c, n: slot.n, hidden: false, count: 0 });
    revealTops(state.columns);
    resolve(state);
    return true;
  }

  function vacuum(state, color) {
    for (var r = 0; r < state.grid.length; r++) {
      for (var c = 0; c < state.grid[r].length; c++) {
        if (state.grid[r][c] === color && !crateCovering(state.crates, r, c)) {
          state.grid[r][c] = 0;
          noteClear(state, r, c);
          tickCounts(state, r, c);
        }
      }
    }
    for (var i = 0; i < state.slots.length; i++) {
      if (state.slots[i] && state.slots[i].c === color) state.slots[i] = null;
    }
    dropOrphanBoxes(state, color);
    resolve(state);
    return true;
  }

  // 大口吸清掉某個顏色後，佇列裡同色的箱子若盤面上已沒有那個顏色，就一起移除，
  // 免得留下永遠搬不完的孤兒箱。連體箱的同伴會解除連結，不會卡住。
  function dropOrphanBoxes(state, color) {
    var left = 0;
    state.grid.forEach(function (row) { row.forEach(function (cell) { if (cell === color) left += 1; }); });
    if (left > 0) return;
    state.columns.forEach(function (col, ci) {
      for (var n = col.length - 1; n >= 0; n--) {
        var box = col[n];
        if (!box) continue;
        if (box.pair) {
          var keep = box.pair.filter(function (part) { return part.c !== color; });
          if (keep.length === box.pair.length) continue;
          if (keep.length) {
            col[n] = { c: keep[0].c, n: keep[0].n, hidden: !!box.hidden, count: box.count || 0, link: box.link == null ? null : box.link };
          } else {
            col.splice(n, 1);
          }
          continue;
        }
        if (box.c !== color) continue;
        if (box.link === 'v') {
          var mateIndex = n > 0 && col[n - 1] && col[n - 1].link === 'v' ? n - 1 : (col[n + 1] && col[n + 1].link === 'v' ? n + 1 : -1);
          if (mateIndex >= 0) col[mateIndex].link = null;
        } else if (box.link != null) {
          linkMates(box).forEach(function (mate) {
            var other = state.columns[mate];
            if (!other) return;
            other.forEach(function (ob) {
              if (!ob || ob.link == null || ob.link === 'v') return;
              var mates = linkMates(ob).filter(function (m) { return m !== ci; });
              ob.link = mates.length ? (mates.length === 1 && typeof ob.link === 'number' ? mates[0] : mates) : null;
              if (Array.isArray(ob.link) && ob.link.length === 1) ob.link = ob.link[0];
            });
          });
        }
        col.splice(n, 1);
      }
    });
    revealTops(state.columns);
  }

  return {
    DIRS: DIRS,
    cloneGrid: cloneGrid,
    cloneState: cloneState,
    fresh: fresh,
    countCells: countCells,
    colorCounts: colorCounts,
    exposed: exposed,
    firstExposed: firstExposed,
    pickCarryCell: pickCarryCell,
    slotRoom: slotRoom,
    resolve: resolve,
    carryStep: carryStep,
    place: place,
    queuesEmpty: queuesEmpty,
    canFinishWithSlots: canFinishWithSlots,
    clogged: clogged,
    tap: tap,
    replay: replay,
    boxSupply: boxSupply,
    validateLevel: validateLevel,
    addSlot: addSlot,
    shuffleColumns: shuffleColumns,
    returnSlot: returnSlot,
    vacuum: vacuum,
    dropOrphanBoxes: dropOrphanBoxes,
    revealTops: revealTops,
    tickCounts: tickCounts,
    boxList: boxList,
    linkNeed: linkNeed,
    linkedCols: linkedCols,
    groupReady: groupReady,
    linkMates: linkMates,
    columnLocked: columnLocked,
    noteClear: noteClear,
    crateCovering: crateCovering
  };
});
