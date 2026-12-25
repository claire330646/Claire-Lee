/**
 * 月台疏通：純規則，不含畫面。
 * 6×6。每台車佔一格、方向固定。前方直到邊緣都沒車才能滑出；
 * 有車擋路時盤面不變，並指出光路上的第一台車。
 * 移走只會減少阻擋，所以「能走就走」的順序即可證明整關可解。
 */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.PlatformLogic = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var SIZE = 6;
  var DELTA = { U: [-1, 0], D: [1, 0], L: [0, -1], R: [0, 1] };

  function clone(cars) {
    return cars.map(function (c) { return { id: c.id, r: c.r, c: c.c, dir: c.dir }; });
  }

  /** 這台車能不能滑出。blocker 是擋路車在陣列中的索引，沒有則為 -1。 */
  function canExit(cars, index) {
    var car = cars[index];
    var d = DELTA[car.dir];
    if (!d) return { ok: false, blocker: -1 };
    var r = car.r + d[0];
    var c = car.c + d[1];
    while (r >= 0 && r < SIZE && c >= 0 && c < SIZE) {
      for (var i = 0; i < cars.length; i++) {
        if (i !== index && cars[i].r === r && cars[i].c === c) {
          return { ok: false, blocker: i };
        }
      }
      r += d[0];
      c += d[1];
    }
    return { ok: true, blocker: -1 };
  }

  /**
   * 成功時回傳新陣列；失敗時回傳原本的陣列參考（呼叫端可据此確認沒有被改寫）。
   */
  function exitCar(cars, index) {
    if (index < 0 || index >= cars.length) return { ok: false, cars: cars, blocker: -1 };
    var check = canExit(cars, index);
    if (!check.ok) return { ok: false, cars: cars, blocker: check.blocker };
    var next = [];
    for (var i = 0; i < cars.length; i++) if (i !== index) next.push(cars[i]);
    return { ok: true, cars: next, removed: cars[index], blocker: -1 };
  }

  function hint(cars) {
    for (var i = 0; i < cars.length; i++) {
      if (canExit(cars, i).ok) return i;
    }
    return -1;
  }

  function isWin(cars) {
    return cars.length === 0;
  }

  /** 依序移走所有現在就能離開的車，回傳需要幾波；無解回傳 -1。 */
  function waves(cars) {
    var rem = clone(cars);
    var n = 0;
    while (rem.length) {
      var free = [];
      for (var i = 0; i < rem.length; i++) if (canExit(rem, i).ok) free.push(rem[i].id);
      if (!free.length) return -1;
      n += 1;
      rem = rem.filter(function (c) { return free.indexOf(c.id) < 0; });
    }
    return n;
  }

  function solvable(cars) {
    var rem = clone(cars);
    var order = [];
    while (rem.length) {
      var idx = hint(rem);
      if (idx < 0) return { ok: false, order: order };
      order.push(rem[idx].id);
      rem = exitCar(rem, idx).cars;
    }
    return { ok: true, order: order };
  }

  function initialFree(cars) {
    var n = 0;
    for (var i = 0; i < cars.length; i++) if (canExit(cars, i).ok) n += 1;
    return n;
  }

  /**
   * 星等：略過由畫面另計 0 星。
   * 3：沒點到被擋的車，且沒用提示。
   * 2：受阻 3 次以內，且提示最多 1 次。
   * 1：其餘過關。
   */
  function starsFor(blocked, hintsUsed, par) {
    blocked = blocked || 0;
    hintsUsed = hintsUsed || 0;
    var slack = par ? Math.max(2, Math.ceil(par / 6)) : 3;
    if (blocked === 0 && hintsUsed === 0) return 3;
    if (blocked <= slack && hintsUsed <= 1) return 2;
    return 1;
  }

  function validateLevel(level) {
    var errors = [];
    if (!level || !Array.isArray(level.cars)) errors.push('缺少 cars');
    var cars = (level && level.cars) || [];
    var seen = {};
    var pos = {};
    for (var i = 0; i < cars.length; i++) {
      var car = cars[i];
      if (!car.id || seen[car.id]) errors.push('編號重複或空白:' + car.id);
      seen[car.id] = true;
      if (!DELTA[car.dir]) errors.push('方向不合法:' + car.id);
      if (car.r < 0 || car.c < 0 || car.r >= SIZE || car.c >= SIZE) errors.push('超出盤面:' + car.id);
      var key = car.r + ',' + car.c;
      if (pos[key]) errors.push('重疊:' + key);
      pos[key] = true;
    }
    var sol = solvable(cars);
    if (!sol.ok) errors.push('無解');
    return { ok: errors.length === 0, errors: errors, order: sol.order, waves: waves(cars), free: initialFree(cars) };
  }

  return {
    SIZE: SIZE,
    DELTA: DELTA,
    clone: clone,
    canExit: canExit,
    exitCar: exitCar,
    hint: hint,
    isWin: isWin,
    waves: waves,
    solvable: solvable,
    initialFree: initialFree,
    starsFor: starsFor,
    validateLevel: validateLevel
  };
});
