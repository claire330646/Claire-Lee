/**
 * 廣告介面。獎勵只在 completed 回呼發放，關閉或略過不會發。
 * 瀏覽器：合法 AdSense 編號才載入 H5 Games Ads，否則用示範層。
 * 原生 App 以後把 adapter 設成 admob，由同一個 showRewarded 入口接獎勵事件。
 */
(function (root, factory) {
  var api = factory(root);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Ads = api.live;
  root.AdsCreate = api.create;
  root.AdsPure = api.pure;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  function resolveConfig() {
    if (root.ADS_CONFIG) return root.ADS_CONFIG;
    if (typeof require === 'function') return require('./ads-config.js');
    throw new Error('缺少 ADS_CONFIG');
  }

  function isRealPublisher(id) {
    return /^ca-pub-\d{16}$/.test(id || '');
  }

  /** 只有明確的 completed 可以發獎。 */
  function rewardAllowed(status) {
    return status === 'completed';
  }

  function shouldShowInterstitial(freq, cfg, nowMs) {
    if (!cfg.enabled || !cfg.interstitial.enabled) return false;
    var n = freq.levelsSince || 0;
    if (n < cfg.interstitial.everyNLevels) return false;
    var last = freq.lastAt || 0;
    if (nowMs - last < cfg.interstitial.minSecondsBetween * 1000) return false;
    return true;
  }

  function blankFreq() {
    return { levelsSince: 0, lastAt: 0 };
  }

  function create(config, store, env) {
    config = config || resolveConfig();
    env = env || {};
    var key = config.storageKey;

    function readFreq() {
      try {
        var raw = store.getItem(key);
        if (!raw) return blankFreq();
        var data = JSON.parse(raw);
        if (!data || typeof data !== 'object' || Array.isArray(data)) return blankFreq();
        if (typeof data.levelsSince !== 'number' || !isFinite(data.levelsSince)) data.levelsSince = 0;
        if (typeof data.lastAt !== 'number' || !isFinite(data.lastAt)) data.lastAt = 0;
        return data;
      } catch (e) {
        return blankFreq();
      }
    }
    function writeFreq(data) {
      try { store.setItem(key, JSON.stringify(data)); } catch (e) { /* 寫不進去就不記插頁次數 */ }
    }

    function mode() {
      if (!config.enabled) return 'off';
      if (config.adapter === 'mock') return 'mock';
      if (config.adapter === 'admob') return 'admob';
      if (config.adapter === 'adsense') return isRealPublisher(config.publisherId) ? 'adsense' : 'mock';
      if (env.capacitor) return 'admob';
      if (isRealPublisher(config.publisherId)) return 'adsense';
      return 'mock';
    }

    function ensureAdsense() {
      if (typeof document === 'undefined') return;
      if (document.getElementById('adsbygoogle-js')) return;
      var s = document.createElement('script');
      s.id = 'adsbygoogle-js';
      s.async = true;
      s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(config.publisherId);
      s.crossOrigin = 'anonymous';
      if (config.adbreakTest) s.setAttribute('data-adbreak-test', 'on');
      document.head.appendChild(s);
      s.addEventListener('load', function () {
        var w = root;
        if (typeof w.adConfig === 'function') {
          w.adConfig({ preloadAdBreaks: 'on', sound: 'on' });
        }
      });
    }

    function hamsterPage() {
      try {
        return typeof location !== 'undefined' && /07-hamster/.test(location.pathname);
      } catch (e) { return false; }
    }

    function adLang() {
      try {
        if (root.I18n && I18n.lang) return I18n.lang();
        return localStorage.getItem('puzzle10:lang') || 'zh-TW';
      } catch (e) { return 'zh-TW'; }
    }

    function adCopy() {
      var lang = adLang();
      var pack = {
        'zh-TW': { bar: 'AD · 模擬廣告', skip: '略過', claim: '領取獎勵', wait: '看完就能領', a1: '接住甜點，倉鼠出發！', a2: '咻咻咻，彩色格子連起來！', a3: '倉鼠美食家，一起搬完這一盤！' },
        'zh-CN': { bar: 'AD · 模拟广告', skip: '跳过', claim: '领取奖励', wait: '看完就能领', a1: '接住甜点，仓鼠出发！', a2: '咻咻咻，彩色格子连起来！', a3: '仓鼠美食家，一起搬完这一盘！' },
        en: { bar: 'AD · Simulated ad', skip: 'Skip', claim: 'Claim reward', wait: 'Finish to claim', a1: 'Catch the treats, hamster go!', a2: 'Whoosh! The candy tiles link up!', a3: 'Hamster Flow, clear the tray together!' },
        ja: { bar: 'AD · 模擬広告', skip: 'スキップ', claim: '報酬を受け取る', wait: '最後まで見ると受け取れます', a1: 'おやつをキャッチして出発！', a2: 'シュッシュッ、カラフルなマスがつながる！', a3: 'ハムスターフロー、いっしょに片づけよう！' },
        ko: { bar: 'AD · 모의 광고', skip: '건너뛰기', claim: '보상 받기', wait: '끝까지 보면 받을 수 있어요', a1: '간식을 받고 햄스터 출발!', a2: '슝슝슝, 알록달록 칸이 이어져요!', a3: '햄스터 플로우, 함께 이 판을 비워요!' }
      };
      return pack[lang] || pack['zh-TW'];
    }

    function logoForAd() {
      var lang = adLang();
      if (lang === 'zh-CN') return 'assets/splash-logo-zh-cn.png';
      if (lang === 'zh-TW') return 'assets/splash-logo-zh.png';
      return 'assets/splash-logo-en.png';
    }

    function ensureHamAdStyle() {
      if (document.getElementById('ham-ad-style')) return;
      var style = document.createElement('style');
      style.id = 'ham-ad-style';
      style.textContent = [
        '.ham-ad{position:fixed;inset:0;z-index:30000;background:#3d2914;display:flex;flex-direction:column;color:#fff;font-family:-apple-system,BlinkMacSystemFont,"PingFang TC","Hiragino Sans","Apple SD Gothic Neo",sans-serif}',
        '.ham-ad-top{display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top,0px)) calc(12px + env(safe-area-inset-right,0px)) 6px calc(12px + env(safe-area-inset-left,0px));font-weight:900;position:relative;z-index:10;flex:0 0 auto;background:#3d2914;box-sizing:border-box}',
        '.ham-ad-top b{background:#ffe08a;color:#6a3a08;border-radius:999px;padding:3px 8px;font-size:12px}',
        '.ham-ad-track{flex:1;min-width:40px;height:10px;border-radius:999px;background:rgba(255,255,255,.22);overflow:hidden}',
        '.ham-ad-track i{display:block;height:100%;width:100%;transform-origin:left center;transform:scaleX(0);transition:transform 0.1s linear;background:linear-gradient(90deg,#ffe08a,#ff8a28)}',
        '#ham-ad-left{display:inline-block;flex:0 0 auto;min-width:3em;text-align:right;white-space:nowrap;color:#fff;-webkit-text-fill-color:#fff;font-size:16px;font-variant-numeric:tabular-nums}',
        '#ham-ad-left::after{content:attr(data-unit);font-size:13px;margin-left:1px}',
        '.ham-ad-stage{position:relative;flex:1;margin:8px 12px;border-radius:24px;overflow:hidden;background:linear-gradient(180deg,#ffe7c2,#f6c98a)}',
        '.ham-ad-cap{position:absolute;left:10px;right:10px;bottom:12px;margin:0;text-align:center;font-weight:900;color:#5a3208;text-shadow:0 1px 0 #fff}',
        '.ham-ad-run{position:absolute;left:18%;bottom:78px;width:108px;height:108px;object-fit:cover;object-position:center 28%;border-radius:50%;box-shadow:0 6px 0 rgba(120,60,20,.18);animation:ham-ad-bounce 1.4s ease-in-out infinite}',
        '.ham-ad-fall{position:absolute;width:36px;animation:ham-ad-fall 1.4s linear infinite}',
        '.ham-ad-grid{position:absolute;left:50%;top:42%;width:168px;height:168px;margin:-84px 0 0 -84px;display:grid;grid-template-columns:repeat(6,1fr);gap:4px}',
        '.ham-ad-grid i{border-radius:6px;animation:ham-ad-pop 1.4s ease infinite}',
        '.ham-ad-combo{position:absolute;left:50%;top:18%;transform:translateX(-50%);font-size:34px;font-weight:900;color:#ff3b5c;text-shadow:0 3px 0 #fff,0 0 12px #ffe08a;animation:ham-ad-combo 1.4s ease infinite}',
        '.ham-ad-win{position:absolute;left:50%;bottom:54px;width:150px;margin-left:-75px;animation:ham-ad-wiggle 1.6s ease-in-out infinite}',
        '.ham-ad-logo{position:absolute;left:50%;top:16px;width:min(72%,240px);transform:translateX(-50%)}',
        '.ham-ad-heart{position:absolute;width:18px;height:18px;animation:ham-ad-heart 1.6s ease-in-out infinite}',
        '.ham-ad-actions{display:flex;justify-content:center;align-items:center;gap:8px;min-height:60px;padding:0 12px 16px;box-sizing:border-box}',
        '.ham-ad-actions button{min-height:44px;border:0;border-radius:16px;padding:8px 16px;font-weight:900;background:linear-gradient(180deg,#fff6d8,#ffb703);color:#5a3208}',
        '.ham-ad-actions button:disabled{opacity:.55}',
        '.ham-ad-scene{display:none}.ham-ad-scene.is-on{display:block}',
        '@keyframes ham-ad-bounce{50%{transform:translate(18px,-8px) scale(1.02,.98)}}',
        '@keyframes ham-ad-fall{from{transform:translateY(-40px)}to{transform:translateY(280px)}}',
        '@keyframes ham-ad-pop{50%{transform:scale(1.06);opacity:0.85}}',
        '@keyframes ham-ad-combo{50%{transform:translateX(-50%) scale(1.08)}}',
        '@keyframes ham-ad-wiggle{50%{transform:rotate(2deg) scale(1.05,.95)}}',
        '@keyframes ham-ad-heart{50%{transform:translateY(-16px)}}',
        ".ham-ad-stage.is-playing{touch-action:none;overscroll-behavior:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;cursor:grab}",
        ".ham-ad-stage.is-playing .ham-ad-run{left:0;bottom:70px;animation:none;will-change:transform;touch-action:none;z-index:2;cursor:grab;-webkit-user-drag:none}",
        ".ham-ad-scene[data-act=\"1\"] .ham-ad-fall{left:0;top:0;width:36px;height:36px;object-fit:contain;animation:none;pointer-events:none;will-change:transform;z-index:3}",
        ".ham-ad-scene[data-act=\"1\"] .ham-ad-fall[hidden]{display:none}",
        ".ham-ad-score{position:absolute;top:14px;left:50%;transform:translateX(-50%);min-width:108px;padding:7px 16px;border-radius:999px;background:rgba(255,246,216,.94);color:#5a3208;font-size:18px;font-weight:900;text-align:center;white-space:nowrap;box-shadow:0 3px 0 rgba(120,60,20,.12);pointer-events:none;z-index:4}",
        ".ham-ad-catch{position:absolute;left:0;top:0;white-space:nowrap;font-size:20px;font-weight:900;color:#6a3a08;text-shadow:0 2px 0 #fff,0 0 6px #fff6d8;pointer-events:none;z-index:4;animation:ham-ad-catch .65s ease-out forwards}",
        ".ham-ad-scene[data-act=\"1\"] .ham-ad-cap{left:68px;right:68px;bottom:10px;min-height:48px;display:flex;align-items:center;justify-content:center;font-size:15px;line-height:1.25;pointer-events:none}",
        ".ham-ad .ham-ad-move{position:absolute;bottom:10px;width:52px;min-width:44px;height:48px;min-height:44px;padding:0;border:0;border-radius:16px;background:#fff6d8;color:#5a3208;font-size:20px;font-weight:900;line-height:1;box-shadow:0 3px 0 rgba(120,60,20,.16);touch-action:none;z-index:5}",
        ".ham-ad .ham-ad-move-left{left:10px}.ham-ad .ham-ad-move-right{right:10px}",
        "@keyframes ham-ad-catch{0%{opacity:1;transform:translate(-50%,-50%) scale(.8)}35%{opacity:1;transform:translate(-50%,-80%) scale(1.12)}100%{opacity:0;transform:translate(-50%,-160%) scale(1)}}",
        "@media(min-width:700px) and (min-height:700px){.ham-ad-stage.is-playing .ham-ad-run{width:144px;height:144px}.ham-ad-scene[data-act=\"1\"] .ham-ad-fall{width:48px;height:48px}.ham-ad-scene[data-act=\"1\"] .ham-ad-cap{font-size:20px}}",
        "@media(max-height:520px){.ham-ad-stage.is-playing .ham-ad-run{width:76px;height:76px;bottom:58px}.ham-ad-score{top:8px;padding:3px 12px;font-size:15px}.ham-ad-scene[data-act=\"1\"] .ham-ad-cap{bottom:5px;left:84px;right:84px;min-height:44px}.ham-ad .ham-ad-move{bottom:5px;height:44px;width:64px}}",
        "@media(prefers-reduced-motion:reduce){.ham-ad-catch{animation:none;transform:translate(-50%,-50%)}}",
        '@media (prefers-reduced-motion:reduce){.ham-ad-run,.ham-ad-fall,.ham-ad-grid i,.ham-ad-combo,.ham-ad-win,.ham-ad-heart{animation:none}}'
      ].join('');
      document.head.appendChild(style);
    }

    function startHamAdCatch(host, started) {
      var texts = {
        'zh-TW': { score: '接到', hint: '左右拖曳倉鼠接點心！', pop: '好吃！', left: '倉鼠往左', right: '倉鼠往右' },
        'zh-CN': { score: '接到', hint: '左右拖动仓鼠接甜点！', pop: '好吃！', left: '仓鼠往左', right: '仓鼠往右' },
        en: { score: 'Caught', hint: 'Drag the hamster to catch treats!', pop: 'Yum!', left: 'Move hamster left', right: 'Move hamster right' },
        ja: { score: 'ゲット', hint: 'ハムスターを左右にドラッグ！', pop: 'おいしい！', left: 'ハムスターを左へ', right: 'ハムスターを右へ' },
        ko: { score: '냠냠', hint: '햄스터를 좌우로 끌어 보세요!', pop: '맛있다!', left: '햄스터 왼쪽 이동', right: '햄스터 오른쪽 이동' }
      };
      var tx = texts[adLang()] || texts['zh-TW'];
      var stage = host.querySelector('.ham-ad-stage');
      var scene = host.querySelector('.ham-ad-scene[data-act="1"]');
      var ham = scene.querySelector('.ham-ad-run');
      var score = document.createElement('div');
      score.className = 'ham-ad-score';
      score.textContent = tx.score + ' ';
      var value = document.createElement('b');
      value.className = 'ham-ad-score-value';
      value.textContent = '0';
      value.setAttribute('data-score', '0');
      score.appendChild(value);
      scene.appendChild(score);
      scene.querySelector('.ham-ad-cap').textContent = tx.hint;

      stage.classList.add('is-playing');
      ham.draggable = false;
      var active = true, frame = 0, count = 0, spawned = 0;
      var center = 0, width = 0, height = 0, hw = 0, hh = 0, top = 0, tw = 36;
      var pointer = null, grab = 0;
      var treats = [], pops = [], pool = [], bindings = [];
      function clock() { return typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now(); }
      var last = clock(), nextSpawn = last;

      function listen(el, type, fn, opts) {
        el.addEventListener(type, fn, opts || false);
        bindings.push([el, type, fn, opts || false]);
      }
      function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
      function place(x) {
        center = clamp(x, hw / 2 + 4, Math.max(hw / 2 + 4, width - hw / 2 - 4));
        ham.style.transform = 'translate3d(' + (center - hw / 2).toFixed(2) + 'px,0,0)';
      }
      function measure(initial) {
        var ratio = !initial && width ? center / width : .5;
        width = stage.clientWidth;
        height = stage.clientHeight;
        hw = ham.offsetWidth || 108;
        hh = ham.offsetHeight || hw;
        top = ham.offsetTop;
        place(ratio * width);
      }
      function renderTreat(t) {
        t.y = -t.size + t.progress * (t.endY + t.size);
        t.el.style.transform = 'translate3d(' + t.x.toFixed(2) + 'px,' + t.y.toFixed(2) + 'px,0)';
      }
      function resize() {
        if (!active) return;
        var oldW = width;
        measure(false);
        treats.forEach(function (t) {
          t.x = oldW ? (t.x + t.size / 2) / oldW * width - t.size / 2 : 0;
          t.endY = top + hh;
        });
      }
      function spawn(progress) {
        var el = pool.pop();
        if (!el) {
          el = document.createElement('img');
          el.className = 'ham-ad-fall';
          el.alt = '';
          el.draggable = false;
        }
        el.src = spawned % 2 === 0 ? 'assets/icons/cheese.png' : 'assets/icons/acorn.png';
        spawned++;
        el.hidden = false;
        if (!el.parentNode) scene.appendChild(el);
        tw = el.offsetWidth || 36;
        var t = {
          el: el, size: tw,
          x: tw / 2 + Math.random() * Math.max(0, width - tw * 2),
          progress: progress || 0, y: 0,
          endY: top + hh,
          duration: 1350 + Math.random() * 200
        };
        treats.push(t);
        renderTreat(t);
      }
      function recycle(i) {
        var t = treats.splice(i, 1)[0];
        t.el.hidden = true;
        pool.push(t.el);
      }
      function pop(now) {
        pops.splice(0).forEach(function (oldPop) {
          if (oldPop.el.parentNode) oldPop.el.parentNode.removeChild(oldPop.el);
        });
        var p = document.createElement('span');
        p.className = 'ham-ad-catch';
        p.setAttribute('aria-hidden', 'true');
        p.textContent = tx.pop + ' +1';
        p.style.left = clamp(center, 55, Math.max(55, width - 55)) + 'px';
        p.style.top = Math.max(60, top - 8) + 'px';
        scene.appendChild(p);
        pops.push({ el: p, until: now + 650 });
      }
      function tick() {
        frame = 0;
        if (!active) return;
        if (!host.parentNode || Date.now() - started >= 5000) { stop(); return; }
        var now = clock();
        var dt = Math.max(0, now - last);
        // Orientation changes can resize the stage after the window resize event.
        if (stage.clientWidth !== width || stage.clientHeight !== height) resize();
        last = now;
        if (now >= nextSpawn) {
          spawn(0);
          nextSpawn = now + 400;
        }
        for (var i = treats.length - 1; i >= 0; i--) {
          var t = treats[i];
          var prev = t.y;
          t.progress += dt / t.duration;
          renderTreat(t);
          var dx = Math.abs(t.x + t.size / 2 - center);
          if (dx <= hw * .45 && t.y + t.size >= top + hh * .08 && prev <= top + hh * .8) {
            count++;
            value.textContent = String(count);
            value.setAttribute('data-score', String(count));
            pop(now);
            recycle(i);
          } else if (t.y >= top + hh || t.y > height) {
            recycle(i);
          }
        }
        for (var j = pops.length - 1; j >= 0; j--) {
          if (now >= pops[j].until) {
            var removed = pops.splice(j, 1)[0];
            if (removed.el.parentNode) removed.el.parentNode.removeChild(removed.el);
          }
        }
        frame = root.requestAnimationFrame(tick);
      }

      function step(dir) {
        place(center + dir * Math.max(60, Math.min(180, width * .18)));
      }
      function moveButton(dir, label) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'ham-ad-move ham-ad-move-' + (dir < 0 ? 'left' : 'right');
        b.setAttribute('aria-label', label);
        b.textContent = dir < 0 ? '◀' : '▶';
        scene.appendChild(b);
        // Pointer input responds immediately; keyboard activation sends a click with detail 0.
        listen(b, 'pointerdown', function (e) {
          if (!active || (e.pointerType === 'mouse' && e.button !== 0)) return;
          e.preventDefault();
          step(dir);
        });
        listen(b, 'click', function (e) {
          if (active && e.detail === 0) step(dir);
        });
      }
      moveButton(-1, tx.left);
      moveButton(1, tx.right);

      function down(e) {
        if (!active || pointer !== null) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        if (e.target && e.target.closest && e.target.closest('.ham-ad-move')) return;
        e.preventDefault();
        pointer = e.pointerId;
        var x = e.clientX - stage.getBoundingClientRect().left;
        grab = e.target === ham ? center - x : 0;
        if (e.target !== ham) place(x);
        try { stage.setPointerCapture(pointer); } catch (err) { /* pointer may already be released */ }
      }
      function move(e) {
        if (!active || pointer === null || e.pointerId !== pointer) return;
        e.preventDefault();
        place(e.clientX - stage.getBoundingClientRect().left + grab);
      }
      function release() {
        if (pointer === null) return;
        var id = pointer;
        pointer = null;
        try { if (stage.hasPointerCapture(id)) stage.releasePointerCapture(id); } catch (err) { /* already released */ }
      }
      function up(e) { if (e.pointerId === pointer) release(); }
      function key(e) {
        if (!active) return;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          step(e.key === 'ArrowLeft' ? -1 : 1);
        }
      }
      function preventScroll(e) { if (e.cancelable) e.preventDefault(); }

      listen(stage, 'pointerdown', down, { passive: false });
      listen(stage, 'pointermove', move, { passive: false });
      listen(stage, 'pointerup', up);
      listen(stage, 'pointercancel', up);
      listen(stage, 'lostpointercapture', up);
      listen(stage, 'touchmove', preventScroll, { passive: false });
      listen(stage, 'contextmenu', preventScroll);
      listen(document, 'keydown', key);
      listen(root, 'resize', resize);

      // The opaque overlay blocks hit-testing. Also stop input from bubbling into the game.
      var isolated = ['pointerdown','pointermove','pointerup','pointercancel','touchstart','touchmove','touchend','touchcancel','mousedown','mousemove','mouseup','click','dblclick','contextmenu','wheel'];
      function isolate(e) { e.stopPropagation(); }
      isolated.forEach(function (type) { host.addEventListener(type, isolate); });

      function stop() {
        if (!active) return;
        active = false;
        if (frame) root.cancelAnimationFrame(frame);
        frame = 0;
        release();
        bindings.splice(0).forEach(function (b) { b[0].removeEventListener(b[1], b[2], b[3]); });
        treats.concat(pool.map(function (el) { return { el: el }; })).concat(pops).forEach(function (item) {
          if (item.el.parentNode) item.el.parentNode.removeChild(item.el);
        });
        treats = []; pool = []; pops = [];
        stage.classList.remove('is-playing');
      }

      scene.querySelectorAll('.ham-ad-fall').forEach(function (el) {
        el.hidden = true;
        el.removeAttribute('style');
        el.draggable = false;
        pool.push(el);
      });
      measure(true);
      // Give the player an early chance to catch a treat within the five-second scene.
      spawn(.25);
      spawn(.43);
      spawn(.61);
      nextSpawn = last + 400;
      frame = root.requestAnimationFrame(tick);
      return {
        stop: stop,
        destroy: function () {
          stop();
          isolated.forEach(function (type) { host.removeEventListener(type, isolate); });
        }
      };
    }

    function hamsterOverlay(kind, onFinish, onClose) {
      ensureHamAdStyle();
      var copy = adCopy();
      var host = document.createElement('div');
      host.className = 'ham-ad';
      host.setAttribute('role', 'dialog');
      var colors = ['#ff4d6d', '#ffd000', '#3dde7a', '#3db7ff', '#ff9a3c', '#c77dff'];
      var cells = '';
      for (var i = 0; i < 36; i++) cells += '<i style="background:' + colors[i % colors.length] + ';animation-delay:' + ((i % 6) * 0.05) + 's"></i>';
      host.innerHTML =
        '<div class="ham-ad-top"><b>' + copy.bar + '</b><div class="ham-ad-track"><i id="ham-ad-bar"></i></div><span id="ham-ad-left" data-unit="'+ (({ en: 's', ko: '초' })[adLang()] || '秒') + '">15</span></div>' +
        '<div class="ham-ad-stage">' +
          '<div class="ham-ad-scene is-on" data-act="1"><img class="ham-ad-run" src="assets/avatar-hamster.webp" alt=""><img class="ham-ad-fall" style="left:22%;animation-delay:0s" src="assets/icons/cheese.png" alt=""><img class="ham-ad-fall" style="left:48%;animation-delay:.35s" src="assets/icons/acorn.png" alt=""><img class="ham-ad-fall" style="left:70%;animation-delay:.7s" src="assets/icons/cheese.png" alt=""><p class="ham-ad-cap">' + copy.a1 + '</p></div>' +
          '<div class="ham-ad-scene" data-act="2"><div class="ham-ad-combo">COMBO!</div><div class="ham-ad-grid">' + cells + '</div><p class="ham-ad-cap">' + copy.a2 + '</p></div>' +
          '<div class="ham-ad-scene" data-act="3"><img class="ham-ad-logo" src="' + logoForAd() + '" alt=""><img class="ham-ad-win" src="assets/hamster-win-cheeks.png" alt=""><i class="ham-ad-heart" style="left:18%;top:46%;background:#ff6b81;border-radius:50% 50% 0 50%;transform:rotate(-45deg)"></i><i class="ham-ad-heart" style="left:74%;top:42%;background:#ff8fa3;border-radius:50% 50% 0 50%;transform:rotate(-45deg);animation-delay:.3s"></i><i class="ham-ad-heart" style="left:46%;top:28%;background:#ff4f6d;border-radius:50% 50% 0 50%;transform:rotate(-45deg);animation-delay:.15s"></i><p class="ham-ad-cap">' + copy.a3 + '</p></div>' +
        '</div>' +
        '<div class="ham-ad-actions"><button type="button" id="ham-ad-skip" hidden>' + copy.skip + '</button><button type="button" id="ham-ad-claim"' + (kind === 'reward' ? ' disabled>' + copy.wait : ' hidden>' + copy.skip) + '</button></div>';
      document.body.appendChild(host);
      var started = Date.now();
      var done = false;
      var bar = host.querySelector('#ham-ad-bar');
      var leftEl = host.querySelector('#ham-ad-left');
      var claim = host.querySelector('#ham-ad-claim');
      var skip = host.querySelector('#ham-ad-skip');
      var catchGame = startHamAdCatch(host, started);
      function showAct(n) {
        if (n !== 1) catchGame.stop();
        host.querySelectorAll('.ham-ad-scene').forEach(function (scene) {
          scene.classList.toggle('is-on', scene.getAttribute('data-act') === String(n));
        });
      }
      function cleanup() {
        done = true;
        clearInterval(timer);
        catchGame.destroy();
        skip.removeEventListener('click', onSkip);
        claim.removeEventListener('click', onClaim);
        if (host.parentNode) host.parentNode.removeChild(host);
      }
      var timer = setInterval(function () {
        if (done) return;
        var elapsed = (Date.now() - started) / 1000;
        var left = Math.max(0, 15 - elapsed);
        bar.style.transform = 'scaleX(' + Math.min(1, elapsed / 15).toFixed(4) + ')';
        leftEl.textContent = String(Math.ceil(left));
        showAct(elapsed < 5 ? 1 : elapsed < 10 ? 2 : 3);
        if (kind !== 'reward' && elapsed >= 5) skip.hidden = false;
        if (elapsed >= 15) {
          clearInterval(timer);
          leftEl.textContent = '0';
          bar.style.transform = 'scaleX(1)';
          if (kind === 'reward') {
            // v25.3.3: simulated rewarded ad auto-closes at 0 and grants the reward right away.
            cleanup();
            onFinish();
          } else {
            cleanup();
            onFinish();
          }
        }
      }, 100);
      function onSkip() {
        if (done || kind === 'reward') return;
        clearInterval(timer);
        cleanup();
        onFinish();
      }
      function onClaim() {
        if (done) return;
        if (kind === 'reward' && (claim.disabled || Date.now() - started < 15000)) return;
        clearInterval(timer);
        cleanup();
        if (kind === 'reward') onFinish();
        else onClose();
      }
      skip.addEventListener('click', onSkip);
      claim.addEventListener('click', onClaim);
    }

    function overlay(kind, seconds, onFinish, onClose) {
      if (hamsterPage() && typeof document !== 'undefined') {
        hamsterOverlay(kind, onFinish, onClose);
        return;
      }
      var host = document.createElement('div');
      host.className = 'ad-overlay';
      host.setAttribute('role', 'dialog');
      host.setAttribute('aria-modal', 'true');
      host.innerHTML =
        '<div class="ad-card">' +
          '<p class="ad-kicker">廣告</p>' +
          '<h2>' + (kind === 'reward' ? '示範獎勵廣告' : '示範插頁廣告') + '</h2>' +
          '<p class="ad-note">這是占位廣告，尚未連上聯播網。看完才會給獎勵。</p>' +
          '<p class="ad-count" id="ad-count">' + seconds + '</p>' +
          '<button type="button" class="tool-btn" id="ad-close">關閉（不領取）</button>' +
        '</div>';
      document.body.appendChild(host);
      var left = seconds;
      var done = false;
      var countEl = host.querySelector('#ad-count');
      var timer = setInterval(function () {
        left -= 1;
        if (left <= 0) {
          clearInterval(timer);
          done = true;
          countEl.textContent = '已看完';
          cleanup();
          onFinish();
        } else {
          countEl.textContent = String(left);
        }
      }, 1000);
      function cleanup() {
        clearInterval(timer);
        if (host.parentNode) host.parentNode.removeChild(host);
      }
      host.querySelector('#ad-close').addEventListener('click', function () {
        if (done) return;
        cleanup();
        onClose();
      });
    }

    function showRewarded(opts) {
      opts = opts || {};
      var m = mode();
      if (m === 'off') {
        if (opts.onUnavailable) opts.onUnavailable();
        return;
      }
      if (m === 'admob') {
        var plugin = env.admobPlugin;
        if (!plugin || typeof plugin.showRewardVideoAd !== 'function') {
          if (opts.onUnavailable) opts.onUnavailable();
          return;
        }
        var granted = false;
        if (typeof plugin.addListener === 'function') {
          plugin.addListener('onRewarded', function () {
            if (granted) return;
            granted = true;
            if (opts.onReward) opts.onReward();
          });
        }
        Promise.resolve(plugin.showRewardVideoAd()).catch(function () {
          if (!granted && opts.onUnavailable) opts.onUnavailable();
        });
        return;
      }
      if (m === 'adsense') {
        if (typeof root.adBreak !== 'function') {
          ensureAdsense();
          if (opts.onUnavailable) opts.onUnavailable();
          return;
        }
        var viewed = false;
        var settled = false;
        root.adBreak({
          type: 'reward',
          name: opts.placement || 'reward',
          beforeReward: function (showAdFn) { showAdFn(); },
          adViewed: function () {
            if (settled) return;
            viewed = true;
            settled = true;
            if (opts.onReward) opts.onReward();
          },
          adDismissed: function () {
            if (viewed || settled) return;
            settled = true;
            if (opts.onDismiss) opts.onDismiss();
          },
          adBreakDone: function (info) {
            if (viewed || settled) return;
            settled = true;
            if (info && info.breakStatus === 'notReady') {
              if (opts.onUnavailable) opts.onUnavailable();
            } else if (opts.onDismiss) {
              opts.onDismiss();
            }
          }
        });
        return;
      }
      if (typeof document === 'undefined') {
        if (opts.onUnavailable) opts.onUnavailable();
        return;
      }
      overlay('reward', config.rewarded.countdownSeconds, function () {
        if (opts.onReward) opts.onReward();
      }, function () {
        if (opts.onDismiss) opts.onDismiss();
      });
    }

    function showInterstitial(opts, nowMs) {
      opts = opts || {};
      var freq = readFreq();
      if (!opts.force && !shouldShowInterstitial(freq, config, nowMs || Date.now())) {
        if (opts.onDone) opts.onDone(false);
        return;
      }
      function finish() {
        freq.levelsSince = 0;
        freq.lastAt = nowMs || Date.now();
        writeFreq(freq);
        if (opts.onDone) opts.onDone(true);
      }
      if (mode() === 'off') {
        if (opts.onDone) opts.onDone(false);
        return;
      }
      if (mode() === 'adsense' && typeof root.adBreak === 'function') {
        root.adBreak({
          type: 'next',
          name: 'next-level',
          adBreakDone: function () { finish(); }
        });
        return;
      }
      if (typeof document === 'undefined') { finish(); return; }
      overlay('interstitial', config.interstitial.countdownSeconds, finish, finish);
    }

    function noteLevelAdvance() {
      var freq = readFreq();
      freq.levelsSince = (freq.levelsSince || 0) + 1;
      writeFreq(freq);
      return freq;
    }

    function bannerHTML(slot) {
      if (!config.enabled) return '';
      var item = config.banners[slot] || config.banners.game;
      if (mode() === 'adsense' && config.displaySlot && isRealPublisher(config.publisherId)) {
        return '<ins class="adsbygoogle ad-banner" data-ad-client="' + config.publisherId +
          '" data-ad-slot="' + config.displaySlot + '" data-ad-format="auto"></ins>';
      }
      return '<a class="ad-banner" href="' + item.href + '" rel="sponsored noopener" target="_blank">' +
        '<span class="ad-kicker">廣告</span><span>' + item.label + '</span></a>';
    }

    function mount(el, slot) {
      if (!el) return;
      el.innerHTML = bannerHTML(slot);
      if (el.querySelector('.adsbygoogle') && root.adsbygoogle) {
        try { (root.adsbygoogle = root.adsbygoogle || []).push({}); } catch (e) { /* 聯播網拒絕時保留空位 */ }
      }
    }

    return {
      config: config,
      mode: mode,
      showRewarded: showRewarded,
      showInterstitial: showInterstitial,
      noteLevelAdvance: noteLevelAdvance,
      mount: mount,
      bannerHTML: bannerHTML,
      isRealPublisher: isRealPublisher
    };
  }

  function memoryStore() {
    var m = {};
    return {
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null; },
      setItem: function (k, v) { m[k] = String(v); }
    };
  }

  var liveStore = (typeof localStorage !== 'undefined') ? localStorage : memoryStore();

  return {
    create: create,
    pure: {
      isRealPublisher: isRealPublisher,
      rewardAllowed: rewardAllowed,
      shouldShowInterstitial: shouldShowInterstitial,
      blankFreq: blankFreq
    },
    memoryStore: memoryStore,
    live: create(resolveConfig(), liveStore, {})
  };
});
