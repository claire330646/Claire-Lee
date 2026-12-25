/**
 * 月台疏通的畫面。規則在 logic.js，關卡在 levels.js。
 * 點車只在「前方淨空」時移出；被擋時只震動並標出第一台擋路車。
 */
(function () {
  'use strict';

  var Logic = window.PlatformLogic;
  var LEVELS = window.PlatformLevels;
  var COLORS = [
    ['#bd1335', '#fff'], ['#c44800', '#fff'], ['#8a5a00', '#fff'], ['#146b3a', '#fff'],
    ['#0e5c4a', '#fff'], ['#0068c2', '#fff'], ['#681eb0', '#fff'], ['#9b1b4a', '#fff'],
    ['#0a6a8a', '#fff'], ['#3d2a9e', '#fff'], ['#a33b00', '#fff'], ['#1a4f9c', '#fff'],
    ['#7a1f8a', '#fff'], ['#8a2040', '#fff'], ['#0e5c4a', '#fff'], ['#bd1335', '#fff']
  ];
  var ARROW = { U: '↑', D: '↓', L: '←', R: '→' };
  var NAME = { U: '上', D: '下', L: '左', R: '右' };

  var save = Progress.load('platform');
  var levelIndex = Math.min(Math.max(1, save.current || 1), save.unlocked || 1) - 1;
  var cars = [];
  var moves = 0;
  var blocked = 0;
  var hintsUsed = 0;
  var perk = { takeHint: function () { return false; }, takeBooster: function () { return false; }, undosLeft: function () { return 0; } };
  var history = [];
  var busy = false;
  var won = false;

  var shell = Shell.mount({
    gameId: 'platform',
    helpHtml:
      '<p>6×6 的月台，每台車佔一格，箭頭方向固定。</p>' +
      '<p>點一台車：若箭頭前方直到邊緣都沒有別的車，它會滑出月台。</p>' +
      '<p>若被擋住，車子會震動，並標出第一台擋路的車。盤面不會改變，也不扣生命。</p>' +
      '<p>全部離開就過關。提示只會標出一台現在就能離開的車。</p>' +
      '<p>第一關會示範一次。三星：沒有點到被擋的車，也沒用提示。兩星：受阻次數不超過「車數除以 6，至少 2 次」，而且提示最多 1 次。</p>'
  });

  Economy.notePlay('platform');

  function price() { return ECONOMY_CONFIG.prices; }

  function hintLabel() {
    var s = Economy.getState();
    if (s.hintTickets > 0) return '提示券';
    if (s.coins >= price().hint) return '提示 ' + price().hint;
    return '廣告 · 提示';
  }
  function skipLabel() {
    var s = Economy.getState();
    if (s.skipTickets > 0) return '略過券';
    if (s.coins >= price().skipLevel) return '略過 ' + price().skipLevel;
    return '廣告 · 略過';
  }

  function paintTools() {
    var next = CATALOG.next('platform');
    var tools = [
      { label: '選關', onClick: openLevels },
      { label: '重玩', onClick: askRestart },
      Shell.undoButton(shell, perk, {
        disabled: function () { return history.length === 0 || won || busy; },
        ready: function () { return history.length > 0 && !won && !busy; },
        apply: undoCars
      }),
      { label: hintLabel(), onClick: askHint },
      { label: skipLabel(), onClick: askSkip }
    ];
    if (next && next.status === 'playable') {
      tools.push({ label: '下一款', onClick: function () { location.href = '../' + next.slug + '/index.html'; } });
    } else {
      tools.push({ label: '下一款即將推出', disabled: true, onClick: function () {} });
    }
    shell.setTools(tools);
    shell.nudgeHint(blocked >= 2 && !won);
  }
  Economy.onChange(function () { paintTools(); });

  function load(index) {
    levelIndex = index;
    var level = LEVELS[index];
    cars = level.cars.map(function (c, i) {
      return { id: c.id, r: c.r, c: c.c, dir: c.dir, label: i + 1 };
    });
    moves = 0;
    history = [];
    blocked = 0;
    hintsUsed = 0;
    busy = false;
    won = false;
    save.current = level.id;
    Progress.save('platform', save);
    shell.setSubtitle('第 ' + level.id + ' 關');
    shell.close();
    perk = Shell.beginPerks(shell);
    render(level.id === 1);
    if (perk.takeBooster()) showHintMark(true);
  }

  function render(showDemo) {
    var yard = document.createElement('div');
    yard.className = 'yard';
    yard.id = 'yard';
    var cells = document.createElement('div');
    cells.className = 'yard-cells';
    for (var i = 0; i < 36; i++) {
      var cell = document.createElement('div');
      cell.className = 'cell';
      cells.appendChild(cell);
    }
    var layer = document.createElement('div');
    layer.className = 'yard-cars';
    cars.forEach(function (car, index) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'car';
      var color = COLORS[(car.label - 1) % COLORS.length];
      btn.style.background = color[0];
      btn.style.color = color[1];
      btn.style.gridRow = String(car.r + 1);
      btn.style.gridColumn = String(car.c + 1);
      btn.dataset.i = String(index);
      btn.dataset.r = String(car.r);
      btn.dataset.c = String(car.c);
      btn.dataset.dir = car.dir;
      btn.setAttribute('aria-label', car.label + '號車，方向向' + NAME[car.dir]);
      btn.innerHTML = '<span class="car-no">' + car.label + '</span><span class="car-arrow">' + ARROW[car.dir] + '</span>';
      btn.addEventListener('pointerup', function (ev) {
        if (ev.isPrimary === false) return;
        if (ev.pointerType === 'mouse' && ev.button !== 0) return;
        onCar(index);
      });
      btn.addEventListener('click', function (ev) {
        if (ev.detail === 0) onCar(index);
      });
      layer.appendChild(btn);
    });
    yard.appendChild(cells);
    yard.appendChild(layer);
    yard.addEventListener('touchmove', function (ev) { ev.preventDefault(); }, { passive: false });
    shell.stage.innerHTML = '';
    if (showDemo) {
      var tip = document.createElement('p');
      tip.className = 'demo-tip';
      tip.innerHTML = '示範：發亮的車，箭頭前方是空的。點它會滑出月台。 <button type="button" class="tool-btn" id="demo-off">關閉示範</button>';
      shell.stage.appendChild(tip);
    }
    shell.stage.appendChild(yard);
    if (showDemo) {
      var hintIndex = Logic.hint(cars);
      var demo = layer.querySelector('[data-i="' + hintIndex + '"]');
      if (demo) demo.classList.add('is-demo');
      document.getElementById('demo-off').addEventListener('click', function () {
        if (demo) demo.classList.remove('is-demo');
        tip.remove();
      });
    }
    shell.setStatus((showDemo ? '發亮的車可以滑出。' : '') + '已移出 ' + moves + '　受阻 ' + blocked + '　剩下 ' + cars.length + '。三星不要點到被擋的車。');
    paintTools();
    if (LEVELS[levelIndex].id === 1 && !(save.done && save.done[1])) {
      Shell.coach({ gameId: 'platform', text: '點這台車', target: layer.querySelector('.is-demo') || layer.querySelector('.car') });
    } else Shell.clearCoach();
    if (LEVELS[levelIndex].id === 2) Shell.once(shell, 'platform-down', '下面也有車。先看箭頭再點。');
  }

  function onCar(index) {
    if (busy || won) return;
    var result = Logic.exitCar(cars, index);
    var btn = shell.stage.querySelector('[data-i="' + index + '"]');
    if (!result.ok) {
      blocked += 1;
      shell.nudgeHint(blocked >= 2);
      if (window.Feel) Feel.bad();
      if (Economy.getState().winStreak) {
        var free = perk.hintsLeft && perk.hintsLeft() > 0;
        Shell.dangerOffer(shell, {
          key: 'platform-block',
          price: free ? 0 : price().hint,
          buyLabel: '提示 ' + price().hint,
          placement: 'hint',
          onBuy: function () { if (free) perk.takeHint(); showHintMark(!!free); }
        });
      }
      if (btn) {
        btn.classList.remove('is-shake');
        void btn.offsetWidth;
        btn.classList.add('is-shake');
      }
      shell.stage.querySelectorAll('.car').forEach(function (el) { el.classList.remove('is-block'); });
      if (result.blocker >= 0) {
        var mark = shell.stage.querySelector('[data-i="' + result.blocker + '"]');
        if (mark) mark.classList.add('is-block');
        shell.setStatus('被 ' + cars[result.blocker].label + ' 號車擋住，盤面沒有改變。');
      }
      return;
    }
    busy = true;
    history.push(cars.map(function (c) {
      return { id: c.id, r: c.r, c: c.c, dir: c.dir, label: c.label };
    }));
    moves += 1;
    Shell.clearDanger(shell, 'platform');
    if (window.Feel) Feel.drive();
    if (btn) btn.classList.add('leave-' + cars[index].dir);
    var nextCars = result.cars;
    setTimeout(function () {
      cars = nextCars;
      busy = false;
      if (Logic.isWin(cars)) win();
      else render(false);
    }, 280);
  }

  function undoCars() {
    var prev = history.pop();
    if (!prev) return;
    cars = prev;
    moves = Math.max(0, moves - 1);
    busy = false;
    render(false);
  }

  function showHintMark(free) {
    if (!free) hintsUsed += 1;
    var i = Logic.hint(cars);
    if (i < 0) { shell.toast('現在沒有能移出的車'); return; }
    shell.stage.querySelectorAll('.car').forEach(function (el) { el.classList.remove('is-hint'); });
    var el = shell.stage.querySelector('[data-i="' + i + '"]');
    if (el) el.classList.add('is-hint');
    shell.toast('提示：點 ' + cars[i].label + ' 號車');
    paintTools();
  }

  function askHint() {
    if (won) return;
    if (perk.takeHint()) { showHintMark(true); return; }
    if (Economy.takeHintTicket()) { showHintMark(); shell.toast('已使用提示券'); return; }
    var cost = price().hint;
    if (Economy.canSpend(cost)) {
      Economy.spend(cost);
      showHintMark();
      return;
    }
    shell.modal({
      title: '星幣不足',
      html: '<p>看完廣告可免費取得一次提示。中途關閉不會給。</p>',
      actions: [
        { label: '廣告 · 免費提示', primary: true, onClick: function () {
          Ads.showRewarded({
            placement: 'hint',
            onReward: function () { Economy.noteRewarded('hint'); shell.close(); showHintMark(); },
            onDismiss: function () { shell.toast('未看完，沒有提示'); },
            onUnavailable: function () { shell.toast('目前沒有廣告'); }
          });
        } },
        { label: '取消', onClick: function () { shell.close(); } }
      ]
    });
  }

  function applySkip(kept) {
    var level = LEVELS[levelIndex];
    if (!kept) Economy.breakStreak();
    if (!save.done[level.id]) save.done[level.id] = { stars: 0, skipped: true };
    else save.done[level.id].skipped = true;
    save.unlocked = Math.max(save.unlocked, level.id + 1);
    Progress.save('platform', save);
    shell.modal({
      title: '已略過',
      html: '<p>這一關以 0 星計入過關（若以前拿過星會保留較高的紀錄）。' + (kept ? '連勝已守住。' : '連勝已中斷。') + '</p>',
      actions: [
        { label: level.id < LEVELS.length ? '下一關' : '回首頁', primary: true, onClick: function () {
          if (level.id < LEVELS.length) goNext();
          else location.href = '../../index.html';
        } },
        { label: '留下', onClick: function () { shell.close(); } }
      ]
    });
    paintTools();
  }

  function paySkip(kept) {
    shell.modal({
      title: '略過這一關',
      html: '<p>略過以 0 星過關。需要 ' + price().skipLevel + ' 星幣、一張略過券，或看完一支廣告。</p>' + (kept ? '<p>連勝已守住。</p>' : Shell.streakWarning()),
      actions: [
        { label: skipLabel(), primary: true, onClick: function () {
          if (Economy.takeSkipTicket()) { shell.close(); applySkip(kept); return; }
          var cost = price().skipLevel;
          if (Economy.canSpend(cost)) { Economy.spend(cost); shell.close(); applySkip(kept); return; }
          Ads.showRewarded({
            placement: 'skip',
            onReward: function () { Economy.noteRewarded('skip'); shell.close(); applySkip(kept); },
            onDismiss: function () { shell.toast('未看完，沒有略過'); },
            onUnavailable: function () { shell.toast('目前沒有廣告'); }
          });
        } },
        { label: '取消', onClick: function () { shell.close(); } }
      ]
    });
  }
  function askSkip() {
    Shell.guardStreak(shell, { verb: '略過', onCommit: function (kept) { paySkip(kept); } });
  }

  function askRestart() {
    Shell.guardStreak(shell, { verb: '重玩', onCommit: function () { load(levelIndex); } });
  }

  function openLevels() {
    Shell.levelBook(shell, {
      count: LEVELS.length,
      unlocked: save.unlocked,
      done: save.done,
      current: LEVELS[levelIndex].id,
      onPick: function (id) { load(id - 1); }
    });
  }

  function goNext() {
    Ads.noteLevelAdvance();
    Ads.showInterstitial({ onDone: function () { load(levelIndex + 1); } });
  }

  function win() {
    won = true;
    var level = LEVELS[levelIndex];
    var stars = Logic.starsFor(blocked, hintsUsed, level.par || level.cars.length);
    var first = !save.firstReward[level.id];
    var prev = save.done[level.id] ? save.done[level.id].stars : 0;
    save.done[level.id] = { stars: Math.max(prev, stars), skipped: false };
    save.firstReward[level.id] = true;
    save.unlocked = Math.max(save.unlocked, level.id + 1);
    Progress.save('platform', save);
    var grant = Economy.grantLevel({
      gameId: 'platform',
      stars: stars,
      first: first,
      uniqueCleared: Object.keys(save.done).length,
      totalLevels: LEVELS.length
    });
    var doubled = false;
    var actions = [];
    actions.push({
      label: '廣告 · 獎勵翻倍',
      onClick: function () {
        if (doubled) return;
        Ads.showRewarded({
          placement: 'double',
          onReward: function () {
            doubled = true;
            Economy.noteRewarded('double');
            var extra = Economy.grantDouble(grant.pay.plain != null ? grant.pay.plain : grant.pay.coins, true);
            shell.toast('額外 +' + extra.extra + ' 星幣');
          },
          onDismiss: function () { shell.toast('未看完，沒有翻倍'); },
          onUnavailable: function () { shell.toast('目前沒有廣告'); }
        });
      }
    });
    if (level.id < LEVELS.length) actions.push({ label: '下一關', primary: true, onClick: goNext });
    actions.push({ label: '重玩本關', onClick: askRestart });
    actions.push({ label: '回首頁', onClick: function () { location.href = '../../index.html'; } });
    var dailyBonus = window.Feel ? Feel.onClear('platform', level.id) : 0;
    var chestText = Shell.takeChests('platform', save.done);
    shell.modal({
      title: '月台淨空',
      backdrop: false,
      celebrate: true,
      banner: 'complete',
      stars: stars,
      html: '<p>受阻 ' + blocked + ' 次。連勝 ' + grant.streak + '，倍率 ×' + grant.pay.mult + '。</p>' +
        (dailyBonus ? '<p>今日挑戰 +' + dailyBonus + ' 星幣</p>' : '') +
        (chestText ? '<p>' + chestText + '。</p>' : '') +
        '<p>獲得 <strong data-count="' + grant.pay.coins + '">0</strong> 星幣' + (first ? '（含首通過關）' : '') + '。</p>' +
        (Shell.noteGrant ? Shell.noteGrant(shell, grant) : '') +
        (grant.milestone ? '<p>' + grant.milestone.label + '</p>' : '') +
        (grant.achievements && grant.achievements.length ? '<p>成就：' + grant.achievements.map(function (a) { return a.desc; }).join('、') + '</p>' : ''),
      actions: actions
    });
    shell.armCountdown();
    shell.setStatus('過關了');
  }

  paintTools();
  load(levelIndex);
})();
