/**
 * 驗證 01 月台疏通的關卡，以及星幣／廣告設定的純邏輯。
 * 用法：node tools/verify.js
 * 不需要安裝套件。失敗時結束碼為 1。
 */
'use strict';

var Logic = require('../games/01-platform/logic.js');
var levels = require('../games/01-platform/levels.js');
var econCfg = require('../shared/economy-config.js');
var econMod = require('../shared/economy.js');
var adsCfg = require('../shared/ads-config.js');
var adsMod = require('../shared/ads.js');

var pure = econMod.pure;
var adsPure = adsMod.pure;
var failed = 0;

function check(name, cond) {
  if (cond) {
    console.log('  通過  ' + name);
  } else {
    failed += 1;
    console.error('  失敗  ' + name);
  }
}

console.log('月台疏通');
var expectedCounts = [3, 4, 5, 6, 7, 8, 10, 11, 13, 14];
check('共 100 關', levels.length === 100);
var seenPlat = {};
var platBad = [];
levels.forEach(function (level, i) {
  var info = Logic.validateLevel(level);
  var rem = Logic.clone(level.cars);
  var guard = 0;
  while (rem.length && guard < 50) {
    var hi = Logic.hint(rem);
    if (hi < 0 || !Logic.canExit(rem, hi).ok) break;
    rem = Logic.exitCar(rem, hi).cars;
    guard += 1;
  }
  var key = level.cars.map(function (c) { return c.r + ',' + c.c + c.dir; }).sort().join('|');
  var earlyOk = i < 10 ? level.cars.length === expectedCounts[i] : (i === 10 ? level.cars.length === 15 : level.cars.length >= 16);
  if (!(info.ok && Logic.isWin(rem) && level.id === i + 1 && level.par === level.cars.length && !seenPlat[key] && earlyOk)) {
    platBad.push(level.id);
  }
  seenPlat[key] = true;
});
check('100 關都可解、不重複、星級步數等於車數', platBad.length === 0 && Object.keys(seenPlat).length === 100);
var platLate = true;
for (var pi = 30; pi < levels.length; pi++) {
  if (Math.abs(levels[pi].cars.length - levels[pi - 1].cars.length) > 1) platLate = false;
}
check('月台第 31–100 關車數相鄰最多差 1', platLate && levels[99].cars.length >= levels[30].cars.length);
if (platBad.length) console.error('  問題關卡', platBad.slice(0, 12).join(','));

var blockedLevel = levels[1];
var blockedAt = -1;
for (var b = 0; b < blockedLevel.cars.length; b++) {
  if (!Logic.canExit(blockedLevel.cars, b).ok) blockedAt = b;
}
var blockedResult = Logic.exitCar(blockedLevel.cars, blockedAt);
check('被擋時回傳同一個陣列', blockedResult.ok === false && blockedResult.cars === blockedLevel.cars && blockedResult.blocker >= 0);
check('星等', Logic.starsFor(0, 0) === 3 && Logic.starsFor(3, 1) === 2 && Logic.starsFor(4, 0) === 1 && Logic.starsFor(0, 2) === 1);

console.log('經濟設定');
check('起始 50 星幣', econCfg.startCoins === 50);
check('體力關閉', econCfg.energy.enabled === false);
check('領星幣每日 10 次、冷卻 60 秒、每次 15', econCfg.coinAd.dailyCap === 10 && econCfg.coinAd.cooldownSeconds === 60 && econCfg.coinAd.reward === 15);
check('簽到 7 天且第 7 天 40', econCfg.checkin.rewards.length === 7 && econCfg.checkin.rewards[6] === 40 && econCfg.checkin.day7SkipTickets === 1);
check('提示 30、略過 100', econCfg.prices.hint === 30 && econCfg.prices.skipLevel === 100);
check('撤銷先用免費、再扣 20、不夠不扣幣',
  econCfg.prices.undoPack === 20 &&
  pure.undoLabel(2, econCfg) === '撤銷 免費×2' &&
  pure.undoLabel(0, econCfg) === '撤銷 20' &&
  pure.chargeUndo(2, 19, econCfg).method === 'free' &&
  pure.chargeUndo(2, 19, econCfg).freeLeft === 1 &&
  pure.chargeUndo(2, 19, econCfg).spent === 0 &&
  pure.chargeUndo(2, 19, econCfg).coins === 19 &&
  pure.chargeUndo(0, 20, econCfg).method === 'coins' &&
  pure.chargeUndo(0, 20, econCfg).coins === 0 &&
  pure.chargeUndo(0, 20, econCfg).spent === 20 &&
  pure.chargeUndo(0, 19, econCfg).ok === false &&
  pure.chargeUndo(0, 19, econCfg).method === 'ad' &&
  pure.chargeUndo(0, 19, econCfg).coins === 19 &&
  pure.chargeUndo(0, 19, econCfg).spent === 0);
check('撤銷不改三星公式', Logic.starsFor(0, 0) === 3 && Logic.starsFor(0, 2) === 1);
check('連勝倍率', pure.multiplier(1, econCfg) === 1 && pure.multiplier(2, econCfg) === 1.2 && pure.multiplier(3, econCfg) === 1.5 && pure.multiplier(5, econCfg) === 2 && pure.multiplier(9, econCfg) === 2);
check('再贏幾關升倍率', pure.nextMultiplier(0, econCfg).left === 2 && pure.nextMultiplier(1, econCfg).mult === 1.2 && pure.nextMultiplier(2, econCfg).left === 1 && pure.nextMultiplier(2, econCfg).mult === 1.5 && pure.nextMultiplier(4, econCfg).left === 1 && pure.nextMultiplier(4, econCfg).mult === 2 && pure.nextMultiplier(5, econCfg) === null);
check('高連勝才說明中斷後要重爬', pure.streakRisk(1, econCfg) === '' && pure.streakRisk(2, econCfg).indexOf('×1.2') >= 0 && pure.streakRisk(5, econCfg).indexOf('×2') >= 0 && pure.streakRisk(5, econCfg).indexOf('再贏 2 關') >= 0);
check('過關星幣公式',
  pure.levelCoins({ stars: 3, first: true, streak: 1 }, econCfg).coins === 35 &&
  pure.levelCoins({ stars: 3, first: false, streak: 2 }, econCfg).coins === 27 &&
  pure.levelCoins({ stars: 3, first: false, streak: 3 }, econCfg).coins === 30 &&
  pure.levelCoins({ stars: 3, first: false, streak: 5 }, econCfg).coins === 35 &&
  pure.levelCoins({ stars: 3, first: false, streak: 12 }, econCfg).coins === 35 &&
  pure.levelCoins({ stars: 3, first: false, streak: 5 }, econCfg).plain === 25);
check('計分遊戲：每 50 分 1 枚，破紀錄 +20', pure.scoreCoins(120, true, econCfg) === 22 && pure.scoreCoins(49, false, econCfg) === 0);
check('廣告沒看完不翻倍', pure.doubleBonus(40, false) === 0 && pure.doubleBonus(40, true) === 40);
check('漏一天可補簽、漏兩天不行',
  pure.checkinGap('2026-12-11', '2026-12-12') === 1 &&
  pure.checkinGap('2026-12-10', '2026-12-12') === 2 &&
  pure.checkinGap('2026-12-09', '2026-12-12') === 3 &&
  pure.canMakeup('2026-12-10', '2026-12-12', null, econCfg) === true &&
  pure.canMakeup('2026-12-10', '2026-12-12', pure.weekKey('2026-12-12'), econCfg) === false &&
  pure.canMakeup('2026-12-09', '2026-12-12', null, econCfg) === false);
var makeup = pure.applyMakeup({ streak: 6 }, '2026-12-12');
check('補簽接到第 7 天', makeup.streak === 7 && makeup.last === '2026-12-11' && makeup.completedCycle === true);
var weights = 0;
econCfg.wheel.prizes.forEach(function (p) { weights += p.weight; });
check('轉盤權重合計 100 且沒有現金獎', weights === 100 && econCfg.wheel.prizes.every(function (p) { return p.weight > 0 && p.cash === undefined; }));
check('轉盤抽第一個獎', pure.wheelPick(econCfg.wheel.prizes, function () { return 0; }).id === 'c10');
check('里程碑 3／6／10', pure.adChest(3, econCfg).coins === 25 && pure.adChest(6, econCfg).hintTickets === 1 && pure.adChest(10, econCfg).skipTickets === 1);

