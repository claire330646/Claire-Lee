/**
 * 摺線工坊。一筆走完所有線，每條線只能走一次，節點可以重複。
 * 圖要連通，而且奇數點是 0 或 2 個，才存在一筆路徑。
 */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.StrokeLogic = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function degrees(level) {
    var deg = {};
    level.nodes.forEach(function (n) { deg[n.id] = 0; });
    level.edges.forEach(function (e) { deg[e[0]] += 1; deg[e[1]] += 1; });
    return deg;
  }

  function oddNodes(level) {
    var deg = degrees(level);
    return level.nodes.filter(function (n) { return deg[n.id] % 2 === 1; }).map(function (n) { return n.id; });
  }

  function connected(level) {
    if (!level.nodes.length) return false;
    var adj = {};
    level.nodes.forEach(function (n) { adj[n.id] = []; });
    level.edges.forEach(function (e) {
      adj[e[0]].push(e[1]);
      adj[e[1]].push(e[0]);
    });
    var seen = {};
    var q = [level.nodes[0].id];
    seen[q[0]] = true;
    while (q.length) {
      var u = q.pop();
      adj[u].forEach(function (v) {
        if (!seen[v]) { seen[v] = true; q.push(v); }
      });
    }
    return level.nodes.every(function (n) { return seen[n.id]; });
  }

  function edgeIndex(level, a, b, used) {
    for (var i = 0; i < level.edges.length; i++) {
      if (used[i]) continue;
      var e = level.edges[i];
      if ((e[0] === a && e[1] === b) || (e[0] === b && e[1] === a)) return i;
    }
    return -1;
  }

  /** 從指定起點找一筆走完的節點順序。start 省略時，有兩個奇數點就從其中一個出發。 */
  function solve(level, start) {
    var odds = oddNodes(level);
    if (odds.length !== 0 && odds.length !== 2) return null;
    if (!connected(level)) return null;
    if (start == null) start = odds.length ? odds[0] : level.nodes[0].id;
    if (odds.length === 2 && odds.indexOf(start) < 0) return null;
    var adj = {};
    level.nodes.forEach(function (n) { adj[n.id] = []; });
    level.edges.forEach(function (e, i) {
      adj[e[0]].push({ to: e[1], edge: i });
      adj[e[1]].push({ to: e[0], edge: i });
    });
    var used = {};
    var stack = [start];
    var path = [];
    while (stack.length) {
      var u = stack[stack.length - 1];
      var next = null;
      for (var i = 0; i < adj[u].length; i++) {
        if (!used[adj[u][i].edge]) { next = adj[u][i]; break; }
      }
      if (next) {
        used[next.edge] = true;
        stack.push(next.to);
      } else path.push(stack.pop());
    }
    path.reverse();
    if (Object.keys(used).length !== level.edges.length) return null;
    return path;
  }

  function nodeById(level, id) {
    for (var i = 0; i < level.nodes.length; i++) if (level.nodes[i].id === id) return level.nodes[i];
    return null;
  }

  function nearest(level, p, radius) {
    var best = null;
    var bestD = radius;
    level.nodes.forEach(function (n) {
      var d = Math.hypot(n.x - p.x, n.y - p.y);
      if (d <= bestD) { bestD = d; best = n.id; }
    });
    return best;
  }

  function sample(a, b, step) {
    var dx = b.x - a.x;
    var dy = b.y - a.y;
    var dist = Math.hypot(dx, dy);
    var n = Math.max(1, Math.ceil(dist / step));
    var pts = [];
    for (var i = 1; i <= n; i++) pts.push({ x: a.x + dx * i / n, y: a.y + dy * i / n });
    return pts;
  }

  /**
   * 把手指軌跡換成節點路徑。快速拖過節點時，沿線補點，所以中間節點仍會被命中。
   * 非法節點不會寫進 path。
   */
  function trace(level, points, radius) {
    radius = radius || 12;
    var path = [];
    var used = {};
    var illegal = null;
    function consider(p) {
      var id = nearest(level, p, radius);
      if (id == null) return;
      if (!path.length) {
        if (level.start != null && id !== level.start) { illegal = id; return; }
        path.push(id);
        illegal = null;
        return;
      }
      if (id === path[path.length - 1]) { illegal = null; return; }
      var edge = edgeIndex(level, path[path.length - 1], id, used);
      if (edge < 0) { illegal = id; return; }
      used[edge] = true;
      path.push(id);
      illegal = null;
    }
    var prev = null;
    points.forEach(function (p) {
      if (prev) sample(prev, p, radius / 2).forEach(consider);
      else consider(p);
      prev = p;
    });
    return { path: path, done: Object.keys(used).length === level.edges.length, illegal: illegal };
  }

  function hintNode(level, path) {
    var start = path && path.length ? path[0] : level.start;
    var sol = solve(level, start == null ? undefined : start);
    if (!sol) return null;
    if (!path || !path.length) return sol[0];
    var prefix = path.length <= sol.length && path.every(function (id, i) { return sol[i] === id; });
    if (prefix && path.length < sol.length) return sol[path.length];
    var used = {};
    for (var i = 1; i < path.length; i++) {
      var edge = edgeIndex(level, path[i - 1], path[i], used);
      if (edge >= 0) used[edge] = true;
    }
    var here = path[path.length - 1];
    for (var e = 0; e < level.edges.length; e++) {
      if (used[e]) continue;
      if (level.edges[e][0] === here) return level.edges[e][1];
      if (level.edges[e][1] === here) return level.edges[e][0];
    }
    return null;
  }

  function starsFor(fails, par) {
    var slack = par ? Math.max(1, Math.ceil(par / 8)) : 2;
    if (!fails) return 3;
    if (fails <= slack) return 2;
    return 1;
  }

  function minDistance(level) {
    var min = Infinity;
    for (var i = 0; i < level.nodes.length; i++) {
      for (var j = i + 1; j < level.nodes.length; j++) {
        var d = Math.hypot(level.nodes[i].x - level.nodes[j].x, level.nodes[i].y - level.nodes[j].y);
        if (d < min) min = d;
      }
    }
    return min;
  }

  function validateLevel(level) {
    var errors = [];
    var ids = {};
    (level.nodes || []).forEach(function (n) {
      if (ids[n.id]) errors.push('節點重複');
      ids[n.id] = true;
    });
    var seenEdge = {};
    (level.edges || []).forEach(function (e) {
      if (!ids[e[0]] || !ids[e[1]] || e[0] === e[1]) errors.push('線段不合法');
      var key = e[0] < e[1] ? e[0] + '-' + e[1] : e[1] + '-' + e[0];
      if (seenEdge[key]) errors.push('重複線');
      seenEdge[key] = true;
    });
    if (!connected(level)) errors.push('沒有連通');
    var odds = oddNodes(level);
    if (odds.length !== 0 && odds.length !== 2) errors.push('奇數點 ' + odds.length);
    var path = solve(level, level.start == null ? undefined : level.start);
    if (!path) errors.push('沒有一筆路徑');
    if (minDistance(level) < 26) errors.push('節點太近');
    return { ok: errors.length === 0, errors: errors, path: path };
  }

  return {
    degrees: degrees,
    oddNodes: oddNodes,
    connected: connected,
    solve: solve,
    trace: trace,
    hintNode: hintNode,
    starsFor: starsFor,
    minDistance: minDistance,
    validateLevel: validateLevel,
    nodeById: nodeById
  };
});
