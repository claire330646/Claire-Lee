/**
 * 摺線工坊的畫面。手指要一路按著走完；中途抬手就重來這一筆。
 * 快速拖過節點時，沿軌跡補點，避免漏掉中間的點。
 */
(function () {
  'use strict';

  var Logic = window.StrokeLogic;
  var LEVELS = window.StrokeLevels;
  var save = Progress.load('stroke');
  var levelIndex = Math.min(Math.max(1, save.current || 1), save.unlocked || 1) - 1;
  var points = [];
  var traced = { path: [], done: false, illegal: null };
  var fails = 0;
  var won = false;
  var perk = { takeHint: function () { return false; }, takeBooster: function () { return false; } };
  var hintId = null;
  var drawing = false;
  var lifted = null;

  var shell = Shell.mount({
    gameId: 'stroke',
    helpHtml:
      '<p>用手指沿線走，每條線只能走一次，節點可以經過很多次。全部走完就過關。</p>' +
      '<p>必須一次按著走完。中途抬手，這一筆會重來。沒有連著的點不會被記下來。</p>' +
      '<p>前 3 關要從標示的起點開始，後面的關可以自己選起點。</p>' +
      '<p>三星不能中途抬手。抬手次數在線數的八分之一以內（至少 1 次）是兩星。</p>'
  });
  Economy.notePlay('stroke');

  function price() { return ECONOMY_CONFIG.prices; }
  function go(game) { location.href = '../' + game.slug + '/index.html'; }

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
    var prev = CATALOG.prev('stroke');
    var next = CATALOG.next('stroke');
    var tools = [];
    if (prev && prev.status === 'playable') tools.push({ label: '上一款', onClick: function () { go(prev); } });
    tools.push(
      { label: '選關', onClick: openLevels },
      { label: '重玩', onClick: askRestart },
      Shell.undoButton(shell, perk, {
        disabled: function () { return won || !strokeCanUndo(); },
        ready: function () { return !won && strokeCanUndo(); },
        apply: undoStroke
      }),
      { label: hintLabel(), onClick: askHint },
      { label: skipLabel(), onClick: askSkip }
    );
    if (next && next.status === 'playable') tools.push({ label: '下一款', onClick: function () { go(next); } });
    else tools.push({ label: '下一款即將推出', disabled: true, onClick: function () {} });
    shell.setTools(tools);
    shell.nudgeHint(fails >= 1 && !won);
  }
  Economy.onChange(function () { paintTools(); });

  function load(index) {
    levelIndex = index;
    points = [];
    traced = { path: [], done: false, illegal: null };
    fails = 0;
    won = false;
    hintId = null;
    drawing = false;
    lifted = null;
    save.current = LEVELS[index].id;
    Progress.save('stroke', save);
    var level = LEVELS[index];
    shell.setSubtitle('第 ' + level.id + ' 關' + (level.start == null ? ' · 自選起點' : ' · 指定起點'));
    shell.close();
    perk = Shell.beginPerks(shell);
    render();
    if (perk.takeBooster()) showHint();
  }

  function render() {
    var level = LEVELS[levelIndex];
    var used = {};
    for (var i = 1; i < traced.path.length; i++) {
      var a = traced.path[i - 1];
      var b = traced.path[i];
      for (var e = 0; e < level.edges.length; e++) {
        if (used[e]) continue;
        var edge = level.edges[e];
        if ((edge[0] === a && edge[1] === b) || (edge[0] === b && edge[1] === a)) { used[e] = true; break; }
      }
    }
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.classList.add('ink');
    svg.id = 'ink';
    level.edges.forEach(function (edge, index) {
      var n1 = level.nodes.filter(function (n) { return n.id === edge[0]; })[0];
      var n2 = level.nodes.filter(function (n) { return n.id === edge[1]; })[0];
      var line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', n1.x); line.setAttribute('y1', n1.y);
      line.setAttribute('x2', n2.x); line.setAttribute('y2', n2.y);
      if (used[index]) line.classList.add('used');
      if (hintId != null && ((edge[0] === hintId && traced.path[traced.path.length - 1] === edge[1]) || (edge[1] === hintId && traced.path[traced.path.length - 1] === edge[0]) || (!traced.path.length && (edge[0] === hintId || edge[1] === hintId) && level.start === hintId))) {
        line.classList.add('hint');
      }
      svg.appendChild(line);
    });
    level.nodes.forEach(function (n) {
      var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', n.x); c.setAttribute('cy', n.y); c.setAttribute('r', '8');
      c.classList.add('node');
      if (level.start === n.id) c.classList.add('start');
      if (traced.path.indexOf(n.id) >= 0) c.classList.add('on');
      if (traced.illegal === n.id) c.classList.add('bad');
      if (hintId === n.id) c.classList.add('start');
      svg.appendChild(c);
    });
    svg.addEventListener('pointerdown', onDown);
    svg.addEventListener('pointermove', onMove);
    svg.addEventListener('pointerup', onUp);
    svg.addEventListener('pointercancel', onCancel);
    svg.addEventListener('touchmove', function (ev) { ev.preventDefault(); }, { passive: false });
    shell.stage.innerHTML = '';
    shell.stage.appendChild(svg);
    var left = level.edges.length - Object.keys(used).length;
    var goal = fails ? '已抬手 ' + fails + ' 次，三星要 0 次。' : '中途抬手會少一顆星。';
    shell.setStatus((level.start == null ? '還有 ' + left + ' 條線。可以從任一端點開始。' : '還有 ' + left + ' 條線。請從標示的起點開始。') + goal);
    paintTools();
    if (level.id === 1 && level.start != null && !(save.done && save.done[1])) {
      Shell.coach({ gameId: 'stroke', text: '從這個點開始', target: svg.querySelector('.node.start'), pad: 28 });
    } else Shell.clearCoach();
    if (level.id === 3) Shell.once(shell, 'stroke-branch', '有的點連著不只一條線，每條都要走一次。');
    if (level.id === 4) Shell.once(shell, 'stroke-free', '從這一關開始，可以自己選起點。');
  }

  function viewPoint(ev) {
    var svg = document.getElementById('ink');
    var rect = svg.getBoundingClientRect();
    return { x: (ev.clientX - rect.left) / rect.width * 100, y: (ev.clientY - rect.top) / rect.height * 100 };
  }

  function onDown(ev) {
    if (ev.isPrimary === false || won) return;
    ev.preventDefault();
    try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch (err) { /* 模擬事件可能沒有指標 */ }
    drawing = true;
    hintId = null;
    if (!traced.path.length) lifted = null;
    points = traced.path.length ? pathPoints(traced.path) : [];
    points.push(viewPoint(ev));
    traced = Logic.trace(LEVELS[levelIndex], points, 12);
    renderKeep();
  }
  function onMove(ev) {
    if (ev.isPrimary === false || !drawing || won) return;
    points.push(viewPoint(ev));
    var before = traced.path.length;
    traced = Logic.trace(LEVELS[levelIndex], points, 12);
    if (traced.path.length > before && window.Feel) Feel.link(traced.path.length);
    if (traced.done) { won = true; drawing = false; win(); return; }
    renderKeep();
  }
  function onUp(ev) {
    if (ev && ev.isPrimary === false) return;
    if (!drawing) return;
    drawing = false;
    if (ev && ev.clientX != null) points.push(viewPoint(ev));
    traced = Logic.trace(LEVELS[levelIndex], points, 12);
    if (traced.done) { won = true; win(); return; }
    if (won) return;
    if (traced.path.length) {
      lifted = traced.path.slice();
      fails += 1;
      shell.toast('抬手了，這一筆重來');
      if (Economy.getState().winStreak) {
        var freeStroke = perk.hintsLeft && perk.hintsLeft() > 0;
        Shell.dangerOffer(shell, {
          key: 'stroke-lift',
          price: freeStroke ? 0 : price().hint,
          buyLabel: '提示 ' + price().hint,
          placement: 'hint',
          onBuy: function () { if (freeStroke) perk.takeHint(); showHint(); }
        });
      }
    }
    points = [];
    traced = { path: [], done: false, illegal: null };
    render();
  }
  function pathPoints(path) {
    var level = LEVELS[levelIndex];
    return path.map(function (id) {
      var node = Logic.nodeById(level, id);
      return { x: node.x, y: node.y };
    });
  }
  function strokeCanUndo() {
    return traced.path.length > 0 || !!(lifted && lifted.length);
  }
  function undoStroke() {
    if (traced.path.length) {
      traced = { path: traced.path.slice(0, -1), done: false, illegal: null };
      points = pathPoints(traced.path);
      drawing = false;
      render();
      return;
    }
    traced = { path: lifted.slice(), done: false, illegal: null };
    points = pathPoints(traced.path);
    lifted = null;
    drawing = false;
    render();
  }
  function onCancel(ev) {
    if (ev && ev.isPrimary === false) return;
    drawing = false;
    points = [];
    traced = { path: [], done: false, illegal: null };
    shell.toast('已取消');
    render();
  }

  /** 拖曳中不要整頁重畫工具列，只更新圖。 */
  function renderKeep() {
    var parent = document.getElementById('ink');
    if (!parent) { render(); return; }
    var level = LEVELS[levelIndex];
    var used = {};
    for (var i = 1; i < traced.path.length; i++) {
      for (var e = 0; e < level.edges.length; e++) {
        if (used[e]) continue;
        var edge = level.edges[e];
        var a = traced.path[i - 1];
        var b = traced.path[i];
        if ((edge[0] === a && edge[1] === b) || (edge[0] === b && edge[1] === a)) { used[e] = true; break; }
      }
    }
    var lines = parent.querySelectorAll('line');
    lines.forEach(function (line, index) {
      line.classList.toggle('used', !!used[index]);
    });
    var circles = parent.querySelectorAll('circle');
    circles.forEach(function (c, index) {
      var n = level.nodes[index];
      c.classList.toggle('on', traced.path.indexOf(n.id) >= 0);
      c.classList.toggle('bad', traced.illegal === n.id);
    });
  }

  function showHint() {
    hintId = Logic.hintNode(LEVELS[levelIndex], traced.path);
    render();
    shell.toast(hintId == null ? '現在沒有建議' : '沿著亮起來的方向走');
  }

  function askHint() {
    if (won || drawing) return;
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
    var level = LEVELS[levelIndex];
    if (!kept) Economy.breakStreak();
    if (!save.done[level.id]) save.done[level.id] = { stars: 0, skipped: true };
    save.unlocked = Math.max(save.unlocked, level.id + 1);
    Progress.save('stroke', save);
    shell.modal({
      title: '已略過',
      html: '<p>這一關以 0 星計入過關。' + (kept ? '連勝已守住。' : '連勝已中斷。') + '</p>',
      actions: [
        { label: level.id < LEVELS.length ? '下一關' : '回首頁', primary: true, onClick: function () {
          if (level.id < LEVELS.length) goNext();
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
    var level = LEVELS[levelIndex];
    var stars = Logic.starsFor(fails, level.par || level.edges.length);
    var first = !save.firstReward[level.id];
    var prev = save.done[level.id] ? save.done[level.id].stars : 0;
    save.done[level.id] = { stars: Math.max(prev, stars), skipped: false };
    save.firstReward[level.id] = true;
    save.unlocked = Math.max(save.unlocked, level.id + 1);
    Progress.save('stroke', save);
    var grant = Economy.grantLevel({
      gameId: 'stroke', stars: stars, first: first,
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
            var extra = Economy.grantDouble(grant.pay.plain != null ? grant.pay.plain : grant.pay.coins, true);
            shell.toast('額外 +' + extra.extra + ' 星幣');
          },
          onDismiss: function () { shell.toast('未看完，沒有翻倍'); },
          onUnavailable: function () { shell.toast('目前沒有廣告'); }
        });
      }
    }];
    if (level.id < LEVELS.length) actions.push({ label: '下一關', primary: true, onClick: goNext });
    actions.push({ label: '重玩本關', onClick: askRestart });
    actions.push({ label: '回首頁', onClick: function () { location.href = '../../index.html'; } });
    var dailyBonus = window.Feel ? Feel.onClear('stroke', level.id) : 0;
    var chestText = Shell.takeChests('stroke', save.done);
    shell.modal({
      title: '一筆走完了',
      backdrop: false,
      celebrate: true,
      banner: 'complete',
      stars: stars,
      html: '<p>連勝 ' + grant.streak + '，獲得 <strong data-count="' + grant.pay.coins + '">0</strong> 星幣。</p>' + (Shell.noteGrant ? Shell.noteGrant(shell, grant) : '') + (dailyBonus ? '<p>今日挑戰 +' + dailyBonus + ' 星幣</p>' : '') + (chestText ? '<p>' + chestText + '。</p>' : ''),
      actions: actions
    });
    shell.armCountdown();
    shell.setStatus('過關了');
  }

  paintTools();
  load(levelIndex);
})();
