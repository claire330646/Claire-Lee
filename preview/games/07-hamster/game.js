/**
 * 倉鼠美食家。精簡全畫面：點最前面的箱子，倉鼠從窩裡出來搬同色方塊。
 */
(function () {
  'use strict';
  var root = (typeof window !== 'undefined') ? window : globalThis;

  var Logic = window.HamsterLogic;
  var LEVELS = window.HamsterLevels || window.HAMSTER_LEVELS;
  var I18n = window.I18n;
  function t(key, vars) {
    // 關卡標示所有語言一律寫成 Level N（比照 Colony Flow!）。
    if (key === 'levelPill') return 'Level ' + (vars && vars.n != null ? vars.n : '');
    var text = I18n ? I18n.t(key, vars) : key;
    // 倉鼠美食家的貨幣一律叫「金幣」。
    return String(text).replace(/星幣/g, '金幣').replace(/星币/g, '金币');
  }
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
  // Bulletproof iOS/iPadOS Safari anti-zoom lock (prevents accidental double-tap & pinch zoom during fast play)
  (function installSafariAntiZoom() {
    if (window.__hamsterAntiZoomInstalled) return;
    window.__hamsterAntiZoomInstalled = true;
    // v25.11.12-fix2: Rely on CSS touch-action: manipulation instead of cancelling touchend <= 300ms,
    // which previously swallowed rapid taps on clickable divs and .ham-box (keep pinch-zoom guards below).
    document.addEventListener('dblclick', function (e) {
      var target = e.target;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/i.test(target.tagName)) return;
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (evName) {
      document.addEventListener(evName, function (e) {
        if (e.cancelable) e.preventDefault();
      }, { passive: false });
    });
    document.addEventListener('touchmove', function (e) {
      if (e.touches && e.touches.length > 1 && e.cancelable) e.preventDefault();
    }, { passive: false });
  })();
  var META_KEY = 'puzzle10:hamster-meta';
  function readMeta() {
    try { return JSON.parse(localStorage.getItem(META_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function writeMeta() {
    try {
      var prevMeta = readMeta();
      localStorage.setItem(META_KEY, JSON.stringify(Object.assign({}, prevMeta, {
        tutorialDone: !!save.tutorialDone,
        tutorialStep: save.tutorialStep || 1,
        boostInv: save.boostInv || { slot: 2, shuffle: 2, ret: 2, vac: 2 },
        boostStarterV2: !!save.boostStarterV2,
        unlockSeen: save.unlockSeen || {},
        mechSeen: Object.assign({}, prevMeta.mechSeen || {}, save.mechSeen || {}),
        streakBoostAt: save.streakBoostAt || 0,
        boostTut: save.boostTut || {}
      })));
    } catch (e) {}
  }
  function normalizeBoostInv(inv) {
    var src = inv && typeof inv === 'object' ? inv : {};
    var out = {};
    ['slot', 'shuffle', 'ret', 'vac'].forEach(function (id) {
      var n = Number(src[id]);
      out[id] = isFinite(n) && n > 0 ? Math.floor(n) : 0;
    });
    return out;
  }
  function hydrateSave() {
    var meta = readMeta();
    save.tutorialDone = !!meta.tutorialDone;
    save.tutorialStep = meta.tutorialStep || 1;
    var isFreshSave = !meta.boostStarterV2 && !meta.boostInv && !save.boostInv;
    var cur = meta.boostInv || save.boostInv || { slot: 2, shuffle: 2, ret: 2, vac: 2 };
    if (isFreshSave) {
      cur = { slot: 2, shuffle: 2, ret: 2, vac: 2 };
      save.boostStarterV2 = true;
    } else if (!meta.boostStarterV2) {
      cur = {
        slot: Math.max(2, cur.slot || 0),
        shuffle: Math.max(2, cur.shuffle || 0),
        ret: Math.max(2, cur.ret || 0),
        vac: Math.max(2, cur.vac || 0)
      };
      save.boostStarterV2 = true;
    } else {
      save.boostStarterV2 = true;
    }
    save.boostInv = normalizeBoostInv(cur);
    save.boostTut = meta.boostTut && typeof meta.boostTut === 'object' ? meta.boostTut : {};
    save.unlockSeen = meta.unlockSeen || {};
    save.mechSeen = Object.assign({}, save.mechSeen || {}, meta.mechSeen || {});
    save.streakBoostAt = meta.streakBoostAt || 0;
  }
  var save = Progress.load('hamster');
  hydrateSave();
  var levelIndex = Math.max(0, Math.min(Math.max(1, save.current || 1), save.unlocked || 1) - 1);
  var endlessCache = {};
  // v25.11.12: endless levels are built ahead of time in a worker and kept for the next visit.
  var ENDLESS_STORE = 'hamster-endless-cache-v25.11.12';
  var endlessWorker = null, endlessPending = {};
  function readEndlessStore() {
    try { return JSON.parse(localStorage.getItem(ENDLESS_STORE) || '{}') || {}; } catch (e) { return {}; }
  }
  function keepEndless(id, lv) {
    if (!lv || lv.id !== id) return;
    if (!endlessCache[id]) endlessCache[id] = lv;
    try {
      var st = readEndlessStore(); st[id] = lv;
      var ids = Object.keys(st).map(Number).sort(function (a, b) { return a - b; });
      while (ids.length > 4) delete st[ids.shift()];
      localStorage.setItem(ENDLESS_STORE, JSON.stringify(st));
    } catch (e) {}
  }
  function cachedEndless(id) {
    if (endlessCache[id]) return endlessCache[id];
    var lv = readEndlessStore()[id];
    if (lv && lv.id === id && lv.grid && lv.columns) { endlessCache[id] = lv; return lv; }
    return null;
  }
  function prefetchEndless(id) {
    if (!(id > LEVELS.length) || cachedEndless(id) || endlessPending[id] || typeof Worker === 'undefined') return;
    try {
      if (!endlessWorker) {
        endlessWorker = new Worker('endless-worker.js?v=25.11.12-cb9b3a6');
        endlessWorker.onmessage = function (ev) { delete endlessPending[ev.data.id]; keepEndless(ev.data.id, ev.data.lv); };
        endlessWorker.onerror = function () { endlessPending = {}; if (endlessWorker) endlessWorker.terminate(); endlessWorker = null; };
      }
      endlessPending[id] = 1;
      endlessWorker.postMessage(id);
    } catch (e) { delete endlessPending[id]; }
  }
  function levelById(id) {
    if (id <= LEVELS.length) return LEVELS[id - 1];
    if (!cachedEndless(id)) {
      endlessCache[id] = window.HamsterEndless.makeLevel(id);
      keepEndless(id, endlessCache[id]);
    }
    return endlessCache[id];
  }
  setTimeout(function () { prefetchEndless(levelIndex + 1); prefetchEndless(levelIndex + 2); }, 1500);
  var state = null;
  // v25.11.0：truth = 規則算好的結果（點下去當下就定案）；state = 畫面目前演到哪裡。
  // 倉鼠動畫只照 plan 把 truth 演出來，跑快跑慢、連點、切到背景都不會改變結果。
  var truth = null;
  var plan = {};      // boxId -> 這箱還沒派出倉鼠的格子 [[r, c], ...]
  var airMap = null;  // 畫面上已經連到外面的空格
  var geo = null;     // 版面座標快取
  var clicks = 0;
  var usedBoost = false;
  var won = false;
  var lost = false;
  var SPEED_KEY = 'puzzle10:hamster-speed';
  var speed = 1;
  try { speed = localStorage.getItem(SPEED_KEY) === '2' ? 2 : 1; } catch (e) { speed = 1; }
  var rushing = false;
  var busyAnim = false;
  var carryTimer = null;
  var carryRaf = 0;
  var reserved = null;
  var flights = [];
  var slotFlying = [];
  var slotSpawnAt = [];
  var flightSeq = 0;
  var carryActive = false;
  var tutorialTaps = 0;
  var tutorialSkipped = false;
  var demoAdIndex = 0;
  var demoAdTimer = null;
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
    try { if (window.HamsterBGM && window.HamsterBGM.setInGameplay) window.HamsterBGM.setInGameplay(true); } catch (eBgm) {}
    app.innerHTML =
      '<div class="ham-app">' +
        '<header class="ham-top">' +
          '<div class="ham-top-left">' +
            '<button type="button" class="ham-icon" id="ham-pause" aria-label="暫停選單">||</button>' +
          '</div>' +
          '<div class="ham-capsule" id="ham-capsule"></div>' +
          '<button type="button" class="ham-icon" id="ham-speed" aria-label="切換搬運速度">2x</button>' +
        '</header>' +
          '<div class="ham-play">' +
          '<div class="ham-board" id="ham-board"></div>' +
          '<div class="ham-swarm" id="ham-swarm" aria-hidden="true"></div>' +
          '<div class="ham-nest" id="ham-nest" aria-hidden="true"></div>' +
        '<div class="ham-slots" id="ham-slots"></div>' +
        '</div>' +
        '<div class="ham-peek ham-peek-left" aria-hidden="true"><img src="assets/hamster-peek.png" alt="">' + peekHatSvg() + '</div>' +
        '<div class="ham-peek ham-peek-right" aria-hidden="true"><img src="assets/hamster-peek.png" alt="">' + peekHatSvg() + '</div>' +
        '<div class="ham-cols" id="ham-cols"></div>' +
        '<div class="ham-dock">' +
          '<div class="ham-boost" id="ham-boost"></div>' +
          '<div class="ad-slot" id="ad-game"></div>' +
        '</div>' +
        '<div class="ham-coach" id="ham-coach" hidden></div>' +
        '<div class="ham-modal" id="ham-modal" hidden></div>' +
        '<div class="ham-banner" id="ham-banner" hidden></div>' +
        '<div class="ham-toast" id="ham-toast" hidden></div>' +
      '</div>';
    mountBanner();
    document.getElementById('ham-pause').addEventListener('click', openPause);
    // v25: Home button removed from active gameplay top bar (kept in Pause, Victory & Level Failed)
    document.getElementById('ham-board').addEventListener('click', onBoardTap);
    var colsEl = document.getElementById('ham-cols');
    if (colsEl) {
      colsEl.addEventListener('pointerdown', function (e) {
        if (e.button && e.button !== 0) return;
        var wrap = e.target.closest ? e.target.closest('.ham-col:not(.is-gone)') : null;
        if (!wrap) {
          // 容錯：手指點到兩欄之間的細縫時，自動吸附到最近的可點欄位（28px 內）
          var list = colsEl.querySelectorAll('.ham-col:not(.is-gone)');
          var best = null;
          var bestDist = 28;
          for (var i = 0; i < list.length; i++) {
            var r = list[i].getBoundingClientRect();
            var dx = e.clientX < r.left ? r.left - e.clientX : e.clientX > r.right ? e.clientX - r.right : 0;
            var dy = e.clientY < r.top ? r.top - e.clientY : e.clientY > r.bottom ? e.clientY - r.bottom : 0;
            var d = Math.hypot(dx, dy);
            if (d < bestDist) { bestDist = d; best = list[i]; }
          }
          wrap = best;
        }
        if (!wrap) return;
        var idx = parseInt(wrap.getAttribute('data-col'), 10);
        if (isNaN(idx)) return;
        // 教學聚光燈開啟時只放行正在引導的那一欄
        if (ftue && !ftuePause && ftue.kind === 'lv1' && ftue.step < 3) {
          if (!ftueTarget || !wrap.contains(ftueTarget)) return;
        }
        e.preventDefault();
        unlockAudio();
        lastColDownAt = performance.now();
        lastColDownIdx = idx;
        onColumn(idx);
      });
    }
    document.getElementById('ham-speed').addEventListener('click', function () {
      if (!speed2xUnlocked()) { openSpeedLock(); return; }
      speed = speed === 1 ? 2 : 1;
      try { localStorage.setItem(SPEED_KEY, String(speed)); } catch (e) {}
      try { localStorage.setItem(SPEED2X_PREF_KEY, String(speed)); } catch (e2) {}
      paintSpeed();
      toast(speed === 2 ? t('speedFast') : t('speedNormal'));
    });
  }

  var runHeartSettled = false;
  function heartsApi() { return window.HamsterLobby && window.HamsterLobby.hearts; }
  function heartsCanPlay() {
    var api = heartsApi();
    return !api || api.canPlay();
  }
  function heartText(key, vars) {
    var api = heartsApi();
    return api && api.text ? api.text(key, vars) : key;
  }
  function settleHeartLoss() {
    if (runHeartSettled || won) return;
    if (!(clicks >= 1 || lost)) return;
    runHeartSettled = true;
    var api = heartsApi();
    if (api) api.deduct();
    if (window.Economy && Economy.breakStreak) Economy.breakStreak();
    if (window.HamsterLobby && window.HamsterLobby.noteLoseRound) window.HamsterLobby.noteLoseRound();
    try { if (window.HamsterAchievements) window.HamsterAchievements.lose(); } catch (eAchL) {} /* achievements-hook */
    if (api && api.noteStreakBroken) api.noteStreakBroken();
  }
  function playRewarded(opts) {
    opts = opts || {};
    var settled = false;
    var guardTimer = setTimeout(function () {
      if (settled) return;
      settled = true;
      if (typeof opts.onUnavailable === 'function') opts.onUnavailable();
    }, 24000);
    var wrapped = Object.assign({}, opts, {
      onReward: function () { if (settled) return; settled = true; clearTimeout(guardTimer); if (opts.onReward) opts.onReward.apply(null, arguments); },
      onDismiss: function () { if (settled) return; settled = true; clearTimeout(guardTimer); if (opts.onDismiss) opts.onDismiss.apply(null, arguments); },
      onUnavailable: function () { if (settled) return; settled = true; clearTimeout(guardTimer); if (opts.onUnavailable) opts.onUnavailable.apply(null, arguments); }
    });
    var api = heartsApi();
    if (api && api.rewardedAd) { api.rewardedAd(wrapped); return; }
    if (window.Ads) Ads.showRewarded(wrapped);
    else { clearTimeout(guardTimer); if (opts.onUnavailable) opts.onUnavailable(); }
  }
  function adSuffix() {
    var api = heartsApi();
    if (!api) return '';
    return ' · ' + api.adLeftLabel();
  }
  function openGameHeartModal(out, after, onDismiss) {
    var api = heartsApi();
    if (!api) { if (after) after(); return; }
    var meta = api.load();
    var unlimited = api.hasUnlimited(meta);
    var left = api.adRemaining();
    var status = unlimited ? api.pillText(meta) : (meta.hearts + '/7');
    var actions = [
      { label: heartText('heartRefill') + ' · 100 ' + heartText('coins'), primary: true, onClick: function () {
        if (!Economy.canSpend(100)) { toast(heartText('heartNoCoins', { n: 100 })); return; }
        Economy.spend(100);
        api.fill();
        closeModal();
        if (after && api.canPlay()) after();
      } },
      { label: heartText('heartAd'), onClick: function () {
        playRewarded({
          placement: 'hamster-heart',
          onReward: function () {
            api.add(1);
            if (api.canPlay() && after) { closeModal(); after(); }
            else openGameHeartModal(out, after);
          }
        });
      } },
      { label: heartText('heartUnlimitedBuy'), onClick: function () {
        modal(heartText('heartUnlimitedTitle'), '<p>' + L({ 'zh-TW': '本機模擬購買（不會實際扣款）。確認立刻獲得 1 小時無限愛心（時間可疊加）？', 'zh-CN': '本机模拟购买（不会实际扣款）。确认立刻获得 1 小时无限爱心（时间可叠加）？', en: 'Simulated local purchase (no real charge). Confirm 1-hour Unlimited Hearts (time stacks)?', ja: '模擬購入（実際の課金なし）。1時間無限ハートを受け取りますか？', ko: '모의 구매 (실제 결제 없음). 1시간 무한 하트를 받으시겠어요?' }) + '</p>', [
          { label: L({ 'zh-TW': '確認購買 · $0.99（模擬）', 'zh-CN': '确认购买 · $0.99（模拟）', en: 'Confirm · $0.99 (Sim)', ja: '購入確定 · $0.99（模擬）', ko: '구매 확인 · $0.99 (모의)' }), primary: true, onClick: function () {
            api.grantUnlimited(60);
            closeModal();
            toast(heartText('heartUnlimitedDone'));
            if (after && api.canPlay()) after();
          } }
        ]);
        if (window.HamsterLossHeartFlow) {
          window.HamsterLossHeartFlow.wireDismissExit(document.getElementById('ham-modal'), function () { openGameHeartModal(out, after, onDismiss); });
        }
      } }
    ];
    var freeCardsHtml = (window.HamsterLossHeartFlow) ? window.HamsterLossHeartFlow.renderFreeCardsHtml(api) : (api.renderDailyFree15Html ? api.renderDailyFree15Html() : '');
    var hhtml = freeCardsHtml + '<div class="ham-heart-modal"><div class="ham-heart-hero"><span class="ham-heart-big" aria-hidden="true">' + (unlimited && window.HamsterV25 && window.HamsterV25.infHeartHtml ? window.HamsterV25.infHeartHtml(88) : (heart3dSvg('gh', unlimited) + '<b>' + meta.hearts + '</b>')) + '</span>' +
      '<span class="ham-heart-status">' + status + (unlimited || meta.hearts >= 5 ? '' : '') + '</span></div>' +
      '<p class="ham-heart-rule">' + heartText('heartRule') + '</p></div>';
    modal((out && !api.canPlay()) ? heartText('heartsOut') : heartText('heartsTitle'), hhtml, actions);
    var hp = document.querySelector('#ham-modal .ham-pop');
    if (hp) {
      hp.classList.add('is-hearts');
      var hb = hp.querySelectorAll('.ham-card-actions .ham-card-btn');
      ['is-hcoin', 'is-had', 'is-hunl', 'is-hclose'].forEach(function (c, i) { if (hb[i]) hb[i].classList.add(c); });
      if (window.HamsterLossHeartFlow) {
        window.HamsterLossHeartFlow.bindFreeCards(hp, api, closeModal, after, function () { openGameHeartModal(out, after, onDismiss); });
        window.HamsterLossHeartFlow.wireDismissExit(document.getElementById('ham-modal'), onDismiss || (out ? goHome : null));
      }
    }
  }
  function guardHeartStart(fn, onDismiss) {
    if (heartsCanPlay()) { fn(); return; }
    openGameHeartModal(true, fn, onDismiss);
  }

  var pendingGift = null;
  var giftRerollsLeft = 0;
  var giftCommitted = false;

  function peekHatSvg() {
    var info = (window.HamsterV25 && window.HamsterV25.getSeasonPeekHat) ? window.HamsterV25.getSeasonPeekHat() : { cls: 'is-gold-ingot', src: 'assets/items/hw_ingot_crown.webp?v=25.11.12-cb9b3a6' };
    return '<img class="ham-peek-hat ' + info.cls + '" src="' + info.src + '" alt="" draggable="false">';
  }

  function commitPendingGift() {
    if (!pendingGift || giftCommitted || !window.HamsterSeasonal) return;
    giftCommitted = true;
    var res = window.HamsterSeasonal.commitGift(pendingGift.item.id);
    // v25.11.1：7 連勝禮物盒抽到重複裝飾不再贈送金幣。
    pendingGift = null;
  }

  function giftTileSvg() {
    return '<svg class="ham-gift-svg" viewBox="0 0 36 36" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="gftBoxR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF5A78"/><stop offset=".55" stop-color="#E51946"/><stop offset="1" stop-color="#A80B2E"/></linearGradient>' +
        '<linearGradient id="gftLidR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF7A94"/><stop offset="1" stop-color="#D91642"/></linearGradient>' +
        '<linearGradient id="gftGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF7B0"/><stop offset=".45" stop-color="#FFD23A"/><stop offset="1" stop-color="#E58B00"/></linearGradient>' +
      '</defs>' +
      '<rect x="6" y="15" width="24" height="16" rx="3.2" fill="url(#gftBoxR)" stroke="#7A0620" stroke-width="1.8"/>' +
      '<rect x="4" y="10.5" width="28" height="6.2" rx="2.4" fill="url(#gftLidR)" stroke="#7A0620" stroke-width="1.8"/>' +
      '<rect x="15.2" y="10.5" width="5.6" height="20.5" fill="url(#gftGold)" stroke="#9A4E00" stroke-width="1.1"/>' +
      '<rect x="6" y="20.5" width="24" height="4.2" fill="url(#gftGold)" stroke="#9A4E00" stroke-width="1.0"/>' +
      '<path d="M18 11 C14.5 5.2 9.2 5.2 9.8 9.2 C10.3 11.4 14.2 11.5 18 11 Z" fill="url(#gftGold)" stroke="#9A4E00" stroke-width="1.2"/>' +
      '<path d="M18 11 C21.5 5.2 26.8 5.2 26.2 9.2 C25.7 11.4 21.8 11.5 18 11 Z" fill="url(#gftGold)" stroke="#9A4E00" stroke-width="1.2"/>' +
      '<circle cx="18" cy="11" r="2.2" fill="#FFF7B0" stroke="#9A4E00" stroke-width="1.1"/>' +
      '</svg>';
  }
  function dingDong() {
    if (!soundOn()) return;
    try {
      var c = getSharedAudioCtx();
      if (!c) return;
      var t0 = c.currentTime;
      [[1318.5, 0], [1046.5, 0.16]].forEach(function (n) {
        var o = c.createOscillator(), g = c.createGain();
        o.type = 'sine';
        o.frequency.value = n[0];
        g.gain.setValueAtTime(0.0001, t0 + n[1]);
        g.gain.exponentialRampToValueAtTime(0.28, t0 + n[1] + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + n[1] + 0.42);
        o.connect(g); g.connect(c.destination);
        o.start(t0 + n[1]); o.stop(t0 + n[1] + 0.45);
      });
    } catch (eD) {}
  }
  // v25.11.7: 7-streak board gift pickup -> gift icon pops ABOVE the right peeking hamster's
  // head for a full 1500ms + gift pickup ding (dingDong respects the SFX toggle).
  // Mounted on <body> (position: fixed) so no board/queue/dock stacking context can cover it.
  // v25.11.9: Preload 7-streak gift WebP at startup so it is decoded before pickup on iPhone Safari
  var _giftImgPreload = null;
  try {
    _giftImgPreload = new Image();
    _giftImgPreload.decoding = 'async';
    _giftImgPreload.src = 'assets/items/ui_gift_3d.webp?v=25.11.12-cb9b3a6';
  } catch (eGP) {}

  function popGiftGet() {
    var peek = document.querySelector('.ham-peek-right');
    var old = document.querySelector('.ham-gift-get');
    if (old) old.remove();
    var b = document.createElement('span');
    b.className = 'ham-gift-get is-head-pop';
    b.setAttribute('aria-hidden', 'true');
    b.setAttribute('data-gift-pop-ms', '1550');
    // Instant-visible golden circular badge + inline SVG gift fallback behind the preloaded 3D WebP
    b.innerHTML =
      '<span class="ham-gift-get-glow" aria-hidden="true"></span>' +
      '<span class="ham-gift-get-badge" aria-hidden="true">' +
        '<svg class="ham-gift-get-svg" viewBox="0 0 64 64" width="44" height="44" aria-hidden="true">' +
          '<rect x="12" y="28" width="40" height="26" rx="5" fill="#E63956" stroke="#8F162C" stroke-width="2.5"/>' +
          '<rect x="9" y="20" width="46" height="10" rx="4" fill="#FF5A76" stroke="#8F162C" stroke-width="2.5"/>' +
          '<rect x="28" y="20" width="8" height="34" fill="#FFD954"/>' +
          '<path d="M32 20 C24 10, 14 14, 18 20 C20 22, 26 21, 32 20 Z" fill="#FFD954" stroke="#B87410" stroke-width="2"/>' +
          '<path d="M32 20 C40 10, 50 14, 46 20 C44 22, 38 21, 32 20 Z" fill="#FFD954" stroke="#B87410" stroke-width="2"/>' +
        '</svg>' +
        '<img src="assets/items/ui_gift_3d.webp?v=25.11.12-cb9b3a6" alt="" draggable="false" decoding="sync">' +
      '</span>';
    var size = 64;
    var cx = window.innerWidth - 52;
    var topY = window.innerHeight - 250;
    if (peek) {
      var pr = peek.getBoundingClientRect();
      if (pr.width > 0) {
        // Center above the visible portion of .ham-peek-right even on short iPhones where right:-36px
        var visLeft = Math.max(0, pr.left);
        var visRight = Math.min(window.innerWidth, pr.right);
        cx = visRight > visLeft ? (visLeft + visRight) / 2 : (pr.left + pr.width / 2);
        topY = pr.top;
      }
    }
    var left = Math.max(8, Math.min(window.innerWidth - 76, cx - size / 2));
    var top = Math.max(56, topY - 66);
    b.style.left = Math.round(left) + 'px';
    b.style.top = Math.round(top) + 'px';
    document.body.appendChild(b);
    dingDong();
    setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 1550);
  }
  function collectGiftTile(r, c) {
    if (!state || !state.giftCell || state.giftCollected) return;
    if (state.giftCell.r !== r || state.giftCell.c !== c) return;
    state.giftCollected = true;
    try { burstBits(r, c, '#FFD23A'); burstBits(r, c, '#FF5870'); } catch (eB) {}
    popGiftGet();
    return;
  }

  function goHome() {
    closeGuidedToolTip();
    clearMidLevelProgress();
    try { clearInterval(window.__hamOosCarouselIv); } catch (e0) {}
    try { var mh = document.getElementById('ham-modal'); if (mh) { mh.hidden = true; mh.innerHTML = ''; } } catch (e1) {}
    commitPendingGift();
    settleHeartLoss();
    if (heartsApi() && heartsApi().touch) heartsApi().touch();
    playMounted = false;
    stopCarry();
    try { if (window.HamsterBGM && window.HamsterBGM.setInGameplay) window.HamsterBGM.setInGameplay(false); } catch (eBgm) {}
    if (window.HamsterLobby) { window.HamsterLobby.showHome(); if (window.__hamPendingRatingPrompt && window.HamsterLobby.maybePromptRating) { window.__hamPendingRatingPrompt = false; setTimeout(function () { window.HamsterLobby.maybePromptRating('streak'); }, 600); } }
    else location.href = '../../index.html';
  }

  function level() { return levelById(levelIndex + 1); }
  function price() { return ECONOMY_CONFIG.prices; }
  function adPlan() { return ECONOMY_CONFIG.hamsterAds; }
  function noAdsOn() {
    try {
      if (localStorage.getItem(adPlan().noAdsKey) === '1' || localStorage.getItem('puzzle10:hamster-noads') === '1') return true;
      var until = Number(localStorage.getItem('puzzle10:hamster-noads-until') || 0);
      return until > Date.now();
    } catch (e) { return false; }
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
    // v25.5.1: watching a voluntary rewarded ad (e.g. Win 2x) must NOT reset the every-5-levels counter.
  }
  function demoAdsForLang() {
    var lang = I18n ? I18n.lang() : 'zh-TW';
    var map = {
      'zh-TW': [
        { icon: 'assets/avatar-hamster.webp', title: '倉鼠美食家', sub: '超療癒像素甜點搬運！一玩就停不下來', cta: '立即免費試玩' },
        { icon: 'assets/icons/macaron.png', title: '馬卡龍貨架三消', sub: '療癒整理甜點櫃，連消超爽快！', cta: '立即免費試玩' },
        { icon: 'assets/icons/croissant.png', title: '可頌烘焙派對', sub: '收集金黃麵包，打造夢幻甜點小屋', cta: '立即免費試玩' }
      ],
      'zh-CN': [
        { icon: 'assets/avatar-hamster.webp', title: '仓鼠美食家', sub: '超治愈像素甜点搬运！一玩就停不下来', cta: '立即免费试玩' },
        { icon: 'assets/icons/macaron.png', title: '马卡龙货架三消', sub: '治愈整理甜点柜，连消超爽快！', cta: '立即免费试玩' },
        { icon: 'assets/icons/croissant.png', title: '可颂烘焙派对', sub: '收集金黄面包，打造梦幻甜点小屋', cta: '立即免费试玩' }
      ],
      en: [
        { icon: 'assets/avatar-hamster.webp', title: 'Cheeky Flow', sub: 'Cozy pixel treat puzzle! Tap & clear!', cta: 'Play Free' },
        { icon: 'assets/icons/macaron.png', title: 'Macaron Shelf Match', sub: 'Sort sweet treats & trigger combos!', cta: 'Play Free' },
        { icon: 'assets/icons/croissant.png', title: 'Bakery Rush', sub: 'Collect golden pastries & build your cafe', cta: 'Play Free' }
      ],
      ja: [
        { icon: 'assets/avatar-hamster.webp', title: 'ハムスターフロー', sub: '癒やしのピクセルスイーツパズル！', cta: '無料で遊ぶ' },
        { icon: 'assets/icons/macaron.png', title: 'マカロン棚マッチ', sub: 'かわいいお菓子を3つそろえてスッキリ！', cta: '無料で遊ぶ' },
        { icon: 'assets/icons/croissant.png', title: 'ベーカリーパーティー', sub: '焼きたてパンを集めて夢のお店へ', cta: '無料で遊ぶ' }
      ],
      ko: [
        { icon: 'assets/avatar-hamster.webp', title: '햄스터 플로우', sub: '힐링 픽셀 디저트 퍼즐! 지금 도전!', cta: '무료 플레이' },
        { icon: 'assets/icons/macaron.png', title: '마카롱 선반 매치', sub: '달콤한 디저트를 정리하고 콤보 달성!', cta: '무료 플레이' },
        { icon: 'assets/icons/croissant.png', title: '크루아상 베이커리', sub: '황금빛 빵을 모아 나만의 카페 완성', cta: '무료 플레이' }
      ]
    };
    return map[lang] || map['zh-TW'];
  }
  function renderDemoBanner() {
    var slot = document.getElementById('ad-game');
    if (!slot) return;
    if (noAdsOn()) { slot.hidden = true; slot.innerHTML = ''; return; }
    var items = demoAdsForLang();
    var item = items[demoAdIndex % items.length];
    slot.innerHTML =
      '<button type="button" class="ham-demo-ad" id="ham-demo-ad">' +
        '<span class="ham-demo-ad-icon"><img src="' + item.icon + '" alt=""></span>' +
        '<span class="ham-demo-ad-body">' +
          '<span class="ham-demo-ad-title">' + item.title + '</span>' +
          '<span class="ham-demo-ad-meta"><span class="ham-demo-ad-badge">Ad</span><span class="ham-demo-ad-sub">' + item.sub + '</span></span>' +
        '</span>' +
        '<span class="ham-demo-ad-cta">' + item.cta + '</span>' +
      '</button>';
    var btn = document.getElementById('ham-demo-ad');
    if (btn) {
      btn.addEventListener('click', function () {
        if (window.Ads && Ads.showInterstitial) {
          Ads.showInterstitial({ force: true, onDone: function () {} });
        }
      });
    }
  }
  function mountBanner() {
    var slot = document.getElementById('ad-game');
    if (!slot) return;
    clearInterval(demoAdTimer);
    // v25.11.12: No-Ads (30-day or permanent) removes the bottom banner as well as forced interstitials.
    syncBanner();
    demoAdTimer = setInterval(function () {
      if (!playMounted) { clearInterval(demoAdTimer); return; }
      demoAdIndex = (demoAdIndex + 1) % 3;
      syncBanner(true);
    }, 12000);
  }
  function syncBanner(rotate) {
    var slot = document.getElementById('ad-game');
    if (!slot) return;
    if (noAdsOn()) { slot.hidden = true; slot.innerHTML = ''; return; }
    slot.hidden = false;
    if (rotate || !document.getElementById('ham-demo-ad')) renderDemoBanner();
  }
  
  /* ===== v25.3: EVERY-30-LEVELS BONUS CROISSANT COIN-CATCH MINI-GAME (max 100 coins + optional Ad x2) ===== */
  var bonusActive = false;
  function openBonusCoinCatch(levelNum, onDone) {
    if (bonusActive) return;
    bonusActive = true;
    var old = document.getElementById('ham-bonus-ov');
    if (old) old.remove();
    var ov = document.createElement('div');
    ov.id = 'ham-bonus-ov';
    ov.className = 'ham-bonus-ov';
    var titleTxt = (root.I18n && I18n.lang && I18n.lang() === 'en') ? 'Bonus Coin Rain!' : '金幣雨獎勵關！';
    var hintTxt = (root.I18n && I18n.lang && I18n.lang() === 'en') ? 'Drag basket to catch croissant coins!' : '左右拖曳小倉鼠接可頌金幣！';
    ov.innerHTML =
      '<div class="ham-bonus-stage">' +
        '<div class="ham-bonus-hud">' +
          '<span class="ham-bonus-title">' + titleTxt + '</span>' +
          '<span class="ham-bonus-score"><img src="assets/items/ui_coin_gold.webp?v=25.11.12-cb9b3a6" width="24" height="24" alt=""><b id="ham-bonus-cnt">0</b> / 100</span>' +
          '<span class="ham-bonus-time" id="ham-bonus-time">18s</span>' +
        '</div>' +
        '<canvas class="ham-bonus-cv" id="ham-bonus-cv"></canvas>' +
        '<div class="ham-bonus-hint">' + hintTxt + '</div>' +
      '</div>';
    document.body.appendChild(ov);

    var cv = document.getElementById('ham-bonus-cv');
    var cntEl = document.getElementById('ham-bonus-cnt');
    var timeEl = document.getElementById('ham-bonus-time');
    var ctx = cv.getContext('2d');
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    function resize() {
      cv.width = Math.max(300, Math.floor(cv.clientWidth * dpr));
      cv.height = Math.max(420, Math.floor(cv.clientHeight * dpr));
    }
    resize();

    var coinImg = new Image();
    coinImg.src = 'assets/items/ui_coin_gold.webp?v=25.11.12-cb9b3a6';
    var hamImg = new Image();
    hamImg.src = (root.HamsterV25 && HamsterV25.dressedSrc) ? HamsterV25.dressedSrc('') : 'assets/dressed/hamster_base.webp?v=25.11.12-cb9b3a6';

    var playerX = 0.5;
    var caught = 0;
    var spawned = 0;
    var MAX_COINS = 50;
    var coins = [];
    var duration = 18000;
    var startAt = performance.now();
    var lastSpawn = startAt;
    var ended = false;

    function setPointerX(clientX) {
      var r = cv.getBoundingClientRect();
      playerX = Math.max(0.10, Math.min(0.90, (clientX - r.left) / Math.max(1, r.width)));
    }
    cv.addEventListener('pointerdown', function (e) { setPointerX(e.clientX); });
    cv.addEventListener('pointermove', function (e) { if (e.buttons || e.pointerType === 'touch') setPointerX(e.clientX); });
    cv.addEventListener('touchmove', function (e) { if (e.touches && e.touches[0]) { e.preventDefault(); setPointerX(e.touches[0].clientX); } }, { passive: false });

    function finishBonus() {
      if (ended) return;
      ended = true;
      var stage = ov.querySelector('.ham-bonus-stage');
      var claimLabel = (root.I18n && I18n.lang && I18n.lang() === 'en') ? 'Claim' : '領取';
      var adLabel = (root.I18n && I18n.lang && I18n.lang() === 'en') ? 'Watch Ad ×2' : '看廣告翻倍 ×2';
      stage.innerHTML =
        '<div class="ham-bonus-result">' +
          '<img class="ham-bonus-res-ham" src="' + hamImg.src + '" alt="">' +
          '<h2>' + titleTxt + '</h2>' +
          '<div class="ham-bonus-res-amt"><img src="assets/items/ui_coin_gold.webp?v=25.11.12-cb9b3a6" width="46" height="46" alt=""><b>+' + caught + '</b></div>' +
          '<div class="ham-bonus-res-acts">' +
            '<button type="button" class="ham-bonus-btn is-claim" id="ham-bonus-claim">' + claimLabel + ' +' + caught + '</button>' +
            '<button type="button" class="ham-bonus-btn is-adx2" id="ham-bonus-adx2">' + adLabel + ' (+' + (caught * 2) + ')</button>' +
          '</div>' +
        '</div>';
      function settle(mult) {
        var total = caught * mult;
        if (total > 0 && root.Economy && Economy.grantBonus) Economy.grantBonus(total);
        ov.remove();
        bonusActive = false;
        if (typeof onDone === 'function') onDone(total);
      }
      document.getElementById('ham-bonus-claim').onclick = function () { settle(1); };
      document.getElementById('ham-bonus-adx2').onclick = function () {
        if (root.Ads && Ads.showRewarded) {
          Ads.showRewarded({ placement: 'bonus-coin-x2', onReward: function () { settle(2); } });
        } else { settle(2); }
      };
    }

    function tick(now) {
      if (ended || !document.getElementById('ham-bonus-cv')) return;
      if (document.hidden) { requestAnimationFrame(tick); return; }
      var elapsed = now - startAt;
      var rem = Math.max(0, Math.ceil((duration - elapsed) / 1000));
      if (timeEl) timeEl.textContent = rem + 's';

      // Spawn 50 croissant coins (v25.11.1 cap; tuned so average player catches ~20-35)
      if (spawned < MAX_COINS && now - lastSpawn >= 240) {
        lastSpawn = now;
        spawned += 1;
        coins.push({
          x: 0.04 + Math.random() * 0.92,
          y: -0.05,
          vy: 0.0084 + Math.random() * 0.0056,
          r: 18 * dpr,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.12
        });
      }

      var W = cv.width, H = cv.height;
      ctx.clearRect(0, 0, W, H);
      // Warm sunny meadow gradient
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#38BDF8');
      g.addColorStop(0.68, '#BAE6FD');
      g.addColorStop(0.72, '#86EFAC');
      g.addColorStop(1, '#22C55E');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      var px = playerX * W;
      var py = H * 0.84;
      var catchW = Math.max(76 * dpr, W * 0.17);

      // Draw coins & check collisions
      for (var i = coins.length - 1; i >= 0; i--) {
        var c = coins[i];
        c.y += c.vy;
        c.rot += c.vr;
        var cx = c.x * W, cy = c.y * H;
        if (Math.abs(cy - (py - 12 * dpr)) < 32 * dpr && Math.abs(cx - px) < catchW * 0.46) {
          caught = Math.min(MAX_COINS, caught + 1);
          if (cntEl) cntEl.textContent = String(caught);
          if (root.Feel && Feel.coin) Feel.coin();
          coins.splice(i, 1);
          continue;
        }
        if (c.y > 1.08) { coins.splice(i, 1); continue; }
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(c.rot);
        if (coinImg.complete && coinImg.naturalWidth) {
          ctx.drawImage(coinImg, -c.r, -c.r, c.r * 2, c.r * 2);
        } else {
          ctx.fillStyle = '#FACC15';
          ctx.beginPath(); ctx.arc(0, 0, c.r, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // Draw cute hamster + woven basket at bottom
      var hw = 92 * dpr;
      if (hamImg.complete && hamImg.naturalWidth) {
        ctx.drawImage(hamImg, px - hw / 2, py - hw * 0.62, hw, hw);
      }
      // Woven basket right in front of hamster
      var bw = catchW * 0.92, bh = 30 * dpr;
      ctx.fillStyle = '#D97706';
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 3 * dpr;
      ctx.beginPath();
      ctx.roundRect(px - bw / 2, py - bh * 0.3, bw, bh, 10 * dpr);
      ctx.fill();
      ctx.stroke();

      if (elapsed >= duration || (spawned >= MAX_COINS && coins.length === 0)) {
        finishBonus();
        return;
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function goNextLevel() {
    var justCleared = level() ? level().id : 0;
    if (justCleared > 0 && justCleared % 30 === 0 && !root.__hamBonusClearedMap?.[justCleared]) {
      root.__hamBonusClearedMap = root.__hamBonusClearedMap || {};
      root.__hamBonusClearedMap[justCleared] = true;
      openBonusCoinCatch(justCleared, function () { goNextLevel(); });
      return;
    }
    commitPendingGift();
    var plan = adPlan();
    var cleared = level().id;
    var called = false;
    function next() {
      if (called) return;
      called = true;
      if (!heartsCanPlay()) { openGameHeartModal(true, function () { load(levelIndex + 1); }); return; }
      load(levelIndex + 1);
    }
    if (noAdsOn() || cleared <= plan.freeUntilLevel) { next(); return; }
    var data = readHamAds();
    data.levelsSince += 1;
    // v25.5.1: voluntary rewarded ads never postpone the forced interstitial.
    data.skipNext = false;
    writeHamAds(data);
    if (data.levelsSince < plan.everyNLevels) { next(); return; }
    try {
      Ads.showInterstitial({
        force: true,
        onDone: function () {
          try { writeHamAds({ levelsSince: 0, lastAt: Date.now(), skipNext: false }); } catch (e) {}
          next();
        }
      });
    } catch (e) {
      next();
    }
    setTimeout(function () { next(); }, 18000);
  }
  function toast(text) {
    // v25.5.1: in-level hamster speech bubbles are fully silenced (they blocked the board/queue).
    var el = document.getElementById('ham-toast');
    if (el) { el.hidden = true; el.innerHTML = ''; }
    return;
  }
  
  function closeModal() {
    var host = document.getElementById('ham-modal');
    if (host) {
      host.hidden = true;
      host.classList.remove('is-win', 'is-failed');
      host.innerHTML = '';
    }
    hideCheerMascot();
    if (playMounted && state) maybeTutorial();
  }
  function uiLang() { return (I18n && I18n.lang) ? I18n.lang() : 'zh-TW'; }
  function L(map) { var l = uiLang(); return map[l] || map['zh-TW']; }

  /* ===== v25: Custom 3D Glossy SVG Icons for Gameplay UI (ZERO system emojis) ===== */
  function gSvg(kind, sz) {
    var s = sz || 20;
    var w = 'width="' + s + '" height="' + s + '" class="ham-gsvg is-' + kind + '" aria-hidden="true"';
    if (kind === 'heart') {
      return '<img src="assets/items/ui_heart_3d.webp?v=25.11.12-cb9b3a6" ' + w + ' alt="" draggable="false">';
    }
    if (kind === 'heartInf') {
      if (window.HamsterV25 && window.HamsterV25.infHeartHtml) return window.HamsterV25.infHeartHtml(s);
      return '<span class="ham-inf-heart" style="width:' + s + 'px;height:' + s + 'px" aria-hidden="true"><img src="assets/items/ui_heart_3d.webp?v=25.11.12-cb9b3a6" alt=""><b><svg class="ham-inf-mark" viewBox="0 0 48 26" aria-hidden="true" focusable="false"><path d="M13 5 C7.5 5 4 8.6 4 13 C4 17.4 7.5 21 13 21 C18.2 21 21.4 16.4 24 13 C26.6 9.6 29.8 5 35 5 C40.5 5 44 8.6 44 13 C44 17.4 40.5 21 35 21 C29.8 21 26.6 16.4 24 13 C21.4 9.6 18.2 5 13 5 Z" fill="none" stroke="#7F0924" stroke-width="7.4" stroke-linecap="round" stroke-linejoin="round" opacity=".38" transform="translate(0 1.3)"/><path d="M13 5 C7.5 5 4 8.6 4 13 C4 17.4 7.5 21 13 21 C18.2 21 21.4 16.4 24 13 C26.6 9.6 29.8 5 35 5 C40.5 5 44 8.6 44 13 C44 17.4 40.5 21 35 21 C29.8 21 26.6 16.4 24 13 C21.4 9.6 18.2 5 13 5 Z" fill="none" stroke="#FFFDF8" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/></svg></b></span>';
    }
    if (kind === 'coin') {
      return '<img src="assets/items/ui_coin_gold.webp?v=25.11.12-cb9b3a6" ' + w + ' alt="" draggable="false">';
    }
    if (kind === 'gift') {
      return '<img src="assets/items/ui_gift_3d.webp?v=25.11.12-cb9b3a6" ' + w + ' alt="" draggable="false">';
    }
    if (kind === 'flame') {
      return '<img src="assets/items/ui_flame_3d.webp?v=25.11.12-cb9b3a6" ' + w + ' alt="" draggable="false">';
    }
    if (kind === 'crown') {
      return '<img src="assets/items/ui_crown_3d.webp?v=25.11.12-cb9b3a6" ' + w + ' alt="" draggable="false">';
    }
    if (kind === 'star' || kind === 'sparkle') {
      return '<img src="assets/icons/cheese_star_3d.webp?v=25.11.12-cb9b3a6" ' + w + ' alt="" draggable="false">';
    }
    if (kind === 'home') {
      return '<img src="assets/icons/house.png?v=25.11.12-cb9b3a6" ' + w + ' alt="" draggable="false">';
    }
    if (kind === 'ad') {
      return '<svg ' + w + ' viewBox="0 0 32 32"><defs><linearGradient id="gAd" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#60A5FA"/><stop offset="100%" stop-color="#1D4ED8"/></linearGradient></defs><rect x="3" y="6" width="26" height="20" rx="6" fill="url(#gAd)" stroke="#1E3A8A" stroke-width="2.2"/><path d="M13 11.2 L22 16 L13 20.8 Z" fill="#FFFDF5" stroke="#1E3A8A" stroke-width="1.4" stroke-linejoin="round"/><ellipse cx="10" cy="9.5" rx="4" ry="1.3" fill="#FFF" opacity=".5"/></svg>';
    }
    if (kind === 'home') {
      return '<svg ' + w + ' viewBox="0 0 32 32"><defs><linearGradient id="gHmR" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FF8C5A"/><stop offset="100%" stop-color="#D9481A"/></linearGradient><linearGradient id="gHmB" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFF5D6"/><stop offset="100%" stop-color="#F6C87A"/></linearGradient></defs><path d="M6 15 V27 C6 28.1 6.9 29 8 29 H24 C25.1 29 26 28.1 26 27 V15 Z" fill="url(#gHmB)" stroke="#7C2D12" stroke-width="2"/><path d="M3 16 L16 4 L29 16 Z" fill="url(#gHmR)" stroke="#7C2D12" stroke-width="2.2" stroke-linejoin="round"/><rect x="13" y="19" width="6" height="10" rx="3" fill="#A16207" stroke="#7C2D12" stroke-width="1.6"/></svg>';
    }
    if (kind === 'sound') {
      return '<svg ' + w + ' viewBox="0 0 32 32"><defs><linearGradient id="gSnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7DD3FC"/><stop offset="100%" stop-color="#0284C7"/></linearGradient></defs><path d="M5 12 H11 L19 6 V26 L11 20 H5 Z" fill="url(#gSnd)" stroke="#0C4A6E" stroke-width="2" stroke-linejoin="round"/><path d="M23 11 C25.5 13 25.5 19 23 21" fill="none" stroke="#0284C7" stroke-width="2.6" stroke-linecap="round"/><path d="M26 8 C30 12 30 20 26 24" fill="none" stroke="#38BDF8" stroke-width="2.4" stroke-linecap="round"/></svg>';
    }
    if (kind === 'vibrate') {
      return '<svg ' + w + ' viewBox="0 0 32 32"><defs><linearGradient id="gVib" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#C4B5FD"/><stop offset="100%" stop-color="#6D28D9"/></linearGradient></defs><rect x="9" y="5" width="14" height="22" rx="4" fill="url(#gVib)" stroke="#4C1D95" stroke-width="2"/><rect x="12" y="9" width="8" height="12" rx="1.5" fill="#FFFDF5"/><path d="M5 11 C3.5 14 3.5 18 5 21 M27 11 C28.5 14 28.5 18 27 21" fill="none" stroke="#7C3AED" stroke-width="2.4" stroke-linecap="round"/></svg>';
    }
    if (kind === 'globe') {
      return '<svg ' + w + ' viewBox="0 0 32 32"><defs><linearGradient id="gGlb" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#67E8F9"/><stop offset="100%" stop-color="#0284C7"/></linearGradient></defs><circle cx="16" cy="16" r="12.5" fill="url(#gGlb)" stroke="#0C4A6E" stroke-width="2"/><ellipse cx="16" cy="16" rx="5.5" ry="12" fill="none" stroke="#E0F2FE" stroke-width="1.8"/><path d="M4 16 H28 M6 10.5 H26 M6 21.5 H26" fill="none" stroke="#E0F2FE" stroke-width="1.6"/></svg>';
    }
    if (kind === 'noads') {
      return '<svg ' + w + ' viewBox="0 0 32 32"><defs><linearGradient id="gNa" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FF7B9C"/><stop offset="100%" stop-color="#DC2626"/></linearGradient></defs><circle cx="16" cy="16" r="12.5" fill="url(#gNa)" stroke="#7F1D1D" stroke-width="2.2"/><circle cx="16" cy="16" r="8" fill="#FFFDF5"/><path d="M9.5 9.5 L22.5 22.5" stroke="#DC2626" stroke-width="3.6" stroke-linecap="round"/></svg>';
    }
    if (kind === 'gift') {
      return '<svg ' + w + ' viewBox="0 0 32 32"><defs><linearGradient id="gGft" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FF8EC8"/><stop offset="100%" stop-color="#DB2777"/></linearGradient></defs><rect x="5" y="12" width="22" height="16" rx="3.5" fill="url(#gGft)" stroke="#831843" stroke-width="2"/><rect x="4" y="9" width="24" height="5.5" rx="2.5" fill="#FDE047" stroke="#854D0E" stroke-width="1.8"/><rect x="14" y="9" width="4" height="19" fill="#FDE047"/><path d="M16 9 C12 3 7 6 10 9 Z M16 9 C20 3 25 6 22 9 Z" fill="#FDE047" stroke="#854D0E" stroke-width="1.6"/></svg>';
    }
    if (kind === 'shield') {
      return '<svg ' + w + ' viewBox="0 0 32 32"><defs><linearGradient id="gSh" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6EE7B7"/><stop offset="100%" stop-color="#059669"/></linearGradient></defs><path d="M16 3 L27 7.5 V16 C27 22.5 22 27 16 29.5 C10 27 5 22.5 5 16 V7.5 Z" fill="url(#gSh)" stroke="#064E3B" stroke-width="2"/><path d="M16 9 L18 13.5 L22.5 14 L19 17.2 L20 21.8 L16 19.3 L12 21.8 L13 17.2 L9.5 14 L14 13.5 Z" fill="#FEF08A"/></svg>';
    }
    if (kind === 'star' || kind === 'sparkle') {
      return '<svg ' + w + ' viewBox="0 0 32 32"><defs><linearGradient id="gSt" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFF799"/><stop offset="100%" stop-color="#F59E0B"/></linearGradient></defs><path d="M16 3 L19.8 11.2 L28.8 12.2 L22 18.2 L23.8 27 L16 22.5 L8.2 27 L10 18.2 L3.2 12.2 L12.2 11.2 Z" fill="url(#gSt)" stroke="#92400E" stroke-width="2" stroke-linejoin="round"/></svg>';
    }
    if (kind === 'crown') {
      return '<svg ' + w + ' viewBox="0 0 32 32"><defs><linearGradient id="gCr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFF28A"/><stop offset="100%" stop-color="#D97706"/></linearGradient></defs><path d="M4 23 L6 10 L12 16 L16 7 L20 16 L26 10 L28 23 Z" fill="url(#gCr)" stroke="#78350F" stroke-width="2" stroke-linejoin="round"/><rect x="5" y="23" width="22" height="4" rx="2" fill="#F59E0B" stroke="#78350F" stroke-width="1.8"/><circle cx="16" cy="18" r="2.2" fill="#EF4444"/></svg>';
    }
    if (kind === 'trophy') {
      return '<svg ' + w + ' viewBox="0 0 32 32"><defs><linearGradient id="gTr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFF28A"/><stop offset="100%" stop-color="#D97706"/></linearGradient></defs><path d="M9 5 H23 V14 C23 18.5 19.8 21.5 16 21.5 C12.2 21.5 9 18.5 9 14 Z" fill="url(#gTr)" stroke="#78350F" stroke-width="2"/><path d="M9 8 H5 C5 13 7 15 9 15 M23 8 H27 C27 13 25 15 23 15" fill="none" stroke="#D97706" stroke-width="2.4"/><rect x="13.5" y="21.5" width="5" height="4.5" fill="#D97706"/><rect x="9" y="25.5" width="14" height="3.5" rx="1.6" fill="#92400E"/></svg>';
    }
    if (kind === 'help') {
      return '<svg ' + w + ' viewBox="0 0 32 32"><circle cx="16" cy="16" r="12.5" fill="#60A5FA" stroke="#1E3A8A" stroke-width="2"/><text x="16" y="22" text-anchor="middle" font-size="18" font-weight="900" fill="#FFFDF5">?</text></svg>';
    }
    if (kind === 'restart') {
      return '<svg ' + w + ' viewBox="0 0 32 32"><path d="M24 11 A9 9 0 1 0 25 18" fill="none" stroke="#FFFDF5" stroke-width="3.2" stroke-linecap="round"/><path d="M24 5 V12 H17 Z" fill="#FFFDF5"/></svg>';
    }
    return '<svg ' + w + ' viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="#FBBF24" stroke="#92400E" stroke-width="2"/></svg>';
  }
  function hamSpeechHeadSvg() {
    return '<span class="ham-speech-head" aria-hidden="true">' +
      '<img src="assets/dressed/hamster_base.webp?v=25.11.12-cb9b3a6" alt="">' +
    '</span>';
  }

  function gameTone(title) {
    title = String(title || '');
    if (/暫停|暂停|Pause|ポーズ|일시/.test(title) || title === t('pause')) return 'tone-blue';
    if (title === t('loseTitle')) return 'tone-gold';
    if (/愛心|爱心|Heart|ハート|하트/.test(title)) return 'tone-pink';
    if (/過關|过关|Clear|クリア|클리어/.test(title)) return 'tone-pink';
    return 'tone-blue';
  }
  function modal(title, html, actions) {
    try { window.scrollTo(0, 0); document.documentElement.scrollTop = 0; document.body.scrollTop = 0; } catch (eScr) {}
    var host = document.getElementById('ham-modal');
    host.hidden = false;
    host.classList.remove('is-mech', 'is-win');
    host.innerHTML = '<div class="ham-modal-back"></div><div class="ham-pop" role="dialog"><button type="button" class="ham-pop-x" aria-label="' + t('close') + '">×</button><div class="ham-pop-ribbon"><h2></h2></div><div class="ham-pop-scroll"><div class="ham-card-body"></div><div class="ham-card-actions"></div></div></div>';
    host.querySelector('.ham-pop').classList.add(gameTone(title));
    host.querySelector('h2').textContent = title;
    host.querySelector('.ham-card-body').innerHTML = html;
    var xBtn = host.querySelector('.ham-pop-x');
    xBtn.addEventListener('click', closeModal);
    var row = host.querySelector('.ham-card-actions');
    var closeWords = [t('close'), '關閉', '关闭', 'Close', '閉じる', '닫기'];
    try { if (window.HamsterLobby && HamsterLobby.hearts && HamsterLobby.hearts.text) closeWords.push(HamsterLobby.hearts.text('close')); } catch (eCw) {}
    var list = (actions || []).filter(function (action) {
      return !(action && !action.html && closeWords.indexOf(String(action.label || '').trim()) >= 0);
    });
    row.classList.toggle('is-single', list.length === 1);
    row.hidden = list.length === 0;
    host.classList.remove('is-2x-claimed');
    list.forEach(function (action) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ham-card-btn' + (action.primary ? ' is-primary' : '') + (action.iconOnly ? ' is-icon-only' : '') + (action.className ? ' ' + action.className : '');
      if (action.ariaLabel) btn.setAttribute('aria-label', action.ariaLabel);
      if (action.html) btn.innerHTML = action.html;
      else btn.textContent = action.label;
      btn.disabled = !!action.disabled;
      btn.addEventListener('click', action.onClick);
      if (action.className === 'is-next-level') {
        btn.innerHTML = '<span class="ham-next-txt">' + btn.textContent + '</span>' + nextArrowSvg();
      }
      row.appendChild(btn);
    });
  }
  function nextArrowSvg() {
    return '<svg class="ham-next-arrow" viewBox="0 0 40 32" aria-hidden="true">' +
      '<path d="M6 12.2c0-2.6 2-4.6 4.6-4.6h9.2V4.9c0-2.6 3-4 5-2.3l11.4 10.1c1.6 1.4 1.6 3.9 0 5.3L24.8 28.1c-2 1.8-5 .4-5-2.3v-2.7h-9.2c-2.6 0-4.6-2-4.6-4.6z" fill="#FFFFFF" stroke="#E8F8D8" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<path d="M9 10.2h11.4" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity=".0"/>' +
      '<ellipse cx="13" cy="10.6" rx="4.2" ry="1.5" fill="#FFFFFF" opacity=".95"/>' +
      '<path d="M6.8 20.8c1 1.4 2.4 2.1 4 2.1h9v2.4c0 1.4 1.6 2.1 2.6 1.2l1.2-1.1c-1.8.6-3.2-.4-3.2-2v-3.2H10.6c-1.6 0-3-.6-3.8-1.6z" fill="#BFE8A8" opacity=".55"/>' +
      '</svg>';
  }
  function payTool(cost, placement, done) {
    if (Economy.canSpend(cost)) { Economy.spend(cost); done(); return; }
    modal(t('coinsShort'), '<p>' + t('coinsShortBody') + '</p>', [
      { label: t('adFree'), primary: true, onClick: function () {
        playRewarded({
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
    return '<span class="ham-den"><span class="ham-hole"></span></span>';
  }
  function goldCheckSvg() {
    return '<svg class="ham-gold-check" viewBox="0 0 64 64" aria-hidden="true"><defs>' +
      '<linearGradient id="gchkFace" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6B8"/><stop offset=".38" stop-color="#FFD84A"/><stop offset=".72" stop-color="#FFB300"/><stop offset="1" stop-color="#F08A00"/></linearGradient>' +
      '<linearGradient id="gchkSide" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D98200"/><stop offset="1" stop-color="#9A5200"/></linearGradient></defs>' +
      '<path d="M9 33 L25 49 L56 15" fill="none" stroke="#8A4600" stroke-width="17" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 5)"/>' +
      '<path d="M9 33 L25 49 L56 15" fill="none" stroke="url(#gchkSide)" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 3)"/>' +
      '<path d="M9 33 L25 49 L56 15" fill="none" stroke="#B8650A" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M9 33 L25 49 L56 15" fill="none" stroke="url(#gchkFace)" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M12 31 L24 43" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".85"/>' +
      '<circle cx="50" cy="19" r="2.6" fill="#FFFFFF" opacity=".9"/>' +
      '</svg>';
  }
  function coinIconSvg() {
    if (window.HamsterGoldCoinSvg) return window.HamsterGoldCoinSvg(22);
    return '<svg class="ham-gold-coin-svg" width="22" height="22" viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="gcGame" x1="15%" y1="10%" x2="85%" y2="90%"><stop offset="0" stop-color="#FFE65A"/><stop offset=".55" stop-color="#FFB81C"/><stop offset="1" stop-color="#F59E0B"/></linearGradient></defs><circle cx="16" cy="17.2" r="13.2" fill="#92400E"/><circle cx="16" cy="15.2" r="13.2" fill="url(#gcGame)" stroke="#92400E" stroke-width="1.8"/><circle cx="16" cy="15.2" r="9.4" fill="none" stroke="#FFF4B0" stroke-width="1.4" opacity=".9"/><ellipse cx="12.2" cy="10.4" rx="4.2" ry="2.2" transform="rotate(-24 12.2 10.4)" fill="#FFFFFF" opacity=".82"/><text x="16" y="19.6" text-anchor="middle" font-size="12.5" font-weight="900" font-family="system-ui,sans-serif" fill="#92400E">$</text></svg>';
  }
  var softCache = {};
  function softenHex(hex) {
    if (!hex) return hex;
    if (!softCache[hex]) softCache[hex] = softenHexRaw(hex);
    return softCache[hex];
  }
  function softenHexRaw(hex) {
    if (!hex || hex.charAt(0) !== '#' || hex.length < 7) return hex;
    var n = parseInt(hex.slice(1, 7), 16);
    var r = ((n >> 16) & 255) / 255;
    var g = ((n >> 8) & 255) / 255;
    var b = (n & 255) / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    // v25.11.1: rich candy/jewel saturation without neon. Keep charcoal outlines and near-white tiles.
    if (l >= 0.22 && !(l > 0.90 && s < 0.28)) {
      if (s > 0.08 && s < 0.66) s = s + (0.70 - s) * 0.78;
      else if (s >= 0.66 && s < 0.74) s = s + (0.76 - s) * 0.35;
      if (s > 0.88) s = 0.84 + (s - 0.88) * 0.30;
      if (l > 0.72 && l < 0.90) l = 0.66 + (l - 0.72) * 0.45;
      else if (l > 0.68) l = Math.min(l, 0.70);
      if (l < 0.40 && s > 0.12) l = 0.40 - (0.40 - l) * 0.55;
    }
    function hue2rgb(p, q, t) {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    }
    var nr, ng, nb;
    if (s === 0) { nr = ng = nb = l; }
    else {
      var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      var p = 2 * l - q;
      nr = hue2rgb(p, q, h + 1 / 3);
      ng = hue2rgb(p, q, h);
      nb = hue2rgb(p, q, h - 1 / 3);
    }
    var R = Math.max(0, Math.min(255, Math.round(nr * 255)));
    var G = Math.max(0, Math.min(255, Math.round(ng * 255)));
    var B = Math.max(0, Math.min(255, Math.round(nb * 255)));
    return '#' + ((1 << 24) + (R << 16) + (G << 8) + B).toString(16).slice(1);
  }
  function petSvg(hex) {
    var body = hex || '#e8a15a';
    var belly = hex ? shade(hex, 52) : '#fff1d2';
    var ear = hex ? shade(hex, -12) : '#e8a15a';
    var cheek = hex ? shade(hex, 26) : '#f6c58a';
    var line = shade(hex || '#e8a15a', -40);
    // v25.3.3: big round puffed cheek pouches + rosy blush, readable on phones.
    return '<svg class="ham-pet" viewBox="0 0 44 38" aria-hidden="true">' +
      '<ellipse cx="22" cy="22" rx="13" ry="11" fill="' + body + '"/>' +
      '<ellipse cx="22" cy="26" rx="7.5" ry="6" fill="' + belly + '"/>' +
      '<circle cx="11" cy="10" r="5.8" fill="' + ear + '"/>' +
      '<circle cx="33" cy="10" r="5.8" fill="' + ear + '"/>' +
      '<circle cx="11" cy="10.4" r="3" fill="#ff9fbe"/>' +
      '<circle cx="33" cy="10.4" r="3" fill="#ff9fbe"/>' +
      '<circle class="ham-pet-cheek is-l" cx="9.6" cy="25.2" r="8.2" fill="' + cheek + '" stroke="' + line + '" stroke-width="1.1"/>' +
      '<circle class="ham-pet-cheek is-r" cx="34.4" cy="25.2" r="8.2" fill="' + cheek + '" stroke="' + line + '" stroke-width="1.1"/>' +
      '<ellipse cx="7.2" cy="22.4" rx="2.4" ry="1.6" fill="#ffffff" opacity=".55"/>' +
      '<ellipse cx="32" cy="22.4" rx="2.4" ry="1.6" fill="#ffffff" opacity=".55"/>' +
      '<ellipse cx="10.4" cy="27.6" rx="3.6" ry="2.4" fill="#ff7fa6" opacity=".85"/>' +
      '<ellipse cx="33.6" cy="27.6" rx="3.6" ry="2.4" fill="#ff7fa6" opacity=".85"/>' +
      '<circle cx="17.4" cy="18.6" r="2.6" fill="#2a1a12"/>' +
      '<circle cx="26.6" cy="18.6" r="2.6" fill="#2a1a12"/>' +
      '<circle cx="18.3" cy="17.7" r="0.9" fill="#fff"/>' +
      '<circle cx="27.5" cy="17.7" r="0.9" fill="#fff"/>' +
      '<ellipse cx="22" cy="23.4" rx="2.2" ry="1.6" fill="#ff6d88"/>' +
      '<path d="M18.4 26.6c1.6 2 5.6 2 7.2 0" fill="none" stroke="#4a2c16" stroke-width="1.4" stroke-linecap="round"/>' +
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
  // ===== 可愛裝飾：只改外觀，不改格子顏色，所以難度曲線完全不變 =====
  var decoCache = {};
  function decoPlan(lv) {
    if (decoCache[lv.id]) return decoCache[lv.id];
    var g = lv.grid;
    var h = g.length;
    var w = g[0].length;
    var plan = {};
    function bg(v) { return v === 7 || v === 9; }
    // 食物範圍
    var minR = h, maxR = 0, minC = w, maxC = 0, sr = 0, sc = 0, n = 0;
    for (var r = 0; r < h; r++) for (var c = 0; c < w; c++) {
      var v = g[r][c];
      if (bg(v) || v === 8) continue;
      if (r < minR) minR = r;
      if (r > maxR) maxR = r;
      if (c < minC) minC = c;
      if (c > maxC) maxC = c;
      sr += r; sc += c; n += 1;
    }
    var wantFace = /^(萌寵|動物|角色|寵物)/.test(lv.name || '') || /(倉鼠|貓|狗|兔|熊|企鵝|狐狸|小鴨|小豬|青蛙|柴犬|水豚|熊貓|綿羊|海豹|水獺)/.test(lv.name || '');
    if (n && wantFace) {
      var fh = maxR - minR + 1;
      var fw = maxC - minC + 1;
      var eyeR = Math.round(minR + fh * 0.52);
      var gap = Math.max(1, Math.round(fw * 0.17));
      var midC = Math.round((minC + maxC) / 2);
      var spots = [[eyeR, midC - gap, 'eye'], [eyeR, midC + gap, 'eye'], [eyeR + 1, midC - gap - 1, 'cheek'], [eyeR + 1, midC + gap + 1, 'cheek']];
      spots.forEach(function (sp) {
        var rr = sp[0], cc = sp[1];
        if (rr < 0 || cc < 0 || rr >= h || cc >= w) return;
        if (bg(g[rr][cc]) || g[rr][cc] === 8) return;
        plan[rr + ',' + cc] = sp[2];
      });
      // 眼睛如果落在深色輪廓上就往內找
    }
    decoCache[lv.id] = plan;
    return plan;
  }
  function decorateCell(el, plan, r, c, v) {
    var kind = plan[r + ',' + c];
    if (kind) {
      el.classList.add('has-face', 'face-' + kind);
      return;
    }
    if (v === 7) {
      var m = (r * 7 + c * 3) % 11;
      if (m === 0) el.classList.add('deco-star');
      else if (m === 5 && (r + c) % 2 === 0) el.classList.add('deco-dot');
      else if ((r + c) % 4 === 0) el.classList.add('deco-soft');
    } else if (v !== 8 && v !== 9) {
      var k = (r * 5 + c * 11) % 13;
      if (k === 0) el.classList.add('deco-sprinkle');
      else if (k === 6) el.classList.add('deco-shine');
    }
  }
  // Only food uses the unsoftened palette; hamsters and mechanisms keep softenHex().
  function foodTone(hex) { return hex; }
  function relLum(hex) {
    var n = parseInt(String(hex).slice(1), 16);
    function ch(v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    return 0.2126 * ch((n >> 16) & 255) + 0.7152 * ch((n >> 8) & 255) + 0.0722 * ch(n & 255);
  }
  function paintTone(el, cell, palette) {
    if (!cell || !palette || !palette[cell]) return;
    var hex = foodTone(palette[cell]);
    el.style.background = toneFill(hex);
    el.style.setProperty('--ham-base', shade(hex, -58));
    var lum = relLum(hex) + 0.05;
    el.classList.toggle('is-light', lum >= 0.2954808695);
  }
  function keySvg(col, uid) {
    var c = col || '#FFD43B';
    var gid = 'kGl' + (uid || 'fly');
    var d = 'M18 4 C12.5 4 8.5 8 8.5 13 C8.5 17 11 20.2 14.8 21.4 V32 L18 35 L21.2 32 V28.5 H25 V25 H21.2 V21.4 C25 20.2 27.5 17 27.5 13 C27.5 8 23.5 4 18 4 Z';
    return '<svg viewBox="0 0 36 36" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFFFFF" stop-opacity=".55"/><stop offset="42%" stop-color="' + c + '"/><stop offset="100%" stop-color="' + c + '"/></linearGradient></defs>' +
      '<g transform="translate(18 18) scale(0.92) translate(-18 -19.5)">' +
        '<path d="' + d + '" fill="none" stroke="#FFFFFF" stroke-width="4.2" stroke-linejoin="round"/>' +
        '<path d="' + d + '" fill="url(#' + gid + ')" stroke="#2D1606" stroke-width="1.7" stroke-linejoin="round"/>' +
        '<circle cx="18" cy="12.5" r="3.3" fill="#FFFFFF" stroke="#2D1606" stroke-width="1.15"/>' +
        '<ellipse cx="14.6" cy="9.2" rx="2.4" ry="1.2" transform="rotate(-25 14.6 9.2)" fill="#FFFFFF" opacity=".9"/>' +
      '</g>' +
    '</svg>';
  }
  // 鎖頭只有鎖的形狀（去背），鎖身顏色 = 對應鑰匙的顏色，外圈白邊讓它在同色箱子上也看得清楚。
  function padlockSvg(color, sealN) {
    var col = color || SEAL_RED;
    var n = parseInt(col.slice(1), 16);
    var dark = ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.6 + (n & 255) * 0.1 < 125;
    var ink = dark ? '#FFFFFF' : '#2C1808';
    var inner = sealN > 0
      ? '<text x="16" y="26" text-anchor="middle" font-size="' + (sealN > 99 ? 9.5 : 12) + '" font-weight="900" fill="' + ink + '">' + sealN + '</text>'
      : '<circle cx="16" cy="20.2" r="2.5" fill="' + ink + '"/><path d="M14.9 21.5 L14.3 25.4 L17.7 25.4 L17.1 21.5 Z" fill="' + ink + '"/>';
    var bow = 'M10 14 V10 A6 6 0 0 1 22 10 V14';
    return '<svg viewBox="0 0 32 34" aria-hidden="true">' +
      '<path d="' + bow + '" fill="none" stroke="#FFFFFF" stroke-width="8.4" stroke-linecap="round"/>' +
      '<rect x="5" y="13" width="22" height="17" rx="5" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="5.6"/>' +
      '<path d="' + bow + '" fill="none" stroke="#2C1808" stroke-width="5.2" stroke-linecap="round"/>' +
      '<path d="' + bow + '" fill="none" stroke="' + col + '" stroke-width="2.6" stroke-linecap="round"/>' +
      '<rect x="5" y="13" width="22" height="17" rx="5" fill="' + col + '" stroke="#2C1808" stroke-width="2"/>' +
      '<rect x="7.5" y="14.8" width="17" height="3" rx="1.5" fill="rgba(255,255,255,0.35)"/>' +
      inner +
      '</svg>';
  }
  var SEAL_RED = '#E8404A'; // 只有倒數封印、沒有鑰匙的鎖
  function flyKeyUnlock(k) {
    var host = document.getElementById('ham-swarm');
    var cols = document.getElementById('ham-cols');
    if (!host || !cols || !k) return;
    var from = cellPoint(k.r, k.c);
    var wrap = cols.children[k.col];
    var target = wrap && wrap.children[0];
    if (!target) return;
    var hostRect = host.getBoundingClientRect();
    var tRect = target.getBoundingClientRect();
    var toX = tRect.left + tRect.width / 2 - hostRect.left;
    var toY = tRect.top + tRect.height / 2 - hostRect.top;
    var el = document.createElement('span');
    el.className = 'ham-fly-key';
    el.innerHTML = keySvg(softenHex(k.color));
    el.style.left = from.x + 'px';
    el.style.top = from.y + 'px';
    el.style.setProperty('--tx', (toX - from.x) + 'px');
    el.style.setProperty('--ty', (toY - from.y) + 'px');
    host.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 560);
  }
  function boxPipeColor(box, palette) {
    if (!box) return '#FFB703';
    if (box.hidden) return '#94A3B8';
    var raw = palette && palette[box.c];
    return raw ? softenHex(raw) : '#FFB703';
  }
  function dualTubeSvgSegment(x1, y1, x2, y2, colA, colB, mystA, mystB, reachEnd) {
    var dx = x2 - x1, dy = y2 - y1;
    var dist = Math.hypot(dx, dy);
    if (dist < 4) return '';
    var isMostlyVert = Math.abs(dy) > Math.abs(dx) * 0.55;
    var inset = isMostlyVert ? Math.min(23.5, dist * 0.43) : Math.min(21, dist * 0.38);
    var ux = dx / dist, uy = dy / dist;
    var sx = x1 + ux * inset, sy = y1 + uy * inset;
    // Offscreen partner pipes must keep full length through to the column bottom.
    var endInset = reachEnd ? 0 : inset;
    var ex = x2 - ux * endInset, ey = y2 - uy * endInset;
    var mx = (sx + ex) / 2, my = (sy + ey) / 2;
    var px = -uy * 3.2, py = ux * 3.2;
    var thick = isMostlyVert ? 16 : 15;
    return '<g class="ham-tube-seg">' +
      '<line x1="' + sx.toFixed(1) + '" y1="' + (sy + 2.5).toFixed(1) + '" x2="' + ex.toFixed(1) + '" y2="' + (ey + 2.5).toFixed(1) + '" stroke="rgba(90,48,14,0.22)" stroke-width="' + (thick + 1).toFixed(1) + '" stroke-linecap="butt"/>' +
      '<line x1="' + sx.toFixed(1) + '" y1="' + sy.toFixed(1) + '" x2="' + mx.toFixed(1) + '" y2="' + my.toFixed(1) + '" stroke="' + colA + '" stroke-width="' + thick + '" stroke-linecap="butt"/>' +
      '<line x1="' + mx.toFixed(1) + '" y1="' + my.toFixed(1) + '" x2="' + ex.toFixed(1) + '" y2="' + ey.toFixed(1) + '" stroke="' + colB + '" stroke-width="' + thick + '" stroke-linecap="butt"/>' +
      '<line x1="' + (sx + px).toFixed(1) + '" y1="' + (sy + py).toFixed(1) + '" x2="' + (ex + px).toFixed(1) + '" y2="' + (ey + py).toFixed(1) + '" stroke="rgba(255,255,255,0.48)" stroke-width="3.2" stroke-linecap="round"/>' +
      '</g>';
  }
  function paintLinks() {
    var cols = document.getElementById('ham-cols');
    if (!cols) return;
    cols.querySelectorAll('.ham-link, .ham-links-svg').forEach(function (node) { node.remove(); });
    var host = cols.getBoundingClientRect();
    if (!host.width || !host.height) return;
    var lv = level();
    var pal = lv && lv.palette;
    var segs = [];

    function centerOf(ci, ri) {
      var wrap = cols.children[ci];
      var el = wrap && wrap.children[ri];
      if (!el) return null;
      var r = el.getBoundingClientRect();
      if (!r.width || !r.height) return null;
      return { x: r.left + r.width / 2 - host.left, y: r.top + r.height / 2 - host.top, rect: r };
    }

    // 1. Render all v24 linkGroup chains (Horizontal, Vertical, AND Diagonal Cross-Row!)
    var groups = {};
    state.columns.forEach(function (col, ci) {
      col.forEach(function (box, ri) {
        if (box && box.linkGroup != null) {
          if (!groups[box.linkGroup]) groups[box.linkGroup] = [];
          groups[box.linkGroup].push({ ci: ci, ri: ri, box: box });
        }
      });
    });
    Object.keys(groups).forEach(function (gid) {
      var members = groups[gid].sort(function (a, b) { return a.ci !== b.ci ? a.ci - b.ci : a.ri - b.ri; });
      var visible = members.filter(function (m) { return m.ri < 3; });
      var offscreen = members.filter(function (m) { return m.ri >= 3; });
      for (var i = 0; i < visible.length - 1; i++) {
        var mA = visible[i], mB = visible[i + 1];
        var pA = centerOf(mA.ci, mA.ri);
        var pB = centerOf(mB.ci, mB.ri);
        if (!pA || !pB) continue;
        segs.push(dualTubeSvgSegment(pA.x, pA.y, pB.x, pB.y, boxPipeColor(mA.box, pal), boxPipeColor(mB.box, pal), !!mA.box.hidden, !!mB.box.hidden));
      }
      // If a visible box is linked to a deeper offscreen box (row >= 3), draw a clear downward stub pipe!
      if (visible.length && offscreen.length) {
        var vLast = visible[visible.length - 1];
        var oFirst = offscreen[0];
        var pV = centerOf(vLast.ci, vLast.ri);
        var targetWrap = cols.children[oFirst.ci];
        if (pV && targetWrap) {
          var twRect = targetWrap.getBoundingClientRect();
          // v25.11.1: offscreen partner (row >= 3) gets a full-thickness pipe down to the bottom of its column, never a tiny corner stub.
          var ex = twRect.left + twRect.width / 2 - host.left;
          var ey = host.height - 2;
          segs.push(dualTubeSvgSegment(pV.x, pV.y, ex, ey, boxPipeColor(vLast.box, pal), boxPipeColor(oFirst.box, pal), !!vLast.box.hidden, true, true));
        }
      }
    });

    // 2. Legacy link === 'v' and link: colIndex fallback (for endless.js compatibility)
    state.columns.forEach(function (col, index) {
      var wrap = cols.children[index];
      if (!wrap || !col[0]) return;
      if (col[0].linkGroup == null && col[0].link === 'v' && col[1] && wrap.children[1]) {
        var p0 = centerOf(index, 0), p1 = centerOf(index, 1);
        if (p0 && p1) segs.push(dualTubeSvgSegment(p0.x, p0.y, p1.x, p1.y, boxPipeColor(col[0], pal), boxPipeColor(col[1], pal), !!col[0].hidden, !!col[1].hidden));
      }
      var maxRow = Math.min(col.length, 3);
      for (var rA = 0; rA < maxRow; rA++) {
        var bA = col[rA];
        if (!bA || bA.linkGroup != null || !wrap.children[rA]) continue;
        var mates = Logic.linkMates ? Logic.linkMates(bA) : (typeof bA.link === 'number' ? [bA.link] : []);
        mates.forEach(function (mate) {
          if (mate !== index + 1 || !state.columns[index + 1]) return;
          var rightCol = state.columns[index + 1];
          for (var rB = 0; rB < Math.min(rightCol.length, 3); rB++) {
            var bB = rightCol[rB];
            if (!bB || bB.linkGroup != null) continue;
            var back = Logic.linkMates ? Logic.linkMates(bB) : (typeof bB.link === 'number' ? [bB.link] : []);
            if (back.indexOf(index) >= 0) {
              var pL = centerOf(index, rA), pR = centerOf(index + 1, rB);
              if (pL && pR) segs.push(dualTubeSvgSegment(pL.x, pL.y, pR.x, pR.y, boxPipeColor(bA, pal), boxPipeColor(bB, pal), !!bA.hidden, !!bB.hidden));
              break;
            }
          }
        });
      }
    });

    if (segs.length) {
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'ham-links-svg');
      svg.setAttribute('viewBox', '0 0 ' + host.width.toFixed(1) + ' ' + host.height.toFixed(1));
      svg.setAttribute('aria-hidden', 'true');
      svg.innerHTML = segs.join('');
      cols.appendChild(svg);
    }

    // 3. Also render dual-color connector tubes between linked boxes inside holding slots!
    var slotsEl = document.getElementById('ham-slots');
    if (slotsEl) {
      slotsEl.querySelectorAll('.ham-links-svg').forEach(function (node) { node.remove(); });
      var sHost = slotsEl.getBoundingClientRect();
      var slotSegs = [];
      for (var si = 0; si < state.slots.length - 1; si++) {
        var sA = state.slots[si], sB = state.slots[si + 1];
        if (!sA || !sB || sA.slotLinkGroup == null || sA.slotLinkGroup !== sB.slotLinkGroup) continue;
        var elA = slotsEl.children[si], elB = slotsEl.children[si + 1];
        if (!elA || !elB) continue;
        var rA2 = elA.getBoundingClientRect(), rB2 = elB.getBoundingClientRect();
        slotSegs.push(dualTubeSvgSegment(
          rA2.left + rA2.width / 2 - sHost.left, rA2.top + rA2.height / 2 - sHost.top,
          rB2.left + rB2.width / 2 - sHost.left, rB2.top + rB2.height / 2 - sHost.top,
          boxPipeColor(sA, pal), boxPipeColor(sB, pal), false, false
        ));
      }
      if (slotSegs.length) {
        var sSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        sSvg.setAttribute('class', 'ham-links-svg is-slots');
        sSvg.setAttribute('viewBox', '0 0 ' + sHost.width.toFixed(1) + ' ' + sHost.height.toFixed(1));
        sSvg.setAttribute('aria-hidden', 'true');
        sSvg.innerHTML = slotSegs.join('');
        slotsEl.appendChild(sSvg);
      }
    }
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

  /* ===== v25.6.0: Top Capsule with SUPER HARD / HARD Pill Badge ===== */
  function renderLevelCapsule(lv) {
    var cap = document.getElementById('ham-capsule');
    if (!cap || !lv) return;
    var lbl = '<span class="ham-lv-num">' + t('levelPill', { n: lv.id }) + '</span>';
    if (lv.pace === 'super' || lv.superHard) {
      lbl += '<span class="ham-pace-pill is-super"><i class="ham-pace-star" aria-hidden="true"></i>SUPER HARD</span>';
    } else if (lv.pace === 'hard' || lv.hard) {
      lbl += '<span class="ham-pace-pill is-hard"><i class="ham-pace-star" aria-hidden="true"></i>HARD</span>';
    }
    cap.innerHTML = lbl;
  }

  /* ===== v25.6.0: Silent Pity Assist (100% Invisible Dynamic Difficulty, Preserves Exact 1:1 Board & Color Counts) ===== */
  var PITY_FAILS_KEY = 'hamster_lvl_fails';
  function pityTodayDay() {
    return Math.floor((Date.now() + 8 * 3600000) / 86400000);
  }
  function readPityMap() {
    try { return JSON.parse(localStorage.getItem(PITY_FAILS_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function writePityMap(m) {
    try { localStorage.setItem(PITY_FAILS_KEY, JSON.stringify(m)); } catch (e) {}
  }
  function noteLevelFail(levelId) {
    var m = readPityMap();
    var k = String(levelId);
    var today = pityTodayDay();
    var rec = m[k] || { totalFails: 0, firstFailDay: today, todayDay: today, todayFails: 0 };
    if (rec.todayDay !== today) { rec.todayDay = today; rec.todayFails = 0; }
    rec.totalFails += 1;
    rec.todayFails += 1;
    if (!rec.firstFailDay) rec.firstFailDay = today;
    m[k] = rec;
    writePityMap(m);
  }
  function clearLevelFail(levelId) {
    var m = readPityMap();
    if (m[String(levelId)]) { delete m[String(levelId)]; writePityMap(m); }
  }
  // v25.11.11 invisible lose-streak assist:
  // - Inactive for the first 7 consecutive losses on the same level; starts on the 8th.
  // - Each further loss adds one small queue reorder (5 steps), never touching the board, crates or box sizes.
  // - Reset on win (clearLevelFail).
  var PITY_TIERS = ['none', 'ease1', 'ease2', 'ease3', 'ease4', 'ease5'];
  function getPityTier(levelId, overrideFails) {
    var totalFails;
    if (typeof overrideFails === 'number') {
      totalFails = overrideFails;
    } else {
      var m = readPityMap();
      var rec = m[String(levelId)];
      totalFails = (rec && rec.totalFails) ? rec.totalFails : 0;
    }
    if (totalFails <= 7) return 'none';
    return PITY_TIERS[Math.min(5, totalFails - 7)];
  }
  function applySilentPity(lv, tier) {
    var stepN = PITY_TIERS.indexOf(tier);
    if (!lv || stepN <= 0) return lv;
    var D = window.HamsterDifficulty;
    if (!D || !D.pityLadder) return lv;
    var eased = D.pityLadder(lv, stepN);
    return eased || lv;
  }

  // 隱形輔助會調動箱子順序，先用解題器確認真的還有解；沒有就退一級，最後退回原關卡。
  function safePityLevel(rawLv) {
    for (var at = PITY_TIERS.indexOf(getPityTier(rawLv.id)); at > 0; at--) {
      try {
        var tryLv = applySilentPity(rawLv, PITY_TIERS[at]);
        if (tryLv !== rawLv && Logic.findSolution(Logic.fresh(tryLv, 5), { ms: 260 })) return tryLv;
      } catch (ePity) {}
    }
    return rawLv;
  }

  var MIDLEVEL_KEY = 'puzzle10:hamster-midlevel-v1';
  var initialBoardCells = 0;
  function clearMidLevelProgress() {
    try { localStorage.removeItem(MIDLEVEL_KEY); } catch (e) {}
  }
  function saveMidLevelProgress() {
    try {
      if (!playMounted || !state || won || lost || clicks <= 0) return;
      var lvNow = level();
      if (!lvNow || !lvNow.id) return;
      var savedState = Logic.cloneState(truth || state);
      if (Logic.countCells(savedState.grid) <= 0) return;
      // A boxId sequence must continue after restored boxes.
      savedState.giftCollected = !!(state.giftCollected || savedState.giftCollected);
      savedState.reserved = null;
      localStorage.setItem(MIDLEVEL_KEY, JSON.stringify({
        levelId: lvNow.id,
        clicks: clicks,
        usedBoost: !!usedBoost,
        initialBoardCells: initialBoardCells || Logic.countCells(savedState.grid),
        savedAt: Date.now(),
        state: savedState
      }));
    } catch (e) {}
  }
  function tryRestoreMidLevel(lvId) {
    try {
      var raw = localStorage.getItem(MIDLEVEL_KEY);
      if (!raw) return false;
      var snap = JSON.parse(raw);
      localStorage.removeItem(MIDLEVEL_KEY);
      if (!snap || snap.levelId !== lvId || !snap.state || !Array.isArray(snap.state.grid) || !Array.isArray(snap.state.columns)) return false;
      if (Date.now() - (Number(snap.savedAt) || 0) > 24 * 3600 * 1000) return false;
      if (Logic.countCells(snap.state.grid) <= 0) return false;
      state.grid = snap.state.grid;
      state.columns = snap.state.columns;
      if (Array.isArray(snap.state.slots)) state.slots = snap.state.slots;
      if (snap.state.crates) state.crates = snap.state.crates;
      if (snap.state.keys) state.keys = snap.state.keys;
      if (snap.state.sealed) state.sealed = snap.state.sealed;
      if (snap.state.giftCell !== undefined) state.giftCell = snap.state.giftCell;
      state.giftCollected = !!snap.state.giftCollected;
      if (typeof snap.state.cleared === 'number') state.cleared = snap.state.cleared;
      clicks = Math.max(0, Number(snap.clicks) || 0);
      usedBoost = !!snap.usedBoost;
      if (snap.initialBoardCells > 0) initialBoardCells = snap.initialBoardCells;
      state.slotCap = snap.state.slotCap || state.slots.length;
      var maxBoxId = 0;
      state.slots.forEach(function (slot) { if (slot && slot.boxId > maxBoxId) maxBoxId = slot.boxId; });
      state._boxSeq = Math.max(Number(snap.state._boxSeq) || 1, maxBoxId + 1);
      state._slotLinkSeq = Number(snap.state._slotLinkSeq) || 0;
      state.key = state.keys && state.keys.length ? state.keys[0] : null;
      Logic.syncLocks(state);
      return true;
    } catch (e) { return false; }
  }
  var midSnapshotOwned = false;
  if (!root.__hamMidLevelBound) {
    root.__hamMidLevelBound = true;
    function saveBeforeLeaving() {
      if (!playMounted) return;
      // Never leave an older snapshot behind if the current run cannot be saved.
      clearMidLevelProgress();
      saveMidLevelProgress();
      midSnapshotOwned = true;
    }
    function discardSnapshotAfterReturn() {
      if (!midSnapshotOwned) return;
      clearMidLevelProgress();
      midSnapshotOwned = false;
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) saveBeforeLeaving();
      else discardSnapshotAfterReturn();
    });
    window.addEventListener('pagehide', saveBeforeLeaving);
    window.addEventListener('pageshow', function (e) {
      if (e.persisted && !document.hidden) discardSnapshotAfterReturn();
    });
  }

  function load(index) {
    if (window.HamsterResetViewport) window.HamsterResetViewport();
    syncSpeedForLevel();
    runHeartSettled = false;
    levelIndex = index;
    var rawLv = levelById(index + 1);
    prefetchEndless(index + 2);
    prefetchEndless(index + 3);
    var pityLv = safePityLevel(rawLv);
    state = Logic.fresh(pityLv, 5);
    initialBoardCells = Math.max(1, Logic.countCells(state.grid));
    clicks = 0;
    usedBoost = false;
    try { if (window.HamsterAchievements) window.HamsterAchievements.resetRun(); } catch (eAchR) {} /* achievements-hook */
    won = false;
    lost = false;
    busyAnim = false;
    rushing = false;
    hideVictoryFinaleCheer();
    resetFtueForLoad();
    pendingBoost = null;
    vacPicking = false;
    vacPaid = false;
    try { paintVacBanner(); closeBoostConfirm(); closeGuidedToolTip(); } catch (eVac) {}
    stopCarry();
    save.current = levelById(index + 1).id;
    Progress.save('hamster', save);
    writeMeta();
    closeModal();
    // v25.11.1：永久取消 3／5／7 連勝開局自動翻開 ? 神秘箱；只保留 7 連勝盤面禮物格。
    try {
      var openStreak = (window.Economy && Economy.getState().winStreak) || 0;
      var willHitStreak7 = ((openStreak + 1) > 0 && (openStreak + 1) % 7 === 0);
      if (state && !willHitStreak7) { state.giftCell = null; }
    } catch (eStreakBoost) {}
    tryRestoreMidLevel(rawLv.id);
    adoptState();
    render();
    showPace(rawLv);
    // v24: removed level-start dark brown toast & pace banner so every board opens 100% clean
    maybeUnlockTeach();
    maybeMechTeach();
  }
  var MECH_EXTRA_COPY = {
    teachLink3: {
      'zh-TW': '三個連在一起的三連體箱會同時出發，記得先留出三個等候槽空位，點任一個就能一起上陣喔！',
      'zh-CN': '三个连在一起的三连体箱会同时出发，记得先留出三个等候槽空位，点任一个就能一起上阵喔！',
      en: 'Three linked boxes launch together! Leave 3 open waiting slots, then tap any one of them to send all three!',
      ja: '3つつながった連結箱は一緒に出発するよ！待機スロットを3つ空けてからタップしてね！',
      ko: '3개가 연결된 상자는 함께 출발해요! 대기 슬롯 3칸을 비운 뒤 아무거나 눌러 보세요!'
    },
    teachSealed: {
      'zh-TW': '封印欄上寫著數字，每從盤面消掉一格就會減 1，歸零解鎖後那一欄就能點擊出動囉！',
      'zh-CN': '封印栏上写着数字，每从盘面消掉一格就会减 1，归零解锁后那一栏就能点击出动啰！',
      en: 'A sealed column counts down with every tile cleared on the board. Reach 0 to break the seal and unlock that column!',
      ja: '封印された列の数字は、盤面のマスを1つ消すごとに減っていくよ。0になるとロックが外れるよ！',
      ko: '봉인된 줄의 숫자는 보드 타일을 하나 지울 때마다 줄어들어요. 0이 되면 봉인이 풀려요!'
    }
  };
  function showMechIntro(kind, onDone) {
    var key = kind === 'mystery' ? 'teachMystery'
      : kind === 'link' ? 'teachLink'
      : kind === 'link3' ? 'teachLink3'
      : kind === 'key' ? 'teachKey'
      : kind === 'sealed' ? 'teachSealed'
      : 'teachCrate';
    var copy = MECH_EXTRA_COPY[key] ? L(MECH_EXTRA_COPY[key]) : t(key);
    modal('', '<div class="ham-guide is-airy"><img src="assets/avatar-hamster.webp" alt=""><p>' + copy + '</p></div>', [
      { label: 'GO', primary: true, onClick: function () { closeModal(); if (typeof onDone === 'function') onDone(); } }
    ]);
    var host = document.getElementById('ham-modal');
    if (host) {
      host.classList.add('is-mech');
      var rib = host.querySelector('.ham-pop-ribbon');
      if (rib) rib.hidden = true;
      var xb = host.querySelector('.ham-pop-x');
      if (xb) xb.hidden = true;
      var goBtn = host.querySelector('.ham-card-btn');
      if (goBtn) goBtn.classList.add('is-go');
    }
  }
  function detectLevelMechanics(st) {
    var found = [];
    if (!st) return found;
    var hasMystery = false, hasLink2 = false, hasLink3 = false;
    var grpCounts = {};
    var cols = st.columns || [];
    for (var ci = 0; ci < cols.length; ci++) {
      var col = cols[ci] || [];
      for (var ri = 0; ri < col.length; ri++) {
        var bx = col[ri];
        if (!bx) continue;
        if (bx.hidden) hasMystery = true;
        if (bx.linkGroup != null) grpCounts[bx.linkGroup] = (grpCounts[bx.linkGroup] || 0) + 1;
        else if (bx.link != null && bx.link !== false) hasLink2 = true;
      }
    }
    Object.keys(grpCounts).forEach(function (gk) {
      if (grpCounts[gk] >= 3) hasLink3 = true;
      else if (grpCounts[gk] === 2) hasLink2 = true;
    });
    if (hasMystery) found.push('mystery');
    if (st.key || (st.keys && st.keys.length > 0)) found.push('key');
    if (hasLink2) found.push('link');
    if (hasLink3) found.push('link3');
    if (st.crates && st.crates.length > 0) found.push('crate');
    if (st.sealed && st.sealed.some(function (s) { return s && s.n > 0; })) found.push('sealed');
    return found;
  }
  // v25.11.4: tutorials only on the TRUE first-appearance (debut) level of each mechanic.
  // Fully data-driven: scans LEVELS once with detectLevelMechanics (works on raw LEVELS[i]: columns/keys/crates/sealed).
  var _firstMechLevels = null;
  function getFirstMechLevels() {
    if (_firstMechLevels) return _firstMechLevels;
    var map = {};
    var list = (typeof LEVELS !== 'undefined' && LEVELS && LEVELS.length) ? LEVELS : [];
    for (var i = 0; i < list.length; i++) {
      var lv = list[i];
      if (!lv) continue;
      var id = (lv.id != null) ? lv.id : (i + 1);
      var mechs = detectLevelMechanics(lv);
      for (var j = 0; j < mechs.length; j++) {
        if (map[mechs[j]] == null) map[mechs[j]] = id;
      }
    }
    _firstMechLevels = map;
    return map;
  }
  function maybeMechTeach() {
    var cur = level();
    var curId = cur && cur.id;
    var firstMap = getFirstMechLevels();
    var present = detectLevelMechanics(state);
    if (!present.length) return;
    save.mechSeen = save.mechSeen || {};
    var unseen = [];
    var changed = false;
    present.forEach(function (k) {
      var debut = firstMap[k];
      if (debut == null) debut = curId; // mechanic not in LEVELS (e.g. endless-only): treat current as debut
      var maxProg = Math.max(curId || 1, Number(save.unlocked) || 1, Number(save.current) || 1);
      if (curId > debut || (maxProg > debut && curId !== debut)) {
        // Returning player already past the debut level: never spam, just remember it silently.
        if (!save.mechSeen[k]) { save.mechSeen[k] = true; changed = true; }
        return;
      }
      if (!save.mechSeen[k] && curId === debut) unseen.push(k);
    });
    if (unseen.length) {
      unseen.forEach(function (k) { save.mechSeen[k] = true; });
      changed = true;
    }
    if (changed) {
      Progress.save('hamster', save);
      writeMeta();
    }
    if (!unseen.length) return;
    var qi = 0;
    function showNext() {
      if (qi >= unseen.length) return;
      var k = unseen[qi++];
      showMechIntro(k, showNext);
    }
    showNext();
  }
  function showPace(lv) {
    if (!lv) return;
    var banner = document.getElementById('ham-banner');
    if (!banner) return;
    var isSuper = (lv.pace === 'super' || lv.superHard);
    var isHard = (!isSuper && (lv.pace === 'hard' || lv.hard));
    if (!isSuper && !isHard) { banner.hidden = true; banner.innerHTML = ''; return; }
    banner.hidden = false;
    banner.className = 'ham-banner' + (isSuper ? ' is-super' : ' is-hard');
    var enTitle = isSuper ? 'SUPER HARD' : 'HARD';
    var subTitle = isSuper
      ? L({ 'zh-TW': '超級困難關卡', 'zh-CN': '超级困难关卡', en: 'Super Hard Level', ja: '超難関ステージ', ko: '초고난도 스테이지' })
      : L({ 'zh-TW': '困難關卡', 'zh-CN': '困难关卡', en: 'Hard Level', ja: '難関ステージ', ko: '고난도 스테이지' });
    banner.innerHTML = '<div class="ham-pace-card' + (isSuper ? ' is-super' : ' is-hard') + '"><span class="ham-pace-spark is-left" aria-hidden="true"></span><span class="ham-pace-en">' + enTitle + '</span><span class="ham-pace-spark is-right" aria-hidden="true"></span><span class="ham-pace-sub">' + subTitle + '</span></div>';
    clearTimeout(showPace.timer);
    showPace.timer = setTimeout(function () {
      banner.hidden = true;
    }, 1500);
  }
  function shiftHex(hex, delta) {
    var s = String(hex || '#D4A84F').replace('#', '');
    if (s.length === 3) s = s[0]+s[0]+s[1]+s[1]+s[2]+s[2];
    var n = parseInt(s, 16);
    if (isNaN(n)) return '#D4A84F';
    var r = Math.max(0, Math.min(255, ((n >> 16) & 255) + delta));
    var g = Math.max(0, Math.min(255, ((n >> 8) & 255) + delta));
    var b = Math.max(0, Math.min(255, (n & 255) + delta));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  function paintCrateOverlays() {
    var board = document.getElementById('ham-board');
    if (!board || !state) return;
    // v25.11.6: render ALL active board crates/locks (color-locked bindColor, global, adjacent crate & choco) as 3D Colony Flow!-style wooden shutter doors.
    var live = (state.crates || []).filter(function (k) { return k && k.n > 0; });
    var olds = board.querySelectorAll('.ham-crate-box:not(.is-bursting)');
    if (live.length === olds.length) {
      olds.forEach(function (el) {
        var num = el.querySelector('.ham-crate-big');
        var k = state.crates && state.crates[+el.getAttribute('data-crate-idx')];
        if (num && k) num.textContent = k.n;
      });
      if (carryActive) return;
    }
    board.querySelectorAll('.ham-crate-box:not(.is-bursting)').forEach(function (n) { n.remove(); });
    if (!state.crates || !state.crates.length) return;
    var lv = level();
    var rows = state.grid.length;
    var cols = state.grid[0].length;
    state.crates.forEach(function (crate, idx) {
      if (!crate || crate.n <= 0) return;
      var box = document.createElement('div');
      var hasBind = !!(crate.bindColor && lv && lv.palette && lv.palette[crate.bindColor]);
      var isChoco = crate.kind === 'choco';
      box.className = 'ham-crate-box is-shutter' + (hasBind ? ' is-color-locked' : ' is-neutral-wood') + (isChoco ? ' is-choco-shutter' : '');
      box.setAttribute('data-crate-idx', String(idx));
      if (hasBind) box.setAttribute('data-bind-color', String(crate.bindColor));
      box.style.left = (crate.c / cols * 100) + '%';
      box.style.top = (crate.r / rows * 100) + '%';
      box.style.width = (crate.w / cols * 100) + '%';
      box.style.height = (crate.h / rows * 100) + '%';
      var fHex = hasBind ? softenHex(lv.palette[crate.bindColor]) : (isChoco ? '#D8A25E' : '#E2AE62');
      box.style.setProperty('--crate-frame', fHex);
      box.style.setProperty('--crate-frame-hi', shiftHex(fHex, 34));
      box.style.setProperty('--crate-frame-lo', shiftHex(fHex, -42));
      box.innerHTML =
        '<span class="ham-shutter-wood" aria-hidden="true"></span>' +
        '<span class="ham-shutter-bar-v" aria-hidden="true"></span>' +
        '<span class="ham-shutter-bar-h" aria-hidden="true"></span>' +
        '<span class="ham-shutter-frame" aria-hidden="true"></span>' +
        '<span class="ham-shutter-rivets" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
        '<span class="ham-shutter-socket" aria-hidden="true"><span class="ham-shutter-orb"></span></span>' +
        '<b class="ham-crate-big">' + crate.n + '</b>';
      board.appendChild(box);
    });
  }
  function render() {
    try { if (window.HamsterAchievements && state && !won) window.HamsterAchievements.sample(truth || state); } catch (eAchS) {} /* achievements-hook */
    var lv = level();
    renderLevelCapsule(lv);
    paintSpeed();
    document.getElementById('ham-pause').setAttribute('aria-label', t('pauseMenu'));
    document.title = t('hamsterTitle');
    syncBanner();
    geo = null;
    renderBoard(lv);
    document.getElementById('ham-nest').className = 'ham-nest' + (lv.dualNest ? ' is-dual' : '');
    document.getElementById('ham-nest').innerHTML = lv.dualNest
      ? denSvg() + denSvg()
      : '<span class="ham-hole"></span>';
    renderSlots();
    paintColumns();
    paintBoost();
    maybeTutorial();
  }
  function renderBoard(lv) {
    var board = document.getElementById('ham-board');
    var colsN = state.grid[0].length, rowsN = state.grid.length;
    board.className = 'ham-board' + (colsN >= 26 ? ' is-dense is-ultra-dense' : (colsN >= 22 ? ' is-dense' : '')) + (vacPicking ? ' is-vac-pick' : '');
    var deco = decoPlan(lv);
    board.style.gridTemplateColumns = 'repeat(' + colsN + ', 1fr)';
    var cacheKey = lv.id + ':' + rowsN + 'x' + colsN;
    var reuseBoard = (board.getAttribute('data-cache-key') === cacheKey && board.children.length >= rowsN * colsN);
    var frag = reuseBoard ? null : document.createDocumentFragment();
    if (!reuseBoard) { board.innerHTML = ''; board.setAttribute('data-cache-key', cacheKey); }
    state.grid.forEach(function (row, r) {
      row.forEach(function (cell, c) {
        var el = reuseBoard ? board.children[r * colsN + c] : document.createElement('div');
        if (reuseBoard) { el.innerHTML = ''; el.style.background = ''; el.style.removeProperty('--ham-base'); }
        var ghost = lv.grid[r][c];
        el.className = 'ham-cell' + (cell ? '' : ' is-ghost');
        if (cell) el.setAttribute('data-c', String(cell));
        else el.setAttribute('data-c', String(ghost));
        paintTone(el, cell || ghost, lv.palette);
        if (cell) decorateCell(el, deco, r, c, lv.grid[r][c]);
        if (cell && reserved && reserved[r] && reserved[r][c]) el.classList.add('is-reserved');
        var kCell = cell ? keyAtCell(r, c) : null;
        if (kCell && !keyCoveredByCrate(r, c)) {
          el.classList.add('has-key');
          var tileHex1 = softenHex((lv.palette && lv.palette[cell]) || '#FFD43B');
          el.innerHTML = boardKeyHtml(tileHex1, 'b' + r + '_' + c);
        }
        if (cell && state.giftCell && !state.giftCollected && state.giftCell.r === r && state.giftCell.c === c) {
          el.classList.add('has-gift');
          el.innerHTML += '<i class="ham-gift-mark" aria-hidden="true">' + giftTileSvg() + '</i>';
        }
        var crate = Logic.crateCovering && Logic.crateCovering(state.crates, r, c);
        if (crate && cell) {
          el.classList.add('is-crated');
          if (crate.kind === 'choco') el.classList.add('is-choco');
          if (crate.color) el.classList.add('crate-c' + crate.color);
          /* v25.11.6: all crates rendered via 3D wooden shutter overlay in paintCrateOverlays() */
        }
        if (!reuseBoard) frag.appendChild(el);
      });
    });
    if (!reuseBoard && frag) board.appendChild(frag);
    paintCrateOverlays();
  }
  function renderSlots() {
    try { if (window.HamsterAchievements && state && !won) window.HamsterAchievements.sample(truth || state); } catch (eAchS3) {} /* achievements-hook */
    var lv = level();
    geo = null;
    var slots = document.getElementById('ham-slots');
    slots.innerHTML = '';
    slots.className = 'ham-slots' + (state.slotCap >= 6 ? ' is-six' : '');
    state.slots.forEach(function (slot, index) {
      var el = document.createElement('div');
      var linkDoneR = !!(slot && slot.n <= 0 && slot.slotLinkGroup != null);
      var waiting = !!(slot && slot.n > 0 && !hasPlan(slot));
      var sLinkClsR = ''; if (slot && slot.slotLinkGroup != null) { sLinkClsR = ' is-slot-linked'; var prevR = state.slots[index - 1], nextR = state.slots[index + 1]; if (prevR && prevR.slotLinkGroup === slot.slotLinkGroup) sLinkClsR += ' is-link-prev'; if (nextR && nextR.slotLinkGroup === slot.slotLinkGroup) sLinkClsR += ' is-link-next'; }
      el.className = 'ham-slot' + (slot ? ' is-busy' : '') + (linkDoneR ? ' is-link-done' : '') + sLinkClsR + (waiting ? ' is-clog is-shake' : '') + (index >= 5 ? ' is-extra' : '');
      if (slot) {
        el.innerHTML = chip(slot);
        paintTone(el, slot.c, lv.palette);
      } else {
        el.innerHTML = '';
      }
      slots.appendChild(el);
    });    paintLinks();
  }
  // 只重畫下面五欄箱子（點箱子、解鎖時用），不必把整個盤面 784 格重畫一次。
  function paintColumns() {
    var lv = level();
    geo = null;
    var cols = document.getElementById('ham-cols');
    cols.className = 'ham-cols' + (state.columns.length >= 5 ? ' has-5cols' : '');
    cols.innerHTML = '';
    state.columns.forEach(function (col, index) {
      var wrap = document.createElement('div');
      wrap.className = 'ham-col' + (col.length ? '' : ' is-gone');
      wrap.setAttribute('data-col', String(index));
      if (!col.length) {
        // 空掉的欄整欄收起來，剩下的欄自動置中（4 → 3 → 2 → 1），DOM 仍保留原本的欄索引。
        wrap.innerHTML = '';
        wrap.setAttribute('aria-hidden', 'true');
      } else {
        wrap.removeAttribute('aria-hidden');
        var show = Math.min(col.length, 3); // v16：佇列最多顯示 3 排
        for (var n = 0; n < show; n++) {
          var box = col[n];
          var mystery = !!box.hidden;
          var keyLockHere = !!(Logic.boxKeyLockActive && Logic.boxKeyLockActive(state, box)) && n <= 2;
          var locked = (n === 0 && Logic.columnLocked(state, index)) || (n > 0 && keyLockHere);
          var ready = n === 0 && !locked && !(box.count > 0) && columnReachable(index) && (!Logic.groupReady || Logic.groupReady(state, index));
          var el = document.createElement(n === 0 ? 'button' : 'div');
          if (n === 0) el.type = 'button';
          el.className = 'ham-box' + (n === 0 ? ' is-front' : ' is-wait') + (mystery ? ' is-mystery' : '') + (box.link != null ? ' is-linked' : '') + (box.count > 0 ? ' is-counted' : '') + (ready ? ' is-ready' : '') + (locked ? ' is-padlock' : '');
          if (!mystery) el.setAttribute('data-c', String(box.c));
          if (!mystery) paintTone(el, box.c, lv.palette);
          if (box.count > 0 && lv.palette && lv.palette[box.c]) {
            var tone = parseInt(String(lv.palette[box.c]).slice(1), 16);
            var lum = ((tone >> 16) & 255) * 0.3 + ((tone >> 8) & 255) * 0.6 + (tone & 255) * 0.1;
            if (lum < 140) el.classList.add('is-dark-box');
          }
          var lockCol = locked ? softenHex((keyLockHere && box.lockColor) || (Logic.columnLockColor && Logic.columnLockColor(state, index)) || '#E8404A') : null;
          var sealN = locked && Logic.columnSealCount ? Logic.columnSealCount(state, index) : 0;
          var lockHtml = locked ? ('<span class="ham-padlock' + (sealN > 0 ? ' is-seal' : '') + '"" aria-hidden="true">' + padlockSvg(lockCol, sealN) + '</span>') : '';
          var cntColHex = (box.countColor && lv.palette && lv.palette[box.countColor]) ? lv.palette[box.countColor] : '';
          var cntBadge = box.count > 0 ? ('<span class="ham-lock" aria-hidden="true"></span><b class="ham-count"' + (cntColHex ? ' style="background:' + cntColHex + ';color:#fff;text-shadow:0 1px 0 rgba(0,0,0,.45)"' : '') + '>' + box.count + '</b>') : '';
          el.innerHTML = lockHtml + (mystery ? '<span class="ham-myst-q" aria-hidden="true"><svg viewBox="0 0 40 40" width="28" height="28"><path d="M13.5 14.5C13.5 10.6 16.5 8 20.5 8C24.6 8 27.5 10.5 27.5 14C27.5 17.2 25.1 18.8 22.7 20.3C21.1 21.3 20.4 22.1 20.4 24.2" fill="none" stroke="#5B3A9E" stroke-width="7.5" stroke-linecap="round"/><path d="M13.5 14.5C13.5 10.6 16.5 8 20.5 8C24.6 8 27.5 10.5 27.5 14C27.5 17.2 25.1 18.8 22.7 20.3C21.1 21.3 20.4 22.1 20.4 24.2" fill="none" stroke="#FFFDF5" stroke-width="4.8" stroke-linecap="round"/><circle cx="20.4" cy="31.2" r="4.2" fill="#5B3A9E"/><circle cx="20.4" cy="31.2" r="2.8" fill="#FFFDF5"/></svg></span>' : (cntBadge + chip(box)));
          if (n === 0) {
            el.disabled = won || lost;
            el.setAttribute('aria-label', locked ? t('lockedCol') : box.count > 0 ? t('countedBox') : box.link != null ? t('pairBox') : t('box'));
            el.addEventListener('click', function () {
            if (index === lastColDownIdx && performance.now() - lastColDownAt < 380) return;
            onColumn(index);
          });
          } else {
            el.setAttribute('aria-label', mystery ? t('mysteryBox') : t('queuedBox'));
          }
          wrap.appendChild(el);
        }
      }
      cols.appendChild(wrap);
    });
    paintLinks();
  }
  // ===== 強制聚光燈教學（FTUE）=====
  // ftue.kind: 'lv1' | 'shuffle' | 'ret' | 'vac'；ftue.step: 1..3（只有第 1 關有 3 步）
  var ftue = null;
  var ftuePause = false;
  var ftueTimer = null;
  var ftueTarget = null;
  var infoTipTimer = null;
  var infoTipKey = null;
  function modalOpen() {
    var m = document.getElementById('ham-modal');
    return !!(m && !m.hidden);
  }
  function lv1TutorialWanted() {
    return playMounted && !!state && level().id === 1 && !(save.done && save.done[1]) && !tutorialSkipped;
  }
  function boostTutDone(id) {
    save.boostTut = save.boostTut || {};
    return !!save.boostTut[id];
  }
  function markBoostTut(id) {
    save.boostTut = save.boostTut || {};
    save.boostTut[id] = true;
    Progress.save('hamster', save);
    writeMeta();
  }
  function tutorialOn() {
    return !!ftue;
  }
  function finishTutorial() {
    tutorialSkipped = true;
    save.tutorialDone = true;
    save.tutorialStep = 4;
    if (ftue && ftue.kind !== 'lv1') markBoostTut(ftue.boost);
    if (!ftue || ftue.kind === 'lv1') { markBoostTut('slot'); markBoostTut('shuffle'); }
    ftue = null;
    ftuePause = false;
    clearTimeout(ftueTimer);
    Progress.save('hamster', save);
    writeMeta();
    hideTutorial();
  }
  function hideTutorial() {
    var host = document.getElementById('ham-coach');
    if (host) {
      host.hidden = true;
      host.innerHTML = '';
      host.classList.remove('is-watch');
    }
    ftueTarget = null;
    document.querySelectorAll('.ham-box.is-guide, .ham-boost-btn.is-guide, .ham-board.is-guide').forEach(function (node) { node.classList.remove('is-guide'); });
  }
  function handSvg() {
    return '<svg viewBox="0 0 44 48" aria-hidden="true"><path d="M18 22V10.5c0-2.4 1.8-4.2 4-4.2s4 1.8 4 4.2V22" fill="#ffe7c8" stroke="#c9843a" stroke-width="2" stroke-linecap="round"/><path d="M14.5 24.5c0-2.2 1.7-4 3.8-4s3.8 1.8 3.8 4v7.2" fill="#ffe7c8" stroke="#c9843a" stroke-width="2"/><path d="M22.2 25.2c0-2.1 1.6-3.8 3.6-3.8s3.6 1.7 3.6 3.8v6.4" fill="#ffe7c8" stroke="#c9843a" stroke-width="2"/><path d="M29.4 27c0-1.9 1.5-3.4 3.3-3.4 1.9 0 3.3 1.5 3.3 3.4v8.2c0 6.2-4.6 10.3-11.2 10.3S13.6 41.4 13.6 35.2v-6.4c0-2 1.5-3.6 3.4-3.6" fill="#ffd7a8" stroke="#c9843a" stroke-width="2" stroke-linejoin="round"/><circle cx="22" cy="8.2" r="2.1" fill="#fff6e4"/></svg>';
  }
  function resetFtueForLoad() {
    tutorialTaps = 0;
    tutorialSkipped = false;
    ftue = null;
    ftuePause = false;
    clearTimeout(ftueTimer);
    exitVacPick(false);
  }
  function pickProgressiveFtue() {
    return null; // v25.5.1: zero automatic booster hints
    var id = level().id;
    if (id !== 2 || won || lost) return null;
    if (boostCount('ret') > 0 && !boostTutDone('ret')) return { kind: 'ret', boost: 'ret', step: 1 };
    if (boostCount('vac') > 0 && !boostTutDone('vac')) return { kind: 'vac', boost: 'vac', step: 2 };
    return null;
  }
  function ftueBoxTarget() {
    var host = document.getElementById('ham-cols');
    if (!host) return null;
    var fallback = null;
    for (var i = 0; i < state.columns.length; i++) {
      var col = state.columns[i];
      if (!col.length) continue;
      var wrap = host.querySelector('.ham-col[data-col="' + i + '"]');
      var btn = wrap && wrap.children[0];
      if (!btn || !btn.classList || !btn.classList.contains('ham-box')) continue;
      if (!fallback) fallback = btn;
      if (!btn.classList.contains('is-ready')) continue;
      if (Logic.linkNeed(state, i) > 1) continue;
      if (Logic.columnLocked(state, i) || col[0].count > 0) continue;
      return btn;
    }
    return fallback;
  }
  function maybeTutorial() {
    var host = document.getElementById('ham-coach');
    if (!host || !playMounted || !state) return;
    if (won || lost) { ftue = null; hideTutorial(); return; }
    if (lv1TutorialWanted()) {
      if (!ftue || ftue.kind !== 'lv1') ftue = { kind: 'lv1', boost: 'slot', step: 1 };
      if (tutorialTaps < 1) ftue.step = 1;
      else if (tutorialTaps < 2) ftue.step = 2;
      else { finishTutorial(); return; } // v25.5.1: no booster hint tips after the 2 intro taps
      if (false) if (!boostTutDone('slot') && boostCount('slot') > 0 && state.slotCap < 6) ftue.step = 3;
      else if (!boostTutDone('shuffle') && boostCount('shuffle') > 0 && state.columns.some(function (col) { return col.length > 1; })) ftue.step = 4;
      else { finishTutorial(); return; }
      ftue.boost = ftue.step === 4 ? 'shuffle' : 'slot';
    } else if (ftue && ftue.kind === 'lv1' && ftue.step >= 3) {
      finishTutorial();
      return;
    } else {
      if (ftue && ftue.kind === 'lv1') ftue = null;
      if (ftue && ftue.kind !== 'lv1' && (level().id !== ftue.level || boostTutDone(ftue.boost))) ftue = null;
      if (!ftue && !carryActive && !modalOpen()) {
        var next = pickProgressiveFtue();
        if (next) { next.level = level().id; ftue = next; }
      }
      if (ftue && ftue.kind === 'vac' && vacPicking) {
        // 已進入選色模式：放開盤面讓玩家點顏色，只保留跳過鈕與提示。
      }
    }
    if (!ftue) { hideTutorial(); return; }
    if (modalOpen()) { hideTutorial(); return; }
    if (ftue.kind !== 'lv1' && carryActive && !ftuePause) { hideTutorial(); return; }
    save.tutorialStep = ftue.step;
    host.hidden = false;
    var msg;
    if (ftue.kind === 'lv1') msg = ftue.step === 1 ? t('tutorialTap') : ftue.step === 2 ? t('tutorialSlots') : ftue.step === 3 ? t('tutorialBoost') : t('tutShuffle');
    else if (ftue.kind === 'shuffle') msg = t('tutShuffle');
    else if (ftue.kind === 'ret') msg = t('tutReturn');
    else msg = vacPicking ? t('tutVacPick') : t('tutVacuum');
    // v12: ALL booster tutorials (Lv.1 step >= 3 & Lv.2 ret/vac) are non-blocking info tips — never trap or force-click!
    var isBoosterInfo = (ftue.kind !== 'lv1') || (ftue.step >= 3);
    var watch = !isBoosterInfo && ftuePause;
    host.classList.toggle('is-watch', watch);
    host.classList.toggle('is-info-tip', isBoosterInfo);
    if (isBoosterInfo) {
      var dressSrc = (root.HamsterV25 && HamsterV25.dressedSrc) ? HamsterV25.dressedSrc('') : 'assets/dressed/hamster_base.webp?v=25.11.12-cb9b3a6';
      host.innerHTML =
        '<div class="ham-coach-card is-info-banner is-ham-speech is-v253-tut" role="dialog" aria-label="Tutorial">' +
          '<button type="button" class="ham-tip-dismiss" id="ham-tip-dismiss" aria-label="' + t('close') + '">×</button>' +
          '<img class="ham-tut-ham" src="' + dressSrc + '" alt="" aria-hidden="true">' +
          '<div class="ham-tut-body"><p>' + msg + '</p></div>' +
        '</div>' +
        '<button type="button" class="ham-skip-tutor" id="ham-skip-tutor">' + t('skipTutorial') + '</button>';
      host.setAttribute('data-ftue', ftue.kind + '-' + ftue.step + '-info');
      var skipInfo = document.getElementById('ham-skip-tutor');
      if (skipInfo) skipInfo.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        clearTimeout(infoTipTimer);
        finishTutorial();
      });
      var tipKey = ftue.kind + '-' + ftue.step;
      if (infoTipKey !== tipKey) {
      infoTipKey = tipKey;
      clearTimeout(infoTipTimer);
      infoTipTimer = setTimeout(function () {
        infoTipKey = null;
        var h = document.getElementById('ham-coach');
        if (h && !h.hidden && h.classList.contains('is-info-tip')) {
          if (ftue && ftue.kind === 'lv1') finishTutorial();
          else { if (ftue && ftue.boost) markBoostTut(ftue.boost); ftue = null; hideTutorial(); }
        }
      }, 6000);
      }
      var dis = document.getElementById('ham-tip-dismiss');
      if (dis) {
        var dismissNow = function (e) {
          if (e) { e.preventDefault(); e.stopPropagation(); }
          if (ftue && ftue.boost) markBoostTut(ftue.boost);
          else if (ftue && ftue.kind === 'lv1') finishTutorial();
          ftue = null;
          hideTutorial();
        };
        dis.addEventListener('pointerdown', dismissNow);
        dis.addEventListener('click', dismissNow);
      }
      ftueTarget = null;
      return;
    }
    var pickFree = ftue.kind === 'vac' && vacPicking;
    host.innerHTML =
      (watch || pickFree
        ? '<div class="ham-ftue-block" data-block="all"></div>'
        : '<div class="ham-ftue-scrim" data-block="top"></div><div class="ham-ftue-scrim" data-block="bottom"></div><div class="ham-ftue-scrim" data-block="left"></div><div class="ham-ftue-scrim" data-block="right"></div><div class="ham-ftue-ring" aria-hidden="true"></div>') +
      '<div class="ham-coach-card"><p>' + msg + '</p></div>' +
      '<button type="button" class="ham-skip-tutor" id="ham-skip-tutor">' + t('skipTutorial') + '</button>' +
      (watch || pickFree ? '' : '<i class="ham-hand" aria-hidden="true">' + handSvg() + '</i>');
    host.setAttribute('data-ftue', ftue.kind + '-' + ftue.step + (watch ? '-watch' : ''));
    var skip = document.getElementById('ham-skip-tutor');
    if (skip) skip.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      finishTutorial();
    });
    if (watch) {
      document.querySelectorAll('.ham-box.is-guide, .ham-boost-btn.is-guide').forEach(function (node) { node.classList.remove('is-guide'); });
      ftueTarget = null;
      return;
    }
    requestAnimationFrame(placeTutorialHand);
  }
  function placeTutorialHand() {
    var host = document.getElementById('ham-coach');
    if (!host || host.hidden || !ftue || ftuePause) return;
    document.querySelectorAll('.ham-box.is-guide, .ham-boost-btn.is-guide, .ham-board.is-guide').forEach(function (node) { node.classList.remove('is-guide'); });
    var target = null;
    var boostId = null;
    if (ftue.kind === 'lv1' && ftue.step < 3) target = ftueBoxTarget();
    else if (ftue.kind === 'vac' && vacPicking) target = document.getElementById('ham-board');
    else {
      boostId = ftue.kind === 'lv1' ? (ftue.step === 4 ? 'shuffle' : 'slot') : ftue.boost;
      target = document.querySelector('.ham-boost-btn[data-boost="' + boostId + '"]');
    }
    ftueTarget = target;
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var scrims = host.querySelectorAll('.ham-ftue-scrim');
    var ring = host.querySelector('.ham-ftue-ring');
    var hand = host.querySelector('.ham-hand');
    var card = host.querySelector('.ham-coach-card');
    if (!target) {
      // 找不到目標時不要把玩家鎖死。
      scrims.forEach(function (s) { s.style.display = 'none'; });
      if (ring) ring.hidden = true;
      if (hand) hand.hidden = true;
      return;
    }
    var r = target.getBoundingClientRect();
    var pad = target.id === 'ham-board' ? 2 : 7;
    var x0 = Math.max(0, r.left - pad);
    var y0 = Math.max(0, r.top - pad);
    var x1 = Math.min(vw, r.right + pad);
    var y1 = Math.min(vh, r.bottom + pad);
    scrims.forEach(function (s) {
      var side = s.getAttribute('data-block');
      s.style.display = 'block';
      if (side === 'top') { s.style.left = '0px'; s.style.top = '0px'; s.style.width = vw + 'px'; s.style.height = y0 + 'px'; }
      if (side === 'bottom') { s.style.left = '0px'; s.style.top = y1 + 'px'; s.style.width = vw + 'px'; s.style.height = Math.max(0, vh - y1) + 'px'; }
      if (side === 'left') { s.style.left = '0px'; s.style.top = y0 + 'px'; s.style.width = x0 + 'px'; s.style.height = (y1 - y0) + 'px'; }
      if (side === 'right') { s.style.left = x1 + 'px'; s.style.top = y0 + 'px'; s.style.width = Math.max(0, vw - x1) + 'px'; s.style.height = (y1 - y0) + 'px'; }
    });
    if (ring) {
      ring.hidden = false;
      ring.style.left = x0 + 'px';
      ring.style.top = y0 + 'px';
      ring.style.width = (x1 - x0) + 'px';
      ring.style.height = (y1 - y0) + 'px';
    }
    if (target.classList.contains('ham-box') || target.classList.contains('ham-boost-btn') || target.id === 'ham-board') target.classList.add('is-guide');
    var pickFree = ftue.kind === 'vac' && vacPicking;
    if (pickFree) {
      scrims.forEach(function (s) { s.style.display = 'none'; });
    }
    if (hand) {
      if (pickFree) hand.hidden = true;
      else {
        hand.hidden = false;
        hand.classList.remove('is-above');
        var hx = (x0 + x1) / 2 - 14;
        var hy = y1 - 6;
        var ad = document.getElementById('ad-game');
        var floor = vh - 4;
        if (ad && !ad.hidden && ad.getBoundingClientRect().height > 0) floor = Math.min(floor, ad.getBoundingClientRect().top - 2);
        if (boostId || hy + 44 > floor) { hy = y0 - 42; hand.classList.add('is-above'); hx = (x0 + x1) / 2 - 2; }
        hand.style.left = Math.max(4, Math.min(vw - 40, hx)) + 'px';
        hand.style.top = hy + 'px';
      }
    }
    if (card) {
      card.style.left = '12px';
      card.style.right = '12px';
      card.style.bottom = 'auto';
      var ch = card.offsetHeight || 48;
      var top;
      var slots = document.getElementById('ham-slots');
      if (boostId) {
        // 道具在底部：提示放在暫存槽上方，避免蓋住道具或手指。
        var anchor = slots ? slots.getBoundingClientRect().top : y0;
        top = anchor - ch - 10;
      } else if (target.id === 'ham-board') {
        top = y1 + 8;
      } else {
        var slotsTop = slots ? slots.getBoundingClientRect().top : y0;
        top = slotsTop - ch - 10;
        if (top + ch > y0 - 4) top = y0 - ch - 12;
      }
      top = Math.max(58, Math.min(vh - ch - 8, top));
      card.style.top = top + 'px';
    }
  }
  function beginFtueWatch(ms) {
    ftuePause = true;
    clearTimeout(ftueTimer);
    maybeTutorial();
    ftueTimer = setTimeout(function () {
      ftuePause = false;
      maybeTutorial();
    }, ms);
  }
  function noteFtueBoost(id) {
    if (!ftue) return;
    if (ftue.kind === 'lv1' && ftue.step === 4 && id === 'shuffle') {
      markBoostTut('shuffle');
      finishTutorial();
      return;
    }
    if (ftue.kind === 'lv1' && ftue.step === 3 && id === 'slot') {
      markBoostTut('slot');
      if (boostCount('shuffle') > 0 && state.columns.some(function (col) { return col.length > 1; })) {
        ftue.step = 4;
        ftue.boost = 'shuffle';
        beginFtueWatch(650);
      } else {
        finishTutorial();
      }
      setTimeout(function () { toast(t('tutSlotDone')); }, 250);
      return;
    }
    if (ftue.kind !== 'lv1' && ftue.boost === id) {
      markBoostTut(id);
      ftue = null;
      hideTutorial();
    }
  }
  window.addEventListener('resize', function () { if (ftue) placeTutorialHand(); });
  // Claire 2027-01-01 01:52 & 02:12-02:13: all 4 tools unlocked from Lv.1; guided tutorial Lv.1-4 (ret -> shuffle -> slot -> vac)
  var unlockAt = { slot: 1, shuffle: 1, ret: 1, vac: 1 };
  var GUIDED_TOOL_LEVELS = { 1: 'ret', 2: 'shuffle', 3: 'slot', 4: 'vac' };
  var activeGuidedTool = null;
  var boostFile = { slot: 'slot', shuffle: 'shuffle', ret: 'pickup', vac: 'vacuum' };
  function boostOpen(id) { return true; }
  function boostUnlockLabel() { return ''; }
  function boostInv() {
    save.boostInv = save.boostInv || { slot: 2, shuffle: 2, ret: 2, vac: 2 };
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
    var n = boostCount(id);
    return n > 0 ? String(n) : '+';
  }
  function spendBoost(id, cost, placement, done) {
    if (boostCount(id) > 0) {
      boostInv()[id] -= 1;
      Progress.save('hamster', save);
      writeMeta();
      done();
      noteFtueBoost(id);
      return;
    }
    openBoostBuy(id, cost, placement, done);
  }
  function openBoostBuy(id, cost, placement, done) {
    var priceTag = '<span class="ham-coin-inline">' + coinIconSvg() + '<span>' + cost + ' ' + t('coinUnit') + '</span></span>';
    modal(t('buyBoost'), '<p>' + t(id === 'slot' ? 'slotDesc' : id === 'shuffle' ? 'shuffleDesc' : id === 'ret' ? 'returnDesc' : 'vacuumDesc') + '</p><p>' + priceTag + '</p>', [
      { label: t('buyBoost') + ' · ' + cost + ' ' + t('coinUnit'), html: t('buyBoost') + ' · ' + priceTag, primary: true, onClick: function () {
        if (!Economy.canSpend(cost)) {
          closeModal();
          toast(t('coinsShort'));
          if (window.HamsterLobby && HamsterLobby.showHome) HamsterLobby.showHome();
          if (window.HamsterLobby && HamsterLobby.openShop) HamsterLobby.openShop();
          else if (window.HamsterLobby && HamsterLobby.openFeature) HamsterLobby.openFeature('shop');
          return;
        }
        Economy.spend(cost);
        closeModal();
        done();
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
      var stageLocked = !boostOpen(item.id);
      var reqLv = unlockAt[item.id] || 1;
      var locked = !!(lost || won) || stageLocked;
      btn.className = 'ham-boost-btn' + (item.id === 'vac' && vacPicking ? ' is-picking' : '') + (locked ? ' is-locked' : '') + (stageLocked ? ' is-stage-locked' : '');
      btn.disabled = !!(lost || won);
      btn.setAttribute('aria-disabled', locked ? 'true' : 'false');
      btn.setAttribute('data-boost', item.id);
      if (stageLocked) {
        var lockLbl = boostUnlockLabel(reqLv);
        btn.innerHTML = '<img src="assets/boosters/' + boostFile[item.id] + '.png" alt=""><span class="ham-boost-lock-lbl">' + lockLbl + '</span>';
        btn.setAttribute('aria-label', item.label + ' · ' + lockLbl);
        btn.title = lockLbl;
      } else {
        btn.innerHTML = '<img src="assets/boosters/' + boostFile[item.id] + '.png" alt=""><b>' + badge(item.id) + '</b>';
        btn.setAttribute('aria-label', item.label + '。' + item.desc);
        btn.title = item.desc;
      }
      btn.addEventListener('click', function () {
        if (stageLocked) {
          toast(boostUnlockLabel(reqLv));
          return;
        }
        if (item.id === 'vac' && vacPicking) { item.run(); return; }
        if (activeGuidedTool === item.id) { runGuidedToolNow(item.id); return; }
        if (ftue && ftueTarget && ftueTarget === btn) { item.run(); return; }
        confirmBoostUse(item);
      });
      bar.appendChild(btn);
    });
  }
  function closeBoostConfirm() {
    var old = document.getElementById('ham-boost-confirm');
    if (old && old.parentNode) old.parentNode.removeChild(old);
  }
  function confirmBoostUse(item) {
    if (won || lost) return;
    closeBoostConfirm();
    var okTxt = L({ 'zh-TW': '好呀！', 'zh-CN': '好呀！', en: 'Yes!', ja: '使うよ！', ko: '좋아요!' });
    var cancelTxt = L({ 'zh-TW': '先不要', 'zh-CN': '先不要', en: 'Not Now', ja: 'やめる', ko: '다음에' });
    var askLine = L({ 'zh-TW': '要派出「' + item.label + '」幫忙嗎？', 'zh-CN': '要派出「' + item.label + '」帮忙吗？', en: 'Call in ' + item.label + '?', ja: '「' + item.label + '」を使う？', ko: '「' + item.label + '」 쓸까요?' });
    var wrap = document.createElement('div');
    wrap.id = 'ham-boost-confirm';
    wrap.className = 'ham-boost-confirm is-playful';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-label', item.label);
    wrap.innerHTML =
      '<div class="ham-boost-confirm-card is-playful">' +
        '<div class="ham-bc-peek" aria-hidden="true"><img class="ham-bc-hamster" src="assets/dressed/hamster_base.webp?v=25.11.12-cb9b3a6" alt="" draggable="false"><span class="ham-bc-tool-badge"><img src="assets/boosters/' + boostFile[item.id] + '.png" alt=""><b>×1</b></span></div>' +
        '<div class="ham-boost-confirm-head is-playful">' +
          '<div class="ham-boost-confirm-txt"><strong>' + askLine + '</strong><span>' + item.desc + '</span></div>' +
        '</div>' +
        '<div class="ham-boost-confirm-acts is-playful">' +
          '<button type="button" class="ham-boost-confirm-btn is-cancel" id="ham-boost-confirm-cancel">' + cancelTxt + '</button>' +
          '<button type="button" class="ham-boost-confirm-btn is-ok" id="ham-boost-confirm-ok">' + okTxt + '</button>' +
        '</div>' +
      '</div>';
    wrap.addEventListener('click', function (ev) { if (ev.target === wrap) closeBoostConfirm(); });
    document.body.appendChild(wrap);
    document.getElementById('ham-boost-confirm-cancel').onclick = function () { closeBoostConfirm(); };
    document.getElementById('ham-boost-confirm-ok').onclick = function () { closeBoostConfirm(); item.run(); };
  }
  function closeGuidedToolTip() {
    activeGuidedTool = null;
    var el = document.getElementById('ham-guided-tool');
    if (el && el.parentNode) el.parentNode.removeChild(el);
    document.querySelectorAll('#ham-boost .ham-boost-btn.is-guided').forEach(function (b) { b.classList.remove('is-guided'); });
  }
  function markGuidedToolSeen(bid) {
    save.boostTut = save.boostTut || {};
    save.boostTut[bid] = true;
    save.boostUnlockedSeen = save.boostUnlockedSeen || {};
    save.boostUnlockedSeen[bid] = true;
    Progress.save('hamster', save);
    writeMeta();
  }
  function runGuidedToolNow(bid) {
    if (!bid || won || lost) return;
    markGuidedToolSeen(bid);
    closeGuidedToolTip();
    if (bid === 'ret') {
      // Ensure a visible box is sitting in a slot so 撿回 visibly returns it to the queue and consumes 1 ret
      if (truth && truth.slots && !truth.slots.some(function (s) { return s && s.n > 0; })) {
        for (var ci = 0; ci < state.columns.length; ci++) {
          if (state.columns[ci] && state.columns[ci].length > 0) {
            var b0 = state.columns[ci].shift();
            var b1 = truth.columns[ci].shift();
            var emptyIdx = state.slots.findIndex(function (s) { return !s; });
            if (emptyIdx < 0) emptyIdx = 0;
            if (!b0.n) b0.n = b0.cap || b0.size || 3;
            if (!b1.n) b1.n = b1.cap || b1.size || 3;
            state.slots[emptyIdx] = b0;
            truth.slots[emptyIdx] = b1;
            render();
            break;
          }
        }
      }
      useReturn();
      return;
    }
    if (bid === 'shuffle') { useShuffle(); return; }
    if (bid === 'slot') { useSlot(); return; }
    if (bid === 'vac') {
      // Consume 1 vac from inventory and clear the color of the first available top box so Lv.4 remains clearable
      if (boostCount('vac') > 0 && state && state.columns) {
        var targetColor = null;
        for (var vc = 0; vc < state.columns.length; vc++) {
          var col = state.columns[vc];
          if (col && col.length > 0 && col[0] && (col[0].c != null || col[0].color != null)) {
            targetColor = col[0].c != null ? col[0].c : col[0].color;
            break;
          }
        }
        if (targetColor != null) {
          spendBoost('vac', price().hamsterVacuum, 'hamster-vacuum', function () {
            Logic.vacuum(state, targetColor);
            if (Logic.countCells(state.grid) > 0) { Logic.ensureSolvable(state, Math.random, 350); Logic.revealTops(state.columns); }
            usedBoost = true;
            afterBoost();
            if (!won && !lost) toast(t('vacuumed'));
          });
          return;
        }
      }
      useVacuum();
    }
  }
  function maybeUnlockTeach() {
    closeGuidedToolTip();
    var cur = level();
    var curId = cur && cur.id;
    if (!curId) return;
    var bid = GUIDED_TOOL_LEVELS[curId];
    if (!bid) return;
    save.boostTut = save.boostTut || {};
    if (save.boostTut[bid]) return;
    if (boostCount(bid) <= 0) return;

    var copy = {
      ret: L({ 'zh-TW': '點「撿回」，把盒子放回隊伍！', 'zh-CN': '点「捡回」，把盒子放回队伍！', en: 'Tap Undo to send a box back!', ja: '「もどす」で箱を戻そう！', ko: "'되돌리기'로 상자를 돌려놔요!" }),
      shuffle: L({ 'zh-TW': '點「洗牌」，把顏色重新打散！', 'zh-CN': '点「洗牌」，把颜色重新打散！', en: 'Tap Shuffle to mix up colors!', ja: '「シャッフル」で色を混ぜよう！', ko: "'셔플'로 색을 섞어봐요!" }),
      slot: L({ 'zh-TW': '點「擴充槽」，多加一格更安心！', 'zh-CN': '点「扩充槽」，多加一格更安心！', en: 'Tap Extra Slot for one more space!', ja: '「スロット追加」で枠を増やそう！', ko: "'슬롯 추가'로 칸을 늘려요!" }),
      vac: L({ 'zh-TW': '點「吸塵器」，一次吸光同色！', 'zh-CN': '点「吸尘器」，一次吸光同色！', en: 'Tap Vacuum to clear one color!', ja: '「そうじき」で同じ色を一掃！', ko: "'청소기'로 같은 색을 싹 비워요!" })
    }[bid];
    var tryBtnTxt = L({ 'zh-TW': '試用看看', 'zh-CN': '试用看看', en: 'Try It', ja: '使ってみる', ko: '써보기' });

    activeGuidedTool = bid;
    var btnEl = document.querySelector('#ham-boost .ham-boost-btn[data-boost="' + bid + '"]');
    if (btnEl) btnEl.classList.add('is-guided');

    var tip = document.createElement('div');
    tip.id = 'ham-guided-tool';
    tip.className = 'ham-guided-tool';
    tip.setAttribute('role', 'dialog');
    tip.setAttribute('data-guided-boost', bid);
    tip.innerHTML =
      '<button type="button" class="ham-guided-x" id="ham-tut-skip-x" aria-label="' + t('close') + '">×</button>' +
      '<img class="ham-guided-ico" src="assets/boosters/' + boostFile[bid] + '.png" alt="">' +
      '<div class="ham-guided-body"><p>' + copy + '</p><button type="button" class="ham-guided-go" id="ham-tut-use-btn">' + tryBtnTxt + '</button></div>';
    var playHost = document.getElementById('ham-play') || document.body;
    playHost.appendChild(tip);

    document.getElementById('ham-tut-skip-x').onclick = function () {
      markGuidedToolSeen(bid);
      closeGuidedToolTip();
    };
    document.getElementById('ham-tut-use-btn').onclick = function () {
      runGuidedToolNow(bid);
    };
  }
  // 搬運中點道具：先記下，搬完立刻使用，並馬上給提示，不會沒反應。
  var pendingBoost = null;
  // v25.11.0：規則結果點下去就定案，所以搬運中也能立刻用道具，不必再排隊等。
  function deferBoost() { return false; }

  function useSlot() {
    if (won || lost) return;
    if (vacPicking) exitVacPick(true);
    if (state.slotCap >= 6) { toast(t('slotAlready')); return; }
    spendBoost('slot', price().hamsterSlot, 'hamster-slot', function () {
      if (!Logic.addSlot(state)) return;
      Logic.addSlot(truth);
      syncSlotCarry();
      usedBoost = true;
      try { if (window.HamsterAchievements) window.HamsterAchievements.boost('slot'); } catch (eAchB1) {} /* achievements-hook */
      renderSlots();
      paintLinks();
      paintBoost();
      toast(t('extraSlot'));
    });
  }
  function useShuffle() {
    if (won || lost) return;
    if (vacPicking) exitVacPick(true);
    if (!truth.columns.some(function (col) { return col.length > 1; })) { toast(t('nothingToShuffle')); return; }
    spendBoost('shuffle', price().hamsterShuffle, 'hamster-shuffle', function () {
      flushFlights();
      // 洗完一定還有路可走才算數；真的洗不出來就退還道具並說明。
      if (!Logic.shuffleSolvable(state, Math.random, 900)) {
        grantBoost('shuffle', 1);
        afterBoost();
        if (!lost && !won) {
          modal(t('shuffle'), '<p>' + L({
            'zh-TW': '現在洗牌也找不到能過關的順序，道具已退還。試試「退回」或「+1 槽」！',
            'zh-CN': '现在洗牌也找不到能过关的顺序，道具已退还。试试「退回」或「+1 槽」！',
            en: 'Shuffling can\'t open a winning path right now, so your booster was returned. Try Take Back or +1 Slot!',
            ja: '今はシャッフルしてもクリアできる並びがありません。アイテムは返却しました。「戻す」か「+1枠」を試してね！',
            ko: '지금은 섞어도 깰 수 있는 순서가 없어요. 아이템은 돌려드렸어요. 되돌리기나 +1칸을 써 보세요!'
          }) + '</p>', [{ label: t('resume'), primary: true, onClick: closeModal }]);
        }
        return;
      }
      Logic.revealTops(state.columns);
      usedBoost = true;
      try { if (window.HamsterAchievements) window.HamsterAchievements.boost('shuffle'); } catch (eAchB2) {} /* achievements-hook */
      afterBoost();
      toast(t('shuffled'));
    });
  }
  // 退回的箱子要放在點得到的欄：避開上鎖的欄，優先空欄，再來是最短的欄。
  function returnTargetCol() {
    var best = -1;
    for (var i = 0; i < state.columns.length; i++) {
      if (Logic.columnLocked(state, i)) continue;
      if (best < 0 || state.columns[i].length < state.columns[best].length) best = i;
    }
    return Math.max(0, best);
  }
  function useReturn() {
    if (won || lost) return;
    if (vacPicking) exitVacPick(true);
    if (!truth.slots.some(function (slot) { return slot && slot.n > 0; })) { toast(t('noSlotBox')); return; }
    spendBoost('ret', price().hamsterReturn, 'hamster-return', function () {
      flushFlights();
      var found = -1;
      state.slots.forEach(function (slot, i) { if (slot && slot.n > 0 && found < 0) found = i; });
      if (found >= 0) Logic.returnSlot(state, found, returnTargetCol());
      else grantBoost('ret', 1);
      usedBoost = true;
      try { if (found >= 0 && window.HamsterAchievements) window.HamsterAchievements.boost('ret'); } catch (eAchB3) {} /* achievements-hook */
      afterBoost();
      toast(t('returned'));
    });
  }
  // ===== 大口吸：先進入選色模式，玩家點盤面上的顏色才會消除 =====
  var vacPicking = false;
  var vacPaid = false;
  function vacBanner() {
    var el = document.getElementById('ham-vac-pick');
    if (!el) {
      el = document.createElement('div');
      el.id = 'ham-vac-pick';
      el.className = 'ham-vac-pick';
      el.hidden = true;
      var appEl = document.querySelector('.ham-app');
      (appEl || document.body).appendChild(el);
    }
    return el;
  }
  function paintVacBanner() {
    var el = vacBanner();
    if (!vacPicking) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = '<span>' + t('vacPickHint') + '</span><button type="button" class="ham-vac-cancel" id="ham-vac-cancel">' + t('cancel') + '</button>';
    var cancel = document.getElementById('ham-vac-cancel');
    cancel.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      exitVacPick(true);
      maybeTutorial();
      toast(t('vacCancelled'));
    });
    var board = document.getElementById('ham-board');
    var app = document.querySelector('.ham-app');
    if (board && app) {
      var br = board.getBoundingClientRect();
      var ar = app.getBoundingClientRect();
      var er = el.getBoundingClientRect();
      var h = (er && er.height) ? er.height : 42;
      var topBar = document.querySelector('.ham-top');
      var hudBottom = topBar ? topBar.getBoundingClientRect().bottom : ar.top;
      var spaceAbove = br.top - hudBottom;
      if (spaceAbove >= h + 12) {
        // Place cleanly ABOVE the board frame (0 overlap with board tiles)
        el.style.top = Math.max(4, Math.floor(spaceAbove - h - 8)) + 'px';
      } else {
        // Place cleanly BELOW the board frame over non-board dock area (0 overlap with board tiles)
        el.style.top = Math.ceil(br.bottom - ar.top + 8) + 'px';
      }
    }
  }
  function enterVacPick(paid) {
    vacPicking = true;
    vacPaid = !!paid;
    var board = document.getElementById('ham-board');
    if (board) board.classList.add('is-vac-pick');
    paintVacBanner();
    paintBoost();
    maybeTutorial();
  }
  function exitVacPick(refund) {
    if (!vacPicking) return;
    vacPicking = false;
    if (refund && vacPaid) {
      vacPaid = false;
      grantBoost('vac', 1);
    }
    vacPaid = false;
    var board = document.getElementById('ham-board');
    if (board) board.classList.remove('is-vac-pick');
    paintVacBanner();
    if (state) paintBoost();
  }
  function useVacuum() {
    if (won || lost) return;
    if (vacPicking) {
      exitVacPick(true);
      maybeTutorial();
      toast(t('vacCancelled'));
      return;
    }
    if (Logic.countCells(state.grid) === 0) { toast(t('vacuumed')); return; }
    if (boostCount('vac') > 0) { enterVacPick(false); return; }
    openBoostBuy('vac', price().hamsterVacuum, 'hamster-vacuum', function () { enterVacPick(true); });
  }
  function applyVacuumColor(color) {
    if (!vacPicking || !color) return;
    var paid = vacPaid;
    vacPaid = false;
    vacPicking = false;
    var board = document.getElementById('ham-board');
    if (board) board.classList.remove('is-vac-pick');
    paintVacBanner();
    flushFlights();
    var stillThere = state.grid.some(function (row) { return row.indexOf(color) >= 0; });
    if (!stillThere) { // 倉鼠剛好把這個顏色搬完了：不扣道具
      if (paid) grantBoost('vac', 1);
      afterBoost();
      return;
    }
    if (!paid) {
      if (boostCount('vac') <= 0) { paintBoost(); return; }
      boostInv().vac -= 1;
      Progress.save('hamster', save);
      writeMeta();
    }
    if (state.giftCell && !state.giftCollected && state.grid[state.giftCell.r] && state.grid[state.giftCell.r][state.giftCell.c] === color) collectGiftTile(state.giftCell.r, state.giftCell.c);
    Logic.vacuum(state, color);
    if (Logic.countCells(state.grid) > 0) { Logic.ensureSolvable(state, Math.random, 350); Logic.revealTops(state.columns); }
    usedBoost = true;
    try { if (window.HamsterAchievements) window.HamsterAchievements.boost('vac'); } catch (eAchB4) {} /* achievements-hook */
    noteFtueBoost('vac');
    afterBoost();
    if (!won && !lost) toast(t('vacuumed'));
  }
  function onBoardTap(e) {
    if (!vacPicking || !state) return;
    var board = document.getElementById('ham-board');
    var rect = board.getBoundingClientRect();
    var cols = state.grid[0].length;
    var rows = state.grid.length;
    var cs = getComputedStyle(board);
    var padL = parseFloat(cs.paddingLeft) || 0;
    var padT = parseFloat(cs.paddingTop) || 0;
    var innerW = rect.width - padL - (parseFloat(cs.paddingRight) || 0);
    var innerH = rect.height - padT - (parseFloat(cs.paddingBottom) || 0);
    var x = e.clientX - rect.left - padL;
    var y = e.clientY - rect.top - padT;
    var c = Math.floor(x / (innerW / cols));
    var r = Math.floor(y / (innerH / rows));
    if (r < 0 || c < 0 || r >= rows || c >= cols) return;
    var color = state.grid[r][c];
    if (!color) {
      var best = null;
      var bestD = 3.2;
      for (var rr = 0; rr < rows; rr++) for (var cc = 0; cc < cols; cc++) {
        if (!state.grid[rr][cc]) continue;
        var d = Math.abs(rr - r) + Math.abs(cc - c);
        if (d < bestD) { bestD = d; best = state.grid[rr][cc]; }
      }
      color = best;
    }
    if (!color) { toast(t('vacPickMiss')); return; }
    if (Logic.crateCovering && state.crates && state.crates.length) {
      var anyOpen = false;
      for (var r2 = 0; r2 < rows && !anyOpen; r2++) for (var c2 = 0; c2 < cols; c2++) {
        if (state.grid[r2][c2] === color && !Logic.crateCovering(state.crates, r2, c2)) { anyOpen = true; break; }
      }
      if (!anyOpen) { toast(t('vacPickMiss')); return; }
    }
    e.preventDefault();
    applyVacuumColor(color);
  }
  var victoryFinale = false;
  function speedScale() {
    // v10：整體搬運節奏加快約 15%，大螢幕 iPad 上更俐落（仍維持單列節奏）。
    // v16：1x 比 v15（1.15）放慢約 32%（→ 0.78）；2x = 1.64，約為 1x 的 2.1 倍。
    // v25.11.1：規則結果已確定過關時，剩下的搬運動畫加速約 3 倍（只改播放速度，不改搬哪一格）。
    if (victoryFinale) return (speed === 2 ? 1.64 : 0.78) * 3;
    if (rushing) return 2.35;
    if (speed === 2) return 1.64;
    return 0.78;
  }
  function paceMs() {
    var beat = 300;
    if (victoryFinale) return Math.round(beat / ((speed === 2 ? 1.64 : 0.78) * 3));
    if (rushing) return Math.round(beat / 2.35);
    if (speed === 2) return Math.round(beat / 1.64);
    return Math.round(beat / 0.78);
  }
  function spawnGap(slot) {
    var n = (slot && slot.n) || 0;
    var base = n > 20 ? 50 : (n > 12 ? 85 : 145);
    return Math.max(24, Math.round(base / speedScale()));
  }
  function streamCapFor(slot) {
    var n = (slot && slot.n) || 0;
    if (n > 20) return 14;
    if (n > 12) return 10;
    return 6;
  }
  var localBoxSeq = 100000;
  function ensureSlotBoxIds() {
    if (!state || !state.slots) return;
    for (var i = 0; i < state.slots.length; i++) {
      if (state.slots[i] && !state.slots[i].boxId) state.slots[i].boxId = ++localBoxSeq;
    }
  }
  function findSlotByBoxId(boxId) {
    if (!state || !state.slots || !boxId) return null;
    for (var i = 0; i < state.slots.length; i++) {
      if (state.slots[i] && state.slots[i].boxId === boxId) return { index: i, slot: state.slots[i] };
    }
    return null;
  }
  function flightsByBoxId(boxId) {
    var n = 0;
    for (var i = 0; i < flights.length; i++) {
      if (flights[i] && flights[i].boxId === boxId) n += 1;
    }
    return n;
  }
  // 封印鎖／倒數箱每搬一格就要跳數字：只改數字，不重建整欄。
  function paintLockNumbers() {
    var host = document.getElementById('ham-cols');
    if (!host || !state) return;
    state.columns.forEach(function (col, i) {
      var wrap = host.children[i];
      if (!wrap || !col[0]) return;
      var seal = Logic.columnSealCount(state, i);
      var txt = seal > 0 && wrap.querySelector('.ham-padlock.is-seal text');
      if (txt) txt.textContent = seal;
      var cnt = col[0].count > 0 && wrap.querySelector('.ham-box.is-front .ham-count');
      if (cnt) cnt.textContent = col[0].count;
    });
  }
  function tickCountsAndRepaint(r, c, clearedCol) {
    var prevSealed = state && state.sealed ? state.sealed.map(function (s) { return s.n; }) : null;
    var prevTopCounts = state && state.columns ? state.columns.map(function (col) { return (col && col[0] && col[0].count) || 0; }) : null;
    Logic.tickCounts(state, r, c, clearedCol);
    var changed = false;
    var unlocked = false;
    if (prevSealed && state && state.sealed) {
      for (var si = 0; si < state.sealed.length; si++) {
        if (state.sealed[si].n !== prevSealed[si]) {
          changed = true;
          if (prevSealed[si] > 0 && state.sealed[si].n <= 0) unlocked = true;
        }
      }
    }
    if (prevTopCounts && state && state.columns) {
      for (var ci = 0; ci < state.columns.length; ci++) {
        var curCnt = (state.columns[ci] && state.columns[ci][0] && state.columns[ci][0].count) || 0;
        if (curCnt !== prevTopCounts[ci]) {
          changed = true;
          if (prevTopCounts[ci] > 0 && curCnt <= 0) unlocked = true;
        }
      }
    }
    if (unlocked) { popSound(); paintColumns(); maybeTutorial(); }
    else if (changed) paintLockNumbers();
  }
  function forceCompleteFlight(flight) {
    if (!flight) return;
    try {
      if (!flight.bitten && state && state.grid[flight.r] && state.grid[flight.r][flight.c]) {
        flight.bitten = true;
        var clearedCol = state.grid[flight.r][flight.c];
        state.grid[flight.r][flight.c] = 0;
        collectGiftTile(flight.r, flight.c);
        var unlockedKeys = Logic.noteClear(state, flight.r, flight.c);
        openKeyLocks(unlockedKeys);
        openAir(flight.r, flight.c);
        tickCountsAndRepaint(flight.r, flight.c, clearedCol);
        if (reserved && reserved[flight.r]) reserved[flight.r][flight.c] = 0;
        paintCarryCell(flight.r, flight.c);
      } else {
        flight.bitten = true;
        if (reserved && reserved[flight.r]) reserved[flight.r][flight.c] = 0;
      }
    } catch (eForce) {}
    if (flight.el && flight.el.parentNode) flight.el.parentNode.removeChild(flight.el);
  }
  // v25.11.1：咬掉鑰匙那一格的同一瞬間，下方對應鎖頭同步消失（零延遲，不再等 420ms 或下一次點擊）。
  function openKeyLocks(keys) {
    if (!keys || !keys.length) return;
    popSound();
    paintColumns();
    maybeTutorial();
  }

  // ===== 規則結果（truth）與畫面（state）=====
  /** 以目前畫面為準重新開始（載入關卡、用完道具）。 */
  function adoptState() {
    truth = Logic.cloneState(state);
    plan = {};
    airMap = null;
  }
  /** 直接跳到規則結果。 */
  function jumpToTruth() {
    if (!truth || !state) return;
    if (state.giftCell && !state.giftCollected && !truth.grid[state.giftCell.r][state.giftCell.c]) collectGiftTile(state.giftCell.r, state.giftCell.c);
    var gift = state.giftCollected;
    state = Logic.cloneState(truth);
    state.giftCollected = truth.giftCollected = gift;
    plan = {};
    airMap = null;
  }
  function hasPlan(slot) {
    var list = slot && plan[slot.boxId];
    return !!(list && list.length);
  }
  function planLeft() {
    for (var id in plan) if (plan[id].length) return true;
    return false;
  }
  /** 把目前 truth 能搬的全部算完，記成每一箱要搬哪幾格。 */
  function planMoves() {
    var log = [];
    Logic.resolve(truth, log);
    log.forEach(function (m) { (plan[m.boxId] = plan[m.boxId] || []).push([m.r, m.c]); });
  }
  /** 用完道具後的共同收尾：記錄、重畫、判斷輸贏。 */
  function afterBoost() {
    adoptState();
    if (Logic.countCells(state.grid) === 0) { finishCarry(); return; }
    lost = Logic.clogged(state);
    render();
    if (lost) showLose();
  }

  function openAir(r, c) {
    if (!airMap) return;
    var h = state.grid.length, w = state.grid[0].length;
    var stack = [];
    function add(rr, cc) {
      if (rr < 0 || cc < 0 || rr >= h || cc >= w || airMap[rr * w + cc] || state.grid[rr][cc]) return;
      airMap[rr * w + cc] = 1;
      stack.push(rr, cc);
    }
    if (r === 0 || c === 0 || r === h - 1 || c === w - 1 || airMap[(r - 1) * w + c] || airMap[(r + 1) * w + c] || airMap[r * w + c - 1] || airMap[r * w + c + 1]) add(r, c);
    while (stack.length) {
      var cc2 = stack.pop(), rr2 = stack.pop();
      add(rr2 + 1, cc2); add(rr2 - 1, cc2); add(rr2, cc2 + 1); add(rr2, cc2 - 1);
    }
  }
  function ensureAir() {
    if (airMap) return;
    var h = state.grid.length, w = state.grid[0].length;
    airMap = new Uint8Array(h * w);
    for (var r = 0; r < h; r++) for (var c = 0; c < w; c++) {
      if ((r === 0 || c === 0 || r === h - 1 || c === w - 1) && !state.grid[r][c]) openAir(r, c);
    }
  }
  function cellOpen(r, c) {
    var h = state.grid.length, w = state.grid[0].length;
    var touch = r === 0 || c === 0 || r === h - 1 || c === w - 1 || airMap[(r - 1) * w + c] || airMap[(r + 1) * w + c] || airMap[r * w + c - 1] || airMap[r * w + c + 1];
    return !!touch && !Logic.crateCovering(state.crates, r, c);
  }

  /** 收掉所有路上的倉鼠，盤面直接到位。道具、過關、保險機制共用。 */
  function flushFlights() {
    var busy = carryActive || flights.length || planLeft();
    stopCarry();
    var nest = document.getElementById('ham-nest');
    if (nest) nest.classList.remove('is-run');
    if (busy) jumpToTruth();
  }
  function stopCarry() {
    carryActive = false;
    busyAnim = false;
    flights = [];
    slotFlying = [];
    slotSpawnAt = [];
    reserved = null;
    if (carryRaf) cancelAnimationFrame(carryRaf);
    carryRaf = 0;
    clearTimeout(carryTimer);
    carryTimer = null;
    var host = document.getElementById('ham-swarm');
    if (host) host.innerHTML = '';
    airMap = null;
  }
  function ensureReserved() {
    if (reserved) return;
    reserved = state.grid.map(function (row) { return row.map(function () { return 0; }); });
    slotFlying = state.slots.map(function () { return 0; });
    slotSpawnAt = state.slots.map(function () { return 0; });
  }
  function syncSlotCarry() {
    while (slotFlying.length < state.slots.length) slotFlying.push(0);
    while (slotSpawnAt.length < state.slots.length) slotSpawnAt.push(0);
  }
  // 版面座標一次量好存起來。以前每派一隻倉鼠就重量好幾次，手機上會一直強迫重排版面而卡頓。
  function geom() {
    if (geo) return geo;
    var host = document.getElementById('ham-swarm').getBoundingClientRect();
    var board = document.getElementById('ham-board');
    var h = state.grid.length, w = state.grid[0].length;
    var a = board.children[0].getBoundingClientRect();
    var z = board.children[h * w - 1].getBoundingClientRect();
    var b = board.getBoundingClientRect();
    function mid(rect) { return { x: rect.left + rect.width / 2 - host.left, y: rect.top + rect.height / 2 - host.top }; }
    geo = {
      a: mid(a),
      dx: w > 1 ? (z.left - a.left) / (w - 1) : a.width,
      dy: h > 1 ? (z.top - a.top) / (h - 1) : a.height,
      left: b.left - host.left, right: b.right - host.left, top: b.top - host.top, bottom: b.bottom - host.top,
      slots: [].map.call(document.getElementById('ham-slots').querySelectorAll('.ham-slot'), function (el) {
        var r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2 - host.left, y: r.top - host.top + 2 };
      }),
      holes: [].map.call(document.querySelectorAll('#ham-nest .ham-hole'), function (el) { return mid(el.getBoundingClientRect()); })
    };
    return geo;
  }
  function dropGeo() { geo = null; }
  var linkResizeFrame = 0;
  function redrawLinksAfterResize() {
    if (linkResizeFrame) return;
    linkResizeFrame = requestAnimationFrame(function () {
      linkResizeFrame = 0;
      if (playMounted && state && document.getElementById('ham-slots')) paintLinks();
    });
  }
  window.addEventListener('resize', dropGeo);
  window.addEventListener('resize', redrawLinksAfterResize);
  window.addEventListener('orientationchange', redrawLinksAfterResize);
  window.addEventListener('orientationchange', dropGeo);
  window.addEventListener('scroll', dropGeo, true);
  function cellPoint(r, c) {
    var g = geom();
    return { x: g.a.x + c * g.dx, y: g.a.y + r * g.dy };
  }
  function slotPoint(index) {
    return geom().slots[index] || { x: 0, y: 0 };
  }
  function walkPoint(r, c) {
    var g = geom();
    var p = cellPoint(r, c);
    if (r === state.grid.length) p.y = g.bottom + 6;
    if (r === -1) p.y = g.top - 6;
    if (c === -1) p.x = g.left - 6;
    if (c === state.grid[0].length) p.x = g.right + 6;
    return p;
  }
  /** 從洞口沿著外圈與空格走到目標格旁邊（盤面外多包一圈走道）。回傳由外往內的路徑。 */
  function findWalkPath(startCol, tr, tc) {
    var h = state.grid.length, w = state.grid[0].length, W = w + 2, H = h + 2;
    var prev = new Int32Array(W * H).fill(-1);
    var q = new Int32Array(W * H);
    var head = 0, tail = 0;
    var target = (tr + 1) * W + tc + 1;
    var start = (h + 1) * W + Math.max(0, Math.min(w - 1, startCol)) + 1;
    prev[start] = start;
    q[tail++] = start;
    var end = -1;
    while (head < tail && end < 0) {
      var at = q[head++];
      var y = (at / W) | 0, x = at - y * W;
      for (var d = 0; d < 4; d++) {
        var ny = y + (d === 0 ? -1 : d === 1 ? 1 : 0), nx = x + (d === 2 ? -1 : d === 3 ? 1 : 0);
        if (ny < 0 || nx < 0 || ny >= H || nx >= W) continue;
        var to = ny * W + nx;
        if (to === target) { end = at; break; }
        if (prev[to] >= 0) continue;
        if (ny > 0 && nx > 0 && ny <= h && nx <= w && state.grid[ny - 1][nx - 1]) continue;
        prev[to] = at;
        q[tail++] = to;
      }
    }
    if (end < 0) return [[h, Math.max(0, Math.min(w - 1, startCol))]];
    var path = [];
    for (var n = end; ; n = prev[n]) {
      path.push([((n / W) | 0) - 1, n % W - 1]);
      if (prev[n] === n) break;
    }
    return path.reverse();
  }
  function curvePoints(cells, from, to, jitter) {
    var pts = [from];
    cells.forEach(function (cell) { pts.push(walkPoint(cell[0], cell[1])); });
    pts.push(to);
    if (pts.length < 2) return [from, to];
    var sampled = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i];
      var b = pts[i + 1];
      var mx = (a.x + b.x) / 2 + jitter;
      var my = (a.y + b.y) / 2 - Math.abs(jitter) * 0.4;
      for (var s = 0; s < 4; s++) {
        var t = s / 4;
        var u = 1 - t;
        sampled.push({
          x: u * u * a.x + 2 * u * t * mx + t * t * b.x,
          y: u * u * a.y + 2 * u * t * my + t * t * b.y
        });
      }
    }
    sampled.push(pts[pts.length - 1]);
    return sampled;
  }
  /** 順便把每一點的累計距離存起來，之後每一幀不用重算整條路。 */
  function pathLength(pts) {
    if (pts.acc) return pts.acc[pts.length - 1] || 0;
    pts.acc = [0];
    for (var i = 1; i < pts.length; i++) pts.acc[i] = pts.acc[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    return pts.acc[pts.length - 1] || 0;
  }
  function holePoint(refPt) {
    var holes = geom().holes;
    if (!holes.length) return { x: (geom().left + geom().right) / 2, y: geom().bottom + 16 };
    var best = holes[0];
    holes.forEach(function (pt) {
      if (refPt && Math.hypot(pt.x - refPt.x, pt.y - refPt.y) < Math.hypot(best.x - refPt.x, best.y - refPt.y)) best = pt;
    });
    return best;
  }
  function tripMs(pts) {
    var dist = pathLength(pts);
    // 大盤面加速奔跑，讓 20-50+ 大箱連續流暢清空。
    var spd = (state && state.grid && state.grid.length >= 20) ? 310 : 230;
    var baseMs = Math.max(260, Math.round((dist / spd) * 1000));
    return Math.max(120, Math.round(baseMs / speedScale()));
  }
  function pointOn(pts, t, hint) {
    if (t <= 0) return pts[0];
    if (t >= 1) return pts[pts.length - 1];
    var want = pathLength(pts) * t;
    var i = Math.max(1, (hint && hint.seg) || 1);
    while (i < pts.length - 1 && pts.acc[i] < want) i += 1;
    if (hint) hint.seg = i;
    var seg = pts.acc[i] - pts.acc[i - 1];
    var u = seg ? (want - pts.acc[i - 1]) / seg : 1;
    return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * u, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * u };
  }
  var HAS_TRANSLATE = 'translate' in document.documentElement.style;
  function moveRunner(el, pt) {
    // v25.11.4 iPad perf: GPU-composited translate3d keeps carry flights off the paint path on large Retina screens.
    el.style.transform = 'translate3d(' + pt.x.toFixed(1) + 'px, ' + pt.y.toFixed(1) + 'px, 0)';
    el.style.webkitTransform = el.style.transform;
  }
  // Visual only: mark a slot while hamsters from its own box are still carrying.
  function markEatingSlots() {
    var slots = document.getElementById('ham-slots');
    if (!slots || !state) return;
    for (var i = 0; i < state.slots.length; i++) {
      var el = slots.children[i], slot = state.slots[i];
      if (el && el.classList && el.classList.contains('ham-slot')) el.classList.toggle('is-eating', !!(slot && carryActive && flights.some(function (f) { return f && f.boxId === slot.boxId; })));
    }
  }
  function paintCarrySlot(index) {
    var slots = document.getElementById('ham-slots');
    var el = slots && slots.children[index];
    var slot = state.slots[index];
    if (!el) return;
    if (!slot) {
      el.className = 'ham-slot' + (index >= 5 ? ' is-extra' : '');
      el.innerHTML = '';
      el.removeAttribute('data-c');
      el.style.background = '';
      return;
    }
    var linkDone = (slot.n <= 0 && slot.slotLinkGroup != null);
    var waiting = (slot.n > 0) && !hasPlan(slot);
    var sLinkCls = ''; if (slot && slot.slotLinkGroup != null) { sLinkCls = ' is-slot-linked'; var prevS = state.slots[index - 1], nextS = state.slots[index + 1]; if (prevS && prevS.slotLinkGroup === slot.slotLinkGroup) sLinkCls += ' is-link-prev'; if (nextS && nextS.slotLinkGroup === slot.slotLinkGroup) sLinkCls += ' is-link-next'; }
    el.className = 'ham-slot is-busy' + (linkDone ? ' is-link-done' : '') + sLinkCls + (waiting ? ' is-clog is-shake' : '') + (index >= 5 ? ' is-extra' : '');
    el.innerHTML = chip(slot);
    paintTone(el, slot.c, level().palette);
  }
  function paintCarryCell(r, c) {
    var board = document.getElementById('ham-board');
    var el = board && board.children[r * state.grid[0].length + c];
    if (!el) return;
    var cell = state.grid[r][c];
    var ghost = level().grid[r][c];
    el.className = 'ham-cell' + (cell ? '' : ' is-ghost');
    el.setAttribute('data-c', String(cell || ghost));
    if (cell) paintTone(el, cell, level().palette);
    else {
      el.style.background = '';
      el.style.removeProperty('--ham-base');
    }
    if (cell) decorateCell(el, decoPlan(level()), r, c, level().grid[r][c]);
    if (cell && reserved && reserved[r][c]) el.classList.add('is-reserved');
    var kCell2 = cell ? keyAtCell(r, c) : null;
    if (kCell2 && !keyCoveredByCrate(r, c)) {
      el.classList.add('has-key');
      var tileHex2 = softenHex((level().palette && level().palette[cell]) || '#FFD43B');
      el.innerHTML = boardKeyHtml(tileHex2, 'c' + r + '_' + c);
    } else el.innerHTML = '';
    if (cell && state.giftCell && !state.giftCollected && state.giftCell.r === r && state.giftCell.c === c) {
      el.classList.add('has-gift');
      el.innerHTML += '<i class="ham-gift-mark" aria-hidden="true">' + giftTileSvg() + '</i>';
    }
    var crate = Logic.crateCovering && Logic.crateCovering(state.crates, r, c);
    if (crate && cell) {
      el.classList.add('is-crated');
      if (crate.kind === 'choco') el.classList.add('is-choco');
      if (r === crate.r && c === crate.c) el.innerHTML = '<b class="ham-crate-num">' + crate.n + '</b>';
    }
  }
  var liveBits = 0;
  function burstBits(r, c, hex) {
    var host = document.getElementById('ham-swarm');
    if (!host || liveBits > 36) return; // v25.11.4 iPad perf: counter instead of querySelectorAll on every bite
    var pt = cellPoint(r, c);
    var bitN = (state && state.grid[0].length >= 26) ? 3 : 6;
    for (var i = 0; i < bitN; i++) {
      var bit = document.createElement('i');
      bit.className = 'ham-bit';
      bit.style.left = pt.x + 'px';
      bit.style.top = pt.y + 'px';
      bit.style.background = hex;
      bit.style.setProperty('--dx', ((i % 3) - 1) * 10 + 'px');
      bit.style.setProperty('--dy', (i < 3 ? -12 : 10) + 'px');
      host.appendChild(bit);
      liveBits += 1;
      setTimeout(function (node) { return function () { liveBits = Math.max(0, liveBits - 1); if (node.parentNode) node.parentNode.removeChild(node); }; }(bit), 400);
    }
  }
  function spawnHamster(index, cell, now) {
    ensureSlotBoxIds();
    var slot = state.slots[index];
    if (!slot || slot.n <= 0) return;
    // Colony Flow decoupled state: decrement slot.n IMMEDIATELY on dispatch so a slot can NEVER be stranded!
    slot.n -= 1;
    var hex = softenHex((level().palette && level().palette[slot.c]) || '#e8a15a');
    reserved[cell[0]][cell[1]] = 1;
    slotFlying[index] = (slotFlying[index] || 0) + 1;
    slotSpawnAt[index] = now;
    var host = document.getElementById('ham-swarm');
    var el = document.createElement('span');
    el.className = 'ham-runner is-run';
    el.innerHTML = petSvg(hex);
    var going = document.createElement('i');
    going.className = 'ham-mini is-go';
    going.style.background = foodTone((level().palette && level().palette[slot.c]) || '#e8a15a');
    el.appendChild(going);
    var g = geom();
    var cellPx = g.dx;
    var size = Math.max(26, Math.min(34, cellPx * 2.1));
    el.style.width = size + 'px';
    el.style.height = Math.round(size * 0.88) + 'px';
    var from = slotPoint(index);
    var to = cellPoint(cell[0], cell[1]);
    var straightUp = { x: from.x, y: g.bottom + 6 };
    var walk = findWalkPath(Math.round((from.x - g.a.x) / Math.max(1, g.dx)), cell[0], cell[1]);
    var pts = [from, straightUp].concat(curvePoints(walk, straightUp, to, 0).slice(1));
    el.style.left = '0'; el.style.top = '0'; // v25.11.4: position via translate3d in moveRunner
    moveRunner(el, from);
    host.appendChild(el);
    flights.push({
      id: ++flightSeq,
      boxId: slot.boxId,
      slot: index,
      color: slot.c,
      r: cell[0],
      c: cell[1],
      hex: hex,
      phase: 'out',
      bitten: false,
      pts: pts,
      t0: performance.now(),
      dur: tripMs(pts),
      el: el
    });
    if (slot.n <= 0) {
      releaseFinishedGameSlots();
    }
    paintCarryCell(cell[0], cell[1]);
    paintCarrySlot(index);
    markEatingSlots();
  }

  function releaseFinishedGameSlots() {
    if (!state || !state.slots) return [];
    var released = [];
    for (var i = 0; i < state.slots.length; i++) {
      var sl = state.slots[i];
      if (!sl || sl.n > 0) continue;
      if (sl.slotLinkGroup == null) {
        state.slots[i] = null;
        released.push(i);
      } else {
        var gid = sl.slotLinkGroup;
        var allDone = true;
        var idxs = [];
        for (var j = 0; j < state.slots.length; j++) {
          var sj = state.slots[j];
          if (sj && sj.slotLinkGroup === gid) {
            idxs.push(j);
            if (sj.n > 0) allDone = false;
          }
        }
        if (allDone && idxs.length) {
          for (var k = 0; k < idxs.length; k++) {
            state.slots[idxs[k]] = null;
            released.push(idxs[k]);
          }
        }
      }
    }
    if (released.length) {
      slotPopSound();
      var slotsHost = document.getElementById('ham-slots');
      released.forEach(function (idx) {
        paintCarrySlot(idx);
        var popEl = slotsHost && slotsHost.children[idx];
        if (popEl) popEl.classList.add('is-pop');
      });
    }
    if (released.length) paintLinks();
    return released;
  }

  // v25.11.1：Colony Flow! 風格 3D 直立鑰匙（尖端朝下、立在目標格中心上方）
  function boardKeyHtml(hex, uid) {
    return '<i class="ham-key" aria-hidden="true"><b class="ham-key-shadow"></b><span class="ham-key-tilt"><span class="ham-key-spin">' + keySvg(hex, uid) + '</span></span></i>';
  }
  function keyCoveredByCrate(r, c) {
    return !!(state && state.crates && Logic.crateCovering && Logic.crateCovering(state.crates, r, c));
  }
  function keyAtCell(r, c) {
    var list = (state.keys && state.keys.length) ? state.keys : (state.key ? [state.key] : null);
    if (!list) return null;
    for (var i = 0; i < list.length; i++) {
      if (list[i] && !list[i].got && list[i].r === r && list[i].c === c) return list[i];
    }
    return null;
  }
  function biteCell(flight) {
    if (!flight || flight.bitten) return;
    flight.bitten = true;
    var r = flight.r;
    var c = flight.c;
    var prevPkgOpen = state.crates ? state.crates.map(function (k) { return k.n > 0; }) : null;
    if (state.grid[r][c]) {
      var clearedCol = state.grid[r][c];
      state.grid[r][c] = 0;
      collectGiftTile(r, c);
      var unlockedKeys2 = Logic.noteClear(state, r, c);
      openKeyLocks(unlockedKeys2);
      openAir(r, c);
      tickCountsAndRepaint(r, c, clearedCol);
    }
    if (prevPkgOpen && state.crates) {
      state.crates.forEach(function (k, ki) {
        if (prevPkgOpen[ki] && k.n <= 0) {
          popSound();
          var boardEl = document.getElementById('ham-board');
          var pkgEl = boardEl && boardEl.querySelector('.ham-crate-box[data-crate-idx="' + ki + '"]');
          if (pkgEl) {
            pkgEl.classList.add('is-bursting');
            setTimeout(function (n) { return function () { if (n.parentNode) n.parentNode.removeChild(n); }; }(pkgEl), 360);
          }
        }
      });
    }
    biteSound();
    if (reserved && reserved[r]) reserved[r][c] = 0;
    burstBits(r, c, flight.hex);
    paintCarryCell(r, c);
    if (state.crates) {
      state.crates.forEach(function (crate, ci) {
        if (crate.n <= 0 && prevPkgOpen[ci]) {
          for (var rr = crate.r; rr < crate.r + crate.h; rr++) {
            for (var cc = crate.c; cc < crate.c + crate.w; cc++) paintCarryCell(rr, cc);
          }
        }
      });
      paintCrateOverlays();
    }
    buzz();
    flight.phase = 'back';
    if (flight.el) {
      flight.el.classList.add('is-back');
      var mini = document.createElement('i');
      mini.className = 'ham-mini';
      mini.style.background = foodTone((level().palette && level().palette[flight.color]) || flight.hex);
      flight.el.appendChild(mini);
    }
    var from = cellPoint(r, c);
    var to = holePoint(from);
    var walk = findWalkPath(Math.round((to.x - geom().a.x) / Math.max(1, geom().dx)), r, c).reverse();
    var pts = curvePoints(walk, from, to, 0);
    flight.pts = pts;
    flight.t0 = performance.now();
    flight.seg = 0;
    flight.dur = tripMs(pts);
  }
  function landHamster(flight) {
    if (flight.el && flight.el.parentNode) flight.el.parentNode.removeChild(flight.el);
    var found = findSlotByBoxId(flight.boxId);
    if (found) {
      var idx = found.index;
      var slot = found.slot;
      slotFlying[idx] = Math.max(0, (slotFlying[idx] || 1) - 1);
      // Note: current flight is about to be spliced right after landHamster, so remaining flights = flightsByBoxId - 1
      var remainingF = Math.max(0, flightsByBoxId(slot.boxId) - 1);
      if (slot.n <= 0 && remainingF === 0) {
        releaseFinishedGameSlots();
      }
      paintCarrySlot(idx);
      markEatingSlots();
      var slotsEl = document.getElementById('ham-slots');
      var el = slotsEl && slotsEl.children[idx];
      if (el) el.classList.add(state.slots[idx] ? 'is-catch' : 'is-pop');
    }
  }
  /** 這一箱下一隻可以派去哪：照計畫找第一個畫面上已經露出來的格子。 */
  function canSpawn(index) {
    var slot = state.slots[index];
    if (!slot || slot.n <= 0 || !hasPlan(slot)) return -1;
    if (flightsByBoxId(slot.boxId) >= streamCapFor(slot)) return -1;
    var list = plan[slot.boxId];
    for (var i = 0; i < list.length; i++) if (cellOpen(list[i][0], list[i][1])) return i;
    return -1;
  }

  function tickCarry() {
    if (!carryActive || !state) return;
    maybeVictoryFinale();
    // Unified monotonic clock: performance.now() everywhere (never mix rAF timestamp on iOS Safari!)
    var now = performance.now();
    ensureSlotBoxIds();
    ensureReserved();
    ensureAir();
    var spawned = false;
    var waitingGap = false;
    var spawnOrder = state.slots.map(function (sl, idx) { return { sl: sl, idx: idx }; })
      .filter(function (x) { return x.sl && x.sl.n > 0; })
      .sort(function (a, b) { return a.sl.n - b.sl.n || (a.sl.boxId || 0) - (b.sl.boxId || 0); });
    for (var oi = 0; oi < spawnOrder.length; oi++) {
      var i = spawnOrder[oi].idx;
      var gap = spawnGap(spawnOrder[oi].sl);
      if (now < (slotSpawnAt[i] || 0) + gap) { waitingGap = true; continue; }
      var at = canSpawn(i);
      if (at >= 0) { spawnHamster(i, plan[state.slots[i].boxId].splice(at, 1)[0], now); spawned = true; }
    }
    for (var f = flights.length - 1; f >= 0; f--) {
      var flight = flights[f];
      if (!flight) { flights.splice(f, 1); continue; }
      try {
        var overdue = now - flight.t0 > Math.max(2800, (flight.dur || 0) * 3);
        var t = (now - flight.t0) / Math.max(1, flight.dur);
        var pt = pointOn(flight.pts, Math.min(1, Math.max(0, t)), flight);
        if (flight.el) moveRunner(flight.el, pt);
        if (t >= 1 || overdue) {
          if (flight.phase === 'out') biteCell(flight);
          else {
            landHamster(flight);
            flights.splice(f, 1);
          }
        }
      } catch (eFlight) {
        forceCompleteFlight(flight);
        flights.splice(f, 1);
      }
    }
    if (Logic.countCells(state.grid) === 0 && !won) {
      finishCarry();
      return;
    }
    // 沒有倉鼠在路上、也沒有下一隻可派 → 收工。finishCarry 會把畫面對齊規則結果，所以不可能停在半路。
    if (!flights.length && !spawned && !waitingGap) {
      stallTicks += 1;
      if (!planLeft() || stallTicks > 3) {
        finishCarry();
        return;
      }
    } else stallTicks = 0;
    carryRaf = requestAnimationFrame(tickCarry);
  }
  var stallTicks = 0;
  function startCarry() {
    stallTicks = 0;
    ensureReserved();
    syncSlotCarry();
    ensureAir();
    carryActive = true;
    busyAnim = true;
    maybeRush();
    paintSpeed();
    document.getElementById('ham-nest').classList.add('is-run');
    if (carryRaf) cancelAnimationFrame(carryRaf);
    carryRaf = requestAnimationFrame(tickCarry);
  }
  var SPEED2X_CHARGES_KEY = 'puzzle10:hamster-speed2x-charges';
  var SPEED2X_PREF_KEY = 'puzzle10:hamster-speed2x-pref';
  var levelSpeed2xUnlocked = false;
  function getSpeed2xCharges() { try { return Math.max(0, parseInt(localStorage.getItem(SPEED2X_CHARGES_KEY) || '0', 10) || 0); } catch (e) { return 0; } }
  function setSpeed2xCharges(n) { try { localStorage.setItem(SPEED2X_CHARGES_KEY, String(Math.max(0, Math.floor(n || 0)))); } catch (e) {} }
  function currentStreak() { try { return (window.Economy && Economy.getState().winStreak) || 0; } catch (e) { return 0; } }
  function speed2xUnlocked() { return currentStreak() >= 1 || levelSpeed2xUnlocked; }
  function syncSpeedForLevel() {
    levelSpeed2xUnlocked = false;
    if (currentStreak() >= 1) {
      var pref = '2';
      try { pref = localStorage.getItem(SPEED2X_PREF_KEY) || '2'; } catch (e) {}
      speed = pref === '1' ? 1 : 2;
    } else speed = 1;
  }
  function openSpeedLock() {
    var charges = getSpeed2xCharges();
    if (charges > 0) {
      setSpeed2xCharges(charges - 1);
      levelSpeed2xUnlocked = true;
      speed = 2;
      paintSpeed();
      toast(L({ 'zh-TW': '本關 2× 加速已啟用（剩餘 ' + (charges - 1) + ' 次）', 'zh-CN': '本关 2× 加速已启用（剩余 ' + (charges - 1) + ' 次）', en: '2× Speed active (' + (charges - 1) + ' left)', ja: '2倍速オン（残り ' + (charges - 1) + ' 回）', ko: '2배속 활성화 (남은 ' + (charges - 1) + '회)' }));
      return;
    }
    modal(L({ 'zh-TW': '2× 加速', 'zh-CN': '2× 加速', en: '2× Speed', ja: '2× スピード', ko: '2× 가속' }),
      '<p class="ham-speed-lock-msg">' + L({ 'zh-TW': '連勝期間免費發光啟用 2× 加速！目前加速券：' + charges + ' 次', 'zh-CN': '连胜期间免费发光启用 2× 加速！当前加速券：' + charges + ' 次', en: 'Free glowing 2× during any win streak! Passes owned: ' + charges, ja: '連勝中は無料で 2× 解放！所持回数：' + charges + ' 回', ko: '연승 중 무료 2× 가속! 보유 횟수: ' + charges + '회' }) + '</p>', [
      { label: L({ 'zh-TW': '看廣告本關免費 2×（模擬）', 'zh-CN': '看广告本关免费 2×（模拟）', en: 'Watch ad: 1 round free (sim)', ja: '広告で1回無料 2×（模擬）', ko: '광고 보고 1판 무료 2× (시뮬)' }), primary: true, onClick: function () {
        closeModal();
        playRewarded({ placement: 'speed2x', onReward: function () { levelSpeed2xUnlocked = true; speed = 2; paintSpeed(); toast(t('speedFast')); } });
      } },
      { label: L({ 'zh-TW': '$0.99 購買 10 次加速（模擬）', 'zh-CN': '$0.99 购买 10 次加速（模拟）', en: '$0.99 Buy 10× 2× Speed (sim)', ja: '$0.99 で 10 回購入（模擬）', ko: '$0.99 10회 가속 구매 (시뮬)' }), onClick: function () {
        var nowC = getSpeed2xCharges() + 10;
        setSpeed2xCharges(nowC - 1);
        levelSpeed2xUnlocked = true;
        speed = 2;
        closeModal();
        paintSpeed();
        toast(L({ 'zh-TW': '已購買 10 次 2× 加速並啟用（剩餘 ' + (nowC - 1) + ' 次）', 'zh-CN': '已购买 10 次 2× 加速并启用（剩余 ' + (nowC - 1) + ' 次）', en: 'Bought 10× 2× Speed! (' + (nowC - 1) + ' left)', ja: '2× 加速×10購入＆オン（残り ' + (nowC - 1) + ' 回）', ko: '2× 가속 10회 구매 완료! (남은 ' + (nowC - 1) + '회)' }));
      } },
      { label: t('close'), onClick: closeModal }
    ]);
  }
  function paintSpeed() {
    var btn = document.getElementById('ham-speed');
    var appEl = document.querySelector('.ham-app');
    var unlocked = speed2xUnlocked();
    if (!unlocked && speed === 2) speed = 1;
    btn.classList.toggle('is-locked', !unlocked);
    btn.classList.toggle('is-streak-glow', unlocked);
    btn.classList.toggle('is-on', speed === 2);
    btn.classList.toggle('is-rush', rushing);
    btn.setAttribute('aria-pressed', speed === 2 ? 'true' : 'false');
    btn.setAttribute('aria-label', t('speedToggle'));
    btn.textContent = rushing ? '' : '2x';
    if (appEl) appEl.style.setProperty('--ham-beat', paceMs() + 'ms');
  }
  function maybeRush() {
    if (!truth || Logic.countCells(state.grid) === 0) return;
    if (Logic.queuesEmpty(truth) || Logic.countCells(truth.grid) === 0) rushing = true;
  }
  // 必勝加速掃場：truth 已經清空、畫面還在播剩下的搬運 → 加速 + 同步慶祝小倉鼠。
  function maybeVictoryFinale() {
    if (victoryFinale || !truth || !state || won) return;
    if (Logic.countCells(truth.grid) !== 0) return;
    if (Logic.countCells(state.grid) === 0) return;
    victoryFinale = true;
    // 已經在路上的倉鼠也一起加速：把剩餘路程按比例縮短。
    var now = performance.now();
    flights.forEach(function (f) {
      if (!f || !f.dur) return;
      var prog = Math.min(1, Math.max(0, (now - f.t0) / f.dur));
      var nd = Math.max(60, f.dur / 2.2);
      f.dur = nd;
      f.t0 = now - prog * nd;
    });
    paintSpeed();
    showVictoryFinaleCheer();
  }
  function showVictoryFinaleCheer() {
    try {
      if (document.getElementById('ham-victory-rush')) return;
      var ov = document.createElement('div');
      ov.id = 'ham-victory-rush';
      ov.className = 'ham-victory-rush';
      ov.setAttribute('aria-hidden', 'true');
      ov.innerHTML =
        '<div class="ham-win-stage1-actor">' +
          '<div class="ham-mascot-body is-dancing">' +
            '<img class="ham-cheer-face" src="assets/hamster-win-cheeks.webp" alt="">' +
            '<i class="ham-happy-eye is-left" aria-hidden="true"></i>' +
            '<i class="ham-happy-eye is-right" aria-hidden="true"></i>' +
            '<i class="ham-happy-mouth" aria-hidden="true"></i>' +
            '<i class="ham-cheer-spark is-a">✦</i>' +
            '<i class="ham-cheer-spark is-b">★</i>' +
            '<i class="ham-cheer-spark is-c">✦</i>' +
          '</div>' +
          winHearts() +
        '</div>';
      document.body.appendChild(ov);
      requestAnimationFrame(function () { ov.classList.add('is-in'); });
    } catch (e) {}
  }
  function hideVictoryFinaleCheer() {
    victoryFinale = false;
    var ov = document.getElementById('ham-victory-rush');
    if (ov) ov.remove();
  }
  function finishCarry() {
    var finaleShown = victoryFinale;
    flushFlights();
    markEatingSlots();
    rushing = false;
    hideVictoryFinaleCheer();
    try { if (window.HamsterAchievements && state) window.HamsterAchievements.sample(truth || state); } catch (eAchS2) {} /* achievements-hook */
    if (Logic.countCells(state.grid) === 0) {
      for (var si0 = 0; si0 < state.slots.length; si0++) state.slots[si0] = null;
      pendingBoost = null;
      won = true;
      try { render(); } catch (eRender) {}
      try { closeModal(); closeBoostConfirm(); if (finaleShown) { showWin(); } else { playStage1WinCheer(function () { if (!playMounted) return; try { showWin(); } catch (eW2) { console.error(eW2); } }); } } catch (eWin) {
        try {
          modal('Level ' + level().id + ' · 過關!', '<div class="ham-win-banner-clear">' + t('nextLevel') + '</div>', [
            { label: t('nextLevel'), primary: true, onClick: function () { goNextLevel(); } }
          ]);
          var hw = document.getElementById('ham-modal'); if (hw) hw.classList.add('is-win');
        } catch (eWin2) {}
      }
      return;
    }
    lost = Logic.clogged(state);
    render();
    pendingBoost = null;
    if (lost) showLose();
  }
  function runCarry() {
    startCarry();
  }
  function boxReachable(box) {
    if (!box) return false;
    if (box.hidden) return true;
    return !!Logic.pickCarryCell(state.grid, box.c, state.crates, null);
  }
  function columnReachable(index) {
    var col = state.columns[index];
    if (!col || !col[0]) return false;
    if (boxReachable(col[0])) return true;
    if (col[0].link === 'v' && col[1] && boxReachable(col[1])) return true;
    var mates = Logic.linkMates ? Logic.linkMates(col[0]) : (typeof col[0].link === 'number' ? [col[0].link] : []);
    for (var i = 0; i < mates.length; i++) {
      var mate = state.columns[mates[i]];
      if (mate && mate[0] && boxReachable(mate[0])) return true;
    }
    return false;
  }

  // v25.9.0: Preload lightweight Stage-1 victory hamster WebP (37KB) so it renders in 0ms on win
  var WIN_HAMSTER_SRC = 'assets/hamster-win-cheeks.webp?v=25.11.12-cb9b3a6';
  var _preloadedWinHamster = null;
  function preloadWinHamster() {
    if (_preloadedWinHamster) return;
    try {
      var im = new Image();
      im.decoding = 'async';
      im.src = WIN_HAMSTER_SRC;
      if (im.decode) im.decode().catch(function () {});
      _preloadedWinHamster = im;
    } catch (e) {}
  }
  preloadWinHamster();

  function soundOn() { return !window.Feel || Feel.read().sound; }
  // v25.11.7: same storage keys as Home Settings (single source of truth)
  function musicOn() { if (window.HamsterBGM && window.HamsterBGM.isMusicOn) return !!window.HamsterBGM.isMusicOn(); try { return localStorage.getItem('puzzle10:hamster-music') !== '0'; } catch (e) { return true; } }
  function largeTextOn() { try { return localStorage.getItem('puzzle10:hamster-large-text') === '1'; } catch (e) { return false; } }
  function setLargeTextPref(on) {
    if (window.HamsterLobby && window.HamsterLobby.setLargeText) { window.HamsterLobby.setLargeText(!!on); return; }
    try { localStorage.setItem('puzzle10:hamster-large-text', on ? '1' : '0'); } catch (e) {}
    document.body.classList.toggle('ham-large-text', !!on);
  }
  function vibrateOn() { return !window.Feel || Feel.read().vibrate; }
  var audioPrimed = false;
  function getSharedAudioCtx() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    var c = window.__hamsterAudioCtx;
    if (!c || c.state === 'closed') {
      c = new AC();
      window.__hamsterAudioCtx = c;
      audioPrimed = false;
    }
    if (c.state === 'suspended' || c.state === 'interrupted') {
      try { var pr = c.resume(); if (pr && pr.catch) pr.catch(function () {}); } catch (eR) {}
    }
    return c;
  }
  function unlockAudio() {
    try {
      var c = getSharedAudioCtx();
      if (!c) return;
      if (_winSfxRaw && !_winSfxBuf) decodeWinSfx(); // v25.11.4: decode win SFX once the shared context is unlocked
      if (!audioPrimed) {
        audioPrimed = true;
        try {
          var buf = c.createBuffer(1, 1, 22050);
          var src = c.createBufferSource();
          src.buffer = buf;
          src.connect(c.destination);
          src.start(0);
        } catch (ePrime) {}
      }
    } catch (e) {}
  }
  document.addEventListener('pointerdown', unlockAudio, { passive: true });
  document.addEventListener('touchstart', unlockAudio, { passive: true });
  document.addEventListener('click', unlockAudio, { passive: true });
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && window.__hamsterAudioCtx) unlockAudio();
  });
  window.addEventListener('pageshow', function () {
    if (window.__hamsterAudioCtx) unlockAudio();
  });
  var lastBuzzAt = 0;
  function buzz() {
    var nowB = performance.now();
    if (nowB - lastBuzzAt < 70) return;
    lastBuzzAt = nowB;
    if (window.Feel && !Feel.read().vibrate) return;
    try { navigator.vibrate?.(8); } catch (e) {}
  }
  function popSound() {
    if (!soundOn()) return;
    try {
      var c = getSharedAudioCtx();
      if (!c) return;
      var now = Math.max(c.currentTime, 0);
      var o = c.createOscillator();
      var g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(340, now);
      o.frequency.exponentialRampToValueAtTime(240, now + 0.075);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.085, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
      o.connect(g);
      g.connect(c.destination);
      o.start(now);
      o.stop(now + 0.095);
    } catch (e) {}
  }

  var biteCombo = 0;
  var lastBiteAt = 0;
  // v25.9.0: Healing ASMR low-mid pentatonic scale (220Hz–660Hz), zero sharp high frequencies
  var PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 19, 16, 14, 12, 14, 16];
  function audioCtxReady() {
    return getSharedAudioCtx();
  }
  function tapSound() {
    if (!soundOn()) return;
    try {
      var c = audioCtxReady();
      if (!c) return;
      var now = c.currentTime;
      // Soft rounded wooden bubble "bo" (240Hz -> 360Hz)
      var o = c.createOscillator();
      var g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(230, now);
      o.frequency.exponentialRampToValueAtTime(360, now + 0.042);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.13, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.062);
      o.connect(g);
      g.connect(c.destination);
      o.start(now);
      o.stop(now + 0.07);
    } catch (e) {}
  }
  function biteSound() {
    if (!soundOn()) return;
    try {
      var c = audioCtxReady();
      if (!c) return;
      var nowMs = performance.now();
      if (nowMs - lastBiteAt < 40) return; // 同一瞬間很多隻一起搬時只發一聲，避免爆音與卡頓
      if (nowMs - lastBiteAt < 520) biteCombo = Math.min(14, biteCombo + 1);
      else biteCombo = 0;
      lastBiteAt = nowMs;
      var semis = PENTA[biteCombo] || 0;
      var detune = 1 + ((Math.random() * 2.4 - 1.2) / 100);
      // Warm low-mid bubble/soft-marimba "bo-bo-bo-bo", strictly capped <= 660Hz
      var baseFreq = Math.min(620, 220 * Math.pow(2, semis / 12) * detune);
      var now = c.currentTime;
      var o = c.createOscillator();
      var g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(Math.max(180, baseFreq * 0.78), now);
      o.frequency.exponentialRampToValueAtTime(Math.min(660, baseFreq * 1.18), now + 0.046);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.16, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
      o.connect(g);
      g.connect(c.destination);
      o.start(now);
      o.stop(now + 0.105);
      // Warm sub-resonance (0.5x fundamental) for soft woodblock/marimba body
      var sub = c.createOscillator();
      var sg = c.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(Math.max(110, baseFreq * 0.5), now);
      sg.gain.setValueAtTime(0.0001, now);
      sg.gain.exponentialRampToValueAtTime(0.065, now + 0.009);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
      sub.connect(sg);
      sg.connect(c.destination);
      sub.start(now);
      sub.stop(now + 0.085);
    } catch (e) {}
  }
  function slotPopSound() {
    if (!soundOn()) return;
    try {
      var c = audioCtxReady();
      if (!c) return;
      var now = c.currentTime;
      // Gentle low-mid two-note bubble chime (392Hz -> 523.25Hz), cozy for bedtime
      [[392, 0], [523.25, 0.052]].forEach(function (note) {
        var o = c.createOscillator();
        var g = c.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(note[0] * 0.92, now + note[1]);
        o.frequency.exponentialRampToValueAtTime(note[0], now + note[1] + 0.032);
        g.gain.setValueAtTime(0.0001, now + note[1]);
        g.gain.exponentialRampToValueAtTime(0.11, now + note[1] + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, now + note[1] + 0.11);
        o.connect(g);
        g.connect(c.destination);
        o.start(now + note[1]);
        o.stop(now + note[1] + 0.12);
      });
    } catch (e) {}
  }

  function lvDual() { return !!level().dualNest; }
  function shakeLinked(index) {
    var cols = Logic.linkedCols ? Logic.linkedCols(state, index) : [index];
    var host = document.getElementById('ham-cols');
    cols.forEach(function (i) {
      var wrap = host && host.children[i];
      var btn = wrap && wrap.children[0];
      if (!btn) return;
      btn.classList.remove('is-shake');
      void btn.offsetWidth;
      btn.classList.add('is-shake');
    });
  }
  var lastColDownAt = 0;
  var lastColDownIdx = -1;
  // 已經把倉鼠全部派出（n <= 0）的槽位，即使路上的倉鼠還在飛，也立刻視為空槽。
  function releaseSpentSlots() {
    if (!state || !state.slots) return;
    if (Logic.releaseFinishedSlots) Logic.releaseFinishedSlots(state);
    for (var i = 0; i < state.slots.length; i++) {
      paintCarrySlot(i);
    }
  }
  function pulseLinkedBlockers(index) {
    var blockers = Logic.linkedBlockers ? Logic.linkedBlockers(state, index) : [];
    var host = document.getElementById('ham-cols');
    blockers.forEach(function (b) {
      var wrap = host && host.querySelector('.ham-col[data-col="' + b.col + '"]');
      var el = wrap && wrap.children[b.row];
      if (!el || !el.classList || !el.classList.contains('ham-box')) return;
      el.classList.remove('is-blocker-pulse');
      void el.offsetWidth;
      el.classList.add('is-blocker-pulse');
      setTimeout(function (node) { return function () { node.classList.remove('is-blocker-pulse'); }; }(el), 900);
    });
  }
  function onColumn(index) {
    if (won || lost) return;
    var top = state.columns[index] && state.columns[index][0];
    if (!top) return;
    if (Logic.columnLocked(state, index)) { toast(t('lockedCol')); return; }
    if (top.count > 0) { toast(t('countedWait', { n: top.count })); return; }
    releaseSpentSlots();
    if (Logic.groupReady && !Logic.groupReady(state, index)) {
      shakeLinked(index);
      // v25.5.1: no pulsing hint on blocker boxes
      // v25.5.0: keep gameplay clean without nagging linked-box text toast
      return;
    }
    if (Logic.linkNeed(state, index) > 1 && Logic.slotRoom(state) < Logic.linkNeed(state, index)) {
      shakeLinked(index);
      return;
    }
    var step = Logic.place(state, index);
    if (!step.ok) {
      shakeLinked(index);
      return;
    }
    if (!Logic.place(truth, index).ok) { // 理論上不會發生；真的發生就以畫面為準，絕不卡死
      flushFlights();
      truth = Logic.cloneState(state);
    }
    planMoves();
    try { if (window.HamsterAchievements && truth) window.HamsterAchievements.sample(truth); } catch (eAchS4) {} /* achievements-hook */
    clicks += 1;
    if (window.HamsterLobby && window.HamsterLobby.markPlayed) window.HamsterLobby.markPlayed();
    if (ftue && ftue.kind === 'lv1' && tutorialTaps < 2) {
      tutorialTaps += 1;
      beginFtueWatch(tutorialTaps === 1 ? 900 : 750);
    }
    if (window.Feel) Feel.tap();
    tapSound();
    buzz();
    rushing = false;
    renderSlots();
    paintColumns();
    maybeTutorial();
    startCarry();
  }
  function stars() {
    return usedBoost ? 2 : 3;
  }
  function clearCoinsFor(pace) {
    var rw = (window.ECONOMY_CONFIG && window.ECONOMY_CONFIG.hamsterRewards) || { easy: 3, normal: 3, hard: 6, super: 15 };
    return rw[pace] || rw.normal;
  }
  function showWin() {
    closeGuidedToolTip();
    if (!window._hamWinSfxPlayed) playWinVictorySfx(); window._hamWinSfxPlayed = false;
    var star = stars();
    var id = level().id;
    clearLevelFail(id);
    var first = !save.firstReward[id];
    var prev = save.done[id] && save.done[id].stars || 0;
    save.done[id] = { stars: Math.max(prev, star) };
    save.firstReward[id] = true;
    save.unlocked = Math.max(save.unlocked, id + 1);
    save.current = id + 1;
    if (id === 1) finishTutorial();
    Progress.save('hamster', save);
    writeMeta();
    try { if (window.HamsterLobby) { if (window.HamsterLobby.markPlayed) window.HamsterLobby.markPlayed(); window.HamsterLobby.noteClear(1); } } catch (eClear) {}
    try { if (window.HamsterPass && window.HamsterPass.onLevelWin) window.HamsterPass.onLevelWin((level() && level().pace) || 'normal'); } catch (ePass) {}
    var grant = { pay: { coins: 0 }, streak: (window.Economy && Economy.getState().winStreak) || 0 };
    try {
      var beforeCoins = Economy.getState().coins;
      var granted = Economy.grantLevel({ gameId: 'hamster', stars: star, first: first, uniqueCleared: Object.keys(save.done).length, totalLevels: LEVELS.length });
      if (granted) grant = granted;
      var gained = Economy.getState().coins - beforeCoins;
      if (gained > 0) Economy.spend(gained);
    } catch (eGrant) {}
    var paceTier = level().pace || 'normal';
    var totalCoins = first ? clearCoinsFor(paceTier) : 0; // v25.11.12-fix1: normal/breather 3, hard 6, super-hard 15; replay pays 0 (Claire 2026-12-31 09:34)
    var superHeartMins = (first && paceTier === 'super') ? 15 : 0; // v25.11.12-fix1: super-hard first clear grants 15m unlimited hearts (Claire 2026-12-31 09:39)
    try { if (superHeartMins > 0 && heartsApi() && heartsApi().grantUnlimited) heartsApi().grantUnlimited(superHeartMins); } catch (eSuperH) {}
    try { if (totalCoins > 0 && Economy.grantBonus) Economy.grantBonus(totalCoins); } catch (eBonus) {}
    var heartMins = 0;
    try {
      if (heartsApi() && heartsApi().noteWinStreak) heartMins = heartsApi().noteWinStreak(grant.streak || ((window.Economy && Economy.getState().winStreak) || 0)) || 0;
      var _stR = (grant.streak || ((window.Economy && Economy.getState().winStreak) || 0)); if (_stR >= 3 && _stR % 7 !== 0) { window.__hamPendingRatingPrompt = true; }
    } catch (eHeart) {}
    var drop = ''; // v14: removed 55% per-level free booster drop leak
    var food = '';
    try { food = foodName(level().name); } catch (eFood) { food = ''; }
    var lang = (I18n && I18n.lang) ? I18n.lang() : 'zh-TW';
    var clearWord = lang === 'en' ? 'Clear!' : lang === 'ja' ? 'クリア!' : lang === 'ko' ? '클리어!' : lang === 'zh-CN' ? '通关!' : '過關!';
    var adWord = lang === 'en' ? 'Watch ad ×2' : lang === 'ja' ? '広告 ×2' : lang === 'ko' ? '광고 ×2' : lang === 'zh-CN' ? '看广告 ×2' : '看廣告 ×2';
    var coinWord = t('coinUnit');
    var sm = { mult: 1, piggy: 0 };
    try { if (window.HamsterLobby && window.HamsterLobby.getStreakMeta) sm = window.HamsterLobby.getStreakMeta() || sm; } catch (eMeta) {}
    var streakWord = L({ 'zh-TW': '連勝', 'zh-CN': '连胜', en: 'Streak', ja: '連勝', ko: '연승' });
    var piggyWord = L({ 'zh-TW': '撲滿', 'zh-CN': '存钱罐', en: 'Piggy Bank', ja: '貯金箱', ko: '저금통' });
    var streakNow = (window.Economy && Economy.getState().winStreak) || grant.streak || 0;
    var piggyNow = Math.max(0, Math.min(500, Number(sm.piggy) || 0));
    var piggyBefore = Math.max(0, piggyNow - 15);
    var tierShort = paceTier === 'super'
      ? L({ 'zh-TW': '超難獎勵', 'zh-CN': '超难奖励', en: 'Super Bonus', ja: '超難関報酬', ko: '초고난도 보상' })
      : paceTier === 'hard'
      ? L({ 'zh-TW': '困難獎勵', 'zh-CN': '困难奖励', en: 'Hard Bonus', ja: '難関報酬', ko: '어려움 보상' })
      : L({ 'zh-TW': '通關金幣', 'zh-CN': '通关金币', en: 'Clear Coins', ja: 'クリア報酬', ko: '클리어 코인' });
    var piggyPctBefore = Math.max(4, Math.min(100, Math.round((piggyBefore / 500) * 100)));
    var starCap = L({ 'zh-TW': '星星獎勵', 'zh-CN': '星星奖励', en: 'Star', ja: 'スター', ko: '별 보상' });
    var cheeseN = 1;
    var cheeseBadge = L({
      'zh-TW': '+' + cheeseN + ' 起司星星',
      'zh-CN': '+' + cheeseN + ' 起司星星',
      en: '+' + cheeseN + ' Cheese Star',
      ja: '+' + cheeseN + ' チーズスター',
      ko: '+' + cheeseN + ' 치즈 별'
    });
    var cheesePop = '<div class="ham-cheese-pop" aria-hidden="true">' +
      '<span class="ham-cheese-pop-glow"></span>' +
      '<span class="ham-cheese-pop-spark s1"></span><span class="ham-cheese-pop-spark s2"></span><span class="ham-cheese-pop-spark s3"></span><span class="ham-cheese-pop-spark s4"></span>' +
      '<img class="ham-cheese-pop-star" src="assets/icons/cheese_star_3d.webp?v=25.11.12-cb9b3a6" alt="">' +
      '<b class="ham-cheese-pop-badge">' + cheeseBadge + '</b>' +
    '</div>';
    var pills = '<div class="ham-win-rewards">' +
      '<div class="ham-win-tile is-coin is-' + paceTier + '">' +
        '<div class="ham-win-tile-ico">' + coinIconSvg() + '</div>' +
        '<div class="ham-win-tile-val">+' + totalCoins + '</div>' +
        '<div class="ham-win-tile-cap">' + tierShort + '</div>' +
      '</div>' +
      '<div class="ham-win-tile is-star">' +
        '<div class="ham-win-tile-ico ham-win-star-ico" aria-hidden="true"><img src="assets/icons/cheese_star_3d.webp?v=25.11.12-cb9b3a6" alt="" draggable="false"></div>' +
        '<div class="ham-win-tile-val">+1</div>' +
        '<div class="ham-win-tile-cap">' + starCap + '</div>' +
      '</div>' +
      '<div class="ham-win-tile is-piggy is-clickable" id="ham-win-piggy" role="button" tabindex="0" aria-label="' + piggyWord + '">' +
        '<div class="ham-win-tile-ico ham-piggy-face" aria-hidden="true">' + piggySvg() + (piggyNow >= 500 ? '<span class="ham-piggy-hammer-badge" id="ham-win-piggy-hammer" aria-hidden="true">' + piggyHammerSvg() + '</span>' : '') + '</div>' +
        '<div class="ham-win-tile-val">+15</div>' +
        '<div class="ham-piggy-bar-wrap">' +
          '<div class="ham-piggy-bar"><i id="ham-piggy-bar-fill" style="width:' + piggyPctBefore + '%"></i></div>' +
          '<div class="ham-piggy-bar-num"><span id="ham-piggy-count">' + piggyBefore + '</span> / 500</div>' +
        '</div>' +
        '<i class="ham-piggy-ring" aria-hidden="true"></i>' +
      '</div>' +
    '</div>';
    pendingGift = null;
    giftCommitted = false;
    giftRerollsLeft = 1; // v25.11.1：禮物盒最多看廣告重抽 1 次，重抽不額外送金幣
    var giftHtml = '';
    clearMidLevelProgress();
    var decoEligible = (streakNow > 0 && streakNow % 7 === 0);
    if (decoEligible && window.HamsterSeasonal) {
      pendingGift = window.HamsterSeasonal.rollGift(null);
      giftHtml = '<div class="ham-win-gift" id="ham-win-gift"></div>';
    }
    var isOff = !!(window.HamsterOffline && window.HamsterOffline.isOffline());
    var adCapped = !!(heartsApi() && heartsApi().adRemaining() <= 0);
    var adBtnLabel = isOff
      ? '<span class="ham-win-ad-label">' + window.HamsterOffline.lockText() + '</span>'
      : '<span class="ham-win-ad-label">' + coinIconSvg() + '<span>' + L({ 'zh-TW': '看廣告金幣 2×', 'zh-CN': '看广告金币 2×', en: 'Watch Ad Coins 2×', ja: '広告でコイン 2×', ko: '광고 코인 2×' }) + '</span></span>';
    if (save.lossStreak && save.lossStreak[id]) {
      save.lossStreak[id] = 0;
      Progress.save('hamster', save);
    }
    var superHeartSuffix = superHeartMins > 0
      ? L({
          'zh-TW': ' ＋ 15 分鐘無限愛心',
          'zh-CN': ' ＋ 15 分钟无限爱心',
          en: ' + 15m Unlimited Hearts',
          ja: ' ＋ 15分無限ハート',
          ko: ' + 15분 무한 하트'
        })
      : '';
    var superClearHtml = (paceTier === 'super')
      ? '<div class="ham-super-banner" id="ham-super-banner">' + L({
          'zh-TW': '👑 超級難關制霸！+' + totalCoins + ' 金幣',
          'zh-CN': '👑 超级难关制霸！+' + totalCoins + ' 金币',
          en: '👑 SUPER HARD CLEAR! +' + totalCoins + ' Coins',
          ja: '👑 スーパーハード制覇！+' + totalCoins + ' コイン',
          ko: '👑 슈퍼 하드 클리어! +' + totalCoins + ' 코인'
        }) + superHeartSuffix + '</div>'
      : '';
    var crownHtml = superClearHtml + ((!usedBoost && (paceTier === 'hard' || paceTier === 'super'))
      ? '<div class="ham-pure-crown">' + L({ 'zh-TW': '純實力通關', 'zh-CN': '纯实力通关', en: 'Pure Skill Clear', ja: 'ノーアイテム制覇', ko: '노아이템 클리어' }) + '</div>'
      : '');
    var doubleClaimed = false;
    var winBtns = [
      { label: 'Level ' + (id + 1), primary: true, className: 'is-next-level', onClick: function () {
        goNextLevel();
      } }
    ];
    if (totalCoins > 0) winBtns.push(
      { label: adWord, html: adBtnLabel, disabled: false, onClick: function (ev) {
        if (doubleClaimed) return;
        if (window.HamsterOffline && window.HamsterOffline.isOffline()) {
          toast(window.HamsterOffline.lockText());
          return;
        }
        var btnEl = ev && ev.currentTarget ? ev.currentTarget : document.querySelector('#ham-modal .ham-card-btn:nth-child(2)');
        playRewarded({
          placement: 'double',
          onReward: function () {
            if (doubleClaimed) return;
            doubleClaimed = true;
            if (btnEl) {
              btnEl.disabled = true;
              btnEl.classList.add('is-claimed');
              btnEl.innerHTML = '' + L({ 'zh-TW': '已領取 +' + totalCoins + ' 金幣', 'zh-CN': '已领取 +' + totalCoins + ' 金币', en: 'Claimed +' + totalCoins + ' Coins', ja: '+' + totalCoins + 'コイン受取済', ko: '+' + totalCoins + '코인 수령 완료' });
            }
            Economy.noteRewarded('double');
            noteVoluntaryReward();
            var extra = Economy.grantDouble(totalCoins, true);
            var doubledTotal = totalCoins + (extra && extra.extra ? extra.extra : totalCoins);
            var cheeseBase = 1;
            var piggyBase = 15;
            var doubledCheese = cheeseBase * 2;
            var piggyAfter = piggyNow;
            try {
              if (window.HamsterLobby && window.HamsterLobby.grantDoubleWinExtras) {
                var extraRewards = window.HamsterLobby.grantDoubleWinExtras(cheeseBase, piggyBase) || {};
                piggyAfter = Math.max(0, Math.min(500, Number(extraRewards.piggy) || 0));
              }
            } catch (eDbl) {}
            var title2x = L({ 'zh-TW': '雙倍獎勵已領取！', 'zh-CN': '双倍奖励已领取！', en: '2× Reward Claimed!', ja: '2倍報酬をゲット！', ko: '2배 보상 수령 완료!' });
            var body2x = '<div class="ham-2x-stage">' +
              '<div class="ham-2x-bg-layer" aria-hidden="true">' +
                '<span class="ham-2x-stripes"></span><span class="ham-2x-sunburst"></span><span class="ham-2x-clouds"></span>' +
                '<i class="ham-2x-sp s1">✦</i><i class="ham-2x-sp s2">★</i><i class="ham-2x-sp s3">✦</i><i class="ham-2x-sp s4">★</i><i class="ham-2x-sp s5">✦</i><i class="ham-2x-sp s6">★</i>' +
              '</div>' +
              '<div class="ham-2x-claimed">' +
                '<div class="ham-2x-item is-coin"><div class="ham-2x-coin-wrap"><span class="ham-2x-glow" aria-hidden="true"></span><img class="ham-2x-coin" src="assets/items/ui_coin_gold.webp?v=25.11.12-cb9b3a6" alt="" draggable="false"></div><div class="ham-2x-amt">+' + doubledTotal + '</div></div>' +
                '<div class="ham-2x-item is-cheese"><div class="ham-2x-coin-wrap"><span class="ham-2x-glow" aria-hidden="true"></span><img class="ham-2x-cheese" src="assets/icons/cheese_star_3d.webp?v=25.11.12-cb9b3a6" alt="" draggable="false"></div><div class="ham-2x-amt">+' + doubledCheese + '</div></div>' +
                '<div class="ham-2x-item is-piggy is-clickable' + (piggyAfter >= 500 ? ' is-full-piggy' : '') + '" id="ham-2x-piggy-btn" role="button" tabindex="0"><div class="ham-2x-coin-wrap"><span class="ham-2x-glow" aria-hidden="true"></span><span class="ham-2x-piggy" aria-hidden="true">' + piggySvg() + '</span>' + (piggyAfter >= 500 ? '<span class="ham-piggy-hammer-badge is-2x" id="ham-2x-piggy-hammer" aria-hidden="true">' + piggyHammerSvg() + '</span><span class="ham-piggy-tap-cue">' + L({ 'zh-TW': '點我敲開', 'zh-CN': '点我敲开', en: 'Tap!', ja: 'タップ!', ko: '터치!' }) + '</span>' : '') + '</div><div class="ham-2x-amt ham-2x-piggy-amt">' + piggyAfter + ' / 500</div></div>' +
              '</div>' +
            '</div>';
            modal(title2x, body2x, [
              { html: '<img class="ham-home-3d-ico" src="assets/icons/house.png?v=25.11.12-cb9b3a6" alt="" draggable="false">', ariaLabel: t('home'), iconOnly: true, className: 'is-home-icon', onClick: function () { commitPendingGift(); goHome(); } },
              { label: 'Level ' + (id + 1), html: '<span class="ham-next-lbl">Level ' + (id + 1) + '</span><svg class="ham-next-arrow-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h12m-5-6l6 6-6 6" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>', primary: true, className: 'is-next-level is-pill-arrow', onClick: function () { goNextLevel(); } }
            ]);
            try {
              var h2x = document.getElementById('ham-modal');
              if (h2x) {
                h2x.classList.remove('is-win');
                h2x.classList.add('is-2x-claimed');
                var x2x = h2x.querySelector('.ham-pop-x');
                if (x2x) {
                  x2x.hidden = false;
                  x2x.onclick = function (e) { if (e) e.stopPropagation(); goNextLevel(); };
                }
                var p2x = document.getElementById('ham-2x-piggy-btn');
                if (p2x) p2x.onclick = function (e) { if (e) e.stopPropagation(); openWinPiggyOverlay(); };
              }
            } catch (e2x) {}
          },
          onDismiss: function () { toast(t('doubleMiss')); },
          onUnavailable: function () { toast(t('noAd')); }
        });
      } }
    );
    winBtns.push({ html: '<img class="ham-home-3d-ico" src="assets/icons/house.png?v=25.11.12-cb9b3a6" alt="" draggable="false" style="width:32px;height:32px;object-fit:contain;display:block;margin:0 auto">', ariaLabel: t('home'), iconOnly: true, className: 'is-home-icon', onClick: function () { commitPendingGift(); goHome(); } });
    var toGift = (streakNow > 0 && streakNow % 7 === 0) ? 0 : (7 - (streakNow % 7));
    var winGoalsHtml = '<div class="ham-win-goals" id="ham-win-goals">' +
      '<span>' + (toGift === 0
        ? L({ 'zh-TW': '🎁 已獲得 7 連勝禮物', 'zh-CN': '🎁 已获得 7 连胜礼物', en: '🎁 7-Streak Gift Unlocked', ja: '🎁 7連勝ギフト獲得', ko: '🎁 7연승 선물 획득' })
        : L({ 'zh-TW': '🎁 距 7 連勝禮物還差 ' + toGift + ' 勝', 'zh-CN': '🎁 距 7 连胜礼物还差 ' + toGift + ' 胜', en: '🎁 ' + toGift + ' wins to 7-Streak Gift', ja: '🎁 7連勝ギフトまであと ' + toGift + ' 勝', ko: '🎁 7연승 선물까지 ' + toGift + '승 남음' })) + '</span>' +
    '</div>';
    modal('Level ' + id + ' · ' + clearWord, crownHtml + cheesePop + pills + winGoalsHtml + giftHtml, winBtns);
    try {
      var host = document.getElementById('ham-modal');
      if (host) {
        host.classList.add('is-win');
        if (paceTier === 'super') host.classList.add('is-win-super');
        var popEl = host.querySelector('.ham-pop');
        if (popEl) {
          popEl.classList.remove('tone-pink', 'tone-blue', 'tone-gold', 'tone-green');
          popEl.classList.add('is-win-royal');
          var h2 = popEl.querySelector('.ham-pop-ribbon h2');
          if (h2) {
            h2.innerHTML = '<span class="ham-win-lvl">LEVEL ' + id + '</span>';
          }
          // Build unified centered Victory stage with sunburst + live fireworks canvas + card + cheering hamster
          var backEl = host.querySelector('.ham-modal-back');
          var sunEl = document.createElement('div');
          sunEl.className = 'ham-win-sunburst';
          sunEl.setAttribute('aria-hidden', 'true');
          var fwCanvas = document.createElement('canvas');
          fwCanvas.className = 'ham-win-fw-canvas';
          fwCanvas.setAttribute('aria-hidden', 'true');
          var stageEl = document.createElement('div');
          stageEl.className = 'ham-win-stage';
          if (backEl && backEl.nextSibling) {
            host.insertBefore(sunEl, backEl.nextSibling);
            host.insertBefore(fwCanvas, sunEl.nextSibling);
            host.insertBefore(stageEl, fwCanvas.nextSibling);
          } else {
            host.appendChild(sunEl);
            host.appendChild(fwCanvas);
            host.appendChild(stageEl);
          }
          stageEl.appendChild(popEl);
          startWinFireworksCanvas(fwCanvas);
        }
        var xb = host.querySelector('.ham-pop-x'); if (xb) xb.hidden = true;
        var bs = host.querySelectorAll('.ham-card-btn');
        if (bs[0]) bs[0].classList.add('ham-win-next');
        if (bs[1]) {
          bs[1].classList.add('ham-win-ad');
          if (isOff) bs[1].classList.add('is-offline-locked');
          /* v25.4.0: keep 2x ad button always visible on every level win */
        }
      }
      /* v25.7.0: hamster dances solo in Stage 1 before Win Modal opens */
    } catch (eMascot) {}
    try { runWinCelebration(0, piggyBefore, piggyNow); } catch (eCel) {}
    // 15-Win-Streak interactive 3-Card Mystery Gacha Flip modal!
    if (streakNow > 0 && streakNow % 15 === 0 && save.lastGachaStreak !== streakNow) {
      save.lastGachaStreak = streakNow;
      Progress.save('hamster', save);
      writeMeta();
      setTimeout(function () { openStreakGacha(streakNow); }, 650);
    }
    var giftRevealed = false;
    function playGiftDrumroll() {
      if (!soundOn()) return;
      try {
        var c = audioCtxReady();
        if (!c) return;
        var now = c.currentTime;
        // Rising drumroll ticks
        for (var k = 0; k < 10; k++) {
          var t0 = now + k * 0.068;
          var o = c.createOscillator();
          var g = c.createGain();
          o.type = 'triangle';
          o.frequency.setValueAtTime(220 + k * 42, t0);
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.exponentialRampToValueAtTime(0.11, t0 + 0.01);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.055);
          o.connect(g); g.connect(c.destination);
          o.start(t0); o.stop(t0 + 0.06);
        }
        // Bright celebratory chime at 0.72s
        [523.25, 659.25, 783.99, 1046.5].forEach(function (freq, idx) {
          var t1 = now + 0.72 + idx * 0.045;
          var o2 = c.createOscillator();
          var g2 = c.createGain();
          o2.type = 'sine';
          o2.frequency.setValueAtTime(freq, t1);
          g2.gain.setValueAtTime(0.0001, t1);
          g2.gain.exponentialRampToValueAtTime(0.14, t1 + 0.015);
          g2.gain.exponentialRampToValueAtTime(0.0001, t1 + 0.36);
          o2.connect(g2); g2.connect(c.destination);
          o2.start(t1); o2.stop(t1 + 0.38);
        });
      } catch (e) {}
    }
    function mysteryGiftBox3dSvg() {
      return '<svg class="ham-dg-box-svg" viewBox="0 0 180 180" aria-hidden="true">' +
        '<defs>' +
          '<linearGradient id="dgRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ff5b70"/><stop offset="55%" stop-color="#e11d48"/><stop offset="100%" stop-color="#9f1239"/></linearGradient>' +
          '<linearGradient id="dgLid" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ff7888"/><stop offset="100%" stop-color="#be123c"/></linearGradient>' +
          '<linearGradient id="dgGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff8b0"/><stop offset="45%" stop-color="#ffd23a"/><stop offset="100%" stop-color="#d97706"/></linearGradient>' +
        '</defs>' +
        '<ellipse cx="90" cy="156" rx="58" ry="12" fill="rgba(60,12,24,0.34)"/>' +
        '<rect x="30" y="72" width="120" height="82" rx="16" fill="url(#dgRed)" stroke="#fff3c4" stroke-width="3.5"/>' +
        '<rect x="77" y="72" width="26" height="82" fill="url(#dgGold)"/>' +
        '<rect x="30" y="104" width="120" height="20" fill="url(#dgGold)"/>' +
        '<rect x="22" y="50" width="136" height="30" rx="11" fill="url(#dgLid)" stroke="#fff3c4" stroke-width="3.5"/>' +
        '<rect x="77" y="50" width="26" height="30" fill="url(#dgGold)"/>' +
        '<path d="M90 52 C68 20, 34 32, 54 52 C68 58, 84 55, 90 52 Z" fill="url(#dgGold)" stroke="#92400e" stroke-width="2.5"/>' +
        '<path d="M90 52 C112 20, 146 32, 126 52 C112 58, 96 55, 90 52 Z" fill="url(#dgGold)" stroke="#92400e" stroke-width="2.5"/>' +
        '<circle cx="90" cy="52" r="11" fill="#fff3b0" stroke="#b45309" stroke-width="3"/>' +
        '<text x="90" y="128" text-anchor="middle" font-size="38" font-weight="900" fill="#ffffff" stroke="#881337" stroke-width="5" paint-order="stroke">?</text>' +
      '</svg>';
    }
    function openDecoGachaModal() {
      if (!pendingGift || !window.HamsterSeasonal) return;
      var old = document.getElementById('ham-deco-gacha');
      if (old) old.remove();
      var wrap = document.createElement('div');
      wrap.id = 'ham-deco-gacha';
      wrap.className = 'ham-dg-overlay';
      wrap.setAttribute('role', 'dialog');
      wrap.setAttribute('aria-modal', 'true');
      var titleTxt = L({ 'zh-TW': '新年神秘裝飾禮物盒', 'zh-CN': '新年神秘装饰礼物盒', en: 'Mystery New Year Gift Box', ja: '新年ミステリーギフト', ko: '새해 미스터리 선물함' });
      var ctaTxt = L({ 'zh-TW': '點擊拆開新年禮物！', 'zh-CN': '点击拆开新年礼物！', en: 'Tap to Open New Year Gift!', ja: 'タップして開封！', ko: '탭하여 선물 열기!' });
      var subTxt = L({ 'zh-TW': '點禮物盒或下方按鈕，揭曉你的限定新年裝飾！', 'zh-CN': '点礼物盒或下方按钮，揭晓你的限定新年装饰！', en: 'Tap the glowing box to reveal your New Year decoration!', ja: '光るギフトをタップして限定デコを開封！', ko: '빛나는 선물함을 눌러 새해 장식을 열어보세요!' });

      function paintUnopened() {
        wrap.innerHTML =
          '<div class="ham-dg-back"></div>' +
          '<div class="ham-dg-card is-mystery">' +
            '<div class="ham-dg-sunbeams" aria-hidden="true"></div>' +
            '<div class="ham-dg-sparkles" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' +
            '<div class="ham-dg-ribbon"><h3>' + titleTxt + '</h3></div>' +
            '<button type="button" class="ham-dg-box-btn" id="ham-dg-box-btn" aria-label="' + ctaTxt + '">' +
              mysteryGiftBox3dSvg() +
            '</button>' +
            '<p class="ham-dg-sub">' + subTxt + '</p>' +
            '<button type="button" class="ham-dg-cta" id="ham-dg-open-btn">' + ctaTxt + '</button>' +
          '</div>';
        var opened = false;
        function triggerOpen() {
          if (opened) return;
          opened = true;
          var card = wrap.querySelector('.ham-dg-card');
          var boxBtn = wrap.querySelector('#ham-dg-box-btn');
          var openBtn = wrap.querySelector('#ham-dg-open-btn');
          if (openBtn) openBtn.disabled = true;
          if (card) card.classList.add('is-opening');
          if (boxBtn) boxBtn.classList.add('is-opening');
          playGiftDrumroll();
          buzz();
          setTimeout(function () {
            if (card) card.classList.add('is-burst');
            giftRevealed = true;
            paintRevealed();
            paintWinGiftCard();
          }, 750);
        }
        var b1 = wrap.querySelector('#ham-dg-box-btn');
        var b2 = wrap.querySelector('#ham-dg-open-btn');
        if (b1) b1.onclick = triggerOpen;
        if (b2) b2.onclick = triggerOpen;
      }

      function goNextFromGift() {
        if (wrap._autoTimer) { clearTimeout(wrap._autoTimer); wrap._autoTimer = null; }
        if (wrap._advancing) return;
        wrap._advancing = true;
        commitPendingGift();
        wrap.remove();
        closeModal();
        if (!heartsCanPlay()) { openGameHeartModal(true, function () { load(levelIndex + 1); }); return; }
        load(levelIndex + 1);
      }

      function paintRevealed() {
        if (wrap._autoTimer) { clearTimeout(wrap._autoTimer); wrap._autoTimer = null; }
        var it = pendingGift.item;
        var isNew = pendingGift.isNew;
        var isDuplicate = !isNew;
        var canReroll = isDuplicate && giftRerollsLeft > 0;
        var itemName = window.HamsterSeasonal.label(it.name);
        var newBadge = L({ 'zh-TW': 'NEW!', 'zh-CN': 'NEW!', en: 'NEW!', ja: 'NEW!', ko: 'NEW!' });
        var dupBadge = canReroll ? L({ 'zh-TW': '這個你已經有了', 'zh-CN': '这个你已经有了', en: 'You already own this', ja: 'これはもう持っているよ', ko: '이미 가지고 있어요' }) : L({ 'zh-TW': '已經有囉～下次好運！', 'zh-CN': '已经有啦～下次好运！', en: 'Already owned~ Next time!', ja: 'もう持ってるよ～次は幸運を！', ko: '이미 있어요~ 다음엔 행운을!' });
        var dupAsk = L({ 'zh-TW': '這個你已經有了', 'zh-CN': '这个你已经有了', en: 'You already own this', ja: 'これはもう持っているよ', ko: '이미 가지고 있어요' });
        var rerollTxt = L({ 'zh-TW': '▶ 看 1 支廣告，再抽 1 次', 'zh-CN': '▶ 看 1 支广告，再抽 1 次', en: '▶ Watch 1 Ad, Draw 1 More', ja: '▶ 広告を1本見て、もう1回引く', ko: '▶ 광고 1개 보고 1번 더 뽑기' });
        var closeAria = L({ 'zh-TW': '關閉並前往下一關', 'zh-CN': '关闭并前往下一关', en: 'Close and Next Level', ja: '閉じて次のレベルへ', ko: '닫고 다음 레벨로' });

        if (isNew) {
          // v25.11.12 FINAL (Claire 23:21): NEW item auto-collects immediately, zero buttons, zero ✕,
          // shows NEW! + item + name for ~2s then auto-advances into next level (tap anywhere skips early).
          commitPendingGift();
          wrap.innerHTML =
            '<div class="ham-dg-back" id="ham-dg-back"></div>' +
            '<div class="ham-dg-card is-revealed is-new-auto">' +
              '<div class="ham-dg-sunbeams" aria-hidden="true"></div>' +
              '<div class="ham-dg-flash" aria-hidden="true"></div>' +
              '<div class="ham-dg-ribbon"><h3>' + newBadge + '</h3></div>' +
              '<div class="ham-dg-prize-pop">' +
                '<div class="ham-dg-prize-ico">' + window.HamsterSeasonal.itemSvg(it.id) + '</div>' +
                '<b class="ham-dg-prize-name">' + itemName + '</b>' +
              '</div>' +
            '</div>';
          wrap.onclick = function () { goNextFromGift(); };
          wrap._autoTimer = setTimeout(function () { goNextFromGift(); }, 2000);
          return;
        }

        // DUPLICATE: 「這個你已經有了」 + (optional once)「▶ 看 1 支廣告，再抽 1 次」 + immediate >=44pt top-right ✕.
        // Tapping ✕ or backdrop closes and goes straight into the next level (no confirm, no extra popup).
        wrap.onclick = null;
        wrap.innerHTML =
          '<div class="ham-dg-back" id="ham-dg-back"></div>' +
          '<div class="ham-dg-card is-revealed is-dup-result">' +
            '<button type="button" class="ham-dg-close" id="ham-dg-close" aria-label="' + closeAria + '">✕</button>' +
            '<div class="ham-dg-sunbeams" aria-hidden="true"></div>' +
            '<div class="ham-dg-flash" aria-hidden="true"></div>' +
            '<div class="ham-dg-ribbon"><h3>' + dupBadge + '</h3></div>' +
            '<div class="ham-dg-prize-pop">' +
              '<div class="ham-dg-prize-ico">' + window.HamsterSeasonal.itemSvg(it.id) + '</div>' +
              '<b class="ham-dg-prize-name">' + itemName + '</b>' +
            '</div>' +
            (canReroll ? '<div class="ham-dg-actions"><button type="button" class="ham-wg-reroll is-ad-cta" id="ham-dg-reroll">' + rerollTxt + '</button></div>' : '') +
          '</div>';
        var closeBtn = wrap.querySelector('#ham-dg-close');
        if (closeBtn) closeBtn.onclick = function (e) {
          if (e) e.stopPropagation();
          goNextFromGift();
        };
        var backEl = wrap.querySelector('#ham-dg-back');
        if (backEl) backEl.onclick = function (e) {
          if (e) e.stopPropagation();
          try { if (window.playUiBoopSfx) window.playUiBoopSfx(); } catch (eB) {}
          goNextFromGift();
        };
        var rBtn = wrap.querySelector('#ham-dg-reroll');
        if (rBtn) rBtn.onclick = function (e) {
          if (e) e.stopPropagation();
          if (giftRerollsLeft <= 0 || !pendingGift) return;
          playRewarded({
            placement: 'gift_reroll',
            onReward: function () {
              giftRerollsLeft = Math.max(0, giftRerollsLeft - 1);
              pendingGift = window.HamsterSeasonal.rollGift(null);
              giftCommitted = false;
              giftRevealed = false;
              paintUnopened();
              toast(L({ 'zh-TW': '已重抽！快再次拆開神秘禮物！', 'zh-CN': '已重抽！快再次拆开神秘礼物！', en: 'Rerolled! Tap to open your gift!', ja: '引き直しました！もう一度開封しよう！', ko: '다시 뽑았어요! 선물을 열어보세요!' }));
            },
            onDismiss: function () { toast(t('doubleMiss')); },
            onUnavailable: function () { toast(t('noAd')); }
          });
        };
      }

      paintUnopened();
      document.body.appendChild(wrap);
    }
    window.__hamsterOpenDecoGacha = openDecoGachaModal;

    function paintWinGiftCard() {
      var box = document.getElementById('ham-win-gift');
      if (!box || !pendingGift || !window.HamsterSeasonal) return;
      if (!giftRevealed) {
        var openCta = L({ 'zh-TW': '點擊拆開新年禮物！', 'zh-CN': '点击拆开新年礼物！', en: 'Tap to Open New Year Gift!', ja: '新年ギフトを開封！', ko: '새해 선물 열기!' });
        box.innerHTML = '<button type="button" class="ham-wg-open-btn" id="ham-wg-open-btn">' + openCta + '</button>';
        var ob = document.getElementById('ham-wg-open-btn');
        if (ob) ob.onclick = openDecoGachaModal;
        return;
      }
      var it = pendingGift.item;
      var isNew = pendingGift.isNew;
      var isDuplicate = !isNew;
      var canReroll = isDuplicate && giftRerollsLeft > 0;
      var itemName = window.HamsterSeasonal.label(it.name);
      var newBadge = L({ 'zh-TW': 'NEW! 獲得新年收藏', 'zh-CN': 'NEW! 获得新年收藏', en: 'NEW! New Year Collectible', ja: 'NEW! 新年コレクション獲得', ko: 'NEW! 새해 컬렉션 획득' });
      var dupBadge = L({ 'zh-TW': '重複收藏', 'zh-CN': '重复收藏', en: 'Duplicate', ja: '重複', ko: '중복' });
      var dupAsk = L({ 'zh-TW': '這個你已經有了', 'zh-CN': '这个你已经有了', en: 'You already own this', ja: 'これはもう持っているよ', ko: '이미 가지고 있어요' });
      var rerollTxt = L({ 'zh-TW': '▶ 看 1 支廣告，再抽 1 次', 'zh-CN': '▶ 看 1 支广告，再抽 1 次', en: '▶ Watch 1 Ad, Draw 1 More', ja: '▶ 広告を1本見て、もう1回引く', ko: '▶ 광고 1개 보고 1번 더 뽑기' });
      box.innerHTML =
        '<div class="ham-wg-row">' +
          '<div class="ham-wg-ico">' + window.HamsterSeasonal.itemSvg(it.id) + '</div>' +
          '<div class="ham-wg-info">' +
            '<span class="ham-wg-tag ' + (isNew ? 'is-new' : 'is-dup') + '">' + (isNew ? newBadge : dupBadge) + '</span>' +
            '<b>' + itemName + '</b>' +
            (isDuplicate ? '<small style="display:block;color:#7C3A16;font-weight:700;margin-top:2px">' + (canReroll ? dupAsk : L({ 'zh-TW': '已經有囉～下次好運！', 'zh-CN': '已经有啦～下次好运！', en: 'Already owned~ Next time!', ja: 'もう持ってるよ～次は幸運を！', ko: '이미 있어요~ 다음엔 행운을!' })) + '</small>' : '') +
          '</div>' +
        '</div>' +
        (canReroll ? '<button type="button" class="ham-wg-reroll is-ad-cta" id="ham-wg-reroll">' + rerollTxt + '</button>' : '');
      var btn = document.getElementById('ham-wg-reroll');
      if (btn) btn.onclick = function () {
        if (giftRerollsLeft <= 0 || !pendingGift) return;
        playRewarded({
          placement: 'gift_reroll',
          onReward: function () {
                        giftRerollsLeft = Math.max(0, giftRerollsLeft - 1);
            pendingGift = window.HamsterSeasonal.rollGift(null);
            giftRevealed = false;
            openDecoGachaModal();
          },
          onDismiss: function () { toast(t('doubleMiss')); },
          onUnavailable: function () { toast(t('noAd')); }
        });
      };
    }
    paintWinGiftCard();
    if (pendingGift && window.HamsterSeasonal) {
      setTimeout(function () { if (pendingGift && !giftRevealed) openDecoGachaModal(); }, 420);
    }
    // achievements-hook: 只記錄成就進度，不發任何金幣（成就獎勵在成就頁按「領取」才發）
    try {
      if (window.HamsterAchievements) window.HamsterAchievements.win({ id: id, first: first, pace: paceTier, usedBoost: !!usedBoost, streak: (window.Economy && Economy.getState().winStreak) || 0, state: truth || state });
    } catch (eAchW) {}
  }
  function starSvg(i) {
    var g = 'sg' + i;
    return '<svg viewBox="0 0 64 64" aria-hidden="true"><defs>' +
      '<linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6b0"/><stop offset=".38" stop-color="#ffd23a"/><stop offset=".75" stop-color="#ffab12"/><stop offset="1" stop-color="#f07c00"/></linearGradient>' +
      '<linearGradient id="' + g + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb52e"/><stop offset="1" stop-color="#b85a00"/></linearGradient></defs>' +
      '<path d="M32 7.5 39.4 23l17 2.2-12.5 11.8 3.2 16.9L32 45.6 16.9 53.9l3.2-16.9L7.6 25.2l17-2.2z" transform="translate(0 3)" fill="url(#' + g + 'b)" stroke="#9a4a00" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M32 7.5 39.4 23l17 2.2-12.5 11.8 3.2 16.9L32 45.6 16.9 53.9l3.2-16.9L7.6 25.2l17-2.2z" fill="url(#' + g + ')" stroke="#c46a00" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M32 13.5 36.6 23.6l-3.2 1.4-3.4-6.2z" fill="#fffbe0" opacity=".95"/>' +
      '<ellipse cx="24" cy="24" rx="4.2" ry="2.4" transform="rotate(-35 24 24)" fill="#fff" opacity=".85"/></svg>';
  }
  function piggyHammerSvg() {
    return '<svg class="ham-piggy-hammer-svg" viewBox="0 0 48 48" aria-hidden="true">' +
      '<rect x="20" y="18" width="7" height="24" rx="3" transform="rotate(-38 23.5 30)" fill="#C9843A" stroke="#7A3E12" stroke-width="2"/>' +
      '<rect x="8" y="8" width="26" height="14" rx="4" transform="rotate(-38 21 15)" fill="#F6C453" stroke="#8A4B12" stroke-width="2.2"/>' +
      '<rect x="11" y="10" width="10" height="4" rx="2" transform="rotate(-38 16 12)" fill="#FFF4C2" opacity=".85"/>' +
      '</svg>';
  }
  function piggySvg() {
    return '<svg viewBox="0 0 48 40" aria-hidden="true"><defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb3d6"/><stop offset=".55" stop-color="#ff6fb0"/><stop offset="1" stop-color="#e23f8c"/></linearGradient></defs>' +
      '<ellipse cx="23" cy="23" rx="18" ry="13" fill="url(#pg)" stroke="#a81f66" stroke-width="2"/>' +
      '<path d="M38 18c4-1 7 1 7 4s-3 5-7 4z" fill="#ff8cc2" stroke="#a81f66" stroke-width="1.6"/><circle cx="41.5" cy="21" r="1" fill="#a81f66"/><circle cx="43.5" cy="23" r="1" fill="#a81f66"/>' +
      '<path d="M12 12 15 4l7 6z" fill="#ff8cc2" stroke="#a81f66" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<rect x="16" y="9.5" width="13" height="3" rx="1.5" fill="#7a1448"/>' +
      '<circle cx="31" cy="19" r="2" fill="#3a0a22"/><circle cx="31.6" cy="18.4" r=".7" fill="#fff"/>' +
      '<rect x="11" y="33" width="5" height="5" rx="2" fill="#c9307c"/><rect x="29" y="33" width="5" height="5" rx="2" fill="#c9307c"/>' +
      '<ellipse cx="17" cy="16" rx="5" ry="2.4" transform="rotate(-20 17 16)" fill="#fff" opacity=".6"/></svg>';
  }
  function starPopSound(idx) {
    if (!soundOn()) return;
    try {
      var c = audioCtxReady();
      if (!c) return;
      var now = c.currentTime;
      var f = [1046.5, 1318.5, 1568][idx] || 1046.5;
      [[1, 'sine', 0.16], [2, 'triangle', 0.05], [3.01, 'sine', 0.025]].forEach(function (p) {
        var o = c.createOscillator();
        var g = c.createGain();
        o.type = p[1];
        o.frequency.setValueAtTime(f * p[0], now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(p[2], now + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
        o.connect(g); g.connect(c.destination);
        o.start(now); o.stop(now + 0.34);
      });
    } catch (e) {}
  }
  function piggyCoinSound(i) {
    if (!soundOn()) return;
    try {
      var c = audioCtxReady();
      if (!c) return;
      var now = c.currentTime;
      var rise = 1 + i * 0.035;
      [[2400, 0.11, 0.08], [3600, 0.07, 0.06], [4800, 0.045, 0.045]].forEach(function (p) {
        var o = c.createOscillator();
        var g = c.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(p[0] * rise, now);
        o.frequency.exponentialRampToValueAtTime(p[0] * rise * 1.04, now + p[2]);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(p[1], now + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, now + p[2]);
        o.connect(g); g.connect(c.destination);
        o.start(now); o.stop(now + p[2] + 0.01);
      });
    } catch (e) {}
  }
  function runWinCelebration(star, piggyBefore, piggyNow) {
    var pop = document.querySelector('.ham-modal.is-win .ham-pop');
    if (!pop) return;
    var reduce = false;
    try { reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    var slots = pop.querySelectorAll('.ham-win-star');
    var times = [120, 380, 640];
    slots.forEach(function (el, i) {
      if (!el.classList.contains('is-earned')) return;
      if (reduce) { el.classList.add('is-lit'); return; }
      setTimeout(function () {
        if (!el.isConnected) return;
        el.classList.add('is-lit');
        starPopSound(i);
      }, times[i]);
    });
    var startCoins = reduce ? 0 : 850;
    setTimeout(function () { flyCoinsToPiggy(pop, piggyBefore, piggyNow, reduce); }, startCoins);
  }
  function flyCoinsToPiggy(pop, from, to, reduce) {
    if (!pop.isConnected) return;
    var src = pop.querySelector('.ham-win-tile.is-coin') || pop.querySelector('.ham-win-pill.is-coin');
    var pig = pop.querySelector('#ham-win-piggy');
    var counter = pop.querySelector('#ham-piggy-count');
    var barFill = pop.querySelector('#ham-piggy-bar-fill');
    if (!pig) return;
    var n = 6;
    function setPiggyProgress(val) {
      if (counter) counter.textContent = val;
      if (barFill) barFill.style.width = Math.max(4, Math.min(100, Math.round((val / 500) * 100))) + '%';
    }
    if (reduce || !src) {
      setPiggyProgress(to);
      return;
    }
    var pr = pop.getBoundingClientRect();
    var a = src.getBoundingClientRect();
    var b = pig.getBoundingClientRect();
    var face = pig.querySelector('.ham-piggy-face') || pig;
    var fb = face.getBoundingClientRect();
    var x0 = a.left + a.width / 2 - pr.left, y0 = a.top + a.height / 2 - pr.top;
    var x1 = fb.left + fb.width / 2 - pr.left, y1 = fb.top + fb.height * 0.3 - pr.top;
    for (var i = 0; i < n; i++) (function (i) {
      var coin = document.createElement('i');
      coin.className = 'ham-fly-coin';
      coin.setAttribute('aria-hidden', 'true');
      coin.innerHTML = coinIconSvg();
      pop.appendChild(coin);
      var delay = i * 110;
      var dur = 620;
      var cx = (x0 + x1) / 2 + (i % 2 ? 26 : -18);
      var cy = Math.min(y0, y1) - 70 - i * 4;
      var t0 = null;
      function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
      function frame(ts) {
        if (!coin.isConnected) return;
        if (t0 == null) t0 = ts;
        var t = (ts - t0 - delay) / dur;
        if (t < 0) { requestAnimationFrame(frame); return; }
        if (t >= 1) {
          coin.remove();
          pig.classList.remove('is-hit');
          void pig.offsetWidth;
          pig.classList.add('is-hit');
          piggyCoinSound(i);
          setPiggyProgress(Math.round(from + (to - from) * (i + 1) / n));
          return;
        }
        var e = ease(t);
        var x = (1 - e) * (1 - e) * x0 + 2 * (1 - e) * e * cx + e * e * x1;
        var y = (1 - e) * (1 - e) * y0 + 2 * (1 - e) * e * cy + e * e * y1;
        var sc = t < .2 ? 0.4 + t * 4 : 1.2 - t * 0.35;
        coin.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + sc.toFixed(2) + ') rotate(' + (t * 540).toFixed(0) + 'deg)';
        coin.style.opacity = t < .1 ? (t * 10).toFixed(2) : '1';
        requestAnimationFrame(frame);
      }
      coin.style.transform = 'translate(' + x0 + 'px,' + y0 + 'px) scale(.3)';
      coin.style.opacity = '0';
      requestAnimationFrame(frame);
      setTimeout(function () { if (coin.isConnected) { coin.remove(); if (counter && i === n - 1) counter.textContent = to; } }, delay + dur + 400);
    })(i);
    setTimeout(function () { setPiggyProgress(to); }, (n - 1) * 110 + 620 + 500);
  }
  function heart3dSvg(id, sparkle) {
    var g = 'gh3d_' + id;
    var p = 'M32 56.5 C29.6 54.4 7 37.8 7 21.8 C7 12.6 13.9 6.5 22.1 6.5 C26.9 6.5 30.4 8.9 32 12.4 C33.6 8.9 37.1 6.5 41.9 6.5 C50.1 6.5 57 12.6 57 21.8 C57 37.8 34.4 54.4 32 56.5 Z';
    return '<svg class="ham-heart-3d-svg" viewBox="0 0 64 64" aria-hidden="true"><defs>' +
      '<radialGradient id="' + g + 'f" cx="34%" cy="26%" r="68%"><stop offset="0" stop-color="#FF9A9A"/><stop offset=".32" stop-color="#FF5E5E"/><stop offset=".75" stop-color="#D3151C"/><stop offset="1" stop-color="#A71013"/></radialGradient>' +
      '<linearGradient id="' + g + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C8141A"/><stop offset="1" stop-color="#7B080B"/></linearGradient></defs>' +
      '<path d="' + p + '" transform="translate(0 3.2)" fill="url(#' + g + 'b)" stroke="#7B080B" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="' + p + '" fill="url(#' + g + 'f)" stroke="#A71013" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M16.5 18.5 C16.5 13.2 21.5 10.6 26.2 12.2 C23.2 13.8 20.6 16.6 19.6 20.8 C18.8 22.2 16.5 21.2 16.5 18.5 Z" fill="#FFFFFF" opacity=".82"/>' +
      '<circle cx="19.5" cy="25.5" r="2.1" fill="#FFFFFF" opacity=".72"/>' +
      (sparkle ? '<path d="M48 11 L49.8 15.2 L54 17 L49.8 18.8 L48 23 L46.2 18.8 L42 17 L46.2 15.2 Z" fill="#FFF8C8"/>' : '') +
      '</svg>';
  }
  var winFwRaf = 0;
  function stopWinFireworksCanvas() {
    if (winFwRaf) { cancelAnimationFrame(winFwRaf); winFwRaf = 0; }
  }
  function startWinFireworksCanvas(canvas) {
    stopWinFireworksCanvas();
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = 0, H = 0;
    function resize() {
      W = window.innerWidth || 390;
      H = window.innerHeight || 844;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    var PAL = ['#FFE14D', '#FF3FA4', '#2CF0FF', '#6CFF4F', '#FF7A29', '#FFF3A8', '#C56BFF'];
    var particles = [];
    function spawnBurst(cx, cy, baseScale) {
      var c1 = PAL[Math.floor(Math.random() * PAL.length)];
      var c2 = PAL[Math.floor(Math.random() * PAL.length)];
      var count = 24;
      for (var i = 0; i < count; i++) {
        var ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        var spd = (1.6 + Math.random() * 2.8) * (baseScale || 1);
        particles.push({
          x: cx, y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.35,
          r: (2.2 + Math.random() * 2.6) * (baseScale || 1),
          color: i % 3 === 0 ? '#FFFFFF' : (i % 2 === 0 ? c1 : c2),
          life: 0,
          maxLife: 44 + Math.floor(Math.random() * 24)
        });
      }
    }
    // Seed immediate celebratory bursts so frame 0 already sparkles vividly
    var sc = W >= 700 ? 1.35 : 1.0;
    spawnBurst(W * 0.16, H * 0.14, sc);
    spawnBurst(W * 0.84, H * 0.16, sc);
    spawnBurst(W * 0.14, H * 0.68, sc * 0.9);
    spawnBurst(W * 0.86, H * 0.66, sc * 0.9);
    var frameCount = 0;
    function tick() {
      if (!canvas.isConnected) { winFwRaf = 0; return; }
      ctx.clearRect(0, 0, W, H);
      frameCount++;
      if (frameCount % 26 === 0) {
        var side = (frameCount / 26) % 4;
        var bx = side === 0 ? W * (0.1 + Math.random() * 0.18)
          : side === 1 ? W * (0.72 + Math.random() * 0.18)
          : side === 2 ? W * (0.12 + Math.random() * 0.16)
          : W * (0.74 + Math.random() * 0.16);
        var by = side < 2 ? H * (0.08 + Math.random() * 0.18) : H * (0.58 + Math.random() * 0.22);
        spawnBurst(bx, by, sc);
      }
      for (var i = particles.length - 1; i >= 0; i--) {
        var p = particles[i];
        p.life++;
        if (p.life >= p.maxLife) { particles.splice(i, 1); continue; }
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.965;
        p.vy = p.vy * 0.965 + 0.045;
        var prog = p.life / p.maxLife;
        var alpha = prog < 0.15 ? prog / 0.15 : Math.max(0, 1 - (prog - 0.15) / 0.85);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (1 - prog * 0.45), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      winFwRaf = requestAnimationFrame(tick);
    }
    winFwRaf = requestAnimationFrame(tick);
  }
  function winHearts() {
    // Strictly positioned in an outer halo arc (left, right, above-outer ears) — NEVER over the hamster's face or nose!
    var spots = [
      { x: '-14%', y: '56%', s: '26px', d: '-0.2s', dur: '2.1s', sway: '-12px' },
      { x: '-6%',  y: '24%', s: '22px', d: '-1.1s', dur: '2.4s', sway: '-10px' },
      { x: '2%',   y: '10%', s: '20px', d: '-0.6s', dur: '2.2s', sway: '-8px' },
      { x: '92%',  y: '10%', s: '20px', d: '-1.5s', dur: '2.3s', sway: '8px' },
      { x: '98%',  y: '24%', s: '24px', d: '-0.4s', dur: '2.1s', sway: '10px' },
      { x: '104%', y: '56%', s: '26px', d: '-1.3s', dur: '2.5s', sway: '12px' },
      { x: '-18%', y: '38%', s: '18px', d: '-1.8s', dur: '2.6s', sway: '-14px' },
      { x: '108%', y: '38%', s: '18px', d: '-0.9s', dur: '2.4s', sway: '14px' }
    ];
    return spots.map(function (spot, idx) {
      return '<i class="ham-win-heart" style="--x:' + spot.x + ';--y:' + spot.y + ';--s:' + spot.s + ';--d:' + spot.d + ';--dur:' + spot.dur + ';--sway:' + spot.sway + '" aria-hidden="true">' +
        heart3dSvg('wh' + idx, idx % 2 === 0) + '</i>';
    }).join('');
  }

  /* ===== v25.7.0: 2-Stage Victory Choreography (t1345u) =====
     Stage 1 (~1.5s total, t1418u): ONLY the celebrating hamster dances/wiggles with puffed cheeks & floating hearts (NO modal).
     Stage 2: Hamster exits cleanly, THEN the spotless Win Modal pops up with ZERO hamster overlap. */
  /* ===== v25.11.4: iOS Safari-safe victory SFX =====
     iOS Safari rejects HTMLAudioElement.play() that is not called directly inside a user tap.
     The win sound is therefore pre-fetched as an ArrayBuffer, decoded once into a cached
     AudioBuffer (_winSfxBuf) on the shared AudioContext (already unlocked by gameplay taps),
     and played through createBufferSource(). If the buffer is not decoded yet, a warm
     synthesized rising celebratory arpeggio plays through the same context, so a win is never silent. */
  var _winSfxRaw = null;
  var _winSfxBuf = null;
  var _winSfxDecoding = false;
  var WIN_SFX_URL = 'assets/audio/win-sfx.mp3?v=25.11.12-cb9b3a6';
  function prefetchWinSfx() {
    if (_winSfxRaw || typeof fetch !== 'function') return;
    try {
      fetch(WIN_SFX_URL, { cache: 'force-cache' }).then(function (res) {
        if (!res || !res.ok) return null;
        return res.arrayBuffer();
      }).then(function (ab) {
        if (!ab) return;
        _winSfxRaw = ab;
        if (window.__hamsterAudioCtx) decodeWinSfx();
      }).catch(function () {});
    } catch (ePre) {}
  }
  function decodeWinSfx() {
    if (_winSfxBuf || _winSfxDecoding || !_winSfxRaw) return;
    try {
      var ctx = getSharedAudioCtx();
      if (!ctx || typeof ctx.decodeAudioData !== 'function') return;
      _winSfxDecoding = true;
      var copy = _winSfxRaw.slice(0); // decodeAudioData detaches its input; keep the original for retries
      var done = function (buf) { _winSfxDecoding = false; if (buf) _winSfxBuf = buf; };
      var fail = function () { _winSfxDecoding = false; };
      var ret = ctx.decodeAudioData(copy, done, fail);
      if (ret && typeof ret.then === 'function') ret.then(done, fail);
    } catch (eDec) { _winSfxDecoding = false; }
  }
  function playWinVictoryFallback(ctx) {
    if (!ctx) return;
    try {
      var notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
      var t0 = ctx.currentTime + 0.01;
      notes.forEach(function (freq, i) {
        var st = t0 + i * 0.075;
        var last = i === notes.length - 1;
        var dur = last ? 0.62 : 0.34;
        // Soft triangle body
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(freq, st);
        g.gain.setValueAtTime(0.0001, st);
        g.gain.exponentialRampToValueAtTime(last ? 0.2 : 0.15, st + 0.018);
        g.gain.exponentialRampToValueAtTime(0.0001, st + dur);
        o.connect(g); g.connect(ctx.destination);
        o.start(st); o.stop(st + dur + 0.03);
        // Gentle sine bell shimmer (one octave up, quiet)
        var b = ctx.createOscillator(), bg = ctx.createGain();
        b.type = 'sine';
        b.frequency.setValueAtTime(freq * 2, st);
        bg.gain.setValueAtTime(0.0001, st);
        bg.gain.exponentialRampToValueAtTime(0.05, st + 0.012);
        bg.gain.exponentialRampToValueAtTime(0.0001, st + dur * 0.7);
        b.connect(bg); bg.connect(ctx.destination);
        b.start(st); b.stop(st + dur * 0.7 + 0.03);
      });
    } catch (eFb) {}
  }
  function playWinVictorySfx() {
    if (!soundOn()) return;
    try {
      var ctx = getSharedAudioCtx();
      if (ctx && (ctx.state === 'suspended' || ctx.state === 'interrupted')) {
        try { var rp = ctx.resume(); if (rp && rp.catch) rp.catch(function () {}); } catch (eRs) {}
      }
      if (!_winSfxBuf) { if (!_winSfxRaw) prefetchWinSfx(); else decodeWinSfx(); }
      if (_winSfxBuf && ctx) {
        var src = ctx.createBufferSource();
        src.buffer = _winSfxBuf;
        var gain = ctx.createGain();
        gain.gain.value = 0.78;
        src.connect(gain);
        gain.connect(ctx.destination);
        src.start(0);
        return;
      }
      playWinVictoryFallback(ctx);
    } catch (eWinSfx) {
      try { playWinVictoryFallback(window.__hamsterAudioCtx); } catch (e2) {}
    }
  }

  prefetchWinSfx(); // v25.11.4: pre-fetch win-sfx.mp3 ArrayBuffer on load (after WIN_SFX_URL is initialised)

  function playStage1WinCheer(onDone) {
    window._hamWinSfxPlayed = true; playWinVictorySfx();
    try {
      var old = document.getElementById('ham-win-stage1');
      if (old) old.remove();
      var ov = document.createElement('div');
      ov.id = 'ham-win-stage1';
      ov.className = 'ham-win-stage1-ov';
      ov.setAttribute('aria-hidden', 'true');
      ov.innerHTML =
        '<div class="ham-win-stage1-actor">' +
          '<div class="ham-mascot-body is-dancing">' +
            '<img class="ham-cheer-face" src="assets/hamster-win-cheeks.webp" alt="">' +
            '<i class="ham-happy-eye is-left" aria-hidden="true"></i>' +
            '<i class="ham-happy-eye is-right" aria-hidden="true"></i>' +
            '<i class="ham-happy-mouth" aria-hidden="true"></i>' +
            '<i class="ham-cheer-spark is-a">✦</i>' +
            '<i class="ham-cheer-spark is-b">★</i>' +
            '<i class="ham-cheer-spark is-c">✦</i>' +
          '</div>' +
          winHearts() +
        '</div>';
      document.body.appendChild(ov);
      requestAnimationFrame(function () { ov.classList.add('is-in'); });
      // t1384u: 1220ms cheer + 280ms exit fade = ~1500ms Stage 1 (t1418u), then Stage 2 win modal.
      setTimeout(function () {
        ov.classList.remove('is-in');
        ov.classList.add('is-out');
        setTimeout(function () {
          if (ov.parentNode) ov.remove();
          if (typeof onDone === 'function') onDone();
        }, 280);
      }, 1220);
    } catch (e) {
      if (typeof onDone === 'function') onDone();
    }
  }

  function showCheerMascot() {
    var stage = document.querySelector('#ham-modal.is-win .ham-win-stage');
    if (!stage) return;
    var mascot = stage.querySelector('.ham-win-mascot');
    if (!mascot) {
      mascot = document.createElement('div');
      mascot.className = 'ham-win-mascot';
      mascot.setAttribute('aria-hidden', 'true');
      mascot.innerHTML =
        '<div class="ham-mascot-body">' +
          '<img src="' + ((window.HamsterAvatar && window.HamsterAvatar().heroSrc) || 'assets/hamster-win-cheeks.webp') + '" alt="">' +
        '</div>' +
        winHearts();
      stage.appendChild(mascot);
      requestAnimationFrame(function () { mascot.classList.add('is-in'); });
    } else {
      mascot.classList.add('is-in');
    }
  }
  function playGachaDrumroll() {
    if (!soundOn()) return;
    try {
      var ctx = getSharedAudioCtx();
      if (!ctx) return;
      var notes = [330, 370, 415, 440, 494, 554, 622, 659];
      notes.forEach(function (freq, idx) {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.value = freq;
        var t0 = ctx.currentTime + idx * 0.085;
        g.gain.setValueAtTime(0.001, t0);
        g.gain.linearRampToValueAtTime(0.14, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.08);
        o.connect(g); g.connect(ctx.destination);
        o.start(t0); o.stop(t0 + 0.085);
      });
      // Golden reveal chord
      var tEnd = ctx.currentTime + notes.length * 0.085 + 0.04;
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f) {
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = f;
        g.gain.setValueAtTime(0.001, tEnd);
        g.gain.linearRampToValueAtTime(0.12, tEnd + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, tEnd + 0.45);
        o.connect(g); g.connect(ctx.destination);
        o.start(tEnd); o.stop(tEnd + 0.46);
      });
    } catch (eAud) {}
  }
  function rollStreakGachaPrize() {
    var r = Math.random() * 100;
    if (r < 38) return { id: 'hearts10', weight: 38, epic: true, icon: gSvg('heartInf', 36), label: '10 分鐘無限愛心', desc: '最高機率大獎！暢玩 10 分鐘！' };
    if (r < 66) return { id: 'coins25', weight: 28, epic: false, icon: coinIconSvg(), label: '25 金幣', desc: '立即存入錢包！' };
    if (r < 80) return { id: 'ret', weight: 14, epic: false, icon: '<img src="assets/boosters/pickup.png" alt="">', label: '撤回道具 ×1', desc: '價值 150 金幣' };
    if (r < 90) return { id: 'shuffle', weight: 10, epic: false, icon: '<img src="assets/boosters/shuffle.png" alt="">', label: '洗牌道具 ×1', desc: '價值 180 金幣' };
    if (r < 96) return { id: 'slot', weight: 6, epic: false, icon: '<img src="assets/boosters/slot.png" alt="">', label: '+1 暫存槽 ×1', desc: '價值 220 金幣' };
    return { id: 'vac', weight: 4, epic: true, icon: '<img src="assets/boosters/vacuum.png" alt="">', label: '大口吸 ×1', desc: '超稀有 4% 大獎！價值 260 金幣' };
  }
  function applyGachaPrize(prize) {
    if (!prize) return;
    if (prize.id === 'coins25' || prize.id === 'coins50') {
      try { if (window.Economy && Economy.grantBonus) Economy.grantBonus(25); } catch (e) {}
    } else if (prize.id === 'hearts30' || prize.id === 'hearts10') {
      try { if (heartsApi() && heartsApi().grantUnlimited) heartsApi().grantUnlimited(10); } catch (e) {}
    } else if (prize.id === 'ret' || prize.id === 'shuffle' || prize.id === 'slot' || prize.id === 'vac') {
      grantBoost(prize.id, 1);
    }
  }
  function openStreakGacha(streakNo) {
    var old = document.getElementById('ham-gacha-overlay');
    if (old) old.remove();
    var ov = document.createElement('div');
    ov.id = 'ham-gacha-overlay';
    ov.className = 'ham-gacha-overlay';
    ov.innerHTML =
      '<div class="ham-gacha-card-wrap" role="dialog">' +
        '<div class="ham-gacha-title">' + gSvg('star', 22) + ' ' + (streakNo || 7) + ' 連勝神秘三選一！</div>' +
        '<p class="ham-gacha-sub">點選一張發光黃金神祕卡，翻出你的連勝大獎</p>' +
        '<div class="ham-gacha-row">' +
          [0, 1, 2].map(function (i) {
            return '<button type="button" class="ham-gacha-slot" data-gidx="' + i + '">' +
              '<div class="ham-gacha-inner">' +
                '<div class="ham-gacha-front"><span class="ham-gacha-q">?</span><small>TAP</small></div>' +
                '<div class="ham-gacha-back"><i class="ham-gacha-burst"></i><div class="ham-gacha-ico"></div><b class="ham-gacha-name"></b><small class="ham-gacha-desc"></small></div>' +
              '</div>' +
            '</button>';
          }).join('') +
        '</div>' +
        '<div style="display:flex;align-items:center;justify-content:center;gap:12px;margin-top:14px"><button type="button" class="ham-gacha-ok" id="ham-gacha-ok" hidden>太棒了！收下獎勵</button><button type="button" class="ham-card-btn is-home-icon ham-gacha-home" aria-label="Home" style="width:52px;height:52px;padding:0;display:grid;place-items:center;border-radius:16px" onclick="var m=document.getElementById(\'ham-modal\');if(m)m.hidden=true;window.HamsterPlay&&window.HamsterPlay.goHome&&window.HamsterPlay.goHome()"><img src="assets/icons/house.png?v=25.11.12-cb9b3a6" alt="" style="width:32px;height:32px;object-fit:contain;display:block"></button></div>' +
      '</div>';
    document.body.appendChild(ov);
    var picked = false;
    var okBtn = ov.querySelector('#ham-gacha-ok');
    okBtn.onclick = function () { ov.remove(); };
    ov.querySelectorAll('.ham-gacha-slot').forEach(function (btn) {
      btn.onclick = function () {
        if (picked) return;
        picked = true;
        var prize = rollStreakGachaPrize();
        applyGachaPrize(prize);
        playGachaDrumroll();
        btn.classList.add('is-shaking');
        ov.querySelectorAll('.ham-gacha-slot').forEach(function (other) {
          if (other !== btn) other.classList.add('is-dim');
        });
        setTimeout(function () {
          btn.classList.remove('is-shaking');
          btn.classList.add('is-flipped');
          if (prize.epic) btn.classList.add('is-epic');
          btn.querySelector('.ham-gacha-ico').innerHTML = prize.icon;
          btn.querySelector('.ham-gacha-name').textContent = prize.label;
          btn.querySelector('.ham-gacha-desc').textContent = prize.desc;
          okBtn.hidden = false;
          toast('獲得 ' + prize.label + '！');
        }, 720);
      };
    });
  }
  function hideCheerMascot() {
    stopWinFireworksCanvas();
    document.querySelectorAll('.ham-win-mascot, .ham-win-fw-canvas, .ham-win-sunburst').forEach(function (node) { node.remove(); });
  }



  /* ===== v24: 1-Tap Top Home Button Handler ===== */
  function onTapTopHome() {
    if (won || clicks === 0) { goHome(); return; }
    var curStreak = (window.Economy && Economy.getState().winStreak) || 0;
    modal(
      L({ 'zh-TW': '回到首頁？', 'zh-CN': '回到首页？', en: 'Return Home?', ja: 'ホームへ戻る？', ko: '홈으로 돌아갈까요?' }),
      '<p class="ham-home-warn">' + L({
        'zh-TW': '現在離開會扣除 1 顆愛心' + (curStreak >= 1 ? '，並中斷目前 ' + curStreak + ' 連勝' : '') + '。確定要回首頁嗎？',
        'zh-CN': '现在离开会扣除 1 颗爱心' + (curStreak >= 1 ? '，并中断当前 ' + curStreak + ' 连胜' : '') + '。确定要回首页吗？',
        en: 'Leaving now costs 1 heart' + (curStreak >= 1 ? ' and resets your ' + curStreak + '-win streak' : '') + '. Return home?',
        ja: '今戻るとハートを1つ消費' + (curStreak >= 1 ? 'し、' + curStreak + '連勝がリセットされます' : 'します') + '。戻りますか？',
        ko: '지금 나가면 하트 1개가 차감' + (curStreak >= 1 ? '되고 ' + curStreak + '연승이 초기화돼요' : '돼요') + '. 홈으로 갈까요?'
      }) + '</p>',
      [
        { label: L({ 'zh-TW': '繼續闖關', 'zh-CN': '继续闯关', en: 'Keep Playing', ja: '続ける', ko: '계속 플레이' }), primary: true, onClick: closeModal },
        { html: gSvg('home', 30), ariaLabel: t('home'), iconOnly: true, className: 'is-home-icon', onClick: function () { settleHeartLoss(); goHome(); } }
      ]
    );
  }

  /* ===== v24: Out of Slots Revive Ad Daily Cap (10 / day) ===== */
  var REVIVE_AD_KEY = 'puzzle10:hamster-revive-ad-v24';
  var REVIVE_AD_CAP = 10;
  function reviveAdDayKey() {
    var d = new Date(Date.now() + 8 * 3600 * 1000);
    return d.getUTCFullYear() + '-' + (d.getUTCMonth() + 1) + '-' + d.getUTCDate();
  }
  function reviveAdUsed() {
    try {
      var raw = JSON.parse(localStorage.getItem(REVIVE_AD_KEY) || 'null');
      if (raw && raw.day === reviveAdDayKey()) return Math.max(0, Math.min(REVIVE_AD_CAP, Number(raw.used) || 0));
    } catch (e) {}
    return 0;
  }
  function reviveAdRemaining() {
    return Math.max(0, REVIVE_AD_CAP - reviveAdUsed());
  }
  function noteReviveAdUsed() {
    try { localStorage.setItem(REVIVE_AD_KEY, JSON.stringify({ day: reviveAdDayKey(), used: reviveAdUsed() + 1 })); } catch (e) {}
  }



  window.__hamTestLose = showLose;
  function showLose() {
    lost = true;
    try { noteLevelFail(level().id); } catch (ePity) {}
    paintBoost();
    if (window.HamsterLobby && window.HamsterLobby.noteAttempt) window.HamsterLobby.noteAttempt();
    openOutOfSlotsModal();
  }

  function openOutOfSlotsModal() {
    clearInterval(window.__hamOosCarouselIv);
    openLevelFailedScreen();
  }

  /* ===== v25.2: Clean Level Failed Screen (No mid-board revive; Keep Streak ad ONLY when streak >= 1; Icon-only 3D House) ===== */
  function openLevelFailedScreen() {
    clearMidLevelProgress();
    var host = document.getElementById('ham-modal');
    if (!host) return;
    var curStreak = (window.Economy && Economy.getState().winStreak) || 0;
    var hasStreak = curStreak >= 1;
    var settled = false;
    function settleOnce() {
      if (settled) return;
      settled = true;
      settleHeartLoss();
    }
    function deductHeartKeepStreak() {
      if (runHeartSettled) return;
      runHeartSettled = true;
      var api = heartsApi();
      if (api && api.deduct) api.deduct();
      if (window.HamsterLobby && window.HamsterLobby.noteLoseRound) window.HamsterLobby.noteLoseRound();
      try { if (window.HamsterAchievements) window.HamsterAchievements.lose(); } catch (eAchL2) {} /* achievements-hook */
    }

    var titleTxt = L({ 'zh-TW': '挑戰失敗', 'zh-CN': '挑战失败', en: 'Level Failed', ja: 'ステージ失敗', ko: '도전 실패' });
    var remCells = (state && state.grid) ? Logic.countCells(state.grid) : 0;
    var totCells = Math.max(1, initialBoardCells || remCells || 1);
    var pctCleared = Math.max(0, Math.min(99, Math.round((1 - remCells / totCells) * 100)));
    var remBoxes = 0;
    if (state && Array.isArray(state.columns)) {
      for (var ci = 0; ci < state.columns.length; ci++) remBoxes += (state.columns[ci] || []).length;
    }
    if (state && Array.isArray(state.slots)) {
      for (var si = 0; si < state.slots.length; si++) if (state.slots[si] && (state.slots[si].need || 0) > 0) remBoxes++;
    }
    var nearWin = (pctCleared >= 85 || remBoxes <= 3);
    var toGiftFail = (curStreak > 0 && curStreak % 7 === 0) ? 7 : (7 - (curStreak % 7));
    var failStreakGoalHtml = hasStreak
      ? '<p class="ham-fail-streak-goal" id="ham-fail-streak-goal">' + L({
          'zh-TW': '🎁 距 7 連勝禮物還差 ' + toGiftFail + ' 勝',
          'zh-CN': '🎁 距 7 连胜礼物还差 ' + toGiftFail + ' 胜',
          en: '🎁 ' + toGiftFail + ' wins to 7-Streak Gift',
          ja: '🎁 7連勝ギフトまであと ' + toGiftFail + ' 勝',
          ko: '🎁 7연승 선물까지 ' + toGiftFail + '승 남음'
        }) + '</p>'
      : '';
    var homeTxt = L({ 'zh-TW': '回首頁', 'zh-CN': '回首页', en: 'Home', ja: 'ホーム', ko: '홈' });
    var retryTxt = L({ 'zh-TW': '再試一次', 'zh-CN': '再试一次', en: 'Try Again', ja: 'もう一回', ko: '다시 도전' });
    var coinStreakTxt = L({ 'zh-TW': '100 金幣保連勝', 'zh-CN': '100 金币保连胜', en: 'Keep Streak · 100', ja: '100コインで連勝保護', ko: '100코인으로 연승 유지' });
    var keepStreakTxt = L({ 'zh-TW': '看廣告保連勝', 'zh-CN': '看广告保连胜', en: 'Keep Streak', ja: '広告で連勝キープ', ko: '광고로 연승 유지' });

    var apiF = heartsApi();
    var metaF = apiF && apiF.load ? apiF.load() : null;
    var unlimitedF = !!(apiF && apiF.hasUnlimited && metaF && apiF.hasUnlimited(metaF));
    var outAfterFail = !unlimitedF && metaF && (metaF.hearts <= (runHeartSettled ? 0 : 1));
    var showFree30 = !!(outAfterFail && apiF && apiF.dailyFree30Used && !apiF.dailyFree30Used());
    var free30AskTxt = L({
      'zh-TW': '今日贈送的 30 分鐘無限愛心，要啟用嗎？',
      'zh-CN': '今日赠送的 30 分钟无限爱心，要启用吗？',
      en: 'Activate today\'s free 30m Unlimited Hearts?',
      ja: '本日の無料30分無限ハートを有効にしますか？',
      ko: '오늘의 무료 30분 무한 하트를 사용할까요?'
    });
    var free30BtnTxt = L({ 'zh-TW': '啟用', 'zh-CN': '启用', en: 'Activate', ja: '有効にする', ko: '사용' });
    var free30Html = showFree30
      ? '<div class="ham-fail-free30" id="ham-fail-free30">' + gSvg('heartInf', 26) + '<span class="ham-fail-free30-txt">' + free30AskTxt + '</span><button type="button" class="ham-fail-free30-btn" id="ham-fail-free30-btn">' + free30BtnTxt + '</button></div>'
      : '';
    try { var _evp = document.getElementById('event-launch-popup'); if (_evp) _evp.remove(); var _gcp = document.getElementById('ham-gc-toast-prompt'); if (_gcp) _gcp.remove(); } catch (eEv) {}
    host.hidden = false;
    host.className = 'ham-modal is-failed';
    host.innerHTML =
      '<div class="ham-modal-back"></div>' +
      '<div class="ham-fail-card" role="dialog" aria-label="Level Failed">' +
        '<h2 class="ham-fail-title">' + titleTxt + '</h2>' +
        '<div class="ham-fail-heart-wrap" aria-hidden="true">' +
          '<svg class="ham-fail-heart-l" viewBox="0 0 60 100"><defs><linearGradient id="fhL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF7A9C"/><stop offset=".5" stop-color="#F01E4D"/><stop offset="1" stop-color="#9E0B2C"/></linearGradient></defs><path d="M56 26 C46 8 18 8 10 28 C2 48 22 72 56 92 L48 64 L57 48 L49 34 Z" fill="url(#fhL)" stroke="#5C0518" stroke-width="3.5" stroke-linejoin="round"/><ellipse cx="26" cy="30" rx="7" ry="4" transform="rotate(-28 26 30)" fill="#FFF" opacity=".55"/></svg>' +
          '<svg class="ham-fail-heart-r" viewBox="0 0 60 100"><defs><linearGradient id="fhR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF7A9C"/><stop offset=".5" stop-color="#F01E4D"/><stop offset="1" stop-color="#9E0B2C"/></linearGradient></defs><path d="M4 26 C14 8 42 8 50 28 C58 48 38 72 4 92 L12 64 L3 48 L11 34 Z" fill="url(#fhR)" stroke="#5C0518" stroke-width="3.5" stroke-linejoin="round"/></svg>' +
        '</div>' +
        '<div class="ham-fail-cry-stage">' +
          '<img class="ham-fail-cry-img" src="assets/hamster-fail-cry.png" alt="Crying Chef Hamsters">' +
          '<i class="ham-tear t1" aria-hidden="true"></i>' +
          '<i class="ham-tear t2" aria-hidden="true"></i>' +
          '<i class="ham-tear t3" aria-hidden="true"></i>' +
          '<i class="ham-tear t4" aria-hidden="true"></i>' +
        '</div>' +
        failStreakGoalHtml +
        (hasStreak
          ? '<button type="button" class="ham-fail-btn is-keep-streak" id="ham-fail-keep-streak">' + gSvg('ad', 20) + ' ' + gSvg('flame', 18) + ' <span>' + keepStreakTxt + '</span></button>' +
            '<button type="button" class="ham-fail-btn is-coin-streak" id="ham-fail-coin-streak">' + gSvg('coin', 22) + ' <span>' + coinStreakTxt + '</span></button>'
          : '') +
        free30Html +
        '<div class="ham-fail-acts">' +
          '<button type="button" class="ham-fail-btn is-home is-icon-only" id="ham-fail-home" aria-label="' + homeTxt + '">' + gSvg('home', 32) + '</button>' +
          '<button type="button" class="ham-fail-btn is-retry" id="ham-fail-retry">' + gSvg('restart', 18) + ' <span>' + retryTxt + '</span></button>' +
        '</div>' +
      '</div>';

    var free30Btn = document.getElementById('ham-fail-free30-btn');
    if (free30Btn && apiF && apiF.activateDailyFree30) {
      free30Btn.onclick = function () {
        if (apiF.activateDailyFree30()) {
          settleOnce();
          busyAnim = false;
          won = false;
          lost = false;
          rushing = false;
          pendingBoost = null;
          stopCarry();
          closeModal();
          load(levelIndex);
        }
      };
    }
    var keepBtn = document.getElementById('ham-fail-keep-streak');
    if (keepBtn) {
      keepBtn.onclick = function () {
        playRewarded({
          placement: 'keep-streak',
          onReward: function () {
            settled = true;
            deductHeartKeepStreak();
            if (window.Economy && Economy.noteRewarded) Economy.noteRewarded('rescue');
            noteVoluntaryReward();
            busyAnim = false;
            won = false;
            lost = false;
            rushing = false;
            pendingBoost = null;
            stopCarry();
            closeModal();
            guardHeartStart(function () { load(levelIndex); }, goHome);
          },
          onDismiss: function () { toast(t('continueMiss')); },
          onUnavailable: function () {
            // Once a day, an ad that fails to load still grants a free keep-streak retry.
            var dk = 'puzzle10:hamster-streak-goodwill-' + new Date().toISOString().slice(0, 10);
            var used = false;
            try { used = localStorage.getItem(dk) === '1'; } catch (e) {}
            if (used) { toast(t('noAd')); return; }
            try { localStorage.setItem(dk, '1'); } catch (e) {}
            settled = true;
            deductHeartKeepStreak();
            busyAnim = false; won = false; lost = false; rushing = false; pendingBoost = null;
            stopCarry(); closeModal(); guardHeartStart(function () { load(levelIndex); }, goHome);
            toast(L({ 'zh-TW': '廣告暫時缺貨，小倉鼠免費幫你保住這局連勝！', 'zh-CN': '广告暂时缺货，小仓鼠免费帮你保住这局连胜！', en: 'No ad available right now, so the hamster saved your streak for free!', ja: '広告が一時的にないため、ハムスターが無料で連勝をキープしました！', ko: '광고를 불러올 수 없어 햄스터가 무료로 연승을 지켜 드렸어요!' }));
          }
        });
      };
    }
    var coinBtn = document.getElementById('ham-fail-coin-streak');
    if (coinBtn) {
      coinBtn.onclick = function () {
        if (!window.Economy || !Economy.canSpend(100)) {
          toast(L({ 'zh-TW': '金幣不足 100，可以改看廣告保連勝！', 'zh-CN': '金币不足 100，可以改看广告保连胜！', en: 'Need 100 coins. You can watch an ad instead!', ja: 'コインが100足りません。広告でも連勝キープできます！', ko: '코인이 100 부족해요. 광고로 연승을 지킬 수 있어요!' }));
          return;
        }
        Economy.spend(100);
        settled = true;
        deductHeartKeepStreak();
        busyAnim = false;
        won = false;
        lost = false;
        rushing = false;
        pendingBoost = null;
        stopCarry();
        closeModal();
        guardHeartStart(function () { load(levelIndex); }, goHome);
      };
    }
    document.getElementById('ham-fail-home').onclick = function () {
      settleOnce();
      goHome();
    };
    document.getElementById('ham-fail-retry').onclick = function () {
      settleOnce();
      busyAnim = false;
      won = false;
      lost = false;
      rushing = false;
      pendingBoost = null;
      stopCarry();
      closeModal();
      guardHeartStart(function () { load(levelIndex); }, goHome);
    };
  }

  function openPause() {
    if (won) return;
    var eco = Economy.getState();
    var sOn = soundOn();
    var vOn = vibrateOn();
    var mOn = musicOn();
    var ltOn = largeTextOn();
    function sw(on) { return '<i class="ham-switch' + (on ? ' is-on' : '') + '" aria-hidden="true"><b></b></i>'; }
    var cur = uiLang();
    var langs = [['zh-TW', '繁中'], ['zh-CN', '简中'], ['en', 'EN'], ['ja', '日本語'], ['ko', '한국어']];
    var exitHomeTxt = L({ 'zh-TW': '退出關卡（回到首頁）', 'zh-CN': '退出关卡（回到首页）', en: 'Exit Level (Home)', ja: 'ステージ終了（ホーム）', ko: '스테이지 나가기 (홈)' });
    var body = '<div class="ham-pause-stats"><span class="ham-win-pill is-coin">' + coinIconSvg() + ' ' + eco.coins + '</span><span class="ham-win-pill is-streak">' + L({ 'zh-TW': '連勝', 'zh-CN': '连胜', en: 'Streak', ja: '連勝', ko: '연승' }) + ' ' + (eco.winStreak || 0) + '</span></div>' +
      '<div class="ham-set-list">' +
      '<button type="button" class="ham-set-row" data-pause="music"><span class="ham-set-ico">' + gSvg('sound', 22) + '</span><b>' + L({ 'zh-TW': '背景音樂', 'zh-CN': '背景音乐', en: 'Music', ja: 'BGM', ko: '배경음악' }) + '</b>' + sw(mOn) + '</button>' +
      '<button type="button" class="ham-set-row" data-pause="sound"><span class="ham-set-ico">' + gSvg('sound', 22) + '</span><b>' + L({ 'zh-TW': '音效', 'zh-CN': '音效', en: 'Sound', ja: '効果音', ko: '효과음' }) + '</b>' + sw(sOn) + '</button>' +
      '<button type="button" class="ham-set-row" data-pause="vibrate"><span class="ham-set-ico">' + gSvg('vibrate', 22) + '</span><b>' + L({ 'zh-TW': '震動', 'zh-CN': '震动', en: 'Vibration', ja: 'バイブ', ko: '진동' }) + '</b>' + sw(vOn) + '</button>' +
      '<button type="button" class="ham-set-row" data-pause="largetext"><span class="ham-set-ico is-aplus-ico" aria-hidden="true">A+</span><b>' + L({ 'zh-TW': '大字模式', 'zh-CN': '大字模式', en: 'Large Text', ja: '大きな文字', ko: '큰 글씨' }) + '</b>' + sw(ltOn) + '</button>' +
      '<div class="ham-set-row is-lang is-lang-grid"><div class="ham-lang-head"><span class="ham-set-ico">' + gSvg('globe', 22) + '</span><b>' + L({ 'zh-TW': '語言', 'zh-CN': '语言', en: 'Language', ja: '言語', ko: '언어' }) + '</b></div><div class="ham-lang-pills">' +
        langs.map(function (l) { return '<button type="button" class="ham-lang-pill' + (cur === l[0] ? ' is-on' : '') + '" data-pause-lang="' + l[0] + '">' + l[1] + '</button>'; }).join('') +
      '</div></div>' +
      '<div class="ham-pause-links">' +
        '<button type="button" class="ham-pause-link" data-pause="restart">' + gSvg('restart', 18) + '<span>' + t('restart') + '</span></button>' +
        '<button type="button" class="ham-pause-link" data-pause="help">' + gSvg('help', 18) + '<span>' + t('howTo') + '</span></button>' +
        '<button type="button" class="ham-pause-link" data-pause="noads">' + gSvg('noads', 18) + '<span>' + (noAdsOn() ? t('noAdsOn') : t('noAdsOff')) + '</span></button>' +
      '</div></div>';
    modal(t('pause'), body, [
      { html: '<img class="ham-home-3d-ico" src="assets/icons/house.png?v=25.11.12-cb9b3a6" alt="" draggable="false">', ariaLabel: t('home'), iconOnly: true, className: 'is-home-icon', onClick: function () { closeModal(); goHome(); } },
      { label: '' + t('resume'), primary: true, onClick: closeModal }
    ]);
    var host = document.getElementById('ham-modal');
    host.querySelector('.ham-pop').classList.add('is-pause');
    var acts = {
      sound: function () { unlockAudio(); if (window.Feel) Feel.toggle('sound'); if (soundOn()) popSound(); openPause(); },
      music: function () { if (window.HamsterBGM && window.HamsterBGM.setMusicOn) window.HamsterBGM.setMusicOn(!musicOn()); else { try { localStorage.setItem('puzzle10:hamster-music', musicOn() ? '0' : '1'); } catch (eM) {} } openPause(); },
      largetext: function () { setLargeTextPref(!largeTextOn()); openPause(); },
      vibrate: function () { if (window.Feel) Feel.toggle('vibrate'); if (vibrateOn()) buzz(); openPause(); },
      restart: function () { settleHeartLoss(); guardHeartStart(function () { clearMidLevelProgress(); load(levelIndex); }, goHome); },
      help: openHelp,
      noads: openNoAds,
      home: function () { closeModal(); goHome(); }
    };
    host.querySelectorAll('[data-pause]').forEach(function (btn) {
      btn.onclick = function () { var fn = acts[btn.getAttribute('data-pause')]; if (fn) fn(); };
    });
    host.querySelectorAll('[data-pause-lang]').forEach(function (btn) {
      btn.onclick = function () { if (I18n && I18n.set) I18n.set(btn.getAttribute('data-pause-lang')); openPause(); };
    });
  }
  function openNoAds() {
    if (window.HamsterLobby && window.HamsterLobby.openNoAds) {
      closeModal();
      window.HamsterLobby.openNoAds();
      return;
    }
    var plan = adPlan();
    modal(t('noAds'), '<p>' + t('noAdsBody', { pack: plan.noAdsPrice, starter: plan.starterPackPrice }) + '</p>', [
      { label: noAdsOn() ? t('noAdsTurnOff') : t('noAdsTurnOn'), primary: true, onClick: function () {
        try { localStorage.setItem(plan.noAdsKey, noAdsOn() ? '0' : '1'); } catch (e) {}
        mountBanner();
        openPause();
      } }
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
      var lv = +id <= LEVELS.length ? LEVELS[+id - 1] : (cachedEndless(+id) || window.HamsterEndless.boardFor(+id));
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
      var lv = bookId <= LEVELS.length ? LEVELS[bookId - 1] : { id: bookId, name: window.HamsterEndless.nameFor(bookId) };
      var locked = lv.id > save.unlocked;
      html += '<button type="button" class="ham-book-btn" data-level="' + lv.id + '"' + (locked ? ' disabled' : '') + '>' + lv.id + '<small>' + foodName(lv.name) + '</small></button>';
    }
    html += '</div>';
    modal(t('foodBook'), html, [{ label: t('back'), onClick: openPause }]);
    document.querySelectorAll('#ham-modal [data-level]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.disabled) return;
        var nextIndex = +btn.getAttribute('data-level') - 1;
        settleHeartLoss();
        guardHeartStart(function () { load(nextIndex); });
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
    applySilentPity: applySilentPity,
    getPityTier: getPityTier,
    noteLevelFail: noteLevelFail,
    clearLevelFail: clearLevelFail,
    debugOutOfSlots: openOutOfSlotsModal,
    debugLevelFailed: openLevelFailedScreen,
    start: function (index) {
      save = Progress.load('hamster');
      hydrateSave();
      mountPlay();
      guardHeartStart(function () { load(typeof index === 'number' ? index : levelIndex); });
    },
    grantBoost: grantBoost,
    goHome: goHome,
    openStreakGacha: openStreakGacha,
    showMechIntro: showMechIntro,
    openBonusCoinCatch: openBonusCoinCatch,
    triggerWinForTest: function (withGift) { won = true; if (withGift && state) state.giftCollected = true; showWin(); },
    debugLevelFailed: function () { showLose(); },
    debugPityTier: getPityTier,
    syncBanner: function () { syncBanner(); },
    clearCoinsFor: clearCoinsFor,
    debugApplySilentPity: applySilentPity,
    debugState: function () {
      if (!state) return null;
      return { id: levelById(levelIndex + 1).id, clicks: clicks, lost: !!lost, won: !!won, busy: !!busyAnim,
        queue: state.columns.reduce(function (s, c) { return s + c.length; }, 0), cells: Logic.countCells(state.grid),
        cols: state.columns.map(function (c) { return c.map(function (b) { return b.c + ':' + b.n; }).join(','); }).join('|') };
    },
    triggerWinSequenceForTest: function () { won = true; playStage1WinCheer(function () { showWin(); }); }
  };
  var screen = '';
  try { screen = new URLSearchParams(location.search).get('screen') || ''; } catch (e) { screen = ''; }
  if (screen === 'play' || !window.HamsterLobby) window.HamsterPlay.start(levelIndex);
  else window.HamsterLobby.boot(screen);
})();

;(function(){ try { if (new URLSearchParams(location.search).get('bonus') === '1') { setTimeout(function(){ if (window.__hamsterTest && window.__hamsterTest.openBonusCoinCatch) window.__hamsterTest.openBonusCoinCatch(30); }, 700); } } catch(e){} })();
