/**
 * 全遊戲共用的星幣。進度存在自己的 localStorage 鍵，不跟各款關卡進度混在一起。
 * 獎勵廣告要由呼叫端在「看完」回呼裡才呼叫 grant；這個檔案不會因為關掉廣告而發獎。
 */
(function (root, factory) {
  var api = factory(root);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Economy = api.live;
  root.EconomyCreate = api.create;
  root.EconomyPure = api.pure;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  function resolveConfig() {
    if (root.ECONOMY_CONFIG) return root.ECONOMY_CONFIG;
    if (typeof require === 'function') return require('./economy-config.js');
    throw new Error('缺少 ECONOMY_CONFIG');
  }

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  /** 以台北日期為一天的分界，回傳 YYYY-MM-DD。 */
  function dateKey(date) {
    var fmt = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit'
    });
    return fmt.format(date || new Date());
  }

  function addDays(key, n) {
    var p = key.split('-');
    var dt = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    dt.setUTCDate(dt.getUTCDate() + n);
    return dt.getUTCFullYear() + '-' + pad(dt.getUTCMonth() + 1) + '-' + pad(dt.getUTCDate());
  }

  function weekKey(key) {
    var p = key.split('-');
    var dt = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    var day = dt.getUTCDay() || 7;
    dt.setUTCDate(dt.getUTCDate() + 4 - day);
    var yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
    var week = Math.ceil((((dt - yearStart) / 86400000) + 1) / 7);
    return dt.getUTCFullYear() + '-W' + pad(week);
  }

  /** 連勝倍率。未達 2 為 1。 */
  function multiplier(streak, config) {
    var rules = (config || resolveConfig()).winStreak.multipliers;
    for (var i = 0; i < rules.length; i++) {
      if (streak >= rules[i].min) return rules[i].mult;
    }
    return 1;
  }

  /** 再贏幾關會升到下一檔。已達最高檔則回傳 null。 */
  function nextMultiplier(streak, config) {
    var rules = (config || resolveConfig()).winStreak.multipliers.slice().sort(function (a, b) {
      return a.min - b.min;
    });
    streak = streak || 0;
    for (var i = 0; i < rules.length; i++) {
      if (streak < rules[i].min) return { left: rules[i].min - streak, mult: rules[i].mult, at: rules[i].min };
    }
    return null;
  }

  /** 倍率已經高於 1 時，說明中斷後要幾關才回到第一檔。連勝還在 ×1 則回空字串。 */
  function streakRisk(streak, config) {
    var mult = multiplier(streak, config);
    if (mult <= 1) return '';
    var first = nextMultiplier(0, config);
    return '目前倍率 ×' + mult + '。中斷後回到 ×1，再贏 ' + first.left + ' 關才升回 ×' + first.mult + '。';
  }

  /** 目前已達到的最高階段。未滿 2 連勝則沒有。 */
  function stageFor(streak, config) {
    var stages = (config || resolveConfig()).winStreak.stages || [];
    var found = null;
    for (var i = 0; i < stages.length; i++) {
      if ((streak || 0) >= stages[i].min) found = stages[i];
    }
    return found;
  }

  /** 再贏幾關進入下一階段。已是燈滿則改看下一個滿十。 */
  function nextStage(streak, config) {
    config = config || resolveConfig();
    var stages = config.winStreak.stages || [];
    streak = streak || 0;
    for (var i = 0; i < stages.length; i++) {
      if (streak < stages[i].min) {
        return { left: stages[i].min - streak, name: stages[i].name, id: stages[i].id, kind: 'stage' };
      }
    }
    var nextTen = (Math.floor(streak / 10) + 1) * 10;
    return { left: nextTen - streak, name: '滿十', id: 'ten', kind: 'ten' };
  }

  /** 這一關可領的贈送。數字是該階的定額，不累加、不寫存檔。 */
  function offerFor(streak, config) {
    config = config || resolveConfig();
    var stage = stageFor(streak, config);
    if (!stage) return { stage: null, hint: 0, undos: 0, booster: false, unlimited: false, chest: 0 };
    return {
      stage: stage,
      hint: stage.hints || 0,
      undos: stage.undos || 0,
      booster: !!stage.booster,
      unlimited: false,
      chest: stage.chest || 0
    };
  }

  function protectPrice(streak, config) {
    if (!streak) return null;
    var protect = ((config || resolveConfig()).winStreak.protect) || {};
    return protect.coins != null ? protect.coins : null;
  }

  function lossText(streak, config) {
    if (!streak) return '';
    var offer = offerFor(streak, config);
    var count = (offer.hint || 0) + (offer.undos || 0) + (offer.booster ? 1 : 0);
    if (!count) return '將失去：連勝 ' + streak + '。';
    var name = offer.stage ? offer.stage.name : '';
    return '用道具保住連勝：將失去開局 ' + count + ' 個道具' + (name ? '（' + name + '）' : '') + '。';
  }

  function giftLine(streak, extraHints, config) {
    var offer = offerFor(streak, config);
    var hints = (offer.hint || 0) + (extraHints || 0);
    if (!hints && !offer.undos && !offer.booster) return '';
    var parts = [];
    if (hints) parts.push('提示' + hints);
    if (offer.undos) parts.push('撤銷' + offer.undos);
    if (offer.booster) parts.push('道具1');
    return '本關贈送 ' + parts.join('、') + '。';
  }

  function addCharm(state, n, config) {
    n = n || 0;
    if (!n) return { gained: 0, overflowCoins: 0 };
    var max = config.winStreak.charmMax != null ? config.winStreak.charmMax : 99;
    var room = Math.max(0, max - (state.streakCharms || 0));
    var gained = Math.min(n, room);
    var overflow = n - gained;
    state.streakCharms = (state.streakCharms || 0) + gained;
    var overflowCoins = overflow * (config.winStreak.charmOverflowCoins || 0);
    if (overflowCoins) state.coins += overflowCoins;
    return { gained: gained, overflowCoins: overflowCoins };
  }

  function streakPanel(state, config) {
    config = config || resolveConfig();
    state = state || {};
    var streak = state.winStreak || 0;
    var cur = stageFor(streak, config);
    var next = nextStage(streak, config);
    var price = protectPrice(streak, config);
    var cap = config.winStreak.protect.adDailyCap;
    var used = state.ads && state.ads.streakSaves ? state.ads.streakSaves : 0;
    var lines = (config.winStreak.stages || []).map(function (stage) {
      var mark = streak >= stage.min ? '已達到' : ('還差 ' + (stage.min - streak) + ' 關');
      return '<li><b>' + stage.name + '</b>　' + stage.min + ' 連勝　×' + stage.mult + '　' + stage.summary + '（' + mark + '）</li>';
    }).join('');
    var tools = config.winStreak.boosters || {};
    var toolLine = Object.keys(tools).map(function (id) { return tools[id]; }).join('、');
    return '<p>目前連勝 ' + streak + (cur ? '，階段「' + cur.name + '」' : '，尚未進入階段') + '。再贏 ' + next.left + ' 關解鎖' + next.name + '。</p>' +
      '<ol class="streak-list">' + lines + '</ol>' +
      '<p>本款道具是：' + toolLine + '。只在這一關有效。</p>' +
      '<p>最高連勝 ' + (state.bestWinStreak || 0) + '。第 10 次另有里程碑；之後每滿 10 再發 ' + config.winStreak.every10.coins + ' 星幣和 1 個護符。滿盞過關 +' + (stageFor(12, config).chest || 0) + '。</p>' +
      '<p>連勝護符 ' + (state.streakCharms || 0) + '/' + config.winStreak.charmMax + '。簽到第 7 天、連勝達到 5，或每滿 10 連勝可取得。不能用星幣買。守住不算過關。</p>' +
      '<p>看廣告守住今日還可 ' + Math.max(0, cap - used) + ' 次，和領星幣的 10 次分開。星幣守住固定 ' + (price == null ? config.winStreak.protect.coins : price) + '，不隨連勝漲價。</p>';
  }

  function bumpStreak(state, config) {
    var prev = state.winStreak;
    state.winStreak += 1;
    if (state.winStreak > state.bestWinStreak) state.bestWinStreak = state.winStreak;
    var before = stageFor(prev, config);
    var after = stageFor(state.winStreak, config);
    var stageUp = after && (!before || before.id !== after.id) ? { id: after.id, name: after.name } : null;
    var chest = offerFor(state.winStreak, config).chest || 0;
    if (chest) state.coins += chest;
    var every = null;
    if (state.winStreak % 10 === 0) {
      var spec = config.winStreak.every10 || {};
      var milestone = milestoneBonus(state.winStreak, config);
      var bonus = milestone ? 0 : (spec.coins || 0);
      if (bonus) state.coins += bonus;
      var charm = addCharm(state, spec.charm || 0, config);
      every = { coins: bonus + charm.overflowCoins, charm: charm.gained, overflowCoins: charm.overflowCoins };
    }
    return { stageUp: stageUp, chest: chest, every10: every };
  }

  /** 撤銷按鈕。有免費次數就先顯示次數，否則顯示 20。不夠付時仍寫 20，由畫面改看廣告。 */
  function undoLabel(freeLeft, config) {
    config = config || resolveConfig();
    var price = config.prices.undoPack;
    if ((freeLeft || 0) > 0) return '撤銷 免費×' + freeLeft;
    return '撤銷 ' + price;
  }

  /**
   * 撤銷怎麼付。免費次數優先，其次 20 星幣。
   * 星幣不夠時 ok 為 false、method 為 ad，coins 不變。不碰星等。
   */
  function chargeUndo(freeLeft, coins, config) {
    config = config || resolveConfig();
    var price = config.prices.undoPack;
    freeLeft = freeLeft || 0;
    coins = coins || 0;
    if (freeLeft > 0) {
      return { ok: true, method: 'free', freeLeft: freeLeft - 1, coins: coins, spent: 0, price: price };
    }
    if (coins >= price) {
      return { ok: true, method: 'coins', freeLeft: 0, coins: coins - price, spent: price, price: price };
    }
    return { ok: false, method: 'ad', freeLeft: 0, coins: coins, spent: 0, price: price };
  }

  /** 本關星幣（不含連勝寶箱、不含廣告翻倍）。 */
  function levelCoins(opts, config) {
    config = config || resolveConfig();
    var lc = config.levelClear;
    var stars = opts.stars || 0;
    var first = opts.first ? lc.firstClearBonus : 0;
    var plain = lc.base + lc.perStar * stars + first;
    var mult = multiplier(opts.streak, config);
    return { base: plain, mult: mult, coins: Math.round(lc.base * mult) + lc.perStar * stars + first, plain: plain };
  }

  /** 計分遊戲結算。破個人最佳才算一場連勝，由呼叫端傳 beaten。 */
  function scoreCoins(points, beaten, config) {
    config = config || resolveConfig();
    var coins = Math.floor((points || 0) / 50);
    if (beaten) coins += 20;
    return coins;
  }

  function milestoneBonus(streak, config) {
    config = config || resolveConfig();
    return config.winStreak.milestones[streak] || null;
  }

  function adChest(count, config) {
    config = config || resolveConfig();
    return config.adMilestones.chests[count] || null;
  }

  /**
   * 簽到日與連續天數。
   * gap 0 = 今天已簽；1 = 昨天有簽，可接；2 = 只漏一天，可補簽；>2 = 中斷。
   */
  function checkinGap(last, today) {
    if (!last) return 99;
    if (last === today) return 0;
    var n = 0;
    var cursor = last;
    while (cursor < today && n < 10) {
      cursor = addDays(cursor, 1);
      n += 1;
    }
    return cursor === today ? n : 99;
  }

  function nextCheckinStreak(prevStreak, gap) {
    if (gap === 0) return prevStreak;
    if (gap === 1) return prevStreak >= 7 ? 1 : prevStreak + 1;
    return 1;
  }

  function canMakeup(last, today, makeupWeek, config) {
    config = config || resolveConfig();
    if (!config.checkin.makeupOncePerWeek) return false;
    if (checkinGap(last, today) !== 2) return false;
    return makeupWeek !== weekKey(today);
  }

  /** 補簽昨天：checkin 是 {streak}，往前接一天，不包含今天。 */
  function applyMakeup(checkin, today) {
    var prev = checkin.streak || 0;
    var streak = prev >= 7 ? 1 : prev + 1;
    var completedCycle = streak === 7;
    return {
      last: addDays(today, -1),
      streak: streak,
      completedCycle: completedCycle
    };
  }

  function canWatchCoinAd(ads, nowMs, today, config) {
    config = config || resolveConfig();
    var cap = config.coinAd.dailyCap;
    var count = ads && ads.date === today ? ads.coinAds : 0;
    if (count >= cap) return { ok: false, reason: 'cap', left: 0 };
    var until = ads && ads.date === today ? ads.cooldownUntil : 0;
    if (nowMs < until) return { ok: false, reason: 'cooldown', left: cap - count, waitMs: until - nowMs };
    return { ok: true, left: cap - count };
  }

  function wheelOdds(config) {
    config = config || resolveConfig();
    var prizes = config.wheel.prizes;
    var sum = 0;
    for (var i = 0; i < prizes.length; i++) sum += prizes[i].weight;
    return prizes.map(function (p) {
      return { id: p.id, label: p.label, weight: p.weight, pct: Math.round(p.weight / sum * 1000) / 10 };
    });
  }

  function wheelPick(prizes, rng) {
    var sum = 0;
    for (var i = 0; i < prizes.length; i++) sum += prizes[i].weight;
    var r = rng() * sum;
    for (var j = 0; j < prizes.length; j++) {
      r -= prizes[j].weight;
      if (r < 0) return prizes[j];
    }
    return prizes[prizes.length - 1];
  }

  /** 看完才發雙倍差額；中途關閉為 0。 */
  function doubleBonus(amount, completed) {
    return completed ? amount : 0;
  }

  function blankState(config) {
    return {
      v: 1,
      coins: config.startCoins,
      winStreak: 0,
      bestWinStreak: 0,
      streakSaveUsed: false,
      streakCharms: 0,
      charmAuto: false,
      comfortHint: false,
      theme: 'paper',
      ownedThemes: ['paper'],
      hintTickets: 0,
      skipTickets: 0,
      totalClears: 0,
      cyclesCompleted: 0,
      checkin: { last: null, streak: 0 },
      makeupWeek: null,
      ads: { date: null, coinAds: 0, rewarded: 0, claimed: [], cooldownUntil: 0 },
      tasks: { date: null, clears: 0, games: [], ads: 0, claimed: [] },
      wheel: { date: null, freeUsed: false, extraUsed: 0 },
      achievements: {},
      chapterChests: {}
    };
  }

  function create(config, store) {
    config = config || resolveConfig();
    var key = config.storageKey;
    var listeners = [];

    function num(value, fallback) {
      var n = Number(value);
      return isFinite(n) ? n : fallback;
    }

    function read() {
      try {
        var raw = store.getItem(key);
        if (!raw) return blankState(config);
        var data = JSON.parse(raw);
        if (!data || typeof data !== 'object' || Array.isArray(data)) return blankState(config);
        var fresh = blankState(config);
        data.coins = Math.max(0, Math.floor(num(data.coins, fresh.coins)));
        data.winStreak = Math.max(0, Math.floor(num(data.winStreak, 0)));
        data.bestWinStreak = Math.max(data.winStreak, Math.floor(num(data.bestWinStreak, 0)));
        data.hintTickets = Math.max(0, Math.floor(num(data.hintTickets, 0)));
        data.skipTickets = Math.max(0, Math.floor(num(data.skipTickets, 0)));
        data.totalClears = Math.max(0, Math.floor(num(data.totalClears, 0)));
        data.cyclesCompleted = Math.max(0, Math.floor(num(data.cyclesCompleted, 0)));
        if (typeof data.streakSaveUsed !== 'boolean') data.streakSaveUsed = false;
        data.streakCharms = Math.max(0, Math.floor(num(data.streakCharms, 0)));
        if (config.winStreak.charmMax != null) data.streakCharms = Math.min(config.winStreak.charmMax, data.streakCharms);
        if (typeof data.charmAuto !== 'boolean') data.charmAuto = false;
        if (typeof data.comfortHint !== 'boolean') data.comfortHint = false;
        if (typeof data.theme !== 'string' || !data.theme) data.theme = 'paper';
        if (!Array.isArray(data.ownedThemes)) data.ownedThemes = ['paper'];
        if (!data.checkin || typeof data.checkin !== 'object' || Array.isArray(data.checkin)) data.checkin = { last: null, streak: 0 };
        data.checkin.streak = Math.max(0, Math.floor(num(data.checkin.streak, 0)));
        if (data.checkin.last != null && typeof data.checkin.last !== 'string') data.checkin.last = null;
        if (!data.ads || typeof data.ads !== 'object' || Array.isArray(data.ads)) {
          data.ads = { date: null, coinAds: 0, rewarded: 0, claimed: [], cooldownUntil: 0 };
        }
        data.ads.coinAds = Math.max(0, Math.floor(num(data.ads.coinAds, 0)));
        data.ads.rewarded = Math.max(0, Math.floor(num(data.ads.rewarded, 0)));
        data.ads.cooldownUntil = Math.max(0, num(data.ads.cooldownUntil, 0));
        if (!Array.isArray(data.ads.claimed)) data.ads.claimed = [];
        data.ads.streakSaves = Math.max(0, Math.floor(num(data.ads.streakSaves, 0)));
        if (!data.tasks || typeof data.tasks !== 'object' || Array.isArray(data.tasks)) {
          data.tasks = { date: null, clears: 0, games: [], ads: 0, claimed: [] };
        }
        data.tasks.clears = Math.max(0, Math.floor(num(data.tasks.clears, 0)));
        data.tasks.ads = Math.max(0, Math.floor(num(data.tasks.ads, 0)));
        if (!Array.isArray(data.tasks.games)) data.tasks.games = [];
        if (!Array.isArray(data.tasks.claimed)) data.tasks.claimed = [];
        if (!data.wheel || typeof data.wheel !== 'object' || Array.isArray(data.wheel)) {
          data.wheel = { date: null, freeUsed: false, extraUsed: 0 };
        }
        if (typeof data.wheel.freeUsed !== 'boolean') data.wheel.freeUsed = false;
        data.wheel.extraUsed = Math.max(0, Math.floor(num(data.wheel.extraUsed, 0)));
        if (!data.achievements || typeof data.achievements !== 'object' || Array.isArray(data.achievements)) data.achievements = {};
        if (!data.chapterChests || typeof data.chapterChests !== 'object' || Array.isArray(data.chapterChests)) data.chapterChests = {};
        return data;
      } catch (e) {
        return blankState(config);
      }
    }

    function write(state) {
      try { store.setItem(key, JSON.stringify(state)); } catch (e) { /* 無痕或額度滿了就只留在這一頁 */ }
    }

    function emit(delta) {
      listeners.forEach(function (fn) {
        try { fn(read(), delta || 0); } catch (e) { /* 畫面回呼失敗不影響帳本 */ }
      });
    }

    function roll(state, today) {
      if (!today) today = dateKey(new Date());
      if (state.ads.date !== today) {
        state.ads = { date: today, coinAds: 0, rewarded: 0, claimed: [], cooldownUntil: 0, streakSaves: 0 };
      }
      if (state.tasks.date !== today) {
        state.tasks = { date: today, clears: 0, games: [], ads: 0, claimed: [] };
      }
      if (state.wheel.date !== today) {
        state.wheel = { date: today, freeUsed: false, extraUsed: 0 };
      }
      return state;
    }

    function addCoins(state, n) {
      state.coins += n;
      return n;
    }

    function giveBundle(state, bundle) {
      if (!bundle) return;
      if (bundle.coins) addCoins(state, bundle.coins);
      if (bundle.hintTickets) state.hintTickets += bundle.hintTickets;
      if (bundle.skipTickets) state.skipTickets += bundle.skipTickets;
    }

    function unlockNextTheme(state) {
      var themes = config.themes;
      for (var i = 0; i < themes.length; i++) {
        if (state.ownedThemes.indexOf(themes[i].id) < 0) {
          state.ownedThemes.push(themes[i].id);
          return { type: 'theme', id: themes[i].id, name: themes[i].name };
        }
      }
      addCoins(state, config.checkin.cycleCoinsIfAllOwned);
      return { type: 'coins', coins: config.checkin.cycleCoinsIfAllOwned };
    }

    function finishCycle(state, streak) {
      if (streak !== 7) return null;
      state.cyclesCompleted += 1;
      return unlockNextTheme(state);
    }

    function checkAchievements(state, info) {
      var gained = [];
      config.achievements.forEach(function (a) {
        if (state.achievements[a.id]) return;
        var ok = false;
        if (a.kind === 'total' && state.totalClears >= a.goal) ok = true;
        if (a.kind === 'game-all' && info && info.gameId === a.gameId && info.uniqueCleared >= info.totalLevels) ok = true;
        if (a.kind === 'streak' && state.bestWinStreak >= a.goal) ok = true;
        if (ok) {
          state.achievements[a.id] = true;
          addCoins(state, a.reward || 0);
          if (a.charm) addCharm(state, a.charm, config);
          gained.push(a);
        }
      });
      return gained;
    }

    var api = {
      config: config,
      onChange: function (fn) { listeners.push(fn); },
      getState: function () {
        var state = roll(read(), dateKey(new Date()));
        checkAchievements(state, null);
        write(state);
        return state;
      },
      applyTheme: function () {
        if (typeof document === 'undefined') return;
        document.documentElement.setAttribute('data-theme', read().theme || 'paper');
      },
      /** 真正過關。skip 不要走這裡。 */
      grantLevel: function (opts) {
        var state = roll(read(), dateKey(new Date()));
        var raised = bumpStreak(state, config);
        var pay = levelCoins({ stars: opts.stars, first: !!opts.first, streak: state.winStreak }, config);
        addCoins(state, pay.coins);
        var mile = milestoneBonus(state.winStreak, config);
        giveBundle(state, mile);
        state.totalClears += 1;
        state.tasks.clears += 1;
        if (opts.gameId && state.tasks.games.indexOf(opts.gameId) < 0) state.tasks.games.push(opts.gameId);
        var ach = checkAchievements(state, opts);
        write(state);
        emit(pay.coins + (raised.chest || 0) + (raised.every10 ? raised.every10.coins : 0));
        return { pay: pay, milestone: mile, achievements: ach, streak: state.winStreak, coins: state.coins, stageUp: raised.stageUp, chest: raised.chest, every10: raised.every10, win: true };
      },
      grantScore: function (opts) {
        var state = roll(read(), dateKey(new Date()));
        var target = config.winStreak.blocksTarget || 0;
        var win = !!opts.beaten || (opts.points || 0) >= target;
        var coins = scoreCoins(opts.points, opts.beaten, config);
        var raised = { stageUp: null, chest: 0, every10: null };
        if (win) raised = bumpStreak(state, config);
        addCoins(state, coins);
        var mile = win ? milestoneBonus(state.winStreak, config) : null;
        giveBundle(state, mile);
        checkAchievements(state, null);
        write(state);
        emit(coins + (raised.chest || 0) + (raised.every10 ? raised.every10.coins : 0));
        return { coins: coins, milestone: mile, streak: state.winStreak, win: win, stageUp: raised.stageUp, chest: raised.chest, every10: raised.every10 };
      },
      /** 廣告看完後，把剛才那筆過關星幣再發一次。 */
      grantDouble: function (amount, completed) {
        var extra = doubleBonus(amount, completed);
        if (!extra) return { coins: read().coins, extra: 0 };
        var state = read();
        addCoins(state, extra);
        write(state);
        emit(extra);
        return { coins: state.coins, extra: extra };
      },
      breakStreak: function () {
        var state = read();
        if (state.winStreak > 0) state.comfortHint = true;
        state.winStreak = 0;
        state.streakSaveUsed = false;
        write(state);
        emit(0);
        return state;
      },
      takeComfort: function () {
        var state = read();
        if (!state.comfortHint) return 0;
        state.comfortHint = false;
        write(state);
        return config.winStreak.comfortHints || 1;
      },
      protectStreak: function (opts) {
        if (!opts) {
          var marked = read();
          marked.streakSaveUsed = true;
          write(marked);
          emit(0);
          return marked;
        }
        var state = roll(read(), dateKey(new Date()));
        if (opts.method === 'ad') {
          if (!opts.completed) return { ok: false, reason: 'dismiss', streak: state.winStreak };
          var cap = config.winStreak.protect.adDailyCap;
          var used = state.ads.streakSaves || 0;
          if (used >= cap) return { ok: false, reason: 'cap', streak: state.winStreak };
          state.ads.streakSaves = used + 1;
          write(state);
          emit(0);
          return { ok: true, streak: state.winStreak, left: cap - state.ads.streakSaves };
        }
        if (opts.method === 'coins') {
          var price = protectPrice(state.winStreak, config);
          if (price == null) return { ok: false, reason: 'none', streak: state.winStreak };
          if (state.coins < price) return { ok: false, reason: 'coins', price: price, streak: state.winStreak };
          state.coins -= price;
          write(state);
          emit(-price);
          return { ok: true, streak: state.winStreak, spent: price };
        }
        if (opts.method === 'charm') {
          if ((state.streakCharms || 0) < 1) return { ok: false, reason: 'charm', streak: state.winStreak };
          state.streakCharms -= 1;
          write(state);
          emit(0);
          return { ok: true, streak: state.winStreak, charms: state.streakCharms };
        }
        return { ok: false, reason: 'method', streak: state.winStreak };
      },
      offer: function () {
        return offerFor(read().winStreak, config);
      },
      toggleCharmAuto: function () {
        var state = read();
        state.charmAuto = !state.charmAuto;
        write(state);
        emit(0);
        return state.charmAuto;
      },
      canSpend: function (n) { return read().coins >= n; },
      spend: function (n) {
        var state = read();
        if (state.coins < n) return false;
        state.coins -= n;
        if (state.purchasedCoins > state.coins) state.purchasedCoins = state.coins;
        write(state);
        emit(-n);
        return true;
      },
      /** 查詢以真實貨幣購買的金幣餘額（紅包贈禮限制用）。 */
      getPurchasedCoins: function () {
        var state = read();
        var p = Math.max(0, Math.floor(Number(state.purchasedCoins) || 0));
        return Math.min(p, Math.max(0, state.coins || 0));
      },
      /** 記錄真實貨幣購買的金幣（同步計入總金幣與可贈送餘額）。 */
      grantPurchasedCoins: function (n) {
        n = Math.max(0, Math.floor(Number(n) || 0));
        var state = read();
        if (n) {
          addCoins(state, n);
          state.purchasedCoins = Math.min(state.coins, Math.max(0, Math.floor(Number(state.purchasedCoins) || 0)) + n);
        }
        write(state);
        emit(n);
        return { coins: state.coins, purchasedCoins: state.purchasedCoins || 0, extra: n };
      },
      /** 從已購買金幣餘額扣除（紅包贈禮專用）。 */
      spendPurchasedCoins: function (n) {
        n = Math.max(0, Math.floor(Number(n) || 0));
        var state = read();
        var avail = Math.min(Math.max(0, Math.floor(Number(state.purchasedCoins) || 0)), Math.max(0, state.coins || 0));
        if (avail < n) return false;
        state.coins -= n;
        state.purchasedCoins = avail - n;
        write(state);
        emit(-n);
        return true;
      },
      /** 今日挑戰等額外獎勵。不改連勝，也不動各款關卡進度。 */
      grantBonus: function (n) {
        n = n || 0;
        var state = read();
        if (n) addCoins(state, n);
        write(state);
        emit(n);
        return { coins: state.coins, extra: n };
      },
      takeHintTicket: function () {
        var state = read();
        if (state.hintTickets <= 0) return false;
        state.hintTickets -= 1;
        write(state);
        emit(0);
        return true;
      },
      takeSkipTicket: function () {
        var state = read();
        if (state.skipTickets <= 0) return false;
        state.skipTickets -= 1;
        write(state);
        emit(0);
        return true;
      },
      notePlay: function (gameId) {
        var state = roll(read(), dateKey(new Date()));
        if (gameId && state.tasks.games.indexOf(gameId) < 0) state.tasks.games.push(gameId);
        write(state);
      },
      /** 任何獎勵廣告看完都呼叫，用來推進里程碑。領星幣入口另外加錢。 */
      noteRewarded: function (placement, nowMs) {
        var now = nowMs || Date.now();
        var today = dateKey(new Date(now));
        var state = roll(read(), today);
        if (placement === 'coins') {
          var gate = canWatchCoinAd(state.ads, now, today, config);
          if (!gate.ok) return { ok: false, reason: gate.reason, chests: [], coins: state.coins };
        }
        var before = state.ads.rewarded;
        state.ads.rewarded += 1;
        state.tasks.ads += 1;
        var chests = [];
        Object.keys(config.adMilestones.chests).forEach(function (k) {
          var n = +k;
          if (before < n && state.ads.rewarded >= n && state.ads.claimed.indexOf(n) < 0) {
            state.ads.claimed.push(n);
            var chest = config.adMilestones.chests[k];
            giveBundle(state, chest);
            chests.push(chest);
          }
        });
        if (placement === 'coins') {
          addCoins(state, config.coinAd.reward);
          state.ads.coinAds += 1;
          state.ads.cooldownUntil = now + config.coinAd.cooldownSeconds * 1000;
        }
        write(state);
        emit(placement === 'coins' ? config.coinAd.reward : 0);
        return { ok: true, chests: chests, coins: state.coins, rewarded: state.ads.rewarded };
      },
      coinAdStatus: function (nowMs) {
        var today = dateKey(new Date(nowMs || Date.now()));
        var state = roll(read(), today);
        return canWatchCoinAd(state.ads, nowMs || Date.now(), today, config);
      },
      checkinView: function () {
        var today = dateKey(new Date());
        var state = roll(read(), today);
        var gap = checkinGap(state.checkin.last, today);
        return {
          today: today,
          streak: state.checkin.streak,
          gap: gap,
          done: gap === 0,
          canCheck: gap !== 0,
          canMakeup: canMakeup(state.checkin.last, today, state.makeupWeek, config),
          rewards: config.checkin.rewards
        };
      },
      doCheckin: function () {
        var today = dateKey(new Date());
        var state = roll(read(), today);
        var gap = checkinGap(state.checkin.last, today);
        if (gap === 0) return { ok: false, reason: 'done' };
        var streak = nextCheckinStreak(gap === 1 ? state.checkin.streak : 0, gap === 1 ? 1 : 99);
        if (gap >= 2 || !state.checkin.last) streak = 1;
        state.checkin.last = today;
        state.checkin.streak = streak;
        var coins = config.checkin.rewards[streak - 1];
        addCoins(state, coins);
        var skip = 0;
        var charm = 0;
        if (streak === 7) {
          skip = config.checkin.day7SkipTickets;
          state.skipTickets += skip;
          charm = addCharm(state, config.winStreak.charmOnDay7 || 0, config).gained;
        }
        var cycle = finishCycle(state, streak);
        write(state);
        emit(coins);
        return { ok: true, streak: streak, coins: coins, skipTickets: skip, charm: charm, cycle: cycle };
      },
      doMakeup: function (adCompleted) {
        if (!adCompleted) return { ok: false, reason: 'ad' };
        var today = dateKey(new Date());
        var state = roll(read(), today);
        if (!canMakeup(state.checkin.last, today, state.makeupWeek, config)) return { ok: false, reason: 'unavailable' };
        var applied = applyMakeup(state.checkin, today);
        state.checkin.last = applied.last;
        state.checkin.streak = applied.streak;
        state.makeupWeek = weekKey(today);
        var coins = config.checkin.rewards[applied.streak - 1];
        addCoins(state, coins);
        var charm = 0;
        if (applied.streak === 7) {
          state.skipTickets += config.checkin.day7SkipTickets;
          charm = addCharm(state, config.winStreak.charmOnDay7 || 0, config).gained;
        }
        var cycle = applied.completedCycle ? finishCycle(state, 7) : null;
        write(state);
        emit(coins);
        return { ok: true, streak: applied.streak, coins: coins, charm: charm, cycle: cycle };
      },
      wheelView: function () {
        var state = roll(read(), dateKey(new Date()));
        return {
          free: !state.wheel.freeUsed,
          extraLeft: Math.max(0, config.wheel.extraViaAd - state.wheel.extraUsed),
          odds: wheelOdds(config)
        };
      },
      spin: function (viaAdCompleted) {
        var state = roll(read(), dateKey(new Date()));
        if (!state.wheel.freeUsed) {
          state.wheel.freeUsed = true;
        } else if (viaAdCompleted && state.wheel.extraUsed < config.wheel.extraViaAd) {
          state.wheel.extraUsed += 1;
        } else {
          return { ok: false, reason: viaAdCompleted ? 'cap' : 'need-ad' };
        }
        var prize = wheelPick(config.wheel.prizes, Math.random);
        giveBundle(state, prize);
        write(state);
        emit(prize.coins || 0);
        return { ok: true, prize: prize, coins: state.coins };
      },
      taskView: function () {
        var state = roll(read(), dateKey(new Date()));
        return config.tasks.map(function (t) {
          var value = t.type === 'clears' ? state.tasks.clears : t.type === 'games' ? state.tasks.games.length : state.tasks.ads;
          return { id: t.id, desc: t.desc, goal: t.goal, value: value, reward: t.reward, done: value >= t.goal, claimed: state.tasks.claimed.indexOf(t.id) >= 0 };
        });
      },
      claimTask: function (id) {
        var state = roll(read(), dateKey(new Date()));
        var task = null;
        config.tasks.forEach(function (t) { if (t.id === id) task = t; });
        if (!task) return { ok: false };
        if (state.tasks.claimed.indexOf(id) >= 0) return { ok: false, reason: 'claimed' };
        var value = task.type === 'clears' ? state.tasks.clears : task.type === 'games' ? state.tasks.games.length : state.tasks.ads;
        if (value < task.goal) return { ok: false, reason: 'short' };
        state.tasks.claimed.push(id);
        addCoins(state, task.reward);
        write(state);
        emit(task.reward);
        return { ok: true, coins: task.reward };
      },
      shopView: function () {
        var state = read();
        return config.themes.map(function (t) {
          return { id: t.id, name: t.name, price: t.price, owned: state.ownedThemes.indexOf(t.id) >= 0, equipped: state.theme === t.id };
        });
      },
      buyTheme: function (id) {
        var state = read();
        if (state.ownedThemes.indexOf(id) >= 0) return { ok: false, reason: 'owned' };
        var theme = null;
        config.themes.forEach(function (t) { if (t.id === id) theme = t; });
        if (!theme) return { ok: false };
        if (state.coins < theme.price) return { ok: false, reason: 'coins' };
        state.coins -= theme.price;
        state.ownedThemes.push(id);
        state.theme = id;
        write(state);
        emit(-theme.price);
        api.applyTheme();
        return { ok: true };
      },
      /**
       * 章節星數湊滿才發一次。未滿、或這章已經領過，星幣與連勝都不變。
       * done 用關卡 id 當鍵，星星放在 stars。
       */
      claimReadyChapters: function (gameId, done) {
        var cfg = config.chapterChest;
        if (!cfg || !gameId || !done) return [];
        var size = cfg.chapterSize || 10;
        var need = cfg.fullStars;
        var reward = cfg.coins || 0;
        var state = read();
        if (!state.chapterChests || typeof state.chapterChests !== 'object') state.chapterChests = {};
        if (!state.chapterChests[gameId]) state.chapterChests[gameId] = {};
        var bag = state.chapterChests[gameId];
        var maxChapter = 0;
        Object.keys(done).forEach(function (key) {
          var chapter = Math.floor((+key - 1) / size) + 1;
          if (chapter > maxChapter) maxChapter = chapter;
        });
        var granted = [];
        var total = 0;
        for (var chapter = 1; chapter <= maxChapter; chapter++) {
          if (bag[String(chapter)]) continue;
          var sum = 0;
          var start = (chapter - 1) * size + 1;
          for (var id = start; id < start + size; id++) {
            var row = done[id] || done[String(id)];
            if (row && row.stars) sum += row.stars;
          }
          if (sum < need) continue;
          bag[String(chapter)] = true;
          total += reward;
          granted.push({ chapter: chapter, coins: reward });
        }
        if (!granted.length) return [];
        addCoins(state, total);
        write(state);
        emit(total);
        return granted;
      },
      /** 倉鼠美食家階段寶箱：每完成一輪 10 關發一次。 */
      peekHamsterStageChest: function (levelId) {
        var rw = config.hamsterRewards, cfg = rw && rw.stageChest;
        var size = (cfg && cfg.size) || (config.chapterChest && config.chapterChest.chapterSize) || 10;
        if (!cfg || !(levelId > 0) || levelId % size !== 0) return null;
        var state = read();
        var bag = (state.chapterChests && state.chapterChests.hamsterStage) || {};
        var chapter = levelId / size;
        return { chapter: chapter, levelId: levelId, coins: cfg.coins, booster: cfg.booster, claimed: !!bag[String(chapter)] };
      },
      listReadyHamsterStageChests: function (highestCleared) {
        var rw = config.hamsterRewards, cfg = rw && rw.stageChest;
        var size = (cfg && cfg.size) || (config.chapterChest && config.chapterChest.chapterSize) || 10;
        var maxCh = Math.floor(Math.max(0, Number(highestCleared) || 0) / size);
        if (!cfg || maxCh < 1) return [];
        var state = read();
        var bag = (state.chapterChests && state.chapterChests.hamsterStage) || {};
        var out = [];
        for (var ch = 1; ch <= maxCh; ch++) {
          if (!bag[String(ch)]) out.push({ chapter: ch, levelId: ch * size, coins: cfg.coins, booster: cfg.booster });
        }
        return out;
      },
      claimHamsterStageChest: function (levelId) {
        var rw = config.hamsterRewards, cfg = rw && rw.stageChest;
        var size = (cfg && cfg.size) || (config.chapterChest && config.chapterChest.chapterSize) || 10;
        if (!cfg || !(levelId > 0) || levelId % size !== 0) return null;
        var state = read();
        if (!state.chapterChests || typeof state.chapterChests !== 'object') state.chapterChests = {};
        if (!state.chapterChests.hamsterStage) state.chapterChests.hamsterStage = {};
        var bag = state.chapterChests.hamsterStage, chapter = levelId / size;
        if (bag[String(chapter)]) return null;
        bag[String(chapter)] = true;
        addCoins(state, cfg.coins);
        write(state);
        emit(cfg.coins);
        return { chapter: chapter, coins: cfg.coins, booster: cfg.booster };
      },
      equipTheme: function (id) {
        var state = read();
        if (state.ownedThemes.indexOf(id) < 0) return false;
        state.theme = id;
        write(state);
        api.applyTheme();
        emit(0);
        return true;
      }
    };
    return api;
  }

  function memoryStore(initial) {
    var m = {};
    if (initial) Object.keys(initial).forEach(function (k) { m[k] = initial[k]; });
    return {
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null; },
      setItem: function (k, v) { m[k] = String(v); },
      removeItem: function (k) { delete m[k]; }
    };
  }

  var liveStore = (typeof localStorage !== 'undefined')
    ? localStorage
    : memoryStore();

  return {
    create: create,
    pure: {
      dateKey: dateKey,
      addDays: addDays,
      weekKey: weekKey,
      multiplier: multiplier,
      nextMultiplier: nextMultiplier,
      streakRisk: streakRisk,
      stageFor: stageFor,
      nextStage: nextStage,
      offerFor: offerFor,
      protectPrice: protectPrice,
      lossText: lossText,
      giftLine: giftLine,
      undoLabel: undoLabel,
      chargeUndo: chargeUndo,
      streakPanel: streakPanel,
      levelCoins: levelCoins,
      scoreCoins: scoreCoins,
      milestoneBonus: milestoneBonus,
      adChest: adChest,
      checkinGap: checkinGap,
      nextCheckinStreak: nextCheckinStreak,
      canMakeup: canMakeup,
      applyMakeup: applyMakeup,
      canWatchCoinAd: canWatchCoinAd,
      wheelOdds: wheelOdds,
      wheelPick: wheelPick,
      doubleBonus: doubleBonus,
      blankState: blankState
    },
    memoryStore: memoryStore,
    live: create(resolveConfig(), liveStore)
  };
});
