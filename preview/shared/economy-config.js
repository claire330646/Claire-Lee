/**
 * 星幣經濟的全部數字都在這裡。改完重新整理即可，不必動遊戲規則。
 * 體力／生命預設關閉。
 */
(function (root, factory) {
  var cfg = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = cfg;
  root.ECONOMY_CONFIG = cfg;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  return {
    currencyName: '星幣',
    startCoins: 50,
    storageKey: 'puzzle10:economy',
    energy: { enabled: false, max: 0, label: '體力' },

    levelClear: {
      base: 10,
      perStar: 5,
      firstClearBonus: 10
    },

    /**
     * 連勝。倍率只乘過關基礎 10，5 連勝封頂 ×2。
     * 開局道具見 stages，說明見 docs/streak-balance.md。不寫進各款進度。
     */
    winStreak: {
      multipliers: [
        { min: 5, mult: 2 },
        { min: 3, mult: 1.5 },
        { min: 2, mult: 1.2 }
      ],
      milestones: {
        3: { coins: 15, hintTickets: 0, skipTickets: 0, label: '連勝 3：15 星幣' },
        5: { coins: 0, hintTickets: 1, skipTickets: 0, label: '連勝 5：提示券 ×1' },
        10: { coins: 40, hintTickets: 1, skipTickets: 0, label: '連勝 10：40 星幣與提示券' }
      },
      stages: [
        { min: 2, id: 'glow', name: '微光', mult: 1.2, hints: 1, undos: 0, booster: 0, chest: 0, summary: '提示 1' },
        { min: 3, id: 'rewind', name: '回手', mult: 1.5, hints: 1, undos: 2, booster: 0, chest: 0, summary: '提示 1、撤銷 2' },
        { min: 5, id: 'token', name: '專屬', mult: 2, hints: 1, undos: 2, booster: 1, chest: 0, summary: '提示 1、撤銷 2、本款道具 1' },
        { min: 8, id: 'lantern', name: '燈滿', mult: 2, hints: 2, undos: 2, booster: 1, chest: 0, summary: '提示 2、撤銷 2、本款道具 1' },
        { min: 12, id: 'full', name: '滿盞', mult: 2, hints: 2, undos: 2, booster: 1, chest: 10, summary: '提示 2、撤銷 2、本款道具 1，過關 +10' }
      ],
      boosters: {
        platform: '指路一次',
        balls: '多一管',
        blocks: '免費換一組',
        stroke: '標出一步',
        shelf: '第 6 格',
        rings: '對準提示',
        hamster: '第6格'
      },
      every10: { coins: 20, charm: 1 },
      blocksTarget: 100,
      charmOnDay7: 1,
      charmMax: 3,
      charmOverflowCoins: 10,
      comfortHints: 1,
      protect: { coins: 40, adDailyCap: 2 },
      /** 舊欄位。守住改看每日廣告上限，價格不隨連勝上漲。 */
      saveOnce: false
    },

    prices: {
      hint: 30,
      undoPack: 20,
      extraTube: 60,
      shelfSlot: 50,
      reroll: 40,
      continueRun: 80,
      autoPiece: 30,
      autoColor: 40,
      skipLevel: 100,
      hamsterSlot: 220,
      hamsterShuffle: 180,
      hamsterReturn: 150,
      hamsterVacuum: 260
    },

    /**
     * 倉鼠搬家的溫和廣告排程。只給 07 用，不改 01–06 的插頁規則。
     * 本機模擬，不接外部付費。noAds 預設關閉；打開後關閉強制插頁廣告與底部廣告條（保留自願獎勵廣告）。
     */
    hamsterAds: {
      freeUntilLevel: 10,
      everyNLevels: 5,
      minSecondsBetween: 180,
      storageKey: 'puzzle10:hamster-ads',
      noAdsKey: 'puzzle10:hamster-no-ads',
      noAdsPrice: 'US$3.99 / US$7.99',
      noAds30dPrice: 'US$3.99',
      noAdsPermanentPrice: 'US$7.99',
      starterPackPrice: 'US$1.99',
      hamsterIap: {
        noAds: '$3.99',
        streakRescue: '$1.99',
        starterPack: '$1.99',
        smallPack: '$4.99',
        megaPack: '$9.99',
        piggyBank: '$0.99',
        unlimitedHearts: '$0.99',
        wardrobeExpand: '$0.99',
        wardrobeExpandCoins: 500,
        boosterTrial: '$0.99'
      }
    },

    /** 「看廣告領星幣」：每日上限與冷卻只約束這個入口。 */
    coinAd: {
      reward: 5,
      dailyCap: 10,
      cooldownSeconds: 60
    },

    /** 今日所有「看完」的獎勵廣告都會計入里程碑（含領星幣以外的廣告）。 */
    adMilestones: {
      barMax: 10,
      chests: {
        3: { coins: 25, hintTickets: 0, skipTickets: 0, label: '3 次：25 星幣' },
        6: { coins: 25, hintTickets: 1, skipTickets: 0, label: '6 次：提示券 ×1 與 25 星幣' },
        10: { coins: 75, hintTickets: 0, skipTickets: 1, label: '10 次：75 星幣與略過券 ×1' }
      }
    },

    /** 連續登入。第 7 天另給略過券。滿一輪送下一個未擁有的主題，都有了就改發星幣。 */
    checkin: {
      rewards: [5, 8, 10, 12, 15, 20, 40],
      day7SkipTickets: 1,
      cycleCoinsIfAllOwned: 100,
      makeupOncePerWeek: true
    },

    wheel: {
      freePerDay: 1,
      extraViaAd: 3,
      prizes: [
        { id: 'c10', label: '5 星幣', coins: 5, hintTickets: 0, weight: 30 },
        { id: 'c20', label: '10 星幣', coins: 10, hintTickets: 0, weight: 25 },
        { id: 'c40', label: '20 星幣', coins: 20, hintTickets: 0, weight: 15 },
        { id: 'c80', label: '40 星幣', coins: 40, hintTickets: 0, weight: 5 },
        { id: 'hint', label: '提示券 ×1', coins: 0, hintTickets: 1, weight: 15 },
        { id: 'c5', label: '3 星幣', coins: 3, hintTickets: 0, weight: 10 }
      ]
    },

    tasks: [
      { id: 'clear3', desc: '通過 3 關', goal: 3, type: 'clears', reward: 10 },
      { id: 'watch5', desc: '觀看 5 次廣告', goal: 5, type: 'ads', reward: 10 },
      { id: 'watch1', desc: '看完 1 次廣告', goal: 1, type: 'ads', reward: 3 }
    ],

    achievements: [
      { id: 'clear-platform', desc: '月台疏通全部過關', reward: 50, kind: 'game-all', gameId: 'platform' },
      { id: 'clears-10', desc: '累積過關 10 次', reward: 25, kind: 'total', goal: 10 },
      { id: 'clears-25', desc: '累積過關 25 次', reward: 40, kind: 'total', goal: 25 },
      { id: 'streak-5', desc: '連勝達到 5，獲得連勝護符', reward: 0, charm: 1, kind: 'streak', goal: 5 }
    ],

    /** 每一章 10 關都是 3 星才發一次。已領過的章存在星幣存檔，不改關卡進度。 */
    chapterChest: {
      chapterSize: 10,
      fullStars: 30,
      coins: 20
    },

    /** 倉鼠美食家 v25.11.12：依難度分級的過關金幣，以及每 10 關一輪結束時的階段寶箱。 */
    hamsterRewards: {
      easy: 3,
      normal: 3,
      hard: 6,
      super: 15,
      stageChest: { size: 10, coins: 50, booster: 'slot' },
      giftPurchasedCoinsOnly: true
    },

    /** 過關後「下一關」自動倒數的秒數。按取消或按其他按鈕會停。 */
    nextCountdownSeconds: 3,

    themes: [
      { id: 'paper', name: '紙本', price: 0 },
      { id: 'night', name: '夜色', price: 200 },
      { id: 'sea', name: '海岸', price: 200 },
      { id: 'fest', name: '祭典', price: 300 }
    ]
  };
});