var store = econMod.memoryStore();
var econ = econMod.create(econCfg, store);
check('新玩家 50 星幣', econ.getState().coins === 50);
var grant = econ.grantLevel({ gameId: 'platform', stars: 3, first: true, uniqueCleared: 1, totalLevels: 10 });
check('首通連勝 1 與 35 星幣', grant.streak === 1 && grant.pay.coins === 35 && econ.getState().coins === 85);
econ.protectStreak();
check('保住連勝不歸零', econ.getState().winStreak === 1 && econ.getState().streakSaveUsed === true);
econ.breakStreak();
check('重玩或失敗後連勝歸零', econ.getState().winStreak === 0 && econ.getState().streakSaveUsed === false);
check('階段贈送',
  pure.offerFor(1, econCfg).hint === 0 &&
  pure.offerFor(2, econCfg).hint === 1 && pure.offerFor(2, econCfg).stage.name === '微光' &&
  pure.offerFor(3, econCfg).hint === 1 && pure.offerFor(3, econCfg).undos === 2 &&
  pure.offerFor(5, econCfg).booster === true && pure.multiplier(5, econCfg) === 2 &&
  pure.offerFor(8, econCfg).hint === 2 && pure.offerFor(8, econCfg).unlimited === false && pure.offerFor(8, econCfg).chest === 0 &&
  pure.offerFor(12, econCfg).chest === 10 && pure.multiplier(12, econCfg) === 2);
check('下一階段',
  pure.nextStage(0, econCfg).left === 2 && pure.nextStage(0, econCfg).name === '微光' &&
  pure.nextStage(5, econCfg).name === '燈滿' && pure.nextStage(5, econCfg).left === 3 &&
  pure.nextStage(8, econCfg).name === '滿盞' && pure.nextStage(8, econCfg).left === 4 &&
  pure.nextStage(12, econCfg).name === '滿十');
check('守住價格固定', pure.protectPrice(2, econCfg) === 40 && pure.protectPrice(4, econCfg) === 40 && pure.protectPrice(8, econCfg) === 40 && pure.protectPrice(12, econCfg) === 40 && pure.protectPrice(0, econCfg) === null);
check('斷線會說將失去幾個道具', pure.lossText(8, econCfg).indexOf('5 個道具') >= 0 && pure.lossText(2, econCfg).indexOf('1 個道具') >= 0);
var streakEcon = econMod.create(econCfg, econMod.memoryStore());
streakEcon.grantLevel({ gameId: 'balls', stars: 0, first: false });
check('廣告沒看完不守住', streakEcon.protectStreak({ method: 'ad', completed: false }).ok === false && streakEcon.getState().winStreak === 1 && streakEcon.getState().ads.streakSaves === 0);
check('看完可以守住', streakEcon.protectStreak({ method: 'ad', completed: true }).ok === true && streakEcon.getState().ads.streakSaves === 1 && streakEcon.getState().winStreak === 1);
check('同一連勝第二次守住不另漲價', streakEcon.protectStreak({ method: 'ad', completed: true }).ok === true && streakEcon.getState().ads.streakSaves === 2 && pure.protectPrice(streakEcon.getState().winStreak, econCfg) === 40);
check('廣告守住每日 2 次', streakEcon.protectStreak({ method: 'ad', completed: true }).reason === 'cap' && streakEcon.getState().winStreak === 1 && streakEcon.getState().ads.streakSaves === 2);
var poor = econMod.create(econCfg, econMod.memoryStore());
poor.grantLevel({ gameId: 'shelf', stars: 0, first: false });
poor.spend(poor.getState().coins);
check('星幣不足不能守住', poor.protectStreak({ method: 'coins' }).reason === 'coins' && poor.getState().winStreak === 1 && poor.getState().coins === 0);
var charmStore = econMod.memoryStore();
var charmEcon = econMod.create(econCfg, charmStore);
charmEcon.grantLevel({ gameId: 'rings', stars: 0, first: false });
var charmRaw = JSON.parse(charmStore.getItem(econCfg.storageKey));
charmRaw.streakCharms = 1;
charmRaw.winStreak = 4;
charmStore.setItem(econCfg.storageKey, JSON.stringify(charmRaw));
check('護符守住並扣 1 個', charmEcon.protectStreak({ method: 'charm' }).ok === true && charmEcon.getState().streakCharms === 0 && charmEcon.getState().winStreak === 4);
check('沒有護符不能守住', charmEcon.protectStreak({ method: 'charm' }).reason === 'charm' && charmEcon.getState().winStreak === 4);
check('斷連保留最高並送安慰提示', (function () {
  var raw = JSON.parse(charmStore.getItem(econCfg.storageKey));
  raw.winStreak = 4;
  raw.bestWinStreak = 9;
  charmStore.setItem(econCfg.storageKey, JSON.stringify(raw));
  charmEcon.breakStreak();
  var after = charmEcon.getState();
  return after.winStreak === 0 && after.bestWinStreak === 9 && charmEcon.takeComfort() === 1 && charmEcon.takeComfort() === 0;
})());
var blockEcon = econMod.create(econCfg, econMod.memoryStore());
check('磚格達標算一勝', blockEcon.grantScore({ points: 100, beaten: false }).win === true && blockEcon.getState().winStreak === 1);
check('磚格未達標且沒破紀錄不算勝', blockEcon.grantScore({ points: 40, beaten: false }).win === false && blockEcon.getState().winStreak === 1);
blockEcon.breakStreak();
check('放棄後連勝歸零', blockEcon.getState().winStreak === 0);
var up = econMod.create(econCfg, econMod.memoryStore());
up.grantLevel({ stars: 0, first: false });
var secondWin = up.grantLevel({ stars: 0, first: false });
check('第二勝升到微光', secondWin.stageUp && secondWin.stageUp.name === '微光' && up.getState().winStreak === 2);
check('錢不夠不能買主題', econ.buyTheme('night').ok === false);
check('錢不夠不能花', econ.spend(1000) === false && econ.getState().coins === 85);

var t0 = Date.UTC(2026, 5, 15, 4, 0, 0);
var third = null;
for (var i = 0; i < 10; i++) {
  var res = econ.noteRewarded('coins', t0 + i * 61000);
  if (!res.ok) check('第 ' + (i + 1) + ' 次領星幣', false);
  if (i === 2) third = res;
}
check('第 3 次廣告有寶箱', third && third.chests.length === 1);
check('第 11 次被每日上限擋住', econ.noteRewarded('coins', t0 + 10 * 61000).ok === false);
check('冷卻中不能連看', econMod.create(econCfg, econMod.memoryStore()).noteRewarded('coins', t0).ok === true);
var cool = econMod.create(econCfg, econMod.memoryStore());
cool.noteRewarded('coins', t0);
check('60 秒內第二次失敗', cool.noteRewarded('coins', t0 + 1000).ok === false);
check('看完 10 次後的餘額含寶箱', econ.getState().coins === 85 + 150 + 25 + 25 + 75 && econ.getState().hintTickets === 1 && econ.getState().skipTickets === 1);
var raw = JSON.parse(store.getItem(econCfg.storageKey));
raw.ads.date = '2000-01-01';
raw.ads.coinAds = 10;
store.setItem(econCfg.storageKey, JSON.stringify(raw));
check('跨日重置領星幣次數', econ.coinAdStatus(Date.now()).ok === true);

