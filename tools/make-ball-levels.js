/**
 * 從完成狀態往前亂走，留下剛好 2 支空管、而且走得回去的關卡。
 * 用法：node tools/make-ball-levels.js
 */
var Logic = require('../games/02-balls/logic.js');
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

function solved(colors, empties) {
  var tubes = [];
  for (var c = 0; c < colors; c++) tubes.push([c, c, c, c]);
  for (var i = 0; i < empties; i++) tubes.push([]);
  return tubes;
}

function stageSpec(id) {
  var band = Math.floor((id - 1) / 10);
  var colors = Math.min(6, 4 + Math.floor((band - 1) / 2));
  var empties = 3 + (band % 2);
  var minMoves = Math.min(16, 6 + band);
  return { id: id, colors: colors, empties: empties, minMoves: minMoves, maxMoves: minMoves + 6 };
}

function build(spec) {
  for (var seed = 1; seed < 4000; seed++) {
    var rng = mulberry32(spec.id * 10007 + seed);
    var tubes = solved(spec.colors, spec.empties);
    var hist = [];
    var found = null;
    for (var step = 0; step < 240; step++) {
      var moves = Logic.legalMoves(tubes);
      if (!moves.length) break;
      var m = moves[Math.floor(rng() * moves.length)];
      tubes = Logic.tryMove(tubes, m.from, m.to).tubes;
      hist.push(m);
      if (hist.length >= spec.minMoves && hist.length <= spec.maxMoves && Logic.emptyCount(tubes) === 2 && !Logic.isWin(tubes)) {
        found = { tubes: Logic.clone(tubes), hist: hist.slice() };
      }
    }
    if (!found) continue;
    var solution = found.hist.slice().reverse().map(function (m) { return { from: m.to, to: m.from }; });
    var level = { id: spec.id, colors: spec.colors, tubes: found.tubes, solution: solution };
    var info = Logic.validateLevel(level);
    if (info.ok) return level;
  }
  throw new Error('產生失敗：第 ' + spec.id + ' 關');
}

var existing = require('../games/02-balls/levels.js');
var seen = {};
function tubeKey(tubes) {
  return tubes.map(function (t) { return t.join('.'); }).join('|');
}
var levels = existing.map(function (level) {
  var copy = JSON.parse(JSON.stringify(level));
  copy.par = copy.solution.length;
  seen[tubeKey(copy.tubes)] = copy.id;
  return copy;
});
for (var id = levels.length + 1; id <= 100; id++) {
  var spec = stageSpec(id);
  var level = null;
  for (var salt = 0; salt < 30 && !level; salt++) {
    spec.id = id * 100 + salt;
    var trial = build(spec);
    trial.id = id;
    trial.par = trial.solution.length;
    if (!seen[tubeKey(trial.tubes)]) level = trial;
  }
  if (!level) throw new Error('彩球無法產生不重複的第 ' + id + ' 關');
  seen[tubeKey(level.tubes)] = id;
  levels.push(level);
  if (id % 10 === 0) console.log('彩球到第', id, '關', level.colors, '色', level.par, '步');
}

var body = JSON.stringify(levels);
var file = [
  '/**',
  ' * 彩球歸位關卡。前 10 關維持原盤面。par 是解法步數。',
  ' * 其餘由 tools/make-ball-levels.js 以固定種子產生。改完請執行 node tools/verify.js。',
  ' */',
  '(function (root, factory) {',
  '  var levels = factory();',
  '  if (typeof module !== "undefined" && module.exports) module.exports = levels;',
  '  root.BallsLevels = levels;',
  '})(typeof globalThis !== "undefined" ? globalThis : this, function () {',
  '  return ' + body + ';',
  '});',
  ''
].join('\n');

fs.writeFileSync(path.join(__dirname, '..', 'games', '02-balls', 'levels.js'), file);
console.log('wrote levels');
