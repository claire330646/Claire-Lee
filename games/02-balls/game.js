/**
 * 彩球歸位的畫面。先點來源管，再點目的管。再點來源可取消。
 */
(function () {
  'use strict';

  var Logic = window.BallsLogic;
  var LEVELS = window.BallsLevels;
  var save = Progress.load('balls');
  var levelIndex = Math.min(Math.max(1, save.current || 1), save.unlocked || 1) - 1;
  var tubes = [];
  var selected = null;
  var moves = 0;
  var hintsUsed = 0;
  var perk = { takeHint: function () { return false; }, takeBooster: function () { return false; } };
  var undo = [];
  var addedTube = false;
  var won = false;
  var busy = false;
  var hintMark = null;
  var misses = 0;

  var shell = Shell.mount({
    gameId: 'balls',
    helpHtml:
      '<p>點一支管子，再點另一支，頂端的一顆球會移過去。</p>' +
      '<p>目的管要有空位，而且是空的，或頂端跟這顆球同色又同符號。再點同一支可以取消。不能移的話，管子會搖一下，盤面不變。</p>' +
      '<p>每一管都是空的，或剛好 4 顆相同的球，就過關。顏色各有自己的符號。一管湊滿時會提示。</p>' +
      '<p>三星要在這一關的標準步數以內，而且沒用提示。多 4 步以內、提示最多 1 次是兩星。</p>'
  });
  Economy.notePlay('balls');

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
  function tubeLabel() {
    if (addedTube) return '已加空管';
    var s = Economy.getState();
    if (s.coins >= price().extraTube) return '空管 ' + price().extraTube;
    return '廣告 · 空管';
  }

  function paintTools() {
    var prev = CATALOG.prev('balls');
    var next = CATALOG.next('balls');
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
      { label: tubeLabel(), disabled: addedTube, onClick: askTube },
      { label: skipLabel(), onClick: askSkip }
    );
    if (next && next.status === 'playable') tools.push({ label: '下一款', onClick: function () { go(next); } });
    else tools.push({ label: '下一款即將推出', disabled: true, onClick: function () {} });
    shell.setTools(tools);
    shell.nudgeHint(misses >= 2 && !won);
  }
  Economy.onChange(function () { paintTools(); });

  function symbol(kind) {
    if (kind === 'circle') return '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="4" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
    if (kind === 'square') return '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="5" y="5" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
    if (kind === 'triangle') return '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4 L16 16 H4 Z" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
    if (kind === 'diamond') return '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3 L16 10 L10 17 L4 10 Z" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
    if (kind === 'star') return '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3 L12 8 H17 L13 11 L14.5 16 L10 13 L5.5 16 L7 11 L3 8 H8 Z" fill="currentColor"/></svg>';
    return '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13 4 a5 5 0 1 0 0 12 a3.5 3.5 0 1 1 0-12 Z" fill="currentColor"/></svg>';
  }

  function load(index) {
    levelIndex = index;
    var level = LEVELS[index];
    tubes = Logic.clone(level.tubes);
    selected = null;
    moves = 0;
    hintsUsed = 0;
    undo = [];
    addedTube = false;
    won = false;
    busy = false;
    hintMark = null;
    misses = 0;
    save.current = level.id;
    Progress.save('balls', save);
    shell.setSubtitle('第 ' + level.id + ' 關 · ' + level.colors + ' 色');
    shell.close();
    perk = Shell.beginPerks(shell);
    if (perk.takeBooster()) {
      tubes = tubes.concat([[]]);
      addedTube = true;
    }
    render();
  }

  function render() {
    var wrap = document.createElement('div');
    wrap.className = 'tubes';
    tubes.forEach(function (tube, index) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tube';
      btn.dataset.i = String(index);
      if (selected === index) btn.classList.add('is-on');
      if (tube.length === 4 && tube.every(function (b) { return b === tube[0]; })) btn.classList.add('is-done');
      if (hintMark && (hintMark.from === index || hintMark.to === index)) btn.classList.add('is-hint');
      var visual = [];
      for (var n = tube.length; n < 4; n++) visual.push(null);
      for (var j = tube.length - 1; j >= 0; j--) visual.push(tube[j]);
      visual.forEach(function (ball) {
        var slot = document.createElement('span');
        slot.className = 'ball';
        if (ball === null) { slot.style.visibility = 'hidden'; }
        else {
          var color = Logic.COLORS[ball];
          slot.style.background = color.hex;
          slot.style.color = ball === 5 ? '#fff' : '#0b1f4a';
          slot.innerHTML = symbol(color.symbol);
          slot.setAttribute('aria-label', color.name);
        }
        btn.appendChild(slot);
      });
      btn.setAttribute('aria-label', '第 ' + (index + 1) + ' 管');
      btn.addEventListener('pointerup', function (ev) {
        if (ev.isPrimary === false) return;
        if (ev.pointerType === 'mouse' && ev.button !== 0) return;
        onTube(index);
      });
      wrap.appendChild(btn);
    });
    shell.stage.innerHTML = '';
    shell.stage.appendChild(wrap);
    var par = LEVELS[levelIndex] && LEVELS[levelIndex].par;
    shell.setStatus('已移動 ' + moves + ' 次' + (par ? '，三星要在 ' + par + ' 次以內' : '') + '。');
    if (!won && Logic.legalMoves(tubes).length === 0) {
      Shell.dangerOffer(shell, {
        key: 'balls-stuck',
        price: addedTube ? price().hint : price().extraTube,
        buyLabel: addedTube ? ('提示 ' + price().hint) : ('空管 ' + price().extraTube),
        placement: addedTube ? 'hint' : 'tube',
        onBuy: function () {
          if (!addedTube) { addedTube = true; tubes = tubes.concat([[]]); render(); shell.toast('多了一支空管'); return; }
          showHint();
        }
      });
    } else Shell.clearDanger(shell, 'balls');
    paintTools();
    if (LEVELS[levelIndex].id === 1 && !(save.done && save.done[1])) {
      var from = (LEVELS[levelIndex].solution[0] || {}).from || 0;
      Shell.coach({ gameId: 'balls', text: '先點這支管子', target: wrap.querySelector('[data-i="' + from + '"]') });
    } else Shell.clearCoach();
    var ballId = LEVELS[levelIndex].id;
    if (ballId === 2) Shell.once(shell, 'balls-longer', '步數變多了。空管還是兩支，先把同色靠在一起。');
    if (ballId === 3) Shell.once(shell, 'balls-color4', '多了一種顏色，移法沒有變。');
  }

  function popTube(index) {
    var el = shell.stage.querySelector('[data-i="' + index + '"]');
    if (!el) return;
    el.classList.remove('is-pop');
    void el.offsetWidth;
    el.classList.add('is-pop');
  }

  function shake(index) {
    var el = shell.stage.querySelector('[data-i="' + index + '"]');
    if (!el) return;
    el.classList.remove('is-shake');
    void el.offsetWidth;
    el.classList.add('is-shake');
  }

  function onTube(index) {
    if (won || busy) return;
    hintMark = null;
    if (selected === null) {
      if (!tubes[index].length) { shake(index); shell.toast('這支是空的'); return; }
      selected = index;
      render();
      return;
    }
    if (selected === index) {
      selected = null;
      shell.toast('已取消');
      render();
      return;
    }
    var result = Logic.tryMove(tubes, selected, index);
    if (!result.ok) {
      misses += 1;
      shake(index);
      if (window.Feel) Feel.bad();
      shell.nudgeHint(misses >= 2);
      shell.toast('不能放進這支管子');
      return;
    }
    misses = 0;
    var from = selected;
    var colorId = tubes[from][tubes[from].length - 1];
    undo.push(Logic.clone(tubes));
    tubes = result.tubes;
    moves += 1;
    selected = null;
    busy = true;
    pour(from, index, colorId, function () {
      busy = false;
      if (window.Feel) {
        var destNow = tubes[index];
        var filledNow = destNow.length === 4 && destNow.every(function (b) { return b === destNow[0]; });
        if (filledNow) Feel.fill();
        else Feel.pour();
      }
      var dest = tubes[index];
      var filled = dest.length === 4 && dest.every(function (b) { return b === dest[0]; });
      if (filled && !Logic.isWin(tubes)) shell.toast('這管歸位了');
      if (Logic.isWin(tubes)) win();
      else {
        render();
        if (filled) popTube(index);
      }
    });
  }

  function pour(from, to, colorId, done) {
    var finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      if (ghost && ghost.parentNode) ghost.remove();
      done();
    }
    var ghost = null;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var srcTube = shell.stage.querySelector('[data-i="' + from + '"]');
    var destTube = shell.stage.querySelector('[data-i="' + to + '"]');
    var src = null;
    if (srcTube) {
      var balls = srcTube.querySelectorAll('.ball');
      for (var i = 0; i < balls.length; i++) {
        if (balls[i].style.visibility !== 'hidden') { src = balls[i]; break; }
      }
    }
    if (reduce || !src || !destTube || !src.animate) { finish(); return; }
    var sr = src.getBoundingClientRect();
    var dr = destTube.getBoundingClientRect();
    ghost = src.cloneNode(true);
    ghost.className = 'ball pour-ball';
    ghost.style.position = 'fixed';
    ghost.style.left = sr.left + 'px';
    ghost.style.top = sr.top + 'px';
    ghost.style.width = sr.width + 'px';
    ghost.style.height = sr.height + 'px';
    ghost.style.margin = '0';
    ghost.style.zIndex = '45';
    ghost.style.pointerEvents = 'none';
    var color = Logic.COLORS[colorId];
    ghost.style.background = color.hex;
    document.body.appendChild(ghost);
    src.style.visibility = 'hidden';
    var x2 = (dr.left + dr.width / 2) - (sr.left + sr.width / 2);
    var y2 = dr.top + 12 - sr.top;
    var anim = ghost.animate([
      { transform: 'translate(0px, 0px)' },
      { transform: 'translate(' + (x2 / 2) + 'px, ' + (Math.min(0, y2) - 64) + 'px)', offset: 0.45 },
      { transform: 'translate(' + x2 + 'px, ' + y2 + 'px)' }
    ], { duration: 320, easing: 'ease-in' });
    anim.onfinish = finish;
    setTimeout(finish, 420);
  }

  function doUndo() {
    if (!undo.length || won) return;
    tubes = undo.pop();
    moves = Math.max(0, moves - 1);
    selected = null;
    hintMark = null;
    render();
  }

  function showHint(free) {
    if (!free) hintsUsed += 1;
    var move = Logic.hintMove(tubes);
    if (!move) { shell.toast('現在沒有可移動的球'); return; }
    hintMark = move;
    selected = move.from;
    render();
    shell.toast('把第 ' + (move.from + 1) + ' 管的頂球移到第 ' + (move.to + 1) + ' 管');
  }

  function askHint() {
    if (won) return;
    if (perk.takeHint()) { showHint(true); return; }
    if (Economy.takeHintTicket()) { showHint(); return; }
    if (Economy.canSpend(price().hint)) { Economy.spend(price().hint); showHint(); return; }
    shell.modal({
      title: '星幣不足',
      html: '<p>看完廣告可免費看一次提示。中途關閉不會給。</p>',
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

  function askTube() {
    if (addedTube || won) return;
    function grant() {
      addedTube = true;
      tubes = tubes.concat([[]]);
      selected = null;
      render();
      shell.toast('多了一支空管');
    }
    if (Economy.canSpend(price().extraTube)) { Economy.spend(price().extraTube); grant(); return; }
    shell.modal({
      title: '加一支空管',
      html: '<p>需要 ' + price().extraTube + ' 星幣。星幣不夠時，看完廣告也能加一支。</p>',
      actions: [
        { label: '廣告 · 免費空管', primary: true, onClick: function () {
          Ads.showRewarded({
            placement: 'tube',
            onReward: function () { Economy.noteRewarded('tube'); shell.close(); grant(); },
            onDismiss: function () { shell.toast('未看完，沒有空管'); },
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
    Progress.save('balls', save);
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
    won = true;
    var level = LEVELS[levelIndex];
    var stars = Logic.starsFor(moves, level.par || level.solution.length, hintsUsed);
    var first = !save.firstReward[level.id];
    var prev = save.done[level.id] ? save.done[level.id].stars : 0;
    save.done[level.id] = { stars: Math.max(prev, stars), skipped: false };
    save.firstReward[level.id] = true;
    save.unlocked = Math.max(save.unlocked, level.id + 1);
    Progress.save('balls', save);
    var grant = Economy.grantLevel({
      gameId: 'balls', stars: stars, first: first,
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
    var dailyBonus = window.Feel ? Feel.onClear('balls', level.id) : 0;
    var chestText = Shell.takeChests('balls', save.done);
    shell.modal({
      title: '顏色都歸位了',
      backdrop: false,
      celebrate: true,
      banner: 'complete',
      stars: stars,
      html: '<p>移動 ' + moves + ' 次。連勝 ' + grant.streak + '，獲得 <strong data-count="' + grant.pay.coins + '">0</strong> 星幣。</p>' + (Shell.noteGrant ? Shell.noteGrant(shell, grant) : '') + (dailyBonus ? '<p>今日挑戰 +' + dailyBonus + ' 星幣</p>' : '') + (chestText ? '<p>' + chestText + '。</p>' : ''),
      actions: actions
    });
    shell.armCountdown();
    shell.setStatus('過關了');
  }

  paintTools();
  load(levelIndex);
})();
