/**
 * 彩球歸位。每管最多 4 顆。移走頂端一顆到空管，或頂端同色且還有空位的管子。
 * 每種顏色剛好 4 顆。全空或裝滿 4 顆同色即過關。
 */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BallsLogic = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var CAP = 4;
  var COLORS = [
    { id: 0, name: '赤紅', hex: '#ff3b5c', symbol: 'circle' },
    { id: 1, name: '澄橘', hex: '#ff7b1a', symbol: 'square' },
    { id: 2, name: '藤黃', hex: '#ffd000', symbol: 'triangle' },
    { id: 3, name: '草綠', hex: '#22d15e', symbol: 'diamond' },
    { id: 4, name: '青藍', hex: '#1ea7ff', symbol: 'star' },
    { id: 5, name: '堇紫', hex: '#9d4edd', symbol: 'moon' }
  ];

  function clone(tubes) {
    return tubes.map(function (t) { return t.slice(); });
  }

  function top(tube) {
    return tube.length ? tube[tube.length - 1] : null;
  }

  function canMove(tubes, from, to) {
    if (from === to || from < 0 || to < 0 || from >= tubes.length || to >= tubes.length) return false;
    if (!tubes[from].length) return false;
    if (tubes[to].length >= CAP) return false;
    if (tubes[to].length && top(tubes[to]) !== top(tubes[from])) return false;
    return true;
  }

  /** 失敗時回傳原本的陣列，方便確認盤面沒被改。 */
  function tryMove(tubes, from, to) {
    if (!canMove(tubes, from, to)) return { ok: false, tubes: tubes };
    var next = clone(tubes);
    next[to].push(next[from].pop());
    return { ok: true, tubes: next };
  }

  function legalMoves(tubes) {
    var out = [];
    for (var i = 0; i < tubes.length; i++) {
      for (var j = 0; j < tubes.length; j++) {
        if (canMove(tubes, i, j)) out.push({ from: i, to: j });
      }
    }
    return out;
  }

  function isWin(tubes) {
    return tubes.every(function (t) {
      return t.length === 0 || (t.length === CAP && t.every(function (b) { return b === t[0]; }));
    });
  }

  function emptyCount(tubes) {
    var n = 0;
    tubes.forEach(function (t) { if (!t.length) n += 1; });
    return n;
  }

  function replay(tubes, moves) {
    var cur = clone(tubes);
    for (var i = 0; i < moves.length; i++) {
      var step = tryMove(cur, moves[i].from, moves[i].to);
      if (!step.ok) return { ok: false, tubes: cur, at: i };
      cur = step.tubes;
    }
    return { ok: true, tubes: cur, win: isWin(cur) };
  }

  /** 優先把球放到同色上面，否則給一個合法移動。 */
  function hintMove(tubes) {
    var moves = legalMoves(tubes);
    for (var i = 0; i < moves.length; i++) {
      var dest = tubes[moves[i].to];
      if (dest.length && top(dest) === top(tubes[moves[i].from])) return moves[i];
    }
    return moves.length ? moves[0] : null;
  }

  function starsFor(moves, par, hintsUsed) {
    par = par || 1;
    if ((hintsUsed || 0) === 0 && moves <= par) return 3;
    if (moves <= par + 4 && (hintsUsed || 0) <= 1) return 2;
    return 1;
  }

  function validateLevel(level) {
    var errors = [];
    if (!level || !Array.isArray(level.tubes)) errors.push('缺少管子');
    var tubes = (level && level.tubes) || [];
    var counts = {};
    tubes.forEach(function (t) {
      if (t.length > CAP) errors.push('超過 4 顆');
      t.forEach(function (b) {
        if (b < 0 || b >= COLORS.length) errors.push('顏色超出');
        counts[b] = (counts[b] || 0) + 1;
      });
    });
    var colors = Object.keys(counts).length;
    if (colors < 3 || colors > 6) errors.push('顏色數 ' + colors);
    Object.keys(counts).forEach(function (k) {
      if (counts[k] !== 4) errors.push('顏色 ' + k + ' 不是 4 顆');
    });
    if (emptyCount(tubes) !== 2) errors.push('空管不是 2 支');
    if (isWin(tubes)) errors.push('一開始就過關');
    var played = replay(tubes, level.solution || []);
    if (!played.ok || !played.win) errors.push('解法不能過關');
    return { ok: errors.length === 0, errors: errors, colors: colors };
  }

  return {
    CAP: CAP,
    COLORS: COLORS,
    clone: clone,
    canMove: canMove,
    tryMove: tryMove,
    legalMoves: legalMoves,
    isWin: isWin,
    emptyCount: emptyCount,
    replay: replay,
    hintMove: hintMove,
    starsFor: starsFor,
    validateLevel: validateLevel
  };
});
