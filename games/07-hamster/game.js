/**
 * 倉鼠美食家。精簡全畫面：點最前面的箱子，倉鼠從窩裡出來搬同色方塊。
 */
(function () {
  'use strict';

  var Logic = window.HamsterLogic;
  var LEVELS = window.HamsterLevels;
  var I18n = window.I18n;
  function t(key, vars) { return I18n ? I18n.t(key, vars) : key; }
  function foodName(name) { return I18n ? I18n.food(name) : name; }
  var COLORS = {
    1: { name: '甜橙', hex: '#FF7B1A' },
    2: { name: '鮮黃', hex: '#FFD000' },
    3: { name: '雪白', hex: '#FFF6E8' },
    4: { name: '草莓紅', hex: '#FF3B5C' },
    5: { name: '亮藍', hex: '#1EA7FF' },
    6: { name: '亮綠', hex: '#22D15E' },
    7: { name: '奶油底', hex: '#FFE08A' }
  };
  var CHAPTERS = ['甜蜜點心', '元氣輕食', '豐盛大餐', '夜市小吃', '咖啡廳午茶', '日式和食', '異國料理', '甜點櫃', '水果吧', '節慶大餐'];
  document.body.classList.add('ham-page');
  var META_KEY = 'puzzle10:hamster-meta';
  function readMeta() {
    try { return JSON.parse(localStorage.getItem(META_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function writeMeta() {
    try {
      localStorage.setItem(META_KEY, JSON.stringify({
        tutorialDone: !!save.tutorialDone,
        tutorialStep: save.tutorialStep || 1,
        boostInv: save.boostInv || { slot: 0, shuffle: 0, ret: 0, vac: 0 },
        unlockSeen: save.unlockSeen || {},
        mechSeen: save.mechSeen || {},
        streakBoostAt: save.streakBoostAt || 0
      }));
    } catch (e) {}
  }
  function hydrateSave() {
    var meta = readMeta();
    save.tutorialDone = !!meta.tutorialDone;
    save.tutorialStep = meta.tutorialStep || 1;
    save.boostInv = meta.boostInv || save.boostInv || { slot: 0, shuffle: 0, ret: 0, vac: 0 };
    save.unlockSeen = meta.unlockSeen || {};
    save.mechSeen = meta.mechSeen || {};
    save.streakBoostAt = meta.streakBoostAt || 0;
  }
  var save = Progress.load('hamster');
  hydrateSave();
  var levelIndex = Math.max(0, Math.min(Math.max(1, save.current || 1), save.unlocked || 1) - 1);
  var endlessCache = {};
  function levelById(id) {
    if (id <= LEVELS.length) return LEVELS[id - 1];
    if (!endlessCache[id]) endlessCache[id] = window.HamsterEndless.makeLevel(id);
    return endlessCache[id];
  }
  var state = null;
  var history = [];
  var clicks = 0;
  var usedBoost = false;
  var won = false;
  var lost = false;
  var prevGrid = null;
  var SPEED_KEY = 'puzzle10:hamster-speed';
  var speed = 1;
  try { speed = localStorage.getItem(SPEED_KEY) === '2' ? 2 : 1; } catch (e) { speed = 1; }
  var rushing = false;
  var busyAnim = false;
  var carryTimer = null;
  var app = document.getElementById('app');
  (function bindPressFeel() {
    var SEL = 'button, .ham-cheese-day, .ham-box.is-front';
    var current = null;
    function targetOf(node) {
      if (!node || !node.closest) return null;
      var el = node.closest(SEL);
      if (!el || el.disabled) return null;
      return el;
    }
    function clear() {
      if (current) current.classList.remove('is-pressed');
      current = null;
    }
    document.addEventListener('pointerdown', function (e) {
      var el = targetOf(e.target);
      clear();
      if (!el) return;
      current = el;
      el.classList.add('is-pressed');
    }, true);
    document.addEventListener('pointerup', clear, true);
    document.addEventListener('pointercancel', clear, true);
    document.addEventListener('pointerleave', function (e) {
      if (!current) return;
      if (e.target === current || (current.contains && current.contains(e.target))) {
        if (!e.relatedTarget || !current.contains(e.relatedTarget)) clear();
      }
    }, true);
  })();

  if (window.Economy) Economy.notePlay('hamster');
  try { localStorage.setItem('puzzle10:last', JSON.stringify({ id: 'hamster' })); } catch (e) {}

  var playMounted = false;
  function mountPlay() {
    playMounted = true;
    app.innerHTML =
      '<div class="ham-app">' +
        '<header class="ham-top">' +
          '<button type="button" class="ham-icon" id="ham-pause" aria-label="暫停選單">||</button>' +
          '<div class="ham-capsule" id="ham-capsule"></div>' +
          '<button type="button" class="ham-icon" id="ham-speed" aria-label="切換搬運速度">▶▶ 2x</button>' +
        '</header>' +
          '<div class="ham-play">' +
          '<div class="ham-board" id="ham-board"></div>' +
          '<div class="ham-swarm" id="ham-swarm" aria-hidden="true"></div>' +
          '<div class="ham-nest" id="ham-nest" aria-hidden="true"></div>' +
        '</div>' +
        '<div class="ham-slots" id="ham-slots"></div>' +
        '<div class="ham-cols" id="ham-cols"></div>' +
        '<div class="ham-dock">' +
          '<div class="ham-boost" id="ham-boost"></div>' +
          '<div class="ad-slot" id="ad-game"></div>' +
        '</div>' +
        '<div class="ham-tutorial" id="ham-tutorial" hidden></div>' +
        '<div class="ham-modal" id="ham-modal" hidden></div>' +
        '<div class="ham-banner" id="ham-banner" hidden></div>' +
        '<div class="ham-toast" id="ham-toast" hidden></div>' +
      '</div>';
    mountBanner();
    document.getElementById('ham-pause').addEventListener('click', openPause);
    document.getElementById('ham-speed').addEventListener('click', function () {
      speed = speed === 1 ? 2 : 1;
      try { localStorage.setItem(SPEED_KEY, String(speed)); } catch (e) {}
      paintSpeed();
      toast(speed === 2 ? t('speedFast') : t('speedNormal'));
    });
  }
  function goHome() {
    playMounted = false;
    clearTimeout(carryTimer);
    if (window.HamsterLobby) window.HamsterLobby.showHome();
    else location.href = '../../index.html';
  }

  function level() { return levelById(levelIndex + 1); }
  function price() { return ECONOMY_CONFIG.prices; }
  function adPlan() { return ECONOMY_CONFIG.hamsterAds; }
  function noAdsOn() {
    try { return localStorage.getItem(adPlan().noAdsKey) === '1'; } catch (e) { return false; }
  }
  function readHamAds() {
    try {
      var data = JSON.parse(localStorage.getItem(adPlan().storageKey) || '{}');
      return { levelsSince: data.levelsSince || 0, lastAt: data.lastAt || 0, skipNext: !!data.skipNext };
    } catch (e) {
      return { levelsSince: 0, lastAt: 0, skipNext: false };
    }
  }
  function writeHamAds(data) {
    try { localStorage.setItem(adPlan().storageKey, JSON.stringify(data)); } catch (e) {}
  }
  function noteVoluntaryReward() {
    var data = readHamAds();
    data.skipNext = true;
    data.levelsSince = 0;
    data.lastAt = Date.now();
    writeHamAds(data);
  }
  function mountBanner() {
    var slot = document.getElementById('ad-game');
    if (!slot) return;
    if (noAdsOn()) {
      slot.hidden = true;
      slot.innerHTML = '';
      return;
    }
    slot.hidden = false;
    if (window.Ads) Ads.mount(slot, 'game');
  }
  function goNextLevel() {
    var plan = adPlan();
    var cleared = level().id;
    function next() { load(levelIndex + 1); }
    if (noAdsOn() || cleared <= plan.freeUntilLevel) { next(); return; }
    var data = readHamAds();
    data.levelsSince += 1;
    if (data.skipNext) {
      data.skipNext = false;
      data.levelsSince = 0;
      writeHamAds(data);
      next();
      return;
    }
    var cooled = Date.now() - data.lastAt >= plan.minSecondsBetween * 1000;
    writeHamAds(data);
    if (data.levelsSince < plan.everyNLevels || !cooled) { next(); return; }
    Ads.showInterstitial({
      force: true,
      onDone: function () {
        writeHamAds({ levelsSince: 0, lastAt: Date.now(), skipNext: false });
        next();
      }
    });
  }
  function toast(text) {
    var el = document.getElementById('ham-toast');
    el.hidden = false;
    el.textContent = text;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { el.hidden = true; }, 1600);
  }
  function closeModal() {
    var host = document.getElementById('ham-modal');
    host.hidden = true;
    host.classList.remove('is-win');
    hideCheerMascot();
  }
  function modal(title, html, actions) {
    var host = document.getElementById('ham-modal');
    host.hidden = false;
    host.innerHTML = '<div class="ham-modal-back"></div><div class="ham-pop" role="dialog"><button type="button" class="ham-pop-x" aria-label="' + t('close') + '">×</button><div class="ham-pop-ribbon"><h2></h2></div><div class="ham-card-body"></div><div class="ham-card-actions"></div></div>';
    host.querySelector('h2').textContent = title;
    host.querySelector('.ham-card-body').innerHTML = html;
    host.querySelector('.ham-pop-x').addEventListener('click', closeModal);
    var row = host.querySelector('.ham-card-actions');
    (actions || []).forEach(function (action) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ham-card-btn' + (action.primary ? ' is-primary' : '');
      btn.textContent = action.label;
      btn.disabled = !!action.disabled;
      btn.addEventListener('click', action.onClick);
      row.appendChild(btn);
    });
  }
  function payTool(cost, placement, done) {
    if (Economy.canSpend(cost)) { Economy.spend(cost); done(); return; }
    modal(t('coinsShort'), '<p>' + t('coinsShortBody') + '</p>', [
      { label: t('adFree'), primary: true, onClick: function () {
        Ads.showRewarded({
          placement: placement,
          onReward: function () { Economy.noteRewarded(placement); noteVoluntaryReward(); closeModal(); done(); },
          onDismiss: function () { toast(t('adUnused')); },
          onUnavailable: function () { toast(t('noAd')); }
        });
      } },
      { label: t('cancel'), onClick: closeModal }
    ]);
  }
  function denSvg() {
    return '<span class="ham-den"><span class="ham-hole"></span>' + petSvg() + '</span>';
  }
  function petSvg() {
    return '<svg class="ham-pet" viewBox="0 0 40 36" aria-hidden="true">' +
      '<ellipse cx="20" cy="22" rx="14" ry="11" fill="#e8a15a"/>' +
      '<ellipse cx="20" cy="25" rx="9" ry="7" fill="#fff1d2"/>' +
      '<circle cx="10" cy="11" r="6.2" fill="#e8a15a"/>' +
      '<circle cx="30" cy="11" r="6.2" fill="#e8a15a"/>' +
      '<circle cx="10" cy="11.4" r="3.2" fill="#ff9fbe"/>' +
      '<circle cx="30" cy="11.4" r="3.2" fill="#ff9fbe"/>' +
      '<circle cx="15.2" cy="20.2" r="2.5" fill="#2a1a12"/>' +
      '<circle cx="24.8" cy="20.2" r="2.5" fill="#2a1a12"/>' +
      '<circle cx="16" cy="19.3" r="0.8" fill="#fff"/>' +
      '<circle cx="25.6" cy="19.3" r="0.8" fill="#fff"/>' +
      '<ellipse cx="11.2" cy="24.2" rx="2.3" ry="1.4" fill="#ff8fb0"/>' +
      '<ellipse cx="28.8" cy="24.2" rx="2.3" ry="1.4" fill="#ff8fb0"/>' +
      '<ellipse cx="20" cy="24.2" rx="1.8" ry="1.3" fill="#ff6d88"/>' +
      '<path d="M16.2 27.4c1.6 1.8 5.8 1.8 7.4 0" fill="none" stroke="#4a2c16" stroke-width="1.4" stroke-linecap="round"/>' +
      '</svg>';
  }
  function chip(box, forceHidden) {
    if (!box) return '';
    if (forceHidden || box.hidden) return '<b>?</b>';
    return '<b>' + box.n + '</b>';
  }
  function shade(hex, amount) {
    var n = parseInt(String(hex).slice(1), 16);
    var r = Math.max(0, Math.min(255, ((n >> 16) & 255) + amount));
    var g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amount));
    var b = Math.max(0, Math.min(255, (n & 255) + amount));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  function toneFill(hex) {
    return 'linear-gradient(180deg, ' + shade(hex, 58) + ' 0%, ' + shade(hex, 18) + ' 34%, ' + hex + ' 62%, ' + shade(hex, -46) + ' 100%)';
  }
  function paintTone(el, cell, palette) {
    if (!cell || !palette || !palette[cell]) return;
    var hex = palette[cell];
    el.style.background = toneFill(hex);
    el.style.setProperty('--ham-base', shade(hex, -58));
    var n = parseInt(hex.slice(1), 16);
    var lum = ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.6 + (n & 255) * 0.1;
    el.classList.toggle('is-light', lum > 170);
  }
  function pipeSvg(dir) {
    if (dir === 'v') {
      return '<svg viewBox="0 0 18 36" aria-hidden="true"><path d="M9 2v32" stroke="#FF9F1C" stroke-width="10" stroke-linecap="round"/><path d="M9 3v30" stroke="#FFD43B" stroke-width="6" stroke-linecap="round"/><path d="M7 6v8" stroke="#FFF4C2" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
    return '<svg viewBox="0 0 36 18" aria-hidden="true"><path d="M2 9h32" stroke="#FF9F1C" stroke-width="10" stroke-linecap="round"/><path d="M3 9h30" stroke="#FFD43B" stroke-width="6" stroke-linecap="round"/><path d="M8 7h8" stroke="#FFF4C2" stroke-width="2.2" stroke-linecap="round"/></svg>';
  }
  function paintLinks() {
    var cols = document.getElementById('ham-cols');
    cols.querySelectorAll('.ham-link').forEach(function (node) { node.remove(); });
    var host = cols.getBoundingClientRect();
    state.columns.forEach(function (col, index) {
      var wrap = cols.children[index];
      if (!wrap || !col[0]) return;
      if (col[0].link === 'v' && col[1] && wrap.children[1]) {
        var a = wrap.children[0].getBoundingClientRect();
        var b = wrap.children[1].getBoundingClientRect();
        var pipe = document.createElement('i');
        pipe.className = 'ham-link is-v';
        pipe.innerHTML = pipeSvg('v');
        pipe.style.left = (a.left + a.width / 2 - host.left - 6) + 'px';
        pipe.style.top = (a.bottom - host.top - 4) + 'px';
        pipe.style.height = Math.max(14, b.top - a.bottom + 8) + 'px';
        cols.appendChild(pipe);
      }
      if (typeof col[0].link === 'number' && col[0].link === index + 1 && state.columns[index + 1] && state.columns[index + 1][0]) {
        var left = wrap.children[0].getBoundingClientRect();
        var rightWrap = cols.children[index + 1];
        if (!rightWrap || !rightWrap.children[0]) return;
        var right = rightWrap.children[0].getBoundingClientRect();
        var bar = document.createElement('i');
        bar.className = 'ham-link is-h';
        bar.innerHTML = pipeSvg('h');
        bar.style.left = (left.right - host.left - 4) + 'px';
        bar.style.top = (left.top + left.height / 2 - host.top - 6) + 'px';
        bar.style.width = Math.max(14, right.left - left.right + 8) + 'px';
        cols.appendChild(bar);
      }
    });
  }
  function foodPreview(grid, palette) {
    var html = '<div class="ham-preview" style="grid-template-columns:repeat(' + grid[0].length + ',1fr)">';
    grid.forEach(function (row) {
      row.forEach(function (cell) {
        var hex = palette && palette[cell] ? palette[cell] : '';
        html += '<i class="ham-cell"' + (cell ? ' data-c="' + cell + '"' : '') + (hex ? ' style="background:' + toneFill(hex) + '"' : '') + '></i>';
      });
    });
    return html + '</div>';
  }
  function load(index) {
    levelIndex = index;
    state = Logic.fresh(levelById(index + 1), 5);
    history = [];
    clicks = 0;
    usedBoost = false;
    won = false;
    lost = false;
    prevGrid = null;
    busyAnim = false;
    rushing = false;
    clearTimeout(carryTimer);
    save.current = levelById(index + 1).id;
    Progress.save('hamster', save);
    writeMeta();
    closeModal();
    var offer = Economy.offer ? Economy.offer() : {};
    if (offer && offer.booster && save.streakBoostAt !== level().id) {
      save.streakBoostAt = level().id;
      grantBoost('slot', 1);
      toast(t('streakBoost'));
    }
    render();
    showPace(LEVELS[index]);
    maybeTutorial();
    maybeUnlockTeach();
    maybeMechTeach();
  }
  function maybeMechTeach() {
    var id = level().id;
    var kind = id === 8 ? 'mystery' : id === 14 ? 'link' : id === 50 ? 'key' : id === 98 ? 'crate' : '';
    if (!kind) return;
    save.mechSeen = save.mechSeen || {};
    if (save.mechSeen[kind]) return;
    save.mechSeen[kind] = true;
    Progress.save('hamster', save);
    writeMeta();
    var key = kind === 'mystery' ? 'teachMystery' : kind === 'link' ? 'teachLink' : kind === 'key' ? 'teachKey' : 'teachCrate';
    modal(t('howTo'), '<div class="ham-guide"><img src="assets/avatar-hamster.webp" alt=""><p>' + t(key) + '</p></div>', [
      { label: t('gotIt'), primary: true, onClick: closeModal }
    ]);
  }
  function showPace(lv) {
    var banner = document.getElementById('ham-banner');
    if (!banner) return;
    if (lv.pace !== 'hard' && lv.pace !== 'super') { banner.hidden = true; return; }
    banner.hidden = false;
    banner.className = 'ham-banner' + (lv.pace === 'super' ? ' is-super' : '');
    banner.textContent = lv.pace === 'super' ? t('superLevel') : t('hardLevel');
    clearTimeout(showPace.timer);
    showPace.timer = setTimeout(function () { banner.hidden = true; }, 2000);
  }
  function render() {
    var lv = level();
    document.getElementById('ham-capsule').textContent = t('levelPill', { n: lv.id, name: foodName(lv.name) }) + ' · ' + t('progressLeft', { n: Logic.countCells(state.grid) });
    paintSpeed();
    document.getElementById('ham-pause').setAttribute('aria-label', t('pauseMenu'));
    document.title = t('hamsterTitle');
    var kicker = document.querySelector('#ad-game .ad-kicker');
    var adLink = document.querySelector('#ad-game .ad-banner span:last-child');
    var uiLang = I18n ? I18n.lang() : 'zh-TW';
    if (kicker) kicker.textContent = uiLang === 'en' ? 'Ad' : uiLang === 'zh-CN' ? '广告' : uiLang === 'ja' ? '広告' : uiLang === 'ko' ? '광고' : '廣告';
    if (adLink) adLink.textContent = uiLang === 'en' ? 'Demo ad link · game' : uiLang === 'zh-CN' ? '示范广告连结 · 游戏' : uiLang === 'ja' ? 'デモ広告リンク · ゲーム' : uiLang === 'ko' ? '데모 광고 링크 · 게임' : '示範廣告連結 · 遊戲';
    var board = document.getElementById('ham-board');
    board.className = 'ham-board' + (lv.grid[0].length >= 9 ? ' is-wide' : '') + (lv.grid[0].length >= 22 ? ' is-dense' : '');
    board.style.gridTemplateColumns = 'repeat(' + state.grid[0].length + ', 1fr)';
    board.innerHTML = '';
    state.grid.forEach(function (row, r) {
      row.forEach(function (cell, c) {
        var el = document.createElement('div');
        var was = prevGrid && prevGrid[r] ? prevGrid[r][c] : 0;
        var ghost = lv.grid[r][c];
        el.className = 'ham-cell' + (cell ? '' : ' is-ghost');
        if (cell) el.setAttribute('data-c', String(cell));
        else el.setAttribute('data-c', String(ghost));
        paintTone(el, cell || ghost, lv.palette);
        if (!cell && was) {
          el.classList.remove('is-gone');
          el.classList.add('is-fresh');
          el.setAttribute('data-c', String(was));
          paintTone(el, was, lv.palette);
        }
        if (state.key && !state.key.got && state.key.r === r && state.key.c === c && cell) {
          el.classList.add('has-key');
          el.innerHTML = '<i class="ham-key" aria-hidden="true"></i>';
        }
        var crate = Logic.crateCovering && Logic.crateCovering(state.crates, r, c);
        if (crate && cell) {
          el.classList.add('is-crated');
          if (r === crate.r && c === crate.c) el.innerHTML = '<b class="ham-crate-num">' + crate.n + '</b>';
        }
        board.appendChild(el);
      });
    });
    prevGrid = Logic.cloneGrid(state.grid);
    document.getElementById('ham-nest').className = 'ham-nest' + (lv.dualNest ? ' is-dual' : '');
    document.getElementById('ham-nest').innerHTML = lv.dualNest
      ? denSvg() + denSvg()
      : '<span class="ham-hole"></span>' + petSvg();
    var slots = document.getElementById('ham-slots');
    slots.innerHTML = '';
    slots.className = 'ham-slots' + (state.slotCap >= 6 ? ' is-six' : '');
    state.slots.forEach(function (slot, index) {
      var el = document.createElement('div');
      var waiting = !!(slot && !Logic.firstExposed(state.grid, slot.c, state.crates));
      el.className = 'ham-slot' + (slot ? ' is-busy' : '') + (waiting ? ' is-clog is-shake' : '') + (index >= 5 ? ' is-extra' : '');
      if (slot) {
        el.innerHTML = chip(slot);
        paintTone(el, slot.c, lv.palette);
      } else {
        el.innerHTML = '';
      }
      slots.appendChild(el);
    });
    var cols = document.getElementById('ham-cols');
    cols.innerHTML = '';
    state.columns.forEach(function (col, index) {
      var wrap = document.createElement('div');
      wrap.className = 'ham-col';
      if (!col.length) {
        wrap.innerHTML = '<div class="ham-box is-empty">' + t('emptyCol') + '</div>';
      } else {
        var show = Math.min(col.length, 3);
        for (var n = 0; n < show; n++) {
          var box = col[n];
          var mystery = !!box.hidden;
          var locked = n === 0 && Logic.columnLocked(state, index);
          var ready = n === 0 && !locked && !(box.count > 0) && columnReachable(index);
          var el = document.createElement(n === 0 ? 'button' : 'div');
          if (n === 0) el.type = 'button';
          el.className = 'ham-box' + (n === 0 ? ' is-front' : ' is-wait') + (mystery ? ' is-mystery' : '') + (box.link ? ' is-linked' : '') + (box.count > 0 ? ' is-counted' : '') + (ready ? ' is-ready' : '') + (locked ? ' is-padlock' : '');
          if (!mystery) el.setAttribute('data-c', String(box.c));
          if (!mystery) paintTone(el, box.c, lv.palette);
          if (box.count > 0 && lv.palette && lv.palette[box.c]) {
            var tone = parseInt(String(lv.palette[box.c]).slice(1), 16);
            var lum = ((tone >> 16) & 255) * 0.3 + ((tone >> 8) & 255) * 0.6 + (tone & 255) * 0.1;
            if (lum < 140) el.classList.add('is-dark-box');
          }
          el.innerHTML = (locked ? '<span class="ham-padlock" aria-hidden="true"></span>' : '') + (mystery ? '<b>?</b>' : (box.count > 0 ? '<span class="ham-lock" aria-hidden="true"></span><b class="ham-count">' + box.count + '</b>' + chip(box) : chip(box)));
          if (n === 0) {
            el.disabled = won || lost || busyAnim;
            el.setAttribute('aria-label', locked ? t('lockedCol') : box.count > 0 ? t('countedBox') : box.link ? t('pairBox') : t('box'));
            el.addEventListener('click', function () { onColumn(index); });
          } else {
            el.setAttribute('aria-label', mystery ? t('mysteryBox') : t('queuedBox'));
          }
          wrap.appendChild(el);
        }
      }
      cols.appendChild(wrap);
    });
    paintLinks();
    paintBoost();
    maybeTutorial();
  }
  var unlockAt = { slot: 3, shuffle: 6, ret: 9, vac: 16 };
  var boostFile = { slot: 'slot', shuffle: 'shuffle', ret: 'pickup', vac: 'vacuum' };
  function boostOpen(id) { return (save.unlocked || 1) >= unlockAt[id] || level().id >= unlockAt[id]; }
  function boostInv() {
    save.boostInv = save.boostInv || { slot: 0, shuffle: 0, ret: 0, vac: 0 };
    if (save.boostFree) {
      ['slot', 'shuffle', 'ret', 'vac'].forEach(function (id) {
        if (save.boostInv[id] == null && save.boostFree[id] != null) save.boostInv[id] = save.boostFree[id];
      });
    }
    return save.boostInv;
  }
  function grantBoost(id, n) {
    var inv = boostInv();
    inv[id] = (inv[id] || 0) + (n || 1);
    Progress.save('hamster', save);
    writeMeta();
  }
  function boostCount(id) { return boostInv()[id] || 0; }
  function badge(id) {
    if (!boostOpen(id)) return 'Lv.' + unlockAt[id];
    var n = boostCount(id);
    return n > 0 ? String(n) : '+';
  }
  function spendBoost(id, cost, placement, done) {
    if (!boostOpen(id)) { toast(t('lockedAt', { n: unlockAt[id] })); return; }
    if (boostCount(id) > 0) {
      boostInv()[id] -= 1;
      Progress.save('hamster', save);
      writeMeta();
      done();
      return;
    }
    openBoostBuy(id, cost, placement, done);
  }
  function openBoostBuy(id, cost, placement, done) {
    modal(t('buyBoost'), '<p>' + t(id === 'slot' ? 'slotDesc' : id === 'shuffle' ? 'shuffleDesc' : id === 'ret' ? 'returnDesc' : 'vacuumDesc') + '</p>', [
      { label: t('buyBoost') + ' · ' + cost, primary: true, onClick: function () {
        if (!Economy.canSpend(cost)) { toast(t('coinsShort')); return; }
        Economy.spend(cost);
        closeModal();
        done();
      } },
      { label: t('adBoost'), onClick: function () {
        Ads.showRewarded({
          placement: placement,
          onReward: function () { Economy.noteRewarded(placement); noteVoluntaryReward(); closeModal(); done(); },
          onDismiss: function () { toast(t('adUnused')); },
          onUnavailable: function () { toast(t('noAd')); }
        });
      } },
      { label: t('cancel'), onClick: closeModal }
    ]);
  }
  function paintBoost() {
    var bar = document.getElementById('ham-boost');
    var items = [
      { id: 'slot', label: state.slotCap >= 6 ? t('slotDone') : t('slotAdd'), desc: t('slotDesc'), cost: price().hamsterSlot, run: useSlot },
      { id: 'shuffle', label: t('shuffle'), desc: t('shuffleDesc'), cost: price().hamsterShuffle, run: useShuffle },
      { id: 'ret', label: t('takeBack'), desc: t('returnDesc'), cost: price().hamsterReturn, run: useReturn },
      { id: 'vac', label: t('vacuum'), desc: t('vacuumDesc'), cost: price().hamsterVacuum, run: useVacuum }
    ];
    bar.innerHTML = '';
    items.forEach(function (item) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ham-boost-btn' + (boostOpen(item.id) ? '' : ' is-locked');
      btn.disabled = item.id === 'slot' && state.slotCap >= 6;
      btn.innerHTML = '<img src="assets/boosters/' + boostFile[item.id] + '.png" alt=""><b>' + (item.id === 'slot' && state.slotCap >= 6 ? '✓' : badge(item.id)) + '</b>';
      btn.setAttribute('aria-label', item.label + '。' + item.desc);
      btn.title = item.desc;
      btn.addEventListener('click', item.run);
      bar.appendChild(btn);
    });
  }
  function maybeTutorial() {
    var host = document.getElementById('ham-tutorial');
    if (!host) return;
    var appEl = document.querySelector('.ham-app');
    if (level().id !== 1 || save.tutorialDone) {
      host.hidden = true;
      host.innerHTML = '';
      if (appEl) appEl.classList.remove('is-tutorial');
      return;
    }
    if (appEl) appEl.classList.add('is-tutorial');
    var step = save.tutorialStep || 1;
    host.hidden = false;
    host.innerHTML = '<div class="ham-guide"><img src="assets/avatar-hamster.webp" alt=""><p>' + (step === 1 ? t('tutorialTap') : t('tutorialSlots')) + '</p></div><i class="ham-guide-finger" aria-hidden="true">▼</i>';
    var target = document.querySelector('.ham-box.is-front.is-ready') || document.querySelector('.ham-box.is-front');
    var finger = host.querySelector('.ham-guide-finger');
    requestAnimationFrame(function () {
      var live = document.querySelector('.ham-box.is-front.is-ready') || document.querySelector('.ham-box.is-front');
      if (live && finger) {
        var box = live.getBoundingClientRect();
        finger.style.left = (box.left + box.width / 2 - 18) + 'px';
        finger.style.top = (box.top - 34) + 'px';
        live.classList.add('is-guide');
      }
    });
  }
  function maybeUnlockTeach() {
    var id = level().id;
    var map = { 3: 'slot', 6: 'shuffle', 9: 'ret', 16: 'vac' };
    var boostId = map[id];
    if (!boostId) return;
    save.unlockSeen = save.unlockSeen || {};
    if (save.unlockSeen[id]) return;
    save.unlockSeen[id] = true;
    grantBoost(boostId, 1);
    Progress.save('hamster', save);
    writeMeta();
    paintBoost();
    modal(t('unlockTitle'), '<div class="ham-unlock"><img src="assets/boosters/' + boostFile[boostId] + '.png" alt=""><p>' + t(boostId === 'slot' ? 'slotDesc' : boostId === 'shuffle' ? 'shuffleDesc' : boostId === 'ret' ? 'returnDesc' : 'vacuumDesc') + '</p><b>' + t('unlockGift') + '</b><i class="ham-unlock-arrow" aria-hidden="true"></i></div>', [
      { label: t('gotIt'), primary: true, onClick: closeModal }
    ]);
  }
  function useSlot() {
    if (state.slotCap >= 6) return;
    spendBoost('slot', price().hamsterSlot, 'hamster-slot', function () {
      if (Logic.addSlot(state)) { usedBoost = true; lost = false; render(); toast(t('extraSlot')); }
    });
  }
  function useShuffle() {
    spendBoost('shuffle', price().hamsterShuffle, 'hamster-shuffle', function () {
      Logic.shuffleColumns(state, Math.random);
      Logic.revealTops(state.columns);
      usedBoost = true;
      render();
      toast(t('shuffled'));
    });
  }
  function useReturn() {
    if (!state.slots.some(function (slot) { return !!slot; })) { toast(t('noSlotBox')); return; }
    spendBoost('ret', price().hamsterReturn, 'hamster-return', function () {
      var found = -1;
      state.slots.forEach(function (slot, i) { if (slot && found < 0) found = i; });
      Logic.returnSlot(state, found, 0);
      usedBoost = true;
      lost = false;
      render();
      toast(t('returned'));
    });
  }
  function useVacuum() {
    spendBoost('vac', price().hamsterVacuum, 'hamster-vacuum', function () {
      var color = 0;
      state.grid.forEach(function (row) { row.forEach(function (cell) { if (cell && !color) color = cell; }); });
      if (!color) return;
      Logic.vacuum(state, color);
      usedBoost = true;
      if (Logic.countCells(state.grid) === 0) { won = true; render(); showWin(); return; }
      lost = Logic.clogged(state);
      render();
      if (lost) showLose();
      else toast(t('vacuumed'));
    });
  }
  function paceMs() {
    var beat = 300;
    if (rushing) return Math.round(beat / 3);
    if (speed === 2) return Math.round(beat / 2);
    return beat;
  }
  function paintSpeed() {
    var btn = document.getElementById('ham-speed');
    var appEl = document.querySelector('.ham-app');
    btn.classList.toggle('is-on', speed === 2);
    btn.classList.toggle('is-rush', rushing);
    btn.setAttribute('aria-pressed', speed === 2 ? 'true' : 'false');
    btn.setAttribute('aria-label', t('speedToggle'));
    btn.textContent = rushing ? '▶▶▶' : '▶▶ 2x';
    if (appEl) appEl.style.setProperty('--ham-beat', paceMs() + 'ms');
  }
  function maybeRush() {
    if (Logic.countCells(state.grid) === 0) return;
    if (Logic.queuesEmpty(state) || Logic.canFinishWithSlots(state)) {
      rushing = true;
      showCheerMascot();
    }
  }
  function finishCarry() {
    busyAnim = false;
    rushing = false;
    document.getElementById('ham-nest').classList.remove('is-run');
    if (Logic.countCells(state.grid) === 0) { won = true; render(); showWin(); return; }
    lost = Logic.clogged(state);
    render();
    if (lost) showLose();
  }
  function runCarry() {
    maybeRush();
    paintSpeed();
    var before = Logic.cloneGrid(state.grid);
    var moved = Logic.carryStep(state, rushing ? 8 : speed === 2 ? 5 : 3);
    render();
    if (moved) flySwarm(before);
    document.getElementById('ham-nest').classList.add('is-run');
    if (moved > 0) {
      carryTimer = setTimeout(runCarry, paceMs());
      return;
    }
    finishCarry();
  }
  function boxReachable(box) {
    if (!box) return false;
    if (box.hidden) return true;
    return !!Logic.firstExposed(state.grid, box.c, state.crates);
  }
  function columnReachable(index) {
    var col = state.columns[index];
    if (!col || !col[0]) return false;
    if (boxReachable(col[0])) return true;
    if (col[0].link === 'v' && col[1] && boxReachable(col[1])) return true;
    if (typeof col[0].link === 'number') {
      var mate = state.columns[col[0].link];
      if (mate && mate[0] && boxReachable(mate[0])) return true;
    }
    return false;
  }
  function soundOn() { return !window.Feel || Feel.read().sound; }
  function buzz() {
    if (window.Feel && !Feel.read().vibrate) return;
    try { navigator.vibrate?.(8); } catch (e) {}
  }
  function popSound() {
    if (!soundOn()) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      popSound.ctx = popSound.ctx || new AC();
      var c = popSound.ctx;
      if (c.state === 'suspended') c.resume();
      var o = c.createOscillator();
      var g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(740, c.currentTime);
      o.frequency.exponentialRampToValueAtTime(420, c.currentTime + 0.08);
      g.gain.setValueAtTime(0.0001, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.06, c.currentTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.09);
      o.connect(g);
      g.connect(c.destination);
      o.start();
      o.stop(c.currentTime + 0.1);
    } catch (e) {}
  }
  function flySwarm(before) {
    var host = document.getElementById('ham-swarm');
    var nest = document.getElementById('ham-nest');
    var board = document.getElementById('ham-board');
    if (!host || !nest || !board) return;
    host.innerHTML = '';
    var cells = [];
    state.grid.forEach(function (row, r) {
      row.forEach(function (cell, c) {
        if (!cell && before[r] && before[r][c]) cells.push([r, c]);
      });
    });
    var nestBox = nest.getBoundingClientRect();
    var playBox = host.getBoundingClientRect();
    cells.slice(0, 4).forEach(function (cell, i) {
      var target = board.children[cell[0] * state.grid[0].length + cell[1]];
      if (!target) return;
      var box = target.getBoundingClientRect();
      var fromLeft = lvDual() && box.left > nestBox.left + nestBox.width / 2;
      var pet = document.createElement('span');
      pet.className = 'ham-fly';
      pet.innerHTML = petSvg();
      pet.style.left = ((fromLeft ? nestBox.right - 28 : nestBox.left + 8) - playBox.left) + 'px';
      pet.style.top = (nestBox.top - playBox.top) + 'px';
      pet.style.setProperty('--dx', (box.left + box.width / 2 - (fromLeft ? nestBox.right - 18 : nestBox.left + 18)) + 'px');
      pet.style.setProperty('--dy', (box.top + box.height / 2 - nestBox.top) + 'px');
      pet.style.animationDelay = (i * 30) + 'ms';
      host.appendChild(pet);
    });
    if (cells.length) { popSound(); buzz(); }
  }
  function lvDual() { return !!level().dualNest; }
  function onColumn(index) {
    if (won || lost || busyAnim) return;
    var top = state.columns[index] && state.columns[index][0];
    if (!top) return;
    if (Logic.columnLocked(state, index)) { toast(t('lockedCol')); return; }
    if (top.count > 0) { toast(t('countedWait', { n: top.count })); return; }
    if (Logic.linkNeed(state, index) === 2 && Logic.slotRoom(state) < 2) {
      toast(t('pairNeed', { n: Logic.slotRoom(state) }));
      return;
    }
    history.push(Logic.cloneState(state));
    var step = Logic.place(state, index);
    if (!step.ok) {
      history.pop();
      toast(step.reason === 'pair' ? t('pairOnly') : t('slotsFull'));
      return;
    }
    clicks += 1;
    if (level().id === 1 && !save.tutorialDone) {
      save.tutorialStep = 2;
      Progress.save('hamster', save);
      writeMeta();
    }
    if (window.Feel) Feel.tap();
    busyAnim = true;
    rushing = false;
    maybeRush();
    document.getElementById('ham-nest').classList.add('is-run');
    render();
    carryTimer = setTimeout(runCarry, Math.round(paceMs() * 0.45));
  }
  function stars() {
    return usedBoost ? 2 : 3;
  }
  function showWin() {
    var star = stars();
    var id = level().id;
    var first = !save.firstReward[id];
    var prev = save.done[id] && save.done[id].stars || 0;
    save.done[id] = { stars: Math.max(prev, star) };
    save.firstReward[id] = true;
    save.unlocked = Math.max(save.unlocked, id + 1);
    save.current = id + 1;
    if (id === 1) save.tutorialDone = true;
    Progress.save('hamster', save);
    writeMeta();
    if (window.HamsterLobby) window.HamsterLobby.noteClear(star);
    var grant = Economy.grantLevel({ gameId: 'hamster', stars: star, first: first, uniqueCleared: Object.keys(save.done).length, totalLevels: LEVELS.length });
    var perfect = !usedBoost;
    var bonus = 0;
    var drop = '';
    if (perfect) {
      bonus = 15;
      if (Economy.grantBonus) Economy.grantBonus(bonus);
      if (Math.random() < 0.55) {
        var pool = ['slot', 'shuffle', 'ret', 'vac'].filter(function (id) { return boostOpen(id); });
        drop = pool[Math.floor(Math.random() * pool.length)] || '';
        if (drop) grantBoost(drop, 1);
      }
    }
    var food = foodName(level().name);
    var badges = '<div class="ham-reward-row"><span class="ham-reward-badge"><img src="assets/icons/cheese.png" alt="">' + t('cheeseGot', { n: star }) + '</span>';
    if (perfect) badges += '<span class="ham-reward-badge">' + t('perfectClear') + '</span><span class="ham-reward-badge">' + t('cleanBonus', { n: bonus }) + '</span>';
    if (drop) badges += '<span class="ham-reward-badge"><img src="assets/boosters/' + boostFile[drop] + '.png" alt="">' + t('dropBoost', { name: t(drop === 'ret' ? 'takeBack' : drop === 'vac' ? 'vacuum' : drop === 'slot' ? 'slotAdd' : 'shuffle') }) + '</span>';
    badges += '</div>';
    modal(t('winTitle', { name: food }), '<div class="ham-win">' + foodPreview(level().grid, level().palette) + '</div><p>' + t('winBody', { name: food, stars: star, coins: grant.pay.coins + bonus }) + '</p>' + badges, [
      { label: t('doubleAd'), onClick: function () {
        Ads.showRewarded({
          placement: 'double',
          onReward: function () {
            Economy.noteRewarded('double');
            noteVoluntaryReward();
            var extra = Economy.grantDouble(grant.pay.coins + bonus, true);
            toast(t('doubleGain', { n: extra.extra }));
          },
          onDismiss: function () { toast(t('doubleMiss')); },
          onUnavailable: function () { toast(t('noAd')); }
        });
      } },
      { label: t('nextLevel'), primary: true, onClick: function () {
        goNextLevel();
      } },
      { label: t('home'), onClick: goHome }
    ]);
    var host = document.getElementById('ham-modal');
    host.classList.add('is-win');
    showCheerMascot();
  }
  function winHearts() {
    var spots = [
      { x: '-6px', y: '86px', s: '22px', d: '0s', c: '#ff5d7a' },
      { x: '168px', y: '92px', s: '22px', d: '.18s', c: '#ff7b62' },
      { x: '8px', y: '8px', s: '20px', d: '.32s', c: '#ff8fa3' },
      { x: '148px', y: '2px', s: '22px', d: '.08s', c: '#ff4f6d' },
      { x: '78px', y: '-10px', s: '20px', d: '.26s', c: '#ff6b81' },
      { x: '-2px', y: '42px', s: '18px', d: '.4s', c: '#ff6f88' }
    ];
    return spots.map(function (spot) {
      return '<i class="ham-win-heart" style="--x:' + spot.x + ';--y:' + spot.y + ';--s:' + spot.s + ';--d:' + spot.d + '" aria-hidden="true">' +
        '<svg viewBox="0 0 32 30"><path d="M16 27S3 18.4 3 10.6C3 6.2 6.3 3 10.4 3c2.5 0 4.6 1.3 5.6 3.3C17 4.3 19.1 3 21.6 3 25.7 3 29 6.2 29 10.6 29 18.4 16 27 16 27z" fill="' + spot.c + '"/><path d="M10 8.2c1.4-1.6 3.6-1.5 4.4.2" fill="none" stroke="#ffd0d8" stroke-width="1.6" stroke-linecap="round"/></svg></i>';
    }).join('');
  }
  function showCheerMascot() {
    var appEl = document.querySelector('.ham-app');
    if (!appEl) return;
    var mascot = appEl.querySelector('.ham-win-mascot');
    if (!mascot) {
      mascot = document.createElement('div');
      mascot.className = 'ham-win-mascot';
      mascot.setAttribute('aria-hidden', 'true');
      mascot.innerHTML = '<img src="assets/hamster-win-cheeks.png" alt="">' + winHearts();
      appEl.appendChild(mascot);
      requestAnimationFrame(function () { mascot.classList.add('is-in'); });
    } else {
      mascot.classList.add('is-in');
    }
  }
  function hideCheerMascot() {
    document.querySelectorAll('.ham-win-mascot').forEach(function (node) { node.remove(); });
  }
  function rescue(kind) {
    var cost = kind === 'slot' ? price().hamsterSlot : price().hamsterReturn;
    function apply() {
      if (kind === 'slot') Logic.addSlot(state);
      else {
        var found = -1;
        state.slots.forEach(function (slot, i) { if (slot && found < 0) found = i; });
        if (found >= 0) Logic.returnSlot(state, found, 0);
      }
      usedBoost = true;
      lost = false;
      closeModal();
      render();
    }
    if (Economy.canSpend(cost)) { Economy.spend(cost); apply(); return; }
    Ads.showRewarded({
      placement: 'continue',
      onReward: function () { Economy.noteRewarded('continue'); noteVoluntaryReward(); apply(); },
      onDismiss: function () { toast(t('continueMiss')); },
      onUnavailable: function () { toast(t('noAd')); }
    });
  }
  function stuckSlotIndex() {
    var found = -1;
    state.slots.forEach(function (slot, i) {
      if (!slot || found >= 0) return;
      if (!Logic.firstExposed(state.grid, slot.c, state.crates)) found = i;
    });
    if (found < 0) state.slots.forEach(function (slot, i) { if (slot && found < 0) found = i; });
    return found;
  }
  function rescueAd() {
    var found = stuckSlotIndex();
    if (found < 0) { toast(t('noSlotBox')); return; }
    Ads.showRewarded({
      placement: 'rescue',
      onReward: function () {
        Economy.noteRewarded('rescue');
        noteVoluntaryReward();
        Logic.returnSlot(state, found, 0);
        usedBoost = true;
        lost = false;
        closeModal();
        render();
      },
      onDismiss: function () { toast(t('continueMiss')); },
      onUnavailable: function () { toast(t('noAd')); }
    });
  }
  function showLose() {
    var actions = [];
    actions.push({ label: t('rescueAd'), primary: true, onClick: rescueAd });
    if (state.slotCap < 6) actions.push({ label: t('rescueSlot') + ' · ' + price().hamsterSlot, onClick: function () { rescue('slot'); } });
    actions.push({ label: t('rescueBack') + ' · ' + price().hamsterReturn, onClick: function () { rescue('back'); } });
    actions.push({ label: t('replayLevel'), onClick: function () { load(levelIndex); } });
    actions.push({ label: t('home'), onClick: goHome });
    modal(t('loseTitle'), '<p>' + t('loseBody') + '</p>', actions);
  }
  function openPause() {
    var eco = Economy.getState();
    var soundOn = window.Feel ? Feel.read().sound : true;
    modal(t('pause'), '<p>' + t('coinsStreak', { coins: eco.coins, streak: eco.winStreak || 0 }) + '</p>', [
      { label: t('resume'), primary: true, onClick: closeModal },
      { label: t('restart'), onClick: function () { load(levelIndex); } },
      { label: t('pickLevel'), onClick: openLevels },
      { label: t('collection'), onClick: openGallery },
      { label: soundOn ? t('soundOn') : t('soundOff'), onClick: function () { if (window.Feel) Feel.toggle('sound'); openPause(); } },
      { label: I18n ? I18n.langLabel() : '語言：繁中', onClick: function () { if (I18n) I18n.toggle(); openPause(); } },
      { label: t('howTo'), onClick: openHelp },
      { label: t('dailyTasks'), onClick: openTasks },
      { label: noAdsOn() ? t('noAdsOn') : t('noAdsOff'), onClick: openNoAds },
      { label: t('home'), onClick: goHome }
    ]);
  }
  function openNoAds() {
    var plan = adPlan();
    modal(t('noAds'), '<p>' + t('noAdsBody', { pack: plan.noAdsPrice, starter: plan.starterPackPrice }) + '</p>', [
      { label: noAdsOn() ? t('noAdsTurnOff') : t('noAdsTurnOn'), primary: true, onClick: function () {
        try { localStorage.setItem(plan.noAdsKey, noAdsOn() ? '0' : '1'); } catch (e) {}
        mountBanner();
        openPause();
      } },
      { label: t('back'), onClick: openPause }
    ]);
  }
  function openHelp() {
    modal(t('howTo'), '<p>' + t('howBody') + '</p>', [{ label: t('back'), onClick: openPause }]);
  }
  function openTasks() {
    var rows = Economy.taskView().map(function (task) {
      var desc = I18n ? I18n.taskDesc(task) : task.desc;
      return '<p>' + desc + ' ' + Math.min(task.value, task.goal) + '/' + task.goal + (task.claimed ? ' ' + t('claimed') : '') + '</p>';
    }).join('');
    modal(t('dailyTasks'), rows, [
      { label: t('back'), onClick: openPause }
    ]);
  }
  function openGallery() {
    var ids = Object.keys(save.done || {});
    var html = ids.length ? '<div class="ham-gallery">' : '<p>' + t('collectionEmpty') + '</p>';
    ids.sort(function (a, b) { return a - b; }).forEach(function (id) {
      var lv = levelById(+id);
      if (!lv) return;
      html += '<figure>' + foodPreview(lv.grid, lv.palette) + '<figcaption>' + foodName(lv.name) + '</figcaption></figure>';
    });
    if (ids.length) html += '</div>';
    modal(t('collection'), html, [{ label: t('back'), onClick: openPause }]);
  }
  function openLevels() {
    var html = '<div class="ham-book">';
    var lastBook = Math.max(LEVELS.length, save.unlocked || 1);
    for (var bookId = 1; bookId <= lastBook; bookId++) {
      var lv = levelById(bookId);
      var locked = lv.id > save.unlocked;
      html += '<button type="button" class="ham-book-btn" data-level="' + lv.id + '"' + (locked ? ' disabled' : '') + '>' + lv.id + '<small>' + foodName(lv.name) + '</small></button>';
    }
    html += '</div>';
    modal(t('foodBook'), html, [{ label: t('back'), onClick: openPause }]);
    document.querySelectorAll('#ham-modal [data-level]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.disabled) return;
        load(+btn.getAttribute('data-level') - 1);
      });
    });
  }

  if (I18n) I18n.onChange(function () {
    if (!playMounted) return;
    render();
    var host = document.getElementById('ham-modal');
    if (host && !host.hidden) openPause();
  });
  window.HamsterPlay = {
    start: function (index) {
      save = Progress.load('hamster');
      hydrateSave();
      mountPlay();
      load(typeof index === 'number' ? index : levelIndex);
    },
    grantBoost: grantBoost
  };
  var screen = '';
  try { screen = new URLSearchParams(location.search).get('screen') || ''; } catch (e) { screen = ''; }
  if (screen === 'play' || !window.HamsterLobby) window.HamsterPlay.start(levelIndex);
  else window.HamsterLobby.boot(screen);
})();
