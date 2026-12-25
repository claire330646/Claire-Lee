/**
 * 產生倉鼠搬家關卡。棋盤全滿，7 是奶油背景，食物畫在中間。
 * 用法：node tools/make-hamster-levels.js 30
 */
'use strict';

var fs = require('fs');
var path = require('path');
var Hamster = require('../games/07-hamster/logic.js');
var FoodArt = require('../games/07-hamster/food-art.js');
var ART_MAP = {
  strawberry: 'strawberry', apple: 'apple', cheese: 'cheese', donut: 'donut', egg: 'egg', cupcake: 'cupcake',
  pudding: 'pudding', boba: 'boba', popsicle: 'popsicle', carrot: 'carrot', watermelon: 'watermelon',
  burger: 'burger', burgerBig: 'burger', pizza: 'pizza', pizzaBig: 'pizza', sushi: 'sushi', sushiBig: 'sushi',
  onigiri: 'onigiri', avocado: 'avocado', pineapple: 'pineapple', pancake: 'pancake', pancakeStack: 'pancake',
  cherry: 'cherry', lollipop: 'lollipop', ramen: 'ramen', misoRamen: 'ramen', cake: 'cake', grandCake: 'birthday',
  cakeSlice: 'cake', redVelvet: 'cake', fruitPlate: 'salad', fruitCup: 'cupstraw', hotpot: 'stew', sundae: 'sundae',
  chicken: 'poultry', roast: 'poultry', turkey: 'poultry', riceBowl: 'rice', curry: 'curry', unagi: 'sushi',
  bento: 'bento', scallion: 'flatbread', corn: 'corn', sweetPotato: 'sweetPotato', wheelCake: 'cookie',
  squid: 'squid', tofu: 'bowl', aiyu: 'tea', croissant: 'croissant', macaron: 'cookie', macaronStack: 'cookie',
  tiramisu: 'cake', cheesecake: 'cake', cookie: 'cookie', cinnamon: 'donut', sandwich: 'sandwich',
  takoyaki: 'bowl', dango: 'dango', taiyaki: 'fishcake', tempura: 'shrimp', mochi: 'dango', udon: 'ramen',
  taco: 'taco', pasta: 'spaghetti', dumpling: 'dumpling', pho: 'ramen', burrito: 'burrito', pretzel: 'pretzel',
  paella: 'stew', sausage: 'hotdog', steak: 'steak', eclair: 'chocolate', brownie: 'chocolate', churro: 'bread',
  parfait: 'sundae', orange: 'orange', grapes: 'grapes', banana: 'banana', kiwi: 'kiwi', peach: 'peach',
  mango: 'mango', lemon: 'lemon', blueberry: 'blueberry', mooncake: 'mooncake', zongzi: 'tamale',
  gingerbread: 'cookie', candy: 'candy', lobster: 'lobster', feast: 'bento', iceCream: 'icecream',
  greenApple: 'greenApple', berryDonut: 'donut', matchaDonut: 'donut', chocoDonut: 'donut',
  chocoCup: 'cupcake', muffin: 'cupcake', blackTea: 'tea', latte: 'hotdrink', icedCoffee: 'hotdrink', matcha: 'tea'
};

var COUNT = Math.max(1, Math.min(200, Number(process.argv[2] || 30)));

function parseArt(rows) {
  var width = rows[0].length;
  return rows.map(function (row) {
    if (row.length !== width) throw new Error('列寬不一: ' + row + ' 應為 ' + width);
    return row.split('').map(function (ch) {
      var n = Number(ch);
      if (!(n >= 1 && n <= 8)) throw new Error('壞格子 ' + ch + ' @ ' + row);
      return n;
    });
  });
}

function fit(grid, size) {
  var h = grid.length;
  var w = grid[0].length;
  if (h > size || w > size) throw new Error('圖比棋盤大 ' + h + 'x' + w + ' > ' + size);
  var top = Math.floor((size - h) / 2);
  var left = Math.floor((size - w) / 2);
  var out = [];
  for (var r = 0; r < size; r++) {
    var row = [];
    for (var c = 0; c < size; c++) {
      var rr = r - top;
      var cc = c - left;
      row.push(rr >= 0 && cc >= 0 && rr < h && cc < w ? grid[rr][cc] : 7);
    }
    out.push(row);
  }
  return out;
}

function remap(grid, map) {
  if (!map) return grid;
  return grid.map(function (row) {
    return row.map(function (cell) { return map[cell] || cell; });
  });
}

function colorsOf(grid) {
  var bag = {};
  grid.forEach(function (row) { row.forEach(function (cell) { bag[cell] = true; }); });
  return Object.keys(bag).length;
}

