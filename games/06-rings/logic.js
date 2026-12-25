/**
 * 旋紋解鎖。每環 8 個角度，點一下順時針 45 度。
 * 只有最外層、而且缺口對準上方標記時才能拆。
 * links：轉 driver 時，follower 若還在就逆時針 45 度。
 */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.RingsLogic = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function turn(rotations, removed, index, links) {
    if (index < removed || index >= rotations.length) return null;
    var next = rotations.slice();
    next[index] = (next[index] + 1) % 8;
    (links || []).forEach(function (link) {
      if (link.driver !== index) return;
      if (link.follower < removed || link.follower >= next.length || link.follower === index) return;
      next[link.follower] = (next[link.follower] + 7) % 8;
    });
    return next;
  }

  function unlock(rotations, removed) {
    if (removed >= rotations.length) return null;
    if (rotations[removed] !== 0) return null;
    return removed + 1;
  }

  function key(rot, removed) {
    return removed + ':' + rot.join(',');
  }

  function solve(level, removed) {
    removed = removed || 0;
    var startRot = level.rotations.slice();
    if (removed >= startRot.length) return [];
    var q = [{ rot: startRot, removed: removed, path: [] }];
    var seen = {};
    seen[key(startRot, removed)] = true;
    var guard = 0;
    while (q.length && guard < 100000) {
      guard += 1;
      var cur = q.shift();
      if (cur.removed === level.rotations.length) return cur.path;
      for (var i = cur.removed; i < cur.rot.length; i++) {
        var rot = turn(cur.rot, cur.removed, i, level.links);
        var k = key(rot, cur.removed);
        if (seen[k]) continue;
        seen[k] = true;
        q.push({ rot: rot, removed: cur.removed, path: cur.path.concat([{ type: 'turn', ring: i }]) });
      }
      var nextRemoved = unlock(cur.rot, cur.removed);
      if (nextRemoved != null) {
        var k2 = key(cur.rot, nextRemoved);
        if (!seen[k2]) {
          seen[k2] = true;
          q.push({ rot: cur.rot.slice(), removed: nextRemoved, path: cur.path.concat([{ type: 'unlock' }]) });
        }
      }
    }
    return null;
  }

  function validateLevel(level) {
    var errors = [];
    var n = (level.rotations || []).length;
    if (n < 2 || n > 4) errors.push('環數');
    level.rotations.forEach(function (r) {
      if (r !== Math.floor(r) || r < 0 || r > 7) errors.push('角度');
    });
    (level.links || []).forEach(function (link) {
      if (link.driver < 0 || link.follower < 0 || link.driver >= n || link.follower >= n || link.driver === link.follower) errors.push('連動');
    });
    if (level.id >= 4 && !(level.links && level.links.length)) errors.push('第 4 關起要有連動');
    if (level.id < 4 && level.links && level.links.length) errors.push('前 3 關不該連動');
    var path = solve(level);
    if (!path) errors.push('無解');
    else if (!path.some(function (step) { return step.type === 'turn'; })) errors.push('不用轉就拆完');
    return { ok: errors.length === 0, errors: errors, steps: path ? path.length : 0, path: path };
  }

  function starsFor(moves, par) {
    if (moves <= par) return 3;
    if (moves <= par + 4) return 2;
    return 1;
  }

  return { turn: turn, unlock: unlock, solve: solve, validateLevel: validateLevel, starsFor: starsFor };
});
