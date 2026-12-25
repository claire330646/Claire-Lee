/**
 * 共用手感：音效、震動、過關紙屑、今日挑戰。
 * 音效用瀏覽器合成，不載入外部檔。設定存在 puzzle10:settings，與關卡進度分開。
 */
(function (root) {
  'use strict';

  var KEY = 'puzzle10:settings';
  var DAILY = 'puzzle10:daily';
  var ctx = null;

  function read() {
    var base = { sound: true, vibrate: true, shake: true, music: false };
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return base;
      var data = JSON.parse(raw);
      if (typeof data.sound === 'boolean') base.sound = data.sound;
      if (typeof data.vibrate === 'boolean') base.vibrate = data.vibrate;
      if (typeof data.shake === 'boolean') base.shake = data.shake;
      if (typeof data.music === 'boolean') base.music = data.music;
      return base;
    } catch (e) {
      return base;
    }
  }
  function write(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* 寫不進去就用這一頁的設定 */ }
  }

  function audio() {
    var AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return null;
    var shared = root.__hamsterAudioCtx;
    if (!shared || shared.state === 'closed') {
      shared = new AC();
      root.__hamsterAudioCtx = shared;
    }
    ctx = shared;
    if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
      try { var pr = ctx.resume(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
    }
    return ctx;
  }

  function tone(freq, dur, type) {
    if (!read().sound) return;
    try {
      var c = audio();
      if (!c) return;
      var o = c.createOscillator();
      var g = c.createGain();
      o.type = type || 'sine';
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.07, c.currentTime + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
      o.connect(g);
      g.connect(c.destination);
      o.start();
      o.stop(c.currentTime + dur + 0.02);
    } catch (e) { /* 沒有音效裝置時照常玩 */ }
  }

  function buzz(ms) {
    if (!read().vibrate || !navigator.vibrate) return;
    try { navigator.vibrate(ms); } catch (e) {}
  }

  function motionOk() {
    return !(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  var musicTimer = 0;
  var musicGain = null;
  /** 自寫的五聲音階，慢速輪播。預設關閉。 */
  var TUNE = [262, 294, 330, 392, 330, 294, 349, 294];
  var tuneAt = 0;

  function stopAll() {
    stopMusic();
  }

  function stopMusic() {
    if (musicTimer) clearInterval(musicTimer);
    musicTimer = 0;
    if (musicGain) {
      try { musicGain.gain.value = 0; } catch (e) {}
    }
  }

  function startMusic() {
    if (!read().music) { stopMusic(); return; }
    var c = audio();
    if (!c || musicTimer) return;
    if (!musicGain) {
      musicGain = c.createGain();
      musicGain.gain.value = 0.02;
      musicGain.connect(c.destination);
    }
    musicTimer = setInterval(function () {
      if (!read().music) { stopMusic(); return; }
      try {
        var o = c.createOscillator();
        var g = c.createGain();
        o.type = 'sine';
        o.frequency.value = TUNE[tuneAt % TUNE.length];
        tuneAt += 1;
        g.gain.setValueAtTime(0.0001, c.currentTime);
        g.gain.exponentialRampToValueAtTime(0.9, c.currentTime + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.55);
        o.connect(g);
        g.connect(musicGain);
        o.start();
        o.stop(c.currentTime + 0.6);
      } catch (e) {}
    }, 700);
  }

  var api = {
    read: read,
    toggle: function (name) {
      var data = read();
      data[name] = !data[name];
      write(data);
      if (name === 'sound' && data.sound) tone(660, 0.08, 'triangle');
      if (name === 'music') { if (data.music) startMusic(); else stopMusic(); }
      return data;
    },
    shake: function () {
      var pref = read();
      if (!pref.shake || !motionOk()) return;
      document.body.classList.remove('screen-shake');
      void document.body.offsetWidth;
      document.body.classList.add('screen-shake');
    },
    tap: function () { tone(520, 0.05, 'triangle'); buzz(8); },
    ok: function () { tone(740, 0.08, 'sine'); buzz(12); },
    bad: function () { tone(180, 0.09, 'square'); buzz(18); api.shake(); },
    /** 車滑出：兩聲往上。 */
    drive: function () {
      tone(360, 0.05, 'triangle');
      setTimeout(function () { tone(540, 0.1, 'triangle'); }, 55);
      buzz(10);
    },
    /** 球倒出的輕聲；湊滿再補一聲高音。 */
    pour: function () { tone(470, 0.06, 'sine'); },
    fill: function () {
      tone(660, 0.05, 'sine');
      setTimeout(function () { tone(920, 0.12, 'sine'); }, 60);
      buzz(12);
    },
    /** 方塊落下；連消再加一聲更高的。 */
    drop: function () { tone(210, 0.05, 'triangle'); buzz(8); },
    burst: function (mult) {
      var m = mult || 1;
      tone(480 + m * 70, 0.07, 'sine');
      if (m > 1) setTimeout(function () { tone(720 + m * 40, 0.11, 'triangle'); }, 65);
      buzz(12);
    },
    /** 走到新的節點，音高跟著步數往上。 */
    link: function (step) { tone(400 + Math.min(10, step || 1) * 32, 0.04, 'triangle'); },
    /** 三連：三聲短音。 */
    match: function () {
      tone(500, 0.04, 'sine');
      setTimeout(function () { tone(640, 0.04, 'sine'); }, 50);
      setTimeout(function () { tone(800, 0.1, 'sine'); }, 100);
      buzz(14);
    },
    /** 環轉一格的喀噠。 */
    tick: function () { tone(980, 0.025, 'square'); buzz(6); },
    wins: {
      platform: [392, 523],
      balls: [659, 880],
      blocks: [349, 466],
      stroke: [554, 698],
      shelf: [494, 740],
      rings: [330, 494]
    },
    stageUp: function () {
      tone(523, 0.06, 'sine');
      setTimeout(function () { tone(784, 0.08, 'triangle'); }, 70);
    },
    win: function (gameId) {
      var notes = api.wins[gameId] || api.wins.platform;
      notes.forEach(function (freq, i) {
        setTimeout(function () { tone(freq, 0.05, 'triangle'); }, i * 45);
      });
    },
    celebrate: function (gameId) {
      api.win(gameId);
      var card = document.querySelector('.modal-card');
      if (!card) return;
      for (var i = 0; i < 16; i++) {
        var bit = document.createElement('i');
        bit.className = 'confetti';
        bit.style.left = (8 + (i * 5.5) % 84) + '%';
        bit.style.background = ['#e06a3c', '#1f7a6b', '#e6b325', '#2f7de1', '#8a5cd0'][i % 5];
        bit.style.animationDelay = ((i % 6) * 0.04) + 's';
        card.appendChild(bit);
      }
    },
    /** 關卡制遊戲。磚格工坊是計分局，不進今日挑戰。 */
    roster: [
      { id: 'platform', slug: '01-platform', title: '月台疏通', levels: 100 },
      { id: 'balls', slug: '02-balls', title: '彩球歸位', levels: 100 },
      { id: 'stroke', slug: '04-stroke', title: '摺線工坊', levels: 100 },
      { id: 'shelf', slug: '05-shelf', title: '貨架三連', levels: 100 },
      { id: 'rings', slug: '06-rings', title: '旋紋解鎖', levels: 100 }
    ],
    dateKey: function () {
      try {
        return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
      } catch (e) {
        return new Date().toISOString().slice(0, 10);
      }
    },
    challenge: function () {
      var day = api.dateKey();
      var n = 0;
      for (var i = 0; i < day.length; i++) n = (n * 33 + day.charCodeAt(i)) >>> 0;
      var game = api.roster[n % api.roster.length];
      var level = (n % game.levels) + 1;
      var rec = {};
      try { rec = JSON.parse(localStorage.getItem(DAILY) || '{}'); } catch (e) { rec = {}; }
      return { date: day, game: game, level: level, claimed: rec.date === day && !!rec.claimed };
    },
    /**
     * 過關時呼叫。只有今天指定的那一關、而且今天還沒領，才加 30 星幣。
     * 不改解鎖進度。
     */
    onClear: function (gameId, levelId) {
      var ch = api.challenge();
      if (ch.claimed || ch.game.id !== gameId || ch.level !== levelId) return 0;
      try { localStorage.setItem(DAILY, JSON.stringify({ date: ch.date, claimed: true })); } catch (e) { return 0; }
      if (root.Economy && root.Economy.grantBonus) root.Economy.grantBonus(30);
      return 30;
    }
  };

  root.addEventListener('pagehide', stopAll);
  document.addEventListener('pointerdown', function () {
    audio();
    if (read().music) startMusic();
  }, { once: true });
  root.Feel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