function peel(grid, maxN) {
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

function clearLinks(columns) {
  columns.forEach(function (col) {
    col.forEach(function (box) { if (box) box.link = null; });
  });
}

function addLinks(columns, id, variant) {
  if (id < 14) return;
  variant = variant || 0;
  var vcol = -1;
  if (id >= 25) {
    vcol = id === 50 ? 1 : ((id + 1 + variant) % 4);
    if (columns[vcol] && columns[vcol][0] && columns[vcol][1] && !columns[vcol][0].link && !columns[vcol][1].link) {
      columns[vcol][0].link = 'v';
      columns[vcol][1].link = 'v';
      if (id >= 40) columns[vcol][1].hidden = true;
    } else {
      vcol = -1;
    }
  }
  var start = id === 50 ? 2 : ((id + variant) % 3);
  for (var step = 0; step < 3; step++) {
    var left = (start + step) % 3;
    if (left === vcol || left + 1 === vcol) continue;
    if (columns[left] && columns[left][0] && columns[left + 1] && columns[left + 1][0] && !columns[left][0].link && !columns[left + 1][0].link) {
      columns[left][0].link = left + 1;
      columns[left + 1][0].link = left;
      if (id >= 20) columns[left + 1][0].hidden = true;
      break;
    }
  }
}

function pairBoxes(boxes, wantPair, twice) {
  var out = boxes.map(function (box) { return { c: box.c, n: box.n }; });
  if (!wantPair) return out;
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

function addFrame(grid) {
  var h = grid.length;
  var w = grid[0].length;
  for (var r = 1; r < h - 1; r++) {
    for (var c = 1; c < w - 1; c++) {
      var edge = r === 1 || c === 1 || r === h - 2 || c === w - 2;
      if (edge && grid[r][c] === 7) grid[r][c] = 3;
    }
  }
  return grid;
}

function place(units) {
  var columns = [[], [], [], []];
  for (var i = units.length - 1; i >= 0; i--) columns[i % 4].unshift(units[i]);
  return columns;
}

function paceOf(id) {
  var m = id % 10;
  if (m === 0) return 'super';
  if (m === 5) return 'hard';
  if (m === 1 || m === 2 || m === 3 || m === 6 || m === 7) return 'easy';
  return 'normal';
}

function hideRatio(id) {
  var pace = paceOf(id);
  if (id <= 20) return pace === 'easy' ? 0.26 : pace === 'normal' ? 0.30 : 0.34;
  if (id <= 60) return pace === 'easy' ? 0.36 : pace === 'normal' ? 0.42 : 0.48;
  if (id <= 100) return pace === 'easy' ? 0.46 : pace === 'normal' ? 0.52 : 0.58;
  return pace === 'easy' ? 0.48 : pace === 'hard' ? 0.56 : pace === 'super' ? 0.58 : 0.52;
}

function boxCap(spec) {
  var pace = paceOf(spec.id);
  if (pace === 'easy') return spec.id <= 20 ? 24 : spec.id <= 60 ? 32 : 40;
  if (pace === 'hard') return spec.id <= 20 ? 28 : spec.id <= 60 ? 36 : 45;
  if (pace === 'super') return spec.id <= 20 ? 32 : spec.id <= 60 ? 40 : 45;
  return spec.id <= 20 ? 20 : spec.id <= 60 ? 28 : 36;
}

function addKeyLock(level) {
  var open = Hamster.exposed(level.grid);
  if (!open.length) return false;
  for (var n = 0; n < open.length; n++) {
    var cell = open[(level.id + n) % open.length];
    var probe = Hamster.fresh({ grid: level.grid, columns: level.columns, solution: level.solution }, 5);
    var usedBefore = {};
    var takenAt = -1;
    for (var i = 0; i < level.solution.length; i++) {
      var col = level.solution[i];
      usedBefore[col] = true;
      var tap = Hamster.tap(probe, col);
      if (!tap.ok) break;
      if (!probe.grid[cell[0]][cell[1]]) { takenAt = i; break; }
    }
    if (takenAt < 0) continue;
    for (var lock = 0; lock < level.columns.length; lock++) {
      if (usedBefore[lock] && level.solution.slice(0, takenAt + 1).indexOf(lock) >= 0) continue;
      level.key = { r: cell[0], c: cell[1], col: lock };
      if (Hamster.replay(level).ok) return true;
      var found = greedySolve(level) || solve(level);
      if (found) {
        level.solution = found;
        level.par = found.length;
        return true;
      }
    }
  }
  delete level.key;
  return false;
}

function buryInner(level) {
  var open = {};
  Hamster.exposed(level.grid).forEach(function (cell) { open[level.grid[cell[0]][cell[1]]] = true; });
  for (var c = 0; c < level.columns.length; c++) {
    var col = level.columns[c];
    if (!col[0] || col[0].pair || col[0].link || open[col[0].c]) continue;
    return;
  }
  for (var i = 0; i < level.columns.length; i++) {
    var column = level.columns[i];
    for (var n = 1; n < column.length; n++) {
      var box = column[n];
      if (!box || box.pair || box.link || box.count || open[box.c]) continue;
      column.splice(n, 1);
      column.unshift(box);
      if (Hamster.replay(level).ok) return;
      column.shift();
      column.splice(n, 0, box);
    }
  }
}

function hideBack(columns, id) {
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
  var minPct = id <= 20 ? 0.25 : id <= 60 ? 0.35 : 0.45;
  var maxPct = id <= 20 ? 0.35 : id <= 60 ? 0.50 : 0.60;
  var want = Math.round(totalBack * hideRatio(id));
  want = Math.max(Math.ceil(totalBack * minPct), Math.min(Math.floor(totalBack * maxPct), want));
  want = Math.max(already, Math.min(backs.length + already, want));
  want = Math.max(0, want - already);
  var seed = id * 17 + 3;
  for (var i = backs.length - 1; i > 0; i--) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    var j = seed % (i + 1);
    var tmp = backs[i];
    backs[i] = backs[j];
    backs[j] = tmp;
  }
  for (var k = 0; k < want && k < backs.length; k++) {
    columns[backs[k].col][backs[k].n].hidden = true;
  }
}

function keyOf(state) {
  return state.grid.map(function (row) { return row.join(''); }).join('/') + '#' +
    state.columns.map(function (col) {
      return col.map(function (box) {
        return (box.pair ? ('P' + box.pair[0].c + box.pair[0].n + box.pair[1].c + box.pair[1].n) : (box.c + ':' + box.n)) + (box.link ? 'L' + box.link : '') + (box.hidden ? '?' : '');
      }).join(',');
    }).join('|') + '#' +
    state.slots.map(function (slot) { return slot ? (slot.c + ':' + slot.n) : '_'; }).join(',');
}

function boxColors(box) {
  return box.pair ? box.pair.map(function (part) { return part.c; }) : [box.c];
}

function greedySolve(level) {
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
      var open = boxColors(top).some(function (color) { return !!Hamster.firstExposed(state.grid, color); });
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

function dfsSolve(level) {
  var found = null;
  var nodes = 0;
  var seen = {};
  function walk(state, path) {
    if (found || nodes > 18000) return;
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

function solve(level) {
  var greedy = greedySolve(level);
  if (greedy) return greedy;
  return dfsSolve(level);
}

var ART = {
  strawberry: [
    '77777777',
    '77766777',
    '77666677',
    '77444477',
    '74424427',
    '74444447',
    '77444477',
    '77744777'
  ],
  apple: [
    '77776777',
    '77766777',
    '77444477',
    '74414447',
    '74444447',
    '74444447',
    '77444477',
    '77744777'
  ],
  cheese: [
    '77777777',
    '77277777',
    '77227777',
    '77222727',
    '77222277',
    '77222227',
    '77111117',
    '77777777'
  ],
    donut: [
    '77777777',
    '77444477',
    '74222247',
    '72122127',
    '72177127',
    '72112127',
    '74222247',
    '77444477'
  ],
  egg: [
    '77777777',
    '77333377',
    '73333337',
    '73222237',
    '73222237',
    '73333337',
    '77333377',
    '77777777'
  ],
  cupcake: [
    '77774777',
    '77722277',
    '77222277',
    '72222227',
    '77111177',
    '77155177',
    '77111177',
    '77711777'
  ],
  pudding: [
    '77774777',
    '77111177',
    '71111117',
    '71111117',
    '77222277',
    '77255277',
    '77722777',
    '77777777'
  ],
  boba: [
    '77775777',
    '77775777',
    '77555577',
    '77111177',
    '71222217',
    '71244217',
    '71222217',
    '71111117'
  ],
  popsicle: [
    '77744777',
    '77444477',
    '77422477',
    '77444477',
    '77444477',
    '77411477',
    '77711777',
    '77711777'
  ],
  carrot: [
    '77766777',
    '77666677',
    '77711777',
    '77111177',
    '71121117',
    '71111117',
    '77111177',
    '77711777'
  ],
  watermelon: [
    '777777777',
    '777744777',
    '777444477',
    '774424447',
    '744444247',
    '733333337',
    '766666667',
    '777666777',
    '777777777'
  ],
  burger: [
    '777777777',
    '772222277',
    '721111127',
    '744444447',
    '722222227',
    '766666667',
    '711111117',
    '771111177',
    '777777777'
  ],
  pizza: [
    '777747777',
    '777424777',
    '774244477',
    '742642447',
    '744444247',
    '724444427',
    '714444417',
    '771111177',
    '777777777'
  ],
  sushi: [
    '777777777',
    '773333377',
    '734444437',
    '734224437',
    '734444437',
    '773333377',
    '776666677',
    '777777777',
    '777777777'
  ],
    onigiri: [
    '77777777',
    '77733777',
    '77323377',
    '73343337',
    '73233327',
    '77333377',
    '77666677',
    '77766777'
  ],
    avocado: [
    '77777777',
    '77766777',
    '77666677',
    '76633667',
    '76322367',
    '76311367',
    '77633677',
    '77766777'
  ],
    pineapple: [
    '777646777',
    '776666677',
    '772626277',
    '726262627',
    '762626267',
    '726262627',
    '772222277',
    '777111777',
    '777777777'
  ],
  pancake: [
    '77777777',
    '77222277',
    '72666227',
    '72222227',
    '72444227',
    '72222227',
    '77111177',
    '77777777'
  ],
    cherry: [
    '77777777',
    '77776777',
    '77761677',
    '77677677',
    '74277427',
    '74477447',
    '77444777',
    '77777777'
  ],
    lollipop: [
    '77777777',
    '77444477',
    '74222247',
    '72433427',
    '74222247',
    '77444477',
    '77711777',
    '77711777'
  ],
  ramen: [
    '7777777777',
    '7777557777',
    '7775775777',
    '7722222277',
    '7242442427',
    '7222222227',
    '7116666117',
    '7711111177',
    '7771111777',
    '7777777777'
  ],
  burgerBig: [
    '7777777777',
    '7722222277',
    '7211111127',
    '7444444447',
    '7222222227',
    '7666666667',
    '7111111117',
    '7711111177',
    '7775555777',
    '7777777777'
  ],
  pizzaBig: [
    '7777747777',
    '7777424777',
    '7774242477',
    '7742644247',
    '7424444427',
    '7244442447',
    '7144444417',
    '7714444177',
    '7771111777',
    '7777777777'
  ],
  sushiBig: [
    '7777777777',
    '7733333377',
    '7344444437',
    '7344224437',
    '7344444437',
    '7733333377',
    '7766666677',
    '7771111777',
    '7777777777',
    '7777777777'
  ],
  cake: [
    '7777777777',
    '7757575777',
    '7727272777',
    '7464646477',
    '7422422477',
    '7444444477',
    '7111111177',
    '7155555177',
    '7111111177',
    '7777777777'
  ],
  pancakeStack: [
    '7777777777',
    '7722222277',
    '7266622677',
    '7222222277',
    '7244442277',
    '7222222277',
    '7711111177',
    '7771111777',
    '7777667777',
    '7777777777'
  ],
  cakeSlice: [
    '7777777777',
    '7777747777',
    '7777262777',
    '7772222277',
    '7722444427',
    '7222222227',
    '7711111177',
    '7715555177',
    '7711111177',
    '7777777777'
  ],
  fruitPlate: [
    '7777777777',
    '7766674477',
    '7644464447',
    '7444444247',
    '7744477447',
    '7777667777',
    '7111766557',
    '7111176557',
    '7711175577',
    '7777777777'
  ],
  hotpot: [
    '7777777777',
    '7775775777',
    '7757757757',
    '7111111117',
    '7144224417',
    '7122222217',
    '7166666617',
    '7711111177',
    '7774444777',
    '7777777777'
  ],
  sundae: [
    '7777777777',
    '7777747777',
    '7777262777',
    '7772444277',
    '7722222277',
    '7755555577',
    '7775555777',
    '7771515777',
    '7711111177',
    '7777777777'
  ],
  chicken: [
    '777777777',
    '777111777',
    '771111177',
    '711411117',
    '711111117',
    '771111177',
    '777117777',
    '777667777',
    '777777777'
  ],
  riceBowl: [
    '777777777',
    '773333377',
    '731111137',
    '731441137',
    '731111137',
    '773333377',
    '771111177',
    '777777777',
    '777777777'
  ],
  scallion: [
    '777777777',
    '772222277',
    '726226227',
    '722222227',
    '726226227',
    '722222227',
    '771111177',
    '777777777',
    '777777777'
  ],
  corn: [
    '777777777',
    '777667777',
    '776226677',
    '762222267',
    '762222267',
    '776226677',
    '777227777',
    '777117777',
    '777777777'
  ],
  sweetPotato: [
    '777777777',
    '777117777',
    '771111777',
    '711411177',
    '711111177',
    '771111777',
    '777177777',
    '777777777',
    '777777777'
  ],
  wheelCake: [
    '777777777',
    '771111177',
    '712222217',
    '712442217',
    '712222217',
    '771111177',
    '777777777',
    '777777777',
    '777777777'
  ],
  squid: [
    '777777777',
    '774444477',
    '741111147',
    '741441147',
    '741111147',
    '774114477',
    '777117777',
    '777117777',
    '777777777'
  ],
  tofu: [
    '777777777',
    '772222277',
    '721111127',
    '721441127',
    '721111127',
    '772222277',
    '776666677',
    '777777777',
    '777777777'
  ],
  aiyu: [
    '777777777',
    '775555577',
    '752222257',
    '752662257',
    '752222257',
    '775555577',
    '777557777',
    '777777777',
    '777777777'
  ],
  blackTea: [
    '777777777',
    '777757777',
    '777757777',
    '775555777',
    '771111177',
    '712222217',
    '712442217',
    '711111117',
    '777777777'
  ],
  latte: [
    '7777777777',
    '7755555577',
    '7533333577',
    '7532233577',
    '7533333577',
    '7755555577',
    '7775555777',
    '7711111177',
    '7777777777',
    '7777777777'
  ],
  croissant: [
    '7777777777',
    '7777117777',
    '7771111777',
    '7711221177',
    '7112222117',
    '7711221177',
    '7771111777',
    '7777117777',
    '7777777777',
    '7777777777'
  ],
  macaron: [
    '7777777777',
    '7744444477',
    '7422222477',
    '7444444477',
    '7777777777',
    '7766666677',
    '7622222677',
    '7666666677',
    '7777777777',
    '7777777777'
  ],
  tiramisu: [
    '7777777777',
    '7711111177',
    '7133333177',
    '7111111177',
    '7133333177',
    '7111111177',
    '7144444177',
    '7777777777',
    '7777777777',
    '7777777777'
  ],
  cheesecake: [
    '7777777777',
    '7777747777',
    '7777222777',
    '7772222277',
    '7722222227',
    '7222222227',
    '7111111117',
    '7777777777',
    '7777777777',
    '7777777777'
  ],
  cookie: [
    '7777777777',
    '7711111777',
    '7114111177',
    '7111114177',
    '7141111177',
    '7111411177',
    '7711111777',
    '7777777777',
    '7777777777',
    '7777777777'
  ],
  muffin: [
    '7777777777',
    '7777447777',
    '7772222777',
    '7722222277',
    '7222222227',
    '7711111177',
    '7715511577',
    '7711111177',
    '7777777777',
    '7777777777'
  ],
  cinnamon: [
    '7777777777',
    '7711111777',
    '7122222177',
    '7121122177',
    '7121222177',
    '7122222177',
    '7711111777',
    '7777777777',
    '7777777777',
    '7777777777'
  ],
  icedCoffee: [
    '7777777777',
    '7777577777',
    '7755555777',
    '7511111577',
    '7512211577',
    '7511111577',
    '7755555777',
    '7777777777',
    '7777777777',
    '7777777777'
  ],
  sandwich: [
    '7777777777',
    '7722222277',
    '7266666277',
    '7244444277',
    '7222222277',
    '7711111177',
    '7777777777',
    '7777777777',
    '7777777777',
    '7777777777'
  ],
  misoRamen: [
    '7777777777',
    '7777557777',
    '7775775777',
    '7711111177',
    '7141441417',
    '7111111117',
    '7166666117',
    '7711111177',
    '7771111777',
    '7777777777'
  ],
  takoyaki: [
    '7777777777',
    '7711111777',
    '7144441477',
    '7142241477',
    '7144441477',
    '7711111777',
    '7766666777',
    '7777777777',
    '7777777777',
    '7777777777'
  ],
  dango: [
    '7777777777',
    '7777477777',
    '7774477777',
    '7777477777',
    '7777377777',
    '7773377777',
    '7777377777',
    '7777677777',
    '7776677777',
    '7777677777'
  ],
  taiyaki: [
    '7777777777',
    '7777117777',
    '7771111777',
    '7711441177',
    '7114444117',
    '7711441177',
    '7771111777',
    '7777117777',
    '7777777777',
    '7777777777'
  ],
  matcha: [
    '7777777777',
    '7755555577',
    '7566666577',
    '7562266577',
    '7566666577',
    '7755555577',
    '7775577777',
    '7777777777',
    '7777777777',
    '7777777777'
  ],
  unagi: [
    '7777777777',
    '7711111177',
    '7144444177',
    '7111111177',
    '7733333377',
    '7766666677',
    '7777777777',
    '7777777777',
    '7777777777',
    '7777777777'
  ],
  tempura: [
    '7777777777',
    '7772217777',
    '7722222777',
    '7224422277',
    '7222222277',
    '7722222777',
    '7771177777',
    '7771177777',
    '7777777777',
    '7777777777'
  ],
  mochi: [
    '7777777777',
    '7733333777',
    '7333333377',
    '7334433377',
    '7333333377',
    '7733333777',
    '7766666777',
    '7777777777',
    '7777777777',
    '7777777777'
  ],
  bento: [
    '7777777777',
    '7111111117',
    '7133442217',
    '7133442217',
    '7166666617',
    '7111111117',
    '7777777777',
    '7777777777',
    '7777777777',
    '7777777777'
  ],
  udon: [
    '7777777777',
    '7777557777',
    '7755555577',
    '7533333577',
    '7536633577',
    '7533333577',
    '7755555577',
    '7777777777',
    '7777777777',
    '7777777777'
  ],
  taco: [
    '77777777777',
    '77771117777',
    '77712221777',
    '77126662177',
    '71264462117',
    '71222222217',
    '77111111177',
    '77777777777',
    '77777777777',
    '77777777777',
    '77777777777'
  ],
  pasta: [
    '77777777777',
    '77722222777',
    '77242424777',
    '77222222777',
    '72424424777',
    '72222222777',
    '77111111777',
    '77777777777',
    '77777777777',
    '77777777777',
    '77777777777'
  ],
  curry: [
    '77777777777',
    '77333333777',
    '73111113777',
    '73144113777',
    '73111113777',
    '77333333777',
    '77111111777',
    '77777777777',
    '77777777777',
    '77777777777',
    '77777777777'
  ],
  dumpling: [
    '77777777777',
    '77773377777',
    '77733337777',
    '77333333777',
    '73333333377',
    '77333333777',
    '77711117777',
    '77777777777',
    '77777777777',
    '77777777777',
    '77777777777'
  ],
  pho: [
    '77777777777',
    '77775577777',
    '77555555777',
    '75333335777',
    '75366335777',
    '75344335777',
    '77555555777',
    '77777777777',
    '77777777777',
    '77777777777',
    '77777777777'
  ],
  burrito: [
    '77777777777',
    '77111111777',
    '71222221777',
    '71266421777',
    '71244421777',
    '71222221777',
    '77111111777',
    '77777777777',
    '77777777777',
    '77777777777',
    '77777777777'
  ],
  pretzel: [
    '77777777777',
    '77112111777',
    '71177771177',
    '71171171177',
    '71121111177',
    '77117111777',
    '77111217777',
    '77777777777',
    '77777777777',
    '77777777777',
    '77777777777'
  ],
  paella: [
    '77777777777',
    '77111111777',
    '71222221777',
    '71244221777',
    '71266221777',
    '71222221777',
    '77111111777',
    '77777777777',
    '77777777777',
    '77777777777',
    '77777777777'
  ],
  sausage: [
    '77777777777',
    '77444444777',
    '74111114777',
    '74144114777',
    '74111114777',
    '77444444777',
    '77711777777',
    '77777777777',
    '77777777777',
    '77777777777',
    '77777777777'
  ],
  steak: [
    '77777777777',
    '77444444777',
    '74111114777',
    '74144114777',
    '74111114777',
    '77444444777',
    '77666667777',
    '77777777777',
    '77777777777',
    '77777777777',
    '77777777777'
  ],
  chocoDonut: [
    '7777777777',
    '7711111777',
    '7122222177',
    '7216611277',
    '7217711277',
    '7211611277',
    '7122222177',
    '7711111777',
    '7777777777',
    '7777777777'
  ],
  matchaDonut: [
    '7777777777',
    '7766666777',
    '7622222677',
    '7214411277',
    '7217711277',
    '7211411277',
    '7622222677',
    '7766666777',
    '7777777777',
    '7777777777'
  ],
  berryDonut: [
    '7777777777',
    '7744444777',
    '7422222477',
    '7216611277',
    '7217711277',
    '7211611277',
    '7422222477',
    '7744444777',
    '7777777777',
    '7777777777'
  ],
  eclair: [
    '7777777777',
    '7711111177',
    '7133333177',
    '7111111177',
    '7777777777',
    '7744444477',
    '7433333477',
    '7444444477',
    '7777777777',
    '7777777777'
  ],
  brownie: [
    '7777777777',
    '7711111177',
    '7141141177',
    '7111111177',
    '7114114177',
    '7111111177',
    '7777777777',
    '7777777777',
    '7777777777',
    '7777777777'
  ],
  churro: [
    '7777777777',
    '7771177777',
    '7771177777',
    '7772277777',
    '7772277777',
    '7771177777',
    '7771177777',
    '7777777777',
    '7777777777',
    '7777777777'
  ],
  parfait: [
    '7777777777',
    '7777477777',
    '7774247777',
    '7744444777',
    '7722222777',
    '7766666777',
    '7755555777',
    '7775577777',
    '7711111777',
    '7777777777'
  ],
  redVelvet: [
    '7777777777',
    '7777477777',
    '7774447777',
    '7744444777',
    '7433333477',
    '7444444477',
    '7111111177',
    '7777777777',
    '7777777777',
    '7777777777'
  ],
  chocoCup: [
    '7777777777',
    '7777177777',
    '7771111777',
    '7711111177',
    '7111111117',
    '7722222277',
    '7725522577',
    '7722222277',
    '7777777777',
    '7777777777'
  ],
  macaronStack: [
    '7777777777',
    '7744444477',
    '7422222477',
    '7444444477',
    '7722222777',
    '7766666677',
    '7622222677',
    '7666666677',
    '7777777777',
    '7777777777'
  ],
  greenApple: [
    '7777777777',
    '7777177777',
    '7776677777',
    '7766666777',
    '7661666677',
    '7666666677',
    '7766666777',
    '7776677777',
    '7777777777',
    '7777777777'
  ],
  orange: [
    '7777777777',
    '7777677777',
    '7711111777',
    '7111111177',
    '7114111177',
    '7111111177',
    '7711111777',
    '7777777777',
    '7777777777',
    '7777777777'
  ],
  grapes: [
    '7777777777',
    '7777677777',
    '7775577777',
    '7755557777',
    '7555555777',
    '7755557777',
    '7775577777',
    '7777777777',
    '7777777777',
    '7777777777'
  ],
  banana: [
    '7777777777',
    '7777727777',
    '7777227777',
    '7772227777',
    '7722227777',
    '7722277777',
    '7711777777',
    '7777777777',
    '7777777777',
    '7777777777'
  ],
  kiwi: [
    '7777777777',
    '7711111777',
    '7166666177',
    '7663366677',
    '7633333677',
    '7663366677',
    '7166666177',
    '7711111777',
    '7777777777',
    '7777777777'
  ],
  peach: [
    '7777777777',
    '7777677777',
    '7744444777',
    '7441444477',
    '7444444477',
    '7744444777',
    '7774477777',
    '7777777777',
    '7777777777',
    '7777777777'
  ],
  mango: [
    '7777777777',
    '7777677777',
    '7722222777',
    '7222222277',
    '7221122277',
    '7722222777',
    '7772277777',
    '7777777777',
    '7777777777',
    '7777777777'
  ],
  lemon: [
    '7777777777',
    '7777677777',
    '7722222777',
    '7222222277',
    '7223322277',
    '7222222277',
    '7722222777',
    '7777777777',
    '7777777777',
    '7777777777'
  ],
  blueberry: [
    '7777777777',
    '7775577777',
    '7755557777',
    '7551555777',
    '7555555777',
    '7755557777',
    '7775577777',
    '7777777777',
    '7777777777',
    '7777777777'
  ],
  fruitCup: [
    '7777777777',
    '7744466677',
    '7444266667',
    '7755555577',
    '7522225577',
    '7522445577',
    '7755555577',
    '7775557777',
    '7777777777',
    '7777777777'
  ],
  mooncake: [
    '77777777777',
    '77111111777',
    '71111111177',
    '71144411177',
    '71141141177',
    '71144411177',
    '71111111177',
    '77111111777',
    '77777777777',
    '77777777777',
    '77777777777'
  ],
  zongzi: [
    '77777777777',
    '77777677777',
    '77776667777',
    '77766666777',
    '77666666677',
    '76666666667',
    '77666666677',
    '77711111777',
    '77777777777',
    '77777777777',
    '77777777777'
  ],
  turkey: [
    '77777777777',
    '77771177777',
    '77711117777',
    '77114411777',
    '71144441177',
    '77111111777',
    '77712217777',
    '77777777777',
    '77777777777',
    '77777777777',
    '77777777777'
  ],
  gingerbread: [
    '77777777777',
    '77771177777',
    '77711117777',
    '77114411777',
    '71111111177',
    '77114411777',
    '77711117777',
    '77771177777',
    '77777777777',
    '77777777777',
    '77777777777'
  ],
  candy: [
    '77777777777',
    '77444477777',
    '74333347777',
    '73444437777',
    '74333347777',
    '77444477777',
    '77711777777',
    '77711777777',
    '77777777777',
    '77777777777',
    '77777777777'
  ],
  roast: [
    '77777777777',
    '77711117777',
    '77111111777',
    '71141141177',
    '71111111177',
    '77111111777',
    '77712217777',
    '77777777777',
    '77777777777',
    '77777777777',
    '77777777777'
  ],
  lobster: [
    '77777777777',
    '77477477777',
    '77444447777',
    '74411444777',
    '74444444777',
    '77444447777',
    '77744777777',
    '77777777777',
    '77777777777',
    '77777777777',
    '77777777777'
  ],
  feast: [
    '77777777777',
    '71111111177',
    '71442244177',
    '71222222177',
    '71666666177',
    '71111111177',
    '77444444777',
    '77777777777',
    '77777777777',
    '77777777777',
    '77777777777'
  ],
  grandCake: [
    '77777777777',
    '77757575777',
    '77727272777',
    '77464646477',
    '77444444477',
    '77222222277',
    '77444444477',
    '77111111177',
    '77155555177',
    '77111111177',
    '77777777777'
  ],
  iceCream: [
    '77777777777',
    '77774477777',
    '77744447777',
    '77444444777',
    '77222227777',
    '77722277777',
    '77711777777',
    '77711777777',
    '77777777777',
    '77777777777',
    '77777777777'
  ]
};

var SPECS = [
  { id: 1, name: '草莓', art: 'strawberry', size: 14, maxN: 10 },
  { id: 2, name: '蘋果', art: 'apple', size: 14, maxN: 10 },
  { id: 3, name: '起司', art: 'cheese', size: 14, maxN: 10 },
  { id: 4, name: '甜甜圈', art: 'donut', size: 14, maxN: 10 },
  { id: 5, name: '荷包蛋', art: 'egg', size: 14, maxN: 10 },
  { id: 6, name: '杯子蛋糕', art: 'cupcake', size: 14, maxN: 10 },
  { id: 7, name: '布丁', art: 'pudding', size: 14, maxN: 10 },
  { id: 8, name: '珍珠奶茶', art: 'boba', size: 16, maxN: 12 },
  { id: 9, name: '冰棒', art: 'popsicle', size: 16, maxN: 12 },
  { id: 10, name: '胡蘿蔔', art: 'carrot', size: 16, maxN: 12 },
  { id: 11, name: '西瓜', art: 'watermelon', size: 16, maxN: 12 },
  { id: 12, name: '漢堡', art: 'burger', size: 16, maxN: 12 },
  { id: 13, name: '披薩', art: 'pizza', size: 16, maxN: 12 },
  { id: 14, name: '壽司', art: 'sushi', size: 16, maxN: 12 },
  { id: 15, name: '飯糰', art: 'onigiri', size: 16, maxN: 12 },
  { id: 16, name: '酪梨', art: 'avocado', size: 16, maxN: 12 },
  { id: 17, name: '鳳梨', art: 'pineapple', size: 16, maxN: 12 },
  { id: 18, name: '鬆餅', art: 'pancake', size: 16, maxN: 12 },
  { id: 19, name: '櫻桃', art: 'cherry', size: 16, maxN: 12 },
  { id: 20, name: '棒棒糖', art: 'lollipop', size: 16, maxN: 12 },
  { id: 21, name: '拉麵碗', art: 'ramen', size: 16, maxN: 12 },
  { id: 22, name: '豪華漢堡', art: 'burgerBig', size: 16, maxN: 12 },
  { id: 23, name: '披薩大餐', art: 'pizzaBig', size: 16, maxN: 12 },
  { id: 24, name: '豪華壽司', art: 'sushiBig', size: 16, maxN: 12 },
  { id: 25, name: '珍珠奶茶', art: 'boba', size: 16, maxN: 12 },
  { id: 26, name: '鬆餅塔', art: 'pancakeStack', size: 16, maxN: 12 },
  { id: 27, name: '蛋糕切片', art: 'cakeSlice', size: 16, maxN: 12 },
  { id: 28, name: '水果盤', art: 'fruitPlate', size: 16, maxN: 12 },
  { id: 29, name: '火鍋', art: 'hotpot', size: 16, maxN: 12 },
  { id: 30, name: '聖代', art: 'sundae', size: 16, maxN: 12 },
  { id: 31, name: '雞腿', art: 'chicken', size: 16, maxN: 12 },
  { id: 32, name: '滷肉飯', art: 'riceBowl', size: 16, maxN: 12 },
  { id: 33, name: '蔥油餅', art: 'scallion', size: 16, maxN: 12 },
  { id: 34, name: '烤玉米', art: 'corn', size: 16, maxN: 12 },
  { id: 35, name: '地瓜球', art: 'sweetPotato', size: 16, maxN: 12 },
  { id: 36, name: '車輪餅', art: 'wheelCake', size: 16, maxN: 12 },
  { id: 37, name: '烤魷魚', art: 'squid', size: 16, maxN: 12 },
  { id: 38, name: '臭豆腐', art: 'tofu', size: 16, maxN: 12 },
  { id: 39, name: '愛玉', art: 'aiyu', size: 16, maxN: 12 },
  { id: 40, name: '紅茶', art: 'blackTea', size: 16, maxN: 12 },
  { id: 41, name: '拿鐵', art: 'latte', size: 18, maxN: 16 },
  { id: 42, name: '可頌', art: 'croissant', size: 18, maxN: 16 },
  { id: 43, name: '馬卡龍', art: 'macaron', size: 18, maxN: 16 },
  { id: 44, name: '提拉米蘇', art: 'tiramisu', size: 18, maxN: 16 },
  { id: 45, name: '起司蛋糕', art: 'cheesecake', size: 18, maxN: 16 },
  { id: 46, name: '餅乾', art: 'cookie', size: 18, maxN: 16 },
  { id: 47, name: '瑪芬', art: 'muffin', size: 18, maxN: 16 },
  { id: 48, name: '肉桂捲', art: 'cinnamon', size: 18, maxN: 16 },
  { id: 49, name: '冰咖啡', art: 'icedCoffee', size: 18, maxN: 16 },
  { id: 50, name: '三明治', art: 'sandwich', size: 18, maxN: 16 },
  { id: 51, name: '味噌拉麵', art: 'misoRamen', size: 18, maxN: 16 },
  { id: 52, name: '章魚燒', art: 'takoyaki', size: 18, maxN: 16 },
  { id: 53, name: '糰子', art: 'dango', size: 18, maxN: 16 },
  { id: 54, name: '鯛魚燒', art: 'taiyaki', size: 18, maxN: 16 },
  { id: 55, name: '抹茶', art: 'matcha', size: 18, maxN: 16 },
  { id: 56, name: '鰻魚飯', art: 'unagi', size: 18, maxN: 16 },
  { id: 57, name: '天婦羅', art: 'tempura', size: 18, maxN: 16 },
  { id: 58, name: '麻糬', art: 'mochi', size: 18, maxN: 16 },
  { id: 59, name: '便當', art: 'bento', size: 18, maxN: 16 },
  { id: 60, name: '烏龍麵', art: 'udon', size: 18, maxN: 16 },
  { id: 61, name: '塔可', art: 'taco', size: 18, maxN: 16 },
  { id: 62, name: '義大利麵', art: 'pasta', size: 18, maxN: 16 },
  { id: 63, name: '咖哩飯', art: 'curry', size: 18, maxN: 16 },
  { id: 64, name: '餃子', art: 'dumpling', size: 18, maxN: 16 },
  { id: 65, name: '河粉', art: 'pho', size: 18, maxN: 16 },
  { id: 66, name: '捲餅', art: 'burrito', size: 18, maxN: 16 },
  { id: 67, name: '蝴蝶餅', art: 'pretzel', size: 18, maxN: 16 },
  { id: 68, name: '西班牙飯', art: 'paella', size: 18, maxN: 16 },
  { id: 69, name: '香腸', art: 'sausage', size: 18, maxN: 16 },
  { id: 70, name: '牛排', art: 'steak', size: 18, maxN: 16 },
  { id: 71, name: '草莓甜甜圈', art: 'berryDonut', size: 18, maxN: 16 },
  { id: 72, name: '抹茶甜甜圈', art: 'matchaDonut', size: 18, maxN: 16 },
  { id: 73, name: '巧克力甜甜圈', art: 'chocoDonut', size: 18, maxN: 16 },
  { id: 74, name: '閃電泡芙', art: 'eclair', size: 18, maxN: 16 },
  { id: 75, name: '布朗尼', art: 'brownie', size: 18, maxN: 16 },
  { id: 76, name: '吉拿棒', art: 'churro', size: 18, maxN: 16 },
  { id: 77, name: '百匯', art: 'parfait', size: 18, maxN: 16 },
  { id: 78, name: '紅絲絨', art: 'redVelvet', size: 18, maxN: 16 },
  { id: 79, name: '巧克力杯子蛋糕', art: 'chocoCup', size: 18, maxN: 16 },
  { id: 80, name: '馬卡龍塔', art: 'macaronStack', size: 18, maxN: 16 },
  { id: 81, name: '青蘋果', art: 'greenApple', size: 20, maxN: 20 },
  { id: 82, name: '柳橙', art: 'orange', size: 20, maxN: 20 },
  { id: 83, name: '葡萄', art: 'grapes', size: 20, maxN: 20 },
  { id: 84, name: '香蕉', art: 'banana', size: 20, maxN: 20 },
  { id: 85, name: '奇異果', art: 'kiwi', size: 20, maxN: 20 },
  { id: 86, name: '水蜜桃', art: 'peach', size: 20, maxN: 20 },
  { id: 87, name: '芒果', art: 'mango', size: 20, maxN: 20 },
  { id: 88, name: '檸檬', art: 'lemon', size: 20, maxN: 20 },
  { id: 89, name: '藍莓', art: 'blueberry', size: 20, maxN: 20 },
  { id: 90, name: '水果杯', art: 'fruitCup', size: 20, maxN: 20 },
  { id: 91, name: '月餅', art: 'mooncake', size: 20, maxN: 20 },
  { id: 92, name: '粽子', art: 'zongzi', size: 20, maxN: 20 },
  { id: 93, name: '烤雞', art: 'turkey', size: 20, maxN: 20 },
  { id: 94, name: '薑餅人', art: 'gingerbread', size: 20, maxN: 20 },
  { id: 95, name: '拐杖糖', art: 'candy', size: 20, maxN: 20 },
  { id: 96, name: '烤雞腿排', art: 'roast', size: 20, maxN: 20 },
  { id: 97, name: '龍蝦', art: 'lobster', size: 20, maxN: 20 },
  { id: 98, name: '節慶拼盤', art: 'feast', size: 20, maxN: 20 },
  { id: 99, name: '冰淇淋', art: 'iceCream', size: 20, maxN: 20 },
  { id: 100, name: '節慶大蛋糕', art: 'grandCake', size: 20, maxN: 20 }
];
SPECS.forEach(function (spec) {
  spec.size = spec.id <= 30 ? 26 : spec.id <= 120 ? 28 : 30;
});
var LATE_FOODS = [
  ['蜜桃草莓', 'strawberry', { 4: 1, 1: 4 }],
  ['青蘋果派', 'apple', { 4: 6, 6: 2 }],
  ['藍紋起司', 'cheese', { 2: 5, 1: 2 }],
  ['抹茶甜甜圈', 'matchaDonut', null],
  ['太陽蛋吐司', 'egg', { 1: 2, 2: 1 }],
  ['莓果杯子蛋糕', 'cupcake', { 4: 5, 1: 4 }],
  ['焦糖布丁', 'pudding', { 2: 1, 1: 4 }],
  ['黑糖珍奶', 'boba', { 1: 4, 5: 1 }],
  ['芒果冰棒', 'popsicle', { 4: 2, 2: 1 }],
  ['奶油胡蘿蔔', 'carrot', { 1: 2, 6: 1 }],
  ['黃肉西瓜', 'watermelon', { 4: 2, 2: 4 }],
  ['起司漢堡', 'burger', { 4: 1, 6: 4 }],
  ['青醬披薩', 'pizza', { 2: 6, 4: 1 }],
  ['鮭魚壽司', 'sushi', { 4: 1, 3: 2 }],
  ['鮭魚飯糰', 'onigiri', { 3: 2, 6: 4 }],
  ['酪梨盅', 'avocado', { 6: 2, 2: 6 }],
  ['鳳梨冰沙', 'pineapple', { 2: 1, 6: 5 }],
  ['莓果鬆餅', 'pancake', { 2: 4, 4: 1 }],
  ['白櫻桃', 'cherry', { 4: 2, 2: 4 }],
  ['藍莓棒棒糖', 'lollipop', { 4: 5, 2: 4 }],
  ['味噌拉麵', 'misoRamen', null],
  ['雙層漢堡', 'burger', { 2: 1, 1: 2 }],
  ['海鮮披薩', 'pizza', { 4: 5, 6: 4 }],
  ['玉子壽司', 'sushi', { 4: 2, 2: 4 }],
  ['芋香珍奶', 'boba', { 5: 4, 1: 5 }],
  ['奶油鬆餅塔', 'pancakeStack', { 2: 1 }],
  ['檸檬蛋糕', 'cakeSlice', { 4: 2, 2: 1 }],
  ['莓果水果盤', 'fruitPlate', { 4: 5, 3: 2 }],
  ['番茄火鍋', 'hotpot', { 1: 4, 4: 1 }],
  ['抹茶聖代', 'sundae', { 4: 6, 3: 2 }],
  ['蜜汁雞腿', 'chicken', { 1: 4, 2: 1 }],
  ['鮭魚飯', 'riceBowl', { 1: 4, 3: 2 }],
  ['蔥抓餅', 'scallion', { 2: 1, 1: 6 }],
  ['奶油玉米', 'corn', { 2: 1, 6: 2 }],
  ['紫薯球', 'sweetPotato', { 1: 5 }],
  ['花生車輪餅', 'wheelCake', { 1: 2 }],
  ['醬烤魷魚', 'squid', { 4: 1 }],
  ['麻辣豆腐', 'tofu', { 2: 4, 4: 1 }],
  ['檸檬愛玉', 'aiyu', { 2: 1, 5: 2 }],
  ['奶蓋紅茶', 'blackTea', { 1: 2, 5: 4 }],
  ['燕麥拿鐵', 'latte', { 3: 2, 5: 1 }],
  ['巧克力可頌', 'croissant', { 1: 4, 2: 1 }],
  ['檸檬馬卡龍', 'macaron', { 4: 2 }],
  ['抹茶提拉米蘇', 'cakeSlice', { 4: 6, 1: 2 }],
  ['莓果起司蛋糕', 'cheesecake', { 4: 5 }],
  ['巧克力餅乾', 'cookie', { 1: 4 }],
  ['藍莓瑪芬', 'muffin', { 2: 5, 4: 2 }],
  ['肉桂捲心', 'cinnamon', { 1: 2 }],
  ['焦糖冰咖啡', 'icedCoffee', { 1: 4, 5: 1 }],
  ['總匯三明治', 'sandwich', { 4: 1, 6: 4 }],
  ['豚骨拉麵', 'ramen', { 2: 3, 5: 4 }],
  ['明太子章魚燒', 'takoyaki', { 1: 4, 4: 2 }],
  ['抹茶糰子', 'dango', { 5: 6 }],
  ['巧克力鯛魚燒', 'taiyaki', { 1: 4 }],
  ['焙茶', 'matcha', { 6: 1, 5: 2 }],
  ['蒲燒鰻魚', 'unagi', { 1: 4, 3: 2 }],
  ['炸蝦天婦羅', 'tempura', { 4: 2, 1: 4 }],
  ['草莓大福', 'mochi', { 3: 4, 4: 2 }],
  ['炸雞便當', 'bento', { 6: 1, 3: 2 }],
  ['味噌烏龍', 'udon', { 3: 1, 5: 2 }],
  ['牛肉塔可', 'taco', { 2: 1, 4: 2 }],
  ['青醬義大利麵', 'pasta', { 2: 6, 4: 2 }],
  ['椰香咖哩', 'curry', { 1: 2, 4: 1 }],
  ['韭菜餃子', 'dumpling', { 3: 2, 6: 4 }],
  ['牛肉河粉', 'pho', { 3: 2, 5: 1 }],
  ['雞肉捲餅', 'burrito', { 2: 1, 6: 2 }],
  ['肉桂蝴蝶餅', 'pretzel', { 1: 2 }],
  ['海鮮西班牙飯', 'paella', { 2: 1, 4: 5 }],
  ['起司香腸', 'sausage', { 4: 2, 1: 4 }],
  ['黑胡椒牛排', 'steak', { 4: 1 }],
  ['檸檬甜甜圈', 'berryDonut', { 4: 2 }],
  ['草莓抹茶圈', 'matchaDonut', { 6: 4, 4: 6 }],
  ['白巧甜甜圈', 'chocoDonut', { 1: 3, 3: 1 }],
  ['草莓泡芙', 'eclair', { 4: 1, 1: 4 }],
  ['花生布朗尼', 'brownie', { 2: 1, 1: 2 }],
  ['巧克力吉拿棒', 'churro', { 1: 4, 6: 1 }],
  ['草莓百匯', 'parfait', { 4: 5, 3: 2 }],
  ['巧克力紅絲絨', 'redVelvet', { 4: 1, 1: 4 }],
  ['香草杯子蛋糕', 'chocoCup', { 1: 2, 2: 3 }],
  ['綜合馬卡龍塔', 'macaronStack', { 6: 5 }],
  ['蜜蘋果', 'greenApple', { 6: 1, 1: 6 }],
  ['血橙', 'orange', { 1: 4 }],
  ['綠葡萄', 'grapes', { 5: 6 }],
  ['焦糖香蕉', 'banana', { 2: 1 }],
  ['黃金奇異果', 'kiwi', { 6: 2, 1: 2 }],
  ['白桃', 'peach', { 4: 2 }],
  ['青芒果', 'mango', { 2: 6 }],
  ['萊姆', 'lemon', { 2: 6, 3: 2 }],
  ['白藍莓', 'blueberry', { 5: 3, 3: 5 }],
  ['綜合水果杯', 'fruitCup', { 4: 5, 5: 2 }],
  ['豆沙月餅', 'mooncake', { 1: 4, 2: 1 }],
  ['蛋黃粽', 'zongzi', { 6: 2, 2: 1 }],
  ['香草烤雞', 'turkey', { 1: 2 }],
  ['糖霜薑餅人', 'gingerbread', { 1: 2, 8: 8 }],
  ['草莓拐杖糖', 'candy', { 4: 5, 3: 4 }],
  ['蒜香雞腿', 'roast', { 1: 2, 2: 1 }],
  ['奶油龍蝦', 'lobster', { 4: 1, 1: 2 }],
  ['冬至拼盤', 'feast', { 1: 4, 4: 2 }],
  ['草莓冰淇淋', 'iceCream', { 4: 5, 1: 2 }],
  ['草莓節慶蛋糕', 'grandCake', { 4: 5, 5: 4 }]
];
LATE_FOODS.forEach(function (row, i) {
  SPECS.push({ id: 101 + i, name: row[0], art: row[1], size: 101 + i <= 120 ? 28 : 30, maxN: 20, tint: row[2] });
});
SPECS[149].name = '拉麵碗';
SPECS[149].art = 'ramen';
SPECS[199].name = '生日蛋糕';
SPECS[199].art = 'birthday';

function build(spec) {
  var artKey = ART_MAP[spec.art] || spec.art;
  var baked = FoodArt[artKey] && FoodArt[artKey][spec.size];
  if (!baked) throw new Error('沒有烘焙圖 ' + spec.art + ' ' + spec.size);
  var grid = baked.grid.map(function (row) { return row.slice(); });
  var palette = baked.palette;
  var pace = paceOf(spec.id);
  var boxes = peel(grid, boxCap(spec));
  var units = boxes.map(function (box) { return { c: box.c, n: box.n }; });
  var tries = spec.id < 14 ? 1 : 6;
  for (var variant = 0; variant < tries; variant++) {
    var columns = place(units);
    if (spec.id >= 85) addCounted(columns);
    addLinks(columns, spec.id, variant);
    if (spec.id >= 8) hideBack(columns, spec.id);
    var solution = units.map(function (_, i) { return i % 4; });
    var level = {
      id: spec.id,
      name: spec.name,
      chapter: Math.floor((spec.id - 1) / 10) + 1,
      grid: grid,
      columns: columns,
      solution: solution,
      par: solution.length,
      pace: pace,
      palette: palette,
      dualNest: spec.id >= 18 && spec.size >= 24 && (pace !== 'easy' || spec.id % 3 === 0)
    };
    if (pace === 'hard' || pace === 'super') {
      buryInner(level);
      Hamster.revealTops(level.columns);
    }
    if ((spec.id >= 50 && (pace === 'hard' || pace === 'super')) || spec.id === 50 || spec.id === 200) addKeyLock(level);
    var played = Hamster.replay(level);
    if (!played.ok && spec.id >= 85) {
      level.columns.forEach(function (col) {
        col.forEach(function (box) { if (box.count) box.count = 1; });
      });
      played = Hamster.replay(level);
    }
    if (!played.ok) {
      var found = greedySolve(level) || solve(level);
      if (!found) continue;
      level.solution = found;
      level.par = found.length;
    }
    if (Hamster.replay(level).ok) return level;
  }
  throw new Error('第 ' + spec.id + ' 關無解');
}

var levels = SPECS.slice(0, COUNT).map(function (spec) {
  var level = build(spec);
  console.log('built', level.id, level.grid.length + 'x' + level.grid[0].length, level.key ? 'key' : '', level.dualNest ? 'dual' : '');
  return level;
});
levels.forEach(function (level) {
  var info = Hamster.validateLevel(level);
  if (!info.ok) throw new Error('第 ' + level.id + ' 關驗證失敗 ' + info.errors.join(','));
  var filled = level.grid.every(function (row) { return row.every(function (cell) { return cell >= 1; }); });
  if (!filled) throw new Error('第 ' + level.id + ' 關有空格');
  console.log(level.id, level.name, level.grid.length + 'x' + level.grid[0].length, 'c' + info.colors, 'par' + level.par);
});

var out = '/**\n * 倉鼠搬家 ' + levels.length + ' 關。棋盤全滿，7 是奶油背景，中間是食物像素圖。\n * 第 15 關起後排可有問號盲箱。箱子分成 4 欄。\n * solution 是可過關的點欄順序。\n */\n' +
  '(function (root, factory) {\n  var levels = factory();\n  if (typeof module !== "undefined" && module.exports) module.exports = levels;\n  root.HamsterLevels = levels;\n})(typeof globalThis !== "undefined" ? globalThis : this, function () {\n  return ' + JSON.stringify(levels) + ';\n});\n';

fs.writeFileSync(path.join(__dirname, '../games/07-hamster/levels.js'), out);
console.log('wrote', levels.length);
