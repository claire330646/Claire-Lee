/**
 * 產生貨架三連關卡：先找一條不會滿格的拿取順序，再分進各欄。
 * 用法：node tools/make-shelf-levels.js
 */
var Logic = require('../games/05-shelf/logic.js');
var fs = require('fs');
var path = require('path');

function mulberry32(seed) {
  var a = seed >>> 0;
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    var t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function stageSpec(id) {
  var band = Math.floor((id - 1) / 10);
  var types = Math.min(9, 7 + Math.floor((band - 1) / 4));
  var cols = types * 3 > 24 ? 7 : 6;
  return { id: id, types: types, cols: cols, maxH: 4 };
}

function trySeq(types, rng) {
  var left = {};
  types.forEach(function (t) { left[t] = 3; });
  var seq = [];
  var buf = [];
  var guard = 0;
  while (seq.length < types.length * 3 && guard < 200) {
    guard += 1;
    var options = types.filter(function (t) { return left[t] > 0; });
    options.sort(function () { return rng() - 0.5; });
    var chosen = null;
    var nextBuf = null;
    for (var i = 0; i < options.length; i++) {
      var t = options[i];
      var trial = buf.concat([t]);
      var count = 0;
      trial.forEach(function (x) { if (x === t) count += 1; });
      var buf2 = count >= 3 ? trial.filter(function (x) { return x !== t; }) : trial;
      if (buf2.length >= 5) continue;
      chosen = t;
      nextBuf = buf2;
      break;
    }
    if (!chosen) return null;
    left[chosen] -= 1;
    buf = nextBuf;
    seq.push(chosen);
  }
  return buf.length === 0 ? seq : null;
}

function deal(seq, cols, maxH, rng) {
  var columns = [];
  for (var i = 0; i < cols; i++) columns.push([]);
  var solution = [];
  for (var s = 0; s < seq.length; s++) {
    var choices = [];
    for (var c = 0; c < cols; c++) if (columns[c].length < maxH) choices.push(c);
    if (!choices.length) return null;
    var pick = choices[Math.floor(rng() * choices.length)];
    columns[pick].push(seq[s]);
    solution.push(pick);
  }
  return { columns: columns, solution: solution };
}

function build(spec) {
  var names = Logic.ITEMS.slice(0, spec.types).map(function (item) { return item.id; });
  for (var seed = 1; seed < 400; seed++) {
    var rng = mulberry32(spec.id * 10007 + seed);
    var seq = trySeq(names, rng);
    if (!seq) continue;
    var dealt = deal(seq, spec.cols, spec.maxH, rng);
    if (!dealt) continue;
    var level = { id: spec.id, columns: dealt.columns, solution: dealt.solution };
    if (Logic.validateLevel(level).ok) return level;
  }
  return null;
}

var existing = require('../games/05-shelf/levels.js');
function shelfKey(level) {
  return level.columns.map(function (col) { return col.join('.'); }).join('|');
}
var seen = {};
var levels = existing.map(function (level) {
  var copy = JSON.parse(JSON.stringify(level));
  var info = Logic.validateLevel(copy);
  copy.par = info.steps;
  seen[shelfKey(copy)] = copy.id;
  return copy;
});
for (var id = levels.length + 1; id <= 100; id++) {
  var spec = stageSpec(id);
  var level = null;
  for (var salt = 0; salt < 25 && !level; salt++) {
    spec.id = id * 50 + salt;
    var trial = build(spec);
    trial.id = id;
    var info = Logic.validateLevel(trial);
    trial.par = info.steps;
    if (info.ok && !seen[shelfKey(trial)]) level = trial;
  }
  if (!level) throw new Error('貨架無法產生第 ' + id + ' 關');
  seen[shelfKey(level)] = id;
  levels.push(level);
  if (id % 10 === 0) console.log('貨架到第', id, '關', spec.types, '種', level.par, '步');
}

var file = [
  '/**',
  ' * 貨架三連關卡。前 10 關維持原貨架。par 是求解器步數。',
  ' * 每一欄 index 0 是最下方。其餘由 tools/make-shelf-levels.js 產生。',
  ' */',
  '(function (root, factory) {',
  '  var levels = factory();',
  '  if (typeof module !== "undefined" && module.exports) module.exports = levels;',
  '  root.ShelfLevels = levels;',
  '})(typeof globalThis !== "undefined" ? globalThis : this, function () {',
  '  return ' + JSON.stringify(levels) + ';',
  '});',
  ''
].join('\n');
fs.writeFileSync(path.join(__dirname, '..', 'games', '05-shelf', 'levels.js'), file);
console.log('wrote levels');
