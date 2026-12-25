/**
 * 保留前 12 張手排圖，用固定種子補到 100 關。
 * 每 10 關增加節點，並在圓環、斜線、尾巴之間輪替。
 * 用法：node tools/make-stroke-levels.js
 */
var Logic = require('../games/04-stroke/logic.js');
var fs = require('fs');
var path = require('path');
var existing = require('../games/04-stroke/levels.js');

function build(id, salt) {
  var band = Math.floor((id - 1) / 10);
  var n = Math.min(9, 5 + Math.floor((band - 1) / 2));
  var mode = (id + salt) % 4;
  var rot = ((id * 19 + salt * 47) % 360) * Math.PI / 180;
  var radius = n >= 8 ? 42 : 38;
  var nodes = [];
  for (var i = 0; i < n; i++) {
    var a = rot + i * 2 * Math.PI / n - Math.PI / 2;
    nodes.push({
      id: i,
      x: Math.max(8, Math.min(92, Math.round(50 + radius * Math.cos(a)))),
      y: Math.max(8, Math.min(92, Math.round(50 + radius * Math.sin(a))))
    });
  }
  var edges = [];
  for (var e = 0; e < n; e++) edges.push([e, (e + 1) % n]);
  if (mode === 1 && n >= 5) edges.push([0, 2]);
  if (mode === 3 && n >= 6) edges.push([0, Math.floor(n / 2)]);
  if (mode === 2) {
    var host = nodes[0];
    var spots = [[28, 0], [-28, 0], [0, 28], [0, -28], [24, 24], [-24, 20], [20, -24]];
    var placed = null;
    for (var s = 0; s < spots.length; s++) {
      var nx = Math.max(8, Math.min(92, host.x + spots[s][0]));
      var ny = Math.max(8, Math.min(92, host.y + spots[s][1]));
      var clear = nodes.every(function (node) { return Math.hypot(node.x - nx, node.y - ny) >= 26; });
      if (clear) { placed = { id: n, x: nx, y: ny }; break; }
    }
    if (!placed) return null;
    nodes.push(placed);
    edges.push([0, n]);
  }
  return { id: id, start: null, par: edges.length, nodes: nodes, edges: edges };
}

function sig(level) {
  return level.nodes.map(function (n) { return n.x + ',' + n.y; }).join(';') + '#' +
    level.edges.map(function (e) { return Math.min(e[0], e[1]) + '-' + Math.max(e[0], e[1]); }).sort().join('|');
}

var levels = existing.map(function (level) {
  var copy = JSON.parse(JSON.stringify(level));
  copy.par = copy.edges.length;
  return copy;
});
var seen = {};
levels.forEach(function (level) { seen[sig(level)] = level.id; });

for (var id = levels.length + 1; id <= 100; id++) {
  var found = null;
  for (var salt = 0; salt < 40 && !found; salt++) {
    var trial = build(id, salt);
    if (!trial || seen[sig(trial)]) continue;
    var info = Logic.validateLevel(trial);
    if (info.ok) found = trial;
  }
  if (!found) throw new Error('摺線無法產生第 ' + id + ' 關');
  seen[sig(found)] = id;
  levels.push(found);
  if (id % 10 === 0) console.log('摺線到第', id, '關', found.nodes.length, '點', found.par, '線');
}

var out = path.join(__dirname, '..', 'games', '04-stroke', 'levels.js');
var file = [
  '/**',
  ' * 摺線工坊關卡。前 12 關是手排。par 是線段數，也是一筆走完的步數。',
  ' * 其餘由 tools/make-stroke-levels.js 產生。start 為 null 表示可自選起點。',
  ' */',
  '(function (root, factory) {',
  '  var levels = factory();',
  '  if (typeof module !== "undefined" && module.exports) module.exports = levels;',
  '  root.StrokeLevels = levels;',
  '})(typeof globalThis !== "undefined" ? globalThis : this, function () {',
  '  return ' + JSON.stringify(levels) + ';',
  '});',
  ''
].join('\n');
fs.writeFileSync(out, file);
console.log('wrote', levels.length);