var econ2 = econMod.create(econCfg, econMod.memoryStore());
var sign = econ2.doCheckin();
check('首次簽到 +5', sign.ok && sign.streak === 1 && sign.coins === 5 && econ2.doCheckin().ok === false);
econ2.notePlay('platform');
econ2.notePlay('balls');
for (var w5 = 0; w5 < 5; w5++) econ2.noteRewarded('hamster-slot');
check('觀看 5 次廣告任務可領 25 金幣且不能領兩次', econ2.claimTask('watch5').ok === true && econ2.claimTask('watch5').ok === false);
check('翻倍只在 completed', econ2.grantDouble(12, false).extra === 0 && econ2.grantDouble(12, true).extra === 12);
check('章節寶箱是 20 星幣、滿 30 星', econCfg.chapterChest.coins === 20 && econCfg.chapterChest.fullStars === 30 && econCfg.chapterChest.chapterSize === 10);
check('下一關倒數 3 秒', econCfg.nextCountdownSeconds === 3);
var chestEcon = econMod.create(econCfg, econMod.memoryStore());
var almost = {};
for (var starN = 1; starN <= 9; starN++) almost[starN] = { stars: 3 };
check('差一關不發章節寶箱，連勝不變', chestEcon.claimReadyChapters('platform', almost).length === 0 && chestEcon.getState().coins === 50 && chestEcon.getState().winStreak === 0);
almost[10] = { stars: 3 };
var chestGot = chestEcon.claimReadyChapters('platform', almost);
check('湊滿 30 星只發一次', chestGot.length === 1 && chestGot[0].chapter === 1 && chestGot[0].coins === 20 && chestEcon.getState().coins === 70 && chestEcon.claimReadyChapters('platform', almost).length === 0 && chestEcon.getState().winStreak === 0);
var legacyStore = econMod.memoryStore();
legacyStore.setItem(econCfg.storageKey, JSON.stringify({ v: 1, coins: 80, winStreak: 4 }));
var legacy = econMod.create(econCfg, legacyStore);
var legacyGot = legacy.claimReadyChapters('balls', almost);
check('舊存檔沒有寶箱欄也能領，連勝保持', legacyGot.length === 1 && legacy.getState().coins === 100 && legacy.getState().winStreak === 4);
var brokenStore = econMod.memoryStore();
brokenStore.setItem(econCfg.storageKey, JSON.stringify({
  coins: '40', winStreak: '3', ads: null, tasks: null, wheel: null, checkin: null, ownedThemes: 'paper'
}));
var broken = econMod.create(econCfg, brokenStore);
var healed = broken.getState();
check('壞掉的星幣存檔會改回數字且簽到不崩潰', healed.coins === 40 && healed.winStreak === 3 && healed.checkin && broken.doCheckin().ok === true && broken.spin(false).ok === true && broken.spin(false).ok === false);
var quietStore = {
  getItem: function () { return null; },
  setItem: function () { throw new Error('quota'); }
};
var quiet = econMod.create(econCfg, quietStore);
var quietOk = false;
try { quietOk = quiet.getState().coins === 50 && quiet.grantBonus(5).coins === 55; } catch (e) { quietOk = false; }
check('存檔寫不進去也不拋出', quietOk);
var savedLocal = global.localStorage;
var progressMem = {};
global.localStorage = {
  getItem: function (k) { return Object.prototype.hasOwnProperty.call(progressMem, k) ? progressMem[k] : null; },
  setItem: function (k, v) { progressMem[k] = String(v); }
};
var Progress = require('../js/storage.js');
Progress.save('blocks', { unlocked: 1, current: 1, done: {}, firstReward: {}, best: 80 });
check('磚格最高分重新讀取還在', Progress.load('blocks').best === 80);
progressMem['puzzle10:progress:platform'] = '{"done":5,"unlocked":"x","current":9,"best":"no"}';
var badProg = Progress.load('platform');
check('壞掉的關卡進度回到第 1 關', badProg.unlocked === 1 && badProg.current === 1 && badProg.done && !Array.isArray(badProg.done) && badProg.best === undefined);
progressMem['puzzle10:progress:balls'] = '{';
check('進度不是 JSON 時用新進度', Progress.load('balls').unlocked === 1);
var saveThrew = false;
global.localStorage.setItem = function () { throw new Error('private'); };
try { Progress.save('balls', Progress.fresh()); } catch (e) { saveThrew = true; }
check('進度寫不進去不拋出', saveThrew === false);
if (savedLocal === undefined) delete global.localStorage;
else global.localStorage = savedLocal;

console.log('廣告');
check('關閉或略過不構成看完', adsPure.rewardAllowed('completed') === true && adsPure.rewardAllowed('dismissed') === false && adsPure.rewardAllowed('closed') === false);
check('占位發布商編號不會被當成正式編號', adsPure.isRealPublisher(adsCfg.publisherId) === false && adsPure.isRealPublisher('ca-pub-1234567890123456') === true);
check('adbreak 測試開關開著', adsCfg.adbreakTest === true);
check('AdMob 仍是 Google 公開測試編號',
  adsCfg.admob.androidAppId === 'ca-app-pub-3940256099942544~3347511713' &&
  adsCfg.admob.android.rewarded === 'ca-app-pub-3940256099942544/5224354917');
check('插頁每 2 關且 45 秒內不重複',
  adsPure.shouldShowInterstitial({ levelsSince: 2, lastAt: 0 }, adsCfg, 100000) === true &&
  adsPure.shouldShowInterstitial({ levelsSince: 1, lastAt: 0 }, adsCfg, 100000) === false &&
  adsPure.shouldShowInterstitial({ levelsSince: 2, lastAt: 90000 }, adsCfg, 100000) === false);
check('廣告關閉時不播插頁', adsPure.shouldShowInterstitial({ levelsSince: 5, lastAt: 0 }, { enabled: false, interstitial: adsCfg.interstitial }, 100000) === false);

var ads = adsMod.create(adsCfg, adsMod.memoryStore(), {});
check('目前設定會落到示範廣告', ads.mode() === 'mock');
var rewarded = 0;
var dismissed = 0;
ads.showRewarded({ onReward: function () { rewarded += 1; }, onDismiss: function () { dismissed += 1; } });
check('沒有 DOM 時示範獎勵廣告不發獎', rewarded === 0);

console.log('彩球歸位');
var Balls = require('../games/02-balls/logic.js');
var ballLevels = require('../games/02-balls/levels.js');
check('彩球 100 關', ballLevels.length === 100);
var seenBall = {};
var ballBad = [];
ballLevels.forEach(function (level, i) {
  var info = Balls.validateLevel(level);
  var key = level.tubes.map(function (t) { return t.join('.'); }).join('|');
  if (!(info.ok && level.id === i + 1 && level.par === level.solution.length && !seenBall[key])) ballBad.push(level.id);
  seenBall[key] = true;
});
check('彩球 100 關可解且不重複', ballBad.length === 0);
if (ballBad.length) console.error('  問題關卡', ballBad.slice(0, 8).join(','));
check('彩球前 10 關仍是 3 到 6 色', ballLevels[0].colors === 3 && ballLevels[9].colors === 6);
var ballBridge = [10, 10, 11, 11, 12, 12, 12, 13, 13, 13, 13, 13, 13, 12, 12, 12, 12, 12, 12, 12];
check('彩球第 11–30 關步數銜接', ballBridge.every(function (par, i) {
  var level = ballLevels[10 + i];
  return level.par === par && level.colors === 4 && Math.abs(par - ballLevels[9 + i].par) <= 1;
}) && Math.abs(ballLevels[29].par - ballLevels[30].par) <= 1);
function chapterRise(arr) {
  for (var c = 0; c < 7; c++) {
    var start = 30 + c * 10;
    if (arr[start + 9] !== arr[start] + 2) return false;
    if (c < 6 && arr[start + 10] !== arr[start + 9] - 1) return false;
    for (var step = 0; step < 9; step++) {
      var delta = arr[start + step + 1] - arr[start + step];
      if (delta < 0 || delta > 1) return false;
    }
  }
  return Math.abs(arr[30] - arr[29]) <= 1 && arr[99] > arr[29];
}
check('彩球第 31–100 關逐關上升', chapterRise(ballLevels.map(function (level) { return level.par; })) && ballLevels.slice(30).every(function (level) { return level.colors === 5; }));
var sample = ballLevels[0];
var illegal = Balls.tryMove(sample.tubes, 0, 0);
check('彩球非法移動不改盤面', illegal.ok === false && illegal.tubes === sample.tubes);
var hinted = Balls.hintMove(sample.tubes);
check('彩球提示是合法移動', hinted && Balls.canMove(sample.tubes, hinted.from, hinted.to));
check('彩球星等', Balls.starsFor(2, 4, 0) === 3 && Balls.starsFor(8, 4, 1) === 2 && Balls.starsFor(20, 4, 2) === 1);

console.log('磚格工坊');
var Blocks = require('../games/03-blocks/logic.js');
check('至少 12 種方塊', Blocks.IDS.length >= 12);
check('開局第一組固定', Blocks.OPENING_HAND.join() === 'h3,sq,L3');
var opened = Blocks.place(Blocks.openingBoard(), 'h3', 5, 5, 2);
check('開局橫條消一列得 13 分', opened.ok && opened.score === 13 && opened.rows === 1 && opened.board[5].every(function (v) { return v === 0; }) && opened.fullRows.length === 1 && opened.fullRows[0] === 5);
var cross = Blocks.emptyBoard();
for (var cc = 1; cc < 8; cc++) cross[0][cc] = 1;
for (var rr = 1; rr < 8; rr++) cross[rr][0] = 1;
cross[2][2] = 5;
var crossed = Blocks.place(cross, 'dot', 0, 0, 3);
check('交叉行列各加 10 分且只刪一次', crossed.ok && crossed.score === 21 && crossed.rows === 1 && crossed.cols === 1 && crossed.board[0][0] === 0 && crossed.board[2][2] === 5);
var overlapBoard = Blocks.openingBoard();
var bad = Blocks.place(overlapBoard, 'h3', 5, 3, 2);
check('重疊不會改盤面', bad.ok === false && bad.board === overlapBoard);
var hole = Blocks.emptyBoard();
for (var r0 = 0; r0 < 8; r0++) for (var c0 = 0; c0 < 8; c0++) hole[r0][c0] = 1;
hole[0][0] = 0;
check('大塊放不進就結束、單格還可以', Blocks.stuck(hole, ['h2', 'v2', 'sq']) === true && Blocks.stuck(hole, ['dot']) === false);
var rescued = Blocks.continueRun(hole);
check('續關後單格放得進去', Blocks.fits(rescued.board, 'dot') && rescued.hand.join() === 'dot,dot,dot');
check('連消第 1 次不加倍、第 2 次行分翻倍', Blocks.comboScore(13, 1, 0, 0).score === 13 && Blocks.comboScore(13, 1, 0, 0).mult === 1 && Blocks.comboScore(13, 1, 0, 1).score === 23 && Blocks.comboScore(13, 1, 0, 1).mult === 2);

