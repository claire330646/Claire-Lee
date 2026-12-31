/**
 * 各款關卡進度。鍵名 puzzle10:progress:<遊戲 id>，與星幣帳本分開。
 * 形狀：{ unlocked, current, done: {關卡: {stars, skipped}}, firstReward: {關卡: true} }
 */
(function (root) {
  'use strict';
  var PREFIX = 'puzzle10:progress:';

  function fresh() {
    return { unlocked: 1, current: 1, done: {}, firstReward: {} };
  }

  function whole(value) {
    var n = Math.floor(Number(value));
    return isFinite(n) ? n : null;
  }

  function bag(value) {
    return !!value && typeof value === 'object' && !Array.isArray(value);
  }

  function load(gameId) {
    var base = fresh();
    try {
      var raw = localStorage.getItem(PREFIX + gameId);
      if (!raw) return base;
      var data = JSON.parse(raw);
      if (!bag(data)) return base;
      var unlocked = whole(data.unlocked);
      var current = whole(data.current);
      base.unlocked = unlocked != null && unlocked >= 1 ? unlocked : 1;
      base.current = current != null && current >= 1 ? current : 1;
      if (base.current > base.unlocked) base.current = base.unlocked;
      base.done = bag(data.done) ? data.done : {};
      base.firstReward = bag(data.firstReward) ? data.firstReward : {};
      var best = whole(data.best);
      if (best != null && best >= 0) base.best = best;
      return base;
    } catch (e) {
      return base;
    }
  }

  function save(gameId, data) {
    try { localStorage.setItem(PREFIX + gameId, JSON.stringify(data)); } catch (e) { /* 寫不進去就沿用記憶體裡的進度 */ }
  }

  root.Progress = { load: load, save: save, PREFIX: PREFIX, fresh: fresh };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.Progress;
})(typeof globalThis !== 'undefined' ? globalThis : this);
