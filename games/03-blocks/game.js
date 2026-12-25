/**
 * 磚格工坊的畫面。可以拖放，也可以先點方塊再點棋盤。
 * 拖放時手指大約對準方塊中間；點棋盤時，那一格是方塊左上角。
 */
(function () {
  'use strict';

  var Logic = window.BlocksLogic;
  var COLORS = ['#22d15e', '#ff7b1a', '#1ea7ff', '#ffd000', '#9d4edd', '#00d4c8'];
  var save = Progress.load('blocks');
  var board = Logic.openingBoard();
  var hand = Logic.OPENING_HAND.slice();
  var score = 0;
  var rng = Logic.mulberry32(Date.now() % 1000000000);
  var selected = null;
  var combo = 0;
  var over = false;
  var drag = null;
  var settled = false;
  var doublePending = false;
  var freeRerolls = 0;
  var gentleDeals = 0;
  var perk = { takeBooster: function () { return false; }, undosLeft: function () { return 0; } };
  var history = [];

  var shell = Shell.mount({
    gameId: 'blocks',
    helpHtml:
      '<p>每組 3 塊。可以拖到棋盤上，或先點方塊、再點要放的格子。不能旋轉，也不能重疊或超出棋盤。</p>' +
      '<p>三塊都用完才發下一組。放下後，滿的行和列會一起消掉。放 1 格得 1 分，消掉 1 行或 1 列加 10 分。交叉的格子只刪一次，行和列仍然各算 10 分。</p>' +
      '<p>連續消列時，行分會乘上連消倍數，最高 4 倍。中間有一次沒消到，倍數就回到 1。開局第一組是固定的。</p>' +
      '<p>現在手上的方塊都放不進去，這局就結束。最高分會存在這台裝置。</p>'
  });
  Economy.notePlay('blocks');

  function price() { return ECONOMY_CONFIG.prices; }
  function go(game) { location.href = '../' + game.slug + '/index.html'; }

  function paintTools() {
    var prev = CATALOG.prev('blocks');
    var next = CATALOG.next('blocks');
    var tools = [];
    if (prev && prev.status === 'playable') tools.push({ label: '上一款', onClick: function () { go(prev); } });
    tools.push(
      { label: '重玩', onClick: askRestart },
      Shell.undoButton(shell, perk, {
        disabled: function () { return history.length === 0 || settled; },
        ready: function () { return history.length > 0 && !settled; },
        apply: undoPlace
      }),
      { label: rerollLabel(), onClick: askReroll }
    );
    if (next && next.status === 'playable') tools.push({ label: '下一款', onClick: function () { go(next); } });
    else tools.push({ label: '下一款即將推出', disabled: true, onClick: function () {} });
    shell.setTools(tools);
  }
  function rerollLabel() {
    if (freeRerolls > 0) return '換一組 免費';
    var s = Economy.getState();
    if (s.coins >= price().reroll) return '換一組 ' + price().reroll;
    return '廣告 · 換一組';
  }
  function applyRunPerks() {
    perk = Shell.beginPerks(shell);
    freeRerolls = perk.takeBooster() ? 1 : 0;
  }
  function runIsWin() {
    return score >= ECONOMY_CONFIG.winStreak.blocksTarget || score > (save.best || 0);
  }
  function abandon(then) {
    function go() {
      var grant = settle();
      then(grant);
    }
    if (runIsWin() || !(Economy.getState().winStreak > 0)) { go(); return; }
    Shell.guardStreak(shell, { verb: '結束', onCommit: go, onCancel: function () { endGame(); } });
  }
  Economy.onChange(function () { paintTools(); });

  function mini(id, fill) {
    var shape = Logic.PIECES[id];
    var h = 1; var w = 1;
    shape.forEach(function (p) { h = Math.max(h, p[0] + 1); w = Math.max(w, p[1] + 1); });
    var on = {};
    shape.forEach(function (p) { on[p[0] + ',' + p[1]] = true; });
    var html = '<div class="mini" style="grid-template-columns:repeat(' + w + ',14px);--fill:' + fill + '">';
    for (var r = 0; r < h; r++) for (var c = 0; c < w; c++) html += '<i class="' + (on[r + ',' + c] ? 'on' : '') + '"></i>';
    return html + '</div>';
  }

  function render() {
    var wrap = document.createElement('div');
    var suggest = hand[0] === 'h3' && hand[1] === 'sq' && hand[2] === 'L3' && board[5][0] && !board[5][5];
    wrap.innerHTML = '<p class="score-line">分數 ' + score + '　達標 ' + ECONOMY_CONFIG.winStreak.blocksTarget + '　最高 ' + (save.best || 0) + '</p>';
    var grid = document.createElement('div');
    grid.className = 'bboard';
    grid.id = 'bboard';
    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 8; c++) {
        var cell = document.createElement('div');
        cell.className = 'bcell';
        cell.dataset.r = String(r);
        cell.dataset.c = String(c);
        if (board[r][c]) {
          cell.classList.add('on');
          cell.style.setProperty('--fill', COLORS[(board[r][c] - 1) % COLORS.length]);
        } else if (suggest && r === 5 && c >= 5) cell.classList.add('suggest');
        grid.appendChild(cell);
      }
    }
    grid.addEventListener('pointerup', function (ev) {
      if (!selected && selected !== 0) return;
      if (drag) return;
      var cell = ev.target.closest('[data-r]');
      if (!cell) return;
      tryPlace(selected, +cell.dataset.r, +cell.dataset.c);
    });
    grid.addEventListener('touchmove', function (ev) { ev.preventDefault(); }, { passive: false });
    var tray = document.createElement('div');
    tray.className = 'tray';
    hand.forEach(function (id, index) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'piece' + (selected === index ? ' is-on' : '');
      btn.disabled = !id;
      if (id) {
        var fill = COLORS[index % COLORS.length];
        var fits = Logic.fits(board, id);
        if (!fits) btn.classList.add('is-stuck');
        btn.innerHTML = mini(id, fill);
        btn.setAttribute('aria-label', '方塊 ' + (index + 1) + (fits ? '' : '，放不進去'));
        bindPiece(btn, index, fill);
      }
      tray.appendChild(btn);
    });
    wrap.appendChild(grid);
    wrap.appendChild(tray);
    shell.stage.innerHTML = '';
    shell.stage.appendChild(wrap);
    shell.setSubtitle('分數 ' + score);
    shell.setStatus(over ? '這局結束了' : (combo > 1 ? '連消 ×' + combo + '。行分依這個倍數計算。' : '三塊都放完才會換下一組。連著消列才會加倍。'));
    var anyStuck = hand.some(function (id) { return id && !Logic.fits(board, id); });
    var anyFit = hand.some(function (id) { return id && Logic.fits(board, id); });
    if (!over && anyStuck && anyFit && Economy.getState().winStreak) {
      Shell.dangerOffer(shell, {
        key: 'blocks-stuck',
        price: freeRerolls > 0 ? 0 : price().reroll,
        buyLabel: '換一組 ' + price().reroll,
        freeLabel: '換一組 免費',
        placement: 'reroll',
        onBuy: function () { if (freeRerolls > 0) freeRerolls -= 1; doReroll(); }
      });
    } else if (!over) Shell.clearDanger(shell, 'blocks');
    paintTools();
    if (!score && !(save.best) && hand[0] === 'h3') {
      Shell.coach({ gameId: 'blocks', text: '點這塊，或拖上去', target: wrap.querySelector('.piece') });
    } else Shell.clearCoach();
    if (!score) Shell.once(shell, 'blocks-clear', '放滿一行或一列會消掉。連著消，倍數會變高。');
  }

  function bindPiece(btn, index, fill) {
    var start = null;
    btn.addEventListener('pointerdown', function (ev) {
      if (ev.isPrimary === false) return;
      if (over || !hand[index]) return;
      ev.preventDefault();
      start = { x: ev.clientX, y: ev.clientY, moved: false };
      drag = null;
      try { btn.setPointerCapture(ev.pointerId); } catch (err) { /* 有些模擬點擊沒有真實指標 */ }
    });
    btn.addEventListener('pointermove', function (ev) {
      if (ev.isPrimary === false || !start) return;
      if (Math.hypot(ev.clientX - start.x, ev.clientY - start.y) > 8) start.moved = true;
      if (!start.moved) return;
      drag = { index: index };
      showGhost(ev.clientX, ev.clientY, hand[index], fill);
      preview(anchor(hand[index], ev.clientX, ev.clientY), hand[index]);
    });
    btn.addEventListener('pointerup', function (ev) {
      if (ev.isPrimary === false || !start) return;
      var moved = start.moved;
      start = null;
      clearGhost();
      if (ev.type === 'pointercancel') { shell.toast('已取消'); drag = null; return; }
      if (!moved) { selected = selected === index ? null : index; drag = null; render(); return; }
      var cell = anchor(hand[index], ev.clientX, ev.clientY);
      drag = null;
      if (!cell) { shell.toast('不能放在這裡'); return; }
      tryPlace(index, cell.r, cell.c);
    });
    btn.addEventListener('pointercancel', function (ev) {
      if (ev && ev.isPrimary === false) return;
      start = null;
      drag = null;
      clearGhost();
      shell.toast('已取消');
    });
  }

  function anchor(pieceId, x, y) {
    var el = document.elementFromPoint(x, y);
    if (!el) return null;
    var cell = el.closest('[data-r]');
    if (!cell) return null;
    var shape = Logic.PIECES[pieceId];
    var maxR = 0; var maxC = 0;
    shape.forEach(function (p) { maxR = Math.max(maxR, p[0]); maxC = Math.max(maxC, p[1]); });
    return { r: +cell.dataset.r - Math.floor(maxR / 2), c: +cell.dataset.c - Math.floor(maxC / 2) };
  }

  function showGhost(x, y, id, fill) {
    var ghost = document.getElementById('piece-ghost');
    if (!ghost) {
      ghost = document.createElement('div');
      ghost.id = 'piece-ghost';
      ghost.className = 'ghost';
      document.body.appendChild(ghost);
    }
    ghost.innerHTML = mini(id, fill);
    ghost.style.left = (x - 28) + 'px';
    ghost.style.top = (y - 28) + 'px';
  }
  function clearGhost() {
    var ghost = document.getElementById('piece-ghost');
    if (ghost) ghost.remove();
    shell.stage.querySelectorAll('.preview-ok,.preview-bad').forEach(function (el) {
      el.classList.remove('preview-ok', 'preview-bad');
    });
  }
  function preview(cell, id) {
    shell.stage.querySelectorAll('.preview-ok,.preview-bad').forEach(function (el) {
      el.classList.remove('preview-ok', 'preview-bad');
    });
    if (!cell) return;
    var ok = Logic.canPlace(board, id, cell.r, cell.c);
    Logic.PIECES[id].forEach(function (p) {
      var el = shell.stage.querySelector('[data-r="' + (cell.r + p[0]) + '"][data-c="' + (cell.c + p[1]) + '"]');
      if (el) el.classList.add(ok ? 'preview-ok' : 'preview-bad');
    });
  }

  function tryPlace(index, r, c) {
    if (over || !hand[index]) return;
    var color = (index % COLORS.length) + 1;
    var snap = {
      board: board.map(function (row) { return row.slice(); }),
      hand: hand.slice(),
      score: score,
      combo: combo,
      gentleDeals: gentleDeals
    };
    var result = Logic.place(board, hand[index], r, c, color);
    if (!result.ok) { if (window.Feel) Feel.bad(); shell.toast('不能放在這裡'); return; }
    history.push(snap);
    board = result.board;
    var scored = Logic.comboScore(result.score, result.rows, result.cols, combo);
    combo = scored.combo;
    score += scored.score;
    if (window.Feel) {
      if (result.rows || result.cols) Feel.burst(scored.mult);
      else Feel.drop();
    }
    if (result.rows || result.cols) {
      shell.toast('+' + scored.score + (scored.mult > 1 ? ' 連消×' + scored.mult : ''));
    }
    hand[index] = null;
    selected = null;
    if (hand.every(function (id) { return !id; })) {
      gentleDeals += 1;
      hand = gentleDeals <= 2 ? Logic.dealSmall(rng) : Logic.deal(rng);
    }
    if (Logic.stuck(board, hand)) endGame();
    else render();
    if (result.rows || result.cols) flashClear(result.fullRows, result.fullCols, scored.mult);
  }

  function undoPlace() {
    var prev = history.pop();
    if (!prev) return;
    board = prev.board;
    hand = prev.hand;
    score = prev.score;
    combo = prev.combo;
    gentleDeals = prev.gentleDeals;
    over = false;
    selected = null;
    shell.close();
    render();
  }

  function flashClear(rows, cols, mult) {
    var grid = document.getElementById('bboard');
    if (!grid) return;
    function mark(r, c) {
      var cell = grid.querySelector('[data-r="' + r + '"][data-c="' + c + '"]');
      if (cell) cell.classList.add('is-flash');
    }
    (rows || []).forEach(function (r) { for (var c = 0; c < 8; c++) mark(r, c); });
    (cols || []).forEach(function (c) { for (var r = 0; r < 8; r++) mark(r, c); });
    var pop = document.createElement('div');
    pop.className = 'combo-pop';
    pop.textContent = '×' + mult;
    grid.appendChild(pop);
    setTimeout(function () {
      if (pop.parentNode) pop.remove();
      if (!grid.isConnected) return;
      grid.querySelectorAll('.is-flash').forEach(function (el) { el.classList.remove('is-flash'); });
    }, 480);
  }

  function previewCoins() {
    var beaten = score > (save.best || 0);
    return { beaten: beaten, coins: EconomyPure.scoreCoins(score, beaten) };
  }

  function settle() {
    if (settled) return { coins: 0 };
    settled = true;
    var beaten = score > (save.best || 0);
    if (beaten) { save.best = score; Progress.save('blocks', save); }
    var grant = Economy.grantScore({ points: score, beaten: beaten });
    var intro = window.Shell && Shell.takeStreakIntro ? Shell.takeStreakIntro(false) : '';
    if (window.Shell && Shell.noteGrant) Shell.noteGrant(shell, grant);
    grant.leaveText = (grant.stageUp ? '升到「' + grant.stageUp.name + '」。' : '') + (intro ? intro + '。' : '') + '獲得 ' + grant.coins + ' 星幣';
    if (doublePending) {
      Economy.grantDouble(grant.coins, true);
      grant.coins *= 2;
    }
    return grant;
  }

  function endGame() {
    over = true;
    var preview = previewCoins();
    var actions = [];
    actions.push({ label: '看廣告 · 繼續這一局', primary: true, onClick: function () {
      Ads.showRewarded({
        placement: 'continue',
        onReward: function () { Economy.noteRewarded('continue'); resume(); },
        onDismiss: function () { shell.toast('未看完，不能繼續'); },
        onUnavailable: function () { shell.toast('目前沒有廣告'); }
      });
    } });
    if (Economy.canSpend(price().continueRun)) {
      actions.push({ label: price().continueRun + ' 星幣繼續', onClick: function () {
        if (Economy.spend(price().continueRun)) resume();
        else shell.toast('星幣不夠');
      } });
    }
    if (preview.coins > 0) {
      actions.push({ label: '廣告 · 獎勵翻倍', onClick: function () {
        if (doublePending) return;
        Ads.showRewarded({
          placement: 'double',
          onReward: function () { doublePending = true; Economy.noteRewarded('double'); shell.toast('看完了，離開這局時星幣會翻倍'); },
          onDismiss: function () { shell.toast('未看完，沒有翻倍'); },
          onUnavailable: function () { shell.toast('目前沒有廣告'); }
        });
      } });
    }
    actions.push({ label: '再玩一次', onClick: function () {
      abandon(function (g) { shell.toast((g && g.leaveText) || '獲得 0 星幣'); shell.close(); restart(); });
    } });
    actions.push({ label: '回首頁', onClick: function () {
      abandon(function () { location.href = '../../index.html'; });
    } });
    shell.modal({
      title: '這局結束',
      backdrop: false,
      celebrate: preview.beaten,
      banner: 'complete',
      html: '<p>分數 <strong>' + score + '</strong>。' + (function () {
        var best = save.best || 0;
        if (preview.beaten) return '會破自己的最高分。';
        if (best > score && best - score <= 50) return '差 ' + (best - score) + ' 分就破紀錄。';
        return '還沒破最高分 ' + best + '。';
      })() + '</p>' + (function () {
        if (runIsWin() || !Economy.getState().winStreak) return '';
        return '<p>' + EconomyPure.lossText(Economy.getState().winStreak, ECONOMY_CONFIG) + '</p>';
      })() + '<p>看完廣告可以繼續這一局，中途關閉不會斷連勝。離開這局可獲得 ' + preview.coins + ' 星幣。</p>' + (runIsWin() ? Shell.winStreakNote(Economy.getState().winStreak + 1) : ''),
      actions: actions
    });
    render();
  }

  function continueLabel() {
    var s = Economy.getState();
    if (s.coins >= price().continueRun) return '繼續 ' + price().continueRun;
    return '廣告 · 繼續';
  }

  function resume() {
    var rescue = Logic.continueRun(board);
    board = rescue.board;
    hand = rescue.hand;
    over = false;
    combo = 0;
    doublePending = false;
    shell.close();
    if (Logic.stuck(board, hand)) endGame();
    else render();
    shell.flashBoard();
  }

  function askContinue() {
    if (Economy.canSpend(price().continueRun)) { Economy.spend(price().continueRun); resume(); return; }
    Ads.showRewarded({
      placement: 'continue',
      onReward: function () { Economy.noteRewarded('continue'); resume(); },
      onDismiss: function () { shell.toast('未看完，不能繼續'); },
      onUnavailable: function () { shell.toast('目前沒有廣告'); }
    });
  }

  function doReroll() {
    hand = Logic.reroll(hand, rng);
    selected = null;
    if (Logic.stuck(board, hand)) endGame();
    else { render(); shell.toast('已換過還在手上的方塊'); }
  }

  function askReroll() {
    if (over) return;
    if (freeRerolls > 0) { freeRerolls -= 1; doReroll(); paintTools(); return; }
    if (Economy.canSpend(price().reroll)) { Economy.spend(price().reroll); doReroll(); return; }
    shell.modal({
      title: '換掉這一組',
      html: '<p>看完廣告可以免費換掉還沒放下的方塊。</p>',
      actions: [
        { label: '廣告 · 免費更換', primary: true, onClick: function () {
          Ads.showRewarded({
            placement: 'reroll',
            onReward: function () { Economy.noteRewarded('reroll'); shell.close(); doReroll(); },
            onDismiss: function () { shell.toast('未看完，沒有更換'); },
            onUnavailable: function () { shell.toast('目前沒有廣告'); }
          });
        } },
        { label: '取消', onClick: function () { shell.close(); } }
      ]
    });
  }

  function restart() {
    board = Logic.openingBoard();
    hand = Logic.OPENING_HAND.slice();
    score = 0;
    selected = null;
    combo = 0;
    over = false;
    settled = false;
    history = [];
    doublePending = false;
    rng = Logic.mulberry32((Date.now() + Math.floor(Math.random() * 1000)) % 1000000000);
    applyRunPerks();
    render();
  }

  function askRestart() {
    if (over && !settled) {
      abandon(function () { shell.close(); restart(); });
      return;
    }
    Shell.guardStreak(shell, { verb: '重玩', onCommit: function () { restart(); } });
  }

  applyRunPerks();
  paintTools();
  render();
})();
