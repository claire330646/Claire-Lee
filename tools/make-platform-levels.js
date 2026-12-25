/**
 * 保留現有關卡，用固定種子補到 100 關。
 * 每 10 關一個階段：車數與阻擋波數慢慢增加。
 * 用法：node tools/make-platform-levels.js
 */
var Logic = require('../games/01-platform/logic.js');
var fs = require('fs');
var path = require('path');
var existing = require('../games/01-platform/levels.js');

var DIRS = ['U', 'D', 'L', 'R'];

function mulberry32(seed) {
  var a = seed >>> 0;
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    var t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function keyOf(cars) {
  return cars.map(function (c) { return c.r + ',' + c.c + c.dir; }).sort().join('|');
}

function stageSpec(id) {
  var band = Math.floor((id - 1) / 10);
  var n = Math.min(20, 16 + Math.floor((band - 1) / 3));
  if (id % 10 === 0) n = Math.min(20, n + 1);
  var waves = Math.min(5, 3 + Math.floor((band - 1) / 3));
  var free = band >= 7 ? 2 : 3;
  return { n: n, waves: waves, free: free };
}

function tryBuild(n, rng) {
  var cars = [];
  var guard = 0;
  while (cars.length < n && guard < 20000) {
    guard += 1;
    var car = {
      id: 'c' + cars.length,
      r: Math.floor(rng() * 6),
      c: Math.floor(rng() * 6),
      dir: DIRS[Math.floor(rng() * 4)]
    };
    var occupied = false;
    for (var i = 0; i < cars.length; i++) {
      if (cars[i].r === car.r && cars[i].c === car.c) occupied = true;
    }
    if (occupied) continue;
    var next = cars.concat([car]);
    if (Logic.solvable(next).ok) cars = next;
  }
  return cars.length === n ? cars : null;
}

var kept = existing.slice().map(function (level) {
  var copy = JSON.parse(JSON.stringify(level));
  copy.par = copy.cars.length;
  return copy;
});
var seen = {};
kept.forEach(function (level) { seen[keyOf(level.cars)] = level.id; });

var levels = kept.slice();
for (var id = kept.length + 1; id <= 100; id++) {
  var spec = stageSpec(id);
  var found = null;
  var waves = spec.waves;
  for (var seed = 1; seed < 15000 && !found; seed++) {
    var rng = mulberry32(id * 100003 + seed);
    var cars = tryBuild(spec.n, rng);
    if (!cars || seen[keyOf(cars)]) continue;
    var info = Logic.validateLevel({ cars: cars });
    if (!info.ok || info.waves < waves || info.free > spec.free) continue;
    found = cars;
  }
  if (!found) {
    for (var seed2 = 1; seed2 < 20000 && !found; seed2++) {
      var rng2 = mulberry32(id * 100003 + 900000 + seed2);
      var cars2 = tryBuild(spec.n, rng2);
      if (!cars2 || seen[keyOf(cars2)]) continue;
      var info2 = Logic.validateLevel({ cars: cars2 });
      if (info2.ok && info2.waves >= Math.max(2, waves - 1) && info2.free <= spec.free + 1) found = cars2;
    }
  }
  if (!found) throw new Error('產生失敗：第 ' + id + ' 關 n=' + spec.n);
  seen[keyOf(found)] = id;
  levels.push({ id: id, par: found.length, note: spec.n + ' 台車，第 ' + (Math.floor((id - 1) / 10) + 1) + ' 章。', cars: found });
  if (id % 10 === 0) console.log('到第', id, '關');
}

var out = path.join(__dirname, '..', 'games', '01-platform', 'levels.js');
var file = [
  '/**',
  ' * 月台疏通關卡。前 10 關維持原有盤面，其後由 tools/make-platform-levels.js 以固定種子產生。',
  ' * par 是求解器步數（每台車剛好走一步）。方向：U 上、D 下、L 左、R 右。',
  ' */',
  '(function (root, factory) {',
  '  var levels = factory();',
  '  if (typeof module !== "undefined" && module.exports) module.exports = levels;',
  '  root.PlatformLevels = levels;',
  '})(typeof globalThis !== "undefined" ? globalThis : this, function () {',
  '  return ' + JSON.stringify(levels) + ';',
  '});',
  ''
].join('\n');
fs.writeFileSync(out, file);
console.log('wrote', levels.length);