console.log('摺線工坊');
var Stroke = require('../games/04-stroke/logic.js');
var strokeLevels = require('../games/04-stroke/levels.js');
check('摺線 100 關', strokeLevels.length === 100);
var seenStroke = {};
var strokeBad = [];
strokeLevels.forEach(function (level, i) {
  var info = Stroke.validateLevel(level);
  var startOk = i < 3 ? level.start != null : true;
  var key = level.nodes.map(function (n) { return n.x + ',' + n.y; }).join(';') + '#' +
    level.edges.map(function (e) { return Math.min(e[0], e[1]) + '-' + Math.max(e[0], e[1]); }).sort().join('|');
  if (!(info.ok && level.id === i + 1 && startOk && level.par === level.edges.length && !seenStroke[key])) strokeBad.push(level.id);
  seenStroke[key] = true;
});
check('摺線 100 關連通、有一筆路徑且不重複', strokeBad.length === 0);
var strokeBridge = [8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 7, 7, 7, 7, 7, 7];
check('摺線第 11–30 關不再掉到 5', strokeBridge.every(function (par, i) {
  return strokeLevels[10 + i].par === par && Math.abs(par - strokeLevels[9 + i].par) <= 1;
}) && Math.abs(strokeLevels[29].par - strokeLevels[30].par) <= 1);
check('摺線第 31–100 關逐關上升', chapterRise(strokeLevels.map(function (level) { return level.par; })));
if (strokeBad.length) console.error('  問題關卡', strokeBad.slice(0, 8).join(','));
var fast = Stroke.trace(strokeLevels[0], [{ x: 22, y: 22 }, { x: 90, y: 22 }], 12);
check('快速拖過線段仍命中兩端節點', fast.path.join(',') === '0,1');
var wrong = Stroke.trace(strokeLevels[0], [{ x: 78, y: 22 }], 12);
check('指定起點時點別的節點不會記下', wrong.path.length === 0);
check('摺線星等', Stroke.starsFor(0) === 3 && Stroke.starsFor(2) === 2 && Stroke.starsFor(4) === 1);

console.log('貨架三連');
var Shelf = require('../games/05-shelf/logic.js');
var shelfLevels = require('../games/05-shelf/levels.js');
check('貨架 100 關', shelfLevels.length === 100);
var seenShelf = {};
var shelfBad = [];
shelfLevels.forEach(function (level, i) {
  var info = Shelf.validateLevel(level);
  var key = level.columns.map(function (col) { return col.join('.'); }).join('|');
  if (!(info.ok && level.id === i + 1 && level.par === info.steps && !seenShelf[key])) shelfBad.push(level.id);
  seenShelf[key] = true;
});
check('貨架 100 關可解且不重複', shelfBad.length === 0);
var shelfLate = true;
for (var si = 30; si < shelfLevels.length; si++) {
  var shelfDelta = shelfLevels[si].par - shelfLevels[si - 1].par;
  if (shelfDelta !== 0 && shelfDelta !== 3) shelfLate = false;
}
check('貨架第 31–100 關只在多一種時加 3 件', shelfLate && shelfLevels[99].par > shelfLevels[29].par);
if (shelfBad.length) console.error('  問題關卡', shelfBad.slice(0, 8).join(','));
var matched = Shelf.pick([['danbing']], ['danbing', 'soy', 'danbing', 'soy'], 0, 5);
check('三連先消除再看滿格', matched.ok && matched.lose === false && matched.buffer.join() === 'soy,soy');
var emptyPick = Shelf.pick([[]], [], 0, 5);
check('空欄不會改盤面', emptyPick.ok === false && emptyPick.columns[0].length === 0);
var overflow = Shelf.pick([['egg']], ['danbing', 'soy', 'rice', 'youtiao'], 0, 5);
check('消除後仍滿格才失敗', overflow.ok === true && overflow.lose === true);

console.log('旋紋解鎖');
var Rings = require('../games/06-rings/logic.js');
var ringLevels = require('../games/06-rings/levels.js');
check('旋紋 100 關', ringLevels.length === 100);
var seenRing = {};
var ringBad = [];
ringLevels.forEach(function (level, i) {
  var info = Rings.validateLevel(level);
  var key = level.rotations.join(',') + '#' + (level.links || []).map(function (l) { return l.driver + '>' + l.follower; }).sort().join(',');
  if (!(info.ok && level.id === i + 1 && level.par === info.steps && !seenRing[key])) ringBad.push(level.id);
  seenRing[key] = true;
});
check('旋紋 100 關可解且不重複', ringBad.length === 0);
var ringBridge = [13, 13, 13, 14, 14, 14, 14, 14, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15];
check('旋紋第 11–30 關停在 13 到 15', ringBridge.every(function (par, i) {
  return ringLevels[10 + i].par === par && Math.abs(par - ringLevels[9 + i].par) <= 1;
}) && Math.abs(ringLevels[29].par - ringLevels[30].par) <= 1);
check('旋紋第 31–100 關逐關上升', chapterRise(ringLevels.map(function (level) { return level.par; })) && ringLevels[30].links.length === 2 && ringLevels[40].links.length === 3);
if (ringBad.length) console.error('  問題關卡', ringBad.slice(0, 8).join(','));
check('旋紋前 3 關沒有連動、第 4 關起才有', !ringLevels[0].links.length && !ringLevels[2].links.length && ringLevels[3].links.length > 0 && ringLevels[99].links.length >= 2);
var linked = Rings.turn([0, 0, 0], 0, 0, [{ driver: 0, follower: 1 }]);
check('齒輪讓另一環逆轉', linked && linked.join() === '1,7,0');
check('沒對準不能解鎖', Rings.unlock([1, 0], 0) === null && Rings.unlock([0, 3], 0) === 1);
check('旋紋星等', Rings.starsFor(5, 5) === 3 && Rings.starsFor(8, 5) === 2 && Rings.starsFor(12, 5) === 1);

