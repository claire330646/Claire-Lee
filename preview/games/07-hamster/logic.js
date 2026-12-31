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
    if (box.pair) {
      var pOut = { pair: box.pair.map(cloneBox), hidden: !!box.hidden, count: box.count || 0, countColor: box.countColor || 0, link: box.link == null ? null : box.link };
      if (box.linkGroup != null) pOut.linkGroup = box.linkGroup;
      if (box.slotLinkGroup != null) pOut.slotLinkGroup = box.slotLinkGroup;
      return pOut;
    }
    var out = { c: box.c, n: box.n, hidden: !!box.hidden, count: box.count || 0, countColor: box.countColor || 0, link: box.link == null ? null : box.link };
    if (box.linkGroup != null) out.linkGroup = box.linkGroup;
    if (box.slotLinkGroup != null) out.slotLinkGroup = box.slotLinkGroup;
    if (box.boxId) out.boxId = box.boxId;
    if (box.keyLock != null) out.keyLock = box.keyLock;
    if (box.lockColor) out.lockColor = box.lockColor;
    return out;
  }

  function cloneKey(key) {
    if (!key) return null;
    return { r: key.r, c: key.c, col: key.col, color: key.color || '#ffd23a', got: !!key.got };
  }

  function cloneKeys(keys) {
    if (!keys || !keys.length) return null;
    return keys.map(cloneKey);
  }

  function cloneCrates(crates) {
    if (!crates || !crates.length) return null;
    return crates.map(function (crate) {
      return { r: crate.r, c: crate.c, h: crate.h || 2, w: crate.w || 2, n: crate.n || 0, kind: crate.kind || 'crate', global: !!crate.global, color: crate.color || 0, bindColor: crate.bindColor || 0 };
    });
  }

  function cloneSealed(sealed) {
    if (!sealed || !sealed.length) return null;
    return sealed.map(function (s) { return { col: s.col, n: s.n || 0 }; });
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
    var keys = cloneKeys(state.keys);
    return {
      grid: cloneGrid(state.grid),
      columns: state.columns.map(function (col) { return col.map(cloneBox); }),
      slots: state.slots.map(cloneBox),
      slotCap: state.slotCap,
      key: keys ? keys[0] : cloneKey(state.key),
      keys: keys,
      locks: state.locks ? state.locks.slice() : null,
      lockColors: state.lockColors ? state.lockColors.slice() : null,
      sealed: cloneSealed(state.sealed),
      crates: cloneCrates(state.crates),
      dualNest: !!state.dualNest,
      giftCell: state.giftCell ? { r: state.giftCell.r, c: state.giftCell.c } : null,
      giftCollected: !!state.giftCollected,
      _boxSeq: state._boxSeq || 1,
      _slotLinkSeq: state._slotLinkSeq || 0,
      reserved: state.reserved ? state.reserved.map(function (row) { return row.slice(); }) : null
    };
  }

  function revealTops(columns) {
    columns.forEach(function (col) {
      var top = col && col[0];
      if (top && top.hidden) top.hidden = false;
    });
  }

  function keyListOf(state) {
    return (state.keys && state.keys.length) ? state.keys : (state.key ? [state.key] : []);
  }
  /** 這顆箱子上的鑰匙鎖是否仍有效（對應鑰匙還沒被吃掉）。 */
  function boxKeyLockActive(state, box) {
    if (!box || box.keyLock == null) return false;
    var k = keyListOf(state)[box.keyLock];
    return !!(k && !k.got);
  }
  /** 把每把鑰匙的鎖蓋到它指定深度的箱子上（lockRow 省略 = 第 0 排，與舊版相同）。 */
  function stampKeyLocks(state, level) {
    var keys = keyListOf(state);
    if (!keys.length) return;
    var raw = (level && level.keys && level.keys.length) ? level.keys : (level && level.key ? [level.key] : []);
    keys.forEach(function (k, ki) {
      var col = state.columns[k.col];
      if (!col || !col.length) return;
      var row = 0;
      var src = raw[ki];
      if (src && typeof src.lockRow === 'number' && isFinite(src.lockRow)) row = Math.floor(src.lockRow);
      row = Math.max(0, Math.min(col.length - 1, row));
      var box = col[row];
      if (!box || box.keyLock != null) return;
      box.keyLock = ki;
      box.lockColor = k.color || '#ffd23a';
    });
  }
  function syncLocks(state) {
    var len = state.columns.length;
    var any = (state.keys && state.keys.length) || (state.sealed && state.sealed.length);
    if (!any) { state.locks = null; state.lockColors = null; return; }
    var locks = [];
    var colors = [];
    for (var i = 0; i < len; i++) { locks.push(false); colors.push(null); }
    // v25.11.1：鎖跟著箱子走。只有鎖箱浮到該欄第一排時，這一欄才被鎖住；上方還有箱子時照常可點。
    for (var ci = 0; ci < len; ci++) {
      var front = state.columns[ci] && state.columns[ci][0];
      if (boxKeyLockActive(state, front)) {
        locks[ci] = true;
        colors[ci] = front.lockColor || '#ffd23a';
      }
    }
    if (state.sealed) {
      state.sealed.forEach(function (s) {
        if (s.n > 0 && s.col >= 0 && s.col < len) {
          locks[s.col] = true;
        }
      });
    }
    state.locks = locks;
    state.lockColors = colors;
  }

  function pickGiftCell(level) {
    if (!level || !level.grid || !level.grid.length) return null;
    var id = Number(level.id) || 0;
    // v25.7.0 (t1390u): every level gets a candidate gift cell; game.js keeps it ONLY when this clear reaches a 7-win streak.
    var eligible = id >= 1;
    if (!eligible) return null;
    var rows = level.grid.length;
    var cols = level.grid[0].length;
    var keys = (level.keys && level.keys.length) ? level.keys : (level.key ? [level.key] : []);
    var crates = level.crates || [];
    function blocked(r, c) {
      for (var i = 0; i < keys.length; i++) if (keys[i].r === r && keys[i].c === c) return true;
      for (var j = 0; j < crates.length; j++) {
        var cr = crates[j];
        if (r >= cr.r && r < cr.r + cr.h && c >= cr.c && c < cr.c + cr.w) return true;
      }
      return false;
    }
    var r0 = Math.max(0, Math.floor(rows * 0.25));
    var r1 = Math.min(rows - 1, Math.floor(rows * 0.65));
    var c0 = Math.max(0, Math.floor(cols * 0.25));
    var c1 = Math.min(cols - 1, Math.floor(cols * 0.75));
    var cands = [];
    for (var r = r0; r <= r1; r++) {
      for (var c = c0; c <= c1; c++) {
        if (level.grid[r][c] && !blocked(r, c)) cands.push({ r: r, c: c });
      }
    }
    if (!cands.length) {
      for (var rr = 0; rr < rows; rr++) {
        for (var cc = 0; cc < cols; cc++) {
          if (level.grid[rr][cc] && !blocked(rr, cc)) cands.push({ r: rr, c: cc });
        }
      }
    }
    if (!cands.length) return null;
    var pick = cands[((id * 7 + 3) % cands.length + cands.length) % cands.length];
    return { r: pick.r, c: pick.c };
  }

  function fresh(level, slotCap) {
    var rawKeys = (level.keys && level.keys.length) ? level.keys : (level.key ? [level.key] : []);
    var keys = rawKeys.length ? rawKeys.map(function (k) {
      var cellCid = (level.grid && level.grid[k.r]) ? level.grid[k.r][k.c] : 0;
      var exactColor = (level.palette && cellCid && level.palette[cellCid]) || k.color || '#ffd23a';
      return { r: k.r, c: k.c, col: k.col, color: exactColor, got: false, lockRow: (typeof k.lockRow === 'number' ? k.lockRow : 0) };
    }) : null;
    var sealed = cloneSealed(level.sealed);
    var state = {
      grid: cloneGrid(level.grid),
      columns: level.columns.map(function (col) { return col.map(cloneBox); }),
      slots: emptySlots(slotCap || 5),
      slotCap: slotCap || 5,
      key: keys ? keys[0] : null,
      keys: keys,
      locks: null,
      lockColors: null,
      sealed: sealed,
      crates: cloneCrates(level.crates),
      dualNest: !!level.dualNest,
      giftCell: pickGiftCell(level),
      giftCollected: false,
      reserved: null
    };
    stampKeyLocks(state, level);
    syncLocks(state);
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

  function tickCounts(state, r, c, clearedColor) {
    state.columns.forEach(function (col) {
      col.forEach(function (box) {
        if (box && box.count > 0) {
          if (!box.countColor || !clearedColor || box.countColor === clearedColor) box.count -= 1;
        }
      });
    });
    if (state.sealed && state.sealed.length) {
      var unlockedAny = false;
      state.sealed.forEach(function (s) {
        if (s.n > 0) {
          s.n -= 1;
          if (s.n <= 0) unlockedAny = true;
        }
      });
      if (unlockedAny) syncLocks(state);
    }
    if (!state.crates || r == null) return;
    state.crates.forEach(function (crate) {
      if (crate.n <= 0) return;
      if (crate.bindColor) {
        if (clearedColor === crate.bindColor) crate.n -= 1;
      } else if (crate.global) {
        crate.n -= 1;
      } else if (besideCrate(crate, r, c)) {
        crate.n -= 1;
      }
    });
  }

  function keySurroundClear(state, key) {
    key = key || state.key;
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
    var list = (state.keys && state.keys.length) ? state.keys : (state.key ? [state.key] : null);
    if (!list) return [];
    var unlocked = [];
    for (var i = 0; i < list.length; i++) {
      var k = list[i];
      if (!k || k.got) continue;
      if ((k.r === r && k.c === c) || keySurroundClear(state, k)) {
        k.got = true;
        unlocked.push(k);
      }
    }
    if (unlocked.length) syncLocks(state);
    return unlocked;
  }

  function columnLocked(state, colIndex) {
    if (columnSealCount(state, colIndex) > 0) return true;
    var front = state.columns && state.columns[colIndex] && state.columns[colIndex][0];
    if (boxKeyLockActive(state, front)) return true;
    // 舊資料若沒有把鎖蓋在箱子上，仍沿用欄位鎖。
    if (front && front.keyLock == null && state.locks && state.locks[colIndex] && !keyListOf(state).length) return true;
    return false;
  }

  function columnLockColor(state, colIndex) {
    var front = state.columns && state.columns[colIndex] && state.columns[colIndex][0];
    if (front && front.keyLock != null && front.lockColor) return front.lockColor;
    return (state.lockColors && state.lockColors[colIndex]) || null;
  }

  function columnSealCount(state, colIndex) {
    if (!state.sealed) return 0;
    for (var i = 0; i < state.sealed.length; i++) {
      if (state.sealed[i].col === colIndex && state.sealed[i].n > 0) return state.sealed[i].n;
    }
    return 0;
  }

  /**
   * 把槽裡的倉鼠能搬的都搬走。搬完的槽清空。每搬走一格，計數蓋箱倒數 1。
   * v25.11.0：這是整個遊戲唯一的搬運規則（由下往上、同列由中央往兩側）。
   * 畫面動畫、解題器、出關驗證都用同一份結果，不會再因為動畫快慢而搬到不同的格子。
   * log 有給時，依序記下每一格由哪個箱子搬走：{ r, c, boxId }。
   */
  function resolve(state, log) {
    var grid = state.grid;
    var h = grid.length;
    var w = grid[0].length;
    var mid = holeCenter(grid);
    var air = new Uint8Array(h * w);
    var stack = [];
    function edge(r, c) { return r === 0 || c === 0 || r === h - 1 || c === w - 1; }
    function touchesAir(r, c) {
      return edge(r, c) || !!(air[(r - 1) * w + c] || air[(r + 1) * w + c] || air[r * w + c - 1] || air[r * w + c + 1]);
    }
    function flood(r, c) {
      stack.push(r * w + c);
      air[r * w + c] = 1;
      while (stack.length) {
        var at = stack.pop();
        var cr = (at / w) | 0;
        var cc = at - cr * w;
        if (cr > 0 && !grid[cr - 1][cc] && !air[at - w]) { air[at - w] = 1; stack.push(at - w); }
        if (cr < h - 1 && !grid[cr + 1][cc] && !air[at + w]) { air[at + w] = 1; stack.push(at + w); }
        if (cc > 0 && !grid[cr][cc - 1] && !air[at - 1]) { air[at - 1] = 1; stack.push(at - 1); }
        if (cc < w - 1 && !grid[cr][cc + 1] && !air[at + 1]) { air[at + 1] = 1; stack.push(at + 1); }
      }
    }
    for (var r0 = 0; r0 < h; r0++) {
      for (var c0 = 0; c0 < w; c0++) {
        if (edge(r0, c0) && !grid[r0][c0] && !air[r0 * w + c0]) flood(r0, c0);
      }
    }
    function pick(color) {
      for (var r = h - 1; r >= 0; r--) {
        var row = grid[r];
        var bestC = -1;
        var bestD = Infinity;
        for (var c = 0; c < w; c++) {
          if (row[c] !== color) continue;
          var d = Math.abs(c - mid);
          if (d >= bestD || !touchesAir(r, c)) continue;
          if (state.crates && crateCovering(state.crates, r, c)) continue;
          bestD = d;
          bestC = c;
        }
        if (bestC >= 0) return r * w + bestC;
      }
      return -1;
    }
    var guard = h * w + 1;
    var total = 0;
    var moved = true;
    while (moved && guard-- > 0) {
      moved = false;
      for (var i = 0; i < state.slots.length; i++) {
        var slot = state.slots[i];
        if (!slot || slot.n <= 0) continue;
        var at = pick(slot.c);
        if (at < 0) continue;
        var r1 = (at / w) | 0;
        var c1 = at - r1 * w;
        grid[r1][c1] = 0;
        flood(r1, c1);
        noteClear(state, r1, c1);
        slot.n -= 1;
        tickCounts(state, r1, c1, slot.c);
        if (log) log.push({ r: r1, c: c1, boxId: slot.boxId });
        total += 1;
        moved = true;
        if (slot.n <= 0) releaseFinishedSlots(state);
        break;
      }
    }
    return total;
  }

  function releaseFinishedSlots(state) {
    var released = [];
    for (var i = 0; i < state.slots.length; i++) {
      var slot = state.slots[i];
      if (!slot || slot.n > 0) continue;
      if (slot.slotLinkGroup == null) {
        state.slots[i] = null;
        released.push(i);
      } else {
        var gid = slot.slotLinkGroup;
        var allDone = true;
        var idxs = [];
        for (var j = 0; j < state.slots.length; j++) {
          var sj = state.slots[j];
          if (sj && sj.slotLinkGroup === gid) {
            idxs.push(j);
            if (sj.n > 0) allDone = false;
          }
        }
        if (allDone && idxs.length) {
          for (var k = 0; k < idxs.length; k++) {
            state.slots[idxs[k]] = null;
            released.push(idxs[k]);
          }
        }
      }
    }
    return released;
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
        var clearedCol2 = state.grid[cell[0]][cell[1]];
        state.grid[cell[0]][cell[1]] = 0;
        noteClear(state, cell[0], cell[1]);
        slot.n -= 1;
        tickCounts(state, cell[0], cell[1], clearedCol2);
        if (slot.n <= 0) releaseFinishedSlots(state);
        moved += 1;
        stepped = true;
        break;
      }
      if (!stepped) break;
    }
    return moved;
  }

  function groupMembers(state, groupId) {
    var out = [];
    if (groupId == null) return out;
    for (var c = 0; c < state.columns.length; c++) {
      var col = state.columns[c];
      if (!col) continue;
      for (var r = 0; r < col.length; r++) {
        if (col[r] && col[r].linkGroup === groupId) out.push({ col: c, row: r, box: col[r] });
      }
    }
    return out;
  }

  function linkGroupReady(state, groupId) {
    var members = groupMembers(state, groupId);
    if (members.length <= 1) return true;
    var byCol = {};
    for (var i = 0; i < members.length; i++) {
      var m = members[i];
      if (!byCol[m.col]) byCol[m.col] = [];
      byCol[m.col].push(m.row);
    }
    var cols = Object.keys(byCol);
    for (var j = 0; j < cols.length; j++) {
      var rows = byCol[cols[j]].sort(function (a, b) { return a - b; });
      for (var k = 0; k < rows.length; k++) {
        if (rows[k] !== k) return false;
      }
    }
    return true;
  }

  function linkMates(box) {
    if (!box || box.link == null || box.link === 'v' || box.link === 'g') return [];
    if (Array.isArray(box.link)) return box.link.filter(function (n) { return typeof n === 'number'; });
    if (typeof box.link === 'number') return [box.link];
    return [];
  }

  function linkedCols(state, colIndex) {
    var col = state.columns[colIndex];
    var top = col && col[0];
    if (!top) return [colIndex];
    if (top.linkGroup != null) {
      var members = groupMembers(state, top.linkGroup);
      var seenG = {};
      members.forEach(function (m) { seenG[m.col] = true; });
      var gCols = Object.keys(seenG).map(Number).sort(function (a, b) { return a - b; });
      return gCols.length ? gCols : [colIndex];
    }
    if (top.link == null) return [colIndex];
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

  // 連動鏈的夥伴還壓在該欄深處（前面還有箱子擋住）時，整組都不能先派出，避免連動被拆開。
  function mateBuried(state, colIndex) {
    var front = state.columns[colIndex] && state.columns[colIndex][0];
    if (!front || front.link == null || front.link === 'v') return false;
    var mates = linkMates(front);
    for (var m = 0; m < mates.length; m++) {
      var mate = mates[m];
      if (Math.abs(mate - colIndex) !== 1) continue;
      var other = state.columns[mate] && state.columns[mate][0];
      if (!other) continue;
      var back = linkMates(other);
      if (back.indexOf(colIndex) >= 0 || other.link === colIndex) continue;
      if (mateStillExistsInCol(state, mate, colIndex)) return true;
    }
    return false;
  }

  // 找出擋住連動夥伴的箱子位置：[{ col, row }]，row 0 是前排。
  function linkedBlockers(state, colIndex) {
    var out = [];
    var front = state.columns[colIndex] && state.columns[colIndex][0];
    if (!front) return out;
    if (front.linkGroup != null) {
      var members = groupMembers(state, front.linkGroup);
      members.forEach(function (m) {
        var col = state.columns[m.col];
        for (var above = 0; above < m.row; above++) {
          if (col[above] && col[above].linkGroup !== front.linkGroup) {
            if (!out.some(function (o) { return o.col === m.col && o.row === above; })) out.push({ col: m.col, row: above });
          }
        }
      });
      return out;
    }
    if (front.link == null || front.link === 'v') return out;
    var cols = linkedCols(state, colIndex);
    var sources = cols.length ? cols : [colIndex];
    if (sources.indexOf(colIndex) < 0) sources = sources.concat([colIndex]);
    sources.forEach(function (c) {
      var f = state.columns[c] && state.columns[c][0];
      if (!f || f.link == null || f.link === 'v') return;
      linkMates(f).forEach(function (mate) {
        if (Math.abs(mate - c) !== 1) return;
        var col = state.columns[mate];
        if (!col || !col.length) return;
        var other = col[0];
        var back = linkMates(other);
        if (back.indexOf(c) >= 0 || other.link === c) return;
        for (var k = 1; k < col.length; k++) {
          var b = col[k];
          if (b && b.link != null && b.link !== 'v' && linkMates(b).indexOf(c) >= 0) {
            for (var above = 0; above < k; above++) {
              if (!out.some(function (o) { return o.col === mate && o.row === above; })) out.push({ col: mate, row: above });
            }
            break;
          }
        }
      });
    });
    return out;
  }

  function groupReady(state, colIndex) {
    var frontG = state.columns[colIndex] && state.columns[colIndex][0];
    if (frontG && frontG.linkGroup != null) return linkGroupReady(state, frontG.linkGroup);
    if (mateBuried(state, colIndex)) return false;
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
    var topG = state.columns[colIndex] && state.columns[colIndex][0];
    if (topG && topG.linkGroup != null) {
      var gid = topG.linkGroup;
      var members = groupMembers(state, gid);
      var byColCount = {};
      members.forEach(function (m) { byColCount[m.col] = (byColCount[m.col] || 0) + 1; });
      var gCols = Object.keys(byColCount).map(Number).sort(function (a, b) { return a - b; });
      var gTaken = [];
      gCols.forEach(function (ci) {
        var cnt = byColCount[ci];
        for (var k = 0; k < cnt; k++) gTaken.push(state.columns[ci].shift());
      });
      var uniqueGid = 'lg_' + gid + '_' + (state._slotLinkSeq = (state._slotLinkSeq || 0) + 1);
      gTaken.forEach(function (box) {
        if (!box) return;
        box.link = null;
        box.linkGroup = null;
        if (gTaken.length >= 2) box.slotLinkGroup = uniqueGid;
        boxList(box).forEach(function (one) {
          one.hidden = false;
          one.link = null;
          one.linkGroup = null;
          if (gTaken.length >= 2) one.slotLinkGroup = uniqueGid;
        });
      });
      return gTaken;
    }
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
    var legacyGid = taken.length >= 2 ? ('ll_' + (state._slotLinkSeq = (state._slotLinkSeq || 0) + 1)) : null;
    taken.forEach(function (box) {
      if (!box) return;
      box.link = null;
      if (legacyGid) box.slotLinkGroup = legacyGid;
      boxList(box).forEach(function (one) {
        one.hidden = false;
        one.link = null;
        if (legacyGid) one.slotLinkGroup = legacyGid;
      });
    });
    return taken;
  }

  function linkNeed(state, colIndex) {
    var topG = state.columns[colIndex] && state.columns[colIndex][0];
    if (topG && topG.linkGroup != null) {
      var members = groupMembers(state, topG.linkGroup);
      var gn = 0;
      members.forEach(function (m) { gn += boxList(m.box).length; });
      return Math.max(1, gn);
    }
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
    if (top.linkGroup != null) {
      var gMembers = groupMembers(state, top.linkGroup);
      for (var gm = 0; gm < gMembers.length; gm++) {
        if (gMembers[gm].box && gMembers[gm].box.count > 0) return { ok: false, reason: 'counted' };
      }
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
    if (!state._boxSeq) state._boxSeq = 1;
    for (var i = 0; i < boxes.length; i++) {
      boxes[i].boxId = state._boxSeq++;
      for (var s = 0; s < state.slots.length; s++) {
        if (!state.slots[s]) { state.slots[s] = boxes[i]; break; }
      }
    }
    return { ok: true };
  }

  function canPlaceColumn(state, colIndex) {
    var col = state.columns[colIndex];
    if (!col || !col.length) return false;
    var top = col[0];
    if (!top) return false;
    if (columnLocked(state, colIndex)) return false;
    if (columnSealCount(state, colIndex) > 0) return false;
    if (top.count > 0) return false;
    var cols = linkedCols(state, colIndex);
    for (var c = 0; c < cols.length; c++) {
      if (columnLocked(state, cols[c])) return false;
      if (columnSealCount(state, cols[c]) > 0) return false;
      var front = state.columns[cols[c]] && state.columns[cols[c]][0];
      if (front && front.count > 0) return false;
    }
    if (top.linkGroup != null) {
      var gMembers = groupMembers(state, top.linkGroup);
      for (var gm = 0; gm < gMembers.length; gm++) {
        if (gMembers[gm].box && gMembers[gm].box.count > 0) return false;
        if (columnLocked(state, gMembers[gm].col)) return false;
      }
    }
    if (!groupReady(state, colIndex)) return false;
    var need = linkNeed(state, colIndex);
    if (slotRoom(state) < need) return false;
    return true;
  }

  function canAnyPlace(state) {
    if (!state || !state.columns) return false;
    for (var c = 0; c < state.columns.length; c++) {
      if (canPlaceColumn(state, c)) return true;
    }
    return false;
  }

  function clogged(state) {
    if (countCells(state.grid) === 0) return false;
    for (var i = 0; i < state.slots.length; i++) {
      var slot = state.slots[i];
      if (slot && slot.n > 0 && firstExposed(state.grid, slot.c, state.crates, state.reserved)) return false;
    }
    if (canAnyPlace(state)) return false;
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
      if (countCells(state.grid) === 0) break; // 連體箱一次帶走多箱，解法可能提早走完
      var step = tap(state, clicks[i]);
      if (!step.ok) return { ok: false, at: i, reason: step.reason };
      if (step.lose) return { ok: false, at: i, reason: 'lose' };
    }
    return { ok: countCells(state.grid) === 0, state: state };
  }

  /**
   * v25.11.0 解題器：從任意盤面找一條走得完的路。找到就回傳點欄順序，時間內找不到回傳 null。
   * 用在洗牌、隱形輔助、無盡關：凡是會改動箱子順序的功能，都要先確定還有解才放行。
   */
  function findSolution(start, opts) {
    opts = opts || {};
    var width = opts.width || 6;
    var limit = opts.ms || 250;
    var seed = (opts.seed || 1) >>> 0;
    var t0 = Date.now();
    function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
    function score(s) {
      var used = 0;
      var stuckLeft = 0;
      s.slots.forEach(function (slot) { if (slot) { used += 1; if (slot.n > 0) stuckLeft += slot.n; } });
      var locked = 0;
      for (var c = 0; c < s.columns.length; c++) if (s.columns[c].length && columnLocked(s, c)) locked += 1;
      return countCells(s.grid) + used * used * 9 + stuckLeft * 0.5 + locked * 25;
    }
    var first = cloneState(start);
    resolve(first);
    if (countCells(first.grid) === 0) return [];
    for (var round = 0; round < 40; round++) {
      var noise = round === 0 ? 0 : 12 + round * 12;
      var beam = [{ s: first, path: [], v: 0 }];
      while (beam.length) {
        var next = [];
        var seen = {};
        for (var b = 0; b < beam.length; b++) {
          var tried = {};
          for (var c = 0; c < beam[b].s.columns.length; c++) {
            if (!canPlaceColumn(beam[b].s, c)) continue;
            var lead = linkedCols(beam[b].s, c)[0];
            var tag = linkedCols(beam[b].s, c).length > 1 ? 'g' + lead : 'c' + c;
            if (tried[tag]) continue;
            tried[tag] = true;
            var s = cloneState(beam[b].s);
            if (!place(s, c).ok) continue;
            resolve(s);
            var path = beam[b].path.concat(c);
            if (countCells(s.grid) === 0) return path;
            if (!canAnyPlace(s)) continue;
            var sig = s.columns.map(function (col) { return col.length; }).join(',') + '|' +
              s.slots.map(function (x) { return x ? x.c + ':' + x.n : ''; }).sort().join(',');
            if (seen[sig]) continue;
            seen[sig] = true;
            next.push({ s: s, path: path, v: score(s) + (noise ? rnd() * noise : 0) });
          }
          if (Date.now() - t0 > limit) return null;
        }
        next.sort(function (x, y) { return x.v - y.v; });
        beam = next.slice(0, width);
      }
      width = Math.min(48, Math.round(width * 1.6));
    }
    return null;
  }

  /** 洗牌後保證還有解；試幾次都不行就回到原順序（回傳 false，呼叫端不扣道具）。 */
  function shuffleSolvable(state, rng, ms) {
    var t0 = Date.now();
    var limit = ms || 600;
    var before = state.columns.map(function (col) { return col.slice(); });
    var key = function () { return state.columns.map(function (col) { return col.map(function (b) { return b.c + ':' + b.n; }).join(','); }).join('|'); };
    var orig = key();
    for (var i = 0; i < 24 && Date.now() - t0 < limit; i++) {
      state.columns = before.map(function (col) { return col.slice(); });
      shuffleColumns(state, rng);
      if (key() === orig) continue;
      if (findSolution(state, { ms: Math.min(200, limit - (Date.now() - t0)), seed: i + 1 })) return true;
    }
    state.columns = before;
    return false;
  }

  /** 用掉「大口吸」後的保險：一定留一條活路。先看現況，不行就重排箱子，再不行就把剩下的鎖打開。 */
  function ensureSolvable(state, rng, ms) {
    var limit = ms || 500;
    if (findSolution(state, { ms: limit })) return 'ok';
    if (shuffleSolvable(state, rng, limit)) return 'shuffled';
    (state.keys || []).forEach(function (k) { k.got = true; });
    (state.sealed || []).forEach(function (x) { x.n = 0; });
    syncLocks(state);
    if (findSolution(state, { ms: limit })) return 'unlocked';
    return shuffleSolvable(state, rng, limit * 2) ? 'unlocked' : 'unknown';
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
    return true;
  }

  function shuffleColumns(state, rng) {
    state.columns.forEach(function (col) {
      var start = col[0] && col[0].link === 'v' ? 2 : 1;
      var freeIdx = [];
      for (var k = start; k < col.length; k++) {
        if (col[k] && col[k].linkGroup == null && col[k].link == null) freeIdx.push(k);
      }
      for (var i = freeIdx.length - 1; i > 0; i--) {
        var j = Math.floor(rng() * (i + 1));
        var a = freeIdx[i], b = freeIdx[j];
        var tmp = col[a];
        col[a] = col[b];
        col[b] = tmp;
      }
    });
    return true;
  }

  function returnSlot(state, index, colIndex) {
    var slot = state.slots[index];
    if (!slot || slot.n <= 0) return false;
    var col = state.columns[colIndex] || state.columns[0];
    if (!col) return false;
    var gid = slot.slotLinkGroup;
    state.slots[index] = null;
    col.unshift({ c: slot.c, n: slot.n, hidden: false, count: 0 });
    if (gid != null) {
      var mates = [];
      for (var mi = 0; mi < state.slots.length; mi++) {
        if (state.slots[mi] && state.slots[mi].slotLinkGroup === gid) mates.push(mi);
      }
      if (mates.length <= 1) {
        for (var mk = 0; mk < mates.length; mk++) state.slots[mates[mk]].slotLinkGroup = null;
      }
      releaseFinishedSlots(state);
    }
    revealTops(state.columns);
    resolve(state);
    return true;
  }

  function vacuum(state, color) {
    for (var r = 0; r < state.grid.length; r++) {
      for (var c = 0; c < state.grid[r].length; c++) {
        // v25.11.0：木箱底下的同色格也一起吸掉。以前只吸看得到的，箱子卻整批作廢，剩下的格子永遠沒人搬 → 死局。
        if (state.grid[r][c] === color) {
          state.grid[r][c] = 0;
          noteClear(state, r, c);
          tickCounts(state, r, c, color);
        }
      }
    }
    for (var i = 0; i < state.slots.length; i++) {
      if (state.slots[i] && state.slots[i].c === color) state.slots[i].n = 0;
    }
    releaseFinishedSlots(state);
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
    var gCounts = {};
    state.columns.forEach(function (col) {
      col.forEach(function (b) {
        if (b && b.linkGroup != null) gCounts[b.linkGroup] = (gCounts[b.linkGroup] || 0) + 1;
      });
    });
    state.columns.forEach(function (col) {
      col.forEach(function (b) {
        if (b && b.linkGroup != null && gCounts[b.linkGroup] <= 1) {
          b.linkGroup = null;
          b.link = null;
        }
      });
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
    releaseFinishedSlots: releaseFinishedSlots,
    place: place,
    queuesEmpty: queuesEmpty,
    canFinishWithSlots: canFinishWithSlots,
    canPlaceColumn: canPlaceColumn,
    canAnyPlace: canAnyPlace,
    clogged: clogged,
    tap: tap,
    replay: replay,
    findSolution: findSolution,
    ensureSolvable: ensureSolvable,
    shuffleSolvable: shuffleSolvable,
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
    linkedBlockers: linkedBlockers,
    groupMembers: groupMembers,
    linkMates: linkMates,
    columnLocked: columnLocked,
    boxKeyLockActive: boxKeyLockActive,
    columnLockColor: columnLockColor,
    columnSealCount: columnSealCount,
    syncLocks: syncLocks,
    noteClear: noteClear,
    crateCovering: crateCovering,
    pickGiftCell: pickGiftCell
  };
});
