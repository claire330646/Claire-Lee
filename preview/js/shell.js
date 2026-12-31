/**
 * 遊戲頁共用外框：首頁、說明、星幣、連勝、工具列、對話框、提示。
 * 只給 games/<slug>/index.html 使用（回首頁是 ../../index.html）。
 */
(function (root) {
  'use strict';

  function escapeText(s) {
    return String(s).replace(/[&<>"]/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch];
    });
  }

  function mount(opts) {
    var app = document.getElementById('app');
    var game = root.CATALOG.byId(opts.gameId);
    try { localStorage.setItem('puzzle10:last', JSON.stringify({ id: opts.gameId })); } catch (e) {}
    app.innerHTML =
      '<header class="topbar">' +
        '<a class="ibtn" href="../../index.html">首頁</a>' +
        '<div class="titles"><h1>' + escapeText(game.title) + '</h1><p id="shell-sub"></p></div>' +
        '<button type="button" class="econ-chip" id="econ-chip" aria-label="連勝說明">' +
          '<span class="flame">連勝 <b id="streak-num">0</b> <span id="streak-mult"></span> <b id="streak-badge" class="streak-badge"></b></span>' +
          '<span class="coin-line"><b id="coin-num">0</b> 星幣</span>' +
        '</button>' +
        '<button type="button" class="ibtn" id="shell-set">設定</button>' +
        '<button type="button" class="ibtn" id="shell-help">說明</button>' +
      '</header>' +
      '<div class="toolbar" id="shell-tools"></div>' +
      '<main class="stage" id="shell-stage"></main>' +
      '<div class="ad-slot" id="ad-game"></div>' +
      '<p class="status" id="shell-status"></p>' +
      '<div class="links"><a href="../../docs/privacy.html">隱私權</a><a href="../../docs/about.html">關於</a></div>' +
      '<div class="modal" id="shell-modal" hidden></div>' +
      '<div class="toast" id="shell-toast" hidden></div>';

    var sub = document.getElementById('shell-sub');
    var tools = document.getElementById('shell-tools');
    var stage = document.getElementById('shell-stage');
    var status = document.getElementById('shell-status');
    var modal = document.getElementById('shell-modal');
    var toastEl = document.getElementById('shell-toast');
    var toastTimer = 0;
    var countdownTimer = 0;
    var countTimer = 0;
    var countDelay = 0;
    var idleTimer = 0;
    var hintHeld = false;
    function stopIdle() {
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = 0;
    }
    function armIdle() {
      stopIdle();
      if (!hintHeld) api.nudgeHint(false);
      idleTimer = setTimeout(function () {
        hintHeld = false;
        if (modal.hidden) api.nudgeHint(true);
      }, 20000);
    }
    function isHintButton(node) {
      var btn = node && node.closest && node.closest('.tool-btn');
      if (!btn) return false;
      var text = btn.textContent || '';
      return text.indexOf('提示') >= 0 || text.indexOf('換一組') >= 0;
    }
    function clearCountdown() {
      if (countdownTimer) clearTimeout(countdownTimer);
      countdownTimer = 0;
    }
    function clearCount() {
      if (countDelay) clearTimeout(countDelay);
      countDelay = 0;
      if (countTimer) clearInterval(countTimer);
      countTimer = 0;
    }
    root.addEventListener('pagehide', function () { clearCountdown(); clearCount(); clearCoinAnim(); stopIdle(); });
    document.addEventListener('pointerdown', function (ev) {
      if (isHintButton(ev.target)) {
        hintHeld = true;
        stopIdle();
        api.nudgeHint(false);
        idleTimer = setTimeout(function () {
          hintHeld = false;
          if (modal.hidden) api.nudgeHint(true);
        }, 20000);
        return;
      }
      hintHeld = false;
      armIdle();
    });

    var coinTimer = 0;
    var coinDelay = 0;
    function clearCoinAnim() {
      if (coinDelay) clearTimeout(coinDelay);
      coinDelay = 0;
      if (coinTimer) clearInterval(coinTimer);
      coinTimer = 0;
    }
    function refreshEcon(state, delta) {
      state = state || root.Economy.getState();
      var num = document.getElementById('coin-num');
      var target = state.coins;
      var reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
      clearCoinAnim();
      if (delta > 0 && !reduce) {
        var from = Math.max(0, target - delta);
        num.textContent = String(from);
        coinDelay = setTimeout(function () {
          coinDelay = 0;
          var step = 0;
          coinTimer = setInterval(function () {
            step += 1;
            num.textContent = String(Math.round(from + (target - from) * step / 12));
            if (step >= 12) clearCoinAnim();
          }, 40);
        }, 640);
      } else {
        num.textContent = String(target);
      }
      document.getElementById('streak-num').textContent = state.winStreak;
      var mult = root.EconomyPure.multiplier(state.winStreak, root.ECONOMY_CONFIG);
      document.getElementById('streak-mult').textContent = mult > 1 ? '×' + mult : '';
      var stage = root.EconomyPure.stageFor(state.winStreak, root.ECONOMY_CONFIG);
      var badge = document.getElementById('streak-badge');
      if (badge) badge.textContent = stage ? stage.name : '說明';
      if (delta) {
        var chip = document.getElementById('econ-chip');
        var flo = document.createElement('span');
        flo.className = 'coin-float';
        flo.textContent = (delta > 0 ? '+' : '') + delta;
        chip.appendChild(flo);
        setTimeout(function () { if (flo.parentNode) flo.parentNode.removeChild(flo); }, 800);
      }
    }
    root.Economy.onChange(refreshEcon);
    root.Economy.applyTheme();
    refreshEcon(root.Economy.getState(), 0);
    if (root.Ads) root.Ads.mount(document.getElementById('ad-game'), 'game');

    document.getElementById('shell-set').addEventListener('click', function () { openSettings(); });
    function openSettings() {
      var pref = root.Feel ? root.Feel.read() : { sound: true, vibrate: true };
      api.modal({
        title: '設定',
        html: '<p>音效和音樂都由裝置自己合成。音樂預設關閉。畫面震動會跟著系統的減少動態一起停。</p>',
        actions: [
          { label: pref.sound ? '音效：開' : '音效：關', primary: pref.sound, onClick: function () { if (root.Feel) root.Feel.toggle('sound'); openSettings(); } },
          { label: pref.music ? '音樂：開' : '音樂：關', primary: pref.music, onClick: function () { if (root.Feel) root.Feel.toggle('music'); openSettings(); } },
          { label: pref.vibrate ? '震動：開' : '震動：關', primary: pref.vibrate, onClick: function () { if (root.Feel) root.Feel.toggle('vibrate'); openSettings(); } },
          { label: pref.shake ? '畫面震動：開' : '畫面震動：關', primary: pref.shake, onClick: function () { if (root.Feel) root.Feel.toggle('shake'); openSettings(); } },
          { label: '關閉', onClick: function () { api.close(); } }
        ]
      });
    }
    document.getElementById('shell-help').addEventListener('click', function () {
      api.modal({ title: '怎麼玩', html: opts.helpHtml, actions: [{ label: '知道了', primary: true, onClick: function () { api.close(); } }] });
    });
    document.getElementById('econ-chip').addEventListener('click', function () { openStreakPanel(api); });

    function renderTools(list) {
      tools.innerHTML = '';
      var freeHints = api.freeHintCount ? api.freeHintCount() : 0;
      (list || []).forEach(function (btn) {
        var el = document.createElement('button');
        el.type = 'button';
        el.className = 'tool-btn' + (btn.primary ? ' primary' : '');
        el.textContent = btn.label;
        if (freeHints > 0 && el.textContent.indexOf('提示') === 0) el.textContent = '提示 免費';
        if (api.freeBooster && el.textContent.indexOf('換一組') === 0) el.textContent = '換一組 免費';
        if (el.textContent.indexOf('免費') >= 0) el.classList.add('is-perk');
        if (btn.disabled) el.disabled = true;
        el.addEventListener('click', function () {
          if (root.Feel) root.Feel.tap();
          if (btn.onClick) btn.onClick();
        });
        tools.appendChild(el);
      });
      if (api.perkArrive) {
        if (!api.perkAt) api.perkAt = Date.now();
        if (Date.now() - api.perkAt < 1400) {
          var marked = tools.querySelectorAll('.is-perk');
          for (var m = 0; m < marked.length; m++) marked[m].classList.add('is-arrive');
          if (!document.getElementById('perk-drop')) {
            var drop = document.createElement('div');
            drop.id = 'perk-drop';
            drop.className = 'perk-drop';
            drop.textContent = '送到 ' + String(api.perkArrive).replace('本關贈送', '').replace('。', '');
            var anchor = document.getElementById('shell-tools');
            if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(drop, anchor.nextSibling);
            setTimeout(function () { if (drop.parentNode) drop.parentNode.removeChild(drop); }, 1400);
          }
        }
      }
    }

    var subBase = '';
    function narrowScreen() {
      return root.matchMedia && root.matchMedia('(max-width: 420px), (max-height: 720px)').matches;
    }
    function compactGoal(text) {
      var raw = String(text || '');
      var found = raw.match(/三星要在 (\d+)/);
      if (found) return '三星≤' + found[1];
      if (raw.indexOf('不要點到被擋') >= 0) return '三星勿受阻';
      if (raw.indexOf('抬手') >= 0) return '三星勿抬手';
      if (raw.indexOf('連消') >= 0 || raw.indexOf('連著消列') >= 0) return '連消加倍';
      return '';
    }
    function paintSub() {
      var goal = narrowScreen() ? compactGoal(status.textContent) : '';
      sub.textContent = goal ? (subBase + ' · ' + goal) : subBase;
    }
    var api = {
      stage: stage,
      gameId: opts.gameId,
      setSubtitle: function (t) { subBase = t || ''; paintSub(); },
      setStatus: function (t) {
        var note = '';
        if (root.Economy && root.EconomyPure && root.EconomyPure.nextMultiplier) {
          var streak = root.Economy.getState().winStreak || 0;
          var next = root.EconomyPure.nextStage(streak, root.ECONOMY_CONFIG);
          var gift = root.EconomyPure.giftLine ? root.EconomyPure.giftLine(streak, api.perkExtra || 0, root.ECONOMY_CONFIG) : '';
          note = (gift || '') + '再贏 ' + next.left + ' 關解鎖' + next.name + '。';
        }
        status.textContent = note ? (t + ' ' + note) : t;
        paintSub();
      },
      setTools: renderTools,
      toast: function (msg) {
        toastEl.hidden = false;
        toastEl.textContent = msg;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toastEl.hidden = true; }, 1800);
      },
      close: function () { clearCountdown(); clearCount(); modal.dataset.cd = ''; modal.hidden = true; modal.innerHTML = ''; armIdle(); },
      modal: function (options) {
        clearCountdown();
        stopIdle();
        modal.dataset.cd = '';
        modal.hidden = false;
        var actions = (options.actions || []).map(function (a, i) {
          return '<button type="button" class="tool-btn' + (a.primary ? ' primary' : '') + '" data-act="' + i + '"' + (a.disabled ? ' disabled' : '') + '>' + escapeText(a.label) + '</button>';
        }).join('');
        var starHtml = '';
        if (typeof options.stars === 'number') {
          starHtml = '<p class="stars">';
          for (var s = 1; s <= 3; s++) {
            starHtml += '<i class="' + (s <= options.stars ? 'on' : '') + '">' + (s <= options.stars ? '★' : '☆') + '</i>';
          }
          starHtml += '</p>';
        }
        modal.innerHTML =
          '<div class="modal-back"' + (options.backdrop === false ? '' : ' data-close="1"') + '></div>' +
          '<div class="modal-card" role="dialog" aria-modal="true" aria-label="' + escapeText(options.title) + '">' +
            '<h2>' + escapeText(options.title) + '</h2>' +
            '<div class="modal-body">' + starHtml + (options.html || '') + '</div>' +
            '<div class="modal-actions">' + actions + '</div>' +
            (options.banner ? '<div class="ad-slot" id="modal-ad"></div>' : '') +
          '</div>';
        if (options.celebrate) {
          modal.querySelector('.modal-card').classList.add('celebrate');
          if (root.Feel) root.Feel.celebrate(opts.gameId);
        }
        if (options.banner && root.Ads) root.Ads.mount(document.getElementById('modal-ad'), options.banner);
        modal.querySelectorAll('[data-count]').forEach(function (el) {
          var target = Math.max(0, Math.floor(+el.getAttribute('data-count') || 0));
          var reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
          if (reduce || !target) { el.textContent = String(target); return; }
          var step = 0;
          clearCount();
          countDelay = setTimeout(function () {
            countDelay = 0;
            countTimer = setInterval(function () {
              step += 1;
              el.textContent = String(Math.round(target * step / 12));
              if (step >= 12) clearCount();
            }, 40);
          }, 640);
        });
        var back = modal.querySelector('[data-close]');
        if (back) back.addEventListener('click', api.close);
        modal.querySelectorAll('[data-act]').forEach(function (el) {
          el.addEventListener('click', function () {
            var action = options.actions[+el.getAttribute('data-act')];
            if (action && action.onClick) action.onClick();
          });
        });
      },
      refreshEcon: refreshEcon,
      flashBoard: function () {
        var reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
        stage.classList.remove('is-back');
        void stage.offsetWidth;
        if (reduce) { api.toast('這一局繼續'); return; }
        stage.classList.add('is-back');
      },
      nudgeHint: function (on) {
        if (hintHeld && on) return;
        tools.querySelectorAll('.tool-btn').forEach(function (el) {
          var text = el.textContent || '';
          var assist = text.indexOf('提示') >= 0 || text.indexOf('換一組') >= 0;
          el.classList.toggle('is-nudge', !!on && assist);
        });
      },
      armCountdown: function () {
        var seconds = (root.ECONOMY_CONFIG && root.ECONOMY_CONFIG.nextCountdownSeconds) || 3;
        var btn = null;
        modal.querySelectorAll('[data-act]').forEach(function (el) {
          if (el.textContent.indexOf('下一關') === 0) btn = el;
        });
        if (!btn) return;
        var token = String(Date.now());
        modal.dataset.cd = token;
        var left = seconds;
        var stopped = false;
        var cancel = document.createElement('button');
        cancel.type = 'button';
        cancel.className = 'tool-btn';
        cancel.textContent = '取消倒數';
        btn.parentNode.insertBefore(cancel, btn.nextSibling);
        function stop() {
          if (stopped) return;
          stopped = true;
          clearCountdown();
          if (modal.dataset.cd === token) modal.dataset.cd = '';
          if (btn.isConnected && btn.textContent.indexOf('下一關') === 0) btn.textContent = '下一關';
          if (cancel.parentNode) cancel.parentNode.removeChild(cancel);
        }
        function step() {
          if (stopped || modal.hidden || modal.dataset.cd !== token) { stop(); return; }
          if (left <= 0) {
            stopped = true;
            clearCountdown();
            if (cancel.parentNode) cancel.parentNode.removeChild(cancel);
            btn.click();
            return;
          }
          btn.textContent = '下一關 ' + left;
          left -= 1;
          countdownTimer = setTimeout(step, 1000);
        }
        step();
        cancel.addEventListener('click', stop);
        modal.querySelectorAll('[data-act]').forEach(function (el) {
          el.addEventListener('click', stop);
        });
      }
    };
    renderTools(opts.tools || []);
    armIdle();
    return api;
  }

  function levelBook(shell, opts) {
    var pageSize = 10;
    var count = opts.count;
    var pages = Math.max(1, Math.ceil(count / pageSize));
    var page = Math.floor(((opts.current || 1) - 1) / pageSize);
    if (page < 0) page = 0;
    if (page >= pages) page = pages - 1;
    function chapterStars(from, to) {
      var sum = 0;
      for (var n = from; n <= to; n++) {
        var done = opts.done && opts.done[n];
        if (done && done.stars) sum += done.stars;
      }
      return sum;
    }
    function show() {
      var start = page * pageSize + 1;
      var end = Math.min(count, start + pageSize - 1);
      var here = chapterStars(start, end);
      var full = (root.ECONOMY_CONFIG && root.ECONOMY_CONFIG.chapterChest && root.ECONOMY_CONFIG.chapterChest.fullStars) || 30;
      var leftStars = Math.max(0, full - here);
      var chestLine = '再 ' + leftStars + ' 星開寶箱';
      if (!leftStars) {
        var bag = {};
        try {
          var chests = root.Economy.getState().chapterChests || {};
          bag = chests[shell.gameId] || {};
        } catch (e) { bag = {}; }
        chestLine = bag[String(page + 1)] ? '本章寶箱已領' : '寶箱可領';
      }
      var prevStars = page > 0 ? chapterStars((page - 1) * pageSize + 1, page * pageSize) : 0;
      var nextStart = (page + 1) * pageSize + 1;
      var nextStars = page < pages - 1 ? chapterStars(nextStart, Math.min(count, nextStart + pageSize - 1)) : 0;
      function claimedMark(chapter) {
        try {
          var bag = (root.Economy.getState().chapterChests || {})[shell.gameId] || {};
          return bag[String(chapter)] ? ' 已領' : '';
        } catch (e) { return ''; }
      }
      var buttons = '';
      for (var id = start; id <= end; id++) {
        var locked = id > opts.unlocked;
        var done = opts.done && opts.done[id];
        var stars = done ? (done.stars || 0) : 0;
        var replay = !!done && stars < 3;
        var mark = done ? ('★' + stars) : (locked ? '鎖' : '');
        var food = opts.levelName ? opts.levelName(id) : '';
        buttons += '<button type="button" class="tool-btn' + (replay ? ' is-replay' : '') + '" data-level="' + id + '"' + (locked ? ' disabled' : '') + (replay ? ' aria-label="第 ' + id + ' 關，可回刷"' : '') + '>' + id + (food ? '<small>' + food + '</small>' : '') + (mark ? ' ' + mark : '') + (replay ? '<span class="replay-tag">補</span>' : '') + '</button>';
      }
      var actions = [
        { label: page === 0 ? '上一章' : ('上一章 ★' + prevStars + claimedMark(page)), disabled: page === 0, onClick: function () { if (page > 0) { page -= 1; show(); } } },
        { label: page >= pages - 1 ? '下一章' : ('下一章 ★' + nextStars + claimedMark(page + 2)), disabled: page >= pages - 1, onClick: function () { if (page < pages - 1) { page += 1; show(); } } }
      ];
      if (chestLine === '寶箱可領' && shell.gameId && root.Economy && root.Economy.claimReadyChapters) {
        actions.unshift({
          label: '領取寶箱',
          primary: true,
          onClick: function () {
            var list = root.Economy.claimReadyChapters(shell.gameId, opts.done) || [];
            shell.toast(list.length ? list.map(function (item) { return '第 ' + item.chapter + ' 章寶箱 +' + item.coins + ' 星幣'; }).join('。') : '已經領過');
            show();
          }
        });
      }
      actions.push({ label: '關閉', onClick: function () { shell.close(); } });
      shell.modal({
        title: (opts.chapterName ? opts.chapterName(page) : ('第 ' + (page + 1) + ' 章')) + ' ★' + here,
        html: '<p class="chapter-label">第 ' + start + '–' + end + ' 關 · 本章 ★' + here + '／' + full + ' · ' + chestLine + '</p><div class="level-grid">' + buttons + '</div>',
        actions: actions
      });
      document.querySelectorAll('#shell-modal [data-level]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (btn.disabled) return;
          if (opts.onPick) opts.onPick(+btn.getAttribute('data-level'));
        });
      });
    }
    show();
  }

  var COACH_KEY = 'puzzle10:coach';
  var coachEl = null;
  var coachGame = '';
  var coachTarget = null;
  var coachPad = 12;
  var coachTest = null;

  function readCoach() {
    try { return JSON.parse(localStorage.getItem(COACH_KEY) || '{}'); } catch (e) { return {}; }
  }

  function placeCoach() {
    if (!coachEl || !coachTarget || !coachTarget.getBoundingClientRect) return;
    var rect = coachTarget.getBoundingClientRect();
    if (!rect.width && !rect.height) return;
    var above = rect.top > 96;
    coachEl.classList.toggle('is-below', !above);
    coachEl.style.left = (rect.left + rect.width / 2) + 'px';
    coachEl.style.top = (above ? rect.top - 6 : rect.bottom + 6) + 'px';
  }

  function dropCoach(mark) {
    if (mark && coachGame) {
      var seen = readCoach();
      seen[coachGame] = 1;
      try { localStorage.setItem(COACH_KEY, JSON.stringify(seen)); } catch (e) { /* 私密模式就只在這一頁收起 */ }
    }
    if (coachEl && coachEl.parentNode) coachEl.parentNode.removeChild(coachEl);
    coachEl = null;
    coachGame = '';
    coachTarget = null;
    coachTest = null;
    document.removeEventListener('pointerdown', onCoachPointer, true);
    window.removeEventListener('resize', placeCoach);
  }

  function onCoachPointer(ev) {
    if (!coachTarget) return;
    var hit = false;
    if (coachTest) hit = !!coachTest(ev);
    else {
      var rect = coachTarget.getBoundingClientRect();
      hit = ev.clientX >= rect.left - coachPad && ev.clientX <= rect.right + coachPad &&
        ev.clientY >= rect.top - coachPad && ev.clientY <= rect.bottom + coachPad;
    }
    if (hit) dropCoach(true);
  }

  /**
   * 第一關、而且這台裝置還沒點過目標時，在目標旁放一個手指。
   * 點到目標才寫入 puzzle10:coach，換關或重畫不會當成已看過。
   */
  function coach(opts) {
    opts = opts || {};
    if (!opts.gameId || !opts.target || readCoach()[opts.gameId]) {
      if (coachGame === opts.gameId) dropCoach(false);
      return;
    }
    coachGame = opts.gameId;
    coachTarget = opts.target;
    coachPad = opts.pad == null ? 12 : opts.pad;
    coachTest = opts.hit || null;
    if (!coachEl) {
      coachEl = document.createElement('div');
      coachEl.className = 'coach';
      coachEl.setAttribute('role', 'note');
      coachEl.innerHTML = '<span class="coach-finger" aria-hidden="true"></span><span class="coach-label"></span>';
      document.body.appendChild(coachEl);
      document.addEventListener('pointerdown', onCoachPointer, true);
      window.addEventListener('resize', placeCoach);
    }
    coachEl.querySelector('.coach-label').textContent = opts.text || '點這裡';
    placeCoach();
  }

  function openStreakPanel(shell) {
    var state = root.Economy.getState();
    shell.modal({
      title: '連勝說明',
      html: root.EconomyPure.streakPanel(state, root.ECONOMY_CONFIG),
      actions: [
        { label: state.charmAuto ? '失敗自動用護符：開' : '失敗自動用護符：關', onClick: function () {
          root.Economy.toggleCharmAuto();
          openStreakPanel(shell);
        } },
        { label: '關閉', primary: true, onClick: function () { shell.close(); } }
      ]
    });
  }

  function guardStreak(shell, opts) {
    opts = opts || {};
    var state = root.Economy.getState();
    if (!state.winStreak) {
      if (opts.onCommit) opts.onCommit(false);
      return;
    }
    if (state.charmAuto && state.streakCharms > 0) {
      var auto = root.Economy.protectStreak({ method: 'charm' });
      if (auto && auto.ok) {
        shell.toast('連勝護符守住了連勝');
        if (opts.onCommit) opts.onCommit(true);
        return;
      }
    }
    var actions = [];
    var price = root.EconomyPure.protectPrice(state.winStreak, root.ECONOMY_CONFIG);
    var cap = root.ECONOMY_CONFIG.winStreak.protect.adDailyCap;
    var used = (state.ads && state.ads.streakSaves) || 0;
    if (used < cap && root.Ads) {
      actions.push({ label: '看廣告守住連勝', primary: true, onClick: function () {
        root.Ads.showRewarded({
          placement: 'streak',
          onReward: function () {
            root.Economy.noteRewarded('streak');
            var saved = root.Economy.protectStreak({ method: 'ad', completed: true });
            if (!saved.ok) { shell.toast('今日守住次數已滿'); return; }
            shell.toast('連勝守住了');
            if (opts.onCommit) opts.onCommit(true);
          },
          onDismiss: function () { shell.toast('未看完，連勝尚未守住'); },
          onUnavailable: function () { shell.toast('目前沒有廣告'); }
        });
      } });
    }
    actions.push({ label: price + ' 星幣守住', onClick: function () {
      var saved = root.Economy.protectStreak({ method: 'coins' });
      if (!saved.ok) { shell.toast('星幣不夠，連勝還沒守住'); return; }
      shell.toast('連勝守住了');
      if (opts.onCommit) opts.onCommit(true);
    } });
    if (state.streakCharms > 0) {
      actions.push({ label: '用護符守住', onClick: function () {
        var saved = root.Economy.protectStreak({ method: 'charm' });
        if (!saved.ok) { shell.toast('沒有護符'); return; }
        shell.toast('護符守住了連勝');
        if (opts.onCommit) opts.onCommit(true);
      } });
    }
    actions.push({ label: '仍要' + (opts.verb || '放棄'), onClick: function () {
      root.Economy.breakStreak();
      if (opts.onCommit) opts.onCommit(false);
    } });
    actions.push({ label: '取消', onClick: function () {
      if (opts.onCancel) opts.onCancel();
      else shell.close();
    } });
    shell.modal({
      title: '連勝要斷了',
      html: '<p>' + root.EconomyPure.lossText(state.winStreak, root.ECONOMY_CONFIG) + '</p><p>守住固定 ' + price + ' 星幣，或看完廣告。守住不算過關。可以改買提示、加管或第 6 格，把這一關打過。</p>',
      actions: actions
    });
  }

  function beginPerks(shell) {
    var offer = root.Economy.offer();
    var comfort = root.Economy.takeComfort();
    if (shell) shell.perkExtra = comfort;
    var hints = (offer.hint || 0) + comfort;
    var undos = offer.undos || 0;
    var booster = offer.booster ? 1 : 0;
    if (shell) {
      shell.freeHintCount = function () { return hints; };
      shell.freeUndoCount = function () { return undos; };
      shell.freeBooster = booster > 0;
      shell.perkArrive = root.EconomyPure.giftLine(root.Economy.getState().winStreak, comfort, root.ECONOMY_CONFIG);
      shell.perkAt = 0;
      shell.dangerOnce = false;
      shell.dangerKey = '';
      var oldBar = document.getElementById('streak-danger');
      if (oldBar) oldBar.remove();
    }
    if (comfort && shell && shell.toast) shell.toast('上一條斷了，這一關多 1 次提示');
    return {
      comfort: comfort,
      hintsLeft: function () { return hints; },
      takeHint: function () {
        if (hints <= 0) return false;
        hints -= 1;
        return true;
      },
      undosLeft: function () { return undos; },
      takeUndo: function () {
        if (undos <= 0) return false;
        undos -= 1;
        return true;
      },
      takeBooster: function () {
        if (booster <= 0) return false;
        booster -= 1;
        if (shell) shell.freeBooster = booster > 0;
        return true;
      }
    };
  }

  function winStreakNote(streak) {
    var state = root.Economy.getState();
    if (streak == null) streak = state.winStreak || 0;
    var next = root.EconomyPure.nextStage(streak, root.ECONOMY_CONFIG);
    var gift = root.EconomyPure.giftLine(streak, 0, root.ECONOMY_CONFIG);
    var send = gift ? gift.replace('本關贈送', '下一關開局將送') : '下一關開局還沒有免費道具。';
    var prev = 0;
    (root.ECONOMY_CONFIG.winStreak.stages || []).forEach(function (stage) {
      if (streak >= stage.min) prev = stage.min;
    });
    var span = Math.max(1, streak + next.left - prev);
    var filled = Math.max(0, Math.min(100, Math.round((streak - prev) / span * 100)));
    return '<p>' + send + '</p>' +
      '<div class="streak-meter" role="img" aria-label="再贏 ' + next.left + ' 關升到' + next.name + '"><span style="width:' + filled + '%"></span></div>' +
      '<p>再贏 ' + next.left + ' 關升到' + next.name + '。</p>';
  }

  function undoLabel(perk) {
    var free = perk && perk.undosLeft ? perk.undosLeft() : 0;
    return root.EconomyPure.undoLabel(free, root.ECONOMY_CONFIG);
  }

  function askUndo(shell, perk, spec) {
    if (!spec || !spec.ready || !spec.ready()) {
      if (shell && shell.toast) shell.toast('沒有可以撤銷的步驟');
      return;
    }
    var free = perk && perk.undosLeft ? perk.undosLeft() : 0;
    var coins = root.Economy.getState().coins || 0;
    var quote = root.EconomyPure.chargeUndo(free, coins, root.ECONOMY_CONFIG);
    function done() {
      spec.apply();
      if (spec.after) spec.after();
    }
    if (quote.method === 'free') {
      if (!perk.takeUndo()) return;
      done();
      if (shell && shell.toast) shell.toast('用了免費撤銷');
      return;
    }
    if (quote.method === 'coins') {
      if (!root.Economy.spend(quote.spent)) {
        if (shell && shell.toast) shell.toast('星幣不夠');
        return;
      }
      done();
      return;
    }
    shell.modal({
      title: '星幣不足',
      html: '<p>撤銷要 ' + quote.price + ' 星幣。看完廣告可以免費撤銷一次。中途關閉不會給，也不扣星幣。</p>',
      actions: [
        { label: '廣告 · 免費撤銷', primary: true, onClick: function () {
          if (!root.Ads) { shell.toast('目前沒有廣告'); return; }
          root.Ads.showRewarded({
            placement: 'undo',
            onReward: function () {
              root.Economy.noteRewarded('undo');
              shell.close();
              if (!spec.ready()) { shell.toast('沒有可以撤銷的步驟'); return; }
              done();
            },
            onDismiss: function () { shell.toast('未看完，沒有撤銷'); },
            onUnavailable: function () { shell.toast('目前沒有廣告'); }
          });
        } },
        { label: '取消', onClick: function () { shell.close(); } }
      ]
    });
  }

  function undoButton(shell, perk, spec) {
    return {
      label: undoLabel(perk),
      disabled: spec.disabled ? spec.disabled() : false,
      onClick: function () { askUndo(shell, perk, spec); }
    };
  }

  function clearDanger(shell) {
    if (shell) shell.dangerKey = '';
    var bar = document.getElementById('streak-danger');
    if (bar) bar.remove();
  }

  function dangerOffer(shell, spec) {
    var streak = root.Economy.getState().winStreak || 0;
    if (!streak || !spec) { clearDanger(shell); return; }
    if (shell.dangerOnce) return;
    if (shell.dangerKey === spec.key && document.getElementById('streak-danger')) return;
    shell.dangerOnce = true;
    shell.dangerKey = spec.key;
    var bar = document.getElementById('streak-danger');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'streak-danger';
      bar.className = 'streak-danger';
      var anchor = document.getElementById('shell-tools');
      if (!anchor || !anchor.parentNode) return;
      anchor.parentNode.insertBefore(bar, anchor.nextSibling);
    }
    var price = spec.price || 0;
    var afford = price <= 0 || root.Economy.canSpend(price);
    bar.innerHTML = '<p>' + root.EconomyPure.lossText(streak, root.ECONOMY_CONFIG) + '</p>';
    var buy = document.createElement('button');
    buy.type = 'button';
    buy.className = 'tool-btn primary';
    buy.textContent = price <= 0 ? (spec.freeLabel || '用免費提示') : (afford ? spec.buyLabel : '看廣告拿一次');
    buy.addEventListener('click', function () {
      if (price <= 0 || root.Economy.spend(price)) {
        if (spec.onBuy) spec.onBuy();
        clearDanger(shell);
        return;
      }
      if (!root.Ads) { shell.toast('星幣不夠'); return; }
      root.Ads.showRewarded({
        placement: spec.placement || 'hint',
        onReward: function () {
          root.Economy.noteRewarded(spec.placement || 'hint');
          if (spec.onBuy) spec.onBuy();
          clearDanger(shell);
        },
        onDismiss: function () { shell.toast('未看完，沒有道具'); },
        onUnavailable: function () { shell.toast('目前沒有廣告'); }
      });
    });
    var later = document.createElement('button');
    later.type = 'button';
    later.className = 'tool-btn';
    later.textContent = '先繼續';
    later.addEventListener('click', function () {
      shell.dangerOnce = true;
      clearDanger(shell);
    });
    bar.appendChild(buy);
    bar.appendChild(later);
  }

  function noteGrant(shell, grant) {
    if (!grant) return '';
    if (grant.stageUp) {
      var reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduce) {
        var chip = document.getElementById('econ-chip');
        if (chip) {
          chip.classList.remove('is-stage');
          void chip.offsetWidth;
          chip.classList.add('is-stage');
          setTimeout(function () { if (chip) chip.classList.remove('is-stage'); }, 700);
        }
        if (root.Feel && root.Feel.stageUp) root.Feel.stageUp();
      }
    }
    var parts = [];
    if (grant.stageUp) parts.push('升到「' + grant.stageUp.name + '」');
    if (grant.chest) parts.push('滿盞 +' + grant.chest + ' 星幣');
    if (grant.every10 && grant.every10.coins) parts.push('滿十 +' + grant.every10.coins + ' 星幣');
    if (grant.every10 && grant.every10.charm) parts.push('護符 +' + grant.every10.charm);
    return (parts.length ? ('<p>' + parts.join('。') + '。</p>') : '') + takeStreakIntro(true) + winStreakNote();
  }

  function takeStreakIntro(asHtml) {
    if ((root.Economy.getState().winStreak || 0) !== 2) return '';
    var seen = readCoach();
    if (seen['streak-intro']) return '';
    seen['streak-intro'] = 1;
    try { localStorage.setItem(COACH_KEY, JSON.stringify(seen)); } catch (e) {}
    var text = '從 2 連勝開始，每關開局會送道具。連勝愈久，送得愈多。';
    return asHtml === false ? text : '<p>' + text + '</p>';
  }

  function streakWarning() {
    if (!root.Economy || !root.EconomyPure || !root.EconomyPure.streakRisk) return '';
    var text = root.EconomyPure.streakRisk(root.Economy.getState().winStreak, root.ECONOMY_CONFIG);
    return text ? '<p>' + text + '</p>' : '';
  }

  function once(shell, key, text) {
    var seen = readCoach();
    if (seen[key]) return;
    seen[key] = 1;
    try { localStorage.setItem(COACH_KEY, JSON.stringify(seen)); } catch (e) { /* 記不住就這次先說 */ }
    if (shell && shell.toast) shell.toast(text);
  }

  function takeChests(gameId, done) {
    if (!root.Economy || !root.Economy.claimReadyChapters) return '';
    var list = root.Economy.claimReadyChapters(gameId, done) || [];
    if (!list.length) return '';
    return list.map(function (item) {
      return '第 ' + item.chapter + ' 章集滿，寶箱 +' + item.coins + ' 星幣';
    }).join('。');
  }

  root.Shell = { mount: mount, levelBook: levelBook, coach: coach, clearCoach: function () { dropCoach(false); }, takeChests: takeChests, streakWarning: streakWarning, once: once, openStreakPanel: openStreakPanel, guardStreak: guardStreak, beginPerks: beginPerks, noteGrant: noteGrant, winStreakNote: winStreakNote, dangerOffer: dangerOffer, clearDanger: clearDanger, takeStreakIntro: takeStreakIntro, undoLabel: undoLabel, askUndo: askUndo, undoButton: undoButton };
})(typeof globalThis !== 'undefined' ? globalThis : this);