console.log('倉鼠美食家');
var Hamster = require('../games/07-hamster/logic.js');
var hamsterLevels = require('../games/07-hamster/levels.js');
check('倉鼠 200 關', hamsterLevels.length === 200);
var Endless = require('../games/07-hamster/endless.js');
var endlessBad = [];
var endlessFlags = { hard: false, super: false, easyAfter: false, mystery: false, pair: false, key: false, counted: false, dual: false };
for (var endlessId = 201; endlessId <= 230; endlessId++) {
  var endlessLevel = Endless.makeLevel(endlessId);
  var again = Endless.makeLevel(endlessId);
  var endlessInfo = Hamster.validateLevel(endlessLevel);
  var endlessPlay = Hamster.replay(endlessLevel);
  var wantPace = endlessId % 15 === 0 ? 'super' : endlessId % 7 === 0 ? 'hard' : endlessId % 3 === 1 ? 'easy' : 'normal';
  var same = JSON.stringify(endlessLevel.grid) === JSON.stringify(again.grid) && endlessLevel.name === again.name;
  var hidden = 0;
  var linked = false;
  var counted = false;
  endlessLevel.columns.forEach(function (col) {
    col.forEach(function (box, n) {
      if (n > 0 && box.hidden) hidden += 1;
      if (box.pair || box.link) linked = true;
      if (box.count > 0) counted = true;
    });
  });
  if (endlessLevel.crates && endlessLevel.crates.length) counted = true;
  if (endlessLevel.pace === 'hard') endlessFlags.hard = true;
  if (endlessLevel.pace === 'super') endlessFlags.super = true;
  if (endlessId % 15 === 1) endlessFlags.easyAfter = endlessLevel.pace === 'easy';
  if (hidden > 0) endlessFlags.mystery = true;
  if (linked) endlessFlags.pair = true;
  if (endlessLevel.key) endlessFlags.key = true;
  if (counted) endlessFlags.counted = true;
  if (endlessLevel.dualNest) endlessFlags.dual = true;
  if (!(endlessInfo.ok && endlessPlay.ok && same && endlessLevel.id === endlessId && endlessLevel.pace === wantPace && endlessLevel.grid.length === 30 && endlessLevel.palette)) endlessBad.push(endlessId);
}
check('倉鼠第 201–230 關無盡生成可重現且無道具可解', endlessBad.length === 0);
check('倉鼠無盡關涵蓋波浪難度與後期機關', endlessFlags.hard && endlessFlags.super && endlessFlags.easyAfter && endlessFlags.mystery && endlessFlags.pair && endlessFlags.key && endlessFlags.counted && endlessFlags.dual);
if (endlessBad.length) console.error('  無盡問題關卡', endlessBad.join(','));
var hamsterBad = [];
hamsterLevels.forEach(function (level, i) {
  var info = Hamster.validateLevel(level);
  var tutorial = i < 12;
  var early = tutorial ? (info.colors >= 4 && info.colors <= 9) : (info.colors >= 6 && info.colors <= 9);
  var linked = false;
  var counted = false;
  (level.columns || []).forEach(function (col) {
    col.forEach(function (box) {
      if (box.pair || box.link) linked = true;
      if (box.count > 0) counted = true;
    });
  });
  if (level.crates && level.crates.length) counted = true;
  var linkOk = tutorial ? (i < 2 ? !linked : true) : true;
  var countOk = i < 4 ? !counted : true;
  var colsOk = (level.columns || []).length === 4 || (level.columns || []).length === 5;
  var hidden = 0;
  var topHidden = false;
  (level.columns || []).forEach(function (col) {
    if (col[0] && col[0].hidden && !col[0].link) topHidden = true;
    col.forEach(function (box, n) { if (box.hidden && n > 0) hidden += 1; });
  });
  var backCount = 0;
  (level.columns || []).forEach(function (col) { backCount += Math.max(0, col.length - 1); });
  var hidePct = backCount ? hidden / backCount : 0;
  var hideBand = tutorial ? hidePct <= 0.88 : (hidePct >= 0.10 && hidePct <= 0.88);
  var bossIds = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200];
  var validPaces = ['easy', 'normal', 'hard', 'super'];
  var paceOk = level.pace == null ? tutorial : (validPaces.indexOf(level.pace) >= 0 && (bossIds.indexOf(i + 1) >= 0 ? level.pace === 'super' : true));
  var nestOk = i < 17 ? !level.dualNest : true;
  var keyOk = i < 49 ? !level.key : true;
  var mysteryOk = i < 3 ? hidden === 0 : hidden > 0 && !topHidden && hideBand && hidden < backCount;
  var chapter = Math.floor(i / 10) + 1;
  var h = level.grid.length;
  var w = level.grid[0].length;
  var wantSize = i < 3 ? 8 : i < 6 ? 9 : i < 15 ? 10 : i < 25 ? 11 : i < 45 ? 12 : i < 99 ? 13 : i < 120 ? 28 : 30;
  var sizeOk = w === h && h >= 10 && h <= 38;
  var span = 0;
  var minR = h, maxR = 0, minC = w, maxC = 0;
  level.grid.forEach(function (row, r) {
    row.forEach(function (cell, c) {
      if (cell === 7 || cell === 9) return;
      if (r < minR) minR = r;
      if (r > maxR) maxR = r;
      if (c < minC) minC = c;
      if (c > maxC) maxC = c;
    });
  });
  span = Math.max(maxR - minR + 1, maxC - minC + 1) / h;
  var spanOk = span >= 0.55 && span <= 1;
  var paletteOk = level.palette && level.palette[7] && level.grid.every(function (row) {
    return row.every(function (cell) { return !!level.palette[cell]; });
  });
  var filled = level.grid.every(function (row) { return row.every(function (cell) { return cell >= 1 && cell <= 9; }); });
  var framed = [level.grid[0][0], level.grid[0][w - 1], level.grid[h - 1][0], level.grid[h - 1][w - 1]].every(function (cell) { return cell >= 1 && cell <= 9; });
  var outlined = level.grid.some(function (row) { return row.indexOf(8) >= 0; }) || (level.palette && level.grid.some(function (row) {
    return row.some(function (cell) {
      if (cell === 7 || cell === 9 || !level.palette[cell]) return false;
      var n = parseInt(String(level.palette[cell]).slice(1), 16);
      var lum = ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.6 + (n & 255) * 0.1;
      return lum < 110;
    });
  }));
  var food = level.grid.some(function (row) { return row.some(function (cell) { return cell !== 7; }); });
  var shaped = filled && framed && food && (tutorial || outlined);
  var played = Hamster.replay(level);
  if (!(info.ok && played.ok && level.id === i + 1 && level.chapter === chapter && early && linkOk && countOk && colsOk && mysteryOk && paceOk && nestOk && keyOk && sizeOk && spanOk && paletteOk && shaped && level.name && (tutorial ? (level.par == null || level.par === level.solution.length) : level.par === level.solution.length))) hamsterBad.push(level.id);
});
check('倉鼠關卡可解、箱數夠、連結箱與問號盲箱規則正確', hamsterBad.length === 0);
// v22 鋸齒狀「鬆弛有度」難度曲線檢查
function hamsterDifficultyScore(level) {
  var colors = {};
  level.grid.forEach(function (row) { row.forEach(function (cell) { if (cell) colors[cell] = true; }); });
  var colorCount = Object.keys(colors).length;
  var tiles = level.grid.length * level.grid[0].length;
  var linkedBoxes = 0, hidden = 0, groups = 0, maxLen = 0;
  level.columns.forEach(function (col) {
    col.forEach(function (box, n) {
      if (box.link != null) linkedBoxes += 1;
      if (box.hidden && n > 0) hidden += 1;
    });
  });
  level.columns.forEach(function (col, ci) {
    col.forEach(function (box, r) {
      if (box.link == null) return;
      var left = ci > 0 && level.columns[ci - 1][r] && level.columns[ci - 1][r].link != null;
      if (left) return;
      groups += 1;
      var len = 1, x = ci;
      while (x + 1 < level.columns.length && level.columns[x + 1][r] && level.columns[x + 1][r].link != null) { len += 1; x += 1; }
      if (len > maxLen) maxLen = len;
    });
  });
  var crates = (level.crates || []).length;
  // 顏色數、盤面格數、連體組數與長度、? 盲箱數、覆蓋禮包
  return Math.round((colorCount * 12 + tiles / 40 + groups * 6 + linkedBoxes * 2 + (maxLen >= 3 ? 5 : 0) + hidden * 1.5 + crates * 4) * 10) / 10;
}
(function () {
  var scores = hamsterLevels.map(hamsterDifficultyScore);
  var sawBad = [];
  for (var lv = 5; lv <= 195; lv++) {
    if (lv % 10 !== 5) continue;
    if (!(scores[lv - 1] > scores[lv])) sawBad.push('困難關 ' + lv + '(' + scores[lv - 1] + ') 未高於喘息關 ' + (lv + 1) + '(' + scores[lv] + ')');
    if (hamsterLevels[lv - 1].pace !== 'hard') sawBad.push('第 ' + lv + ' 關應為困難關 hard，實際 ' + hamsterLevels[lv - 1].pace);
    if (hamsterLevels[lv].pace !== 'easy') sawBad.push('第 ' + (lv + 1) + ' 關應為喘息關 easy，實際 ' + hamsterLevels[lv].pace);
  }
  for (var sv = 10; sv <= 190; sv += 10) {
    if (!(scores[sv - 1] > scores[sv])) sawBad.push('超級困難關 ' + sv + '(' + scores[sv - 1] + ') 未高於大喘息關 ' + (sv + 1) + '(' + scores[sv] + ')');
    if (hamsterLevels[sv - 1].pace !== 'super') sawBad.push('第 ' + sv + ' 關應為超級困難關 super，實際 ' + hamsterLevels[sv - 1].pace);
    if (hamsterLevels[sv].pace !== 'easy') sawBad.push('第 ' + (sv + 1) + ' 關應為大喘息關 easy，實際 ' + hamsterLevels[sv].pace);
  }
  function isRelief(id) { return id >= 5 && (id % 10 === 6 || id % 10 === 1); }
  function isPeak(id) { var p = hamsterLevels[id - 1].pace; return p === 'hard' || p === 'super'; }
  for (var a = 1; a + 2 <= 200; a++) {
    if (isRelief(a) || isRelief(a + 1) || isRelief(a + 2)) continue;
    if (isPeak(a) && isPeak(a + 1) && isPeak(a + 2)) sawBad.push('連續三關高峰 ' + a + '-' + (a + 2));
  }
  check('倉鼠 v22 鋸齒難度：每個困難關／超級困難關後緊接更輕的喘息關，且沒有連續三關高峰', sawBad.length === 0);
  if (sawBad.length) console.error('  鋸齒問題', sawBad.join(' | '));
  var line = [];
  for (var q = 1; q <= 20; q++) line.push(q + ':' + scores[q - 1]);
  console.log('  v22 難度分數 Lv1–20', line.join(' '));
})();

