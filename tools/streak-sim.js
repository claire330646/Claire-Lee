/**
 * 連勝一週模擬。不改存檔。
 * 用法：node tools/streak-sim.js
 * 假設寫在 docs/streak-balance.md。結果是模擬，不是實機。
 */
'use strict';

function mult(streak) {
  if (streak >= 5) return 2;
  if (streak >= 3) return 1.5;
  if (streak >= 2) return 1.2;
  return 1;
}

function payout(streak) {
  return Math.round(10 * mult(streak)) + 15;
}

function payoutFull(streak) {
  return Math.round(25 * mult(streak));
}

function mulberry(seed) {
  var a = seed >>> 0;
  return function () {
    a |= 0;
    a = a + 0x6D2B79F5 | 0;
    var t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function band(streak) {
  if (streak >= 12) return 'b12';
  if (streak >= 8) return 'b8';
  if (streak >= 5) return 'b5';
  if (streak >= 2) return 'b2';
  return 'b0';
}

function sim(winRate, seed, payCoins, full) {
  var rnd = mulberry(seed);
  var streak = 0;
  var coins = 100;
  var best = 0;
  var breaks = 0;
  var adSaves = 0;
  var coinSaves = 0;
  var wins = 0;
  var losses = 0;
  var earned = 0;
  var spent = 0;
  var bands = { b0: 0, b2: 0, b5: 0, b8: 0, b12: 0 };
  for (var day = 0; day < 7; day++) {
    var adsLeft = 2;
    for (var i = 0; i < 15; i++) {
      if (rnd() < winRate) {
        streak += 1;
        if (streak > best) best = streak;
        wins += 1;
        var pay = full ? payoutFull(streak) : payout(streak);
        coins += pay;
        earned += pay;
      } else {
        losses += 1;
        if (streak > 0 && adsLeft > 0) {
          adsLeft -= 1;
          adSaves += 1;
        } else if (payCoins && streak >= 3 && coins >= 40) {
          coins -= 40;
          spent += 40;
          coinSaves += 1;
        } else {
          if (streak > 0) breaks += 1;
          streak = 0;
        }
      }
      bands[band(streak)] += 1;
    }
  }
  return {
    coins: coins, best: best, breaks: breaks, adSaves: adSaves, coinSaves: coinSaves,
    wins: wins, losses: losses, earned: earned, spent: spent, bands: bands
  };
}

function summarize(winRate, payCoins, full) {
  var runs = [];
  for (var s = 1; s <= 300; s++) runs.push(sim(winRate, 1000 + s * 17, payCoins, full));
  function avg(key) {
    return Math.round(runs.reduce(function (sum, row) { return sum + row[key]; }, 0) / runs.length);
  }
  var bands = { b0: 0, b2: 0, b5: 0, b8: 0, b12: 0 };
  runs.forEach(function (row) {
    Object.keys(bands).forEach(function (key) { bands[key] += row.bands[key]; });
  });
  var total = 300 * 105;
  var share = Object.keys(bands).map(function (key) {
    return key + ' ' + Math.round(bands[key] / total * 100) + '%';
  }).join('，');
  console.log(
    (full ? '整筆乘倍率（不採用）' : (payCoins ? '願意花 40 守住' : '只看廣告、不花星幣')) +
    '　勝率 ' + Math.round(winRate * 100) + '%' +
    '　週末星幣 ' + avg('coins') +
    '　過關收入 ' + avg('earned') +
    '　守住支出 ' + avg('spent') +
    '　最高連勝 ' + avg('best') +
    '　斷線 ' + avg('breaks') +
    '　廣告守住 ' + avg('adSaves') +
    '　星幣守住 ' + avg('coinSaves') +
    '　勝 ' + avg('wins') + '　負 ' + avg('losses')
  );
  console.log('  局數分布 ' + share);
}

summarize(0.7, true);
summarize(0.7, false);
summarize(0.85, true);
summarize(0.85, false);
summarize(0.85, true, true);
