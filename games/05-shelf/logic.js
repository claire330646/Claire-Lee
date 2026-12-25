/**
 * 貨架三連。每欄只能拿最下方（陣列 index 0）的商品。
 * 放進暫存區後先消除三個相同的，再判斷有沒有滿格。
 * 預設暫存 5 格；第 6 格是這一局的加購。
 */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.ShelfLogic = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var ITEMS = [
    { id: 'danbing', name: '蛋餅' },
    { id: 'soy', name: '豆漿' },
    { id: 'rice', name: '飯糰' },
    { id: 'youtiao', name: '油條' },
    { id: 'cake', name: '蘿蔔糕' },
    { id: 'scallion', name: '蔥餅' },
    { id: 'mantou', name: '饅頭' },
    { id: 'riceMilk', name: '米漿' },
    { id: 'shaobing', name: '燒餅' },
    { id: 'egg', name: '茶葉蛋' },
    { id: 'bao', name: '小籠包' },
    { id: 'guabao', name: '刈包' }
  ];

  function cloneCols(columns) {
    return columns.map(function (col) { return col.slice(); });
  }

  function resolve(buffer, item) {
    var next = buffer.concat([item]);
    var count = 0;
    next.forEach(function (x) { if (x === item) count += 1; });
    if (count >= 3) next = next.filter(function (x) { return x !== item; });
    return next;
  }

  /**
   * 成功時盤面會變。滿格是先消除之後才判定，並且算這一步已經發生（遊戲結束）。
   * 拿空欄則盤面完全不變。
   */
  function pick(columns, buffer, col, cap) {
    cap = cap || 5;
    if (col < 0 || col >= columns.length || !columns[col].length) {
      return { ok: false, columns: columns, buffer: buffer, lose: false, win: false };
    }
    var nextCols = cloneCols(columns);
    var item = nextCols[col].shift();
    var nextBuf = resolve(buffer, item);
    var lose = nextBuf.length >= cap;
    var win = !lose && nextCols.every(function (c) { return c.length === 0; }) && nextBuf.length === 0;
    return { ok: true, columns: nextCols, buffer: nextBuf, lose: lose, win: win, item: item };
  }

  function isWin(columns, buffer) {
    return columns.every(function (c) { return c.length === 0; }) && buffer.length === 0;
  }

  function replay(columns, solution, cap) {
    var cols = cloneCols(columns);
    var buf = [];
    for (var i = 0; i < solution.length; i++) {
      var step = pick(cols, buf, solution[i], cap || 5);
      if (!step.ok || step.lose) return { ok: false, at: i };
      cols = step.columns;
      buf = step.buffer;
    }
    return { ok: true, win: isWin(cols, buf) };
  }

  function solve(columns, cap) {
    cap = cap || 5;
    var memo = {};
    function key(cols, buf) {
      return cols.map(function (c) { return c.join('.'); }).join('|') + '#' + buf.join(',');
    }
    function rec(cols, buf) {
      var k = key(cols, buf);
      if (Object.prototype.hasOwnProperty.call(memo, k)) return memo[k];
      if (isWin(cols, buf)) return memo[k] = [];
      for (var i = 0; i < cols.length; i++) {
        if (!cols[i].length) continue;
        var step = pick(cols, buf, i, cap);
        if (!step.ok || step.lose) continue;
        var sub = rec(step.columns, step.buffer);
        if (sub) return memo[k] = [i].concat(sub);
      }
      return memo[k] = null;
    }
    return rec(columns, []);
  }

  function counts(columns) {
    var map = {};
    columns.forEach(function (col) {
      col.forEach(function (id) { map[id] = (map[id] || 0) + 1; });
    });
    return map;
  }

  function starsFor(picks, par, usedSlot) {
    if (!usedSlot && picks <= par) return 3;
    if (picks <= par + 6) return 2;
    return 1;
  }

  function validateLevel(level) {
    var errors = [];
    var known = {};
    ITEMS.forEach(function (item) { known[item.id] = item.name; });
    var map = counts(level.columns || []);
    Object.keys(map).forEach(function (id) {
      if (!known[id]) errors.push('未知商品 ' + id);
      if (map[id] % 3 !== 0) errors.push(id + ' 不是 3 的倍數');
    });
    if (!Object.keys(map).length) errors.push('沒有商品');
    var played = replay(level.columns, level.solution || [], 5);
    if (!played.ok || !played.win) errors.push('解法不能清空');
    var found = solve(level.columns, 5);
    if (!found) errors.push('求解器認為無解');
    return { ok: errors.length === 0, errors: errors, steps: found ? found.length : 0 };
  }

  return {
    ITEMS: ITEMS,
    cloneCols: cloneCols,
    pick: pick,
    isWin: isWin,
    replay: replay,
    solve: solve,
    counts: counts,
    starsFor: starsFor,
    validateLevel: validateLevel
  };
});