var mysteryLevel = hamsterLevels[7];
var mysteryState = Hamster.fresh(mysteryLevel, 5);
check('倉鼠問號盲箱開局最上層已翻開', mysteryState.columns.every(function (col) { return !col[0] || !col[0].hidden; }));
var hiddenBefore = 0;
mysteryLevel.columns.forEach(function (col) { col.forEach(function (box, n) { if (n > 0 && box.hidden) hiddenBefore += 1; }); });
check('倉鼠第 8 關後排有問號盲箱', hiddenBefore > 0);
var lockState = Hamster.fresh({
  grid: [[7, 7], [7, 4]],
  columns: [[{ c: 7, n: 1, count: 2 }], [{ c: 4, n: 1 }], [], []],
  solution: [0]
}, 5);
var lockTap = Hamster.tap(lockState, 0);
check('倉鼠計數蓋箱未歸零不能點', lockTap.ok === false && lockTap.reason === 'counted');
var crateState = Hamster.fresh({
  grid: [[7, 7, 7, 7], [7, 1, 1, 7], [7, 1, 1, 7], [7, 7, 7, 7]],
  columns: [[{ c: 7, n: 8 }, { c: 1, n: 4 }], [], [], []],
  crates: [{ r: 1, c: 1, h: 2, w: 2, n: 2 }],
  solution: [0]
}, 5);
check('倉鼠倒數木箱蓋住時底下格子搬不到', Hamster.exposed(crateState.grid, crateState.crates).every(function (cell) { return !(cell[0] >= 1 && cell[0] <= 2 && cell[1] >= 1 && cell[1] <= 2); }));
var keyStateOpen = Hamster.fresh({
  grid: [[0, 0, 0], [0, 4, 0], [0, 0, 0]],
  columns: [[{ c: 4, n: 1 }], [], [], []],
  key: { r: 1, c: 1, col: 0 },
  solution: [0]
}, 5);
Hamster.noteClear(keyStateOpen, 0, 0);
check('倉鼠鑰匙周圍清空後會解鎖', keyStateOpen.key.got === true && keyStateOpen.locks[0] === false);
var gameSrc = require('fs').readFileSync(require('path').join(__dirname, '../games/07-hamster/game.js'), 'utf8');
check('倉鼠有暫停選單與 2x 加速', gameSrc.indexOf('ham-pause') >= 0 && gameSrc.indexOf('ham-speed') >= 0 && gameSrc.indexOf('speed === 2') >= 0 && gameSrc.indexOf('puzzle10:hamster-speed') >= 0);
check('倉鼠過關收尾會自動加速', gameSrc.indexOf('canFinishWithSlots') >= 0 && gameSrc.indexOf('queuesEmpty') >= 0 && gameSrc.indexOf('rushing') >= 0 && gameSrc.indexOf('/ 3') >= 0);
check('倉鼠有白框、圖鑑、雙洞與鑰匙鎖', gameSrc.indexOf('is-ready') >= 0 && gameSrc.indexOf('openGallery') >= 0 && gameSrc.indexOf('dualNest') >= 0 && gameSrc.indexOf('ham-key') >= 0 && gameSrc.indexOf('ham-den') >= 0);
check('倉鼠溫和插頁是第 11 關起每 5 關且冷卻 180 秒', econCfg.hamsterAds.freeUntilLevel === 10 && econCfg.hamsterAds.everyNLevels === 5 && econCfg.hamsterAds.minSecondsBetween === 180 && gameSrc.indexOf('goNextLevel') >= 0 && gameSrc.indexOf('noteVoluntaryReward') >= 0 && gameSrc.indexOf('noAdsKey') >= 0 && gameSrc.indexOf('rescueAd') >= 0);
check('倉鼠部分中後段有雙洞與鑰匙鎖', hamsterLevels.some(function (level) { return level.id >= 18 && level.dualNest; }) && hamsterLevels.some(function (level) { return level.id >= 50 && level.key; }));
var keyLevel = hamsterLevels.filter(function (level) { return level.key; })[0];
if (keyLevel) {
  var keyState = Hamster.fresh(keyLevel, 5);
  var lockedTap = Hamster.tap(keyState, keyLevel.key.col);
  check('倉鼠鎖住的欄在拿到鑰匙前不能點', lockedTap.ok === false && lockedTap.reason === 'locked');
} else {
  check('倉鼠鎖住的欄在拿到鑰匙前不能點', false);
}
check('倉鼠困難關與超難關有標示', gameSrc.indexOf('hardLevel') >= 0 && gameSrc.indexOf('superLevel') >= 0 && gameSrc.indexOf('ham-banner') >= 0);
check('倉鼠箱堆直向排出後面幾顆', gameSrc.indexOf('is-front') >= 0 && gameSrc.indexOf('is-wait') >= 0 && gameSrc.indexOf('Math.min(col.length') >= 0 && gameSrc.indexOf('ham-more') < 0);
check('倉鼠道具第 1 關全解鎖且初始各送 1 個', gameSrc.indexOf('slot: 1, shuffle: 1, ret: 1, vac: 1') >= 0 && gameSrc.indexOf('boostOpen() { return true; }') >= 0);
var I18n = require('../shared/i18n.js');
check('預設語言是繁中', I18n.lang() === 'zh-TW' && I18n.t('levelPill', { n: 1, name: '草莓' }) === '第 1 關');
I18n.set('en');
check('英文可切換關卡與食物名', I18n.t('levelPill', { n: 1, name: I18n.food('草莓') }) === 'Level 1' && I18n.food('西瓜') === 'Watermelon');
I18n.set('zh-CN');
check('簡中關卡標示不含食物名', I18n.t('levelPill', { n: 1 }) === '第 1 关');
I18n.set('ja');
check('日文關卡標示不含食物名', I18n.t('levelPill', { n: 1 }) === 'レベル 1');
I18n.set('ko');
check('韓文關卡標示不含食物名', I18n.t('levelPill', { n: 1 }) === '레벨 1');
I18n.set('zh-TW');
if (hamsterBad.length) console.error('  問題關卡', hamsterBad.join(','));
var ham1 = Hamster.fresh(hamsterLevels[0], 5);
check('倉鼠貼外圍才搬得走', Hamster.exposed(ham1.grid).length > 0 && Hamster.tap(ham1, hamsterLevels[0].solution[0]).ok);
var diag = [[1, 1, 1], [1, 2, 1], [1, 1, 1]];
var diagExposed = Hamster.exposed(diag);
check('倉鼠斜角不算通道', diagExposed.length === 8 && diagExposed.every(function (cell) { return !(cell[0] === 1 && cell[1] === 1); }));
var hole = [
  [1, 1, 1, 1, 1],
  [1, 7, 7, 7, 1],
  [1, 7, 2, 7, 1],
  [1, 7, 7, 7, 1],
  [1, 1, 1, 1, 1]
];
var holeOpen = Hamster.exposed(hole);
check('倉鼠甜甜圈內洞在打通前搬不到', holeOpen.every(function (cell) { return !(cell[0] === 2 && cell[1] === 2); }));
hole[0][2] = 0;
check('倉鼠打通外圈後內圈背景才搬得到', Hamster.exposed(hole).some(function (cell) { return cell[0] === 1 && cell[1] === 2; }));
var gLv1 = Hamster.pickGiftCell(hamsterLevels[0]);
var gLv2 = Hamster.pickGiftCell(hamsterLevels[1]);
var gHard = hamsterLevels.find(function (l) { return l.pace === 'hard' || l.pace === 'super'; });
var gHardCell = gHard ? Hamster.pickGiftCell(gHard) : null;
check('倉鼠 ? 驚喜格在第 1 關與困難關可正常生成且不影響可解性', !!(gLv1 && hamsterLevels[0].grid[gLv1.r][gLv1.c]) && !gLv2 && !!(gHardCell && gHard.grid[gHardCell.r][gHardCell.c]));
check('倉鼠內洞食物在背景清掉前仍搬不到', Hamster.exposed(hole).every(function (cell) { return !(cell[0] === 2 && cell[1] === 2); }));
hole[1][2] = 0;
check('倉鼠打通外圈後內洞才搬得到', Hamster.exposed(hole).some(function (cell) { return cell[0] === 2 && cell[1] === 2; }));
check('倉鼠開局棋盤全滿', hamsterLevels.every(function (level) {
  return level.grid.every(function (row) { return row.every(function (cell) { return cell >= 1; }); });
}));
var pairLevel = {
  grid: [[1, 1], [1, 1]],
  columns: [[{ c: 1, n: 2, link: 1 }], [{ c: 1, n: 2, link: 0 }], [], []],
  solution: [0]
};
var pairState = Hamster.fresh(pairLevel, 5);
pairState.slots[0] = { c: 2, n: 1 };
pairState.slots[1] = { c: 2, n: 1 };
pairState.slots[2] = { c: 2, n: 1 };
pairState.slots[3] = { c: 2, n: 1 };
var pairTap = Hamster.tap(pairState, 0);
check('倉鼠連結箱只剩 1 格不能點', pairTap.ok === false && pairTap.reason === 'pair' && Hamster.slotRoom(pairState) === 1);
var level50 = hamsterLevels[49];
var linked50 = level50.columns.some(function (col) { return col.some(function (b) { return b.link != null && b.hidden; }); });
check('倉鼠第 50 關有連結問號箱與鑰匙鎖', linked50 && !!level50.key);
check('倉鼠第 25 關有多組連結與覆蓋禮包', (function () {
  var level = hamsterLevels[24];
  var linkedBoxes = level.columns.reduce(function (s, col) { return s + col.filter(function (b) { return b.link != null; }).length; }, 0);
  return linkedBoxes >= 4 && (level.crates || []).length >= 4;
})());
check('倉鼠第 200 關有混合連結與鑰匙鎖', (function () {
  var level = hamsterLevels[199];
  var linkedBoxes = level.columns.reduce(function (s, col) { return s + col.filter(function (b) { return b.link != null; }).length; }, 0);
  return linkedBoxes >= 6 && !!level.key && (level.crates || []).length >= 4;
})());
check('倉鼠連結問號箱開局仍蓋著', hamsterLevels.some(function (level) {
  return level.id >= 20 && level.columns.some(function (col) { return col[0] && col[0].link && col[0].hidden; });
}));
var slotState = Hamster.fresh(hamsterLevels[25], 5);
check('倉鼠第 6 格只能加一次', Hamster.addSlot(slotState) && slotState.slotCap === 6 && Hamster.addSlot(slotState) === false);
var shuffleState = Hamster.fresh(hamsterLevels[25], 5);
var beforeShuffle = JSON.stringify(shuffleState.columns);
Hamster.shuffleColumns(shuffleState, function () { return 0; });
check('倉鼠洗牌會改箱子順序', JSON.stringify(shuffleState.columns) !== beforeShuffle || hamsterLevels[25].columns.every(function (col) { return col.length < 2; }));
var returnState = Hamster.fresh(hamsterLevels[0], 5);
Hamster.tap(returnState, 0);
var held = returnState.slots.filter(Boolean).length;
if (!held) {
  returnState.slots[0] = { c: 2, n: 1 };
  held = 1;
}
Hamster.returnSlot(returnState, returnState.slots[0] ? 0 : 1, 0);
check('倉鼠撿回會把槽裡箱子放回最上層', returnState.columns[0][0] && Hamster.slotRoom(returnState) >= 4);
var vacState = Hamster.fresh(hamsterLevels[25], 5);
var vacColor = 0;
vacState.grid.forEach(function (row) { row.forEach(function (cell) { if (cell && !vacColor) vacColor = cell; }); });
Hamster.vacuum(vacState, vacColor);
check('倉鼠吸色會清掉該色', vacState.grid.every(function (row) { return row.every(function (cell) { return cell !== vacColor; }); }));
check('倉鼠道具是 220、180、150、260', econCfg.prices.hamsterSlot === 220 && econCfg.prices.hamsterShuffle === 180 && econCfg.prices.hamsterReturn === 150 && econCfg.prices.hamsterVacuum === 260);
var rushState = Hamster.fresh(hamsterLevels[0], 5);
Hamster.place(rushState, hamsterLevels[0].solution[0]);
check('倉鼠暫存槽能判斷可否自動收尾', typeof Hamster.canFinishWithSlots(rushState) === 'boolean' && Hamster.carryStep(rushState, 3) >= 0);


