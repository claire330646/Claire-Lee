/**
 * 貨架三連的畫面。只能點每欄最下方的早餐，三個相同會立刻消除。
 */
(function () {
  'use strict';

  var Logic = window.ShelfLogic;
  var LEVELS = window.ShelfLevels;
  var NAMES = {};
  Logic.ITEMS.forEach(function (item) { NAMES[item.id] = item.name; });

  var save = Progress.load('shelf');
  var levelIndex = Math.min(Math.max(1, save.current || 1), save.unlocked || 1) - 1;
  var columns = [];
  var buffer = [];
  var undo = [];
  var picks = 0;
  var extra = false;
  var perk = { takeHint: function () { return false; }, takeBooster: function () { return false; } };
  var won = false;
  var lost = false;
  var busy = false;
  var hintCol = null;

  var shell = Shell.mount({
    gameId: 'shelf',
    helpHtml:
      '<p>每一欄只能拿最下方那一件。拿起後，上面那件才會變成可以選。</p>' +
      '<p>拿到下面的暫存區。三個相同的早餐會立刻消除，剩下的往左靠。先消除，再看有沒有滿格。</p>' +
      '<p>暫存區預設 5 格。貨架和暫存區都空了就過關；消除後仍然放滿就結束。只剩一格時會提醒。</p>' +
      '<p>三星不能多拿，也不能加第 6 格。多拿 6 件以內是兩星。</p>'
  });
  Economy.notePlay('shelf');

  function price() { return ECONOMY_CONFIG.prices; }
  function hintLabel() {
    var s = Economy.getState();
    if (s.hintTickets > 0) return '提示券';
    if (s.coins >= price().hint) return '提示 ' + price().hint;
    return '廣告 · 提示';
  }
  function go(game) { location.href = '../' + game.slug + '/index.html'; }
  function cap() { return extra ? 6 : 5; }

  function glyph(id) {
    if (id === 'danbing') return '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="6" y="9" width="20" height="14" rx="3" fill="#e6b325"/><path d="M8 16h16" stroke="#fff" stroke-width="2"/></svg>';
    if (id === 'soy') return '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="11" y="8" width="10" height="16" rx="2" fill="#f7f1e4" stroke="#1f7a6b"/><rect x="13" y="5" width="6" height="3" fill="#1f7a6b"/></svg>';
    if (id === 'rice') return '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 6 L26 24 H6 Z" fill="#f2d2a2" stroke="#8a5a3b"/></svg>';
    if (id === 'youtiao') return '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="8" y="6" width="6" height="20" rx="3" fill="#e0a106"/><rect x="18" y="6" width="6" height="20" rx="3" fill="#c9852a"/></svg>';
    if (id === 'cake') return '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="7" y="8" width="18" height="16" rx="2" fill="#f4efe6" stroke="#e06a3c"/><circle cx="12" cy="14" r="1.4" fill="#e06a3c"/><circle cx="20" cy="18" r="1.4" fill="#e06a3c"/></svg>';
    if (id === 'scallion') return '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="10" fill="#f2d48a" stroke="#3aa76d"/><path d="M10 16h12M16 10v12" stroke="#3aa76d"/></svg>';
    if (id === 'mantou') return '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 20 Q6 8 16 8 Q26 8 26 20 Z" fill="#fff" stroke="#c9b79c"/></svg>';
    if (id === 'riceMilk') return '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 12 H24 L21 24 H11 Z" fill="#f7f1e4" stroke="#2f7de1"/></svg>';
    if (id === 'shaobing') return '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="10" fill="#d4a017"/><circle cx="12" cy="14" r="1" fill="#6b3a2a"/><circle cx="18" cy="18" r="1" fill="#6b3a2a"/></svg>';
    if (id === 'egg') return '<svg viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="16" cy="17" rx="8" ry="10" fill="#8a5a3b"/><path d="M12 14 L16 18 L14 20" fill="none" stroke="#f2d2a2"/></svg>';
    if (id === 'bao') return '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="18" r="9" fill="#fff" stroke="#e06a3c"/><path d="M16 10 V16 M12 14 L16 16 L20 14" fill="none" stroke="#e06a3c"/></svg>';
    return '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 14 Q16 6 26 14 V22 H6 Z" fill="#f2d2a2" stroke="#3aa76d"/><rect x="10" y="16" width="12" height="4" fill="#e06a3c"/></svg>';
  }

  function slotLabel() {
    if (extra) return '已加第6格';
    var s = Economy.getState();
    if (s.coins >= price().shelfSlot) return '第6格 ' + price().shelfSlot;
    return '廣告 · 第6格';
  }
  function skipLabel() {
    var s = Economy.getState();
    if (s.skipTickets > 0) return '略過券';
    if (s.coins >= price().skipLevel) return '略過 ' + price().skipLevel;
    return '廣告 · 略過';
  }

  function paintTools() {
    var prev = CATALOG.prev('shelf');
    var next = CATALOG.next('shelf');
    var tools = [];
    if (prev && prev.status === 'playable') tools.push({ label: '上一款', onClick: function () { go(prev); } });
    tools.push(
      { label: '選關', onClick: openLevels },
      { label: '重玩', onClick: askRestart },
      Shell.undoButton(shell, perk, {
        disabled: function () { return undo.length === 0 || won || lost || busy; },
        ready: function () { return undo.length > 0 && !won && !lost && !busy; },
        apply: doUndo
      }),
      { label: hintLabel(), onClick: askHint },
      { label: slotLabel(), disabled: extra, onClick: askSlot },
      { label: skipLabel(), onClick: askSkip }
    );
    if (next && next.status === 'playable') tools.push({ label: '下一款', onClick: function () { go(next); } });
    else tools.push({ label: '下一款即將推出', disabled: true, onClick: function () {} });
    shell.setTools(tools);
    shell.nudgeHint(buffer.length > 0 && buffer.length >= cap() - 1 && !won && !lost);
  }
  Economy.onChange(function () { paintTools(); });

  function load(index) {
    levelIndex = index;
    columns = Logic.cloneCols(LEVELS[index].columns);
    buffer = [];
    undo = [];
    picks = 0;
    extra = false;
    won = false;
    lost = false;
    busy = false;
    hintCol = null;
    save.current = LEVELS[index].id;
    Progress.save('shelf', save);
    shell.setSubtitle('第 ' + LEVELS[index].id + ' 關');
    shell.close();
    perk = Shell.beginPerks(shell);
    if (perk.takeBooster()) extra = true;
    render();
  }

  function render() {
    var shelf = document.createElement('div');
    shelf.className = 'shelf';
    columns.forEach(function (col, ci) {
      var box = document.createElement('div');
      box.className = 'col';
      for (var i = col.length - 1; i >= 0; i--) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'good' + (i === 0 ? ' front' : '') + (hintCol === ci && i === 0 ? ' is-hint' : '');
        btn.dataset.col = String(ci);
        btn.dataset.pos = String(i);
        btn.innerHTML = glyph(col[i]) + '<span>' + NAMES[col[i]] + '</span>';
        btn.setAttribute('aria-label', NAMES[col[i]] + (i === 0 ? '，可拿' : '，還被擋住'));
        btn.addEventListener('pointerup', function (ev) {
          if (ev.isPrimary === false) return;
          if (ev.pointerType === 'mouse' && ev.button !== 0) return;
          onItem(+this.dataset.col, +this.dataset.pos, this);
        });
        box.appendChild(btn);
      }
      shelf.appendChild(box);
    });
    var hold = document.createElement('div');
    hold.className = 'buffer';
    for (var s = 0; s < cap(); s++) {
      var slot = document.createElement('div');
      slot.className = 'slot';
      if (buffer[s]) slot.innerHTML = glyph(buffer[s]) + '<span>' + NAMES[buffer[s]] + '</span>';
      hold.appendChild(slot);
    }
    shell.stage.innerHTML = '';
    shell.stage.appendChild(shelf);
    shell.stage.appendChild(hold);
    var par = LEVELS[levelIndex] && LEVELS[levelIndex].par;
    var almost = buffer.length > 0 && buffer.length === cap() - 1 && !extra;
    var warn = almost ? '再拿一件就滿了。' : '';
    shell.setStatus('已拿 ' + picks + (par ? '／' + par : '') + ' 件。暫存 ' + buffer.length + '/' + cap() + '。' + warn);
    if (almost && !won && !lost) {
      Shell.dangerOffer(shell, {
        key: 'shelf-slot',
        price: price().shelfSlot,
        buyLabel: '第6格 ' + price().shelfSlot,
        placement: 'shelf-slot',
        onBuy: function () { extra = true; render(); shell.toast('多了一格，連勝還在'); }
      });
    } else Shell.clearDanger(shell, 'shelf');
    paintTools();
    if (LEVELS[levelIndex].id === 1 && !(save.done && save.done[1])) {
      var firstCol = (LEVELS[levelIndex].solution || [])[0];
      Shell.coach({ gameId: 'shelf', text: '點最下面這件', target: shelf.querySelector('.good.front[data-col="' + firstCol + '"]') });
    } else Shell.clearCoach();
    var shelfId = LEVELS[levelIndex].id;
    if (shelfId === 2) Shell.once(shell, 'shelf-type', '多了一種早餐，還是三個相同才消。');
    if (shelfId === 3) Shell.once(shell, 'shelf-col', '多了一欄，仍然只能拿最下面。');
  }

  function showHint() {
    var counts = {};
    buffer.forEach(function (id) { counts[id] = (counts[id] || 0) + 1; });
    var target = null;
    columns.forEach(function (col, i) {
      if (target == null && col.length && counts[col[0]] >= 2) target = i;
    });
    if (target == null) {
      columns.forEach(function (col, i) {
        if (target == null && col.length) target = i;
      });
    }
    if (target == null) { shell.toast('沒有可以拿的商品'); return; }
    hintCol = target;
    render();
    shell.toast('拿發光的這一欄最下面');
  }

  function askHint() {
    if (won || lost || busy) return;
    if (perk.takeHint()) { showHint(); return; }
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

  function onItem(col, pos, el) {
    if (won || lost || busy) return;
    hintCol = null;
    if (pos !== 0) {
      if (window.Feel) Feel.bad();
      el.classList.remove('is-shake');
      void el.offsetWidth;
      el.classList.add('is-shake');
      shell.toast('只能拿每欄最下方的商品');
      return;
    }
    var beforeCols = Logic.cloneCols(columns);
    var beforeBuf = buffer.slice();
    var step = Logic.pick(columns, buffer, col, cap());
    if (!step.ok) return;
    undo.push({ columns: beforeCols, buffer: beforeBuf });
    columns = step.columns;
    buffer = step.buffer;
    picks += 1;
    var matched = step.buffer.length < beforeBuf.length + 1;
    if (window.Feel) {
      if (matched) Feel.match();
      else Feel.tap();
    }
    function settle() {
      if (step.win) win();
      else if (step.lose) lose();
      else render();
    }
    if (!matched) { settle(); return; }
    busy = true;
    flyMatch(el, step.item, function () {
      busy = false;
      settle();
    });
  }

  function flyMatch(el, itemId, done) {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var hold = shell.stage.querySelector('.buffer');
    var slots = [];
    shell.stage.querySelectorAll('.slot').forEach(function (slot) {
      if (NAMES[itemId] && slot.textContent.indexOf(NAMES[itemId]) >= 0) slots.push(slot);
    });
    var nodes = slots.slice(0, 2);
    if (el) nodes.push(el);
    if (reduce || !hold || !el || !el.animate || nodes.length < 2) { done(); return; }
    var hr = hold.getBoundingClientRect();
    var cx = hr.left + hr.width / 2;
    var cy = hr.top + hr.height / 2;
    var ghosts = [];
    var left = nodes.length;
    var finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      ghosts.forEach(function (g) { if (g.parentNode) g.remove(); });
      done();
    }
    nodes.forEach(function (node) {
      var r = node.getBoundingClientRect();
      var ghost = node.cloneNode(true);
      ghost.classList.add('fly-good');
      ghost.style.position = 'fixed';
      ghost.style.left = r.left + 'px';
      ghost.style.top = r.top + 'px';
      ghost.style.width = r.width + 'px';
      ghost.style.height = r.height + 'px';
      ghost.style.margin = '0';
      ghost.style.zIndex = '40';
      ghost.style.pointerEvents = 'none';
      document.body.appendChild(ghost);
      ghosts.push(ghost);
      var dx = cx - (r.left + r.width / 2);
      var dy = cy - (r.top + r.height / 2);
      var anim = ghost.animate([
        { transform: 'translate(0px, 0px) scale(1)', opacity: 1 },
        { transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(0.55)', opacity: 0.2 }
      ], { duration: 280, easing: 'ease-in' });
      anim.onfinish = function () {
        if (ghost.parentNode) ghost.remove();
        left -= 1;
        if (left <= 0) finish();
      };
    });
    setTimeout(finish, 420);
  }

  function doUndo() {
    if (busy || !undo.length || won || lost) return;
    var prev = undo.pop();
    columns = prev.columns;
    buffer = prev.buffer;
    picks = Math.max(0, picks - 1);
    render();
  }

  function grantSlot() {
    extra = true;
    if (lost && undo.length) {
      var prev = undo.pop();
      columns = prev.columns;
      buffer = prev.buffer;
      picks = Math.max(0, picks - 1);
      lost = false;
    }
    shell.close();
    render();
    shell.flashBoard();
    shell.toast('這一局可以暫存 6 件');
  }

  function askSlot() {
    if (extra) return;
    function buy() {
      if (Economy.canSpend(price().shelfSlot)) { Economy.spend(price().shelfSlot); grantSlot(); return; }
      Ads.showRewarded({
        placement: 'shelf-slot',
        onReward: function () { Economy.noteRewarded('shelf-slot'); grantSlot(); },
        onDismiss: function () { shell.toast('未看完，沒有第6格'); },
        onUnavailable: function () { shell.toast('目前沒有廣告'); }
      });
    }
    if (Economy.canSpend(price().shelfSlot)) { buy(); return; }
    shell.modal({
      title: '加第 6 格',
      html: '<p>這一局的暫存區可以多放 1 件。需要 ' + price().shelfSlot + ' 星幣，或看完一支廣告。</p>',
      actions: [
        { label: '廣告 · 免費使用一次', primary: true, onClick: buy },
        { label: '取消', onClick: function () { shell.close(); } }
      ]
    });
  }

  function lose() {
    lost = true;
    var actions = [];
    if (!extra) {
      actions.push({
        label: '看廣告 · 加一格繼續',
        primary: true,
        onClick: function () {
          Ads.showRewarded({
            placement: 'shelf-slot',
            onReward: function () { Economy.noteRewarded('shelf-slot'); grantSlot(); },
            onDismiss: function () { shell.toast('未看完，沒有加格'); },
            onUnavailable: function () { shell.toast('目前沒有廣告'); }
          });
        }
      });
      if (Economy.canSpend(price().shelfSlot)) {
        actions.push({
          label: price().shelfSlot + ' 星幣加一格',
          onClick: function () {
            if (Economy.spend(price().shelfSlot)) grantSlot();
            else shell.toast('星幣不夠');
          }
        });
      }
    }
    actions.push({ label: '重玩', onClick: function () {
      Shell.guardStreak(shell, { verb: '重玩', onCommit: function () { load(levelIndex); } });
    } });
    actions.push({ label: '回首頁', onClick: function () {
      Shell.guardStreak(shell, { verb: '回首頁', onCommit: function () { location.href = '../../index.html'; } });
    } });
    var left = 0;
    columns.forEach(function (col) { left += col.length; });
    var close = left > 0 && left <= 6 ? '<p>差一點就清空了，架上只剩 ' + left + ' 件。</p>' : '';
    var loss = Economy.getState().winStreak ? EconomyPure.lossText(Economy.getState().winStreak, ECONOMY_CONFIG) : '';
    shell.modal({
      title: '暫存滿了',
      backdrop: false,
      html: close + (loss ? '<p>' + loss + '</p>' : '') + '<p>消除之後仍然放滿。看完廣告可以加一格再繼續，中途關閉不會加。加格或看完廣告才算保住這一局。</p>',
      actions: actions
    });
    render();
  }

  function applySkip(kept) {
    var level = LEVELS[levelIndex];
    if (!kept) Economy.breakStreak();
    if (!save.done[level.id]) save.done[level.id] = { stars: 0, skipped: true };
    save.unlocked = Math.max(save.unlocked, level.id + 1);
    Progress.save('shelf', save);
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
    render();
    var level = LEVELS[levelIndex];
    var stars = Logic.starsFor(picks, level.par || level.solution.length, extra);
    var first = !save.firstReward[level.id];
    var prev = save.done[level.id] ? save.done[level.id].stars : 0;
    save.done[level.id] = { stars: Math.max(prev, stars), skipped: false };
    save.firstReward[level.id] = true;
    save.unlocked = Math.max(save.unlocked, level.id + 1);
    Progress.save('shelf', save);
    var grant = Economy.grantLevel({
      gameId: 'shelf', stars: stars, first: first,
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
    if (level.id < LEVELS.length) actions.push({ label: '下一關', primary: true, onClick: goNext });
    actions.push({ label: '重玩本關', onClick: askRestart });
    actions.push({ label: '回首頁', onClick: function () { location.href = '../../index.html'; } });
    var dailyBonus = window.Feel ? Feel.onClear('shelf', level.id) : 0;
    var chestText = Shell.takeChests('shelf', save.done);
    shell.modal({
      title: '貨架清空了',
      backdrop: false,
      celebrate: true,
      banner: 'complete',
      stars: stars,
      html: '<p>拿了 ' + picks + ' 件。連勝 ' + grant.streak + '，獲得 <strong data-count="' + grant.pay.coins + '">0</strong> 星幣。</p>' + (Shell.noteGrant ? Shell.noteGrant(shell, grant) : '') + (dailyBonus ? '<p>今日挑戰 +' + dailyBonus + ' 星幣</p>' : '') + (chestText ? '<p>' + chestText + '。</p>' : ''),
      actions: actions
    });
    shell.armCountdown();
    shell.setStatus('過關了');
  }

  paintTools();
  load(levelIndex);
})();
