/* ===== pass.js (v25.4.0): Candy Crush Dual-Track Pass ($4.99), Deluxe 3D Card-Flip Gacha, Universal Gift Delivery, Offline Claim & Rule Help ===== */
(function (root) {
  'use strict';

  var STORAGE_KEY = 'hamster_pass_v1';
  var META_KEY = 'puzzle10:hamster-meta';
  var PTS_PER_TIER = 20; // legacy v25.7 scale (migration only)
  /* v25.10.0 AAA Anti-Inflation 30-Tier Escalating Curve (Royal Match / Homescapes):
     normal +1, hard +3, super +5 (avg ~1.6 pts/level).
     Tiers 1-5: 1-3 levels/tier [2,3,3,4,5] (17 pts)
     Tiers 6-15: 5-12 levels/tier [8,10,11,13,14,16,17,18,19,20] (146 pts)
     Tiers 16-30: 15-30 levels/tier [24,25,27,29,30,32,34,35,37,39,41,42,44,46,48] (533 pts)
     Total = 696 pts (~400-435 level clears across 30 tiers, ~3 weeks of steady play). */
  /* v25.11.2 Anti-Inflation Pacing: BOTH Free & Gold tracks stay 30/30 FULL.
     Day-1 typical play (~10-20 levels = 16-32 pts) unlocks ~2-3 tiers (max ~4 tiers/day).
     Total = 714 pts (~446 levels across 30 tiers, ~3 weeks steady play). */
  var TIER_COSTS = [
    6, 8, 10, 12, 14,
    15, 16, 17, 18, 19, 20, 21, 22, 23, 24,
    25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 35, 36, 36, 37
  ];
  var LEGACY_COSTS_258 = [4, 5, 6, 7, 10, 12, 15, 17, 19, 22, 24, 27, 32, 36, 44];
  var TIER_CUM = (function () { var a = [0]; for (var i = 0; i < TIER_COSTS.length; i++) a.push(a[i] + TIER_COSTS[i]); return a; })();
  var TOTAL_POINTS = TIER_CUM[TIER_CUM.length - 1];
  function tierCost(t) { return TIER_COSTS[Math.max(0, Math.min(TIER_COSTS.length - 1, t))]; }
  var TOTAL_TIERS = 30;
  var SEASON_DAYS = 30;

  var BOOSTERS = [
    { key: 'slot',    img: 'assets/boosters/slot.png' },
    { key: 'shuffle', img: 'assets/boosters/shuffle.png' },
    { key: 'ret',     img: 'assets/boosters/pickup.png' },
    { key: 'vac',     img: 'assets/boosters/vacuum.png' }
  ];

  /* v25.10.0 Anti-Inflation 30-tier Dual-Track Economy */
  var TIERS = [
    { tier: 1,  free: { kind: 'coin',  amt: 10, label: '+10' },  gold: { kind: 'coin',  amt: 40,  label: '+40'  } },
    { tier: 2,  free: { kind: 'chest', amt: 1,  label: '×1'  },  gold: { kind: 'chest', amt: 2,   label: '×2'   } },
    { tier: 3,  free: { kind: 'coin',  amt: 15, label: '+15' },  gold: { kind: 'coin',  amt: 50,  label: '+50'  } },
    { tier: 4,  free: { kind: 'heart', amt: 20, label: '20m' },  gold: { kind: 'heart', amt: 60,  label: '1h'   } },
    { tier: 5,  free: { kind: 'coin',  amt: 20, label: '+20' },  gold: { kind: 'coin',  amt: 60,  label: '+60'  } },
    { tier: 6,  free: { kind: 'chest', amt: 1,  label: '×1'  },  gold: { kind: 'chest', amt: 3,   label: '×3'   } },
    { tier: 7,  free: { kind: 'coin',  amt: 20, label: '+20' },  gold: { kind: 'coin',  amt: 60,  label: '+60'  } },
    { tier: 8,  free: { kind: 'heart', amt: 30, label: '30m' },  gold: { kind: 'heart', amt: 90,  label: '1.5h' } },
    { tier: 9,  free: { kind: 'coin',  amt: 25, label: '+25' },  gold: { kind: 'coin',  amt: 80,  label: '+80'  } },
    { tier: 10, free: { kind: 'chest', amt: 1,  label: '×1'  },  gold: { kind: 'chest', amt: 3,   label: '×3'   } },
    { tier: 11, free: { kind: 'coin',  amt: 30, label: '+30' },  gold: { kind: 'coin',  amt: 80,  label: '+80'  } },
    { tier: 12, free: { kind: 'heart', amt: 30, label: '30m' },  gold: { kind: 'heart', amt: 90,  label: '1.5h' } },
    { tier: 13, free: { kind: 'coin',  amt: 30, label: '+30' },  gold: { kind: 'coin',  amt: 90,  label: '+90'  } },
    { tier: 14, free: { kind: 'coin',  amt: 30, label: '+30' },  gold: { kind: 'coin',  amt: 100, label: '+100' } },
    { tier: 15, free: { kind: 'chest', amt: 1,  label: '×1'  },  gold: { kind: 'chest', amt: 3,   label: '×3'   } },
    { tier: 16, free: { kind: 'coin',  amt: 30, label: '+30' },  gold: { kind: 'coin',  amt: 100, label: '+100' } },
    { tier: 17, free: { kind: 'heart', amt: 30, label: '30m' },  gold: { kind: 'heart', amt: 90,  label: '1.5h' } },
    { tier: 18, free: { kind: 'coin',  amt: 35, label: '+35' },  gold: { kind: 'coin',  amt: 100, label: '+100' } },
    { tier: 19, free: { kind: 'chest', amt: 1,  label: '×1'  },  gold: { kind: 'chest', amt: 3,   label: '×3'   } },
    { tier: 20, free: { kind: 'coin',  amt: 40, label: '+40' },  gold: { kind: 'coin',  amt: 120, label: '+120' } },
    { tier: 21, free: { kind: 'heart', amt: 30, label: '30m' },  gold: { kind: 'heart', amt: 90,  label: '1.5h' } },
    { tier: 22, free: { kind: 'coin',  amt: 40, label: '+40' },  gold: { kind: 'coin',  amt: 120, label: '+120' } },
    { tier: 23, free: { kind: 'chest', amt: 1,  label: '×1'  },  gold: { kind: 'chest', amt: 3,   label: '×3'   } },
    { tier: 24, free: { kind: 'coin',  amt: 45, label: '+45' },  gold: { kind: 'coin',  amt: 120, label: '+120' } },
    { tier: 25, free: { kind: 'heart', amt: 30, label: '30m' },  gold: { kind: 'heart', amt: 90,  label: '1.5h' } },
    { tier: 26, free: { kind: 'coin',  amt: 50, label: '+50' },  gold: { kind: 'coin',  amt: 140, label: '+140' } },
    { tier: 27, free: { kind: 'chest', amt: 1,  label: '×1'  },  gold: { kind: 'chest', amt: 3,   label: '×3'   } },
    { tier: 28, free: { kind: 'coin',  amt: 50, label: '+50' },  gold: { kind: 'coin',  amt: 150, label: '+150' } },
    { tier: 29, free: { kind: 'heart', amt: 30, label: '30m' },  gold: { kind: 'heart', amt: 90,  label: '1.5h' } },
    { tier: 30, free: { kind: 'chest', amt: 1,  label: '×1'  },  gold: { kind: 'chest', amt: 3,   label: '×3', grand: true } }
  ];

  function lang() {
    return (root.I18n && root.I18n.lang) ? root.I18n.lang() : 'zh-TW';
  }
  var ADS_SCOPE_TEXT = {"zh-TW":"移除底部橫幅廣告與關卡之間強制跳出的影片廣告；自願獎勵影片（2 倍獎勵、保住連勝）仍可自由選擇觀看。","zh-CN":"移除底部横幅广告与关卡之间强制弹出的视频广告；自愿奖励视频（2 倍奖励、保住连胜）仍可自由选择观看。","en":"Removes bottom banner ads and forced pop-up video ads between levels. Optional reward videos (2x rewards, keep streak) remain available.","ja":"下部バナー広告とステージ間に強制表示される動画広告を削除します。任意の報酬動画（2倍報酬・連続勝利の維持）は引き続き視聴できます。","ko":"하단 배너 광고와 레벨 사이에 강제로 표시되는 동영상 광고를 제거해요. 선택형 보상 동영상(2배 보상, 연승 유지)은 계속 볼 수 있어요."};
  function L(map) {
    var l = lang();
    return (map && (map[l] || map['zh-TW'] || map.en)) || '';
  }

  function todayKey() {
    var d = new Date();
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }

  function currentSeasonId() {
    var d = new Date();
    var m = d.getMonth() + 1;
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m;
  }

  function defaultState() {
    return {
      seasonId: currentSeasonId(),
      points: 0, scale: 2510,
      goldUnlocked: false,
      lastCheckIn: '',
      claimedFree: {},
      claimedGold: {},
      pendingOffline: null
    };
  }

  function formatHeartDurationLabel(mins) {
    var m = Math.max(0, Number(mins) || 0);
    if (m >= 60) {
      var hrs = Math.round(m / 6) / 10;
      return L({ 'zh-TW': hrs + '小時', 'zh-CN': hrs + '小时', en: hrs + 'h', ja: hrs + '時間', ko: hrs + '시간' });
    }
    return L({ 'zh-TW': m + '分鐘', 'zh-CN': m + '分钟', en: m + 'm', ja: m + '分', ko: m + '분' });
  }
  function formatRewardLabel(r) {
    if (!r) return '';
    if (r.kind === 'heart') return formatHeartDurationLabel(r.amt);
    return r.label || '';
  }
  function formatDateYMD(ts) {
    var d = new Date(Number(ts) || Date.now());
    var y = d.getFullYear();
    var mo = String(d.getMonth() + 1).padStart(2, '0');
    var da = String(d.getDate()).padStart(2, '0');
    return y + '/' + mo + '/' + da;
  }
  function nextSeasonResetLabel() {
    var d = new Date();
    var ny = d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear();
    var nm = d.getMonth() === 11 ? 1 : d.getMonth() + 2;
    var dateStr = ny + '/' + String(nm).padStart(2, '0') + '/01 00:00';
    return L({
      'zh-TW': '下次賽季重置：' + dateStr,
      'zh-CN': '下次赛季重置：' + dateStr,
      en: 'Next Season Reset: ' + dateStr,
      ja: '次回シーズンリセット：' + dateStr,
      ko: '다음 시즌 초기화: ' + dateStr
    });
  }
  function notifyGoldExpiredIfNeeded(st) {
    if (!st || !st.goldJustExpired) return false;
    st.goldJustExpired = false;
    st.goldExpiredNoticeShown = true;
    writeState(st);
    var msg = L({
      'zh-TW': '黃金通行證（90 天）已到期，可隨時重新解鎖！',
      'zh-CN': '黄金通行证（90 天）已到期，可随时重新解锁！',
      en: 'Your 90-day Golden Pass has expired. You can unlock it again anytime!',
      ja: '黄金パス（90日間）の期限が切れました。いつでも再解放できます！',
      ko: '황금 패스(90일)가 만료되었어요. 언제든 다시 잠금 해제할 수 있어요!'
    });
    if (root.HamsterLobby && root.HamsterLobby.toast) root.HamsterLobby.toast(msg);
    return true;
  }

  function readState() {
    var st = defaultState();
    try {
      var raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        st.seasonId = raw.seasonId || st.seasonId;
        st.points = Math.max(0, Number(raw.points) || 0);
        if (raw.scale !== 2510) {
          if (raw.scale === 258) {
            // Migrate v25.8/v25.9 15-tier saves smoothly onto v25.10 30-tier curve preserving reached tier progress
            var cumOld = [0];
            for (var mi = 0; mi < LEGACY_COSTS_258.length; mi++) cumOld.push(cumOld[mi] + LEGACY_COSTS_258[mi]);
            var oT = 0;
            while (oT < LEGACY_COSTS_258.length && st.points >= cumOld[oT + 1]) oT++;
            var oFrac = oT >= LEGACY_COSTS_258.length ? 0 : (st.points - cumOld[oT]) / Math.max(1, LEGACY_COSTS_258[oT]);
            var mappedT = Math.min(TOTAL_TIERS, oT);
            st.points = mappedT >= TOTAL_TIERS ? TOTAL_POINTS : Math.round(TIER_CUM[mappedT] + oFrac * TIER_COSTS[mappedT]);
          } else {
            var oldT = Math.min(TOTAL_TIERS, Math.floor(st.points / 20));
            var oldInto = oldT >= TOTAL_TIERS ? 0 : (st.points % 20) / 20;
            st.points = oldT >= TOTAL_TIERS ? TOTAL_POINTS : Math.round(TIER_CUM[oldT] + oldInto * TIER_COSTS[oldT]);
          }
        }
        st.scale = 2510;
        if (raw.scale !== 2510) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch (eM) {} }
        st.goldPermanent = !!raw.goldPermanent;
        st.goldExpiresAt = Number(raw.goldExpiresAt) || 0;
        st.goldExpiredNoticeShown = !!raw.goldExpiredNoticeShown;
        st.goldJustExpired = !!raw.goldJustExpired;
        var expiredNow = !st.goldPermanent && st.goldExpiresAt > 0 && st.goldExpiresAt <= Date.now();
        if (expiredNow && (raw.goldUnlocked || !st.goldExpiredNoticeShown)) {
          st.goldJustExpired = true;
        }
        st.goldUnlocked = st.goldPermanent || (!!raw.goldUnlocked && (!st.goldExpiresAt || st.goldExpiresAt > Date.now()));
        st.lastCheckIn = typeof raw.lastCheckIn === 'string' ? raw.lastCheckIn : '';
        st.claimedFree = (raw.claimedFree && typeof raw.claimedFree === 'object') ? Object.assign({}, raw.claimedFree) : {};
        st.claimedGold = (raw.claimedGold && typeof raw.claimedGold === 'object') ? Object.assign({}, raw.claimedGold) : {};
        st.pendingOffline = raw.pendingOffline || null;
        if (expiredNow && raw.goldUnlocked) {
          writeState(st);
        }
      }
    } catch (e) {}

    /* Season rollover protection: preserve ALL unclaimed reached rewards (especially paid Gold Pass!) into pendingOffline */
    var nowSeason = currentSeasonId();
    if (st.seasonId !== nowSeason) {
      var reached = reachedTier(st);
      var hadGoldInPrevSeason = !!(st.goldPermanent || st.goldUnlocked || (st.goldExpiresAt && st.goldExpiresAt > Date.now()));
      var missed = [];
      for (var i = 0; i < reached; i++) {
        var row = TIERS[i];
        if (!st.claimedFree[row.tier]) missed.push(row.free);
        if (hadGoldInPrevSeason && !st.claimedGold[row.tier]) missed.push(row.gold);
      }
      if (missed.length > 0) {
        st.pendingOffline = mergeOfflineRewards((st.pendingOffline || []).concat(missed));
      }
      st.seasonId = nowSeason;
      st.points = 0;
      st.goldUnlocked = !!(st.goldPermanent || (st.goldExpiresAt && st.goldExpiresAt > Date.now()) || (st.goldUnlocked && !st.goldExpiresAt));
      st.lastCheckIn = '';
      st.claimedFree = {};
      st.claimedGold = {};
      writeState(st);
    }
    return st;
  }

  function writeState(st) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch (e) {}
  }

  function mergeOfflineRewards(list) {
    var coins = 0, hearts = 0, boosters = 0;
    (list || []).forEach(function (r) {
      if (!r) return;
      if (r.kind === 'coin') coins += Number(r.amt) || 0;
      else if (r.kind === 'heart') hearts += Number(r.amt) || 0;
      else if (r.kind === 'chest' || r.kind === 'boost') boosters += Number(r.amt) || 1;
    });
    var out = [];
    if (coins > 0) out.push({ kind: 'coin', amt: coins, label: '+' + coins });
    if (hearts > 0) out.push({ kind: 'heart', amt: hearts, label: formatHeartDurationLabel(hearts) });
    if (boosters > 0) out.push({ kind: 'chest', amt: boosters, label: '×' + boosters });
    return out;
  }

  function reachedTier(st) {
    var p = st.points || 0, t = 0;
    while (t < TOTAL_TIERS && p >= TIER_CUM[t + 1]) t++;
    return t;
  }
  function tierProgress(st) {
    var t = reachedTier(st);
    if (t >= TOTAL_TIERS) return { tier: t, into: 0, need: 0, pct: 100 };
    var into = Math.max(0, (st.points || 0) - TIER_CUM[t]);
    var need = TIER_COSTS[t];
    return { tier: t, into: into, need: need, pct: Math.round((into / need) * 100) };
  }
  function addPassPoints(st, n) {
    st.points = Math.min(TOTAL_POINTS, (st.points || 0) + n);
  }
  function advanceOneTier(st) {
    var t = reachedTier(st);
    if (t >= TOTAL_TIERS) return;
    st.points = TIER_CUM[t + 1];
  }

  function hasGoldPass() {
    var st = readState();
    if (st.goldPermanent) return true;
    if (!st.goldUnlocked) return false;
    if (st.goldExpiresAt && st.goldExpiresAt <= Date.now()) {
      st.goldUnlocked = false;
      writeState(st);
      return false;
    }
    return true;
  }
  var GOLD_PASS_90D_MS = 90 * 24 * 60 * 60 * 1000;
  function grantGoldPass3Months() {
    var st = readState();
    var base = Math.max(Date.now(), Number(st.goldExpiresAt) || 0);
    st.goldExpiresAt = base + GOLD_PASS_90D_MS;
    st.goldUnlocked = true;
    writeState(st);
    if (root.HamsterLobby && root.HamsterLobby.hearts && root.HamsterLobby.hearts.refillFull) {
      root.HamsterLobby.hearts.refillFull();
    }
    syncHud();
    return st;
  }
  function grantGoldPassPermanent() {
    var st = readState();
    st.goldPermanent = true;
    st.goldUnlocked = true;
    writeState(st);
    if (root.HamsterLobby && root.HamsterLobby.hearts && root.HamsterLobby.hearts.refillFull) {
      root.HamsterLobby.hearts.refillFull();
    }
    syncHud();
    return st;
  }

  function canCheckInToday(st) {
    return st.lastCheckIn !== todayKey();
  }

  function getBadgeCount() {
    var st = readState();
    var count = 0;
    for (var i = 0; i < TIERS.length; i++) {
      if (getPassTileState(st, TIERS[i], false).claimable) count++;
      if (getPassTileState(st, TIERS[i], true).claimable) count++;
    }
    return count;
  }

  function playChime(freq, dur) {
    // v25.11.7: respect the single SFX setting (puzzle10:settings via Feel)
    try { if (root.Feel && root.Feel.read && root.Feel.read().sound === false) return; } catch (eS) {}
    try {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return;
      if (!root.__hpassAudio) root.__hpassAudio = new AC();
      var ctx = root.__hpassAudio;
      if (ctx.state === 'suspended') ctx.resume();
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq || 587.33, ctx.currentTime);
      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (dur || 0.24));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + (dur || 0.24));
    } catch (e) {}
  }

  function grantCoins(amt) {
    if (amt <= 0) return;
    if (root.Economy && root.Economy.grantBonus) {
      root.Economy.grantBonus(amt);
    }
    syncHud();
  }

  function grantUnlimitedHearts(minutes) {
    if (minutes <= 0) return;
    if (root.HamsterLobby && root.HamsterLobby.hearts && root.HamsterLobby.hearts.grantUnlimited) {
      root.HamsterLobby.hearts.grantUnlimited(minutes);
    } else {
      try {
        var m = JSON.parse(localStorage.getItem(META_KEY) || '{}');
        var base = Math.max(Date.now(), Number(m.unlimitedHeartsUntil) || 0);
        m.unlimitedHeartsUntil = base + minutes * 60 * 1000;
        localStorage.setItem(META_KEY, JSON.stringify(m));
      } catch (e) {}
    }
    syncHud();
  }

  function grantBoosterKey(key, qty) {
    try {
      var m = JSON.parse(localStorage.getItem(META_KEY) || '{}');
      if (!m.boostInv) { m.boostInv = { slot: 2, shuffle: 2, ret: 2, vac: 2 }; m.boostStarterV2 = true; }
      m.boostInv[key] = (Number(m.boostInv[key]) || 0) + (qty || 1);
      localStorage.setItem(META_KEY, JSON.stringify(m));
    } catch (e) {}
  }

  function pickRandomBoosters(count) {
    var picks = [];
    for (var i = 0; i < count; i++) {
      var b = BOOSTERS[Math.floor(Math.random() * BOOSTERS.length)];
      picks.push(b);
    }
    return picks;
  }

  function syncHud() {
    try {
      var coinEl = document.getElementById('ham-coin-n');
      if (coinEl && root.Economy) coinEl.textContent = String(root.Economy.getState().coins);
      if (root.HamsterLobby && root.HamsterLobby.refreshPassUi) root.HamsterLobby.refreshPassUi();
      if (root.HamsterLobby && root.HamsterLobby.syncHomeChest) root.HamsterLobby.syncHomeChest();
      var ava = document.getElementById('ham-profile');
      if (ava) ava.classList.toggle('is-gold-pass', hasGoldPass());
    } catch (e) {}
  }

  function heroHamsterSrc() {
    try {
      var raw = JSON.parse(localStorage.getItem('puzzle10:hamster-lobby') || '{}');
      var id = Math.max(1, Math.min(6, Number(raw.avatarId) || 1));
      return 'assets/hero-hamster-' + id + '.webp?v=25.11.12-cb9b3a6';
    } catch (e) {
      return 'assets/hero-hamster-1.webp?v=25.11.12-cb9b3a6';
    }
  }

  function rewardIconHtml(r) {
    if (r.kind === 'coin') {
      return '<div class="hpass-ico-wrap"><img src="assets/items/ui_coin_gold.webp?v=25.11.12-cb9b3a6" alt="" draggable="false"></div>';
    }
    if (r.kind === 'heart') {
      var inf = (typeof window !== 'undefined' && window.HamsterV25 && window.HamsterV25.infHeartHtml) ? window.HamsterV25.infHeartHtml(52) : '<span class="ham-inf-heart" style="width:52px;height:52px" aria-hidden="true"><img src="assets/items/ui_heart_3d.webp?v=25.11.12-cb9b3a6" alt=""></span>';
      return '<div class="hpass-ico-wrap">' + inf + '</div>';
    }
    if (r.kind === 'chest') {
      return '<div class="hpass-ico-wrap is-chest"><img src="assets/icons/chest_gold_brown_3d.webp?v=25.11.12-cb9b3a6" alt="" draggable="false"></div>';
    }
    if (r.img) {
      return '<div class="hpass-ico-wrap"><img src="' + r.img + '" alt="" draggable="false"></div>';
    }
    return '<div class="hpass-ico-wrap"><img src="assets/items/ui_gift_3d.webp?v=25.11.12-cb9b3a6" alt="" draggable="false"></div>';
  }

  var CHECK_SVG = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M5 12.5L10 17.5L19 7.5" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var LOCK_SVG = '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2.5" fill="#FEF08A"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#FEF08A" stroke-width="2.4" stroke-linecap="round"/></svg>';

  /* ===== 1. Deluxe 3D Golden Card-Flip Gacha (x1 Free or x3 Gold) ===== */
  function openChestDraw(opts) {
    opts = opts || {};
    var count = Math.max(1, Math.min(3, Math.floor(Number(opts.count) || 1)));
    var existing = document.getElementById('hpass-draw-overlay');
    if (existing) existing.remove();

    var prizes = pickRandomBoosters(3);
    var flippedCount = 0;
    var wonBoosters = [];
    var allDone = false;

    var title = opts.title || (count === 3
      ? L({ 'zh-TW': '黃金寶盒三連抽', 'zh-CN': '黄金宝盒三连抽', en: 'Golden Chest ×3 Draw', ja: '黄金宝箱 3連ガチャ', ko: '황금 보물함 3연 뽑기' })
      : L({ 'zh-TW': '幸運寶盒翻牌抽獎', 'zh-CN': '幸运宝盒翻牌抽奖', en: 'Lucky Chest Card Flip', ja: 'ラッキー宝箱カードめくり', ko: '행운 보물함 카드 뽑기' }));
    var subTxt = count >= 2
      ? L({ 'zh-TW': '點擊金色卡牌翻開 ' + count + ' 顆隨機道具！', 'zh-CN': '点击金色卡牌翻开 ' + count + ' 颗随机道具！', en: 'Tap the golden cards to reveal ' + count + ' boosters!', ja: '黄金カードをタップして' + count + '個ゲット！', ko: '황금 카드를 눌러 부스터 ' + count + '개를 받으세요!' })
      : L({ 'zh-TW': '任選一張金色卡牌翻開道具！', 'zh-CN': '任选一张金色卡牌翻开道具！', en: 'Pick any golden card to reveal your booster!', ja: '好きなカードを1枚選んでめくろう！', ko: '원하는 황금 카드 1장을 골라보세요!' });

    var ov = document.createElement('div');
    ov.id = 'hpass-draw-overlay';
    ov.className = 'hpass-draw-overlay';
    ov.innerHTML =
      '<div class="hpass-draw-card" role="dialog" aria-modal="true">' +
        '<h3 class="hpass-draw-title">' + title + '</h3>' +
        '<p class="hpass-draw-sub" id="hpass-draw-sub">' + subTxt + '</p>' +
        '<div class="hpass-cards-stage" id="hpass-cards-stage">' +
          prizes.map(function (b, idx) {
            return '<div class="hpass-flip-slot is-fan-' + idx + '" data-card-idx="' + idx + '">' +
              '<span class="hpass-flip-burst" aria-hidden="true"></span>' +
              '<div class="hpass-flip-inner">' +
                '<div class="hpass-card-face hpass-card-back">' +
                  '<img src="' + (count === 3 ? 'assets/icons/chest_gold_brown_3d.webp?v=25.11.12-cb9b3a6' : 'assets/items/ui_coin_gold.webp?v=25.11.12-cb9b3a6') + '" alt="" draggable="false">' +
                '</div>' +
                '<div class="hpass-card-face hpass-card-front">' +
                  '<img src="' + b.img + '" alt="" draggable="false">' +
                  '<span class="hpass-qty">×1</span>' +
                '</div>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
        '<button type="button" class="hpass-draw-btn ' + (count === 3 ? 'is-gold' : '') + '" id="hpass-draw-btn">' +
          (count === 3
            ? L({ 'zh-TW': '一鍵全翻！', 'zh-CN': '一键全翻！', en: 'Flip All 3!', ja: 'まとめてめくる！', ko: '한 번에 열기!' })
            : L({ 'zh-TW': '幫我翻牌！', 'zh-CN': '帮我翻牌！', en: 'Flip Card!', ja: 'カードをめくる！', ko: '카드 열기!' })) +
        '</button>' +
      '</div>';

    document.body.appendChild(ov);

    var slots = Array.prototype.slice.call(ov.querySelectorAll('[data-card-idx]'));
    var btn = document.getElementById('hpass-draw-btn');

    function finishReveal() {
      if (allDone) return;
      allDone = true;
      wonBoosters.forEach(function (b) { grantBoosterKey(b.key, 1); });
      if (typeof opts.onGranted === 'function') opts.onGranted(wonBoosters);
      btn.classList.remove('is-gold');
      btn.textContent = L({ 'zh-TW': '收下！', 'zh-CN': '收下！', en: 'Collect!', ja: '受け取る！', ko: '받기!' });
      var sub = document.getElementById('hpass-draw-sub');
      if (sub) sub.textContent = L({ 'zh-TW': '恭喜抽中強力道具！', 'zh-CN': '恭喜抽中强力道具！', en: 'Awesome booster won!', ja: 'アイテムをゲット！', ko: '멋진 부스터를 얻었어요!' });
    }

    function flipSlot(slot, idx, delay) {
      if (slot.classList.contains('is-flipped') || slot.classList.contains('is-dim')) return;
      if (flippedCount >= count) return;
      flippedCount++;
      wonBoosters.push(prizes[idx]);
      setTimeout(function () {
        slot.classList.add('is-wiggle');
        playChime(523.25 + idx * 110, 0.22);
        setTimeout(function () {
          slot.classList.remove('is-wiggle');
          slot.classList.add('is-flipped');
          // v25.11.2 Safari 3D backface fix: explicitly hide card-back croissant coin once flipped
          var backFace = slot.querySelector('.hpass-card-back');
          if (backFace) {
            backFace.style.opacity = '0';
            backFace.style.visibility = 'hidden';
            setTimeout(function () { if (slot.classList.contains('is-flipped') && backFace) backFace.style.display = 'none'; }, 240);
          }
          playChime(783.99 + idx * 90, 0.28);
          if (flippedCount >= count && !allDone) {
            if (count < 3) {
              slots.forEach(function (s) { if (!s.classList.contains('is-flipped')) s.classList.add('is-dim'); });
            }
            finishReveal();
          }
        }, 180);
      }, delay || 0);
    }

    slots.forEach(function (slot, idx) {
      slot.onclick = function () {
        if (allDone) return;
        flipSlot(slot, idx, 0);
      };
    });

    if (opts.fromHomeChest) addHomePassLink(ov, function () { return flippedCount === 0 || allDone; });

    btn.onclick = function () {
      if (allDone) {
        ov.remove();
        syncHud();
        if (typeof opts.onDone === 'function') opts.onDone(wonBoosters);
        return;
      }
      if (count === 1) {
        flipSlot(slots[1], 1, 0);
      } else {
        var d = 0;
        var need = Math.max(0, count - flippedCount);
        for (var si = 0; si < slots.length && need > 0; si++) {
          if (!slots[si].classList.contains('is-flipped') && !slots[si].classList.contains('is-dim')) {
            flipSlot(slots[si], si, d);
            d += 220;
            need--;
          }
        }
      }
    };
  }

  /* ===== 2. Universal 3D Hamster Gift-Pack Delivery & Unboxing ===== */
  function showGiftDelivery(opts) {
    opts = opts || {};
    var existing = document.getElementById('hpass-gift-overlay');
    if (existing) existing.remove();

    var title = opts.title || L({ 'zh-TW': '小倉鼠送來大禮包！', 'zh-CN': '小仓鼠送来大礼包！', en: 'Hamster Gift Delivery!', ja: 'ハムスターからの贈り物！', ko: '햄스터 선물 도착!' });
    var items = Array.isArray(opts.items) && opts.items.length ? opts.items : [
      { kind: 'coin', amt: 150, label: '+150' },
      { kind: 'heart', amt: 90, label: '1.5h' },
      { kind: 'chest', amt: 3, label: '×3' }
    ];
    var opened = false;

    var ov = document.createElement('div');
    ov.id = 'hpass-gift-overlay';
    ov.className = 'hpass-gift-overlay';
    ov.innerHTML =
      '<div class="hpass-gift-card" role="dialog" aria-modal="true">' +
        '<h3 class="hpass-draw-title">' + title + '</h3>' +
        '<div id="hpass-gift-body">' +
          '<div class="hpass-gift-stage">' +
            '<span class="hpass-gift-rays" aria-hidden="true"></span>' +
            '<img class="hpass-gift-ham" src="' + heroHamsterSrc() + '" alt="" draggable="false">' +
            '<img class="hpass-gift-box" id="hpass-gift-box" src="assets/items/ui_gift_3d.webp?v=25.11.12-cb9b3a6" alt="" draggable="false">' +
          '</div>' +
        '</div>' +
        '<button type="button" class="hpass-buy-btn" id="hpass-gift-btn">' +
          L({ 'zh-TW': '點我打開禮包！', 'zh-CN': '点我打开礼包！', en: 'Tap to Open Gift!', ja: 'タップして開封！', ko: '눌러서 선물 열기!' }) +
        '</button>' +
      '</div>';

    document.body.appendChild(ov);

    function openNow() {
      if (opened) {
        ov.remove();
        if (typeof opts.onCollect === 'function') opts.onCollect(items);
        syncHud();
        return;
      }
      opened = true;
      playChime(587.33, 0.2);
      setTimeout(function () { playChime(880, 0.3); }, 120);
      var body = document.getElementById('hpass-gift-body');
      if (body) {
        body.innerHTML = '<div class="hpass-loot-grid">' + items.map(function (it) {
          return '<div class="hpass-loot-item">' + rewardIconHtml(it) + '<span class="hpass-qty">' + (it.label || '') + '</span></div>';
        }).join('') + '</div>';
      }
      var btn = document.getElementById('hpass-gift-btn');
      if (btn) {
        btn.textContent = L({ 'zh-TW': '開心收下', 'zh-CN': '开心收下', en: 'Collect!', ja: '受け取る！', ko: '기쁘게 받기!' });
      }
    }

    document.getElementById('hpass-gift-btn').onclick = openNow;
    var boxEl = document.getElementById('hpass-gift-box');
    if (boxEl) boxEl.onclick = openNow;
    if (opts.fromHomeChest) addHomePassLink(ov);
  }

  /* ===== 3. Dedicated Offline Reward Compensation Modal (離線獎勵補發) ===== */
  function openOfflineClaimModal(items, isPreview) {
    var existing = document.getElementById('hpass-offline-overlay');
    if (existing) existing.remove();

    var list = (items && items.length) ? items : [
      { kind: 'coin', amt: 250, label: '+250' },
      { kind: 'heart', amt: 90, label: '1.5h' },
      { kind: 'chest', amt: 3, label: '×3' }
    ];

    var ov = document.createElement('div');
    ov.id = 'hpass-offline-overlay';
    ov.className = 'hpass-offline-overlay';
    ov.innerHTML =
      '<div class="hpass-gift-card" role="dialog" aria-modal="true">' +
        '<button type="button" class="hpass-x" id="hpass-off-x" aria-label="close">✕</button>' +
        '<h3 class="hpass-draw-title">' + L({ 'zh-TW': '上季未領獎勵補發', 'zh-CN': '上季未领奖励补发', en: 'Previous Season Rewards', ja: '前シーズン未受取報酬', ko: '지난 시즌 미수령 보상' }) + '</h3>' +
        '<p class="hpass-draw-sub">' + L({ 'zh-TW': '已為你完整保留未領取的達標獎勵', 'zh-CN': '已为你完整保留未领取的达标奖励', en: 'Your unclaimed milestone rewards are safely saved', ja: '未受取の達成報酬をしっかり保管しました', ko: '받지 못한 달성 보상을 안전하게 보관했어요' }) + '</p>' +
        '<div class="hpass-loot-grid">' +
          list.map(function (it) {
            return '<div class="hpass-loot-item">' + rewardIconHtml(it) + '<span class="hpass-qty">' + formatRewardLabel(it) + '</span></div>';
          }).join('') +
        '</div>' +
        '<button type="button" class="hpass-buy-btn" id="hpass-off-claim">' +
          L({ 'zh-TW': '一鍵全部領取', 'zh-CN': '一键全部领取', en: 'Claim All Rewards', ja: 'まとめて受け取る', ko: '모두 받기' }) +
        '</button>' +
      '</div>';

    document.body.appendChild(ov);

    function closeOff() { ov.remove(); }
    document.getElementById('hpass-off-x').onclick = closeOff;
    document.getElementById('hpass-off-claim').onclick = function () {
      playChime(659.25, 0.25);
      list.forEach(function (it) {
        if (it.kind === 'coin') grantCoins(it.amt || 0);
        else if (it.kind === 'heart') grantUnlimitedHearts(it.amt || 0);
        else if (it.kind === 'chest') {
          pickRandomBoosters(it.amt || 1).forEach(function (b) { grantBoosterKey(b.key, 1); });
        }
      });
      if (!isPreview) {
        var st = readState();
        st.pendingOffline = null;
        writeState(st);
      }
      closeOff();
      syncHud();
    };
  }

  /* ===== 4. Rule & Scoring Help Modal (6 Competitions/Events + Cute 3D Hamster) ===== */
  var HELP_TOPICS = {
    pass: {
      title: { 'zh-TW': '黃金可頌通行證說明', 'zh-CN': '黄金可颂通行证说明', en: 'Golden Croissant Pass Guide', ja: '黄金クロワッサンパス説明', ko: '황금 크루아상 패스 안내' },
      bullets: [
        {
          'zh-TW': '每過 1 個普通關 +1 分、困難關 +3 分、極度困難關 +5 分，分數集滿該階門檻即升 1 階（越後期每階門檻越高）。',
          'zh-CN': '每过 1 个普通关 +1 分、困难关 +3 分、极度困难关 +5 分，分数集满该阶门槛即升 1 阶（越后期每阶门槛越高）。',
          en: 'Clear levels to earn points: Normal +1, Hard +3, Super Hard +5. Reach each tier threshold to advance (later tiers require more points).',
          ja: 'クリアでポイント獲得：通常+1、ハード+3、スーパーハード+5。必要pt達成で段階アップ（後半ほど必要pt増加）。',
          ko: '클리어 시 포인트 획득: 일반 +1, 어려움 +3, 초고난도 +5. 단계별 목표치를 채우면 승급해요(후반일수록 목표치 증가).'
        },
        {
          'zh-TW': '單買黃金可頌通行證為 US$4.99（效期 3 個月／90 天），解鎖右側黃金倉鼠付費軌（左側免費軌原有看廣告領取規則不變）、愛心上限升級為 8 顆，並享跨月未領獎勵自動補發。',
          'zh-CN': '单买黄金可颂通行证为 US$4.99（效期 3 个月／90 天），解锁右侧黄金仓鼠付费轨（左侧免费轨原有看广告领取规则不变）、爱心上限升级为 8 颗，并享跨月未领奖励自动补发。',
          en: 'Standalone Golden Croissant Pass is US$4.99 (valid 3 months / 90 days): unlocks the right Gold track (left Free track ad rules unchanged), 8 max hearts & cross-month unclaimed reward restoration.',
          ja: '黄金クロワッサンパス単体は US$4.99（有効期間3ヶ月／90日間）。右側のゴールド軌道を解放（左の無料軌道の広告条件は同じ）、最大ハート8、月跨ぎ未受取報酬の自動補填付き。',
          ko: '황금 크루아상 패스 단품은 US$4.99(유효기간 3개월/90일)로 오른쪽 황금 트랙을 해금하며(왼쪽 무료 트랙 광고 조건은 동일), 최대 하트 8개 및 월 변경 시 미수령 보상 자동 지급을 제공해요.'
        },
        {
          'zh-TW': '購買 US$7.99「永久去廣告」可直接升級為「永久黃金可頌通行證」，終身免續期！',
          'zh-CN': '购买 US$7.99「永久去广告」可直接升级为「永久黄金可颂通行证」，终身免续期！',
          en: 'Or buy the US$7.99 Permanent No Ads to upgrade to a Lifetime Golden Croissant Pass!',
          ja: 'US$7.99「永久広告オフ」購入で、黄金クロワッサンパスが永久版にアップグレード！',
          ko: 'US$7.99 「영구 광고 제거」를 구매하면 영구 황금 크루아상 패스로 바로 업그레이드돼요!'
        },
        {"zh-TW":"移除底部橫幅廣告與關卡之間強制跳出的影片廣告；自願獎勵影片（2 倍獎勵、保住連勝）仍可自由選擇觀看。","zh-CN":"移除底部横幅广告与关卡之间强制弹出的视频广告；自愿奖励视频（2 倍奖励、保住连胜）仍可自由选择观看。","en":"Removes bottom banner ads and forced pop-up video ads between levels. Optional reward videos (2x rewards, keep streak) remain available.","ja":"下部バナー広告とステージ間に強制表示される動画広告を削除します。任意の報酬動画（2倍報酬・連続勝利の維持）は引き続き視聴できます。","ko":"하단 배너 광고와 레벨 사이에 강제로 표시되는 동영상 광고를 제거해요. 선택형 보상 동영상(2배 보상, 연승 유지)은 계속 볼 수 있어요."}
      ]
    },
    ranks: {
      title: { 'zh-TW': '起司月度排行說明', 'zh-CN': '起司月度排行说明', en: 'Monthly Cheese Ranks Guide', ja: '月間チーズランキング説明', ko: '월간 치즈 랭킹 안내' },
      bullets: [
        { 'zh-TW': '過關依星數累積起司積分：1 星 +30 分、2 星 +40 分、3 星 +50 分。', 'zh-CN': '过关依星数累积起司积分：1 星 +30 分、2 星 +40 分、3 星 +50 分。', en: 'Earn Cheese Points per level cleared by stars: 1★ +30, 2★ +40, 3★ +50.', ja: 'クリア時の星数に応じてポイント獲得：1★+30、2★+40、3★+50。', ko: '클리어 별 수에 따라 치즈 점수가 쌓여요: 1★ +30, 2★ +40, 3★ +50.' },
        { 'zh-TW': '每月 1 號重置賽季，月底前 3 名免費獲得商城大禮包，第 4～10 名也能領取免費獎勵！', 'zh-CN': '每月 1 号重置赛季，月底前 3 名免费获得商城大礼包，第 4～10 名也能领取免费奖励！', en: 'Resets on the 1st of each month. Top 3 win free shop gift packs, and ranks 4–10 also receive free rewards!', ja: '毎月1日リセット。月末トップ3に豪華ギフト、4〜10位にも無料報酬を進呈！', ko: '매월 1일 초기화! 월말 상위 3명에게 무료 상점 선물팩, 4~10위에게도 무료 보상을 드려요!' },
        { 'zh-TW': '點上方禮物小按鈕可直接查看前 3 名大獎與第 4～10 名獎勵內容。', 'zh-CN': '点上方礼物小按钮可直接查看前 3 名大奖与第 4～10 名奖励内容。', en: 'Tap the gift icon above to view Top 3 grand prizes and ranks 4–10 rewards.', ja: '上のギフトボタンでトップ3賞品と4〜10位報酬をすぐ確認できます。', ko: '위 선물 버튼을 누르면 상위 3위 및 4~10위 보상을 바로 확인할 수 있어요.' }
      ]
    },
    cup: {
      title: { 'zh-TW': '起司星星錦標賽說明', 'zh-CN': '起司星星锦标赛说明', en: 'Cheese Star Cup Guide', ja: 'チーズスター杯説明', ko: '치즈 스타 대회 안내' },
      bullets: [
        { 'zh-TW': '每通關 1 關可獲得 1 顆起司星星，累積星星衝刺名次。', 'zh-CN': '每通关 1 关可获得 1 颗起司星星，累积星星冲刺名次。', en: 'Earn 1 Cheese Star per level cleared to climb the cup rankings.', ja: '1クリアでチーズスター1個獲得、順位を競おう。', ko: '1스테이지 클리어마다 치즈 별 1개를 모아 순위를 올려요.' },
        { 'zh-TW': '活動結束時前 3 名登上頒獎台，免費領取金幣、道具與無限愛心。', 'zh-CN': '活动结束时前 3 名登上领奖台，免费领取金币、道具与无限爱心。', en: 'Finish in the Top 3 when the timer ends to win coins, boosters & unlimited hearts.', ja: '終了時にトップ3入賞でコイン・道具・無限ハート獲得。', ko: '종료 시 상위 3위에 들면 코인, 부스터, 무한 하트를 받아요.' }
      ]
    },
    race: {
      title: { 'zh-TW': '可頌漂流賽說明', 'zh-CN': '可颂漂流赛说明', en: 'Croissant Drift Race Guide', ja: 'クロワッサンレース説明', ko: '크루아상 레이스 안내' },
      bullets: [
        { 'zh-TW': '與對手同場競速，率先闖過指定關卡數即可衝過終點線。', 'zh-CN': '与对手同场竞速，率先闯过指定关卡数即可冲过终点线。', en: 'Race against rivals and be the first to clear the target number of levels.', ja: 'ライバルと競争し、目標クリア数に一番乗りを目指そう。', ko: '라이벌과 경쟁해 목표 스테이지를 가장 먼저 완주해 보세요.' },
        { 'zh-TW': '前 3 名可獲得豐富金幣、道具與無限愛心大獎。', 'zh-CN': '前 3 名可获得丰富金币、道具与无限爱心大奖。', en: 'Top 3 finishers win coins, boosters & unlimited hearts.', ja: 'トップ3にはコイン・道具・無限ハートを贈呈。', ko: '상위 3명에게 코인, 부스터, 무한 하트 보상이 지급돼요.' }
      ]
    },
    macaron: {
      title: { 'zh-TW': '馬卡龍連勝說明', 'zh-CN': '马卡龙连胜说明', en: 'Macaron Win Streak Guide', ja: 'マカロン連勝説明', ko: '마카롱 연승 안내' },
      bullets: [
        { 'zh-TW': '連勝 1 關起免費啟用「2× 加速」。', 'zh-CN': '连胜 1 关起免费启用「2× 加速」。', en: 'From a 1-win streak, enjoy free "2× Speed" boost.', ja: '1連勝から「2×スピード」が無料で有効になります。', ko: '1연승부터 「2× 가속」을 무료로 사용할 수 있어요.' },
        { 'zh-TW': '每 7 連勝盤面出現禮物盒，收集送免費裝飾（抽到重複可看廣告從完整獎池再抽 1 次，仍可能抽到重複）。', 'zh-CN': '每 7 连胜盘面出现礼物盒，收集送免费装饰（抽到重复可看广告从完整奖池再抽 1 次，仍可能抽到重复）。', en: 'Every 7-win streak spawns a board Gift Box with a free decoration (watch an ad for 1 full-pool reroll; duplicates can still happen).', ja: '7連勝ごとに盤面にギフト箱が出現し無料デコ獲得（重複時は広告で全ラインナップから1回再抽選、再重複の可能性あり）。', ko: '매 7연승마다 보드에 선물 상자가 등장해 무료 장식을 드려요(중복 시 광고 보고 전체 풀에서 1회 재추첨, 재중복 가능).' },
        { 'zh-TW': '每 15 連勝觸發「神秘三選一」大獎抽獎。', 'zh-CN': '每 15 连胜触发「神秘三选一」大奖抽奖。', en: 'Every 15-win streak triggers the Mystery 3-Choice Grand Prize draw.', ja: '15連勝ごとに「ミステリー3択」大当たり抽選が発動！', ko: '매 15연승마다 「미스터리 3택 1」 대박 추첨이 열려요.' },
        { 'zh-TW': '若不小心失敗，可動用「保留連勝」功能保住連勝紀錄。', 'zh-CN': '若不小心失败，可动用「保留连胜」功能保住连胜纪录。', en: 'If a level fails, use "Keep Streak" to protect your win streak.', ja: '失敗しても「連勝キープ」機能で連勝記録を守れます。', ko: '실패하더라도 「연승 유지」 기능으로 연승 기록을 지킬 수 있어요.' }
      ]
    },
    squad: {
      title: { 'zh-TW': '烘焙小隊說明', 'zh-CN': '烘焙小队说明', en: 'Baking Squad Guide', ja: 'ベーキング隊説明', ko: '베이킹 팀 안내' },
      bullets: [
        { 'zh-TW': '加入或建立小隊，隊友之間可以每天免費互送愛心。', 'zh-CN': '加入或建立小队，队友之间可以每天免费互送爱心。', en: 'Join or create a squad to send and receive free hearts every day.', ja: 'チームに入って仲間と毎日無料でハートを贈り合おう。', ko: '팀에 가입해 팀원들과 매일 무료로 하트를 주고받아요.' },
        { 'zh-TW': '全隊每週一起累積過關數開啟協力寶箱，並參加週末小隊賽贏大獎。', 'zh-CN': '全队每周一起累积过关数开启协力宝箱，并参加周末小队赛赢大奖。', en: 'Clear levels together each week to unlock Team Chests and win weekend Squad Tournaments.', ja: '毎週みんなでクリア数を貯めて協力宝箱を開け、週末チーム戦に挑もう。', ko: '매주 함께 클리어해 협동 상자를 열고 주말 팀전 보상을 받아보세요.' }
      ]
    }
  };

  function openHelpModal(topicKey) {
    var existing = document.getElementById('hpass-help-overlay');
    if (existing) existing.remove();
    var info = HELP_TOPICS[topicKey] || HELP_TOPICS.pass;

    var ov = document.createElement('div');
    ov.id = 'hpass-help-overlay';
    ov.className = 'hpass-help-overlay';
    ov.innerHTML =
      '<div class="hpass-help-card" role="dialog" aria-modal="true">' +
        '<button type="button" class="hpass-x" id="hpass-help-x" aria-label="close">✕</button>' +
        '<h3 class="hpass-help-title">' + L(info.title) + '</h3>' +
        '<ul class="hpass-help-list">' +
          info.bullets.map(function (b) { return '<li>' + L(b) + '</li>'; }).join('') +
        '</ul>' +
        '<img class="hpass-help-ham" src="' + heroHamsterSrc() + '" alt="" draggable="false">' +
        '<button type="button" class="hpass-buy-btn" id="hpass-help-ok">' +
          L({ 'zh-TW': '我知道了', 'zh-CN': '我知道了', en: 'Got It!', ja: 'わかった！', ko: '알겠어요!' }) +
        '</button>' +
      '</div>';

    document.body.appendChild(ov);
    function closeH() { ov.remove(); }
    document.getElementById('hpass-help-x').onclick = closeH;
    document.getElementById('hpass-help-ok').onclick = closeH;
    ov.addEventListener('click', function (ev) { if (ev.target === ov) closeH(); });
  }

  /* ===== 5. Anti-Accidental-Purchase Confirmation Modal ($4.99) ===== */
  function openConfirmGoldPass(onUnlocked) {
    var existing = document.getElementById('hpass-confirm-overlay');
    if (existing) existing.remove();

    var ov = document.createElement('div');
    ov.id = 'hpass-confirm-overlay';
    ov.className = 'hpass-confirm-overlay';
    ov.innerHTML =
      '<div class="hpass-confirm-card" role="dialog" aria-modal="true">' +
        '<button type="button" class="hpass-x" id="hpass-cf-x" aria-label="close">✕</button>' +
        '<div class="hpass-confirm-inner">' +
          '<h3 class="hpass-confirm-title">' + L({ 'zh-TW': '黃金可頌通行證', 'zh-CN': '黄金可颂通行证', en: 'Golden Croissant Pass', ja: '黄金クロワッサンパス', ko: '황금 크루아상 패스' }) + '</h3>' +
          '<div class="hpass-confirm-hero"><img src="assets/icons/chest_gold_brown_3d.webp?v=25.11.12-cb9b3a6" alt="" draggable="false"></div>' +
          '<div class="hpass-price-stage"><span class="hpass-price-num">US$4.99</span><span class="hpass-price-term">' + L({ 'zh-TW': '效期 3 個月／90 天', 'zh-CN': '效期 3 个月／90 天', en: 'Valid 3 Months / 90 Days', ja: '有効期間 3ヶ月／90日間', ko: '유효기간 3개월 / 90일' }) + '</span></div>' +
          '<div class="hpass-perks">' +
            '<div class="hpass-perk"><img src="assets/items/ui_heart_3d.webp?v=25.11.12-cb9b3a6" alt=""><span>' + L({ 'zh-TW': '愛心上限升級為 8 顆', 'zh-CN': '爱心上限升级为 8 颗', en: 'Max Hearts upgraded to 8', ja: '最大ハート上限 8 にアップ', ko: '최대 하트 8개로 업그레이드' }) + '</span></div>' +
            '<div class="hpass-perk"><img src="assets/items/ui_crown_3d.webp?v=25.11.12-cb9b3a6" alt=""><span>' + L({ 'zh-TW': '專屬黃金主廚頭像框', 'zh-CN': '专属黄金主厨头像框', en: 'Exclusive Golden Chef Frame', ja: '限定ゴールドシェフ枠', ko: '전용 황금 셰프 프레임' }) + '</span></div>' +
            '<div class="hpass-perk"><img src="assets/items/ui_gift_3d.webp?v=25.11.12-cb9b3a6" alt=""><span>' + L({ 'zh-TW': '立即補領全部已達階梯黃金獎品', 'zh-CN': '立即补领全部已达阶梯黄金奖品', en: 'Instant retroactive Gold track rewards', ja: '達成済みの黄金報酬をすぐ受取', ko: '달성한 모든 황금 보상 즉시 수령' }) + '</span></div>' +
          '</div>' +
          '<button type="button" class="hpass-buy-btn" id="hpass-cf-buy">' +
            L({ 'zh-TW': 'US$4.99 解鎖 3 個月（模擬）', 'zh-CN': 'US$4.99 解锁 3 个月（模拟）', en: 'US$4.99 Unlock 3 Months (Sim)', ja: 'US$4.99 3ヶ月解放（模擬）', ko: 'US$4.99 3개월 잠금 해제 (모의)' }) +
          '</button>' +
          '<p class="hpass-validity-note is-confirm">' + L({
            'zh-TW': '單買效期 3 個月（90 天） · 購買 US$7.99 永久去廣告可直接升級永久！',
            'zh-CN': '单买效期 3 个月（90 天） · 购买 US$7.99 永久去广告可直接升级永久！',
            en: 'Standalone lasts 3 months (90 days) · Buy US$7.99 Permanent No Ads to upgrade to Lifetime!',
            ja: '単体は3ヶ月（90日間）有効 · US$7.99 永久広告オフで永久版に昇格！',
            ko: '단품 유효기간 3개월(90일) · US$7.99 영구 광고 제거 구매 시 영구 업그레이드!'
          }) + '</p>' +
          '<p class="ham-ads-scope">' + L(ADS_SCOPE_TEXT) + '</p>' +
        '</div>' +
      '</div>';

    document.body.appendChild(ov);
    document.getElementById('hpass-cf-x').onclick = function () { ov.remove(); };
    document.getElementById('hpass-cf-buy').onclick = function () {
      grantGoldPass3Months();
      playChime(659.25, 0.2);
      setTimeout(function () { playChime(987.77, 0.3); }, 110);
      ov.remove();
      syncHud();
      if (typeof onUnlocked === 'function') onUnlocked();
    };
  }

  /* ===== 6. Main Dual-Track Pass Modal ===== */

  /* ===== v25.7.0: Golden Croissant Pass Free-Track Every-3rd-Tier Ad Gate & Sequential Blocking (t1355u-t1357u) ===== */
  var VIDEO_AD_SVG = '<svg viewBox="0 0 28 22" width="18" height="14" aria-hidden="true"><rect x="1.5" y="1.5" width="25" height="19" rx="6" fill="#FFFFFF" stroke="#14532D" stroke-width="2"/><path d="M11 6.6v8.8c0 .9 1 1.4 1.7.9l6.6-4.4c.7-.4.7-1.4 0-1.8l-6.6-4.4c-.7-.5-1.7 0-1.7.9z" fill="#16A34A"/></svg>';
  function passNoAdsOwned() {
    try {
      if (localStorage.getItem('puzzle10:hamster-noads') === '1' || localStorage.getItem('puzzle10:hamster-no-ads') === '1') return true;
      var lobby = JSON.parse(localStorage.getItem('puzzle10:hamster-lobby') || '{}');
      var until = Math.max(Number(localStorage.getItem('puzzle10:hamster-noads-until') || 0), Number(lobby.noAdsUntil) || 0);
      return !!lobby.adsPackOwned || until > Date.now();
    } catch (e) { return false; }
  }
  function isFreeAdTier(tierNo) {
    return tierNo > 0 && (tierNo % 3 === 0);
  }
  /* Single source of truth for BOTH tile highlight (.is-claimable) and tile claim handler (P0 fix 2027-01-01) */
  function getPassTileState(st, row, isGold) {
    var tier = reachedTier(st);
    var reached = tier >= row.tier;
    var claimed = isGold ? !!(st.claimedGold && st.claimedGold[row.tier]) : !!(st.claimedFree && st.claimedFree[row.tier]);
    var lockedGold = isGold && !st.goldUnlocked;
    var isAdGate = !isGold && isFreeAdTier(row.tier) && !passNoAdsOwned();
    var blockedBy = !isGold ? firstBlockingFreeAdTier(st, row.tier) : 0;
    var claimable = !!(reached && !claimed && !lockedGold && !blockedBy);
    return {
      reached: reached,
      claimed: claimed,
      lockedGold: lockedGold,
      isAdGate: isAdGate,
      blockedBy: blockedBy,
      claimable: claimable
    };
  }

  function firstBlockingFreeAdTier(st, tierNo) {
    for (var g = 3; g < tierNo; g += 3) {
      if (!st.claimedFree || !st.claimedFree[g]) return g;
    }
    return 0;
  }

  function addHomePassLink(ov, canLeave) {
    if (!ov) return;
    var card = ov.querySelector('.hpass-gift-card, .hpass-draw-card, .ham-stage-prog-card');
    if (!card || card.querySelector('.ham-chest-pass')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'ham-chest-pass';
    b.className = 'ham-chest-pass';
    b.textContent = L({ 'zh-TW': '黃金通行證', 'zh-CN': '黄金通行证', en: 'Golden Pass', ja: '黄金パス', ko: '황금 패스' });
    b.onclick = function () {
      if (typeof canLeave === 'function' && !canLeave()) return;
      ov.remove();
      if (root.HamsterLobby && root.HamsterLobby.showHome) root.HamsterLobby.showHome();
      openPassModal();
    };
    card.appendChild(b);
  }

  function getHomeRewardCount() {
    var st = readState();
    return getBadgeCount() + (st.pendingOffline && st.pendingOffline.length ? 1 : 0);
  }

  function claimNextHome() {
    var st = readState();
    if (st.pendingOffline && st.pendingOffline.length) {
      openOfflineClaimModal(st.pendingOffline, false);
      addHomePassLink(document.getElementById('hpass-offline-overlay'));
      return true;
    }
    for (var i = 0; i < TIERS.length; i++) {
      for (var g = 0; g < 2; g++) {
        var ts = getPassTileState(st, TIERS[i], g === 1);
        if (ts.claimable && !ts.isAdGate) {
          openPassModal({ tier: TIERS[i].tier, gold: g === 1 });
          return true;
        }
      }
    }
    // Rewarded-ad rewards remain voluntary: the player chooses them in the original Pass.
    if (getBadgeCount() > 0) { openPassModal(); return true; }
    return false;
  }

  function openPassModal(homeMode) {
    var home = homeMode && typeof homeMode === 'object' && homeMode.tier ? homeMode : null;
    var prevScrollTop = 0;
    var existing = document.getElementById('hpass-overlay');
    if (existing) {
      var prevBody = existing.querySelector('#hpass-body');
      if (prevBody) prevScrollTop = prevBody.scrollTop || 0;
      existing.remove();
    }

    var st = readState();
    var renderedSeasonId = st.seasonId;
    var renderedGoldActive = hasGoldPass();
    notifyGoldExpiredIfNeeded(st);
    var tp = tierProgress(st);
    var tier = tp.tier;
    var into = tp.into;
    var pct = tp.pct;
    var canCheck = canCheckInToday(st);

    var claimWord = L({ 'zh-TW': '領取', 'zh-CN': '领取', en: 'Claim', ja: '受取', ko: '받기' });

    function renderTile(row, isGold) {
      var r = isGold ? row.gold : row.free;
      var ts = getPassTileState(st, row, isGold);
      var reached = ts.reached, claimed = ts.claimed, lockedGold = ts.lockedGold, isAdGate = ts.isAdGate, blockedBy = ts.blockedBy, claimable = ts.claimable;

      var cls = 'hpass-tile' + (isGold ? ' is-gold' : '') + (claimable ? ' is-claimable' : '') + (claimed ? ' is-claimed' : '') + (!reached ? ' is-unreached' : '') + (lockedGold ? ' is-locked-gold' : '') + (isAdGate ? ' is-ad-gate' : '') + (blockedBy ? ' is-ad-blocked' : '');
      var badgeHtml = '';
      if (claimed) badgeHtml = '<span class="hpass-check-badge" aria-hidden="true">' + CHECK_SVG + '</span>';
      else if (blockedBy) badgeHtml = '<span class="hpass-lock-badge is-seq-lock" title="' + L({ 'zh-TW': '請先看廣告領取第 ' + blockedBy + ' 格', 'zh-CN': '请先看广告领取第 ' + blockedBy + ' 格', en: 'Watch ad to claim Tier ' + blockedBy + ' first', ja: '先に' + blockedBy + '段階の広告受取が必要', ko: blockedBy + '단계 광고 보상 수령 후 해제' }) + '" aria-hidden="true">' + LOCK_SVG + '</span>';
      else if (claimable && isAdGate) badgeHtml = '<span class="hpass-claim-pill is-ad-pill">' + VIDEO_AD_SVG + '<span>' + claimWord + '</span></span>';
      else if (claimable) badgeHtml = '<span class="hpass-claim-pill">' + claimWord + '</span>';
      else if (isAdGate) badgeHtml = '<span class="hpass-ad-corner-badge" aria-label="Ad">' + VIDEO_AD_SVG + '</span>';
      else if (lockedGold) badgeHtml = '<span class="hpass-lock-badge" aria-hidden="true">' + LOCK_SVG + '</span>';
      if (isAdGate && !claimed && !blockedBy) {
        badgeHtml += '<button type="button" class="hpass-noads-logo" data-pass-noads="1" aria-label="去廣告"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="33" r="27" fill="#7D091D"/><circle cx="32" cy="31" r="26" fill="#FFFDF5" stroke="#E6193E" stroke-width="7"/><path d="M15 47 L49 15" stroke="#E6193E" stroke-width="6.5" stroke-linecap="round"/><text x="32" y="38.5" text-anchor="middle" font-size="21" font-weight="900" fill="#FFFDF2" stroke="#3D1206" stroke-width="4.5" paint-order="stroke fill">ADS</text></svg></button>';
      }

      return '<button type="button" class="' + cls + '" data-track="' + (isGold ? 'gold' : 'free') + '" data-tier="' + row.tier + '"' + (isAdGate ? ' data-ad-gate="1"' : '') + (blockedBy ? ' data-blocked-by="' + blockedBy + '"' : '') + '>' +
        badgeHtml +
        rewardIconHtml(r) +
        '<span class="hpass-qty">' + formatRewardLabel(r) + '</span>' +
      '</button>';
    }

    var rowsHtml = TIERS.map(function (row) {
      var reached = tier >= row.tier;
      return '<div class="hpass-row' + (reached ? ' is-reached' : '') + '">' +
        renderTile(row, false) +
        '<div class="hpass-spine"><span class="hpass-num">' + row.tier + '</span></div>' +
        renderTile(row, true) +
      '</div>';
    }).join('');

    var ov = document.createElement('div');
    ov.id = 'hpass-overlay';
    ov.className = 'hpass-overlay';
    ov.innerHTML =
      '<div class="hpass-modal" role="dialog" aria-modal="true" aria-label="Golden Croissant Pass">' +
        '<button type="button" class="hpass-help-btn" id="hpass-help-btn" aria-label="Help">?</button>' +
        '<button type="button" class="hpass-x" id="hpass-close-x" aria-label="Close">✕</button>' +
        '<div class="hpass-head">' +
          '<span class="hpass-head-rays" aria-hidden="true"></span>' +
          '<div class="hpass-title-row">' +
            '<img class="hpass-head-chest" src="assets/icons/chest_gold_brown_3d.webp?v=25.11.12-cb9b3a6" alt="" draggable="false">' +
            '<div class="hpass-ribbon"><h2>' + L({ 'zh-TW': '黃金可頌通行證', 'zh-CN': '黄金可颂通行证', en: 'Golden Pass', ja: '黄金パス', ko: '황금 패스' }) + '</h2></div>' +
          '</div>' +
          '<div class="hpass-prog-wrap">' +
            '<span class="hpass-tier-pill">' + L({ 'zh-TW': '第 ', 'zh-CN': '第 ', en: 'Tier ', ja: '第', ko: '' }) + tier + L({ 'zh-TW': ' 階', 'zh-CN': ' 阶', en: '', ja: '段階', ko: '단계' }) + '</span>' +
            '<div class="hpass-bar-box">' +
              '<div class="hpass-bar-fill" style="width:' + pct + '%"></div>' +
              '<span class="hpass-bar-txt">' + (tier >= TOTAL_TIERS ? 'MAX' : (into + ' / ' + tp.need)) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="hpass-actions is-centered">' +
            (hasGoldPass()
              ? '<span class="hpass-gold-badge"><img src="assets/items/ui_crown_3d.webp?v=25.11.12-cb9b3a6" alt="">' + (st.goldPermanent
                  ? L({ 'zh-TW': '永久黃金倉鼠已開啟', 'zh-CN': '永久黄金仓鼠已开启', en: 'Lifetime Gold Active', ja: '永久ゴールド解放済', ko: '영구 황금 활성' })
                  : (function () { var expTs = st.goldExpiresAt || (Date.now() + GOLD_PASS_90D_MS); var dLeft = Math.max(1, Math.ceil((expTs - Date.now()) / 86400000)); var expDate = formatDateYMD(expTs); return L({ 'zh-TW': '黃金倉鼠已開啟 · 至 ' + expDate + '（剩 ' + dLeft + ' 天）', 'zh-CN': '黄金仓鼠已开启 · 至 ' + expDate + '（剩 ' + dLeft + ' 天）', en: 'Gold Active · until ' + expDate + ' (' + dLeft + 'd left)', ja: '黄金解放済 · ' + expDate + 'まで（残り' + dLeft + '日）', ko: '황금 활성 · ' + expDate + '까지 (' + dLeft + '일 남음)' }); })()) + '</span>'
              : '<button type="button" class="hpass-unlock-btn" id="hpass-unlock-btn">' + L({ 'zh-TW': '解鎖黃金倉鼠 US$4.99', 'zh-CN': '解锁黄金仓鼠 US$4.99', en: 'Unlock Gold Hamster US$4.99', ja: 'ゴールドハム解放 US$4.99', ko: '황금 햄스터 잠금 해제 US$4.99' }) + '</button>' +
                '<div class="hpass-validity-note">' + L({
                  'zh-TW': 'US$4.99（效期 3 個月／90 天）· 買 US$7.99 永久去廣告直升永久',
                  'zh-CN': 'US$4.99（效期 3 个月／90 天）· 买 US$7.99 永久去广告直升永久',
                  en: 'US$4.99 (Valid 3 months / 90 days) · Upgrade to Lifetime via US$7.99 Permanent No Ads',
                  ja: 'US$4.99（有効期間3ヶ月／90日間）· US$7.99 永久広告オフで永久版へ',
                  ko: 'US$4.99 (유효기간 3개월 / 90일) · US$7.99 영구 광고 제거로 영구 업그레이드'
                }) + '</div>') +
                '<div class="hpass-reset-note" id="hpass-reset-note">' + nextSeasonResetLabel() + '</div>' +
                '<div class="ham-ads-scope">' + L(ADS_SCOPE_TEXT) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="hpass-col-heads">' +
          '<span class="hpass-col-tag is-free">' + L({ 'zh-TW': '可愛倉鼠', 'zh-CN': '可爱仓鼠', en: 'Cute Hamster', ja: 'かわいいハム', ko: '귀여운 햄스터' }) + '</span>' +
          '<span class="hpass-col-mid">' + L({ 'zh-TW': '階梯', 'zh-CN': '阶梯', en: 'TIER', ja: '段階', ko: '단계' }) + '</span>' +
          '<span class="hpass-col-tag is-gold">' + L({ 'zh-TW': '黃金倉鼠', 'zh-CN': '黄金仓鼠', en: 'Gold Hamster', ja: 'ゴールドハム', ko: '황금 햄스터' }) + '</span>' +
        '</div>' +
        '<div class="hpass-body" id="hpass-body">' + rowsHtml + '</div>' +
      '</div>';

    if (home) ov.style.display = 'none';
    document.body.appendChild(ov);
    if (prevScrollTop > 0) { var curBody = document.getElementById('hpass-body'); if (curBody) curBody.scrollTop = prevScrollTop; }

    document.getElementById('hpass-close-x').onclick = function () { ov.remove(); syncHud(); };
    document.getElementById('hpass-help-btn').onclick = function () { openHelpModal('pass'); };
    ov.addEventListener('click', function (ev) { if (ev.target === ov) { ov.remove(); syncHud(); } });

    var checkBtn = document.getElementById('hpass-checkin-btn');
    if (checkBtn && canCheck) {
      checkBtn.onclick = function () {
        var cur = readState();
        if (!canCheckInToday(cur)) return;
        // v25.5.1: 可愛倉鼠 daily check-in ALWAYS requires the 15s rewarded ad (even with No-Ads / Gold Pass).
        var grantCheckIn = function () {
          var c2 = readState();
          if (!canCheckInToday(c2)) return;
          c2.lastCheckIn = todayKey();
          advanceOneTier(c2);
          writeState(c2);
          playChime(659.25, 0.24);
          syncHud();
          openPassModal();
        };
        if (window.HamsterLobby && HamsterLobby.hearts && HamsterLobby.hearts.rewardedAd) {
          HamsterLobby.hearts.rewardedAd({ placement: 'cute_checkin', onReward: grantCheckIn });
        } else if (window.Ads && Ads.showRewarded) {
          Ads.showRewarded({ placement: 'cute_checkin', onReward: grantCheckIn });
        }
        return;
        cur.lastCheckIn = todayKey();
        advanceOneTier(cur);
        writeState(cur);
        playChime(659.25, 0.24);
        syncHud();
        openPassModal();
      };
    }

    var unlockBtn = document.getElementById('hpass-unlock-btn');
    if (unlockBtn) {
      unlockBtn.onclick = function () {
        openConfirmGoldPass(function () { openPassModal(); });
      };
    }

    ov.querySelectorAll('[data-pass-noads]').forEach(function (btn) {
      btn.onclick = function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        var passOv = document.getElementById('hpass-overlay');
        if (passOv) passOv.remove();
        if (window.HamsterLobby && HamsterLobby.openNoAds) HamsterLobby.openNoAds();
        else if (window.HamsterLobby && HamsterLobby.openFeature) HamsterLobby.openFeature('noads');
      };
    });
    function returnToSource() {
      if (home) { var current = document.getElementById('hpass-overlay'); if (current) current.remove(); return; }
      openPassModal();
    }
    ov.querySelectorAll('.hpass-tile').forEach(function (tile) {
      tile.onclick = function () {
        var track = tile.getAttribute('data-track');
        var isGold = track === 'gold';
        var tierNo = Number(tile.getAttribute('data-tier'));
        var cur = readState();
        if (cur.seasonId !== renderedSeasonId) {
          returnToSource();
          syncHud();
          if (cur.pendingOffline && cur.pendingOffline.length) {
            openOfflineClaimModal(cur.pendingOffline, false);
          } else if (root.HamsterLobby && root.HamsterLobby.toast) {
            root.HamsterLobby.toast(L({ 'zh-TW': '新賽季已開始，畫面已更新！', 'zh-CN': '新赛季已开始，画面已更新！', en: 'New season started — view updated!', ja: '新シーズン開始！画面を更新しました', ko: '새 시즌이 시작되어 화면을 갱신했어요!' }));
          }
          return;
        }
        if (hasGoldPass() !== renderedGoldActive) {
          returnToSource();
          syncHud();
          return;
        }
        var row = TIERS[tierNo - 1];
        if (!row) return;
        var ts = getPassTileState(cur, row, isGold);
        if (ts.lockedGold) {
          openConfirmGoldPass(function () { openPassModal(); });
          return;
        }
        if (ts.blockedBy) {
          tile.classList.remove('is-shake-lock');
          void tile.offsetWidth;
          tile.classList.add('is-shake-lock');
          if (root.HamsterLobby && root.HamsterLobby.toast) {
            root.HamsterLobby.toast(L({
              'zh-TW': '請先看廣告領取第 ' + ts.blockedBy + ' 格！',
              'zh-CN': '请先看广告领取第 ' + ts.blockedBy + ' 格！',
              en: 'Claim Tier ' + ts.blockedBy + ' first!',
              ja: '先に第' + ts.blockedBy + '段階を受け取ってね！',
              ko: ts.blockedBy + '단계 보상을 먼저 받으세요!'
            }));
          }
          return;
        }
        if (!ts.claimable) return;

        function executeClaim() {
          var cNow = readState();
          if (cNow.seasonId !== renderedSeasonId) {
            returnToSource();
            syncHud();
            if (cNow.pendingOffline && cNow.pendingOffline.length) openOfflineClaimModal(cNow.pendingOffline, false);
            return;
          }
          var tsNow = getPassTileState(cNow, row, isGold);
          if (!tsNow.claimable) return;
          var mNow = isGold ? cNow.claimedGold : cNow.claimedFree;
          var reward = track === 'gold' ? row.gold : row.free;
          function markClaimedNow() {
            var cMark = readState();
            if (cMark.seasonId !== cNow.seasonId) return;
            var mMark = isGold ? cMark.claimedGold : cMark.claimedFree;
            mMark[tierNo] = true;
            writeState(cMark);
            syncHud();
          }

        if (reward.kind === 'coin') {
          grantCoins(reward.amt);
          mNow[tierNo] = true;
          writeState(cNow);
          syncHud();
          playChime(783.99, 0.22);
          tile.classList.remove('is-claimable');
          tile.classList.add('is-claimed');
          var pill = tile.querySelector('.hpass-claim-pill');
          if (pill) pill.outerHTML = '<span class="hpass-check-badge" aria-hidden="true">' + CHECK_SVG + '</span>';
          if (!isGold && isFreeAdTier(tierNo) && !home) openPassModal();
          if (home) {
            showGiftDelivery({
              fromHomeChest: true,
              title: L({ 'zh-TW': '通行證小禮物！', 'zh-CN': '通行证小礼物！', en: 'Pass Gift!', ja: 'パスの贈り物！', ko: '패스 선물!' }),
              items: [{ kind: reward.kind, amt: reward.amt, label: formatRewardLabel(reward) }],
              onCollect: function () { syncHud(); }
            });
          }
        } else if (reward.kind === 'heart') {
          grantUnlimitedHearts(reward.amt);
          mNow[tierNo] = true;
          writeState(cNow);
          syncHud();
          playChime(783.99, 0.22);
          tile.classList.remove('is-claimable');
          tile.classList.add('is-claimed');
          var pillH = tile.querySelector('.hpass-claim-pill');
          if (pillH) pillH.outerHTML = '<span class="hpass-check-badge" aria-hidden="true">' + CHECK_SVG + '</span>';
          if (!isGold && isFreeAdTier(tierNo) && !home) openPassModal();
          if (home) {
            showGiftDelivery({
              fromHomeChest: true,
              title: L({ 'zh-TW': '通行證小禮物！', 'zh-CN': '通行证小礼物！', en: 'Pass Gift!', ja: 'パスの贈り物！', ko: '패스 선물!' }),
              items: [{ kind: reward.kind, amt: reward.amt, label: formatRewardLabel(reward) }],
              onCollect: function () { syncHud(); }
            });
          }
        } else if (reward.kind === 'chest') {
          // v25.11.12-fix2: mark claimed ONLY inside onGranted() after boosters are granted (no loss on mid-flip reload)
          if (reward.grand) {
            showGiftDelivery({
              fromHomeChest: !!home,
              title: L({ 'zh-TW': '黃金通行證終極大禮包！', 'zh-CN': '黄金通行证终极大礼包！', en: 'Golden Pass Grand Finale!', ja: '黄金パス豪華大ギフト！', ko: '황금 패스 최종 대선물!' }),
              items: [{ kind: 'chest', amt: 3, label: '×3' }],
              onCollect: function () {
                openChestDraw({ fromHomeChest: !!home, count: 3, onGranted: markClaimedNow, onDone: returnToSource });
              }
            });
          } else {
            openChestDraw({ fromHomeChest: !!home, count: reward.amt, onGranted: markClaimedNow, onDone: returnToSource });
          }
        }
        }

        // Paid Gold track (黃金倉鼠) NEVER requires an ad — instant claim!
        // Free track every 3rd tier (3, 6, 9, 12, 15) ALWAYS requires watching a rewarded ad (even with No-Ads)!
        if (track === 'free' && isFreeAdTier(tierNo) && !passNoAdsOwned()) {
          if (window.HamsterLobby && HamsterLobby.hearts && HamsterLobby.hearts.rewardedAd) {
            HamsterLobby.hearts.rewardedAd({ placement: 'pass_free_ad_tier_' + tierNo, onReward: executeClaim });
          } else if (window.Ads && Ads.showRewarded) {
            Ads.showRewarded({ placement: 'pass_free_ad_tier_' + tierNo, onReward: executeClaim });
          }
          return;
        }
        executeClaim();
      };
    });
    if (home) {
      ov.remove();
      var selected = ov.querySelector('.hpass-tile[data-track="' + (home.gold ? 'gold' : 'free') + '"][data-tier="' + home.tier + '"]');
      if (selected) selected.onclick();
    }
  }

  function onLevelWin(pace) {
    var st = readState();
    var add = pace === 'super' ? 5 : (pace === 'hard' ? 3 : 1);
    addPassPoints(st, add);
    writeState(st);
    syncHud();
  }

  function checkAutoOfflineClaim() {
    var st = readState();
    if (st.pendingOffline && st.pendingOffline.length > 0) {
      setTimeout(function () {
        var cur = readState();
        if (cur.pendingOffline && cur.pendingOffline.length > 0) {
          openOfflineClaimModal(cur.pendingOffline, false);
        }
      }, 900);
    }
  }


  /* ===== v25.6.0: 7-Day Welcome-Back Gift (Existing Players Only; Extra Slot x1 + Infinite Hearts 1h; ZERO coins) ===== */
  var LAST_SEEN_KEY = 'hamster_last_seen_ts';
  var SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

  function triggerWelcomeBackCeremony() {
    var title = L({
      'zh-TW': '好久不見！歡迎回來！',
      'zh-CN': '好久不见！欢迎回来！',
      en: 'Welcome Back, Chef!',
      ja: 'おかえりなさい！',
      ko: '오랜만이에요! 돌아오셨군요!'
    });
    var items = [
      { kind: 'boost', boost: 'slot', img: 'assets/boosters/slot.png?v=25.11.12-cb9b3a6', amt: 1, label: '空格 ×1' },
      { kind: 'heart', amt: 60, label: '1h' }
    ];
    showGiftDelivery({
      title: title,
      items: items,
      onCollect: function () {
        grantBoosterKey('slot', 1);
        grantUnlimitedHearts(60);
        syncHud();
      }
    });
  }

  function checkWelcomeBack() {
    var now = Date.now();
    var prevRaw = null;
    try { prevRaw = localStorage.getItem(LAST_SEEN_KEY); } catch (e) {}
    if (!prevRaw) {
      try { localStorage.setItem(LAST_SEEN_KEY, String(now)); } catch (e2) {}
      return false;
    }
    var prev = Number(prevRaw) || 0;
    try { localStorage.setItem(LAST_SEEN_KEY, String(now)); } catch (e3) {}
    if (prev > 0 && (now - prev) >= SEVEN_DAYS_MS) {
      setTimeout(triggerWelcomeBackCeremony, 450);
      return true;
    }
    return false;
  }

  root._testWelcomeBack = function () {
    triggerWelcomeBackCeremony();
  };

  root.HamsterPass = {
    open: function () { openPassModal(); },
    getHomeRewardCount: getHomeRewardCount,
    claimNextHome: claimNextHome,
    addHomePassLink: addHomePassLink,
    hasGoldPass: hasGoldPass,
    grantGoldPass3Months: grantGoldPass3Months,
    grantGoldPassPermanent: grantGoldPassPermanent,
    getBadgeCount: getBadgeCount,
    onLevelWin: onLevelWin,
    openChestDraw: openChestDraw,
    getTileState: function (tierNo, isGold) { var st = readState(); var row = TIERS[tierNo - 1]; return row ? getPassTileState(st, row, !!isGold) : null; },
    showGiftDelivery: showGiftDelivery,
    checkWelcomeBack: checkWelcomeBack,
    triggerWelcomeBackCeremony: triggerWelcomeBackCeremony,
    previewGiftDelivery: function () {
      showGiftDelivery({
        title: L({ 'zh-TW': '起司月度排行第 1 名大禮包！', 'zh-CN': '起司月度排行第 1 名大礼包！', en: 'Monthly Ranks #1 Gift Pack!', ja: '月間ランキング1位ギフト！', ko: '월간 랭킹 1위 선물!' }),
        items: [
          { kind: 'coin', amt: 150, label: '+150' },
          { kind: 'heart', amt: 90, label: '1.5h' },
          { kind: 'chest', amt: 3, label: '×3' }
        ]
      });
    },
    previewOfflineClaim: function () {
      openOfflineClaimModal([
        { kind: 'coin', amt: 250, label: '+250' },
        { kind: 'heart', amt: 90, label: '1.5h' },
        { kind: 'chest', amt: 3, label: '×3' }
      ], true);
    },
    openHelpModal: openHelpModal,
    readState: readState,
    TIERS: TIERS
  };

  function refreshPassOnResume() {
    var st = readState();
    syncHud();
    notifyGoldExpiredIfNeeded(st);
    var openOv = document.getElementById('hpass-overlay');
    if (openOv) {
      openPassModal();
    }
    if (st.pendingOffline && st.pendingOffline.length && !document.getElementById('hpass-offline-overlay')) {
      openOfflineClaimModal(st.pendingOffline, false);
    }
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') refreshPassOnResume();
  });
  window.addEventListener('focus', refreshPassOnResume);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      syncHud();
      checkAutoOfflineClaim();
    });
  } else {
    syncHud();
    checkAutoOfflineClaim();
  }
})(typeof window !== 'undefined' ? window : globalThis);