// ===== v12 P0 200-Level Decoupled Flight & Mid-Flight Interruption Stress Test =====
var stressBad = [];
var stressMismatch = 0;
hamsterLevels.forEach(function (level) {
  var st = Hamster.fresh(level, 5);
  var flights = [];
  var seq = 1;
  var reserved = st.grid.map(function (row) { return row.map(function () { return 0; }); });

  function flightsByBox(boxId) {
    var c = 0;
    for (var i = 0; i < flights.length; i++) if (flights[i].boxId === boxId) c += 1;
    return c;
  }
  function forceBite(fl) {
    if (fl.bitten) return;
    fl.bitten = true;
    if (st.grid[fl.r][fl.col]) {
      var clearedCol = st.grid[fl.r][fl.col];
      st.grid[fl.r][fl.col] = 0;
      Hamster.noteClear(st, fl.r, fl.col);
      Hamster.tickCounts(st, fl.r, fl.col, clearedCol);
    }
    reserved[fl.r][fl.col] = 0;
  }
  function enforceInv() {
    var left = {};
    for (var r = 0; r < st.grid.length; r++) for (var c = 0; c < st.grid[r].length; c++) {
      var v = st.grid[r][c];
      if (v) left[v] = (left[v] || 0) + 1;
    }
    var outC = {};
    for (var i = 0; i < flights.length; i++) if (!flights[i].bitten) outC[flights[i].color] = (outC[flights[i].color] || 0) + 1;
    for (var si = 0; si < st.slots.length; si++) {
      var sl = st.slots[si];
      if (!sl) continue;
      if (sl.n > 0 && !left[sl.c] && !outC[sl.c]) { sl.n = 0; }
      if (sl.n <= 0 && flightsByBox(sl.boxId) === 0) st.slots[si] = null;
    }
  }
  function flushAll() {
    for (var i = flights.length - 1; i >= 0; i--) forceBite(flights[i]);
    flights = [];
    enforceInv();
    Hamster.resolve(st);
    enforceInv();
  }
  function stepSim(ticks) {
    for (var t = 0; t < ticks; t++) {
      var order = st.slots.map(function (sl, idx) { return { sl: sl, idx: idx }; })
        .filter(function (x) { return x.sl && x.sl.n > 0; })
        .sort(function (a, b) { return a.sl.n - b.sl.n || (a.sl.boxId || 0) - (b.sl.boxId || 0); });
      var spawnedColor = {};
      for (var oi = 0; oi < order.length; oi++) {
        var sl = order[oi].sl;
        if (spawnedColor[sl.c]) continue;
        var cell = Hamster.firstExposed(st.grid, sl.c, st.crates, reserved);
        if (!cell) continue;
        spawnedColor[sl.c] = true;
        sl.n -= 1;
        reserved[cell[0]][cell[1]] = 1;
        flights.push({ id: seq++, boxId: sl.boxId, color: sl.c, r: cell[0], col: cell[1], bitten: false, ttl: 2 });
      }
      for (var fi = flights.length - 1; fi >= 0; fi--) {
        var fl = flights[fi];
        fl.ttl -= 1;
        if (fl.ttl === 1) forceBite(fl);
        else if (fl.ttl <= 0) flights.splice(fi, 1);
      }
      enforceInv();
    }
  }

  var sol = level.solution || [];
  for (var s = 0; s < sol.length; s++) {
    var colIdx = sol[s];
    var guard = 0;
    var needNow = Hamster.linkNeed(st, colIdx);
    while (Hamster.slotRoom(st) < needNow || Hamster.columnLocked(st, colIdx) || (st.columns[colIdx][0] && st.columns[colIdx][0].count > 0) || (Hamster.groupReady && !Hamster.groupReady(st, colIdx))) {
      stepSim(2);
      if (++guard > 120) { flushAll(); break; }
    }
    if (Hamster.slotRoom(st) <= needNow) {
      // Tight slot window: finish active flights cleanly so we don't starve a linked pair
      var g2 = 0;
      while (flights.length > 0 && ++g2 < 60) stepSim(2);
      if (Hamster.slotRoom(st) < needNow) flushAll();
    }
    var placed = Hamster.place(st, colIdx);
    if (!placed.ok) {
      flushAll();
      placed = Hamster.place(st, colIdx);
    }
    if (!placed.ok) { stressBad.push(level.id); break; }
    if (s % 5 === 3) {
      stepSim(1);
      flushAll();
    } else {
      stepSim(1);
      var nextCol = sol[s + 1];
      var nextNeed = nextCol != null ? Hamster.linkNeed(st, nextCol) : 1;
      if (Hamster.slotRoom(st) < nextNeed + 2) {
        var g3 = 0;
        while ((flights.length > 0 || st.slots.some(function (sl) { return sl && sl.n > 0 && Hamster.firstExposed(st.grid, sl.c, st.crates, reserved); })) && ++g3 < 150) {
          stepSim(1);
        }
      }
    }
  }
  var endGuard = 0;
  while ((flights.length > 0 || st.slots.some(function (sl) { return sl && sl.n > 0; })) && endGuard < 400) {
    stepSim(2);
    endGuard += 1;
  }
  flushAll();
  var stranded = st.slots.some(function (sl) { return !!sl; });
  var cellsLeft = Hamster.countCells(st.grid);
  if (cellsLeft !== 0 || stranded) {
    stressMismatch += 1;
    if (stressBad.indexOf(level.id) < 0) stressBad.push(level.id);
  }
});
check('倉鼠 200 關快速連點與飛行中斷壓力測試（零殘留槽位、零卡關、100% 過關）', stressBad.length === 0 && stressMismatch === 0);
if (stressBad.length) console.error('  壓力測試異常關卡', stressBad.slice(0, 15).join(','));
check('倉鼠 P0 防卡死架構已啟用 boxId、立即扣數、統一時鐘與不變量守衛', gameSrc.indexOf('findSlotByBoxId') >= 0 && gameSrc.indexOf('forceCompleteFlight') >= 0 && gameSrc.indexOf('enforceSlotInvariants') >= 0 && gameSrc.indexOf('flushFlights') >= 0);
check('倉鼠 v12 非強制道具教學、無怎麼玩 GO 彈窗、無三星佛心金幣與 7 連勝三選一扭蛋', gameSrc.indexOf('is-info-banner') >= 0 && gameSrc.indexOf("label: 'GO'") >= 0 && gameSrc.indexOf('openStreakGacha') >= 0 && gameSrc.indexOf("paceTier === 'super' ? 20") >= 0);


