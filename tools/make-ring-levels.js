/**
 * 產生旋紋解鎖關卡。第 4 關起才有齒輪連動。
 * 用法：node tools/make-ring-levels.js
 */
var Logic = require('../games/06-rings/logic.js');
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
  var links = band < 4 ? 2 : 3;
  var min = Math.min(18, 10 + Math.floor(band / 2));
  return { id: id, rings: 4, links: links, min: min, max: min + 8 };
}

function candidate(spec, rng) {
  var rotations = [];
  for (var i = 0; i < spec.rings; i++) rotations.push(Math.floor(rng() * 8));
  var links = [];
  var guard = 0;
  while (links.length < spec.links && guard < 40) {
    guard += 1;
    var driver = Math.floor(rng() * spec.rings);
    var follower = Math.floor(rng() * (spec.rings - 1));
    if (follower >= driver) follower += 1;
    var dup = links.some(function (link) { return link.driver === driver && link.follower === follower; });
    if (!dup) links.push({ driver: driver, follower: follower });
  }
  return { id: spec.id, rotations: rotations, links: links };
}

function ringKey(level) {
  return level.rotations.join(',') + '#' + (level.links || []).map(function (l) { return l.driver + '>' + l.follower; }).sort().join(',');
}
var existing = require('../games/06-rings/levels.js');
var seen = {};
var levels = existing.map(function (level) {
  var copy = JSON.parse(JSON.stringify(level));
  copy.par = Logic.validateLevel(copy).steps;
  seen[ringKey(copy)] = copy.id;
  return copy;
});
for (var id = levels.length + 1; id <= 100; id++) {
  var spec = stageSpec(id);
  var found = null;
  for (var salt = 0; salt < 40 && !found; salt++) {
    spec.id = id;
    var rng = mulberry32(id * 10007 + salt * 97);
    var trial = candidate(spec, rng);
    trial.id = id;
    if (seen[ringKey(trial)]) continue;
    var info = Logic.validateLevel(trial);
    if (info.ok && info.steps >= spec.min && info.steps <= spec.max) {
      trial.par = info.steps;
      found = trial;
    }
  }
  if (!found) {
    spec.min = Math.max(4, spec.min - 4);
    for (var salt2 = 0; salt2 < 40 && !found; salt2++) {
      var rng2 = mulberry32(id * 10007 + 5000 + salt2 * 13);
      var trial2 = candidate(spec, rng2);
      trial2.id = id;
      if (seen[ringKey(trial2)]) continue;
      var info2 = Logic.validateLevel(trial2);
      if (info2.ok && info2.steps >= spec.min) {
        trial2.par = info2.steps;
        found = trial2;
      }
    }
  }
  if (!found) throw new Error('旋紋無法產生第 ' + id + ' 關');
  seen[ringKey(found)] = id;
  levels.push(found);
  if (id % 10 === 0) console.log('旋紋到第', id, '關', found.par, '步', found.links.length, '組連動');
}

var file = [
  '/**',
  ' * 旋紋解鎖關卡。rotations[0] 是最外環，0 代表缺口已經對準上方。',
  ' * 改完請執行 node tools/verify.js。',
  ' */',
  '(function (root, factory) {',
  '  var levels = factory();',
  '  if (typeof module !== "undefined" && module.exports) module.exports = levels;',
  '  root.RingsLevels = levels;',
  '})(typeof globalThis !== "undefined" ? globalThis : this, function () {',
  '  return ' + JSON.stringify(levels) + ';',
  '});',
  ''
].join('\n');
fs.mkdirSync(path.join(__dirname, '..', 'games', '06-rings'), { recursive: true });
fs.writeFileSync(path.join(__dirname, '..', 'games', '06-rings', 'levels.js'), file);
console.log('wrote levels');
