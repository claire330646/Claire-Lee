/**
 * 首頁：遊戲入口、簽到、轉盤、任務、商店、看廣告領星幣。
 */
(function () {
  'use strict';

  Economy.applyTheme();
  var main = document.getElementById('main');
  var modal = document.getElementById('modal');
  function t(key, vars) { return window.I18n ? I18n.t(key, vars) : key; }

  function paintChrome() {
    document.title = t('appTitle');
    var h1 = document.querySelector('.brand h1');
    var sub = document.querySelector('.brand p');
    var mark = document.querySelector('.brand-mark');
    if (h1) h1.textContent = t('appTitle');
    if (sub) sub.textContent = t('appSub');
    if (mark) mark.textContent = I18n && I18n.lang() === 'en' ? 'P' : '益';
    var setBtn = document.getElementById('btn-settings');
    if (setBtn) setBtn.textContent = t('settings');
    var chip = document.getElementById('econ-chip');
    if (chip) chip.setAttribute('aria-label', t('streakHelp'));
    var flame = document.querySelector('#econ-chip .flame');
    if (flame) {
      var num = document.getElementById('streak-num');
      var mult = document.getElementById('streak-mult');
      var badge = document.getElementById('streak-badge');
      flame.childNodes[0].textContent = t('streak') + ' ';
      if (num && mult && badge) { /* numbers refresh separately */ }
    }
    var coinLine = document.querySelector('#econ-chip .coin-line');
    if (coinLine) {
      var coinNum = document.getElementById('coin-num');
      coinLine.innerHTML = '';
      if (coinNum) coinLine.appendChild(coinNum);
      coinLine.appendChild(document.createTextNode(' ' + t('coins')));
    }
    var links = document.querySelectorAll('.site-footer a');
    if (links[0]) links[0].textContent = t('acceptance');
    if (links[1]) links[1].textContent = t('privacy');
    if (links[2]) links[2].textContent = t('about');
    var note = document.querySelector('.site-footer p');
    if (note) note.textContent = t('footerNote');
  }

  function toast(msg) {
    var el = document.getElementById('toast');
    el.hidden = false;
    el.textContent = msg;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.hidden = true; }, 1800);
  }

  function refreshChip(state, delta) {
    state = state || Economy.getState();
    document.getElementById('coin-num').textContent = state.coins;
    document.getElementById('streak-num').textContent = state.winStreak;
    var mult = EconomyPure.multiplier(state.winStreak, ECONOMY_CONFIG);
    document.getElementById('streak-mult').textContent = mult > 1 ? '×' + mult : '';
    var stage = EconomyPure.stageFor(state.winStreak, ECONOMY_CONFIG);
    var badge = document.getElementById('streak-badge');
    if (badge) badge.textContent = stage ? stage.name : t('helpMark');
    var next = EconomyPure.nextStage(state.winStreak, ECONOMY_CONFIG);
    var nextEl = document.getElementById('streak-next');
    if (nextEl) nextEl.textContent = t('nextStage', { n: next.left, name: next.name });
    if (delta) {
      var chip = document.getElementById('econ-chip');
      var flo = document.createElement('span');
      flo.className = 'coin-float';
      flo.textContent = (delta > 0 ? '+' : '') + delta;
      chip.appendChild(flo);
      setTimeout(function () { if (flo.parentNode) flo.remove(); }, 800);
    }
  }
  Economy.onChange(refreshChip);
  document.getElementById('econ-chip').addEventListener('click', openStreak);

  function close() { modal.hidden = true; modal.innerHTML = ''; }

  function openStreak() {
    var state = Economy.getState();
    open(t('streakHelp'), EconomyPure.streakPanel(state, ECONOMY_CONFIG), [
      { label: state.charmAuto ? t('charmOn') : t('charmOff'), onClick: function () {
        Economy.toggleCharmAuto();
        openStreak();
      } },
      { label: t('close'), primary: true, onClick: close }
    ]);
  }

  function open(title, html, actions) {
    modal.hidden = false;
    modal.innerHTML =
      '<div class="modal-back" data-close="1"></div>' +
      '<div class="modal-card" role="dialog" aria-modal="true" aria-label="' + title + '">' +
        '<h2>' + title + '</h2>' + html +
        '<div class="modal-actions" id="modal-actions"></div>' +
      '</div>';
    modal.querySelector('[data-close]').addEventListener('click', close);
    var box = document.getElementById('modal-actions');
    actions.forEach(function (a) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tool-btn' + (a.primary ? ' primary' : '');
      b.textContent = a.label;
      b.addEventListener('click', a.onClick);
      box.appendChild(b);
    });
  }

  function nextOpen(save) {
    var unlocked = Math.max(1, save.unlocked || 1);
    var current = Math.min(Math.max(1, save.current || 1), unlocked);
    var done = save.done || {};
    if (!done[current]) return current;
    var i;
    for (i = current + 1; i <= unlocked; i++) if (!done[i]) return i;
    for (i = 1; i < current; i++) if (!done[i]) return i;
    return current;
  }

  function lastPlay() {
    var raw;
    try { raw = JSON.parse(localStorage.getItem('puzzle10:last') || 'null'); } catch (e) { return null; }
    if (!raw || !raw.id) return null;
    var game = CATALOG.byId(raw.id);
    if (!game || game.id !== 'hamster') return null;
    var save = Progress.load(game.id);
    var gift = EconomyPure.giftLine(Economy.getState().winStreak, 0, ECONOMY_CONFIG);
    var small = gift ? '<small>' + gift.replace('本關贈送', t('startGift')) + '</small>' : '';
    var title = I18n ? I18n.gameText(game, 'title') : game.title;
    if (game.kind === 'score') return { game: game, label: t('continueLast', { name: title }), small: small };
    var level = nextOpen(save);
    return { game: game, label: t('continueLevel', { name: title, n: level }), small: small };
  }

  function render() {
    paintChrome();
    var state = Economy.getState();
    var cards = CATALOG.games.map(function (game) {
      var progress = t('comingSoon');
      if (game.status === 'playable') {
        var save = Progress.load(game.id);
        progress = game.kind === 'score'
          ? (save.best ? t('bestScore', { n: save.best }) : t('noRecord'))
          : t('cleared', { a: Object.keys(save.done).length, b: game.levels });
      }
      var title = I18n ? I18n.gameText(game, 'title') : game.title;
      var desc = I18n ? I18n.gameText(game, 'desc') : game.desc;
      var diff = I18n ? I18n.difficulty(game.difficulty) : game.difficulty;
      var inner =
        '<div class="ico">' + game.icon + '</div>' +
        '<div><h2>' + game.no + ' ' + title + '</h2><p>' + desc + '</p>' +
        '<div class="meta"><span class="pill">' + diff + '</span><span class="pill' +
        (game.status === 'playable' ? ' hot' : '') + '">' + progress + '</span></div></div>';
      if (game.id !== 'hamster') {
        var ucSvg = '<svg class="uc-ico" viewBox="0 0 40 40" aria-hidden="true">' +
          '<defs><linearGradient id="ucCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FF9B3D"/><stop offset="100%" stop-color="#E54D14"/></linearGradient>' +
          '<linearGradient id="ucBase" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFE066"/><stop offset="100%" stop-color="#D97706"/></linearGradient></defs>' +
          '<rect x="5" y="30" width="30" height="6" rx="3" fill="url(#ucBase)" stroke="#7C2D12" stroke-width="2"/>' +
          '<path d="M10 30 L17 7 C18 4.5 22 4.5 23 7 L30 30 Z" fill="url(#ucCone)" stroke="#7C2D12" stroke-width="2" stroke-linejoin="round"/>' +
          '<path d="M13.5 19 L26.5 19 L28 24 L12 24 Z" fill="#FFFDF5"/>' +
          '<path d="M15.8 11.5 L24.2 11.5 L25.2 15 L14.8 15 Z" fill="#FFFDF5"/>' +
          '<circle cx="15" cy="9" r="1.8" fill="#FFF" opacity=".75"/>' +
        '</svg>';
        var ucText = (I18n && I18n.lang && I18n.lang() === 'en') ? 'UNDER CONSTRUCTION' : '施工中 · UNDER CONSTRUCTION';
        return '<article class="soon-card is-construction" aria-disabled="true" data-locked-game="' + game.id + '">' +
          inner +
          '<div class="uc-ribbon">' + ucSvg + '<span>' + ucText + '</span></div>' +
        '</article>';
      }
      return '<a class="game-card is-featured-hamster" data-game="' + game.id + '" href="games/' + game.slug + '/index.html">' + inner + '</a>';
    }).join('');

    var ad = Economy.coinAdStatus();
    var view = Economy.checkinView();
    var daily = Feel.challenge();
    var dailyGap = daily.level - (Progress.load(daily.game.id).unlocked || 1);
    var dailyTitle = I18n ? I18n.gameText(daily.game, 'title') : daily.game.title;
    var dailyText = daily.claimed ? t('dailyClaimed') : (dailyGap > 0 ? t('dailyLocked', { name: dailyTitle, n: dailyGap }) : t('dailyReady', { name: dailyTitle, n: daily.level }));
    var dailyClass = 'tool-btn' + (daily.claimed ? ' is-claimed' : (dailyGap > 0 ? '' : ' primary'));
    var tasks = Economy.taskView();
    var taskLeft = tasks.filter(function (task) { return !task.claimed; }).length;
    var taskReady = tasks.some(function (task) { return task.done && !task.claimed; });
    var milestone = state.ads.rewarded + '/' + ECONOMY_CONFIG.adMilestones.barMax;
    var last = lastPlay();
    var lastBtn = last
      ? '<button type="button" class="tool-btn primary" id="btn-continue">' + last.label + (last.small || '') + '</button>'
      : '';
    main.innerHTML =
      '<div class="home-actions">' +
        lastBtn +
        '<button type="button" class="' + dailyClass + '" id="btn-daily">' + dailyText + '</button>' +
        '<button type="button" class="tool-btn' + (view.done ? '' : ' has-dot') + '" id="btn-checkin">' + (view.done ? t('checkedIn') : t('checkin')) + '</button>' +
        '<button type="button" class="tool-btn" id="btn-wheel">' + t('wheel') + '</button>' +
        '<button type="button" class="tool-btn' + (taskReady ? ' has-dot' : '') + '" id="btn-tasks">' + (taskLeft ? t('tasksLeft', { n: taskLeft }) : t('tasks')) + '</button>' +
        '<button type="button" class="tool-btn" id="btn-shop">' + t('shop') + '</button>' +
        '<button type="button" class="tool-btn" id="btn-ad">' + (ad.ok ? t('adCoins') : t('adFull')) + '</button>' +
      '</div>' +
      '<p class="status">' + t('adStatus', { a: milestone, b: ECONOMY_CONFIG.coinAd.reward, c: ECONOMY_CONFIG.coinAd.dailyCap, d: ECONOMY_CONFIG.coinAd.cooldownSeconds }) + '</p>' +
      '<div class="bar" aria-hidden="true"><span style="width:' + Math.min(100, state.ads.rewarded / ECONOMY_CONFIG.adMilestones.barMax * 100) + '%"></span></div>' +
      '<div class="gallery">' + cards + '</div>' +
      '<section class="records"><h2>' + t('records') + '</h2>' + CATALOG.games.filter(function (g) { return g.status === 'playable'; }).map(function (g) {
        var prog = Progress.load(g.id);
        var text = g.kind === 'score'
          ? t('recordScore', { n: prog.best || 0 })
          : (function () {
            var stars = 0;
            var clears = 0;
            Object.keys(prog.done || {}).forEach(function (k) { clears += 1; stars += prog.done[k].stars || 0; });
            return t('recordClear', { n: clears, s: stars });
          })();
        return '<div class="record-row"><span>' + (I18n ? I18n.gameText(g, 'title') : g.title) + '</span><span>' + text + '</span></div>';
      }).join('') + '</section>';

    var cont = document.getElementById('btn-continue');
    if (cont) cont.addEventListener('click', function () {
      var raw = JSON.parse(localStorage.getItem('puzzle10:last') || 'null');
      var game = raw && CATALOG.byId(raw.id);
      if (!game) return;
      if (game.kind !== 'score') {
        var save = Progress.load(game.id);
        var level = nextOpen(save);
        if (level !== save.current) {
          save.current = level;
          Progress.save(game.id, save);
        }
      }
      location.href = 'games/' + game.slug + '/index.html';
    });
    document.getElementById('btn-daily').addEventListener('click', goDaily);
    document.getElementById('btn-checkin').addEventListener('click', openCheckin);
    document.getElementById('btn-wheel').addEventListener('click', openWheel);
    document.getElementById('btn-tasks').addEventListener('click', openTasks);
    document.getElementById('btn-shop').addEventListener('click', openShop);
    document.getElementById('btn-ad').addEventListener('click', watchCoins);
    refreshChip(state, 0);
  }

  function goDaily() {
    var ch = Feel.challenge();
    if (ch.claimed) { toast(t('dailyAlready')); return; }
    var prog = Progress.load(ch.game.id);
    if (prog.unlocked < ch.level) { toast(t('dailyNeed', { n: ch.level })); return; }
    prog.current = ch.level;
    Progress.save(ch.game.id, prog);
    location.href = 'games/' + ch.game.slug + '/index.html';
  }

  function openCheckin() {
    var view = Economy.checkinView();
    var days = view.rewards.map(function (n, i) {
      var on = view.streak === i + 1 && view.done;
      return '<div class="day' + (on ? ' on' : '') + '">' + t('dayN', { n: i + 1 }) + '<br>' + n + '</div>';
    }).join('');
    var actions = [];
    if (!view.done && view.gap !== 2) {
      actions.push({ label: t('checkinBtn'), primary: true, onClick: function () {
        var res = Economy.doCheckin();
        if (!res.ok) { toast(t('cannotCheckin')); return; }
        toast(t('checkinGain', { n: res.coins }));
        close(); render();
      } });
    }
    if (view.canMakeup) {
      actions.push({ label: t('makeup'), primary: true, onClick: function () {
        Ads.showRewarded({
          placement: 'makeup',
          onReward: function () {
            Economy.noteRewarded('makeup');
            var res = Economy.doMakeup(true);
            toast(res.ok ? t('makeupOk', { n: res.coins }) : t('makeupFail'));
            close(); render();
          },
          onDismiss: function () { toast(t('adIncomplete')); },
          onUnavailable: function () { toast(t('noAd')); }
        });
      } });
    }
    actions.push({ label: t('close'), onClick: close });
    open(t('checkin'), '<p>' + t('checkinHelp') + '</p><div class="day-row">' + days + '</div>', actions);
  }

  function openWheel() {
    var view = Economy.wheelView();
    var list = view.odds.map(function (p) {
      return '<div class="prize">' + (I18n ? I18n.prizeLabel(p) : p.label) + '<br>' + p.pct + '%</div>';
    }).join('');
    var actions = [];
    if (view.free) {
      actions.push({ label: t('wheelFree'), primary: true, onClick: function () {
        var res = Economy.spin(false);
        toast(res.ok ? t('wheelGot', { name: I18n ? I18n.prizeLabel(res.prize) : res.prize.label }) : t('wheelDone'));
        close(); render();
      } });
    }
    if (view.extraLeft > 0) {
      actions.push({ label: t('wheelAd', { n: view.extraLeft }), primary: !view.free, onClick: function () {
        Ads.showRewarded({
          placement: 'wheel',
          onReward: function () {
            Economy.noteRewarded('wheel');
            var res = Economy.spin(true);
            toast(res.ok ? t('wheelGot', { name: I18n ? I18n.prizeLabel(res.prize) : res.prize.label }) : t('wheelFail'));
            close(); render();
          },
          onDismiss: function () { toast(t('wheelDismiss')); },
          onUnavailable: function () { toast(t('noAd')); }
        });
      } });
    }
    actions.push({ label: t('close'), onClick: close });
    open(t('wheel'), '<p>' + t('wheelHelp') + '</p><div class="prize-list">' + list + '</div>', actions);
  }

  function openTasks() {
    var tasks = Economy.taskView().slice().sort(function (a, b) {
      function rank(task) { return task.done && !task.claimed ? 0 : task.claimed ? 2 : 1; }
      return rank(a) - rank(b);
    });
    var html = tasks.map(function (task) {
      var desc = I18n ? I18n.taskDesc(task) : task.desc;
      return '<p>' + desc + '　' + task.value + '/' + task.goal + '　+' + task.reward +
        (task.claimed ? '　' + t('claimed') : '') + '</p>';
    }).join('');
    var actions = tasks.filter(function (task) { return task.done && !task.claimed; }).map(function (task) {
      var desc = I18n ? I18n.taskDesc(task) : task.desc;
      return { label: t('claimTask', { name: desc }), primary: true, onClick: function () {
        var res = Economy.claimTask(task.id);
        toast(res.ok ? '+' + res.coins : t('cannotClaim'));
        var leftTasks = Economy.taskView();
        var left = leftTasks.filter(function (item) { return !item.claimed; }).length;
        var ready = leftTasks.some(function (item) { return item.done && !item.claimed; });
        var btn = document.getElementById('btn-tasks');
        if (btn) {
          btn.classList.toggle('has-dot', ready);
          btn.textContent = left ? t('tasksLeft', { n: left }) : t('tasks');
        }
        openTasks();
      } };
    });
    actions.push({ label: t('close'), onClick: close });
    var ach = ECONOMY_CONFIG.achievements.map(function (a) {
      var got = Economy.getState().achievements[a.id];
      var prize = a.charm ? (t('charm') + (a.reward ? ' +' + a.reward : '')) : ('+' + a.reward);
      return '<p>' + (got ? t('achDone') : t('achTodo')) + '　' + a.desc + '　' + prize + '</p>';
    }).join('');
    open(t('tasksAch'), html + '<h3>' + t('achievements') + '</h3>' + ach, actions);
  }

  function openShop() {
    var items = Economy.shopView();
    var html = items.map(function (item) {
      var name = I18n ? I18n.themeName(item) : item.name;
      var state = item.equipped ? t('equipped') : item.owned ? t('owned') : item.price + ' ' + t('coins');
      return '<p>' + name + '　' + state + '</p>';
    }).join('');
    var actions = [];
    items.forEach(function (item) {
      var name = I18n ? I18n.themeName(item) : item.name;
      if (!item.owned) {
        actions.push({ label: t('buy', { name: name }), onClick: function () {
          var res = Economy.buyTheme(item.id);
          toast(res.ok ? t('bought', { name: name }) : t('shopFail'));
          close(); render();
        } });
      } else if (!item.equipped) {
        actions.push({ label: t('equip', { name: name }), onClick: function () {
          Economy.equipTheme(item.id);
          close(); render();
        } });
      }
    });
    actions.push({ label: t('close'), onClick: close });
    open(t('shopTitle'), '<p>' + t('shopHelp') + '</p>' + html, actions);
  }

  function watchCoins() {
    var gate = Economy.coinAdStatus();
    if (!gate.ok) {
      toast(gate.reason === 'cooldown' ? t('adWait') : t('adCap'));
      return;
    }
    Ads.showRewarded({
      placement: 'coins',
      onReward: function () {
        var res = Economy.noteRewarded('coins');
        if (!res.ok) { toast(t('adMiss')); return; }
        var extra = (res.chests || []).map(function (c) { return c.label; }).join('、');
        toast(t('adGain', { n: ECONOMY_CONFIG.coinAd.reward }) + (extra ? '，' + extra : ''));
        render();
      },
      onDismiss: function () { toast(t('adNoCoins')); },
      onUnavailable: function () { toast(t('noAd')); }
    });
  }

  function openSettings() {
    var pref = Feel.read();
    open(t('settings'), '<p>' + t('settingsHelp') + '</p>', [
      { label: pref.sound ? t('soundOn') : t('soundOff'), primary: pref.sound, onClick: function () { Feel.toggle('sound'); close(); openSettings(); } },
      { label: pref.music ? t('musicOn') : t('musicOff'), primary: pref.music, onClick: function () { Feel.toggle('music'); close(); openSettings(); } },
      { label: pref.vibrate ? t('vibrateOn') : t('vibrateOff'), primary: pref.vibrate, onClick: function () { Feel.toggle('vibrate'); close(); openSettings(); } },
      { label: pref.shake ? t('shakeOn') : t('shakeOff'), primary: pref.shake, onClick: function () { Feel.toggle('shake'); close(); openSettings(); } },
      { label: I18n ? I18n.langLabel() : '語言：繁中', onClick: function () { if (I18n) I18n.toggle(); close(); openSettings(); } },
      { label: t('close'), onClick: close }
    ]);
  }

  document.getElementById('btn-settings').addEventListener('click', openSettings);
  if (window.I18n) I18n.onChange(function () { close(); render(); });
  Ads.mount(document.getElementById('ad-home'), 'home');
  render();
})();