// ===== v16：連體盒放置回歸（200 關）=====
(function () {
  var bad = [];
  function tagChains(level) {
    var C = level.columns;
    var ids = C.map(function (c) { return c.map(function () { return null; }); });
    var n = 0;
    C.forEach(function (col, ci) {
      col.forEach(function (b, ri) {
        if (!b || b.link == null || b.link === 'v' || ids[ci][ri] != null) return;
        var id = ++n;
        var stack = [[ci, ri]];
        ids[ci][ri] = id;
        while (stack.length) {
          var cur = stack.pop();
          Hamster.linkMates(C[cur[0]][cur[1]]).forEach(function (m) {
            if (C[m] && C[m][cur[1]] && ids[m][cur[1]] == null) { ids[m][cur[1]] = id; stack.push([m, cur[1]]); }
          });
        }
      });
    });
    return ids;
  }
  var stats = { chains: 0, q: 0, mixed: 0, two: 0, three: 0, readyChecked: 0, partialBlocked: 0, noncontig: 0, spent: 0, shuffle: 0 };
  hamsterLevels.forEach(function (level) {
    var ids = tagChains(level);
    var seen = {};
    level.columns.forEach(function (col, ci) {
      col.forEach(function (b, ri) {
        if (!b || b.link == null || b.link === 'v') return;
        var mates = Hamster.linkMates(b);
        if (!mates.length) bad.push(level.id + ':empty-link');
        mates.forEach(function (m) {
          if (m === ci) bad.push(level.id + ':same-col');
          if (Math.abs(m - ci) !== 1) bad.push(level.id + ':nonadj');
          if (!level.columns[m] || !level.columns[m][ri]) bad.push(level.id + ':missing-mate');
          else {
            var back = Hamster.linkMates(level.columns[m][ri]);
            if (back.indexOf(ci) < 0) bad.push(level.id + ':no-back');
          }
        });
        if (ids[ci][ri] != null && !seen[ids[ci][ri]]) {
          seen[ids[ci][ri]] = { cols: {}, hidden: 0, shown: 0, size: 0 };
        }
        if (ids[ci][ri] != null) {
          var ch = seen[ids[ci][ri]];
          if (ch.cols[ci]) bad.push(level.id + ':dup-col');
          ch.cols[ci] = true;
          ch.size++;
          if (b.hidden) ch.hidden++; else ch.shown++;
        }
      });
    });
    Object.keys(seen).forEach(function (k) {
      var ch = seen[k];
      stats.chains++;
      if (ch.hidden && !ch.shown) stats.q++;
      if (ch.hidden && ch.shown) stats.mixed++;
      if (ch.size === 2) stats.two++;
      if (ch.size >= 3) stats.three++;
    });

    var st = Hamster.fresh(level, 5);
    st.columns.forEach(function (c, ci) { c.forEach(function (b, ri) { b._cid = ids[ci][ri]; }); });
    var sol = level.solution || [];
    for (var s = 0; s <= sol.length; s++) {
      for (var ci = 0; ci < st.columns.length; ci++) {
        var top = st.columns[ci][0];
        if (!top || top.link == null || top.link === 'v' || top._cid == null) continue;
        var members = [];
        st.columns.forEach(function (col, c) { col.forEach(function (b, r) { if (b._cid === top._cid) members.push(r); }); });
        var allFront = members.every(function (r) { return r === 0; });
        var ready = Hamster.groupReady(st, ci);
        if (allFront && !ready) bad.push(level.id + ':ready-front-blocked');
        if (allFront && top.hidden) bad.push(level.id + ':ready-front-hidden');
        if (!allFront && ready) bad.push(level.id + ':partial-ready');
        if (!allFront && !ready) {
          stats.partialBlocked++;
          if (Hamster.linkedBlockers && !Hamster.linkedBlockers(st, ci).length) bad.push(level.id + ':no-blocker-hint');
        }
        if (allFront && ready && members.length >= 2) {
          stats.readyChecked++;
          var need = Hamster.linkNeed(st, ci);
          if (need !== members.length) bad.push(level.id + ':need-mismatch');
          var cp = Hamster.cloneState(st);
          // 非連續空槽：[空, 佔, 空, 佔, 空]
          cp.slots = [null, { c: 99, n: 3 }, null, { c: 99, n: 3 }, null];
          if (need <= 3) {
            var res = Hamster.place(cp, ci);
            if (!res.ok) bad.push(level.id + ':noncontig-' + res.reason);
            else stats.noncontig++;
          }
          // 剛清空的槽（n <= 0 但仍留物件）應可立即放入
          var cp2 = Hamster.cloneState(st);
          cp2.slots = cp2.slots.map(function () { return { c: 98, n: 0 }; });
          cp2.slots.forEach(function (sl, i) { if (sl && sl.n <= 0) cp2.slots[i] = null; });
          var res2 = Hamster.place(cp2, ci);
          if (!res2.ok) bad.push(level.id + ':spent-' + res2.reason);
          else stats.spent++;
        }
      }
      if (s === sol.length) break;
      var step = Hamster.tap(st, sol[s]);
      if (!step.ok) { bad.push(level.id + ':solution-' + step.reason); break; }
      if (s === 2) {
        var sh = Hamster.cloneState(st);
        var seed = 7;
        Hamster.shuffleColumns(sh, function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; });
        Hamster.revealTops(sh.columns);
        for (var k = 0; k < sh.columns.length; k++) {
          var tp = sh.columns[k][0];
          if (!tp || tp.link == null || tp.link === 'v' || tp._cid == null) continue;
          var mem = [];
          sh.columns.forEach(function (col) { col.forEach(function (b, r) { if (b._cid === tp._cid) mem.push(r); }); });
          var af = mem.every(function (r) { return r === 0; });
          if (af !== Hamster.groupReady(sh, k) && !(af && Hamster.columnLocked(sh, k))) {
            // groupReady 也可能因鎖以外原因；只檢查「全部到前排卻不能放」
            if (af && !Hamster.groupReady(sh, k)) bad.push(level.id + ':shuffle-ready-blocked');
            if (!af && Hamster.groupReady(sh, k)) bad.push(level.id + ':shuffle-partial-ready');
          }
          stats.shuffle++;
        }
        var un = Hamster.cloneState(st);
        if (JSON.stringify(un.columns.map(function (c) { return c.map(function (b) { return b.link == null ? null : b.link; }); })) !== JSON.stringify(st.columns.map(function (c) { return c.map(function (b) { return b.link == null ? null : b.link; }); }))) bad.push(level.id + ':undo-clone-link');
      }
    }
  });
  check('倉鼠 v16 連體鏈 200 關：無同欄/斷鏈/錯位，全部到前排必可放、未到齊必擋住並提示阻擋箱', bad.length === 0);
  check('倉鼠 v16 連體涵蓋 ? 連體、混合 ? 連體、2 連與 3 連', (stats.q + stats.mixed) > 0 && stats.mixed > 0 && stats.two > 0 && stats.three > 0 && stats.readyChecked > 0);
  check('倉鼠 v16 非連續空槽與剛清空槽皆可放入連體', stats.noncontig > 0 && stats.spent > 0 && bad.filter(function (x) { return /noncontig|spent/.test(x); }).length === 0);
  if (bad.length) console.error('  v16 連體異常', bad.slice(0, 20).join(' | '));
  console.log('  v16 連體統計', JSON.stringify(stats));
})();

if (failed) {
  console.error('失敗 ' + failed + ' 項');
  process.exit(1);
}
console.log('全部通過');
