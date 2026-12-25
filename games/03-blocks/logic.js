/**
 * 磚格工坊。8×8，不能旋轉。放下後同時消除滿行與滿列。
 * 放 1 格 1 分，消 1 行或 1 列再加 10 分。交叉格只刪一次，行與列各自計分。
 */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BlocksLogic = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var SIZE = 8;
  var PIECES = {
    dot: [[0, 0]],
    h2: [[0, 0], [0, 1]],
    v2: [[0, 0], [1, 0]],
    h3: [[0, 0], [0, 1], [0, 2]],
    v3: [[0, 0], [1, 0], [2, 0]],
    h4: [[0, 0], [0, 1], [0, 2], [0, 3]],
    sq: [[0, 0], [0, 1], [1, 0], [1, 1]],
    L3: [[0, 0], [1, 0], [1, 1]],
    J3: [[0, 1], [1, 0], [1, 1]],
    T4: [[0, 0], [0, 1], [0, 2], [1, 1]],
    S4: [[0, 1], [0, 2], [1, 0], [1, 1]],
    Z4: [[0, 0], [0, 1], [1, 1], [1, 2]],
    L4: [[0, 0], [1, 0], [2, 0], [2, 1]],
    plus: [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1]]
  };
  var IDS = Object.keys(PIECES);
  var OPENING_HAND = ['h3', 'sq', 'L3'];

  function emptyBoard() {
    var board = [];
    for (var r = 0; r < SIZE; r++) board.push([0, 0, 0, 0, 0, 0, 0, 0]);
    return board;
  }

  function openingBoard() {
    var board = emptyBoard();
    for (var c = 0; c < 5; c++) board[5][c] = 1;
    return board;
  }

  function clone(board) {
    return board.map(function (row) { return row.slice(); });
  }

  function cells(pieceId, r, c) {
    return PIECES[pieceId].map(function (p) { return [r + p[0], c + p[1]]; });
  }

  function canPlace(board, pieceId, r, c) {
    if (!PIECES[pieceId]) return false;
    var list = cells(pieceId, r, c);
    for (var i = 0; i < list.length; i++) {
      var rr = list[i][0];
      var cc = list[i][1];
      if (rr < 0 || cc < 0 || rr >= SIZE || cc >= SIZE) return false;
      if (board[rr][cc]) return false;
    }
    return true;
  }

  function place(board, pieceId, r, c, color) {
    if (!canPlace(board, pieceId, r, c)) return { ok: false, board: board, score: 0, rows: 0, cols: 0, fullRows: [], fullCols: [] };
    var next = clone(board);
    var list = cells(pieceId, r, c);
    list.forEach(function (p) { next[p[0]][p[1]] = color || 2; });
    var fullRows = [];
    var fullCols = [];
    for (var rr = 0; rr < SIZE; rr++) {
      if (next[rr].every(function (v) { return v; })) fullRows.push(rr);
    }
    for (var cc = 0; cc < SIZE; cc++) {
      var full = true;
      for (var r2 = 0; r2 < SIZE; r2++) if (!next[r2][cc]) full = false;
      if (full) fullCols.push(cc);
    }
    fullRows.forEach(function (rr) { for (var c2 = 0; c2 < SIZE; c2++) next[rr][c2] = 0; });
    fullCols.forEach(function (cc) { for (var r3 = 0; r3 < SIZE; r3++) next[r3][cc] = 0; });
    return {
      ok: true,
      board: next,
      score: list.length + 10 * (fullRows.length + fullCols.length),
      rows: fullRows.length,
      cols: fullCols.length,
      fullRows: fullRows,
      fullCols: fullCols
    };
  }

  /** 連消只放大行／列的 10 分。第 1 次 ×1，其後每次 +1，最高 ×4。沒有消除就回到 ×1。 */
  function comboScore(baseScore, rows, cols, combo) {
    var lines = (rows || 0) + (cols || 0);
    var linePoints = 10 * lines;
    var cells = baseScore - linePoints;
    if (!lines) return { score: cells, combo: 0, mult: 1 };
    var next = Math.min(4, (combo || 0) + 1);
    return { score: cells + linePoints * next, combo: next, mult: next };
  }

  function fits(board, pieceId) {
    for (var r = 0; r < SIZE; r++) {
      for (var c = 0; c < SIZE; c++) if (canPlace(board, pieceId, r, c)) return true;
    }
    return false;
  }

  function stuck(board, hand) {
    var left = (hand || []).filter(Boolean);
    if (!left.length) return false;
    return left.every(function (id) { return !fits(board, id); });
  }

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  var SMALL = ['dot', 'h2', 'v2', 'h3', 'v3', 'sq', 'L3', 'J3'];
  function deal(rng) {
    return [0, 1, 2].map(function () { return IDS[Math.floor(rng() * IDS.length)]; });
  }
  function dealSmall(rng) {
    return [0, 1, 2].map(function () { return SMALL[Math.floor(rng() * SMALL.length)]; });
  }

  function reroll(hand, rng) {
    return hand.map(function (id) { return id ? IDS[Math.floor(rng() * IDS.length)] : null; });
  }

  function hasEmpty(board) {
    for (var r = 0; r < SIZE; r++) for (var c = 0; c < SIZE; c++) if (!board[r][c]) return true;
    return false;
  }

  /** 結束後續關：若整盤塞滿就清掉最後一列，並換成三個單格。 */
  function continueRun(board) {
    var next = clone(board);
    if (!hasEmpty(next)) {
      for (var c = 0; c < SIZE; c++) next[SIZE - 1][c] = 0;
    }
    return { board: next, hand: ['dot', 'dot', 'dot'] };
  }

  return {
    SIZE: SIZE,
    PIECES: PIECES,
    IDS: IDS,
    OPENING_HAND: OPENING_HAND,
    emptyBoard: emptyBoard,
    openingBoard: openingBoard,
    clone: clone,
    canPlace: canPlace,
    place: place,
    comboScore: comboScore,
    fits: fits,
    stuck: stuck,
    mulberry32: mulberry32,
    deal: deal,
    dealSmall: dealSmall,
    reroll: reroll,
    continueRun: continueRun
  };
});
