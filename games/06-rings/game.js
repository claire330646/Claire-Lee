/**
 * 旋紋解鎖的畫面。點環或按下方按鈕都會順時針轉 45 度。
 * 缺口對準上方標記時，才能拆掉目前最外層。
 */
(function () {
  'use strict';

  var Logic = window.RingsLogic;
  var LEVELS = window.RingsLevels;
  var NAMES = ['外環', '二環', '三環', '內環'];
  var COLORS = ['#1ea7ff', '#ff7b1a', '#22d15e', '#9d4edd'];
  var save = Progress.load('rings');
  var levelIndex = Math.min(Math.max(1, save.current || 1), save.unlocked || 1) - 1;
  var rotations = [];
  var removed = 0;
  var undo = [];
  var moves = 0;
  var won = false;
  var perk = { takeHint: function () { return false; }, takeBooster: function () { return false; } };
  var hintRing = null;
  var driven = [];
  var driveTimer = 0;

  var shell = Shell.mount({
    gameId: 'rings',
    helpHtml:
      '<p>點圓環，或按下面的按鈕，環會順時針轉 45 度。</p>' +
      '<p>上方有一個固定標記。只有目前最外層的缺口對準標記時，才能按解鎖把它拆掉。</p>' +
      '<p>第 4 關起，有些環帶著齒輪。轉動它時，標示的另一環會逆時針轉 45 度。全部拆完就過關。</p>' +
      '<p>三星要在標準操作次數以內。多 4 次以內是兩星。</p>'
  });
  Economy.notePlay('rings');

  function price() { return ECONOMY_CONFIG.prices; }
  function go(game) { location.href = '../' + game.slug + '/index.html'; }
  function level() { return LEVELS[levelIndex]; }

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
    var prev = CATALOG.prev('rings');
    var next = CATALOG.next('rings');
    var tools = [];
    if (prev && prev.status === 'playable') tools.push({ label: '上一款', onClick: function () { go(prev); } });
    tools.push(
      { label: '選關', onClick: openLevels },
      { label: '重玩', onClick: askRestart },
      Shell.undoButton(shell, perk, {
        disabled: function () { return undo.length === 0 || won; },
        ready: function () { return undo.length > 0 && !won; },
        apply: doUndo
      }),
      { label: hintLabel(), onClick: askHint },
      { label: skipLabel(), onClick: askSkip }
    );
    for (var i = removed; i < rotations.length; i++) {
      tools.push({ label: '轉' + NAMES[i], onClick: (function (ring) { return function () { spin(ring); }; })(i) });
    }
    if (next && next.status === 'playable') tools.push({ label: '下一款', onClick: function () { go(next); } });
    else tools.push({ label: '下一款即將推出', disabled: true, onClick: function () {} });
    shell.setTools(tools);
    shell.nudgeHint(moves >= 4 && !won && Logic.unlock(rotations, removed) == null);
  }
  Economy.onChange(function () { paintTools(); });

  function load(index) {
    levelIndex = index;
    rotations = LEVELS[index].rotations.slice();
    removed = 0;
    undo = [];
    moves = 0;
    won = false;
    hintRing = null;
    driven = [];
    save.current = LEVELS[index].id;
    Progress.save('rings', save);
    shell.setSubtitle('第 ' + LEVELS[index].id + ' 關 · ' + rotations.length + ' 環');
    shell.close();
    perk = Shell.beginPerks(shell);
    render();
    if (perk.takeBooster()) showHint();
  }

  function linkText() {
    return (level().links || []).filter(function (link) {
      return link.driver >= removed && link.follower >= removed;
    }).map(function (link) {
      return '轉' + NAMES[link.driver] + '會讓' + NAMES[link.follower] + '逆轉';
    }).join('。');
  }

  function render() {
    if (driveTimer) clearTimeout(driveTimer);
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 360 360');
    svg.classList.add('dial');
    svg.id = 'dial';
    var mark = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    mark.setAttribute('points', '180,8 172,24 188,24');
    mark.classList.add('mark');
    svg.appendChild(mark);
    for (var i = rotations.length - 1; i >= removed; i--) {
      var radius = 156 - i * 34;
      var circ = 2 * Math.PI * radius;
      var gap = circ / 8;
      var ring = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      ring.setAttribute('cx', '180');
      ring.setAttribute('cy', '180');
      ring.setAttribute('r', String(radius));
      ring.setAttribute('stroke', COLORS[i]);
      ring.setAttribute('stroke-dasharray', (circ - gap) + ' ' + gap);
      ring.setAttribute('stroke-dashoffset', String(circ * 0.25 + gap / 2));
      ring.style.transformOrigin = '180px 180px';
      ring.style.transform = 'rotate(' + (rotations[i] * 45) + 'deg)';
      ring.classList.add('band');
      if (hintRing === i) ring.classList.add('hint');
      if (driven.indexOf(i) >= 0) ring.classList.add('is-driven');
      ring.dataset.ring = String(i);
      svg.appendChild(ring);
    }
    svg.addEventListener('pointerup', function (ev) {
      if (ev.isPrimary === false) return;
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      var ring = ringAt(ev);
      if (ring != null) spin(ring);
    });
    var note = document.createElement('p');
    note.className = 'link-note';
    note.textContent = linkText() || '這一關的環各自轉動。';
    var unlockBtn = document.createElement('button');
    unlockBtn.type = 'button';
    unlockBtn.className = 'tool-btn' + (Logic.unlock(rotations, removed) != null ? ' is-ready' : '');
    unlockBtn.id = 'btn-unlock';
    unlockBtn.textContent = removed >= rotations.length ? '已全部拆開' : '解鎖' + NAMES[removed];
    unlockBtn.addEventListener('click', tryUnlock);
    shell.stage.innerHTML = '';
    shell.stage.appendChild(svg);
    shell.stage.appendChild(note);
    shell.stage.appendChild(unlockBtn);
    var par = LEVELS[levelIndex] && LEVELS[levelIndex].par;
    shell.setStatus('已操作 ' + moves + ' 次' + (par ? '，三星要在 ' + par + ' 次以內' : '') + '。缺口要對準上方的標記。');
    paintTools();
    if (driven.length) {
      driveTimer = setTimeout(function () {
        driven = [];
        var nodes = document.querySelectorAll('.band.is-driven');
        for (var n = 0; n < nodes.length; n++) nodes[n].classList.remove('is-driven');
      }, 450);
    }
    if (LEVELS[levelIndex].id === 1 && !(save.done && save.done[1])) {
      Shell.coach({
        gameId: 'rings',
        text: '點外環轉動',
        target: svg.querySelector('.band[data-ring="0"]') || svg,
        hit: function (ev) {
          var button = ev.target.closest && ev.target.closest('button');
          if (button && button.textContent.indexOf('轉外環') === 0) return true;
          return ringAt(ev) === 0;
        }
      });
    } else Shell.clearCoach();
    var ringId = LEVELS[levelIndex].id;
    if (ringId === 3) Shell.once(shell, 'rings-three', '多了一環，還是從最外面拆。');
    if (ringId === 4) Shell.once(shell, 'rings-link', '轉標示的環，會讓另一環往反方向轉。');
    if (ringId === 8) Shell.once(shell, 'rings-two', '這一關有兩組連動。');
  }

  function ringAt(ev) {
    var svg = document.getElementById('dial');
    var rect = svg.getBoundingClientRect();
    var x = (ev.clientX - rect.left) / rect.width * 360 - 180;
    var y = (ev.clientY - rect.top) / rect.height * 360 - 180;
    var dist = Math.hypot(x, y);
    var best = null;
    var bestD = 20;
    for (var i = removed; i < rotations.length; i++) {
      var radius = 156 - i * 34;
      var d = Math.abs(dist - radius);
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  function remember() {
    undo.push({ rotations: rotations.slice(), removed: removed });
  }

  function spin(index) {
    if (won || index < removed) return;
    var next = Logic.turn(rotations, removed, index, level().links);
    if (!next) return;
    var prev = rotations.slice();
    remember();
    rotations = next;
    driven = [];
    (level().links || []).forEach(function (link) {
      if (link.driver === index && link.follower >= removed && rotations[link.follower] !== prev[link.follower]) {
        driven.push(link.follower);
      }
    });
    moves += 1;
    hintRing = null;
    if (window.Feel) Feel.tick();
    render();
  }

  function tryUnlock() {
    if (won) return;
    var next = Logic.unlock(rotations, removed);
    if (next == null) {
      if (window.Feel) Feel.bad();
      shell.toast('缺口還沒對準上方標記');
      if (Economy.getState().winStreak) {
        var freeRing = perk.hintsLeft && perk.hintsLeft() > 0;
        Shell.dangerOffer(shell, {
          key: 'rings-miss',
          price: freeRing ? 0 : price().hint,
          buyLabel: '提示 ' + price().hint,
          placement: 'hint',
          onBuy: function () { if (freeRing) perk.takeHint(); showHint(); }
        });
      }
      return;
    }
    if (window.Feel) Feel.ok();
    driven = [];
    remember();
    removed = next;
    moves += 1;
    hintRing = null;
    if (removed >= rotations.length) win();
    else render();
  }

  function doUndo() {
    if (!undo.length || won) return;
    var prev = undo.pop();
    driven = [];
    rotations = prev.rotations;
    removed = prev.removed;
    moves = Math.max(0, moves - 1);
    render();
  }

  function showHint() {
    var path = Logic.solve({ rotations: rotations, links: level().links, id: level().id }, removed);
    if (!path || !path.length) { shell.toast('已經可以拆完'); return; }
    var step = path[0];
    if (step.type === 'unlock') {
      hintRing = null;
      render();
      var btn = document.getElementById('btn-unlock');
      if (btn) btn.classList.add('is-ready');
      shell.toast('現在可以解鎖' + NAMES[removed]);
      return;
    }
    hintRing = step.ring;
    render();
    shell.toast('轉' + NAMES[step.ring]);
  }

  function askHint() {
    if (won) return;
    if (perk.takeHint()) { showHint(); return; }
    if (Economy.takeHintTicket()) { showHint(); return; }
    if (Economy.canSpend(price().hint)) { Economy.spend(price().hint); showHint(); return; }
    shell.modal({
      title: '星幣不足',
      html: '<p>看完廣告可免費看一次下一步。</p>',
      actions: [
        { label: '廣告 · 免費提示', primary: true, onClick: function () {
          Ads.showRewarded({
            placement: 'hint',
            onReward: function () { Economy.noteRewarded('hint'); shell.close(); showHint(); },
            onDismiss: function () { shell.toast('未看完，沒有提示'); },
            onUnavailable: function () { shell.toast('目前沒有廣告'); }
          });
        } },
        { label: '取消', onClick: function () { shell.close(); } }
      ]
    });
  }

  function applySkip(kept) {
    var lv = level();
    if (!kept) Economy.breakStreak();
    if (!save.done[lv.id]) save.done[lv.id] = { stars: 0, skipped: true };
    save.unlocked = Math.max(save.unlocked, lv.id + 1);
    Progress.save('rings', save);
    shell.modal({
      title: '已略過',
      html: '<p>這一關以 0 星計入過關。' + (kept ? '連勝已守住。' : '連勝已中斷。') + '</p>',
      actions: [
        { label: lv.id < LEVELS.length ? '下一關' : '回首頁', primary: true, onClick: function () {
          if (lv.id < LEVELS.length) goNext();
          else location.href = '../../index.html';
        } },
        { label: '留下', onClick: function () { shell.close(); } }
      ]
    });
  }
  function paySkip(kept) {
    shell.modal({
      title: '略過這一關',
      html: '<p>略過以 0 星過關。</p>' + (kept ? '<p>連勝已守住。</p>' : Shell.streakWarning()),
      actions: [
        { label: skipLabel(), primary: true, onClick: function () {
          if (Economy.takeSkipTicket()) { shell.close(); applySkip(kept); return; }
          if (Economy.canSpend(price().skipLevel)) { Economy.spend(price().skipLevel); shell.close(); applySkip(kept); return; }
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
    var stars = Logic.starsFor(moves, level().par || Logic.validateLevel(level()).steps);
    var lv = level();
    var first = !save.firstReward[lv.id];
    var prev = save.done[lv.id] ? save.done[lv.id].stars : 0;
    save.done[lv.id] = { stars: Math.max(prev, stars), skipped: false };
    save.firstReward[lv.id] = true;
    save.unlocked = Math.max(save.unlocked, lv.id + 1);
    Progress.save('rings', save);
    var grant = Economy.grantLevel({
      gameId: 'rings', stars: stars, first: first,
      uniqueCleared: Object.keys(save.done).length, totalLevels: LEVELS.length
    });
    var doubled = false;
    var actions = [{
      label: '廣告 · 獎勵翻倍',
      onClick: function () {
        if (doubled) return;
        Ads.showRewarded({
          placement: 'double',
          onReward: function () {
            doubled = true;
            Economy.noteRewarded('double');
            shell.toast('額外 +' + Economy.grantDouble(grant.pay.plain != null ? grant.pay.plain : grant.pay.coins, true).extra + ' 星幣');
          },
          onDismiss: function () { shell.toast('未看完，沒有翻倍'); },
          onUnavailable: function () { shell.toast('目前沒有廣告'); }
        });
      }
    }];
    if (lv.id < LEVELS.length) actions.push({ label: '下一關', primary: true, onClick: goNext });
    actions.push({ label: '重玩本關', onClick: askRestart });
    actions.push({ label: '回首頁', onClick: function () { location.href = '../../index.html'; } });
    var dailyBonus = window.Feel ? Feel.onClear('rings', lv.id) : 0;
    var chestText = Shell.takeChests('rings', save.done);
    shell.modal({
      title: '環都拆開了',
      backdrop: false,
      celebrate: true,
      banner: 'complete',
      stars: stars,
      html: '<p>操作 ' + moves + ' 次。連勝 ' + grant.streak + '，獲得 <strong data-count="' + grant.pay.coins + '">0</strong> 星幣。</p>' + (Shell.noteGrant ? Shell.noteGrant(shell, grant) : '') + (dailyBonus ? '<p>今日挑戰 +' + dailyBonus + ' 星幣</p>' : '') + (chestText ? '<p>' + chestText + '。</p>' : ''),
      actions: actions
    });
    shell.armCountdown();
    shell.setStatus('過關了');
  }

  paintTools();
  load(levelIndex);
})();
