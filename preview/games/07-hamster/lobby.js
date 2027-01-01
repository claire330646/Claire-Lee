/**
 * 倉鼠搬家啟動畫面與烘焙小屋首頁。狀態存在本機。
 */
(function (root) {
  // Friends tab deferred for this release (research consensus). Code stays; entry point hidden while false.
  var FRIENDS_TAB_ENABLED = (function () {
    try {
      var loc = root.location;
      if (!loc) return false;
      if (String(loc.pathname || "").indexOf("/preview/") >= 0) return true;
      if (String(loc.search || "").indexOf("previewFriends=1") >= 0) return true;
    } catch (e) {}
    return false;
  })();
  root.HAMSTER_FRIENDS_TAB_ENABLED = FRIENDS_TAB_ENABLED;
  'use strict';

  var KEY = 'puzzle10:hamster-lobby';
  var app = document.getElementById('app');
  var I18n = root.I18n;
  var tickTimer = null;

  var COPY = {
    'zh-TW': {
      logo: '倉鼠美食家', logoEn: 'Cheeky Flow', loading: '正在準備甜點小屋',
      coins: '金幣', streak: '連勝', shield: '護盾',
      event: '金橡果蒐集', claim: '領取', claimed: '已領',
      start: 'Level {n}', startEn: 'Level {n}',
      decorate: '佈置', stars: '起司點數',
      shop: '商店', ranks: '排行', home: '首頁', squad: '小隊', album: '圖鑑',
      settings: '設定', soundOn: '音效：開', soundOff: '音效：關', vibrateOn: '震動：開', vibrateOff: '震動：關', lang: '繁中',
      noAdsOn: '去廣告：開', noAdsOff: '去廣告：關', catalog: '回遊戲合集',
      profile: '主廚檔案', nick: '暱稱', save: '儲存',
      macaron: '馬卡龍', picnic: '野餐', race: '可頌賽', cup: '起司盃',
      pass: '通行證', noads: '無廣告', daily: '簽到', bundle: '禮包',
      close: '關閉', buy: '購買', free: '免費領',
      needStars: '起司點數不夠', upgraded: '小屋換上新裝扮',
      dailyTitle: '每日簽到與任務', shopTitle: '甜點市集', albumTitle: '食譜圖鑑',
      ranksTitle: '起司月度排行', squadTitle: '烘焙小隊', passTitle: '烘焙季通行證',
      raceTitle: '可頌漂流賽', cupTitle: '起司星星錦標賽', picnicTitle: '倉鼠野餐帳篷',
      macaronTitle: '馬卡龍連勝', bundleTitle: '點心禮包', noadsTitle: '溫和去廣告',
      decorTitle: '家園佈置', emptyAlbum: '過關後，食譜卡會收進這裡。',
      giftDone: '今天的小禮已領過', bought: '已放進背包',
      replayTutorial: '重看教學', eventTitle: '限時活動',
      slotName: '擴充槽', shuffleName: '洗牌', pickupName: '撿回', vacuumName: '同色消除',
      buySlot: '購買擴充槽', buyShuffle: '購買洗牌', buyPickup: '購買撿回', buyVacuum: '購買同色消除',
      watchAd: '看廣告免費領', shopLine: '擴充槽 {slot} 金幣 · 洗牌 {shuffle} 金幣 · 撿回 {pickup} 金幣 · 同色消除 {vacuum} 金幣',
      stage1: '主廚高帽', stage2: '草莓圍裙', stage3: '起司招牌', stage4: '門口花圃', stage5: '甜點櫥窗', stage6: '屋頂燈串',
      simBuy: '模擬購買', simNote: '測試／模擬購買，不會真的扣款。上架後可對應商店內購。', simDone: '模擬購買完成',
      packAds: '永久去廣告', packAdsDesc: '$3.99 / $7.99 · 移除底部橫幅廣告與關卡之間強制跳出的影片廣告；自願獎勵影片（2 倍獎勵、保住連勝）仍可自由選擇觀看。',
      packStart: '新手超值包', packStartDesc: '$1.99 · 限購 1 次。500 金幣，4 種道具各 2 顆。',
      packSmall: '小補給包', packSmallDesc: '$4.99 · 1600 金幣，4 種道具各 4 顆。',
      packBig: '大補給包', packBigDesc: '$9.99 · 3600 金幣，4 種道具各 9 顆。',
      packOwned: '已擁有', packOnce: '已購買過新手包',
      heartsTitle: '愛心體力', heartsOut: '愛心用完了', heartRule: '過關不扣愛心，只有失敗或中途放棄才扣 1 顆。每 5 分鐘回復 1 顆。',
      heartRefill: '補滿 7 顆愛心', heartAd: '看廣告 +1 愛心', heartUnlimitedBuy: '1 小時無限愛心 · $0.99',
      heartUnlimitedTitle: '1 小時無限愛心', heartUnlimitedDesc: '$0.99 · 模擬內購。立刻獲得 1 小時無限愛心，時間可疊加。',
      heartUnlimitedDone: '已加上 1 小時無限愛心',
      heartShopDesc: '$0.99 · 1 小時內失敗也不扣愛心，時間可疊加。',
      adToday: '今日剩 {n}/3', adLeft: '今日廣告 {n}/3', adCapDone: '今日免費廣告次數已用完 (3/3)',
      heartNoCoins: '需要 {n} 金幣才能補滿愛心',
      welcomeBack: '歡迎回來！', welcomeBackBody: '送你 {n} 分鐘無限愛心，盡情狂玩吧！', welcomeBackShuffle: '另外送你 1 個洗牌道具。',
      streakHeart15: '無限愛心 +15 分鐘', streakHeart30: '無限愛心 +30 分鐘', adTask3: '觀看 3 次廣告'
    },
    'zh-CN': {
      logo: '仓鼠美食家', logoEn: 'Cheeky Flow', loading: '正在准备甜点小屋',
      coins: '金币', streak: '连胜', shield: '护盾',
      event: '金橡果收集', claim: '领取', claimed: '已领',
      start: 'Level {n}', startEn: 'Level {n}',
      decorate: '布置', stars: '芝士点数',
      shop: '商店', ranks: '排行', home: '首页', squad: '小队', album: '图鉴',
      settings: '设置', soundOn: '音效：开', soundOff: '音效：关', vibrateOn: '震动：开', vibrateOff: '震动：关', lang: '简中',
      noAdsOn: '去广告：开', noAdsOff: '去广告：关', catalog: '回游戏合集',
      profile: '主厨档案', nick: '昵称', save: '保存',
      macaron: '马卡龙', picnic: '野餐', race: '可颂赛', cup: '芝士杯',
      pass: '通行证', noads: '无广告', daily: '签到', bundle: '礼包',
      close: '关闭', buy: '购买', free: '免费领',
      needStars: '芝士点数不够', upgraded: '小屋换上新装扮',
      dailyTitle: '每日签到与任务', shopTitle: '甜点市集', albumTitle: '食谱图鉴',
      ranksTitle: '起司月度排行', squadTitle: '烘焙小队', passTitle: '烘焙季通行证',
      raceTitle: '可颂漂流赛', cupTitle: '芝士星星锦标赛', picnicTitle: '仓鼠野餐帐篷',
      macaronTitle: '马卡龙连胜', bundleTitle: '点心礼包', noadsTitle: '温和去广告',
      decorTitle: '家园布置', emptyAlbum: '过关后，食谱卡会收进这里。',
      giftDone: '今天的小礼已领过', bought: '已放进背包',
      replayTutorial: '重看教学', eventTitle: '限时活动',
      slotName: '扩充槽', shuffleName: '洗牌', pickupName: '捡回', vacuumName: '同色消除',
      buySlot: '购买扩充槽', buyShuffle: '购买洗牌', buyPickup: '购买捡回', buyVacuum: '购买同色消除',
      watchAd: '看广告免费领', shopLine: '扩充槽 {slot} 金币 · 洗牌 {shuffle} 金币 · 捡回 {pickup} 金币 · 同色消除 {vacuum} 金币',
      stage1: '主厨高帽', stage2: '草莓围裙', stage3: '芝士招牌', stage4: '门口花圃', stage5: '甜点橱窗', stage6: '屋顶灯串',
      simBuy: '模拟购买', simNote: '测试／模拟购买，不会真的扣款。上架后可对应商店内购。', simDone: '模拟购买完成',
      packAds: '永久去广告', packAdsDesc: '$3.99 / $7.99 · 移除底部横幅广告与关卡之间强制弹出的视频广告；自愿奖励视频（2 倍奖励、保住连胜）仍可自由选择观看。',
      packStart: '新手超值包', packStartDesc: '$1.99 · 限购 1 次。500 金币，4 种道具各 2 颗。',
      packSmall: '小补给包', packSmallDesc: '$4.99 · 1600 金币，4 种道具各 4 颗。',
      packBig: '大补给包', packBigDesc: '$9.99 · 3600 金币，4 种道具各 9 颗。',
      packOwned: '已拥有', packOnce: '已购买过新手包',
      heartsTitle: '爱心体力', heartsOut: '爱心用完了', heartRule: '过关不扣爱心，只有失败或中途放弃才扣 1 颗。每 5 分钟恢复 1 颗。',
      heartRefill: '补满 7 颗爱心', heartAd: '看广告 +1 爱心', heartUnlimitedBuy: '1 小时无限爱心 · $0.99',
      heartUnlimitedTitle: '1 小时无限爱心', heartUnlimitedDesc: '$0.99 · 模拟内购。立刻获得 1 小时无限爱心，时间可叠加。',
      heartUnlimitedDone: '已加上 1 小时无限爱心',
      heartShopDesc: '$0.99 · 1 小时内失败也不扣爱心，时间可叠加。',
      adToday: '今日剩 {n}/3', adLeft: '今日广告 {n}/3', adCapDone: '今日免费广告次数已用完 (3/3)',
      heartNoCoins: '需要 {n} 金币才能补满爱心',
      welcomeBack: '欢迎回来！', welcomeBackBody: '送你 {n} 分钟无限爱心，尽情畅玩吧！', welcomeBackShuffle: '另外送你 1 个洗牌道具。',
      streakHeart15: '无限爱心 +15 分钟', streakHeart30: '无限爱心 +30 分钟', adTask3: '观看 3 次广告'
    },
    en: {
      logo: 'Cheeky Flow', logoEn: 'Cheeky Flow', loading: 'Warming up the bakery',
      coins: 'Coins', streak: 'Streak', shield: 'Shield',
      event: 'Golden Acorn', claim: 'Claim', claimed: 'Claimed',
      start: 'Level {n}', startEn: 'Level {n}',
      decorate: 'Decor', stars: 'Cheese points',
      shop: 'Shop', ranks: 'Ranks', home: 'Home', squad: 'Squad', album: 'Album',
      settings: 'Settings', soundOn: 'Sound: on', soundOff: 'Sound: off', vibrateOn: 'Vibrate: on', vibrateOff: 'Vibrate: off', lang: 'EN',
      noAdsOn: 'No ads: on', noAdsOff: 'No ads: off', catalog: 'All games',
      profile: 'Chef profile', nick: 'Nickname', save: 'Save',
      macaron: 'Macaron', picnic: 'Picnic', race: 'Race', cup: 'Cup',
      pass: 'Pass', noads: 'No Ads', daily: 'Daily', bundle: 'Bundle',
      close: 'Close', buy: 'Buy', free: 'Free',
      needStars: 'Not enough cheese points', upgraded: 'The bakery got a new look',
      dailyTitle: 'Daily check-in', shopTitle: 'Sweet shop', albumTitle: 'Recipe album',
      ranksTitle: 'Monthly Cheese Ranks', squadTitle: 'Bakery squad', passTitle: 'Bakery pass',
      raceTitle: 'Croissant race', cupTitle: 'Cheese cup', picnicTitle: 'Picnic camp',
      macaronTitle: 'Macaron streak', bundleTitle: 'Sweet bundle', noadsTitle: 'Gentle no-ads',
      decorTitle: 'Decorate home', emptyAlbum: 'Clear a level to collect a recipe card.',
      giftDone: 'Today\'s treat is already claimed', bought: 'Added to your pouch',
      replayTutorial: 'Replay tutorial', eventTitle: 'Limited event',
      slotName: 'Extra Slot', shuffleName: 'Shuffle', pickupName: 'Pick Up', vacuumName: 'Vacuum',
      buySlot: 'Buy Extra Slot', buyShuffle: 'Buy Shuffle', buyPickup: 'Buy Pick Up', buyVacuum: 'Buy Vacuum',
      watchAd: 'Watch ad for free', shopLine: 'Extra Slot {slot} Coins · Shuffle {shuffle} Coins · Pick Up {pickup} Coins · Vacuum {vacuum} Coins',
      stage1: 'Chef hat', stage2: 'Berry apron', stage3: 'Cheese sign', stage4: 'Flower bed', stage5: 'Pastry window', stage6: 'Roof lights',
      simBuy: 'Simulated buy', simNote: 'Test / simulated purchase. No real charge. Ready to map to store IAP later.', simDone: 'Simulated purchase complete',
      packAds: 'Permanent No Ads', packAdsDesc: '$3.99 / $7.99 · Removes bottom banner ads and forced pop-up video ads between levels. Optional reward videos (2x rewards, keep streak) remain available.',
      packStart: 'Starter Bundle', packStartDesc: '$1.99 · Once only. 500 coins and 2 of each of the 4 boosters.',
      packSmall: 'Small supply pack', packSmallDesc: '$4.99 · 1600 coins and 4 of each of the 4 boosters.',
      packBig: 'Large supply pack', packBigDesc: '$9.99 · 3600 coins and 9 of each of the 4 boosters.',
      packOwned: 'Owned', packOnce: 'Starter bundle already bought',
      heartsTitle: 'Hearts', heartsOut: 'Out of hearts', heartRule: 'Wins never cost a heart. Only a loss or leaving mid-run costs 1. One heart returns every 5 minutes.',
      heartRefill: 'Full refill (7 hearts)', heartAd: 'Watch ad +1 heart', heartUnlimitedBuy: '1-hour unlimited hearts · $0.99',
      heartUnlimitedTitle: '1-hour unlimited hearts', heartUnlimitedDesc: '$0.99 · simulated purchase. Adds 1 hour of unlimited hearts. Time stacks.',
      heartUnlimitedDone: 'Added 1 hour of unlimited hearts',
      heartShopDesc: '$0.99 · 1 hour with no heart loss, even on a fail. Time stacks.',
      adToday: 'Left today {n}/3', adLeft: 'Ads today {n}/3', adCapDone: 'Today\'s free ads are used up (3/3)',
      heartNoCoins: 'Need {n} Coins to refill hearts',
      welcomeBack: 'Welcome back!', welcomeBackBody: 'Here are {n} minutes of unlimited hearts. Play as much as you like!', welcomeBackShuffle: 'Plus 1 Shuffle booster.',
      streakHeart15: 'Unlimited hearts +15 min', streakHeart30: 'Unlimited hearts +30 min', adTask3: 'Watch 3 ads'
    },
    ja: {
      logo: 'ハムスターフロー', logoEn: 'Cheeky Flow', loading: 'スイーツのおうちを準備中',
      coins: 'コイン', streak: '連勝', shield: 'シールド',
      event: '金のどんぐり集め', claim: '受け取る', claimed: '受取済み',
      start: 'Level {n}', startEn: 'Level {n}',
      decorate: '模様替え', stars: 'チーズポイント',
      shop: 'ショップ', ranks: 'ランキング', home: 'ホーム', squad: 'チーム', album: '図鑑',
      settings: '設定', soundOn: '効果音：オン', soundOff: '効果音：オフ', vibrateOn: 'バイブ：オン', vibrateOff: 'バイブ：オフ', lang: '日本語',
      noAdsOn: '広告オフ：オン', noAdsOff: '広告オフ：オフ', catalog: 'ゲーム一覧へ',
      profile: 'シェフプロフィール', nick: 'ニックネーム', save: '保存',
      macaron: 'マカロン', picnic: 'ピクニック', race: 'レース', cup: 'カップ',
      pass: 'パス', noads: '広告オフ', daily: 'ログイン', bundle: 'セット',
      close: '閉じる', buy: '購入', free: '無料でもらう',
      needStars: 'チーズポイントが足りません', upgraded: 'おうちが新しくなりました',
      dailyTitle: 'デイリーログイン', shopTitle: 'スイーツショップ', albumTitle: 'レシピ図鑑',
      ranksTitle: '月間チーズランキング', squadTitle: 'ベーカリーチーム', passTitle: 'ベーカリーパス',
      raceTitle: 'クロワッサンレース', cupTitle: 'チーズカップ', picnicTitle: 'ピクニックテント',
      macaronTitle: 'マカロン連勝', bundleTitle: 'スイーツセット', noadsTitle: 'やさしい広告オフ',
      decorTitle: 'おうちの模様替え', emptyAlbum: 'クリアするとレシピカードが集まります。',
      giftDone: '今日のおやつは受取済みです', bought: 'ポーチに入れました',
      replayTutorial: 'チュートリアルを見る', eventTitle: '期間限定イベント',
      slotName: 'スロット追加', shuffleName: 'シャッフル', pickupName: 'ピックアップ', vacuumName: 'バキューム',
      buySlot: 'スロット追加を買う', buyShuffle: 'シャッフルを買う', buyPickup: 'ピックアップを買う', buyVacuum: 'バキュームを買う',
      watchAd: '広告を見て無料でもらう', shopLine: 'スロット追加 {slot} コイン · シャッフル {shuffle} コイン · ピックアップ {pickup} コイン · バキューム {vacuum} コイン',
      stage1: 'シェフハット', stage2: 'いちごエプロン', stage3: 'チーズ看板', stage4: '花壇', stage5: 'スイーツ窓', stage6: '屋根のライト',
      simBuy: '模擬購入', simNote: 'テスト／模擬購入です。実際の請求はありません。公開時にストア課金へ対応できます。', simDone: '模擬購入が完了しました',
      packAds: '永久広告オフ', packAdsDesc: '$3.99 / $7.99 · 下部バナー広告とステージ間に強制表示される動画広告を削除します。任意の報酬動画（2倍報酬・連続勝利の維持）は引き続き視聴できます。',
      packStart: 'スターターパック', packStartDesc: '$1.99 · 1回限り。コイン500と4種のブースターを各2個。',
      packSmall: '小さな補給', packSmallDesc: '$4.99 · コイン1600と4種のブースターを各4個。',
      packBig: '大きな補給', packBigDesc: '$9.99 · コイン3600と4種のブースターを各9個。',
      packOwned: '所持済み', packOnce: 'スターターパックは購入済み',
      heartsTitle: 'ハート', heartsOut: 'ハートがなくなりました', heartRule: 'クリアではハートは減りません。失敗または途中でやめたときだけ1つ減ります。5分ごとに1つ回復します。',
      heartRefill: 'ハートを7つ全回復', heartAd: '広告を見て +1 ハート', heartUnlimitedBuy: '1時間無限ハート · $0.99',
      heartUnlimitedTitle: '1時間無限ハート', heartUnlimitedDesc: '$0.99 · 模擬購入。すぐに無限ハート1時間。時間は加算されます。',
      heartUnlimitedDone: '無限ハートを1時間追加しました',
      heartShopDesc: '$0.99 · 1時間は失敗してもハートが減りません。時間は加算されます。',
      adToday: '本日残り {n}/3', adLeft: '本日の広告 {n}/3', adCapDone: '本日の無料広告は終了しました (3/3)',
      heartNoCoins: 'ハート全回復には {n} コイン必要です',
      welcomeBack: 'おかえりなさい！', welcomeBackBody: '無限ハートを {n} 分プレゼント！思いきり遊んでね。', welcomeBackShuffle: 'さらにシャッフルを1個プレゼント。',
      streakHeart15: '無限ハート +15分', streakHeart30: '無限ハート +30分', adTask3: '広告を3回見る'
    },
    ko: {
      logo: '햄스터 플로우', logoEn: 'Cheeky Flow', loading: '디저트 하우스를 준비하는 중',
      coins: '코인', streak: '연승', shield: '실드',
      event: '황금 도토리 모으기', claim: '받기', claimed: '받음',
      start: 'Level {n}', startEn: 'Level {n}',
      decorate: '꾸미기', stars: '치즈 포인트',
      shop: '상점', ranks: '랭킹', home: '홈', squad: '팀', album: '도감',
      settings: '설정', soundOn: '효과음: 켜짐', soundOff: '효과음: 꺼짐', vibrateOn: '진동: 켜짐', vibrateOff: '진동: 꺼짐', lang: '한국어',
      noAdsOn: '광고 제거: 켜짐', noAdsOff: '광고 제거: 꺼짐', catalog: '전체 게임',
      profile: '셰프 프로필', nick: '닉네임', save: '저장',
      macaron: '마카롱', picnic: '피크닉', race: '레이스', cup: '컵',
      pass: '패스', noads: '광고 제거', daily: '출석', bundle: '묶음',
      close: '닫기', buy: '구매', free: '무료로 받기',
      needStars: '치즈 포인트가 부족해요', upgraded: '집이 새 단장을 했어요',
      dailyTitle: '매일 출석', shopTitle: '디저트 상점', albumTitle: '레시피 도감',
      ranksTitle: '월간 치즈 랭킹', squadTitle: '베이커리 팀', passTitle: '베이커리 패스',
      raceTitle: '크루아상 레이스', cupTitle: '치즈 컵', picnicTitle: '피크닉 텐트',
      macaronTitle: '마카롱 연승', bundleTitle: '디저트 묶음', noadsTitle: '부드러운 광고 제거',
      decorTitle: '집 꾸미기', emptyAlbum: '클리어하면 레시피 카드가 여기에 모여요.',
      giftDone: '오늘 간식은 이미 받았어요', bought: '주머니에 넣었어요',
      replayTutorial: '튜토리얼 다시 보기', eventTitle: '한정 이벤트',
      slotName: '슬롯 추가', shuffleName: '셔플', pickupName: '되돌리기', vacuumName: '청소',
      buySlot: '슬롯 추가 구매', buyShuffle: '셔플 구매', buyPickup: '되돌리기 구매', buyVacuum: '청소 구매',
      watchAd: '광고 보고 무료로 받기', shopLine: '슬롯 추가 {slot} 코인 · 셔플 {shuffle} 코인 · 되돌리기 {pickup} 코인 · 청소 {vacuum} 코인',
      stage1: '셰프 모자', stage2: '딸기 앞치마', stage3: '치즈 간판', stage4: '화단', stage5: '디저트 창', stage6: '지붕 조명',
      simBuy: '모의 구매', simNote: '테스트/모의 구매이며 실제로 결제되지 않습니다. 출시 때 스토어 인앱 결제로 연결할 수 있어요.', simDone: '모의 구매 완료',
      packAds: '영구 광고 제거', packAdsDesc: '$3.99 / $7.99 · 하단 배너 광고와 레벨 사이에 강제로 표시되는 동영상 광고를 제거해요. 선택형 보상 동영상(2배 보상, 연승 유지)은 계속 볼 수 있어요.',
      packStart: '스타터 묶음', packStartDesc: '$1.99 · 1회 한정. 코인 500과 부스터 4종 각 2개.',
      packSmall: '작은 보급 묶음', packSmallDesc: '$4.99 · 코인 1600과 부스터 4종 각 4개.',
      packBig: '큰 보급 묶음', packBigDesc: '$9.99 · 코인 3600과 부스터 4종 각 9개.',
      packOwned: '보유 중', packOnce: '스타터 묶음은 이미 구매했어요',
      heartsTitle: '하트', heartsOut: '하트가 없어요', heartRule: '클리어하면 하트가 줄지 않아요. 실패하거나 중간에 나가면 1개가 줄어요. 5분마다 1개가 회복돼요.',
      heartRefill: '하트 7개 모두 충전', heartAd: '광고 보고 하트 +1', heartUnlimitedBuy: '1시간 무한 하트 · $0.99',
      heartUnlimitedTitle: '1시간 무한 하트', heartUnlimitedDesc: '$0.99 · 모의 구매. 무한 하트 1시간을 바로 받아요. 시간은 더해져요.',
      heartUnlimitedDone: '무한 하트 1시간을 추가했어요',
      heartShopDesc: '$0.99 · 1시간 동안 실패해도 하트가 줄지 않아요. 시간은 더해져요.',
      adToday: '오늘 남음 {n}/3', adLeft: '오늘 광고 {n}/3', adCapDone: '오늘의 무료 광고를 모두 사용했어요 (3/3)',
      heartNoCoins: '하트를 모두 채우려면 코인 {n}개가 필요해요',
      welcomeBack: '다시 만나서 반가워요!', welcomeBackBody: '무한 하트 {n}분을 드려요. 마음껏 플레이하세요!', welcomeBackShuffle: '셔플 아이템 1개도 드려요.',
      streakHeart15: '무한 하트 +15분', streakHeart30: '무한 하트 +30분', adTask3: '광고 3회 보기'
    }
  };

  function lang() {
    var cur = I18n && I18n.lang();
    return cur === 'en' || cur === 'zh-CN' || cur === 'ja' || cur === 'ko' ? cur : 'zh-TW';
  }
  function logoSrc() {
    return 'assets/splash-logo-cheeky-flow.png?v=25.11.12-cb9b3a6';
  }
  var EXTRA = {
    'zh-TW': { piggyTitle: '倉鼠存錢筒', piggyDesc: '已存 {n} / 500 金幣', piggyNeed: '存錢筒存到 250 金幣就能敲開', piggyDone: '敲開存錢筒，拿到 {n} 金幣！', rankPts: '分', bestValue: '超值', hot: 'HOT', randomBoost: '隨機道具', joinTeam: '加入', chatTeam: '聊天', members: '{n} 位成員', you: '你', soundLabel: '音效', vibrateLabel: '震動', langLabel2: '語言', noAdsLabel: '去廣告' },
    'zh-CN': { piggyTitle: '仓鼠存钱罐', piggyDesc: '已存 {n} / 500 金币', piggyNeed: '存钱罐存到 250 金币就能敲开', piggyDone: '敲开存钱罐，拿到 {n} 金币！', rankPts: '分', bestValue: '超值', hot: 'HOT', randomBoost: '随机道具', joinTeam: '加入', chatTeam: '聊天', members: '{n} 位成员', you: '你', soundLabel: '音效', vibrateLabel: '震动', langLabel2: '语言', noAdsLabel: '去广告' },
    en: { piggyTitle: 'Hamster Piggy Bank', piggyDesc: 'Saved {n} / 500 coins', piggyNeed: 'Fill the piggy to 250 coins to break it', piggyDone: 'Piggy broken! You got {n} coins!', rankPts: 'pts', bestValue: 'BEST VALUE', hot: 'HOT', randomBoost: 'Random booster', joinTeam: 'Join', chatTeam: 'Chat', members: '{n} members', you: 'You', soundLabel: 'Sound', vibrateLabel: 'Vibration', langLabel2: 'Language', noAdsLabel: 'No ads' },
    ja: { piggyTitle: 'ハムスター貯金箱', piggyDesc: '{n} / 500 コイン', piggyNeed: '250コインたまると割れます', piggyDone: '貯金箱を割って {n} コイン獲得！', rankPts: 'pt', bestValue: 'お得', hot: 'HOT', randomBoost: 'ランダムアイテム', joinTeam: '参加', chatTeam: 'チャット', members: '{n} 人', you: 'あなた', soundLabel: '効果音', vibrateLabel: 'バイブ', langLabel2: '言語', noAdsLabel: '広告なし' },
    ko: { piggyTitle: '햄스터 저금통', piggyDesc: '{n} / 500 코인', piggyNeed: '250코인을 모으면 깰 수 있어요', piggyDone: '저금통을 깨서 {n} 코인 획득!', rankPts: '점', bestValue: '최고 가치', hot: 'HOT', randomBoost: '랜덤 아이템', joinTeam: '가입', chatTeam: '채팅', members: '멤버 {n}명', you: '나', soundLabel: '효과음', vibrateLabel: '진동', langLabel2: '언어', noAdsLabel: '광고 제거' }
  };
  function t(key, vars) {
    var text = (COPY[lang()] && COPY[lang()][key]) || (EXTRA[lang()] && EXTRA[lang()][key]) || COPY['zh-TW'][key] || EXTRA['zh-TW'][key] || key;
    if (!vars) return text;
    Object.keys(vars).forEach(function (name) { text = text.split('{' + name + '}').join(String(vars[name])); });
    return text;
  }
  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function fresh() {
    return {
      nick: lang() === 'en' ? 'Chef Ham' : lang() === 'zh-CN' ? '主厨仓鼠' : lang() === 'ja' ? 'シェフハム' : lang() === 'ko' ? '셰프 햄' : '主廚倉鼠',
      avatar: 0,
      avatarId: 1,
      stars: 3,
      decor: 0,
      berries: 0,
      berryClaimed: false,
      picnic: 0,
      picnicClaimed: false,
      race: 0,
      raceClaimed: false,
      cup: 0,
      pass: 0,
      passClaimed: {},
      squadHearts: 1,
      freeGiftDay: '',
      bundleDay: '',
      starterBought: false,
      adsPackOwned: false,
      eventEnds: Date.now() + 1000 * 60 * 60 * 20
    };
  }
  function read() {
    var base = fresh();
    try {
      var data = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!data || typeof data !== 'object') return base;
      Object.keys(data).forEach(function (key) {
        if (data[key] != null) base[key] = data[key];
      });
      if (!base.eventEnds || base.eventEnds < Date.now()) base.eventEnds = Date.now() + 1000 * 60 * 60 * 20;
      base.avatarId = normAvatarId(base.avatarId);
      return base;
    } catch (e) { return base; }
  }
  function write(data) {
    try {
      // A stale lobby object must not erase the level already shown.
      var savedLevel = 0;
      try { savedLevel = Number((JSON.parse(localStorage.getItem(KEY) || 'null') || {}).lastShownBakingLevel || 0); } catch (eSaved) {}
      if (savedLevel > Number(data.lastShownBakingLevel || 0)) data.lastShownBakingLevel = savedLevel;
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {}
  }

  /* ===== v19: 6 隻真實花紋主廚倉鼠（黃金鼠 / 布丁鼠 / 三線紫倉 / 銀狐 / 老公公 / 乳牛花斑） ===== */
  var BREED_NAMES = {
    1: { 'zh-TW': '黃金鼠', 'zh-CN': '黄金鼠', en: 'Golden', ja: 'ゴールデン', ko: '골든' },
    2: { 'zh-TW': '草莓粉鼠', 'zh-CN': '草莓粉鼠', en: 'Strawberry', ja: 'ストロベリー', ko: '스트로베리' },
    3: { 'zh-TW': '三線紫倉', 'zh-CN': '三线紫仓', en: 'Sapphire', ja: 'サファイア', ko: '사파이어' },
    4: { 'zh-TW': '銀狐', 'zh-CN': '银狐', en: 'Silver Fox', ja: 'パール', ko: '펄' },
    5: { 'zh-TW': '可可咖啡鼠', 'zh-CN': '可可咖啡鼠', en: 'Cocoa', ja: 'ココア', ko: '코코아' },
    6: { 'zh-TW': '乳牛花斑', 'zh-CN': '乳牛花斑', en: 'Panda', ja: 'パンダ', ko: '팬더' }
  };
  function normAvatarId(v) {
    var n = Math.round(Number(v));
    return (n >= 1 && n <= 6) ? n : 1;
  }
  function avatarInfo(id) {
    var n = (id == null) ? normAvatarId(lobby && lobby.avatarId) : normAvatarId(id);
    return {
      id: n,
      avatarSrc: 'assets/avatar-hamster-' + n + '.webp',
      heroSrc: 'assets/hero-hamster-' + n + '.webp',
      name: BREED_NAMES[n][lang()] || BREED_NAMES[n]['zh-TW']
    };
  }
  function breedName(id) { return avatarInfo(id).name; }
  function myAvatarSrc() { return avatarInfo().avatarSrc; }
  function equippedOutfitId() {
    var w = readWardrobe();
    if (w && w.outfit) return w.outfit;
    if (seasonalHas('of_sheep_onesie')) return 'of_sheep_onesie';
    if (seasonalHas('of_pink_ny_cape')) return 'of_pink_ny_cape';
    if (seasonalHas('of_kr_male_hanbok')) return 'of_kr_male_hanbok';
    if (seasonalHas('of_hanbok_pastel')) return 'of_hanbok_pastel';
    if (seasonalHas('of_jp_male_kimono')) return 'of_jp_male_kimono';
    if (seasonalHas('of_jp_female_kimono')) return 'of_jp_female_kimono';
    if (seasonalHas('lny_cape')) return 'lny_cape';
    return '';
  }
  function dressedForBreed(outfitId) {
    var v = V25();
    var src = (v && v.dressedSrc) ? v.dressedSrc(outfitId) : 'assets/dressed/hamster_base.webp?v=25.11.12-cb9b3a6';
    var breed = normAvatarId(lobby && lobby.avatarId);
    if (breed <= 1 || src.indexOf('assets/dressed/') !== 0) return src;
    var file = src.split('/').pop().split('?')[0];
    return 'assets/dressed/breed-' + breed + '/' + file + '?v=25.11.12-cb9b3a6';
  }
  function myHeroSrc() {
    var v = V25();
    var src = (v && v.dressedSrc) ? v.dressedSrc(equippedOutfitId()) : avatarInfo().heroSrc;
    var breed = normAvatarId(lobby && lobby.avatarId);
    if (breed <= 1 || src.indexOf('assets/dressed/') !== 0) return src;
    var file = src.split('/').pop().split('?')[0];
    return 'assets/dressed/breed-' + breed + '/' + file + '?v=25.11.12-cb9b3a6';
  }
  /* 對手 / 隊友：依名字固定分配 1..6 號花紋，排行榜與小隊看起來繽紛又穩定 */
  function botAvatarSrc(name, salt) {
    var str = String(name == null ? '' : name) + '#' + (salt || 0);
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return 'assets/avatar-hamster-' + ((h % 6) + 1) + '.webp';
  }
  function rowAvatarSrc(isMe, name, salt) { return isMe ? myAvatarSrc() : botAvatarSrc(name, salt); }

  function equippedHeadId() {
    var w = readWardrobe();
    var id = (w && w.headwear) || (seasonalHas('lny_lion_hat') ? 'lny_lion_hat' : '');
    if (!valentineContentLive() && String(id).indexOf('val_') === 0) return '';
    return id;
  }
  /* ===== v25.9.0: Original Bakery-Themed Player Level System (Bronze Lv.1-49, Silver Lv.50-99, Pure Gold Lv.100+) ===== */
  /* v25.11.3: 3-Stage Long-Term Player XP Curve (~12 XP/level):
     Early (Lv.1-10): brisk ~2-5 levels/rank; Mid (Lv.11-49): steep ~8-45 levels/rank;
     Late (Lv.50-100+): steep exponential ~58-150+ levels/rank (super hard Silver/Gold Chef!). */
  function xpNeededForLevel(lv) {
    var n = Math.max(1, Math.floor(Number(lv) || 1));
    if (n <= 10) {
      return 24 + (n - 1) * 4;
    }
    if (n <= 49) {
      var m = n - 10;
      return 90 + m * 9 + Math.floor(Math.pow(m, 1.5) * 0.7);
    }
    var h = n - 49;
    return 650 + h * 35 + Math.floor(Math.pow(h, 1.85) * 6);
  }
  function playerLevelTier(lv) {
    if (lv >= 100) return 'gold';
    if (lv >= 50) return 'silver';
    return 'bronze';
  }
  function playerLevelTierLabel(tier) {
    if (tier === 'gold') return L({ 'zh-TW': '純金主廚', 'zh-CN': '纯金主厨', en: 'Pure Gold Chef', ja: '純金シェフ', ko: '순금 셰프' });
    if (tier === 'silver') return L({ 'zh-TW': '銀牌主廚', 'zh-CN': '银牌主厨', en: 'Silver Chef', ja: 'シルバーシェフ', ko: '실버 셰프' });
    return L({ 'zh-TW': '銅牌主廚', 'zh-CN': '铜牌主厨', en: 'Bronze Chef', ja: 'ブロンズシェフ', ko: '브론즈 셰프' });
  }
  function playerLevelInfo() {
    var st = (typeof lobby !== 'undefined' && lobby) ? lobby : read();
    var pr = root.Progress ? Progress.load('hamster') : { unlocked: 1 };
    var cleared = Math.max(0, (Number(pr.unlocked) || 1) - 1);
    var xp = (st && typeof st.playerXp === 'number' && !isNaN(st.playerXp)) ? Math.max(0, Math.floor(st.playerXp)) : (cleared * 12);
    var lv = 1, rem = xp, need = xpNeededForLevel(1);
    while (rem >= need && lv < 300) {
      rem -= need;
      lv++;
      need = xpNeededForLevel(lv);
    }
    var tier = playerLevelTier(lv);
    var pct = Math.max(0, Math.min(100, Math.round((rem / Math.max(1, need)) * 100)));
    return { level: lv, tier: tier, xp: xp, cleared: cleared, into: rem, need: need, pct: pct };
  }
  function bakeryLevelCrestSvg(tier, uid) {
    var gRim = tier === 'gold'
      ? '<stop offset="0%" stop-color="#FFF8C4"/><stop offset="45%" stop-color="#F7C948"/><stop offset="100%" stop-color="#B77406"/>'
      : tier === 'silver'
      ? '<stop offset="0%" stop-color="#FFFFFF"/><stop offset="45%" stop-color="#D5E3F2"/><stop offset="100%" stop-color="#7B92AD"/>'
      : '<stop offset="0%" stop-color="#FFD7A8"/><stop offset="45%" stop-color="#D9833C"/><stop offset="100%" stop-color="#8C4612"/>';
    var gCore = tier === 'gold'
      ? '<stop offset="0%" stop-color="#FFE97F"/><stop offset="55%" stop-color="#E89E14"/><stop offset="100%" stop-color="#9E5E04"/>'
      : tier === 'silver'
      ? '<stop offset="0%" stop-color="#F2F8FF"/><stop offset="55%" stop-color="#A8BDD6"/><stop offset="100%" stop-color="#5E738E"/>'
      : '<stop offset="0%" stop-color="#F7B374"/><stop offset="55%" stop-color="#B86222"/><stop offset="100%" stop-color="#6E330B"/>';
    var stroke = tier === 'gold' ? '#7A4600' : tier === 'silver' ? '#435872' : '#5C2908';
    var crown = tier === 'gold' ? '<path d="M12 7 L15 3 L18 6 L21 3 L24 7 Z" fill="#FFF7B0" stroke="#9A5B00" stroke-width="1"/>' : '';
    return '<svg class="ham-plv-crest" viewBox="0 0 36 36" aria-hidden="true">' +
      '<defs><linearGradient id="plvR' + uid + '" x1="0" y1="0" x2="0" y2="1">' + gRim + '</linearGradient>' +
      '<linearGradient id="plvC' + uid + '" x1="0" y1="0" x2="1" y2="1">' + gCore + '</linearGradient></defs>' +
      '<circle cx="10.5" cy="10" r="5" fill="url(#plvR' + uid + ')" stroke="' + stroke + '" stroke-width="1.6"/>' +
      '<circle cx="25.5" cy="10" r="5" fill="url(#plvR' + uid + ')" stroke="' + stroke + '" stroke-width="1.6"/>' +
      '<path d="M18 6 C25 6 30 10.5 30 17.5 C30 25 24 30.5 18 32.5 C12 30.5 6 25 6 17.5 C6 10.5 11 6 18 6 Z" fill="url(#plvR' + uid + ')" stroke="' + stroke + '" stroke-width="1.8"/>' +
      '<path d="M18 9 C23.2 9 27 12.6 27 17.6 C27 23.2 22.6 27.6 18 29.2 C13.4 27.6 9 23.2 9 17.6 C9 12.6 12.8 9 18 9 Z" fill="url(#plvC' + uid + ')"/>' +
      '<ellipse cx="14.5" cy="14" rx="4.5" ry="2.2" transform="rotate(-20 14.5 14)" fill="#FFFFFF" opacity=".42"/>' +
      crown +
    '</svg>';
  }
  var _plvUid = 0;
  function stackedLvCrestSvg(tier, uid) {
    var rim = tier === 'gold'
      ? '<stop offset="0%" stop-color="#FFF6C2"/><stop offset="42%" stop-color="#F0C14A"/><stop offset="100%" stop-color="#B57A12"/>'
      : tier === 'silver'
      ? '<stop offset="0%" stop-color="#FFFFFF"/><stop offset="45%" stop-color="#D5DEE8"/><stop offset="100%" stop-color="#7E90A6"/>'
      : '<stop offset="0%" stop-color="#FFF4D2"/><stop offset="46%" stop-color="#F0D08A"/><stop offset="100%" stop-color="#C8963E"/>';
    var core = tier === 'gold'
      ? '<stop offset="0%" stop-color="#FFE98A"/><stop offset="55%" stop-color="#F6C433"/><stop offset="100%" stop-color="#D49212"/>'
      : tier === 'silver'
      ? '<stop offset="0%" stop-color="#F7FBFF"/><stop offset="55%" stop-color="#C9D6E4"/><stop offset="100%" stop-color="#93A6BA"/>'
      : '<stop offset="0%" stop-color="#FFF8E4"/><stop offset="55%" stop-color="#F6E2AE"/><stop offset="100%" stop-color="#E2BE72"/>';
    var stroke = tier === 'gold' ? '#8A5A08' : tier === 'silver' ? '#5C6E84' : '#A87428';
    return '<svg class="ham-lv-crest-svg" viewBox="0 0 48 56" aria-hidden="true">' +
      '<defs><linearGradient id="lvRim' + uid + '" x1="0" y1="0" x2="0" y2="1">' + rim + '</linearGradient>' +
      '<linearGradient id="lvCore' + uid + '" x1="0" y1="0" x2="1" y2="1">' + core + '</linearGradient></defs>' +
      '<path d="M24 2.2 L43.2 12.4 L43.2 33.2 C43.2 44.2 34.6 51.6 24 54.2 C13.4 51.6 4.8 44.2 4.8 33.2 L4.8 12.4 Z" fill="url(#lvRim' + uid + ')" stroke="' + stroke + '" stroke-width="1.7" stroke-linejoin="round"/>' +
      '<path d="M24 6.4 L39.2 14.6 L39.2 32.6 C39.2 41.4 32.6 47.4 24 49.6 C15.4 47.4 8.8 41.4 8.8 32.6 L8.8 14.6 Z" fill="url(#lvCore' + uid + ')"/>' +
      '<path d="M12.5 15.2 C16 11.6 20.2 9.6 24 9.2 C20.4 12.8 16.8 16.6 14.6 21.2 C13.2 19.4 12.6 17.2 12.5 15.2 Z" fill="#FFFFFF" opacity=".55"/>' +
      '<path d="M24 6.4 L39.2 14.6 L39.2 18.2 C33.4 15.2 28.6 14.2 24 14.2 C19.4 14.2 14.6 15.2 8.8 18.2 L8.8 14.6 Z" fill="#FFFFFF" opacity=".22"/>' +
    '</svg>';
  }
  function levelBadgeFor(lv, extra) {
    var tier = playerLevelTier(lv);
    var uid = ++_plvUid;
    if (extra && (' ' + extra + ' ').indexOf(' is-hud ') >= 0) {
      return '<span class="ham-plv-badge is-tier-' + tier + ' is-hud is-crest-stack" data-player-level="' + lv + '" data-level-tier="' + tier + '" aria-label="Lv.' + lv + '">' +
        stackedLvCrestSvg(tier, uid) +
        '<span class="ham-lv-stack"><small>Lv</small><b>' + lv + '</b></span></span>';
    }
    return '<span class="ham-plv-badge is-tier-' + tier + (extra ? ' ' + extra : '') + '" data-player-level="' + lv + '" data-level-tier="' + tier + '" aria-label="Lv.' + lv + '">' +
      bakeryLevelCrestSvg(tier, uid) + '<em>Lv.' + lv + '</em></span>';
  }
  function playerLevelBadgeHtml(extra) {
    var info = playerLevelInfo();
    return levelBadgeFor(info.level, extra);
  }
  /* ===== v25.10.0: Original Glossy 3D Tier Medal Crest (replaces cramped text pill) ===== */
  function tierMedal3dHtml(tier, cls) {
    var tKey = (tier === 'gold' || tier === 'silver') ? tier : 'bronze';
    var lbl = playerLevelTierLabel(tKey);
    return '<img class="ham-tier-medal-3d is-tier-' + tKey + (cls ? ' ' + cls : '') + '" src="assets/icons/tier_' + tKey + '_3d.webp?v=25.11.12-cb9b3a6" alt="' + esc(lbl) + '" title="' + esc(lbl) + '" draggable="false">';
  }

  /* ===== v25.10.0: Restrained LINE-Style Social Notification Badges + 2s Floating Mini Toast ===== */
  var SOCIAL_NOTIF_KEY = 'puzzle10:hamster-social-notif';
  var SQUAD_PHOTOS_KEY = 'puzzle10:hamster-squad-photos';
  function readSocialNotif() {
    try {
      var raw = JSON.parse(localStorage.getItem(SOCIAL_NOTIF_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        return {
          squad: Math.max(0, Math.floor(Number(raw.squad) || 0)),
          friends: Math.max(0, Math.floor(Number(raw.friends) || 0)),
          mail: Math.max(0, Math.floor(Number(raw.mail) || 0))
        };
      }
    } catch (e) {}
    return { squad: 0, friends: 0, mail: 0 };
  }
  function writeSocialNotif(n) {
    try { localStorage.setItem(SOCIAL_NOTIF_KEY, JSON.stringify(n)); } catch (e) {}
    syncSocialBadgesDom();
  }
  function bumpSocialNotif(channel, delta) {
    var n = readSocialNotif();
    n[channel] = Math.max(0, (Number(n[channel]) || 0) + (delta || 1));
    writeSocialNotif(n);
    return n;
  }
  function markSocialRead(channel) {
    var n = readSocialNotif();
    if (n[channel] > 0) {
      n[channel] = 0;
      writeSocialNotif(n);
    }
  }
  function getSquadSocialBadgeCount() {
    var n = readSocialNotif();
    var inc = Math.max(0, Math.min(5, Number((lobby && lobby.squadIncoming) || 0)));
    return (n.squad || 0) + (inc > 0 ? 1 : 0);
  }
  function getFriendsSocialBadgeCount() {
    var n = readSocialNotif();
    var gifts = (typeof countClaimableFriendGifts === 'function') ? countClaimableFriendGifts() : 0;
    var envs = (typeof countIncomingRedEnvelopes === 'function') ? countIncomingRedEnvelopes() : 0;
    return (n.friends || 0) + gifts + envs;
  }
  function socialBadgeHtml(count, id) {
    // Claire zero-red-marker rule: social unread never renders a red badge or number; the parent button glows softly instead.
    return '<em class="ham-social-badge is-social-unread"' + (id ? ' id="' + id + '"' : '') + ' data-count="' + (count > 0 ? count : 0) + '" hidden></em>';
  }
  function syncSocialBadgesDom() {
    try {
      var sqEl = document.getElementById('ham-badge-squad');
      if (sqEl) {
        var sqN = getSquadSocialBadgeCount();
        sqEl.textContent = '';
        sqEl.setAttribute('data-count', String(sqN > 0 ? sqN : 0));
        sqEl.hidden = true;
        var sqTab = sqEl.closest ? sqEl.closest('.ham-tab') : sqEl.parentNode;
        if (sqTab && sqTab.classList) sqTab.classList.toggle('is-soft-glow', sqN > 0);
      }
      var frEl = document.getElementById('ham-badge-friends');
      if (frEl) {
        var frN = getFriendsSocialBadgeCount();
        frEl.textContent = '';
        frEl.setAttribute('data-count', String(frN > 0 ? frN : 0));
        frEl.hidden = true;
        var frBtn = frEl.closest ? frEl.closest('.ham-side-btn') : frEl.parentNode;
        if (frBtn && frBtn.classList) frBtn.classList.toggle('is-soft-glow', frN > 0);
      }
    } catch (e) {}
  }
  function showSocialToast(msg) {
    var old = document.getElementById('ham-social-toast');
    if (old) old.remove();
    var el = document.createElement('div');
    el.id = 'ham-social-toast';
    el.className = 'ham-social-toast';
    el.setAttribute('role', 'status');
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.classList.add('is-out');
      setTimeout(function () { if (el.parentNode) el.remove(); }, 260);
    }, 2000);
  }

  /* ===== v25.10.0: In-Game Cottage Photo Share to Baking Squad / Friends ===== */
  function readSquadPhotos() {
    try {
      var arr = JSON.parse(localStorage.getItem(SQUAD_PHOTOS_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function writeSquadPhotos(arr) {
    try { localStorage.setItem(SQUAD_PHOTOS_KEY, JSON.stringify((arr || []).slice(0, 12))); } catch (e) {}
  }
  function sharePhotoToSquad(canvas) {
    if (!canvas) return null;
    var url = '';
    try { url = compressToThumb(canvas); } catch (e) {
      try { url = canvas.toDataURL('image/jpeg', 0.82); } catch (e2) {}
    }
    if (!url) return null;
    var sq = (typeof currentSquadObj === 'function' && currentSquadObj()) || (AI_SQUAD_CATALOG && AI_SQUAD_CATALOG[0]);
    var mates = (sq && sq.mates && sq.mates.length) ? sq.mates : ['奶油泡芙', '焦糖布丁', '草莓塔'];
    var post = {
      id: 'sp_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      author: playerDisplayName(),
      avatarId: normAvatarId(lobby.avatarId),
      url: url,
      caption: L({
        'zh-TW': '歡迎來我的倉鼠小屋作客！',
        'zh-CN': '欢迎来我的仓鼠小屋做客！',
        en: 'Welcome to my cozy hamster cottage!',
        ja: 'ハムスターハウスに遊びに来てね！',
        ko: '내 아늑한 햄스터 하우스에 놀러 와요!'
      }),
      at: Date.now(),
      likes: 0,
      likedByMe: false,
      comments: []
    };
    var list = readSquadPhotos();
    list.unshift(post);
    writeSquadPhotos(list);
    showSocialToast(L({
      'zh-TW': '已分享美照到烘焙小隊與好友動態牆！',
      'zh-CN': '已分享美照到烘焙小队与好友动态墙！',
      en: 'Shared photo to Baking Squad & Friends feed!',
      ja: 'ベーカリー隊＆友達フィードにシェアしました！',
      ko: '베이킹 팀 & 친구 피드에 사진을 공유했어요!'
    }));
    // Warm AI squadmate real-time reaction after 1.1s
    var mateName = mates[Math.floor(Math.random() * mates.length)] || '奶油泡芙';
    var cheers = [
      L({ 'zh-TW': '小屋佈置得好溫馨好可愛！', 'zh-CN': '小屋布置得好温馨好可爱！', en: 'Your cottage looks so cozy and adorable!', ja: 'お部屋とっても可愛くて素敵！', ko: '하우스가 너무 아늑하고 귀여워요!' }),
      L({ 'zh-TW': '太喜歡這個擺設風格了，幫你按讚！', 'zh-CN': '太喜欢这个摆设风格了，帮你点赞！', en: 'Love the decor style, big heart from me!', ja: '飾り付けセンス抜群！いいね！', ko: '꾸미기 센스 최고예요! 좋아요 꾹!' }),
      L({ 'zh-TW': '小倉鼠今天也超萌的！', 'zh-CN': '小仓鼠今天也超萌的！', en: 'Your chef hamster looks super cute today!', ja: 'ハムちゃん今日も可愛すぎる！', ko: '햄스터 셰프 오늘도 너무 귀여워요!' })
    ];
    var replyTxt = cheers[Math.floor(Math.random() * cheers.length)];
    setTimeout(function () {
      var cur = readSquadPhotos();
      var target = cur.find(function (p) { return p.id === post.id; });
      if (target) {
        target.likes = (Number(target.likes) || 0) + 1;
        target.comments = target.comments || [];
        target.comments.push({ from: mateName, text: replyTxt, at: Date.now() });
        writeSquadPhotos(cur);
        bumpSocialNotif('squad', 1);
        showSocialToast(L({
          'zh-TW': mateName + ' 讚了你的小屋美照：「' + replyTxt + '」',
          'zh-CN': mateName + ' 赞了你的小屋美照：「' + replyTxt + '」',
          en: mateName + ' liked your cottage photo!',
          ja: mateName + ' があなたの写真にいいねしました！',
          ko: mateName + '님이 회원님의 사진에 좋아요를 눌렀어요!'
        }));
      }
    }, 1100);
    return post;
  }
  function botLevelForName(name) {
    var s = String(name || 'bot');
    var h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1000;
    var base = Math.max(1, playerLevelInfo().level);
    return Math.max(1, Math.min(135, base + (h % 19) - 6));
  }
  function botLevelBadgeHtml(name, extra) {
    return levelBadgeFor(botLevelForName(name), (extra || 'is-rank') + ' is-bot-lv');
  }
  function playerDisplayName() {
    var raw = (lobby && lobby.nick ? String(lobby.nick) : '').trim();
    var youWord = String(t('you') || '你').trim();
    if (!raw || raw === '你' || raw === youWord || raw.toLowerCase() === 'you') {
      return L({ 'zh-TW': '倉鼠主廚', 'zh-CN': '仓鼠主厨', en: 'Chef Hamster', ja: 'ハムシェフ', ko: '햄스터 셰프' });
    }
    return raw;
  }
  function renderPlayerRowIdentityHtml(name, isMe) {
    if (isMe) {
      return '<span class="ham-rank-nick">' + esc(playerDisplayName()) + '</span>';
    }
    return '<span class="ham-rank-nick">' + esc(name) + '</span>';
  }

  function renderLivePlayerAvatarHtml() {
    var head = equippedHeadId();
    var hat = head ? '<i class="ham-live-hat is-' + head + '">' + V25().itemSvg(head) + '</i>' : '';
    // t1394u: every circular player avatar = close-up face portrait + equipped headwear only (no full body, outfit/cape, or handheld).
    return '<span class="ham-live-ava" aria-hidden="true"><img class="ham-live-body is-face" src="' + myAvatarSrc() + '" alt="">' + hat + '</span>';
  }

  var lobby = read();

  function eco() { return root.Economy ? Economy.getState() : { coins: 0, winStreak: 0, streakCharms: 0 }; }

  function valentineContentLive() { var v = root.HamsterV25; return !!(v && v.VALENTINE_LIVE_ENABLED === true); }
  function V25() { return root.HamsterV25 || { ico: function () { return ''; }, chest3dSvg: function () { return ''; }, macaronHeroSvg: function () { return ''; }, macaronStepSvg: function () { return ''; }, LNY_ITEMS: [], WARDROBE_HEADWEAR: [], WARDROBE_OUTFITS: [], HOME_DECOR: [], COIN_PACKS: [], coinPackSvg: function () { return ''; }, BADGES: { monthly: [], career: [], social: [], secret: [] }, badgeSvg: function () { return ''; }, itemSvg: function () { return ''; } }; }
  function vIco(k, s) { return V25().ico(k, s || 18); }

  /* ===== v25: Playful 5-Star Rating Encouragement Popup (Max 1x/day, Never after Rated) ===== */
  var RATE_DONE_KEY = 'puzzle10:hamster-rated-v25';
  var RATE_DAY_KEY = 'puzzle10:hamster-rate-day-v25';
  function openRateModal(fromSettings) {
    var old = document.getElementById('ham-rate-v25');
    if (old) old.remove();
    var title = L({
      'zh-TW': '給我們五星好評！',
      'zh-CN': '给我们五星好评！',
      en: 'Rate Us 5 Stars!',
      ja: 'ハムスター美食家が好き？5で応援してね！',
      ko: '햄스터 미식가가 마음에 드시나요? 별 5개로 응원해 주세요!'
    });
    var sub = L({
      'zh-TW': '每一顆閃亮星星都是烘焙小屋繼續更新的超大動力！',
      'zh-CN': '每一颗闪亮星星都是烘焙小屋继续更新的超大动力！',
      en: 'Every bright star keeps our little bakery growing!',
      ja: 'あなたの星がベーカリー開発の大きな力になります！',
      ko: '여러분의 따뜻한 별점이 베이커리 업데이트의 큰 힘이 돼요!'
    });
    var cta = L({ 'zh-TW': '送出五星鼓勵！', 'zh-CN': '送出五星鼓励！', en: 'Send 5-Star Love!', ja: '5を贈る！', ko: '별 5개 보내기!' });
    var later = L({ 'zh-TW': '晚點再說', 'zh-CN': '晚点再说', en: 'Maybe Later', ja: 'またあとで', ko: '다음에 할게요' });
    var ov = document.createElement('div');
    ov.id = 'ham-rate-v25';
    ov.className = 'ham-rate25-ov';
    ov.innerHTML =
      '<div class="ham-rate25-card" role="dialog" aria-label="' + title + '">' +
        '<button type="button" class="ham-rate25-x" id="ham-rate25-x" aria-label="' + t('close') + '">×</button>' +
        '<div class="ham-rate25-art"><img src="assets/hamster-rate-plea.png" alt="Hamster pleading for 5 stars"></div>' +
        '<h2 class="ham-rate25-title">' + title + '</h2>' +
        '<p class="ham-rate25-sub">' + sub + '</p>' +
        '<div class="ham-rate25-stars" id="ham-rate25-stars">' +
          [1, 2, 3, 4, 5].map(function (n) {
            return '<button type="button" class="ham-rate25-star is-lit" data-rstar="' + n + '" aria-label="' + n + ' stars">' + vIco('star', 34) + '</button>';
          }).join('') +
        '</div>' +
        '<button type="button" class="ham-rate25-go" id="ham-rate25-go">' + cta + '</button>' +
        '<button type="button" class="ham-rate25-later" id="ham-rate25-later">' + later + '</button>' +
      '</div>';
    document.body.appendChild(ov);
    var picked = 5;
    ov.querySelectorAll('[data-rstar]').forEach(function (btn) {
      btn.onclick = function () {
        picked = Number(btn.getAttribute('data-rstar')) || 5;
        ov.querySelectorAll('[data-rstar]').forEach(function (b) {
          b.classList.toggle('is-lit', Number(b.getAttribute('data-rstar')) <= picked);
        });
      };
    });
    document.getElementById('ham-rate25-x').onclick = function () { ov.remove(); };
    document.getElementById('ham-rate25-later').onclick = function () { ov.remove(); };
    document.getElementById('ham-rate25-go').onclick = function () {
      try { localStorage.setItem(RATE_DONE_KEY, '1'); } catch (e) {}
      ov.remove();
      showLobbyToast(L({ 'zh-TW': '謝謝你的 ' + picked + ' 星鼓勵！小倉鼠超開心！', 'zh-CN': '谢谢你的 ' + picked + ' 星鼓励！小仓鼠超开心！', en: 'Thank you for your ' + picked + '-star love!', ja: '' + picked + ' の応援ありがとう！', ko: '별 ' + picked + '개 응원 감사해요!' }));
    };
  }
  function maybePromptRating(reason) {
    try {
      var playEl = document.getElementById('ham-play');
      if (playEl && !playEl.hidden) return false; // Never cover an active level (Apple HIG)
      var openMod = document.getElementById('ham-modal');
      if (openMod && !openMod.hidden) return false;
      if (localStorage.getItem(RATE_DONE_KEY) === '1') return false;
      var day = adDayKey();
      if (localStorage.getItem(RATE_DAY_KEY) === day) return false;
      localStorage.setItem(RATE_DAY_KEY, day);
    } catch (e) { return false; }
    openRateModal(false);
    return true;
  }

  /* ===== v25: On-Demand Daily Free 15m Unlimited Hearts (1x/day, resets midnight) ===== */
  var DAILY_FREE_HEART_KEY = 'puzzle10:hamster-daily-free-heart-v25';
  function dailyFreeHeartUsedToday() {
    try { return localStorage.getItem(DAILY_FREE_HEART_KEY) === adDayKey(); } catch (e) { return false; }
  }
  function claimDailyFreeHeart30m(onDone) {
    if (dailyFreeHeartUsedToday()) return false;
    try { localStorage.setItem(DAILY_FREE_HEART_KEY, adDayKey()); } catch (e) {}
    grantUnlimitedMinutes(15);
    paintHeartPill();
    showLobbyToast(L({
      'zh-TW': '已啟動今日免費 15 分鐘無限愛心！盡情闖關吧！',
      'zh-CN': '已启动今日免费 15 分钟无限爱心！尽情闯关吧！',
      en: 'Activated today\'s free 15m Unlimited Hearts! Have fun!',
      ja: '本日の無料15分無限ハートを開始しました！',
      ko: '오늘의 무료 15분 무한 하트를 시작했어요!'
    }));
    if (onDone) onDone();
    return true;
  }
  /* ===== v25.11.12: Daily Free 30m Unlimited Hearts (Separate from 15m; B spec) ===== */
  var DAILY_FREE_HEART_30M_KEY = 'puzzle10:hamster-daily-free-heart-30m-v2512';
  function readDailyFree30mState() {
    var today = adDayKey();
    try {
      var raw = JSON.parse(localStorage.getItem(DAILY_FREE_HEART_30M_KEY) || 'null');
      if (raw && raw.date === today) return { date: today, claimed: !!raw.claimed, used: !!raw.used };
    } catch (e) {}
    return { date: today, claimed: false, used: false };
  }
  function writeDailyFree30mState(st) {
    try { localStorage.setItem(DAILY_FREE_HEART_30M_KEY, JSON.stringify(st)); } catch (e) {}
  }
  function dailyFree30mUsedToday() { return readDailyFree30mState().used; }
  function dailyFree30mClaimedToday() { var s = readDailyFree30mState(); return s.claimed || s.used; }
  function claimDailyFree30mToStore() {
    var st = readDailyFree30mState();
    if (st.claimed || st.used) return false;
    st.claimed = true;
    writeDailyFree30mState(st);
    paintHeartPill();
    showLobbyToast(L({
      'zh-TW': '已存入 30 分鐘無限愛心！可點首頁發光愛心或失敗時啟用',
      'zh-CN': '已存入 30 分钟无限爱心！可点首页发光爱心或失败时启用',
      en: 'Saved 30m Unlimited Hearts! Tap the glowing heart or activate on a loss.',
      ja: '30分無限ハートを保管しました！ホームの輝くハートか失敗時に有効化できます',
      ko: '30분 무한 하트를 보관했어요! 홈의 빛나는 하트나 실패 화면에서 사용하세요'
    }));
    return true;
  }
  function activateDailyFree30m(onDone) {
    var st = readDailyFree30mState();
    if (st.used) return false;
    st.claimed = true;
    st.used = true;
    writeDailyFree30mState(st);
    grantUnlimitedMinutes(30);
    paintHeartPill();
    showLobbyToast(L({
      'zh-TW': '已啟用今日贈送的 30 分鐘無限愛心！',
      'zh-CN': '已启用今日赠送的 30 分钟无限爱心！',
      en: 'Activated today\'s free 30m Unlimited Hearts!',
      ja: '本日の無料30分無限ハートを有効にしました！',
      ko: '오늘의 무료 30분 무한 하트를 시작했어요!'
    }));
    if (onDone) onDone();
    return true;
  }
  function hasUnusedDailyFreeHeart() {
    return !dailyFreeHeartUsedToday() || !dailyFree30mUsedToday();
  }
  function unusedDailyFreeHeartMinutes() {
    return (!dailyFreeHeartUsedToday() ? 15 : 0) + (!dailyFree30mUsedToday() ? 30 : 0);
  }
  function activateAllUnusedDailyFreeHearts(onDone) {
    var mins = unusedDailyFreeHeartMinutes();
    if (mins <= 0) return false;
    if (!dailyFreeHeartUsedToday()) {
      try { localStorage.setItem(DAILY_FREE_HEART_KEY, adDayKey()); } catch (e) {}
    }
    if (!dailyFree30mUsedToday()) {
      writeDailyFree30mState({ date: adDayKey(), claimed: true, used: true });
    }
    grantUnlimitedMinutes(mins);
    paintHeartPill();
    showLobbyToast(L({
      'zh-TW': '已啟用 ' + mins + ' 分鐘免費無限愛心！盡情闖關吧！',
      'zh-CN': '已启用 ' + mins + ' 分钟免费无限爱心！尽情闯关吧！',
      en: 'Activated ' + mins + 'm free Unlimited Hearts! Have fun!',
      ja: '無料' + mins + '分の無限ハートを開始しました！',
      ko: '무료 ' + mins + '분 무한 하트를 시작했어요!'
    }));
    if (onDone) onDone();
    return true;
  }
  function renderDailyFreeHeartCardHtml() {
    var used = dailyFreeHeartUsedToday();
    var title = L({
      'zh-TW': '每日免費無限愛心',
      'zh-CN': '每日免费无限爱心',
      en: 'Daily Free Unlimited Hearts',
      ja: '毎日無料 無限ハート',
      ko: '매일 무료 무한 하트'
    });
    var sub = used
      ? L({ 'zh-TW': '今日已啟動 · 午夜 00:00 重置', 'zh-CN': '今日已启动 · 午夜 00:00 重置', en: 'Activated today · Resets at midnight', ja: '本日開始済み · 深夜0時リセット', ko: '오늘 사용 완료 · 자정에 초기화' })
      : L({ 'zh-TW': '每天一次，隨時自選時機啟動！', 'zh-CN': '每天一次，随时自选时机启动！', en: 'Once daily — activate whenever you want!', ja: '毎日1回、好きなタイミングで開始！', ko: '매일 1회, 원할 때 바로 시작!' });
    var btnLbl = used
      ? L({ 'zh-TW': '今日已啟動', 'zh-CN': '今日已启动', en: 'Activated', ja: '開始済み', ko: '시작됨' })
      : L({ 'zh-TW': '現在啟動', 'zh-CN': '现在启动', en: 'Activate Now', ja: '今すぐ開始', ko: '지금 시작' });
    return '<div class="ham-dfh-card' + (used ? ' is-used' : '') + '">' +
      '<div class="ham-dfh-ico">' + infHeartHtml(40) + '<em>15m</em></div>' +
      '<div class="ham-dfh-txt"><b>' + title + '</b><small>' + sub + '</small></div>' +
      '<button type="button" class="ham-dfh-btn" id="ham-dfh-go"' + (used ? ' disabled' : '') + '>' + btnLbl + '</button>' +
    '</div>';
  }


  /* ===== v25: 4-Category 3D Enamel Mission Badge Wall Helpers ===== */
  var badgeWallTab = 'monthly';
  function badgeStatus(b) {
    if (root.HamsterAchievements && root.HamsterAchievements.badgeStatus) { try { return root.HamsterAchievements.badgeStatus(b); } catch (eAchBs) {} } /* achievements-hook */
    var prog = saveProgress();
    var clears = Object.keys(prog.done || {}).length;
    var stars = Number(lobby.stars) || 0;
    var st = eco();
    var bestStreak = Math.max(Number(st.bestStreak) || 0, Number(st.winStreak) || 0);
    if (b.autoUnlock) return { earned: true, tier: 3, cur: 1, goal: 1 };
    if (b.mo) {
      var curMo = new Date(Date.now() + 8 * 3600 * 1000).getUTCMonth() + 1;
      var earnedMo = (b.mo === curMo || b.mo === 1 || b.mo === 12) && (clears >= 1 || b.mo === curMo);
      return { earned: earnedMo, tier: earnedMo ? (clears >= 50 ? 3 : clears >= 10 ? 2 : 1) : 0, cur: earnedMo ? 1 : 0, goal: 1 };
    }
    var val = 0;
    if (b.id === 'c_clears') val = clears;
    else if (b.id === 'c_streak') val = bestStreak >= 7 ? 1 : 0;
    else if (b.id === 'c_race') val = Number(lobby.raceTop3Count) || 0;
    else if (b.id === 'c_stars') val = stars;
    else if (b.id === 'c_sets') val = (seasonalOwnedCount() >= 8 ? 1 : 0);
    else if (b.id === 's_invite') val = Math.max(0, (readFriendsState().list || []).length - 1);
    else if (b.id === 's_gift') val = Number(lobby.squadHelpCount) || 0;
    else if (b.id === 's_mvp') val = Number(lobby.squadMvpCount) || 0;
    else if (b.id === 's_photo') val = Number(lobby.photoShareCount) || 0;
    else if (b.id === 'x_comeback') val = lobby.badgeComeback ? 1 : 0;
    else if (b.id === 'x_noboost') val = lobby.badgeNoBoost ? 1 : 0;
    if (b.goals) {
      var tier = val >= b.goals[2] ? 3 : val >= b.goals[1] ? 2 : val >= b.goals[0] ? 1 : 0;
      return { earned: tier > 0, tier: tier, cur: val, goal: b.goals[Math.min(2, tier)] };
    }
    return { earned: val > 0, tier: val > 0 ? 3 : 0, cur: val, goal: 1 };
  }
  function findBadgeById(id) {
    var all = V25().BADGES;
    var cats = ['monthly', 'career', 'social', 'secret'];
    for (var i = 0; i < cats.length; i++) {
      var arr = all[cats[i]] || [];
      for (var j = 0; j < arr.length; j++) if (arr[j].id === id) return arr[j];
    }
    return null;
  }
  function equippedBadgeHtml(sz) {
    var id = lobby.equippedBadge || 'x_founder2027';
    var b = findBadgeById(id);
    if (!b) return '';
    var st = badgeStatus(b);
    if (!st.earned) return '';
    return '<span class="ham-eq-badge-chip" title="' + L(b.name) + '">' + V25().badgeSvg(b, true, st.tier, sz || 22) + '</span>';
  }
  function renderBadgeWallHtml() {
    var cats = [
      ['monthly', L({ 'zh-TW': '每月限定', 'zh-CN': '每月限定', en: 'Monthly', ja: '月間限定', ko: '월간 한정' })],
      ['career', L({ 'zh-TW': '長期成就', 'zh-CN': '长期成就', en: 'Career', ja: '長期実績', ko: '장기 업적' })],
      ['social', L({ 'zh-TW': '好友互動', 'zh-CN': '好友互动', en: 'Social', ja: 'フレンド', ko: '친구 교류' })],
      ['secret', L({ 'zh-TW': '隱藏彩蛋', 'zh-CN': '隐藏彩蛋', en: 'Secret', ja: 'シークレット', ko: '숨은 배지' })]
    ];
    var list = (V25().BADGES[badgeWallTab] || []);
    var eqId = lobby.equippedBadge || 'x_founder2027';
    var earnedCount = 0;
    ['monthly', 'career', 'social', 'secret'].forEach(function (ck) {
      (V25().BADGES[ck] || []).forEach(function (b) { if (badgeStatus(b).earned) earnedCount++; });
    });
    return '<div class="ham-badge-wall" id="ham-badge-wall">' +
      '<div class="ham-cal-head is-badge"><span>' + L({ 'zh-TW': '任務徽章牆', 'zh-CN': '任务徽章墙', en: 'Mission Badge Wall', ja: 'ミッションバッジ壁', ko: '미션 배지 월' }) + '</span><b>' + L({ 'zh-TW': '已點亮 ' + earnedCount + ' 枚', 'zh-CN': '已点亮 ' + earnedCount + ' 枚', en: earnedCount + ' Lit', ja: earnedCount + ' 個獲得', ko: earnedCount + '개 획득' }) + '</b></div>' +
      '<div class="ham-bw-tabs">' + cats.map(function (c) {
        return '<button type="button" class="ham-bw-tab' + (badgeWallTab === c[0] ? ' is-on' : '') + '" data-bw-tab="' + c[0] + '">' + c[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="ham-bw-grid">' + list.map(function (b) {
        var st = badgeStatus(b);
        var isEq = st.earned && eqId === b.id;
        return '<button type="button" class="ham-bw-item' + (st.earned ? ' is-earned' : ' is-locked') + (isEq ? ' is-eq' : '') + '" data-bw-id="' + b.id + '">' +
          '<div class="ham-bw-ico">' + V25().badgeSvg(b, st.earned, st.tier, 48) + (isEq ? '<i class="ham-bw-pin">' + vIco('check', 16) + '</i>' : '') + '</div>' +
          '<b>' + L(b.name) + '</b>' +
          '<small>' + (isEq ? L({ 'zh-TW': '已佩戴展示', 'zh-CN': '已佩戴展示', en: 'Equipped', ja: '装備中', ko: '장착 중' }) : st.earned ? L({ 'zh-TW': '點擊佩戴', 'zh-CN': '点击佩戴', en: 'Tap to equip', ja: 'タップで装備', ko: '탭하여 장착' }) : L(b.req)) + '</small>' +
        '</button>';
      }).join('') + '</div>' +
    '</div>';
  }

  function saveProgress() {
    var progress = root.Progress ? Progress.load('hamster') : { current: 1, unlocked: 1, done: {} };
    try {
      var meta = JSON.parse(localStorage.getItem('puzzle10:hamster-meta') || '{}') || {};
      progress.boostInv = meta.boostInv || progress.boostInv;
      progress.tutorialDone = !!meta.tutorialDone;
      progress.tutorialStep = meta.tutorialStep || 1;
      progress.unlockSeen = meta.unlockSeen || {};
      progress.mechSeen = Object.assign({}, progress.mechSeen || {}, meta.mechSeen || {});
      if (meta.boostTut) progress.boostTut = Object.assign({}, progress.boostTut || {}, meta.boostTut);
    } catch (e) {}
    return progress;
  }
  function writeMeta(progress) {
    try {
      var prev = {};
      try { prev = JSON.parse(localStorage.getItem('puzzle10:hamster-meta') || '{}') || {}; } catch (e2) { prev = {}; }
      var next = Object.assign({}, prev, {
        tutorialDone: !!progress.tutorialDone,
        tutorialStep: progress.tutorialStep || 1,
        boostInv: progress.boostInv || { slot: 2, shuffle: 2, ret: 2, vac: 2 },
        unlockSeen: progress.unlockSeen || {},
        mechSeen: Object.assign({}, prev.mechSeen || {}, progress.mechSeen || {}),
        streakBoostAt: progress.streakBoostAt || 0
      });
      if (progress.boostStarterV2 != null) next.boostStarterV2 = !!progress.boostStarterV2;
      if (progress.boostTut) next.boostTut = progress.boostTut;
      localStorage.setItem('puzzle10:hamster-meta', JSON.stringify(next));
    } catch (e) {}
  }
  function noAdsKey() { return root.ECONOMY_CONFIG && ECONOMY_CONFIG.hamsterAds ? ECONOMY_CONFIG.hamsterAds.noAdsKey : 'puzzle10:hamster-noads'; }
  function noAdsPermOn() { try { return localStorage.getItem(noAdsKey()) === '1' || localStorage.getItem('puzzle10:hamster-noads') === '1' || localStorage.getItem('puzzle10:hamster-no-ads') === '1' || !!lobby.adsPackOwned; } catch (e) { return !!lobby.adsPackOwned; } }
  function noAdsUntilMs() { try { return Math.max(Number(lobby.noAdsUntil) || 0, Number(localStorage.getItem('puzzle10:hamster-noads-until') || 0)); } catch (e) { return Number(lobby.noAdsUntil) || 0; } }
  function noAdsOn() { return noAdsPermOn() || noAdsUntilMs() > Date.now(); }
  function soundOn() { return !root.Feel || Feel.read().sound; }
  function vibrateOn() { return !root.Feel || Feel.read().vibrate; }

  /* ===== v25.11.3: Original Lobby-Only BGM ("Marshmallow Waltz") Controller ===== */
  var MUSIC_KEY = 'puzzle10:hamster-music';
  function musicOn() {
    try { return localStorage.getItem(MUSIC_KEY) !== '0'; } catch (e) { return true; }
  }
  function setMusicOn(on) {
    try { localStorage.setItem(MUSIC_KEY, on ? '1' : '0'); } catch (e) {}
    if (root.HamsterBGM) root.HamsterBGM.sync();
  }
  function musicLabelText() {
    return L({ 'zh-TW': '背景音樂', 'zh-CN': '背景音乐', en: 'Music', ja: 'BGM', ko: '배경음악' });
  }
  var HamsterBGM = (function () {
    var TARGET_VOL = 0.24;
    var audio = null;
    var inGameplay = false;
    var unlocked = false;
    var fadeTimer = null;
    var guardTimer = null;

    // v25.11.7: DOM-level safety net. If the gameplay board is mounted and the home
    // lobby is gone, we are inside a level even if some path forgot setInGameplay().
    function gameplayDomActive() {
      try { return !!document.getElementById('ham-board') && !document.getElementById('ham-home'); } catch (e) { return false; }
    }
    function inLevel() { return inGameplay || gameplayDomActive(); }
    function bgmAllowed() { return !inLevel() && musicOn() && !document.hidden; }

    function ensureAudio() {
      if (!audio) {
        try {
          audio = new Audio('assets/audio/bgm-waltz.mp3?v=25.11.12-cb9b3a6');
          audio.loop = true;
          audio.preload = 'auto';
          audio.volume = TARGET_VOL;
          // v25.11.7: if anything ever starts the BGM while it is not allowed
          // (gameplay, music OFF, hidden tab), silence + pause it immediately.
          var guard = function () { if (!bgmAllowed()) silenceAndPause(); };
          audio.addEventListener('play', guard);
          audio.addEventListener('playing', guard);
        } catch (e) {}
      }
      return audio;
    }
    function stopFade() {
      if (fadeTimer) { clearInterval(fadeTimer); fadeTimer = null; }
    }
    // v25.11.7: iOS/iPadOS Safari ignores HTMLMediaElement.volume (read-only), so the old
    // volume fade never reached 0 and never called pause() -> BGM kept playing in levels
    // and could not be turned off. Always pause() directly; mute as an extra guarantee.
    function silenceAndPause() {
      stopFade();
      if (!audio) return;
      try { audio.muted = true; } catch (e) {}
      if (!audio.paused) { try { audio.pause(); } catch (e) {} }
      try { audio.volume = TARGET_VOL; } catch (e) {}
    }
    function fadeOutAndPause() { silenceAndPause(); }
    function startGuard() {
      if (guardTimer) return;
      guardTimer = setInterval(function () {
        if (!audio || audio.paused) return;
        if (!bgmAllowed()) silenceAndPause();
      }, 400);
    }
    function playGentle() {
      if (!bgmAllowed()) { silenceAndPause(); return; }
      var a = ensureAudio();
      if (!a) return;
      stopFade();
      try { a.muted = false; } catch (eM) {}
      if (!a.paused) { a.volume = TARGET_VOL; return; }
      a.volume = 0.04;
      try {
        var p = a.play();
        if (p && p.then) {
          p.then(function () {
            unlocked = true;
            if (!audio) return;
            if (!bgmAllowed()) { silenceAndPause(); return; }
            stopFade();
            fadeTimer = setInterval(function () {
              if (!audio) { stopFade(); return; }
              if (!bgmAllowed()) { silenceAndPause(); return; }
              if (audio.volume >= TARGET_VOL - 0.02) {
                audio.volume = TARGET_VOL;
                stopFade();
              } else {
                audio.volume = Math.min(TARGET_VOL, audio.volume + 0.025);
              }
            }, 40);
          }).catch(function () {});
        }
      } catch (e) {}
    }
    function sync() {
      if (!bgmAllowed()) {
        silenceAndPause();
      } else if (unlocked) {
        playGentle();
      }
    }
    function unlockFromGesture() {
      unlocked = true;
      if (bgmAllowed()) playGentle();
      else silenceAndPause();
    }
    document.addEventListener('pointerdown', unlockFromGesture, { passive: true });
    document.addEventListener('touchstart', unlockFromGesture, { passive: true });
    document.addEventListener('touchend', unlockFromGesture, { passive: true });
    document.addEventListener('click', unlockFromGesture, { passive: true });
    document.addEventListener('keydown', unlockFromGesture, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        stopFade();
        if (audio && !audio.paused) { try { audio.pause(); } catch (e) {} }
      } else {
        sync();
      }
    });
    startGuard();
    return {
      TARGET_VOL: TARGET_VOL,
      isMusicOn: musicOn,
      setMusicOn: setMusicOn,
      isInGameplay: function () { return inLevel(); },
      isAllowed: bgmAllowed,
      setInGameplay: function (flag) {
        inGameplay = !!flag;
        sync();
      },
      sync: sync,
      pauseImmediate: function () {
        silenceAndPause();
      },
      element: function () { return audio; }
    };
  })();
  root.HamsterBGM = HamsterBGM;

  /* ===== v25.11.9: Unified Global UI Button Soft Low "Boop/Pop" SFX (低沉溫潤啵聲) ===== */
  var _lastUiBoopAt = 0;
  function playUiBoopSfx() {
    if (!soundOn()) return false;
    var nowMs = Date.now();
    if (nowMs - _lastUiBoopAt < 55) return false;
    _lastUiBoopAt = nowMs;
    try {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return false;
      var c = root.__hamsterAudioCtx;
      if (!c || c.state === 'closed') { c = new AC(); root.__hamsterAudioCtx = c; }
      if (c.state === 'suspended' || c.state === 'interrupted') {
        try { var pr = c.resume(); if (pr && pr.catch) pr.catch(function () {}); } catch (eR) {}
      }
      var t = c.currentTime;
      var osc = c.createOscillator();
      var g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(235, t);
      osc.frequency.exponentialRampToValueAtTime(132, t + 0.068);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.010);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.078);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.088);
      return true;
    } catch (e) { return false; }
  }
  root.playUiBoopSfx = playUiBoopSfx;
  if (!root.__hamUiBoopBound) {
    root.__hamUiBoopBound = true;
    var UI_BOOP_SEL = 'button, [role="button"], .ham-btn, .ham-pill, .ham-tab, .ham-nav-btn, .ham-icon-btn, .ham-side-btn, .ham-pop-x, [data-set], [data-pause], [data-shop-buy], [data-buy], [data-claim], [data-tab]';
    var UI_BOOP_EXCLUDE = '.ham-cell, .ham-box, .ham-col, #ham-board, #ham-queue, #ham-slots';
    document.addEventListener('click', function (ev) {
      try {
        var t = ev && ev.target;
        if (!t || !t.closest) return;
        if (t.closest(UI_BOOP_EXCLUDE)) return;
        var btn = t.closest(UI_BOOP_SEL);
        if (!btn) return;
        if (btn.disabled || btn.getAttribute('aria-disabled') === 'true') return;
        playUiBoopSfx();
      } catch (e) {}
    }, true);
  }

  function leftText(ms) {
    var sec = Math.max(0, Math.floor(ms / 1000));
    var h = Math.floor(sec / 3600);
    var m = Math.floor((sec % 3600) / 60);
    return h + 'h ' + m + 'm';
  }

  function hamsterSvg(kind) {
    var fur = ['#e8a15a', '#f0c27a', '#d9894b', '#f6d7a8', '#c9844a', '#efb56a'][kind] || '#e8a15a';
    return '<svg viewBox="0 0 40 36" aria-hidden="true"><ellipse cx="20" cy="22" rx="14" ry="11" fill="' + fur + '"/><ellipse cx="20" cy="25" rx="9" ry="7" fill="#fff1d2"/><circle cx="10" cy="11" r="6.2" fill="' + fur + '"/><circle cx="30" cy="11" r="6.2" fill="' + fur + '"/><circle cx="10" cy="11.4" r="3.2" fill="#ff9fbe"/><circle cx="30" cy="11.4" r="3.2" fill="#ff9fbe"/><circle cx="15.2" cy="20.2" r="2.5" fill="#2a1a12"/><circle cx="24.8" cy="20.2" r="2.5" fill="#2a1a12"/><ellipse cx="20" cy="24.2" rx="1.8" ry="1.3" fill="#ff6d88"/><path d="M16.2 27.4c1.6 1.8 5.8 1.8 7.4 0" fill="none" stroke="#4a2c16" stroke-width="1.4" stroke-linecap="round"/></svg>';
  }

  function badge(inner) {
    return '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#fff6e4"/><circle cx="32" cy="30" r="26" fill="#ffe7b8"/><circle cx="32" cy="28" r="23" fill="#fffaf0"/>' + inner + '</svg>';
  }

  var ICON_FILE = {
    macaron: 'macaron', picnic: 'tent', race: 'croissant', cup: 'medal',
    pass: 'pass', noads: 'noads', daily: 'daily', decor: 'spoon', bundle: 'gift',
    shop: 'shop', ranks: 'trophy', home: 'house', squad: 'squad', album: 'album',
    acorn: 'acorn', cheese: 'cheese', gift: 'gift'
  };

  function icon(name) {
    if (name === 'coin') return '<img class="ham-gold-coin-svg" src="assets/items/ui_coin_gold.webp?v=25.11.12-cb9b3a6" width="24" height="24" alt="" draggable="false" aria-hidden="true">';
    if (name === 'gift') return '<img class="ham-v25-ico" src="assets/items/ui_gift_3d.webp?v=25.11.12-cb9b3a6" width="24" height="24" alt="" draggable="false" aria-hidden="true">';
    if (name === 'noads') {
      return '<svg viewBox="0 0 64 64" class="ham-noads-svg" aria-hidden="true">' +
        '<defs>' +
          '<linearGradient id="naBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFDF5"/><stop offset="1" stop-color="#FFE6B8"/></linearGradient>' +
          '<linearGradient id="naRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF5978"/><stop offset=".55" stop-color="#E6193E"/><stop offset="1" stop-color="#AD0B28"/></linearGradient>' +
        '</defs>' +
        '<circle cx="32" cy="33" r="27" fill="#7D091D"/>' +
        '<circle cx="32" cy="31" r="26" fill="url(#naBg)" stroke="url(#naRed)" stroke-width="7"/>' +
        '<path d="M15 47 L49 15" stroke="url(#naRed)" stroke-width="6.5" stroke-linecap="round" opacity=".92"/>' +
        '<text x="32" y="38.5" text-anchor="middle" font-family="\'Lilita One\',\'Fredoka\',system-ui,sans-serif" font-size="21" font-weight="900" letter-spacing="0.5" fill="#FFFDF2" stroke="#3D1206" stroke-width="4.5" paint-order="stroke fill">ADS</text>' +
        '<path d="M17 18 C22 11 33 9 43 11" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".75"/>' +
      '</svg>';
    }
    if (name === 'friends') {
      return '<svg viewBox="0 0 64 64" class="ham-friends-svg" aria-hidden="true">' +
        '<defs>' +
          '<linearGradient id="frBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE87C"/><stop offset=".55" stop-color="#FFA928"/><stop offset="1" stop-color="#E66412"/></linearGradient>' +
          '<linearGradient id="frPink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF8EC8"/><stop offset="1" stop-color="#E6397A"/></linearGradient>' +
        '</defs>' +
        '<circle cx="32" cy="33" r="27" fill="#8C3608"/>' +
        '<circle cx="32" cy="31" r="26" fill="url(#frBg)" stroke="#FFF9E6" stroke-width="3.2"/>' +
        '<circle cx="22" cy="24" r="6" fill="#F6B97A" stroke="#5A2808" stroke-width="2"/>' +
        '<circle cx="42" cy="24" r="6" fill="#F6B97A" stroke="#5A2808" stroke-width="2"/>' +
        '<ellipse cx="23" cy="34" rx="11" ry="10" fill="#FFD394" stroke="#5A2808" stroke-width="2.2"/>' +
        '<ellipse cx="41" cy="35" rx="10.5" ry="9.5" fill="#F2AA68" stroke="#5A2808" stroke-width="2.2"/>' +
        '<circle cx="19.5" cy="33" r="2" fill="#2A1408"/><circle cx="26.5" cy="33" r="2" fill="#2A1408"/>' +
        '<circle cx="37.5" cy="34" r="2" fill="#2A1408"/><circle cx="44.5" cy="34" r="2" fill="#2A1408"/>' +
        '<rect x="24" y="40" width="16" height="12" rx="3" fill="url(#frPink)" stroke="#5A102C" stroke-width="2"/>' +
        '<rect x="30" y="40" width="4" height="12" fill="#FFE45E"/>' +
        '<rect x="24" y="44" width="16" height="3.5" fill="#FFE45E"/>' +
        '<path d="M16 17 C23 10 38 9 47 15" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" fill="none" opacity=".7"/>' +
      '</svg>';
    }
    if (ICON_FILE[name]) return '<img src="assets/icons/' + ICON_FILE[name] + '.png" alt="">';
    if (name === 'macaron') return badge('<ellipse cx="46" cy="16" rx="8" ry="10" fill="#ff8ec8"/><path d="M46 26v10" stroke="#c45a7a" stroke-width="1.6"/><ellipse cx="24" cy="40" rx="12" ry="6" fill="#ffd24a"/><ellipse cx="24" cy="34" rx="12" ry="6" fill="#ff8ec8"/><ellipse cx="24" cy="28" rx="12" ry="6" fill="#7ec8ff"/><rect x="14" y="32" width="20" height="4" rx="2" fill="#fff6d8"/>');
    if (name === 'picnic') return badge('<path d="M14 42 L32 16 L50 42 Z" fill="#ff8a4a"/><path d="M22 42 L32 22 L42 42 Z" fill="#fff6e4"/><path d="M18 42h28v6H18z" fill="#e0b56a"/><path d="M32 16v-4" stroke="#8a4b12" stroke-width="2"/>');
    if (name === 'race') return badge('<path d="M12 40c6 4 12-2 18 2s12-2 22 2v8H12z" fill="#4aa3e8"/><path d="M18 38c8-10 20-8 28 0-8 4-20 4-28 0z" fill="#f0b24a"/><path d="M32 18v20" stroke="#8a4b12" stroke-width="2"/><path d="M33 18h12l-4 8h-8z" fill="#fff"/>');
    if (name === 'cup') return badge('<path d="M22 46h20l-3-8H25z" fill="#e0a020"/><circle cx="32" cy="28" r="12" fill="#ffd24a"/><path d="M32 20l2.4 5 5.4.6-4 3.6 1.2 5.3L32 32l-5 2.5 1.2-5.3-4-3.6 5.4-.6z" fill="#fff6c8"/><path d="M20 24c-6 2-6 10 0 12M44 24c6 2 6 10 0 12" fill="none" stroke="#ff5d8f" stroke-width="3"/>');
    if (name === 'pass') return badge('<rect x="14" y="22" width="36" height="22" rx="4" fill="#ffd24a"/><rect x="18" y="26" width="16" height="4" rx="2" fill="#fff6c8"/><circle cx="42" cy="33" r="5" fill="#ff8a4a"/><path d="M28 18c4 6 8 6 12 0" fill="#ff5d8f"/>');
    if (name === 'noads') return badge('<rect x="16" y="20" width="32" height="24" rx="4" fill="#ff9a4a"/><rect x="20" y="24" width="24" height="14" rx="2" fill="#7ec8ff"/><text x="32" y="35" text-anchor="middle" font-size="8" font-weight="800" fill="#fff">ADS</text><path d="M16 46 L48 18" stroke="#ff3b5c" stroke-width="4" stroke-linecap="round"/>');
    if (name === 'daily') return badge('<rect x="18" y="16" width="28" height="34" rx="4" fill="#7a4ad6"/><rect x="22" y="22" width="20" height="22" rx="2" fill="#fff6e4"/><circle cx="40" cy="42" r="7" fill="#ffd24a"/><text x="40" y="45" text-anchor="middle" font-size="8" font-weight="800" fill="#8a4b12">$</text>');
    if (name === 'decor') return badge('<path d="M22 46c0-10 4-18 8-24" stroke="#c9844a" stroke-width="5" stroke-linecap="round"/><ellipse cx="34" cy="18" rx="7" ry="5" fill="#e8a15a"/><path d="M40 20v22" stroke="#d0d7de" stroke-width="3"/><path d="M36 24c6 2 8 8 4 12M44 24c-2 6 2 10 6 12" fill="none" stroke="#9aa7b5" stroke-width="2"/>');
    if (name === 'bundle') return badge('<rect x="16" y="26" width="32" height="22" rx="4" fill="#ff8ec8"/><rect x="16" y="26" width="32" height="8" fill="#ffd24a"/><path d="M32 18c-6 0-8 8 0 10 8-2 6-10 0-10z" fill="#ff5d8f"/><path d="M32 26v22" stroke="#fff6e4" stroke-width="3"/>');
    if (name === 'shop') return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 28h44l-4 8H14z" fill="#ff5d6a"/><path d="M14 28h8v8h-8zm16 0h8v8h-8zm16 0h8v8h-8z" fill="#fff6e4"/><rect x="16" y="36" width="32" height="18" rx="3" fill="#ffe0b0"/><rect x="28" y="42" width="8" height="12" fill="#c9844a"/></svg>';
    if (name === 'ranks') return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 18h24v10c0 10-6 16-12 16s-12-6-12-16z" fill="#ffd24a"/><path d="M18 20c-8 2-8 12 0 14M46 20c8 2 8 12 0 14" fill="none" stroke="#e0a020" stroke-width="3"/><rect x="28" y="44" width="8" height="8" fill="#e0a020"/><rect x="22" y="50" width="20" height="5" rx="2" fill="#c9844a"/><path d="M32 22l2 4 4 .4-3 2.8.8 4L32 31.2 28.2 33.2l.8-4-3-2.8 4-.4z" fill="#fff6c8"/></svg>';
    if (name === 'home') return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 32 L32 14 L54 32 Z" fill="#ff8a4a"/><rect x="16" y="32" width="32" height="20" rx="3" fill="#ffe0b0"/><rect x="28" y="38" width="8" height="14" fill="#c9844a"/><rect x="20" y="36" width="7" height="6" rx="1" fill="#fff6d8"/><rect x="37" y="36" width="7" height="6" rx="1" fill="#fff6d8"/></svg>';
    if (name === 'squad') return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 10 L50 18 V34 C50 46 32 54 32 54 C32 54 14 46 14 34 V18 Z" fill="#ffd24a"/><ellipse cx="32" cy="34" rx="8" ry="7" fill="#e8a15a"/><circle cx="24" cy="26" r="3.2" fill="#e8a15a"/><circle cx="32" cy="23" r="3.2" fill="#e8a15a"/><circle cx="40" cy="26" r="3.2" fill="#e8a15a"/></svg>';
    if (name === 'album') return '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="16" y="18" width="28" height="34" rx="3" fill="#ffe7b0" transform="rotate(-8 30 35)"/><rect x="20" y="14" width="28" height="34" rx="3" fill="#fff6e4"/><path d="M34 24l2 4 4 .4-3 2.8.8 4L34 33.2 30.2 35.2l.8-4-3-2.8 4-.4z" fill="#ffd24a"/></svg>';
    if (name === 'coin') return '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="17" r="12" fill="#e0a020"/><circle cx="16" cy="15" r="12" fill="#ffd24a"/><circle cx="16" cy="15" r="8" fill="#ffe58a"/><text x="16" y="19" text-anchor="middle" font-size="11" font-weight="800" fill="#c47a00">$</text></svg>';
    if (name === 'heart') return '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 27 C6 20 4 12 10 9 c3-2 6 0 6 3 0-3 3-5 6-3 6 3 4 11-6 18z" fill="#ff5d7a"/><path d="M16 24 C9 19 8 13 12 11 c2-1 4 0 4 2" fill="#ff9ab0"/></svg>';
    if (name === 'gear') return '<svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="gearG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="0.55" stop-color="#c9dcef"/><stop offset="1" stop-color="#89a8c6"/></linearGradient></defs><path d="M13.6 3.6c.4-1 4.4-1 4.8 0l.8 2.8c.9.2 1.8.6 2.6 1.1l2.5-1.5c.9-.5 3.7 2.3 3.2 3.2l-1.5 2.5c.5.8.9 1.7 1.1 2.6l2.8.8c1 .4 1 4.4 0 4.8l-2.8.8c-.2.9-.6 1.8-1.1 2.6l1.5 2.5c.5.9-2.3 3.7-3.2 3.2l-2.5-1.5c-.8.5-1.7.9-2.6 1.1l-.8 2.8c-.4 1-4.4 1-4.8 0l-.8-2.8c-.9-.2-1.8-.6-2.6-1.1l-2.5 1.5c-.9.5-3.7-2.3-3.2-3.2l1.5-2.5c-.5-.8-.9-1.7-1.1-2.6l-2.8-.8c-1-.4-1-4.4 0-4.8l2.8-.8c.2-.9.6-1.8 1.1-2.6L4.5 9.2c-.5-.9 2.3-3.7 3.2-3.2l2.5 1.5c.8-.5 1.7-.9 2.6-1.1z" fill="url(#gearG)" stroke="#4f6d8a" stroke-width="1.6" stroke-linejoin="round"/><circle cx="16" cy="16" r="5.2" fill="#e8f4ff" stroke="#4f6d8a" stroke-width="1.6"/><circle cx="16" cy="16" r="2.4" fill="#6b89a8"/></svg>';
    if (name === 'berry') return '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 10c2 4 8 4 8 4s-2 4-8 6c-6-2-8-6-8-6s6 0 8-4z" fill="#3fbf62"/><path d="M24 16c10 2 14 12 10 20-3 6-17 6-20 0-4-8 0-18 10-20z" fill="#ff3b5c"/><circle cx="20" cy="26" r="1.4" fill="#ffd0d8"/><circle cx="28" cy="30" r="1.4" fill="#ffd0d8"/><circle cx="23" cy="34" r="1.4" fill="#ffd0d8"/></svg>';
    if (name === 'gift') return '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="6" y="14" width="20" height="12" rx="2" fill="#ff8ec8"/><rect x="6" y="14" width="20" height="4" fill="#ffd24a"/><path d="M16 8c-4 0-5 6 0 7 5-1 4-7 0-7z" fill="#ff5d8f"/></svg>';
    return badge('');
  }

  function sceneSvg() {
    var d = lobby.decor;
    var fur = ['#e8a15a', '#f0c27a', '#d9894b', '#f6d7a8', '#c9844a', '#efb56a'][lobby.avatar] || '#e8a15a';
    return '<svg viewBox="0 0 390 780" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd4ff"/><stop offset="1" stop-color="#d7f3ff"/></linearGradient>' +
        '<linearGradient id="roof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a62"/><stop offset="1" stop-color="#e85d3a"/></linearGradient>' +
        '<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe2b0"/><stop offset="1" stop-color="#f0c27a"/></linearGradient>' +
        '<radialGradient id="fur" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#ffe0b0"/><stop offset="1" stop-color="' + fur + '"/></radialGradient>' +
        '<radialGradient id="cheek" cx="40%" cy="40%" r="60%"><stop offset="0" stop-color="#ffd0dc"/><stop offset="1" stop-color="#ff8fb0"/></radialGradient>' +
      '</defs>' +
      '<rect width="390" height="780" fill="url(#sky)"/>' +
      '<ellipse cx="70" cy="120" rx="54" ry="22" fill="#fff" opacity=".9"/>' +
      '<ellipse cx="108" cy="112" rx="36" ry="18" fill="#fff"/>' +
      '<ellipse cx="300" cy="150" rx="60" ry="24" fill="#fff" opacity=".92"/>' +
      '<ellipse cx="250" cy="142" rx="34" ry="16" fill="#fff"/>' +
      '<path d="M0 300 C80 250 140 280 200 260 C270 236 330 270 390 248 V420 H0 Z" fill="#7dce78"/>' +
      '<path d="M0 340 C90 300 160 330 230 310 C300 292 350 320 390 308 V460 H0 Z" fill="#5fbf62"/>' +
      '<ellipse cx="48" cy="292" rx="28" ry="36" fill="#3f9a4a"/>' +
      '<ellipse cx="340" cy="286" rx="32" ry="40" fill="#348a42"/>' +
      '<rect x="0" y="430" width="390" height="350" fill="#8ed36a"/>' +
      '<path d="M150 520 C170 560 180 640 168 780 H230 C220 640 230 560 250 520 Z" fill="#d9c09a"/>' +
      '<rect x="78" y="300" width="234" height="168" rx="10" fill="url(#wall)"/>' +
      '<path d="M62 312 C120 250 270 250 328 312 L300 328 H90 Z" fill="url(#roof)"/>' +
      '<path d="M78 318 H312" stroke="#c44a2c" stroke-width="8" opacity=".35"/>' +
      '<rect x="292" y="248" width="22" height="46" rx="3" fill="#c9844a"/>' +
      '<ellipse cx="303" cy="236" rx="10" ry="7" fill="#f4f7fb" opacity=".8"/>' +
      '<ellipse cx="312" cy="222" rx="8" ry="6" fill="#f4f7fb" opacity=".55"/>' +
      '<rect x="70" y="300" width="250" height="12" rx="4" fill="#c9844a"/>' +
      '<path d="M112 394 V362 a23 23 0 0 1 46 0 V394 Z" fill="#fff4c4" stroke="#e0b56a" stroke-width="3"/>' +
      '<path d="M232 394 V362 a23 23 0 0 1 46 0 V394 Z" fill="#fff4c4" stroke="#e0b56a" stroke-width="3"/>' +
      '<path d="M118 366 h14 v26 h-14z" fill="#ffd0e0"/>' +
      '<path d="M258 366 h14 v26 h-14z" fill="#ffd0e0"/>' +
      '<rect x="172" y="392" width="46" height="76" rx="16" fill="#b56a38"/>' +
      '<circle cx="208" cy="430" r="3" fill="#ffe58a"/>' +
      (d >= 6 ? '<path d="M86 286 H304" stroke="#ff5d8f" stroke-width="5"/><circle cx="110" cy="298" r="6" fill="#ffe58a"/><circle cx="150" cy="298" r="6" fill="#7dff9a"/><circle cx="190" cy="298" r="6" fill="#7ec8ff"/><circle cx="230" cy="298" r="6" fill="#ff8ec8"/><circle cx="270" cy="298" r="6" fill="#ffe58a"/><path d="M100 250 l10 16 h-20z" fill="#ff5d8f"/><path d="M150 242 l10 16 h-20z" fill="#7ec8ff"/><path d="M230 242 l10 16 h-20z" fill="#ffe58a"/><path d="M280 250 l10 16 h-20z" fill="#7dff9a"/>' : '') +
      (d >= 5 ? '<rect x="96" y="400" width="58" height="42" rx="6" fill="#fff6e4" stroke="#e0b56a" stroke-width="3"/><circle cx="114" cy="420" r="9" fill="#ff8aa0"/><circle cx="134" cy="422" r="8" fill="#ffd24a"/><rect x="108" y="430" width="34" height="6" rx="2" fill="#f0c27a"/>' : '') +
      (d >= 4 ? '<ellipse cx="92" cy="468" rx="28" ry="10" fill="#6fbf62"/><circle cx="78" cy="458" r="8" fill="#ff5d7a"/><circle cx="94" cy="454" r="7" fill="#ff8ec8"/><circle cx="108" cy="460" r="7" fill="#ffd24a"/><path d="M78 466 v10 M94 462 v12 M108 468 v8" stroke="#3f9a4a" stroke-width="2"/>' : '') +
      (d >= 3 ? '<rect x="128" y="268" width="134" height="28" rx="10" fill="#ffe58a" stroke="#fff6c8" stroke-width="3"/><text x="195" y="287" text-anchor="middle" font-size="14" font-weight="800" fill="#8a4b12">CHEESE</text>' : '') +
      '<ellipse cx="196" cy="612" rx="54" ry="12" fill="rgba(60,40,16,.18)"/>' +
      '<ellipse cx="196" cy="560" rx="46" ry="40" fill="url(#fur)"/>' +
      '<ellipse cx="196" cy="574" rx="28" ry="22" fill="#fff1d2"/>' +
      '<circle cx="164" cy="524" r="18" fill="url(#fur)"/><circle cx="228" cy="524" r="18" fill="url(#fur)"/>' +
      '<circle cx="164" cy="526" r="9" fill="url(#cheek)"/><circle cx="228" cy="526" r="9" fill="url(#cheek)"/>' +
      '<circle cx="180" cy="552" r="7" fill="#2a1a12"/><circle cx="212" cy="552" r="7" fill="#2a1a12"/>' +
      '<circle cx="182" cy="549" r="2.2" fill="#fff"/><circle cx="214" cy="549" r="2.2" fill="#fff"/>' +
      '<ellipse cx="164" cy="566" rx="8" ry="5" fill="url(#cheek)"/><ellipse cx="228" cy="566" rx="8" ry="5" fill="url(#cheek)"/>' +
      '<ellipse cx="196" cy="566" rx="6" ry="4" fill="#ff6d88"/>' +
      '<path d="M184 580 c6 8 18 8 24 0" fill="none" stroke="#4a2c16" stroke-width="3" stroke-linecap="round"/>' +
      (d >= 2 ? '<path d="M160 586 h72 l-8 46 h-56 z" fill="#ff7a96"/><circle cx="178" cy="604" r="4" fill="#fff"/><circle cx="196" cy="614" r="4" fill="#fff"/><circle cx="214" cy="604" r="4" fill="#fff"/>' : '') +
      (d >= 1 ? '<ellipse cx="196" cy="508" rx="34" ry="12" fill="#fff"/><path d="M168 508 c4-28 52-28 56 0" fill="#fff"/><path d="M176 500 c8-10 32-10 40 0" fill="none" stroke="#f0e2cc" stroke-width="3"/><ellipse cx="196" cy="512" rx="30" ry="6" fill="#f7f1e6"/>' : '') +
      '</svg>';
  }

  function toneFor(title) {
    var map = [
      ['tone-pink', ['shopTitle', 'bundleTitle', 'heartsTitle', 'heartsOut', 'heartUnlimitedTitle', 'profile', 'welcomeBack']],
      ['tone-blue', ['ranksTitle', 'settings', 'albumTitle', 'noadsTitle']],
      ['tone-gold', ['dailyTitle', 'piggyTitle', 'passTitle', 'raceTitle', 'cupTitle', 'picnicTitle', 'macaronTitle']],
      ['tone-green', ['squadTitle', 'decorTitle']]
    ];
    for (var i = 0; i < map.length; i++) {
      for (var j = 0; j < map[i][1].length; j++) if (t(map[i][1][j]) === title) return map[i][0];
    }
    return 'tone-pink';
  }
  function modal(title, html, actions) {
    var host = document.getElementById('ham-home-modal');
    if (host && !host.__hamBackdropBound) {
      host.__hamBackdropBound = true;
      /* v25.4.1: tapping the dimmed backdrop closes lobby modals (extra safety net) */
      host.addEventListener('click', function (e) {
        if (e.target !== host) return;
        var xb = host.querySelector('.ham-pop-x, .ham-daily-x');
        if (xb && !xb.hidden) xb.click();
        else closeModal();
      });
    }
    host.hidden = false;
    host.innerHTML = '<div class="ham-pop" role="dialog"><button type="button" class="ham-pop-x" aria-label="' + t('close') + '">×</button><div class="ham-pop-ribbon"><h2>' + title + '</h2></div><div class="ham-pop-scroll"><div class="ham-home-body">' + html + '</div><div class="ham-home-actions"></div></div></div>';
    host.querySelector('.ham-pop').classList.add(toneFor(title));
    var xBtn = host.querySelector('.ham-pop-x');
    xBtn.onclick = closeModal;
    var row = host.querySelector('.ham-home-actions');
    var closeWords = [t('close'), '關閉', '关闭', 'Close', '閉じる', '닫기'];
    var list = (actions || [{ label: t('close'), primary: true }]).filter(function (action) {
      if (action && closeWords.indexOf(String(action.label || '').trim()) >= 0) {
        if (action.onClick) xBtn.onclick = action.onClick;
        return false;
      }
      return true;
    });
    row.classList.toggle('is-single', list.length === 1);
    row.hidden = list.length === 0;
    list.forEach(function (action) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = action.label;
      if (action.primary) btn.className = 'is-primary';
      if (action.disabled) btn.disabled = true;
      btn.addEventListener('click', function () {
        if (action.onClick) action.onClick();
        else host.hidden = true;
      });
      row.appendChild(btn);
    });
    decorateLargeTextPill(host, title);
  }
  function closeModal() {
    var host = document.getElementById('ham-home-modal');
    if (host) host.hidden = true;
  }
  function taskLabel(task) {
    if (I18n && I18n.taskDesc) return I18n.taskDesc(task);
    return task.desc || task.id;
  }
  var HAM_CHECKIN = [3, 6, 9, 12, 15, 18, 25];
  function superGoldChestSvg(uid) {
    var u = uid || 'd7';
    return '<svg class="ham-gold-chest3d" viewBox="0 0 130 110" aria-hidden="true">' +
      '<defs>' +
        '<radialGradient id="gcAura' + u + '" cx="50%" cy="52%" r="50%"><stop offset="0%" stop-color="#FFFBE0" stop-opacity=".95"/><stop offset="55%" stop-color="#FFD43B" stop-opacity=".55"/><stop offset="100%" stop-color="#FF9E00" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="gcGold' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFF9C4"/><stop offset="35%" stop-color="#FFD54F"/><stop offset="72%" stop-color="#F59E0B"/><stop offset="100%" stop-color="#B45309"/></linearGradient>' +
        '<linearGradient id="gcLid' + u + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFE082"/><stop offset="48%" stop-color="#F59E0B"/><stop offset="100%" stop-color="#92400E"/></linearGradient>' +
        '<linearGradient id="gcBody' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#D97706"/><stop offset="50%" stop-color="#9A3412"/><stop offset="100%" stop-color="#5B1B05"/></linearGradient>' +
        '<radialGradient id="gcRuby' + u + '" cx="38%" cy="32%" r="60%"><stop offset="0%" stop-color="#FFD1DC"/><stop offset="35%" stop-color="#FF2E63"/><stop offset="100%" stop-color="#8B0029"/></radialGradient>' +
      '</defs>' +
      '<circle cx="65" cy="58" r="52" fill="url(#gcAura' + u + ')"/>' +
      '<ellipse cx="65" cy="96" rx="44" ry="8" fill="rgba(90,30,0,.32)"/>' +
      '<g class="ham-chest-lid-g">' +
        '<path d="M22 50 C22 26, 40 18, 65 18 C90 18, 108 26, 108 50 Z" fill="url(#gcLid' + u + ')" stroke="#6B2800" stroke-width="3.2"/>' +
        '<path d="M26 48 C26 30, 42 23, 65 23 C88 23, 104 30, 104 48" fill="none" stroke="#FFF9D6" stroke-width="3" opacity=".75"/>' +
        '<rect x="34" y="20" width="12" height="30" rx="3" fill="url(#gcGold' + u + ')" stroke="#6B2800" stroke-width="2.2"/>' +
        '<rect x="84" y="20" width="12" height="30" rx="3" fill="url(#gcGold' + u + ')" stroke="#6B2800" stroke-width="2.2"/>' +
      '</g>' +
      '<rect x="20" y="48" width="90" height="44" rx="10" fill="url(#gcBody' + u + ')" stroke="#5B1B05" stroke-width="3.4"/>' +
      '<rect x="18" y="45" width="94" height="11" rx="5" fill="url(#gcGold' + u + ')" stroke="#6B2800" stroke-width="2.6"/>' +
      '<rect x="34" y="54" width="12" height="36" rx="2" fill="url(#gcGold' + u + ')" stroke="#6B2800" stroke-width="2.2"/>' +
      '<rect x="84" y="54" width="12" height="36" rx="2" fill="url(#gcGold' + u + ')" stroke="#6B2800" stroke-width="2.2"/>' +
      '<rect x="20" y="83" width="90" height="9" rx="4" fill="url(#gcGold' + u + ')" stroke="#6B2800" stroke-width="2.2"/>' +
      '<path d="M55 44 H75 V63 C75 69 70 73 65 73 C60 73 55 69 55 63 Z" fill="url(#gcGold' + u + ')" stroke="#6B2800" stroke-width="2.6"/>' +
      '<polygon points="65,50 72,58 65,67 58,58" fill="url(#gcRuby' + u + ')" stroke="#FFF3F6" stroke-width="1.4"/>' +
      '<path d="M16 26 L18.5 32 L24.5 34.5 L18.5 37 L16 43 L13.5 37 L7.5 34.5 L13.5 32 Z" fill="#FFFDF0"/>' +
      '<path d="M113 18 L115 23 L120 25 L115 27 L113 32 L111 27 L106 25 L111 23 Z" fill="#FFF6A8"/>' +
      '<path d="M106 68 L107.6 71.6 L111.2 73 L107.6 74.4 L106 78 L104.4 74.4 L100.8 73 L104.4 71.6 Z" fill="#FFFDF0"/>' +
    '</svg>';
  }
  var DAILY_LADDER_KEY = 'puzzle10:hamster-daily-ladder-v253';
  function readDailyLadder() {
    var today = adDayKey();
    try {
      var raw = JSON.parse(localStorage.getItem(DAILY_LADDER_KEY) || 'null');
      if (raw && raw.date === today) return raw;
    } catch (e) {}
    return { date: today, step: 0 };
  }
  function writeDailyLadder(st) { try { localStorage.setItem(DAILY_LADDER_KEY, JSON.stringify(st)); } catch (e) {} }
  // v25.11.12: both the 30-day and the permanent No-Ads plans include ad-free daily rewards.
  function dailyNoAdsOwned() { return noAdsOn() || !!lobby.adsPackOwned; }
  function openDaily(preserveScroll) {
    var prevScroll = 0;
    var prevEl = document.querySelector('#ham-home-modal .ham-daily-scroll');
    if (preserveScroll && prevEl) prevScroll = prevEl.scrollTop || 0;
    var host = document.getElementById('ham-home-modal');
    var dl = readDailyLadder();
    var rows = [
      { idx: 0, free: true,  kind: 'coin',  amt: 5,  label: '+5'  },
      { idx: 1, free: false, kind: 'coin',  amt: 10, label: '+10' },
      { idx: 2, free: false, kind: 'heart', amt: 15, label: '15m' },
      { idx: 3, free: false, kind: 'boost', amt: 1,  label: '×1'  },
      { idx: 4, free: false, kind: 'coin',  amt: 15, label: '+15' }
    ];
    var claimTxt = L({ 'zh-TW': '領取', 'zh-CN': '领取', en: 'Claim', ja: '受取', ko: '받기' });
    var freeTag = L({ 'zh-TW': '每日免費', 'zh-CN': '每日免费', en: 'DAILY FREE', ja: '毎日無料', ko: '매일 무료' });
    var lockSvg = '<svg class="ham-dl-lock" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="3" fill="#FACC15" stroke="#92400E" stroke-width="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#92400E" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="15.5" r="1.8" fill="#78350F"/></svg>';
    var clapSvg = '<svg class="ham-dl-clap" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="3" fill="#FFFDF5" stroke="#1E3A8A" stroke-width="1.8"/><path d="M10 9.5L15.5 12.5L10 15.5Z" fill="#2563EB"/></svg>';
    var checkSvg = '<svg class="ham-dl-check" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><path d="M6 16.5L13 23.5L26 9.5" fill="none" stroke="#22C55E" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    var row1 = rows[0];
    var r1Done = dl.step > 0;
    var r1Html =
      '<div class="ham-dl-free-row' + (r1Done ? ' is-done' : '') + '">' +
        '<span class="ham-dl-free-pill">' + freeTag + '</span>' +
        '<div class="ham-dl-prize is-big-pop">' + goldCoinSvg(52) + '<b>' + row1.label + '</b></div>' +
        '<div class="ham-dl-act">' +
          (r1Done ? checkSvg : '<button type="button" class="ham-dl-btn is-green" data-dl-step="0">' + claimTxt + '</button>') +
        '</div>' +
      '</div>';

    var f30Claimed = dailyFree30mClaimedToday();
    var f30Title = L({ 'zh-TW': '30 分鐘無限愛心', 'zh-CN': '30 分钟无限爱心', en: '30m Unlimited Hearts', ja: '30分無限ハート', ko: '30분 무한 하트' });
    var f30Html =
      '<div class="ham-dl-free-row is-free30' + (f30Claimed ? ' is-done' : '') + '" id="ham-dl-free30-row">' +
        '<span class="ham-dl-free-pill">' + freeTag + '</span>' +
        '<div class="ham-dl-prize is-big-pop">' + infHeartHtml(46) + '<b>' + f30Title + '</b></div>' +
        '<div class="ham-dl-act">' +
          (f30Claimed ? checkSvg : '<button type="button" class="ham-dl-btn is-green" id="ham-dl-free30-btn">' + claimTxt + '</button>') +
        '</div>' +
      '</div>';
    var adRowsHtml = '<div class="ham-dl-ladder">' + rows.slice(1).map(function (r) {
      var done = dl.step > r.idx;
      var active = dl.step === r.idx;
      var locked = dl.step < r.idx;
      var art = r.kind === 'boost'
        ? '<span class="ham-dl-chest-glow is-3d"><img class="ham-chest-3d-img" src="assets/icons/chest_gold_brown_3d.webp?v=25.11.12-cb9b3a6" alt="" draggable="false"></span>'
        : r.kind === 'heart'
        ? infHeartHtml(50)
        : goldCoinSvg(50);
      return '<div class="ham-dl-step' + (done ? ' is-done' : '') + (active ? ' is-active' : '') + (locked ? ' is-locked' : '') + '">' +
        '<div class="ham-dl-rail"><span class="ham-dl-dot">' + (active ? vIco('star', 14) : (done ? '✓' : '')) + '</span></div>' +
        '<div class="ham-dl-card">' +
          '<div class="ham-dl-prize is-big-pop">' + art + '<b>' + r.label + '</b></div>' +
          '<div class="ham-dl-act">' +
            (done ? checkSvg
              : '<button type="button" class="ham-dl-btn ' + (active ? 'is-green' : 'is-locked') + '" data-dl-step="' + r.idx + '"' + (locked ? ' disabled' : '') + '>' + (dailyNoAdsOwned() ? '' : clapSvg) + '<span>' + claimTxt + '</span>' + (locked ? lockSvg : '') + '</button>' + (dailyNoAdsOwned() ? '' : '<button type="button" class="ham-dl-noads" data-dl-noads="1" aria-label="去廣告">' + icon('noads') + '</button>')) +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('') + '</div>';

    host.hidden = false;
    host.innerHTML =
      '<div class="ham-daily-card tone-gold ham-daily-v253" role="dialog" aria-labelledby="ham-daily-title">' +
        '<img class="ham-dl-top-ham" src="' + myHeroSrc() + '" alt="" aria-hidden="true">' +
        '<button type="button" class="ham-daily-x" id="ham-daily-x" aria-label="' + t('close') + '">×</button>' +
        '<div class="ham-daily-ribbon"><h2 id="ham-daily-title">' + L({ 'zh-TW': '每日獎勵', 'zh-CN': '每日奖励', en: 'Daily Rewards', ja: 'デイリー報酬', ko: '데일리 보상' }) + '</h2></div>' +
        '<div class="ham-pop-scroll ham-daily-scroll">' +
          r1Html +
          f30Html +
          adRowsHtml +
          '<div id="ham-bw-host">' + renderBadgeWallHtml() + '</div>' +
        '</div>' +
      '</div>';

    if (preserveScroll) {
      var sc = host.querySelector('.ham-daily-scroll');
      if (sc) sc.scrollTop = prevScroll;
    }
    document.getElementById('ham-daily-x').onclick = closeModal;
    var f30Btn = document.getElementById('ham-dl-free30-btn');
    if (f30Btn) f30Btn.onclick = function () { if (claimDailyFree30mToStore()) openDaily(true); };
    host.querySelectorAll('[data-dl-noads]').forEach(function (btn) {
      btn.onclick = function (ev) { ev.preventDefault(); ev.stopPropagation(); openFeature('noads'); };
    });
    host.querySelectorAll('[data-dl-step]').forEach(function (btn) {
      btn.onclick = function () {
        var idx = Number(btn.getAttribute('data-dl-step'));
        var r = rows[idx];
        if (!r || readDailyLadder().step !== idx) return;
        function grantStep() {
          var cur = readDailyLadder();
          cur.step = idx + 1;
          writeDailyLadder(cur);
          if (r.kind === 'coin' && root.Economy) {
            Economy.grantBonus(r.amt);
            var coinEl = document.getElementById('ham-coin-n');
            if (coinEl) coinEl.textContent = String(Economy.getState().coins);
            showLobbyToast('+' + r.amt + ' ' + t('coins'));
            openDaily(true);
            return;
          }
          if (r.kind === 'heart') {
            grantUnlimitedMinutes(r.amt || 15);
            paintHeartPill();
            showLobbyToast('+' + (r.amt || 15) + 'm ∞');
            openDaily(true);
            return;
          }
          if (r.kind === 'boost') {
            if (root.HamsterPass && root.HamsterPass.openChestDraw) {
              root.HamsterPass.openChestDraw({ count: 1, onDone: function () { openDaily(true); } });
              return;
            }
            try {
              var mk = 'puzzle10:hamster-meta';
              var m = JSON.parse(localStorage.getItem(mk) || '{}');
              if (!m.boostInv) { m.boostInv = { slot: 2, shuffle: 2, ret: 2, vac: 2 }; m.boostStarterV2 = true; }
              m.boostInv.slot = (m.boostInv.slot || 0) + 1;
              localStorage.setItem(mk, JSON.stringify(m));
            } catch (e) {}
            openDaily(true);
          }
        }
        if (r.free || dailyNoAdsOwned()) { grantStep(); return; }
        if (root.Ads && Ads.showRewarded) {
          Ads.showRewarded({ placement: 'daily-ladder-' + idx, onReward: grantStep });
        }
      };
    });
    function bindBadgeWallInPlace() {
      var bwHost = document.getElementById('ham-bw-host');
      if (!bwHost) return;
      bwHost.querySelectorAll('[data-bw-tab]').forEach(function (btn) {
        btn.onclick = function () {
          badgeWallTab = btn.getAttribute('data-bw-tab');
          bwHost.innerHTML = renderBadgeWallHtml();
          bindBadgeWallInPlace();
        };
      });
      bwHost.querySelectorAll('[data-bw-id]').forEach(function (btn) {
        btn.onclick = function () {
          var bid = btn.getAttribute('data-bw-id');
          var b = findBadgeById(bid);
          if (!b) return;
          var st = badgeStatus(b);
          if (!st.earned) { showLobbyToast(L(b.req)); return; }
          lobby.equippedBadge = bid;
          write(lobby);
          showLobbyToast(L({ 'zh-TW': '已佩戴徽章：', 'zh-CN': '已佩戴徽章：', en: 'Equipped badge: ', ja: 'バッジ装備：', ko: '배지 장착: ' }) + L(b.name));
          bwHost.innerHTML = renderBadgeWallHtml();
          bindBadgeWallInPlace();
        };
      });
    }
    bindBadgeWallInPlace();
    return;
  }
  function _unusedDailyRest() {
    var host = document.getElementById('ham-home-modal');
    host.querySelectorAll('[data-bw-tab]').forEach(function (btn) { btn.onclick = function () {}; });
    host.querySelectorAll('[data-bw-id]').forEach(function (btn) {
      btn.onclick = function () {
        var bid = btn.getAttribute('data-bw-id');
        var b = findBadgeById(bid);
        if (!b) return;
        var st = badgeStatus(b);
        if (!st.earned) { showLobbyToast(L(b.req)); return; }
        lobby.equippedBadge = bid;
        write(lobby);
        showLobbyToast(L({ 'zh-TW': '已佩戴徽章：', 'zh-CN': '已佩戴徽章：', en: 'Equipped badge: ', ja: 'バッジ装備：', ko: '배지 장착: ' }) + L(b.name));
        openDaily();
      };
    });
    function claimDailyTasksOnly() {
      tasks.forEach(function (task) {
        if (root.Economy && !task.claimed && task.value >= task.goal) Economy.claimTask(task.id);
      });
      openDaily();
    }
    function doGrantDailyCheckin() {
      var result = root.Economy ? Economy.doCheckin() : { ok: false };
      var day7 = false;
      if (result && result.ok) {
        var want = HAM_CHECKIN[Math.max(0, Math.min(6, (result.streak || 1) - 1))];
        var diff = want - (Number(result.coins) || 0);
        if (diff && root.Economy) Economy.grantBonus(diff);
        if (result.streak === 7) day7 = true;
      }
      tasks.forEach(function (task) {
        if (root.Economy && !task.claimed && task.value >= task.goal) Economy.claimTask(task.id);
      });
      var coinEl = document.getElementById('ham-coin-n');
      if (coinEl && root.Economy) coinEl.textContent = String(Economy.getState().coins);
      openDaily();
      if (day7) showDay7Gacha();
    }
    function claimDaily() {
      if (!(view.canCheck && !view.done)) { claimDailyTasksOnly(); return; }
      if (root.Ads && Ads.showRewarded) {
        Ads.showRewarded({
          placement: 'daily-checkin',
          onReward: function () {
            if (root.Economy && Economy.noteRewarded) Economy.noteRewarded('daily-checkin');
            doGrantDailyCheckin();
          },
          onDismiss: function () {
            showLobbyToast(L({ 'zh-TW': '看完廣告才能領取今日簽到獎勵喔！', 'zh-CN': '看完广告才能领取今日签到奖励哦！', en: 'Watch the full ad to claim today\'s gift!', ja: '広告を最後まで見ると受け取れます！', ko: '광고를 끝까지 봐야 오늘 보상을 받을 수 있어요!' }));
          },
          onUnavailable: function () {
            showLobbyToast(L({ 'zh-TW': '廣告暫時無法載入，請稍後再試', 'zh-CN': '广告暂时无法加载，请稍后再试', en: 'Ad temporarily unavailable, try again soon', ja: '広告を読み込めませんでした', ko: '광고를 불러올 수 없습니다' }));
          }
        });
      } else {
        doGrantDailyCheckin();
      }
    }
    document.getElementById('ham-daily-claim').onclick = claimDaily;
    host.querySelectorAll('[data-task-claim]').forEach(function (btn) { btn.onclick = claimDailyTasksOnly; });
    host.querySelectorAll('.ham-cal-day').forEach(function (btn) {
      btn.onclick = function () {
        if (btn.classList.contains('is-today')) claimDaily();
      };
    });
    bindDailyViralTasks();
  }

  function showDay7Gacha() {
    var old = document.getElementById('ham-gacha');
    if (old) old.remove();
    var hearts = Math.random() < 0.5;
    var boosts = [['shuffle', '洗牌'], ['ret', '撿回'], ['vac', '同色消除'], ['slot', '+1 槽']];
    var pick = boosts[Math.floor(Math.random() * boosts.length)];
    var file = { slot: 'slot', shuffle: 'shuffle', ret: 'pickup', vac: 'vacuum' }[pick[0]];
    var prizeHtml = hearts
      ? '<span class="ham-gacha-prize-ico">' + infHeartHtml(48) + '</span><b>30 分鐘無限愛心</b>'
      : '<span class="ham-gacha-prize-ico"><img src="assets/boosters/' + file + '.png" alt=""></span><b>' + pick[1] + ' ×1</b>';
    var conf = '';
    var cols = ['#FF5E8A', '#FFD23F', '#4CD97B', '#4DB8FF', '#B57BFF', '#FF9A3C'];
    for (var i = 0; i < 28; i++) {
      conf += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + cols[i % cols.length] + ';animation-delay:' + (Math.random() * 0.6).toFixed(2) + 's;transform:rotate(' + Math.floor(Math.random() * 360) + 'deg)"></i>';
    }
    var ov = document.createElement('div');
    ov.id = 'ham-gacha';
    ov.className = 'ham-gacha';
    ov.innerHTML =
      '<div class="ham-gacha-rays" aria-hidden="true"></div>' +
      '<div class="ham-gacha-confetti" aria-hidden="true">' + conf + '</div>' +
      '<div class="ham-gacha-flash" aria-hidden="true"></div>' +
      '<div class="ham-gacha-stage">' +
        '<div class="ham-gacha-title">第 7 天神秘大抽獎</div>' +
        '<div class="ham-gacha-coins">' + goldCoinSvg(30) + '<b>+25 金幣</b></div>' +
        '<button type="button" class="ham-gacha-chest" id="ham-gacha-chest" aria-label="打開寶箱">' +
          '<span class="ham-chest-glow3d is-big"><img class="ham-chest-3d-img" src="assets/icons/chest_gold_brown_3d.webp?v=25.11.12-cb9b3a6" alt="" draggable="false"></span>' +
        '</button>' +
        '<div class="ham-gacha-hint" id="ham-gacha-hint">點一下寶箱開獎！</div>' +
        '<div class="ham-gacha-prize" id="ham-gacha-prize" hidden>' + prizeHtml + '</div>' +
        '<button type="button" class="ham-gacha-ok" id="ham-gacha-ok" hidden>收下獎勵</button>' +
      '</div>';
    document.body.appendChild(ov);
    var opened = false;
    document.getElementById('ham-gacha-chest').onclick = function () {
      if (opened) return;
      opened = true;
      ov.classList.add('is-open');
      if (hearts) grantUnlimitedMinutes(30);
      else addBoost(pick[0], 1);
      setTimeout(function () {
        var p = document.getElementById('ham-gacha-prize');
        var ok = document.getElementById('ham-gacha-ok');
        var hint = document.getElementById('ham-gacha-hint');
        if (p) p.hidden = false;
        if (ok) ok.hidden = false;
        if (hint) hint.hidden = true;
      }, 650);
    };
    document.getElementById('ham-gacha-ok').onclick = function () { ov.remove(); openDaily(); };
  }

  function msUntilNextMidnight() {
    var now = new Date();
    var nxt = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
    return Math.max(0, nxt.getTime() - now.getTime());
  }
  function sideTimerTextFor(id) {
    var now = Date.now();
    if (id === 'daily') return leftText(msUntilNextMidnight());
    if (id === 'race') {
      if (!lobby.raceEndsAt || lobby.raceEndsAt <= now) { lobby.raceEndsAt = now + 86400000; write(lobby); }
      return leftText(lobby.raceEndsAt - now);
    }
    if (id === 'cup') {
      if (lobby.cupStart && lobby.cupStart + CHEESE_CUP_MS > now) return leftText((lobby.cupStart + CHEESE_CUP_MS) - now);
      if (!lobby.cupEndsAt || lobby.cupEndsAt <= now) { lobby.cupEndsAt = now + CHEESE_CUP_MS; write(lobby); }
      return leftText(lobby.cupEndsAt - now);
    }
    if (id === 'bundle') {
      if (!lobby.bundleEndsAt || lobby.bundleEndsAt <= now) { lobby.bundleEndsAt = now + 86400000; write(lobby); }
      return leftText(lobby.bundleEndsAt - now);
    }
    return '';
  }
  function sideBtn(id, label, icon, badge) {
    var hasTimer = (id === 'daily' || id === 'race' || id === 'cup' || id === 'bundle');
    return '<button type="button" class="ham-side-btn" data-open="' + id + '" aria-label="' + label + '">' + icon + (hasTimer ? ('<small class="ham-timer" data-timer-for="' + id + '">' + sideTimerTextFor(id) + '</small>') : '') + (badge ? '<em class="ham-dot">' + badge + '</em>' : '') + '</button>';
  }


  var HEARTS_MAX = 7;
  function getHeartsMax() { return (root.HamsterPass && root.HamsterPass.hasGoldPass && root.HamsterPass.hasGoldPass()) ? 8 : 7; }
  var HEART_REGEN_MS = 5 * 60 * 1000;
  var AD_DAILY_CAP = 3;
  var HEART_REFILL_COST = 100;
  var META_KEY_H = 'puzzle10:hamster-meta';

  function readMetaRaw() {
    try { return JSON.parse(localStorage.getItem(META_KEY_H) || '{}') || {}; } catch (e) { return {}; }
  }
  function writeMetaRaw(meta) {
    try { localStorage.setItem(META_KEY_H, JSON.stringify(meta)); } catch (e) {}
  }
  function adDayKey(now) {
    var d = new Date(now || Date.now());
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }
  function syncHearts(meta, now) {
    var hMax = getHeartsMax();
    meta = meta || {};
    now = now || Date.now();
    if (meta.hearts == null || !isFinite(Number(meta.hearts))) meta.hearts = hMax;
    meta.hearts = Math.max(0, Math.min(hMax, Math.floor(Number(meta.hearts))));
    if (!meta.lastHeartAt || !isFinite(Number(meta.lastHeartAt))) meta.lastHeartAt = now;
    meta.unlimitedHeartsUntil = Math.max(0, Number(meta.unlimitedHeartsUntil) || 0);
    if (meta.hearts >= hMax) {
      meta.hearts = hMax;
      meta.lastHeartAt = now;
      return meta;
    }
    var elapsed = now - meta.lastHeartAt;
    if (elapsed < 0) { meta.lastHeartAt = now; return meta; }
    var gained = Math.floor(elapsed / HEART_REGEN_MS);
    if (gained > 0) {
      meta.hearts = Math.min(hMax, meta.hearts + gained);
      meta.lastHeartAt += gained * HEART_REGEN_MS;
      if (meta.hearts >= hMax) meta.lastHeartAt = now;
    }
    return meta;
  }
  function syncAdDay(meta, now) {
    var key = adDayKey(now);
    if (meta.adDailyDate !== key) {
      meta.adDailyDate = key;
      meta.adDailyCount = 0;
    }
    meta.adDailyCount = Math.max(0, Math.min(AD_DAILY_CAP, Math.floor(Number(meta.adDailyCount) || 0)));
    return meta;
  }
  function loadHearts() {
    var meta = readMetaRaw();
    syncHearts(meta);
    syncAdDay(meta);
    writeMetaRaw(meta);
    return meta;
  }
  function hasUnlimitedHearts(meta, now) {
    meta = meta || readMetaRaw();
    return (Number(meta.unlimitedHeartsUntil) || 0) > (now || Date.now());
  }
  function grantUnlimitedMinutes(minutes) {
    var meta = loadHearts();
    var base = Math.max(Date.now(), meta.unlimitedHeartsUntil || 0);
    meta.unlimitedHeartsUntil = base + minutes * 60 * 1000;
    writeMetaRaw(meta);
    return meta;
  }
  function addHearts(n) {
    var hMax = getHeartsMax();
    var meta = loadHearts();
    meta.hearts = Math.min(hMax, (meta.hearts || 0) + (n || 1));
    if (meta.hearts >= hMax) meta.lastHeartAt = Date.now();
    writeMetaRaw(meta);
    return meta;
  }
  function fillHearts() {
    var hMax = getHeartsMax();
    var meta = loadHearts();
    meta.hearts = hMax;
    meta.lastHeartAt = Date.now();
    writeMetaRaw(meta);
    return meta;
  }
  function deductHeart() {
    var hMax = getHeartsMax();
    var meta = loadHearts();
    if (hasUnlimitedHearts(meta)) return meta;
    if (meta.hearts >= hMax) meta.lastHeartAt = Date.now();
    meta.hearts = Math.max(0, meta.hearts - 1);
    writeMetaRaw(meta);
    return meta;
  }
  function canPlayHearts() {
    var meta = loadHearts();
    return hasUnlimitedHearts(meta) || meta.hearts > 0;
  }
  function adRemaining() {
    var meta = loadHearts();
    return Math.max(0, AD_DAILY_CAP - (meta.adDailyCount || 0));
  }
  function noteAdWatched() {
    var meta = loadHearts();
    meta.adDailyCount = Math.min(AD_DAILY_CAP, (meta.adDailyCount || 0) + 1);
    writeMetaRaw(meta);
    return meta;
  }
  function mmss(ms) {
    var sec = Math.max(0, Math.ceil(ms / 1000));
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function nextHeartMs(meta) {
    if (!meta || meta.hearts >= HEARTS_MAX) return 0;
    return Math.max(0, HEART_REGEN_MS - (Date.now() - (meta.lastHeartAt || Date.now())));
  }
  function heart3dSvg(id, sparkle) {
    var g = 'lh3d_' + id;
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
  function infHeartHtml(px) {
    if (window.HamsterV25 && window.HamsterV25.infHeartHtml) return window.HamsterV25.infHeartHtml(px);
    var s = px || 28;
    return '<span class="ham-inf-heart" style="width:' + s + 'px;height:' + s + 'px" aria-hidden="true"><img src="assets/items/ui_heart_3d.webp?v=25.11.12-cb9b3a6" alt=""><b><svg class="ham-inf-mark" viewBox="0 0 48 26" aria-hidden="true" focusable="false"><path d="M13 5 C7.5 5 4 8.6 4 13 C4 17.4 7.5 21 13 21 C18.2 21 21.4 16.4 24 13 C26.6 9.6 29.8 5 35 5 C40.5 5 44 8.6 44 13 C44 17.4 40.5 21 35 21 C29.8 21 26.6 16.4 24 13 C21.4 9.6 18.2 5 13 5 Z" fill="none" stroke="#7F0924" stroke-width="7.4" stroke-linecap="round" stroke-linejoin="round" opacity=".38" transform="translate(0 1.3)"/><path d="M13 5 C7.5 5 4 8.6 4 13 C4 17.4 7.5 21 13 21 C18.2 21 21.4 16.4 24 13 C26.6 9.6 29.8 5 35 5 C40.5 5 44 8.6 44 13 C44 17.4 40.5 21 35 21 C29.8 21 26.6 16.4 24 13 C21.4 9.6 18.2 5 13 5 Z" fill="none" stroke="#FFFDF8" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/></svg></b></span>';
  }
  function heartPillHtml(meta) {
    meta = meta || loadHearts();
    if (hasUnlimitedHearts(meta)) {
      var remMs = Math.max(0, meta.unlimitedHeartsUntil - Date.now());
      var totalMin = Math.max(1, Math.ceil(remMs / 60000));
      var tStr = totalMin >= 60 ? (Math.floor(totalMin / 60) + 'h' + (totalMin % 60 ? (totalMin % 60) + 'm' : '')) : (totalMin + 'm');
      var gInf = (V25() && V25().goldInfinitySvg) ? V25().goldInfinitySvg(22) : '<b class="ham-gold-inf-txt">∞</b>';
      return infHeartHtml(30) + '<span class="ham-inf-wrap"><em class="is-inf-gold">' + tStr + '</em></span>';
    }
    var hMax = getHeartsMax();
    if (meta.hearts >= hMax) return heart3dSvg('pill', false) + '<em>' + meta.hearts + '/' + hMax + '</em>';
    return heart3dSvg('pill', false) + '<em>' + meta.hearts + '/' + hMax + ' · ' + mmss(nextHeartMs(meta)) + '</em>';
  }
  function infHeartPillHtml(meta) { return heartPillHtml(meta); }
  function heartPillText(meta) {
    meta = meta || loadHearts();
    if (hasUnlimitedHearts(meta)) return '∞ ' + mmss(meta.unlimitedHeartsUntil - Date.now());
    var hMax = getHeartsMax();
    if (meta.hearts >= hMax) return '' + meta.hearts + '/' + hMax;
    return '' + meta.hearts + '/' + hMax + ' · ' + mmss(nextHeartMs(meta));
  }
  function streakUnlimitedMinutes(streak) {
    // v15: 連勝不給愛心，只給抽獎
    return 0;
  }
  function noteWinStreakHearts(streak) {
    // v15: 連勝不自動贈送無限愛心（只在 7 連勝三選一抽獎取得）
    return 0;
  }
  function noteStreakBroken() {
    var meta = readMetaRaw();
    meta.heartStreakClaimed = 0;
    writeMetaRaw(meta);
  }
  function rewardedAd(opts) {
    opts = opts || {};
    if (isOffline()) {
      showLobbyToast(offlineLockText());
      if (opts.onUnavailable) opts.onUnavailable();
      return false;
    }
    /* v25.4.1: voluntary rewarded ads always open the 15s simulated ad, no daily-cap block */
    if (!root.Ads || !Ads.showRewarded) {
      if (opts.onUnavailable) opts.onUnavailable();
      return false;
    }
    Ads.showRewarded({
      placement: opts.placement,
      onReward: function () {
        noteAdWatched();
        if (opts.onReward) opts.onReward();
      },
      onDismiss: opts.onDismiss,
      onUnavailable: opts.onUnavailable
    });
    return true;
  }
  function adLeftLabel() {
    var left = adRemaining();
    if (left <= 0) return t('adCapDone');
    return t('adLeft', { n: left });
  }

  function paintHeartPill() {
    var meta = loadHearts();
    var unlimited = hasUnlimitedHearts(meta);
    var btn = document.getElementById('ham-heart-btn');
    if (btn) {
      btn.classList.toggle('is-unlimited', unlimited);
      btn.classList.toggle('is-free-glow', hasUnusedDailyFreeHeart());
      var label = btn.querySelector('span');
      if (label) label.innerHTML = heartPillHtml(meta);
      btn.setAttribute('aria-label', unlimited ? t('heartUnlimitedTitle') : t('heartsTitle'));
    }
  }

  function activateStoredInfHeart30() {
    var st = readGreetingCardState();
    if ((Number(st.storedInfHeart30) || 0) <= 0) return false;
    st.storedInfHeart30 = Math.max(0, (Number(st.storedInfHeart30) || 0) - 1);
    writeGreetingCardState(st);
    grantUnlimitedMinutes(30);
    paintHeartPill();
    showLobbyToast(L({ 'zh-TW': '已啟用 30 分鐘無限愛心！盡情暢玩！', 'zh-CN': '已启用 30 分钟无限爱心！尽情畅玩！', en: '30m Unlimited Hearts Activated!', ja: '30分無限ハート発動！たっぷり遊ぼう！', ko: '30분 무한 하트 사용 시작!' }));
    return true;
  }
  function openHeartModal(opts) {
    opts = opts || {};
    var meta = loadHearts();
    var unlimited = hasUnlimitedHearts(meta);
    var status = unlimited
      ? ('∞ ' + mmss(meta.unlimitedHeartsUntil - Date.now()))
      : (meta.hearts + '/' + getHeartsMax() + (meta.hearts < getHeartsMax() ? ' · ' + mmss(nextHeartMs(meta)) : ''));
    var left = adRemaining();
    var freeCardsHtml = (root.HamsterLossHeartFlow && root.HamsterLobby && root.HamsterLobby.hearts) ? root.HamsterLossHeartFlow.renderFreeCardsHtml(root.HamsterLobby.hearts) : renderDailyFreeHeartCardHtml();
    var html = freeCardsHtml + '<div class="ham-heart-modal">' +
      '<div class="ham-heart-hero"><span class="ham-heart-big" aria-hidden="true">' + (unlimited && window.HamsterV25 && window.HamsterV25.infHeartHtml ? window.HamsterV25.infHeartHtml(88) : (heart3dSvg('hero', unlimited) + '<b>' + meta.hearts + '</b>')) + '</span>' +
      '<span class="ham-heart-status" id="ham-heart-status">' + status + '</span></div>' +
      '<p class="ham-heart-rule">' + t('heartRule') + '</p>' +
      '</div>';
    var actions = [
      { label: t('heartRefill') + ' · ' + HEART_REFILL_COST + ' ' + t('coins'), primary: true, onClick: function () {
        if (!root.Economy || !Economy.canSpend(HEART_REFILL_COST)) {
          modal(t('heartsTitle'), '<p>' + t('heartNoCoins', { n: HEART_REFILL_COST }) + '</p>', [{ label: t('close'), primary: true, onClick: function () { openHeartModal(opts); } }]);
          return;
        }
        Economy.spend(HEART_REFILL_COST);
        fillHearts();
        paintHeartPill();
        if (opts.afterRefill && canPlayHearts()) { closeModal(); opts.afterRefill(); }
        else openHeartModal(opts);
      } },
      { label: t('heartAd'), onClick: function () {
        rewardedAd({
          placement: 'hamster-heart',
          onReward: function () {
            addHearts(1);
            paintHeartPill();
            if (opts.afterRefill && canPlayHearts()) { closeModal(); opts.afterRefill(); }
            else openHeartModal(opts);
          },
          onDismiss: function () { openHeartModal(opts); },
          onUnavailable: function () { openHeartModal(opts); },
          onCapped: function () { openHeartModal(opts); }
        });
      } },
      { label: t('heartUnlimitedBuy'), onClick: function () {
        modal(t('heartUnlimitedTitle'), '<p>' + t('simNote') + '</p><p>' + t('heartUnlimitedDesc') + '</p>', [
          { label: t('simBuy') + ' · $0.99', primary: true, onClick: function () {
            grantUnlimitedMinutes(60);
            paintHeartPill();
            modal(t('heartUnlimitedTitle'), '<p>' + t('heartUnlimitedDone') + '</p>', [{ label: t('close'), primary: true, onClick: function () {
              if (opts.afterRefill && canPlayHearts()) { closeModal(); opts.afterRefill(); }
              else openHeartModal(opts);
            } }]);
          } },
          { label: t('close'), onClick: function () { openHeartModal(opts); } }
        ]);
      } },
    ];
    var showOutTitle = !!(opts.out && !canPlayHearts());
    modal(showOutTitle ? t('heartsOut') : t('heartsTitle'), html, actions);
    var hh = document.querySelector('#ham-home-modal .ham-pop');
    if (hh) {
      hh.classList.add('is-hearts');
      var hb = hh.querySelectorAll('.ham-home-actions button');
      ['is-hcoin', 'is-had', 'is-hunl', 'is-hclose'].forEach(function (c, i) { if (hb[i]) hb[i].classList.add(c); });
      if (root.HamsterLossHeartFlow && root.HamsterLobby && root.HamsterLobby.hearts) {
        root.HamsterLossHeartFlow.bindFreeCards(hh, root.HamsterLobby.hearts, closeModal, opts.afterRefill, function () { openHeartModal(opts); });
      } else {
        var dfh = hh.querySelector('#ham-dfh-go');
        if (dfh) dfh.onclick = function () {
          if (claimDailyFreeHeart30m(function () {
            if (opts.afterRefill && canPlayHearts()) { closeModal(); opts.afterRefill(); }
            else openHeartModal(opts);
          })) return;
        };
      }
    }
  }

  function guardPlay(startFn) {
    if (isOffline() && !noAdsOn() && getOfflineClears() >= 8) {
      openOfflineSyncModal();
      return false;
    }
    if (canPlayHearts()) { startFn(); return true; }
    openHeartModal({ out: true, afterRefill: function () { if (canPlayHearts()) startFn(); else openHeartModal({ out: true, afterRefill: function () { if (canPlayHearts()) startFn(); } }); } });
    return false;
  }

  function checkComeback() {
    var meta = readMetaRaw();
    var now = Date.now();
    var last = Number(meta.lastActiveAt) || 0;
    var gift = null;
    if (last > 0) {
      var away = now - last;
      if (away >= 7 * 86400000) gift = { minutes: 60, shuffle: 1 };
      else if (away >= 24 * 3600000) gift = { minutes: 30, shuffle: 0 };
    }
    meta.lastActiveAt = now;
    writeMetaRaw(meta);
    if (!gift) return;
    grantUnlimitedMinutes(gift.minutes);
    if (gift.shuffle) addBoost('shuffle', 1);
    var body = '<p>' + t('welcomeBackBody', { n: gift.minutes }) + '</p>' + (gift.shuffle ? '<p>' + t('welcomeBackShuffle') + '</p>' : '');
    modal(t('welcomeBack'), body, [{ label: t('claim'), primary: true, onClick: closeModal }]);
  }
  function touchActive() {
    var meta = readMetaRaw();
    meta.lastActiveAt = Date.now();
    writeMetaRaw(meta);
  }

  /* v25.11.12: 付費優惠只在 Lv.10 之後自動彈出，且每次遊玩階段最多一次 */
  var LOGIN_BUNDLE_KEY = 'hamster-login-bundle-session';
  var PLAYED_KEY = 'puzzle10:hamster-played-once';
  /* Claire 2026-12-30: eligibility is fixed when the app launches. Never on the first session. */
  var loginBundleEligibleAtLaunch = (function () {
    try {
      if (localStorage.getItem(PLAYED_KEY) === '1') return true;
      var p = root.Progress ? Progress.load('hamster') : null;
      return !!(p && ((Number(p.unlocked) || 1) > 1 || (p.done && Object.keys(p.done).length > 0)));
    } catch (e) { return false; }
  })();
  var loginBundleShownThisLaunch = false;
  function loginBundleAllowed() {
    if (!loginBundleEligibleAtLaunch || loginBundleShownThisLaunch) return false;
    try { if (sessionStorage.getItem(LOGIN_BUNDLE_KEY) === '1') return false; } catch (e) {}
    return true;
  }
  function markHamsterPlayed() {
    try { if (localStorage.getItem(PLAYED_KEY) !== '1') localStorage.setItem(PLAYED_KEY, '1'); } catch (e) {}
  }
  function scheduleLoginBundle() {
    if (window._hamLoginBundleShown || window._hamLoginBundlePending) return;
    if (!loginBundleAllowed()) return;
    window._hamLoginBundlePending = true;
    var seenHome = false;
    setTimeout(function tryOpen() {
      if (!document.getElementById('ham-home')) {
        if (seenHome) { window._hamLoginBundleShown = true; window._hamLoginBundlePending = false; return; }
        setTimeout(tryOpen, 250); return;
      }
      seenHome = true;
      var host = document.getElementById('ham-home-modal');
      if (host && !host.hidden && host.innerHTML.trim()) { setTimeout(tryOpen, 400); return; }
      window._hamLoginBundleShown = true;
      window._hamLoginBundlePending = false;
      if (!loginBundleAllowed()) return;
      loginBundleShownThisLaunch = true;
      try { sessionStorage.setItem(LOGIN_BUNDLE_KEY, '1'); } catch (e) {}
      openFeature('bundle');
    }, 400);
  }

  (function () {
    var timer = null;
    root.HamsterResetViewport = function () {
      var els = [document.scrollingElement, document.documentElement, document.body, document.getElementById('app'), document.getElementById('ham-home'), document.querySelector('.ham-app')];
      els.forEach(function (el) {
        if (!el) return;
        if (el.scrollTop) el.scrollTop = 0;
        if (el.scrollLeft) el.scrollLeft = 0;
      });
      if (window.scrollY || window.scrollX || (window.visualViewport && window.visualViewport.scale === 1 && window.visualViewport.offsetTop)) window.scrollTo(0, 0);
    };
    function later() {
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () { timer = null; root.HamsterResetViewport(); }, 0);
    }
    function editing() {
      var a = document.activeElement;
      return !!a && (a.matches('input, textarea, select') || a.isContentEditable);
    }
    document.addEventListener('scroll', function (e) {
      var t = e.target;
      if (t !== document && t !== document.documentElement && t !== document.body && !(t && t.id === 'app')) return;
      if (!editing()) later();
    }, true);
    document.addEventListener('focusout', function () { later(); setTimeout(root.HamsterResetViewport, 300); });
    window.addEventListener('pageshow', later);
    window.addEventListener('resize', function () { if (!editing()) later(); });
    if (window.visualViewport) {
      var vv = function () { if (!editing() && window.visualViewport.scale === 1) later(); };
      window.visualViewport.addEventListener('resize', vv);
      window.visualViewport.addEventListener('scroll', vv);
    }
  })();

  function renderHome(tab) {
    root.HamsterResetViewport();
    tab = tab || 'home';
    try { if (root.HamsterAchievements && root.HamsterAchievements.homeShown) setTimeout(function () { root.HamsterAchievements.homeShown(); }, 0); } catch (eAchH) {} /* achievements-hook */
    lobby = read();
    write(lobby);
    settleMonthlyRank();
    if (lobby.monthlyRankNotice && (tab === 'home')) {
      var mn = lobby.monthlyRankNotice;
      lobby.monthlyRankNotice = null;
      write(lobby);
      setTimeout(function () { showMonthlyNotice(mn); }, 700);
    }
    var ecoState = eco();
    var progress = saveProgress();
    var levelNo = progress.current || 1;
    var acorn = Math.max(0, Math.min(30, Number(lobby.acornRounds) || 0));
    app.innerHTML =
      '<div class="ham-home" id="ham-home">' +
        '<div class="ham-scene is-ny-night' + (seasonalHas('ny_nightsky') ? ' is-nightsky is-deluxe-aurora' : '') + ((V25().getActiveSeason && V25().getActiveSeason() === 'valentine') ? ' is-valentine-season' : '') + '" id="ham-scene">' +
          '<img class="ham-scene-img" src="assets/home-meadow.webp" alt="">' +
          '<div class="ham-ny-night-default" aria-hidden="true"><i class="ham-cottage-glow"></i></div>' +
          '<div class="ham-ny-nightsky" aria-hidden="true"><div class="ham-aurora-ribbon r1"></div><div class="ham-aurora-ribbon r2"></div><div class="ham-gold-moon"></div><i class="ham-meteor m1"></i><i class="ham-meteor m2"></i></div>' +
          '<canvas class="ham-fw-canvas" id="ham-fw-canvas" aria-hidden="true"></canvas>' +
          '<div class="ham-ny-deco-layer" id="ham-ny-deco-layer">' + renderHomeDecoHtml() + '</div>' +
          '<div class="home-hamster-actor" id="home-hamster-actor" role="button" tabindex="0" aria-label="Hamster">' +
            '<div class="ham-actor-mover" id="ham-actor-mover">' +
              '<span class="ham-actor-shadow" aria-hidden="true"></span>' +
              '<div class="ham-actor-flip" id="ham-actor-flip">' +
                '<div class="ham-actor-body" id="ham-actor-body">' +
                  '<img class="ham-hero-img" src="' + myHeroSrc() + '" alt="">' +
                  '<div class="ham-wear-layer" id="ham-wear-layer">' + renderHamsterWearHtml() + '</div>' +
                  homeFaceLayerHtml() +
                '</div>' +
              '</div>' +
              '<div class="ham-poke-fx" id="ham-poke-fx" aria-hidden="true"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="ham-home-top">' +
          '<button type="button" class="ham-avatar' + (root.HamsterPass && root.HamsterPass.hasGoldPass && root.HamsterPass.hasGoldPass() ? ' is-gold-pass' : '') + '" id="ham-profile" aria-label="' + t('profile') + '">' + renderLivePlayerAvatarHtml() + playerLevelBadgeHtml('is-hud') + '</button>' +
          '<div class="ham-status-row">' +
            '<button type="button" class="ham-coin" id="ham-coin-btn">' + icon('coin') + '<b id="ham-coin-n">' + ecoState.coins + '</b><span class="ham-plus" id="ham-coin-plus" aria-hidden="true">+</span></button>' +
            '<button type="button" class="ham-heart-pill" id="ham-heart-btn" aria-label="' + t('heartsTitle') + '"><span>' + heartPillHtml(loadHearts()) + '</span></button>' +
            
          '</div>' +
          '<button type="button" class="ham-gear" id="ham-settings" aria-label="' + t('settings') + '">' + icon('gear') + '</button>' +
        '</div>' +
        '<div class="ham-event is-acorn30">' +
          icon('acorn') +
          '<div class="ham-event-mid"><div class="ham-event-track"><i style="width:' + (acorn / 30 * 100).toFixed(1) + '%"></i><b>' + acorn + ' / 30</b></div></div>' +
          '<button type="button" class="ham-claim is-heart20" id="ham-berry-claim" aria-label="∞ 20m"' + (acorn < 30 ? ' disabled' : '') + '>' + infHeartHtml(34) + '<i class="ham-claim-inf" aria-hidden="true">∞</i><b class="ham-claim-min">20m</b></button>' +
        '</div>' +
        '<div class="ham-stage">' +
          '<div class="ham-side is-left">' +
            (function () {
              var ready = (root.Economy && Economy.listReadyHamsterStageChests) ? Economy.listReadyHamsterStageChests(Math.max(0, (levelNo || 1) - 1)) : [];
              var count = ready.length + ((root.HamsterPass && root.HamsterPass.getHomeRewardCount) ? root.HamsterPass.getHomeRewardCount() : 0);
              var cls = count ? 'ham-side-btn is-stage-chest-ready' : 'ham-side-btn is-stage-chest-idle';
              var lbl = homeChestLabel(count);
              return '<button type="button" class="' + cls + '" id="ham-stage-chest-home" data-ready-count="' + count + '" aria-label="' + lbl + '"><img src="assets/icons/chest_gold_brown_3d.webp?v=25.11.12-cb9b3a6" alt="" draggable="false"></button>';
            })() +
            sideBtn('macaron', t('macaron'), icon('macaron')) +
            sideBtn('race', t('race'), icon('race')) +
            sideBtn('cup', t('cup'), icon('cup')) +
            sideBtn('daily', t('daily'), icon('daily')).replace('class="ham-side-btn"', 'class="ham-side-btn is-soft-glow"') +
          '</div>' +
          '<div class="ham-side is-right">' +
            sideBtn('noads', t('noads'), icon('noads')) +
            sideBtn('bundle', L({ 'zh-TW': '限時優惠禮包', 'zh-CN': '限时优惠礼包', en: 'Special Bundles', ja: '限定パック', ko: '한정 번들' }), icon('bundle')) +
            (FRIENDS_TAB_ENABLED ? ('<button type="button" class="ham-side-btn is-friends-social' + (getFriendsSocialBadgeCount() > 0 ? ' is-soft-glow' : '') + '" data-open="friends" aria-label="' + L({ 'zh-TW': '邀請好友', 'zh-CN': '邀请好友', en: 'Invite Friends', ja: '友達招待', ko: '친구 초대' }) + '">' + icon('friends') + socialBadgeHtml(getFriendsSocialBadgeCount(), 'ham-badge-friends') + '</button>') : '') +
            '<button type="button" class="ham-side-btn is-collection" id="ham-decor" data-open="decor" aria-label="' + L({ 'zh-TW': '新年裝扮收藏', 'zh-CN': '新年装扮收藏', en: 'New Year Collection', ja: '新年コレクション', ko: '새해 컬렉션' }) + '">' + collectionLogoSvg() + '<small class="ham-timer ham-col-pill" id="ham-col-badge">' + seasonalOwnedCount() + '/' + ((V25().LNY_ITEMS && V25().LNY_ITEMS.length) || 15) + '</small></button>' +
          '</div>' +
        '</div>' +
        '<div class="ham-start-wrap"><div class="ham-start-row"><button type="button" class="ham-start" id="ham-start">' + t('start', { n: levelNo }) + '</button></div></div>' +
        '<nav class="ham-tabs">' +
          ['shop', 'ranks', 'camera', 'squad'].map(function (id) {
            var label = id === 'camera' ? L({ 'zh-TW': '快拍美照與推薦碼', 'zh-CN': '快拍美照与推荐码', en: 'Quick-Snap & Referral', ja: 'スナップ＆招待コード', ko: '스냅샷 및 추천 코드' }) : t(id);
            var sqBadge = id === 'squad' ? socialBadgeHtml(getSquadSocialBadgeCount(), 'ham-badge-squad') : '';
            return '<button type="button" class="ham-tab' + (id === 'camera' ? ' is-camera' : '') + (tab === id ? ' is-on' : '') + (id === 'squad' && getSquadSocialBadgeCount() > 0 ? ' is-soft-glow' : '') + '" data-tab="' + id + '" aria-label="' + label + '">' + (id === 'camera' ? cameraLogoSvg() : icon(id)) + sqBadge + '</button>';
          }).join('') +
        '</nav>' +
        '<div class="ham-home-modal" id="ham-home-modal" hidden></div>' +
      '</div>';
    bindHome();
    paintTimers();
    if (!checkComeback.done) {
      checkComeback.done = true;
      checkComeback();
    } else {
      touchActive();
    }
    scheduleLoginBundle();
    if (tab !== 'home') openTab(tab);
  }

  function paintTimers() {
    var mc = document.getElementById('ham-month-count');
    if (mc) mc.textContent = monthMergedPillText();
    document.querySelectorAll('[data-timer-for]').forEach(function (node) {
      node.textContent = sideTimerTextFor(node.getAttribute('data-timer-for'));
    });
    paintHeartPill();
    var status = document.getElementById('ham-heart-status');
    if (status) {
      var meta = loadHearts();
      status.textContent = hasUnlimitedHearts(meta)
        ? ('∞ ' + mmss(meta.unlimitedHeartsUntil - Date.now()))
        : (meta.hearts + '/' + getHeartsMax() + (meta.hearts < getHeartsMax() ? ' · ' + mmss(nextHeartMs(meta)) : ''));
    }
  }

  function syncHomeChestState() {
    var pr = root.Progress ? Progress.load('hamster') : null;
    var cleared = Math.max(0, ((pr && pr.current) || 1) - 1);
    var stage = (root.Economy && Economy.listReadyHamsterStageChests) ? Economy.listReadyHamsterStageChests(cleared) : [];
    var pass = (root.HamsterPass && root.HamsterPass.getHomeRewardCount) ? root.HamsterPass.getHomeRewardCount() : 0;
    return stage.length + pass;
  }
  function homeChestLabel(count) {
    return count
      ? L({ 'zh-TW': '打開寶箱', 'zh-CN': '打开宝箱', en: 'Open Chest', ja: '宝箱を開ける', ko: '보물상자 열기' })
      : L({ 'zh-TW': '寶箱進度', 'zh-CN': '宝箱进度', en: 'Chest Progress', ja: '宝箱の進捗', ko: '보물상자 진행도' });
  }
  function syncHomeChest() {
    var b = document.getElementById('ham-stage-chest-home');
    if (!b) return;
    var count = syncHomeChestState();
    b.classList.toggle('is-stage-chest-ready', count > 0);
    b.classList.toggle('is-stage-chest-idle', count === 0);
    b.setAttribute('data-ready-count', String(count));
    b.setAttribute('aria-label', homeChestLabel(count));
  }

  function bindHome() {
    document.getElementById('ham-profile').onclick = openProfile;
    var scHomeBtn = document.getElementById('ham-stage-chest-home');
    if (scHomeBtn) scHomeBtn.onclick = function () {
      if (document.getElementById('hpass-gift-overlay') || document.getElementById('hpass-draw-overlay') || document.getElementById('hpass-offline-overlay') || document.getElementById('ham-stage-prog-ov')) return;
      var pr = saveProgress();
      var clearedMax = Math.max(0, (pr.current || 1) - 1);
      var ready = (root.Economy && Economy.listReadyHamsterStageChests) ? Economy.listReadyHamsterStageChests(clearedMax) : [];
      if (!ready.length && root.HamsterPass && root.HamsterPass.claimNextHome && root.HamsterPass.claimNextHome()) {
        syncHomeChest();
        return;
      }
      if (!ready.length) {
        var done = clearedMax % 10;
        var nextCh = Math.floor(clearedMax / 10) + 1;
        var rem = 10 - done;
        var ov = document.getElementById('ham-stage-prog-ov'); if (ov) ov.remove();
        ov = document.createElement('div'); ov.id = 'ham-stage-prog-ov'; ov.className = 'ham-stage-prog-ov';
        ov.innerHTML = '<div class="ham-stage-prog-card" role="dialog" aria-modal="true"><button type="button" class="ham-stage-prog-x" id="ham-stage-prog-x" aria-label="Close">✕</button><img src="assets/icons/chest_gold_brown_3d.webp?v=25.11.12-cb9b3a6" alt=""><h3>' +
          L({ 'zh-TW': '第 ' + nextCh + ' 階段寶箱進度', 'zh-CN': '第 ' + nextCh + ' 阶段宝箱进度', en: 'Stage ' + nextCh + ' Chest Progress', ja: 'ステージ' + nextCh + ' 宝箱の進捗', ko: nextCh + '단계 보물상자 진행도' }) +
          '</h3><div class="ham-stage-prog-bar"><i style="width:' + (done * 10) + '%"></i><b>' + done + ' / 10</b></div><p>' +
          L({ 'zh-TW': '再過 ' + rem + ' 關就能打開寶箱：+50 金幣＋擴充槽 ×1！', 'zh-CN': '再过 ' + rem + ' 关就能打开宝箱：+50 金币＋扩充槽 ×1！', en: rem + ' more levels to open: +50 Coins + Extra Slot ×1!', ja: 'あと ' + rem + ' 関で開けられるよ：+50コイン＋追加枠×1！', ko: rem + '레벨 더 깨면 개봉: +50 코인 + 추가 슬롯 ×1!' }) +
          '</p></div>';
        document.body.appendChild(ov);
        if (root.HamsterPass && root.HamsterPass.addHomePassLink) root.HamsterPass.addHomePassLink(ov);
        document.getElementById('ham-stage-prog-x').onclick = function () { ov.remove(); };
        ov.onclick = function (ev) { if (ev.target === ov) ov.remove(); };
        return;
      }
      var nextC = ready[0];
      var got = Economy.claimHamsterStageChest(nextC.levelId);
      if (!got) { renderHome(); return; }
      if (got.booster) { if (root.HamsterPlay && root.HamsterPlay.grantBoost) root.HamsterPlay.grantBoost(got.booster, 1); else { try { var m = JSON.parse(localStorage.getItem('puzzle10:hamster-meta') || '{}'); if (!m.boostInv) { m.boostInv = { slot: 2, shuffle: 2, ret: 2, vac: 2 }; m.boostStarterV2 = true; } m.boostInv[got.booster] = (Number(m.boostInv[got.booster]) || 0) + 1; localStorage.setItem('puzzle10:hamster-meta', JSON.stringify(m)); } catch (eB) {} } }
      renderHome();
      if (root.HamsterPass && root.HamsterPass.showGiftDelivery) {
        root.HamsterPass.showGiftDelivery({
          title: L({ 'zh-TW': '第 ' + got.chapter + ' 階段寶箱！', 'zh-CN': '第 ' + got.chapter + ' 阶段宝箱！', en: 'Stage ' + got.chapter + ' Chest!', ja: 'ステージ' + got.chapter + ' 宝箱！', ko: got.chapter + '단계 보물상자!' }),
          fromHomeChest: true,
          items: [{ kind: 'coin', amt: got.coins, label: '+' + got.coins }, { kind: 'boost', amt: 1, label: L({ 'zh-TW': '擴充槽 ×1', 'zh-CN': '扩充槽 ×1', en: 'Slot ×1', ja: '追加枠 ×1', ko: '추가 슬롯 ×1' }) }],
          onCollect: function () { renderHome(); }
        });
      }
    };
    document.getElementById('ham-coin-btn').onclick = function () { openTab('shop'); };
    var shieldBtn = document.getElementById('ham-shield-btn');
    if (shieldBtn) shieldBtn.onclick = function () { openFeature('macaron'); };
    var heartBtn = document.getElementById('ham-heart-btn');
    if (heartBtn) heartBtn.onclick = function () { if (hasUnusedDailyFreeHeart()) { activateAllUnusedDailyFreeHearts(); return; } openHeartModal(); };
    var infHeartBtn = document.getElementById('ham-inf-heart-btn');
    if (infHeartBtn) infHeartBtn.onclick = function () { openHeartModal(); };
    paintHeartPill();
    document.getElementById('ham-settings').onclick = openSettings;
    document.getElementById('ham-start').onclick = function () {
      var progress = saveProgress();
      guardPlay(function () {
        if (root.HamsterPlay) root.HamsterPlay.start(Math.max(0, (progress.current || 1) - 1));
      });
    };
    document.getElementById('ham-berry-claim').onclick = function () {
      if ((Number(lobby.acornRounds) || 0) < 30) return;
      lobby.acornRounds = 0;
      write(lobby);
      grantUnlimitedMinutes(20);
      showLobbyToast(L({ 'zh-TW': '集滿 30 局！獲得 20 分鐘無限愛心！', 'zh-CN': '集满 30 局！获得 20 分钟无限爱心！', en: '30/30 Rounds! +20m Unlimited Hearts!', ja: '30ラウンド達成！20分無限ハート獲得！', ko: '30판 달성! 20분 무한 하트 획득!' }));
      renderHome('home');
    };
    document.getElementById('ham-decor').onclick = function () { openCollectionModal(); };
    document.querySelectorAll('[data-open]').forEach(function (btn) {
      if (btn.id === 'ham-decor') return;
      btn.onclick = function () { openFeature(btn.getAttribute('data-open')); };
    });
    document.querySelectorAll('[data-tab]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-tab');
        if (id === 'camera') { openCameraViewfinder(); return; }
        openTab(id);
      };
    });
    try { parkGoldBanner(); } catch (e) { console.error(e); }
    try { initHomeLiveEffects(); } catch (e) { console.error(e); }
    showInviteFriendToast(false);
    setTimeout(maybeShowEventLaunch, 480);
    // Upgrading from an older save: never reopen the celebration just by entering home.
    discardLegacyLevelUp();

    setTimeout(maybePromptGreetingCard, 1800);

    syncOfflineUi();
  }

  function decorate() {
    if (lobby.decor >= 6) { openFeature('decor'); return; }
    if (lobby.stars < 1) { modal(t('decorTitle'), '<p>' + t('needStars') + '</p>'); return; }
    lobby.stars -= 1;
    lobby.decor += 1;
    write(lobby);
    renderHome('home');
    var scene = document.getElementById('ham-scene');
    if (scene) scene.classList.add('is-pop');
  }

  function openProfile() {
    var cur = normAvatarId(lobby.avatarId);
    var playerId = getReferralCode();
    var lvInfo = playerLevelInfo();
    var html = '<div class="ham-prof-head is-v2510">' +
      '<div class="ham-prof-hero-card">' +
        '<span class="ham-prof-ava">' + renderLivePlayerAvatarHtml() + '</span>' +
        '<div class="ham-prof-nick-hero">' +
          '<label for="ham-nick">' + t('nick') + '</label>' +
          '<input id="ham-nick" maxlength="12" value="' + lobby.nick.replace(/"/g, '') + '">' +
        '</div>' +
      '</div>' +
      '<div class="ham-prof-meta-row" id="ham-prof-meta-row">' +
        tierMedal3dHtml(lvInfo.tier, 'is-profile-medal') +
        playerLevelBadgeHtml('is-profile') +
        '<div class="ham-plv-xp-box" id="ham-profile-xp-box">' +
          '<div class="ham-plv-xp-bar"><i style="width:' + lvInfo.pct + '%"></i></div>' +
          '<span class="ham-plv-xp-txt">XP ' + lvInfo.into + ' / ' + lvInfo.need + '</span>' +
        '</div>' +
      '</div>' +
    '</div>' +
      '<div class="ham-prof-invite" id="ham-prof-invite">' +
        '<div class="ham-prof-id-row"><span>' + L({ 'zh-TW': '我的玩家 ID', 'zh-CN': '我的玩家 ID', en: 'My Player ID', ja: 'マイプレイヤーID', ko: '내 플레이어 ID' }) + '</span><b id="ham-prof-player-id">' + playerId.replace(/[&<>"']/g, '') + '</b>' +
        '<button type="button" id="ham-prof-copy-id">' + L({ 'zh-TW': '複製 ID', 'zh-CN': '复制 ID', en: 'Copy ID', ja: 'IDをコピー', ko: 'ID 복사' }) + '</button></div>' +
        '<button type="button" id="ham-prof-copy-invite">' + L({ 'zh-TW': '複製玩家邀請連結', 'zh-CN': '复制玩家邀请链接', en: 'Copy invite link', ja: '招待リンクをコピー', ko: '초대 링크 복사' }) + '</button>' +
        '<div id="ham-prof-copy-fallback" hidden><span></span><input type="text" id="ham-prof-copy-manual" readonly></div>' +
      '</div>' +
      '<div class="ham-breed-title">' + L({ 'zh-TW': '選擇你的主廚倉鼠', 'zh-CN': '选择你的主厨仓鼠', en: 'Pick your chef hamster', ja: 'シェフハムスターを選ぼう', ko: '셰프 햄스터를 골라요' }) + '</div>' +
      '<div class="ham-breed-grid" role="radiogroup">';
    for (var i = 1; i <= 6; i++) {
      var on = cur === i;
      html += '<button type="button" class="ham-breed is-b' + i + (on ? ' is-on' : '') + '" data-breed="' + i + '" role="radio" aria-checked="' + (on ? 'true' : 'false') + '" aria-label="' + breedName(i) + '">' +
        '<span class="ham-breed-pic"><img src="assets/avatar-hamster-' + i + '.webp" alt="">' + (on ? '<i class="ham-breed-check" aria-hidden="true"></i>' : '') + '</span>' +
        '<b class="ham-breed-name">' + breedName(i) + '</b></button>';
    }
    html += '</div>' + renderGiftRedeemBarHtml();
    modal(t('profile'), html, [
      { label: t('save'), primary: true, onClick: function () {
        var input = document.getElementById('ham-nick');
        lobby.nick = (input && input.value.trim()) || lobby.nick;
        write(lobby);
        closeModal();
        renderHome('home');
      } },
      { label: t('close'), onClick: closeModal }
    ]);
    var pop = document.querySelector('#ham-home-modal .ham-pop');
    if (pop) pop.classList.add('is-profile19');
    bindGiftRedeemBar();
    async function copyProfileValue(value, success) {
      var fallback = document.getElementById('ham-prof-copy-fallback');
      try {
        if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('clipboard unavailable');
        await navigator.clipboard.writeText(value);
        if (fallback) fallback.hidden = true;
        showLobbyToast(success);
        var toast = document.getElementById('ham-lobby-toast');
        if (toast) toast.classList.add('is-profile-copy');
      } catch (e) {
        if (!fallback || !fallback.isConnected) return;
        var manual = fallback.querySelector('input');
        var message = L({ 'zh-TW': '無法自動複製，請長按或手動複製：', 'zh-CN': '无法自动复制，请长按或手动复制：', en: 'Could not copy automatically. Select and copy manually:', ja: '自動でコピーできませんでした。手動でコピーしてください：', ko: '자동으로 복사할 수 없어요. 직접 복사해 주세요:' });
        fallback.querySelector('span').textContent = message;
        manual.value = value;
        manual.setAttribute('aria-label', message);
        fallback.hidden = false;
        manual.focus();
        manual.select();
      }
    }
    document.getElementById('ham-prof-copy-id').onclick = function () {
      copyProfileValue(playerId, L({ 'zh-TW': '🐹 已複製玩家 ID！', 'zh-CN': '🐹 已复制玩家 ID！', en: '🐹 Player ID copied!', ja: '🐹 プレイヤーIDをコピーしました！', ko: '🐹 플레이어 ID를 복사했어요!' }));
    };
    document.getElementById('ham-prof-copy-invite').onclick = function () {
      var link = new URL(location.pathname.replace(/index\.html$/, ''), location.origin);
      link.searchParams.set('invite', playerId);
      copyProfileValue(link.href, L({ 'zh-TW': '🐹 已複製邀請連結！', 'zh-CN': '🐹 已复制邀请链接！', en: '🐹 Invite link copied!', ja: '🐹 招待リンクをコピーしました！', ko: '🐹 초대 링크를 복사했어요!' }));
    };
    document.querySelectorAll('[data-breed]').forEach(function (btn) {
      btn.onclick = function () {
        var input = document.getElementById('ham-nick');
        if (input && input.value.trim()) lobby.nick = input.value.trim();
        lobby.avatarId = normAvatarId(btn.getAttribute('data-breed'));
        write(lobby);
        renderHome('home');
        openProfile();
      };
    });
  }


  /* v25.3.2 elder-friendly large text mode */
  var LARGE_TEXT_KEY = 'puzzle10:hamster-large-text';
  function largeTextOn() {
    try { return localStorage.getItem(LARGE_TEXT_KEY) === '1'; } catch (e) { return false; }
  }
  function largeTextLabel() {
    return L({ 'zh-TW': '大字模式', 'zh-CN': '大字模式', en: 'Large Text', ja: '大きな文字', ko: '큰 글씨' });
  }
  function scaleModalText(rootEl, on) {
    if (!rootEl) return;
    var nodes = rootEl.querySelectorAll('*');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.closest && el.closest('.ham-aplus, .ham-pop-x, .ham-daily-x, .hpass-x, .ham-c8-x, .ham-buy-x, .ham-gift-save-x, .ham-event-launch-x')) continue;
      var tag = el.tagName;
      if (tag === 'IMG' || tag === 'SVG' || tag === 'svg' || tag === 'PATH' || tag === 'path') continue;
      if (!on) {
        if (el.dataset && el.dataset.ltBase) {
          el.style.fontSize = '';
          delete el.dataset.ltBase;
        }
        continue;
      }
      if (el.dataset && el.dataset.ltBase) continue;
      var hasText = false;
      for (var c = 0; c < el.childNodes.length; c++) {
        if (el.childNodes[c].nodeType === 3 && String(el.childNodes[c].textContent || '').trim()) { hasText = true; break; }
      }
      if (!hasText) continue;
      var fs = parseFloat(getComputedStyle(el).fontSize);
      if (!fs) continue;
      el.dataset.ltBase = String(fs);
      var mult = (el.closest && el.closest('.ham-pop-ribbon, .ham-daily-ribbon, .ham-fr-pill, .ham-sq-pack-lbl, .ham-pod-prize, .ham-draw-badge, .ham-dl-free-pill')) ? 110 : 122;
      el.style.fontSize = (Math.round(fs * mult) / 100).toFixed(1) + 'px';
    }
  }
  function applyLargeTextClass() {
    document.body.classList.toggle('ham-large-text', largeTextOn());
    var host = document.getElementById('ham-home-modal');
    if (host && !host.hidden) scaleModalText(host, largeTextOn());
  }
  function setLargeText(on) {
    try { localStorage.setItem(LARGE_TEXT_KEY, on ? '1' : '0'); } catch (e) {}
    document.body.classList.toggle('ham-large-text', !!on);
    var host = document.getElementById('ham-home-modal');
    if (host) scaleModalText(host, !!on);
    document.querySelectorAll('.ham-aplus').forEach(function (b) {
      b.classList.toggle('is-on', !!on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function isLargeTextModal(title) {
    var t0 = String(title || '');
    var keys = ['甜點市集', '甜点市集', 'Sweet shop', 'スイーツショップ', '디저트 상점', '限時優惠', '限时优惠', 'Limited Offer', '限定オファー', '한정 특가', '好友邀請與進度', '好友邀请与进度', 'Invite Friends', '友達招待', '친구 초대'];
    for (var i = 0; i < keys.length; i++) if (t0.indexOf(keys[i]) >= 0) return true;
    return false;
  }
  function decorateLargeTextPill(host, title) {
    if (!host) return;
    var pop = host.querySelector('.ham-pop');
    if (!pop) return;
    var old = pop.querySelector('.ham-aplus');
    if (old) old.remove();
    if (isLargeTextModal(title)) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ham-aplus' + (largeTextOn() ? ' is-on' : '');
      btn.textContent = 'A+';
      btn.setAttribute('aria-label', largeTextLabel());
      btn.setAttribute('aria-pressed', largeTextOn() ? 'true' : 'false');
      btn.onclick = function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        setLargeText(!largeTextOn());
      };
      pop.appendChild(btn);
    }
    // v25.4.0: Glossy round ? help button on competition/event modals + Reward Jump Button on Monthly Ranks
    var oldHelp = pop.querySelector('.ham-help-pill'); if (oldHelp) oldHelp.remove();
    var oldJump = pop.querySelector('.ham-jump-prize-pill'); if (oldJump) oldJump.remove();
    var tStr = String(title || '');
    var helpTopic = '';
    if (/月度排行|Monthly|月間|월간/.test(tStr)) helpTopic = 'ranks';
    else if (/錦標賽|锦标赛|Cup|Star Cup|スター杯|스타 대회/.test(tStr)) helpTopic = 'cup';
    else if (/漂流賽|漂流赛|Drift|Race|レース|레이스/.test(tStr)) helpTopic = 'race';
    else if (/馬卡龍|马卡龙|Macaron|マカロン|마카롱/.test(tStr)) helpTopic = 'macaron';
    else if (/烘焙小隊|烘焙小队|Squad|ベーキング隊|베이킹 팀/.test(tStr)) helpTopic = 'squad';
    if (helpTopic && root.HamsterPass && root.HamsterPass.openHelpModal) {
      var hBtn = document.createElement('button');
      hBtn.type = 'button';
      hBtn.className = 'ham-help-pill';
      hBtn.textContent = '?';
      hBtn.setAttribute('aria-label', 'Help');
      hBtn.onclick = function (ev) { ev.preventDefault(); ev.stopPropagation(); root.HamsterPass.openHelpModal(helpTopic); };
      pop.appendChild(hBtn);

    }
    if (largeTextOn()) scaleModalText(host, true);
  }
  applyLargeTextClass();

  function openSettings() {
    function sw(on) { return '<i class="ham-switch' + (on ? ' is-on' : '') + '" aria-hidden="true"><b></b></i>'; }
    var cur = lang();
    var langs = [['zh-TW', '繁中'], ['zh-CN', '简中'], ['en', 'EN'], ['ja', '日本語'], ['ko', '한국어']];
    var html = '<div class="ham-set-list">' +
      '<div class="ham-set-profile"><span class="ham-set-ava">' + renderLivePlayerAvatarHtml() + '</span><b>' + lobby.nick + ' ' + equippedBadgeHtml(24) + '</b></div>' +
      '<button type="button" class="ham-set-row" data-set="music"><span class="ham-set-ico">' + vIco('sound', 22) + '</span><b>' + musicLabelText() + '</b>' + sw(musicOn()) + '</button>' +
      '<button type="button" class="ham-set-row" data-set="sound"><span class="ham-set-ico">' + vIco('sound', 22) + '</span><b>' + t('soundLabel') + '</b>' + sw(soundOn()) + '</button>' +
      '<button type="button" class="ham-set-row" data-set="vibrate"><span class="ham-set-ico">' + vIco('vibrate', 22) + '</span><b>' + t('vibrateLabel') + '</b>' + sw(vibrateOn()) + '</button>' +
      '<button type="button" class="ham-set-row" data-set="largetext"><span class="ham-set-ico is-aplus-ico" aria-hidden="true">A+</span><b>' + L({ 'zh-TW': '大字模式', 'zh-CN': '大字模式', en: 'Large Text', ja: '大きな文字', ko: '큰 글씨' }) + '</b>' + sw(largeTextOn()) + '</button>' +
      '<button type="button" class="ham-set-row" data-set="noads"><span class="ham-set-ico">' + vIco('noads', 22) + '</span><b>' + t('noAdsLabel') + '</b>' + sw(noAdsOn()) + '</button>' +
      '<div class="ham-set-row is-lang is-lang-grid25"><div class="ham-lang-head25"><span class="ham-set-ico">' + vIco('globe', 22) + '</span><b>' + t('langLabel2') + '</b></div><div class="ham-lang-pills25">' +
        langs.map(function (l) { return '<button type="button" class="ham-lang-pill25' + (cur === l[0] ? ' is-on' : '') + '" data-lang="' + l[0] + '">' + l[1] + '</button>'; }).join('') +
      '</div></div>' +
      (FRIENDS_TAB_ENABLED ? ('<button type="button" class="ham-set-row is-link is-ref-card25" data-set="referral"><span class="ham-set-ico">' + vIco('friends', 24) + '</span><b>' + L({ 'zh-TW': '好友邀請與進度', 'zh-CN': '好友邀请与进度', en: 'Invite Friends & Progress', ja: '友達招待＆進捗', ko: '친구 초대 및 진행' }) + '</b><em>›</em></button>') : '') +
      '<button type="button" class="ham-set-row is-link" data-set="rate"><span class="ham-set-ico">' + vIco('star', 22) + '</span><b>' + L({ 'zh-TW': '給我們五星鼓勵！', 'zh-CN': '给我们五星鼓励！', en: 'Give Us 5 Stars!', ja: '星5で応援してね！', ko: '별 5개로 응원해요!' }) + '</b><em>›</em></button>' +
      '</div>';
    modal(t('settings'), html, []);
    var host = document.getElementById('ham-home-modal');
    host.querySelectorAll('[data-set]').forEach(function (btn) {
      btn.onclick = function () {
        var k = btn.getAttribute('data-set');
        if (k === 'largetext') { setLargeText(!largeTextOn()); openSettings(); }
        else if (k === 'music') { setMusicOn(!musicOn()); openSettings(); }
        else if (k === 'sound') { if (root.Feel) Feel.toggle('sound'); openSettings(); }
        else if (k === 'vibrate') { if (root.Feel) Feel.toggle('vibrate'); if (vibrateOn()) try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} openSettings(); }
        else if (k === 'noads') {
          openFeature('noads');
        }
        else if (k === 'referral') openInviteFriendsModal();
        else if (k === 'rate') { openRateModal(true); }
        else if (k === 'catalog') location.href = '../../index.html';
      };
    });
    host.querySelectorAll('[data-lang]').forEach(function (btn) {
      btn.onclick = function () {
        if (I18n && I18n.set) { I18n.set(btn.getAttribute('data-lang')); syncHtmlLang(btn.getAttribute('data-lang')); }
        renderHome('home');
        openSettings();
      };
    });
  }

  function openTab(tab) {
    if (tab === 'home') { renderHome('home'); return; }
    if (isOffline() && (tab === 'ranks' || tab === 'squad')) {
      showLobbyToast(offlineLockText());
      return;
    }
    document.querySelectorAll('.ham-tab').forEach(function (btn) { btn.classList.toggle('is-on', btn.getAttribute('data-tab') === tab); });
    if (tab === 'shop') openShop();
    if (tab === 'ranks') openRanks();
    if (tab === 'squad') openSquad();
    if (tab === 'album') openAlbum();
  }

  function packCard(id, title, desc, owned) {
    return '<div class="ham-pack"><b>' + title + '</b><p>' + desc + '</p><button type="button" class="ham-pick" data-pack="' + id + '"' + (owned ? ' disabled' : '') + '>' + (owned ? t('packOwned') : t('simBuy')) + '</button></div>';
  }
  /* v25.11.12 supply-pack ladder: value per dollar rises from trial to small to big. */
  var SUPPLY_PACKS = {
    trial: { usd: 0.99, coins: 0, boosts: { slot: 1, shuffle: 1, ret: 1, vac: 1 } },
    small: { usd: 4.99, coins: 1600, boosts: { slot: 4, shuffle: 4, ret: 4, vac: 4 } },
    big: { usd: 9.99, coins: 3600, boosts: { slot: 9, shuffle: 9, ret: 9, vac: 9 } }
  };
  function grantSupplyPack(id) {
    var sp = SUPPLY_PACKS[id];
    if (sp.coins) grantPurchased(sp.coins);
    grantPackBoosts(sp.boosts);
  }
  function grantPackBoosts(counts) {
    Object.keys(counts).forEach(function (id) { addBoost(id, counts[id]); });
  }
  function buySimPack(id) {
    if (isOffline()) { showLobbyToast(offlineLockText()); return; }
    if (id === 'ads') { openFeature('noads'); return; }
    if (id === 'starter' && lobby.starterBought) { modal(t('shopTitle'), '<p>' + t('packOnce') + '</p>', [{ label: t('close'), primary: true, onClick: openShop }]); return; }
    if (id === 'speed2x') {
      var curSp = 0;
      try { curSp = Math.max(0, parseInt(localStorage.getItem('puzzle10:hamster-speed2x-charges') || '0', 10) || 0); } catch (e) {}
      var nextSp = curSp + 10;
      try { localStorage.setItem('puzzle10:hamster-speed2x-charges', String(nextSp)); } catch (e) {}
      showLobbyToast(L({ 'zh-TW': '已獲得 10 次 2 倍加速（目前擁有 ' + nextSp + ' 次）', 'zh-CN': '已获得 10 次 2 倍加速（当前拥有 ' + nextSp + ' 次）', en: '+10× 2× Speed passes (Owned: ' + nextSp + ')', ja: '2倍速×10を獲得（所持 ' + nextSp + ' 回）', ko: '2배속 ×10 획득 (보유 ' + nextSp + '회)' }));
      openShop();
      return;
    }
    if (id === 'unlimited') {
      modal(L({ 'zh-TW': '1 小時無限愛心', 'zh-CN': '1 小时无限爱心', en: '1h Unlimited Hearts', ja: '1時間ハート無限', ko: '1시간 하트 무제한' }), '<p>' + t('simNote') + '</p><p>' + L({ 'zh-TW': '$0.99 · 立即獲得 1 小時無限愛心，時間可疊加。', 'zh-CN': '$0.99 · 立即获得 1 小时无限爱心，时间可叠加。', en: '$0.99 · 1 hour of unlimited hearts. Time stacks.', ja: '$0.99 · 1時間ハート無限。時間は加算されます。', ko: '$0.99 · 1시간 하트 무제한. 시간 누적 가능.' }) + '</p>', [
        { label: t('simBuy') + ' · $0.99', primary: true, onClick: function () {
          grantUnlimitedMinutes(60);
          modal(t('heartUnlimitedTitle'), '<p>' + L({ 'zh-TW': '已加上 1 小時無限愛心', 'zh-CN': '已加上 1 小时无限爱心', en: 'Added 1h unlimited hearts', ja: '1時間ハート無限を追加しました', ko: '1시간 하트 무제한 추가 완료' }) + '</p>', [{ label: t('close'), primary: true, onClick: openShop }]);
        } },
        { label: t('close'), onClick: openShop }
      ]);
      return;
    }
    if (id === 'piggy') {
      var saved = lobby.piggyCoins || 0;
      if (saved < 250) { modal(t('shopTitle'), '<p>' + t('piggyNeed') + '</p>', [{ label: t('close'), primary: true, onClick: openShop }]); return; }
      modal(t('piggyTitle'), '<p>' + t('simNote') + '</p><p>' + t('piggyDesc', { n: saved }) + '</p>', [
        { label: t('simBuy'), primary: true, onClick: function () {
          grantPurchased(saved);
          lobby.piggyCoins = 0;
          write(lobby);
          modal(t('piggyTitle'), '<p>' + t('piggyDone', { n: saved }) + '</p>', [{ label: t('close'), primary: true, onClick: openShop }]);
        } },
        { label: t('close'), onClick: openShop }
      ]);
      return;
    }
    modal(t('shopTitle'), (id === 'ads' ? adsScopeHtml() : '') + '<p>' + t('simNote') + '</p>', [
      { label: t('simBuy'), primary: true, onClick: function () {
        if (id === 'ads') {
          lobby.adsPackOwned = true;
          try { localStorage.setItem(noAdsKey(), '1'); } catch (e) {}
          if (window.HamsterPlay && window.HamsterPlay.syncBanner) window.HamsterPlay.syncBanner();
          grantPurchased(200);
          grantPackBoosts({ slot: 1, shuffle: 1, ret: 1, vac: 1 });
          grantUnlimitedMinutes(30);
        } else if (id === 'starter') {
          lobby.starterBought = true;
          grantPurchased(500);
          grantPackBoosts({ slot: 2, shuffle: 2, ret: 2, vac: 2 });
        } else if (SUPPLY_PACKS[id]) {
          grantSupplyPack(id);
        }
        write(lobby);
        modal(t('shopTitle'), '<p>' + t('simDone') + '</p>', [{ label: t('close'), primary: true, onClick: openShop }]);
      } },
      { label: t('close'), onClick: openShop }
    ]);
  }

  /* ===== v17: Rich AAA Sweet Shop bundle artwork (uses the real in-game booster PNGs) ===== */
  var _artSeq = 0;
  function artCoin(x, y, r, tilt) {
    var g = 'ac' + (++_artSeq);
    return '<g transform="translate(' + x + ' ' + y + ')' + (tilt ? ' rotate(' + tilt + ')' : '') + ' scale(' + (r / 10) + ')">' +
      '<defs><radialGradient id="' + g + '" cx="35%" cy="28%" r="75%"><stop offset="0" stop-color="#FFFBD0"/><stop offset=".38" stop-color="#FFE15A"/><stop offset=".75" stop-color="#FFB81C"/><stop offset="1" stop-color="#E88A06"/></radialGradient></defs>' +
      '<circle cy="1.6" r="10" fill="#9A4E06"/>' +
      '<circle r="10" fill="url(#' + g + ')" stroke="#9A4E06" stroke-width="1.5"/>' +
      '<circle r="7" fill="none" stroke="#FFF3A8" stroke-width="1.2" opacity=".95"/>' +
      '<text y="3.6" text-anchor="middle" font-size="10" font-weight="900" font-family="system-ui,sans-serif" fill="#A8540A">$</text>' +
      '<ellipse cx="-3.4" cy="-4.6" rx="3.2" ry="1.6" transform="rotate(-28 -3.4 -4.6)" fill="#fff" opacity=".9"/>' +
    '</g>';
  }
  function artStack(x, yBase, n, r) {
    var out = '';
    var h = r * 0.62;
    for (var i = 0; i < n; i++) {
      var y = yBase - i * h;
      out += '<g transform="translate(' + x + ' ' + y + ')"><ellipse rx="' + r + '" ry="' + (r * 0.42) + '" fill="#B35E08" stroke="#8A4304" stroke-width="1"/>' +
        '<rect x="' + (-r) + '" y="' + (-h) + '" width="' + (2 * r) + '" height="' + h + '" fill="#F2A012"/>' +
        '<ellipse cy="' + (-h) + '" rx="' + r + '" ry="' + (r * 0.42) + '" fill="' + (i === n - 1 ? '#FFD84A' : '#F7B524') + '" stroke="#A8540A" stroke-width="1"/>' +
        (i === n - 1 ? '<ellipse cx="' + (-r * 0.3) + '" cy="' + (-h - r * 0.08) + '" rx="' + (r * 0.38) + '" ry="' + (r * 0.14) + '" fill="#FFF7C2" opacity=".9"/>' : '') +
        '</g>';
    }
    return out;
  }
  function artSpark(x, y, s, col) {
    return '<path class="ham-art-spark" transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M0 -6 L1.5 -1.5 L6 0 L1.5 1.5 L0 6 L-1.5 1.5 L-6 0 L-1.5 -1.5 Z" fill="' + (col || '#FFFFFF') + '"/>';
  }
  function artGlow(cx, cy, r) {
    var g = 'ag' + (++_artSeq);
    return '<defs><radialGradient id="' + g + '"><stop offset="0" stop-color="#FFF4A8" stop-opacity=".95"/><stop offset=".55" stop-color="#FFC93A" stop-opacity=".45"/><stop offset="1" stop-color="#FFB000" stop-opacity="0"/></radialGradient></defs>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="url(#' + g + ')"/>';
  }
  function artBoost(kind, x, y, size, rot, qty) {
    var file = { slot: 'slot', shuffle: 'shuffle', ret: 'pickup', vac: 'vacuum' }[kind];
    var out = '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ')">' +
      '<image href="assets/boosters/' + file + '.png" x="' + (-size / 2) + '" y="' + (-size / 2) + '" width="' + size + '" height="' + size + '" preserveAspectRatio="xMidYMid meet"/>';
    if (qty) {
      out += '<g transform="translate(' + (size * 0.36) + ' ' + (size * 0.36) + ')"><circle r="' + (size * 0.24) + '" fill="#E8326E" stroke="#fff" stroke-width="1.6"/>' +
        '<text y="' + (size * 0.1) + '" text-anchor="middle" font-size="' + (size * 0.3) + '" font-weight="900" font-family="system-ui,sans-serif" fill="#fff">×' + qty + '</text></g>';
    }
    return out + '</g>';
  }
  function artHeart(x, y, size, inf) {
    var g = 'ah' + (++_artSeq);
    var p = 'M32 56.5 C29.6 54.4 7 37.8 7 21.8 C7 12.6 13.9 6.5 22.1 6.5 C26.9 6.5 30.4 8.9 32 12.4 C33.6 8.9 37.1 6.5 41.9 6.5 C50.1 6.5 57 12.6 57 21.8 C57 37.8 34.4 54.4 32 56.5 Z';
    var k = size / 64;
    return '<g transform="translate(' + (x - size / 2) + ' ' + (y - size / 2) + ') scale(' + k + ')">' +
      '<defs><radialGradient id="' + g + '" cx="34%" cy="26%" r="68%"><stop offset="0" stop-color="#FF9A9A"/><stop offset=".32" stop-color="#FF5E5E"/><stop offset=".75" stop-color="#D3151C"/><stop offset="1" stop-color="#A71013"/></radialGradient></defs>' +
      '<path d="' + p + '" transform="translate(0 3.2)" fill="#7B080B" stroke="#7B080B" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="' + p + '" fill="url(#' + g + ')" stroke="#A71013" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M16.5 18.5 C16.5 13.2 21.5 10.6 26.2 12.2 C23.2 13.8 20.6 16.6 19.6 20.8 C18.8 22.2 16.5 21.2 16.5 18.5 Z" fill="#FFFFFF" opacity=".82"/>' +
      (inf ? '<g transform="translate(32 30) scale(0.72) translate(-24 -13)"><path d="M13 5 C7.5 5 4 8.6 4 13 C4 17.4 7.5 21 13 21 C18.2 21 21.4 16.4 24 13 C26.6 9.6 29.8 5 35 5 C40.5 5 44 8.6 44 13 C44 17.4 40.5 21 35 21 C29.8 21 26.6 16.4 24 13 C21.4 9.6 18.2 5 13 5 Z" fill="none" stroke="#9A0E12" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round" opacity=".55" transform="translate(0 1.3)"/><path d="M13 5 C7.5 5 4 8.6 4 13 C4 17.4 7.5 21 13 21 C18.2 21 21.4 16.4 24 13 C26.6 9.6 29.8 5 35 5 C40.5 5 44 8.6 44 13 C44 17.4 40.5 21 35 21 C29.8 21 26.6 16.4 24 13 C21.4 9.6 18.2 5 13 5 Z" fill="none" stroke="#FFFDF8" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/></g>' : '') +
      '</g>';
  }
  function artChest(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<image href="assets/icons/chest_gold_brown_3d.webp?v=25.11.12-cb9b3a6" x="-40" y="-46" width="80" height="74" preserveAspectRatio="xMidYMid meet"/>' +
      '</g>';
  }
  function shopArtSvg(kind) {
    var body = '';
    if (kind === 'piggy') {
      body = artGlow(50, 50, 48) +
        '<ellipse cx="50" cy="91" rx="36" ry="5.5" fill="rgba(90,20,40,.28)"/>' +
        '<ellipse cx="31" cy="82" rx="7" ry="9" fill="#F27BA8" stroke="#B8326A" stroke-width="2"/>' +
        '<ellipse cx="69" cy="82" rx="7" ry="9" fill="#F27BA8" stroke="#B8326A" stroke-width="2"/>' +
        '<circle cx="23" cy="40" r="11" fill="#FF9CC4" stroke="#B8326A" stroke-width="2.2"/>' +
        '<circle cx="23" cy="40" r="6" fill="#F26AA0"/>' +
        '<circle cx="75" cy="38" r="11" fill="#FF9CC4" stroke="#B8326A" stroke-width="2.2"/>' +
        '<circle cx="75" cy="38" r="6" fill="#F26AA0"/>' +
        '<ellipse cx="50" cy="57" rx="35" ry="30" fill="#FF8FBE" stroke="#B8326A" stroke-width="2.6"/>' +
        '<ellipse cx="50" cy="59" rx="31" ry="26" fill="#FFA6CC" opacity=".55"/>' +
        '<ellipse cx="35" cy="41" rx="10" ry="5" transform="rotate(-28 35 41)" fill="#fff" opacity=".7"/>' +
        '<ellipse cx="50" cy="65" rx="13" ry="9.5" fill="#FFC2DC" stroke="#C23A74" stroke-width="2"/>' +
        '<ellipse cx="45.5" cy="65" rx="2.2" ry="3.2" fill="#B8326A"/><ellipse cx="54.5" cy="65" rx="2.2" ry="3.2" fill="#B8326A"/>' +
        '<circle cx="33" cy="53" r="3.2" fill="#3A1A22"/><circle cx="67" cy="53" r="3.2" fill="#3A1A22"/>' +
        '<circle cx="34" cy="52" r="1.1" fill="#fff"/><circle cx="68" cy="52" r="1.1" fill="#fff"/>' +
        '<ellipse cx="27" cy="61" rx="4.5" ry="2.6" fill="#FF5E9A" opacity=".55"/><ellipse cx="73" cy="61" rx="4.5" ry="2.6" fill="#FF5E9A" opacity=".55"/>' +
        '<rect x="38" y="27" width="24" height="5.5" rx="2.7" fill="#8E2450" stroke="#6E1A3E" stroke-width="1"/>' +
        artCoin(50, 20, 11, 0) + artCoin(34, 15, 9.5, -20) + artCoin(66, 14, 9.5, 18) + artCoin(50, 6, 9, 6) +
        artStack(14, 90, 3, 9) + artStack(86, 90, 3, 9) +
        artSpark(8, 30, 1.1) + artSpark(92, 30, 1, '#FFF6B0') + artSpark(80, 4, .7);
    } else if (kind === 'starter') {
      body = artGlow(50, 52, 50) +
        artStack(20, 92, 4, 12) + artStack(80, 94, 3, 11) +
        artCoin(50, 90, 11, 0) + artCoin(36, 80, 9, -14) + artCoin(64, 80, 9, 12) +
        artBoost('vac', 50, 62, 34, 0, 2) +
        artBoost('slot', 20, 32, 38, -14, 2) + artBoost('ret', 80, 32, 38, 14, 2) +
        artBoost('shuffle', 50, 24, 42, 3, 2) +
        artSpark(6, 62, 1) + artSpark(94, 64, .9, '#FFF6B0') + artSpark(76, 6, .8);
    } else if (kind === 'trial') {
      body = artGlow(50, 50, 48) +
        artBoost('vac', 28, 30, 42, -12, 1) + artBoost('shuffle', 72, 30, 42, 12, 1) +
        artBoost('slot', 28, 72, 42, -6, 1) + artBoost('ret', 72, 72, 42, 8, 1) +
        artSpark(50, 50, 1.3, '#FFF6B0') + artSpark(8, 8, .8) + artSpark(92, 92, .8);
    } else if (kind === 'unlimited') {
      var rg = 'ahr' + (++_artSeq);
      body = '<defs><radialGradient id="' + rg + '"><stop offset="0" stop-color="#FFF1B8" stop-opacity=".95"/><stop offset=".5" stop-color="#FF8FB8" stop-opacity=".5"/><stop offset="1" stop-color="#FF5E8A" stop-opacity="0"/></radialGradient></defs>' +
        '<circle cx="50" cy="52" r="48" fill="url(#' + rg + ')"/>' +
        '<g stroke="#FFE27A" stroke-width="3" stroke-linecap="round" opacity=".8">' +
        [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) { var t = a * Math.PI / 180; return '<line x1="' + (50 + Math.cos(t) * 32).toFixed(1) + '" y1="' + (52 + Math.sin(t) * 32).toFixed(1) + '" x2="' + (50 + Math.cos(t) * 47).toFixed(1) + '" y2="' + (52 + Math.sin(t) * 47).toFixed(1) + '"/>'; }).join('') + '</g>' +
        artHeart(50, 52, 72, true) +
        artHeart(15, 80, 22, false) + artHeart(87, 78, 20, false) + artHeart(85, 18, 15, false) +
        artSpark(13, 20, 1.1) + artSpark(92, 46, .8, '#FFF6B0');
    } else if (kind === 'ads') {
      body = artGlow(50, 50, 48) +
        '<path d="M22 50 C6 44 4 30 8 22 C16 30 22 36 30 40 Z" fill="#FFE27A" stroke="#C98A10" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M78 50 C94 44 96 30 92 22 C84 30 78 36 70 40 Z" fill="#FFE27A" stroke="#C98A10" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M40 22 L46 8 L54 8 L60 22" fill="none" stroke="#E8EEF8" stroke-width="3.4" stroke-linecap="round"/>' +
        '<rect x="14" y="24" width="72" height="54" rx="12" fill="#2B3A67" />' +
        '<rect x="14" y="21" width="72" height="54" rx="12" fill="#F4F7FF" stroke="#3A4A80" stroke-width="2.6"/>' +
        '<rect x="20" y="27" width="60" height="40" rx="8" fill="#5FB8FF"/>' +
        '<rect x="20" y="27" width="60" height="16" rx="8" fill="#9AD8FF" opacity=".8"/>' +
        '<text x="50" y="55" text-anchor="middle" font-size="20" font-weight="900" font-family="system-ui,sans-serif" fill="#fff" stroke="#1E4FA8" stroke-width="1" paint-order="stroke">AD</text>' +
        '<circle cx="50" cy="48" r="25" fill="none" stroke="#FF3B4E" stroke-width="6"/>' +
        '<line x1="33" y1="31" x2="67" y2="65" stroke="#FF3B4E" stroke-width="6" stroke-linecap="round"/>' +
        '<rect x="42" y="76" width="16" height="8" fill="#C9D3EA"/><rect x="32" y="83" width="36" height="6" rx="3" fill="#8C9BC4"/>' +
        artSpark(10, 70, 1) + artSpark(90, 72, .9, '#FFF6B0') + artSpark(84, 10, .8);
    } else if (kind === 'speed2x') {
      body = artGlow(52, 50, 48) +
        '<g stroke="#B8FFD8" stroke-width="4" stroke-linecap="round" opacity=".9"><line x1="4" y1="34" x2="22" y2="34"/><line x1="2" y1="50" x2="18" y2="50"/><line x1="6" y1="66" x2="24" y2="66"/></g>' +
        '<circle cx="54" cy="52" r="34" fill="#0E7D4A"/>' +
        '<circle cx="54" cy="49" r="34" fill="#2ED47A" stroke="#0B6B3E" stroke-width="2.6"/>' +
        '<circle cx="54" cy="49" r="27" fill="#1FB866" stroke="#FFE27A" stroke-width="3.4"/>' +
        '<ellipse cx="42" cy="32" rx="10" ry="5" transform="rotate(-28 42 32)" fill="#fff" opacity=".55"/>' +
        '<path d="M30 36 L44 49 L30 62 Z" fill="#FFF6C8" stroke="#C98A10" stroke-width="1.4" stroke-linejoin="round"/>' +
        '<path d="M44 36 L58 49 L44 62 Z" fill="#FFE27A" stroke="#C98A10" stroke-width="1.4" stroke-linejoin="round"/>' +
        '<text x="72" y="57" text-anchor="middle" font-size="22" font-weight="900" font-family="system-ui,sans-serif" fill="#FFF6C8" stroke="#0B5A32" stroke-width="1.4" paint-order="stroke">2×</text>' +
        '<path d="M80 6 L66 30 L76 30 L68 48 L90 22 L79 22 L88 6 Z" fill="#FFE14A" stroke="#C98A10" stroke-width="1.6" stroke-linejoin="round"/>' +
        artSpark(14, 16, 1) + artSpark(92, 70, .9, '#FFF6B0');
    } else if (kind === 'small') {
      body = artGlow(50, 52, 48) +
        artStack(22, 94, 4, 13) + artCoin(46, 88, 11, -8) + artCoin(66, 91, 10, 12) + artCoin(84, 86, 9, -6) +
        artBoost('slot', 22, 34, 40, -14, 1) + artBoost('shuffle', 52, 26, 42, 2, 1) + artBoost('ret', 80, 38, 40, 14, 1) +
        artSpark(6, 64, 1) + artSpark(92, 14, .9, '#FFF6B0') + artSpark(94, 70, .7);
    } else if (kind === 'big') {
      body = artGlow(50, 54, 52) +
        artChest(50, 74, 1.2) +
        artStack(13, 95, 5, 10) + artStack(87, 95, 5, 10) +
        artCoin(38, 66, 9, -14) + artCoin(62, 66, 9, 12) + artCoin(50, 62, 10, 0) +
        '<path d="M36 12 L40 3 L47 9 L50 0 L53 9 L60 3 L64 12 Z" fill="#FFD84A" stroke="#B5760A" stroke-width="1.6" stroke-linejoin="round"/>' +
        artBoost('slot', 18, 32, 36, -16, 3) + artBoost('shuffle', 41, 24, 38, -4, 3) +
        artBoost('ret', 63, 24, 38, 6, 3) + artBoost('vac', 84, 34, 36, 16, 3) +
        artSpark(4, 14, 1) + artSpark(96, 12, 1, '#FFF6B0');
    } else if (kind === 'deal') {
      body = artGlow(120, 70, 90) +
        '<path d="M60 30 L70 8 L80 30 Z" fill="#FF6FA8" stroke="#C2306E" stroke-width="2"/><path d="M170 28 L182 6 L190 30 Z" fill="#7ED0FF" stroke="#2A78C8" stroke-width="2"/><path d="M118 22 L126 2 L136 22 Z" fill="#FFE27A" stroke="#C98A10" stroke-width="2"/>' +
        artChest(124, 92, 1.5) +
        artStack(40, 122, 5, 15) + artStack(200, 124, 4, 14) +
        artCoin(96, 80, 13, -14) + artCoin(150, 78, 13, 12) + artCoin(122, 72, 14, 0) + artCoin(70, 96, 11, 18) + artCoin(176, 98, 11, -18) +
        artBoost('slot', 62, 44, 46, -16) + artBoost('shuffle', 104, 34, 48, -4) +
        artBoost('ret', 146, 34, 48, 6) + artBoost('vac', 186, 46, 46, 16) +
        artHeart(124, 112, 46, true) +
        artSpark(18, 40, 1.6) + artSpark(222, 36, 1.5, '#FFF6B0') + artSpark(30, 110, 1.1) + artSpark(214, 112, 1.2) + artSpark(150, 8, 1);
    }
    var vb = kind === 'deal' ? '0 0 240 140' : '0 0 100 100';
    return '<svg class="ham-art-svg is-' + kind + '" viewBox="' + vb + '" aria-hidden="true">' + body + '</svg>';
  }

  function bundleItemCards(items, compact) {
    var bFiles = { slot: 'slot', shuffle: 'shuffle', ret: 'pickup', vac: 'vacuum' };
    var bLabels = {
      slot: L({ 'zh-TW': '+1 槽', 'zh-CN': '+1 槽', en: '+1 Slot', ja: '+1枠', ko: '+1 슬롯' }),
      shuffle: L({ 'zh-TW': '洗牌', 'zh-CN': '洗牌', en: 'Shuffle', ja: 'シャッフル', ko: '셔플' }),
      ret: L({ 'zh-TW': '撿回', 'zh-CN': '捡回', en: 'Return', ja: 'もどす', ko: '되돌리기' }),
      vac: L({ 'zh-TW': '同色消除', 'zh-CN': '同色消除', en: 'Clear Color', ja: '同色消し', ko: '같은색 제거' })
    };
    return '<div class="ham-loot-grid' + (compact ? ' is-compact' : '') + '">' + items.map(function (it) {
      var ico = '';
      var label = it.label || '';
      var qty = it.qty || '';
      if (it.kind === 'coins') {
        ico = goldCoinSvg(compact ? 22 : 30);
        label = label || t('coins');
      } else if (it.kind === 'heart') {
        ico = infHeartHtml(52);
        label = label || L({ 'zh-TW': '無限愛心', 'zh-CN': '无限爱心', en: '∞ Hearts', ja: '∞ハート', ko: '∞ 하트' });
      } else if (it.kind === 'noads') {
        ico = '<span class="ham-loot-noads">NO ADS</span>';
        label = label || L(ADS_PERM_NAME);
      } else if (bFiles[it.kind]) {
        ico = '<img src="assets/boosters/' + bFiles[it.kind] + '.png" alt="">';
        label = label || bLabels[it.kind];
      }
      return '<div class="ham-loot-card is-' + it.kind + '">' +
        '<div class="ham-loot-ico">' + ico + '</div>' +
        (qty ? '<span class="ham-loot-qty">' + qty + '</span>' : '') +
        '' +
      '</div>';
    }).join('') + '</div>';
  }

  function openShop() {
    var prices = (root.ECONOMY_CONFIG && ECONOMY_CONFIG.prices) || {};
    var pSlot = prices.hamsterSlot || 220, pShuffle = prices.hamsterShuffle || 180, pRet = prices.hamsterReturn || 150, pVac = prices.hamsterVacuum || 260;
    var saved = Math.min(500, lobby.piggyCoins || 0);
    var adsOwned = lobby.adsPackOwned || noAdsOn();
    var left = adRemaining();
    function priceOf(desc) { var m = String(desc).match(/\$[\d.]+/); return m ? m[0] : ''; }
    function cleanDesc(desc) {
      var s = String(desc || '').replace(/^\$[\d.]+\s*·\s*/, '');
      var parts = s.split(/\s*[·＋+]\s*|，/).map(function (p) { return p.trim(); }).filter(Boolean);
      if (parts.length >= 2) return '<ul class="ham-pack-list">' + parts.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul>';
      return s;
    }
    function pack(id, tone, badge, ico, title, desc, price, owned, loot) {
      return '<div class="ham-pack2 ' + tone + ' is-pack-' + id + (loot ? ' has-loot' : '') + '">' +
        (badge ? '<span class="ham-pack-badge">' + badge + '</span>' : '') +
        '<div class="ham-pack-ico ham-art" aria-hidden="true">' + ico + '</div>' +
        '<div class="ham-pack-info"><b>' + title + '</b>' + (desc ? (cleanDesc(desc).indexOf('<ul') === 0 ? cleanDesc(desc) : '<p>' + cleanDesc(desc) + '</p>') : '') + (loot ? bundleItemCards(loot, true) : '') + '</div>' +
        '<button type="button" class="ham-price-btn" data-pack="' + id + '"' + (owned ? ' disabled' : '') + '>' + (owned ? t('packOwned') : price) + '</button>' +
      '</div>';
    }
    function tool(id, file, name, cost) {
      return '<div class="ham-tool-card is-' + id + '">' +
        '<div class="ham-tool-ico"><img src="assets/boosters/' + file + '.png" alt=""></div>' +
        '<b>' + name + '</b>' +
        '<button type="button" class="ham-tool-buy" data-tool="' + id + '" data-cost="' + cost + '">' + goldCoinSvg(18) + ' ' + cost + '</button>' +
      '</div>';
    }
    var html = '<div class="ham-shop">' +
      '<div class="ham-shop-coins"><span>' + goldCoinSvg(20) + ' ' + t('coins') + '</span><b>' + eco().coins + '</b></div>' +
      '<div class="ham-piggy-hero">' +
        '<span class="ham-piggy-spark" aria-hidden="true">' + vIco('sparkle', 18) + '</span>' +
        '<div class="ham-piggy-ico ham-art" aria-hidden="true">' + shopArtSvg('piggy') + '</div>' +
        '<div class="ham-piggy-info"><b>' + t('piggyTitle') + '</b>' +
          '<div class="ham-piggy-bar"><i style="width:' + Math.round(saved / 500 * 100) + '%"></i><span>' + saved + ' / 500 ' + t('coins') + '</span></div>' +
        '</div>' +
        '<button type="button" class="ham-piggy-break" data-pack="piggy">'+ vIco('hammer', 16) + ' $0.99</button>' +
      '</div>' +
      pack('starter', 'is-green', '' + t('bestValue'), shopArtSvg('starter'), t('packStart'), t('packStartDesc'), priceOf(t('packStartDesc')) || '$1.99', !!lobby.starterBought, [{ kind: 'coins', qty: '+500' }, { kind: 'slot', qty: '×2' }, { kind: 'shuffle', qty: '×2' }, { kind: 'ret', qty: '×2' }, { kind: 'vac', qty: '×2' }]) +
      pack('trial', 'is-amber', 'NEW', shopArtSvg('trial'), L({ 'zh-TW': '道具體驗包', 'zh-CN': '道具体验包', en: 'Booster Trial Pack', ja: 'アイテムお試しパック', ko: '부스터 체험 팩' }), '', '$0.99', false, [{ kind: 'slot', qty: '×1' }, { kind: 'shuffle', qty: '×1' }, { kind: 'ret', qty: '×1' }, { kind: 'vac', qty: '×1' }]) +
      pack('unlimited', 'is-red', t('hot'), shopArtSvg('unlimited'), L({ 'zh-TW': '1 小時無限愛心', 'zh-CN': '1 小时无限爱心', en: '1h Unlimited Hearts', ja: '1時間ハート無限', ko: '1시간 하트 무제한' }), L({ 'zh-TW': '1 小時內失敗不扣愛心，時間可疊加。', 'zh-CN': '1 小时内失败不扣爱心，时间可叠加。', en: '1 hour with no heart loss. Time stacks.', ja: '1時間ハート消費なし・時間加算可。', ko: '1시간 하트 소모 없음 (시간 누적).' }), '$0.99', false, null) +
      (function () {
        var adsOwned = noAdsPermOn();
        var adsTitle = L(ADS_PERM_NAME);
        var adsPrice = L({ 'zh-TW': '30天 $3.99　｜　永久 $7.99', 'zh-CN': '30天 $3.99　｜　永久 $7.99', en: '30 days $3.99　｜　Forever $7.99', ja: '30日 $3.99　｜　永久 $7.99', ko: '30일 $3.99　｜　영구 $7.99' });
        return '<div class="ham-pack2 is-sky is-ads-pack">' +
          '<div class="ham-ads-top">' +
            '<div class="ham-ads-brand">' +
              '<span class="ham-pack-badge">' + L({ 'zh-TW': '30天/永久', 'zh-CN': '30天/永久', en: '30d / Forever', ja: '30日/永久', ko: '30일/영구' }) + '</span>' +
              '<div class="ham-pack-ico ham-art" aria-hidden="true">' + shopArtSvg('ads') + '</div>' +
            '</div>' +
            '<div class="ham-pack-info"><b>' + adsTitle + '</b><p class="ham-ads-price">' + adsPrice + '</p></div>' +
          '</div>' +
          bundleItemCards([{ kind: 'coins', qty: '+200' }, { kind: 'heart', id: 'ads30', qty: '30m' }, { kind: 'slot', qty: '×1' }, { kind: 'shuffle', qty: '×1' }, { kind: 'ret', qty: '×1' }, { kind: 'vac', qty: '×1' }], true) +
          adsScopeHtml() +
          '<button type="button" class="ham-price-btn ham-ads-cta" data-pack="ads"' + (adsOwned ? ' disabled' : '') + '>' + (adsOwned ? t('packOwned') : '$3.99') + '</button>' +
        '</div>';
      })() +
      pack('speed2x', 'is-amber', '×10', shopArtSvg('speed2x'), L({ 'zh-TW': '2 倍加速 ×10', 'zh-CN': '2 倍加速 ×10', en: '10× 2× Speed', ja: '2倍速 ×10', ko: '2배속 ×10' }), (function(){ var n = 0; try { n = Math.max(0, parseInt(localStorage.getItem('puzzle10:hamster-speed2x-charges') || '0', 10) || 0); } catch (e) {} return L({ 'zh-TW': '可重複購買 · 目前擁有 ' + n + ' 次', 'zh-CN': '可重复购买 · 当前拥有 ' + n + ' 次', en: 'Repeatable · Owned: ' + n, ja: '何度でも購入可 · 所持 ' + n + ' 回', ko: '반복 구매 가능 · 보유 ' + n + '회' }); })(), '$0.99', false) +
      pack('small', 'is-amber', '', '<img class="ham-pack-coin-3d" src="assets/items/shop_coin_2.webp?v=25.11.12-cb9b3a6" alt="">', t('packSmall'), t('packSmallDesc'), priceOf(t('packSmallDesc')) || '$4.99', false) +
      pack('big', 'is-violet', '' + t('bestValue'), '<span class="ham-chest-glow3d"><img class="ham-chest-3d-img ham-pack-chest-3d" src="assets/icons/chest_gold_brown_3d.webp?v=25.11.12-cb9b3a6" alt=""></span>', t('packBig'), t('packBigDesc'), priceOf(t('packBigDesc')) || '$9.99', false) +
      '<div class="ham-tool-grid">' +
        tool('slot', 'slot', t('slotName'), pSlot) +
        tool('shuffle', 'shuffle', t('shuffleName'), pShuffle) +
        tool('ret', 'pickup', t('pickupName'), pRet) +
        tool('vac', 'vacuum', t('vacuumName'), pVac) +
      '</div>' +
      shopAdDrawHtml() +
      shopAdCoinsHtml() +
      '<button type="button" class="ham-free-gift' + (freeCoinClaimedToday() ? ' is-claimed' : '') + '" id="ham-free-gift"' + (freeCoinClaimedToday() ? ' disabled' : '') + '>' + (freeCoinClaimedToday() ? freeCoinClaimedText() : '' + freeCoinText()) + '</button>' +
      '<p class="ham-sim-note">' + t('simNote') + '</p>' +
      renderGiftRedeemBarHtml() +
      '</div>';
    
      var coinPacksHtml = '<div class="ham-coin-packs-sec">' +
        '<div class="ham-coin-packs-hd"><b>' + L({ 'zh-TW': '金幣儲值包（模擬）', 'zh-CN': '金币充值包（模拟）', en: 'Coin Packs (Sim)', ja: 'コインパック（模擬）', ko: '코인 팩 (모의)' }) + '</b></div>' +
        '<div class="ham-coin-packs-grid">' + V25().COIN_PACKS.map(function (cp, idx) {
          var badgeHtml = cp.badge === 'hot'
            ? '<span class="ham-cp-badge is-hot">' + L({ 'zh-TW': '人氣推薦', 'zh-CN': '人气推荐', en: 'POPULAR', ja: '人気', ko: '인기' }) + '</span>'
            : cp.badge === 'best'
            ? '<span class="ham-cp-badge is-best">' + L({ 'zh-TW': '超值推薦', 'zh-CN': '超值推荐', en: 'BEST VALUE', ja: '超お得', ko: '최고 가성비' }) + '</span>'
            : '';
          return '<button type="button" class="ham-cp-card' + (cp.badge ? ' is-' + cp.badge : '') + '" data-coin-pack="' + cp.id + '">' +
            badgeHtml +
            '<div class="ham-cp-art">' + V25().coinPackSvg(idx + 1, 88) + '</div>' +
            '<div class="ham-cp-name">' + L(cp.name) + '</div>' +
            '<div class="ham-cp-amt">' + goldCoinSvg(16) + ' <b>' + cp.coins.toLocaleString() + '</b>' + (cp.bonus ? ' <em>' + cp.bonus + '</em>' : '') + '</div>' +
            '<span class="ham-cp-price">' + cp.price + '</span>' +
          '</button>';
        }).join('') + '</div></div>';
      html += coinPacksHtml;

    modal(t('shopTitle'), html, []);
    var off = isOffline();
    document.querySelectorAll('[data-pack]').forEach(function (btn) {
      if (off && !btn.disabled) {
        btn.classList.add('is-offline-locked');
        btn.title = offlineLockText();
      }
      btn.addEventListener('click', function () {
        if (btn.disabled) return;
        if (isOffline()) { showLobbyToast(offlineLockText()); return; }
        var packId = btn.getAttribute('data-pack');
        if (packId === 'ads') { openFeature('noads'); return; }
        if (giftItemByKey('pack:' + packId)) { openBuyOrGiftChoice('pack:' + packId, '', function () { buySimPack(packId); }); return; }
        buySimPack(packId);
      });
    });
    document.querySelectorAll('[data-tool]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tid = btn.getAttribute('data-tool');
        var cost = +btn.getAttribute('data-cost');
        var names = { slot: L({ 'zh-TW': '+1 槽', 'zh-CN': '+1 槽', en: '+1 Slot', ja: '+1枠', ko: '+1 슬롯' }), shuffle: L({ 'zh-TW': '洗牌', 'zh-CN': '洗牌', en: 'Shuffle', ja: 'シャッフル', ko: '셔플' }), ret: L({ 'zh-TW': '撿回', 'zh-CN': '捡回', en: 'Pick Up', ja: 'もどす', ko: '되돌리기' }), vac: L({ 'zh-TW': '同色消除', 'zh-CN': '同色消除', en: 'Color Clear', ja: '同色消し', ko: '같은 색 제거' }) };
        var files = { slot: 'slot', shuffle: 'shuffle', ret: 'pickup', vac: 'vacuum' };
        openToolPreview(tid, names[tid] || tid, cost, files[tid] || 'slot');
      });
    });
    bindShopAdDraw();
    bindGiftRedeemBar();
    var shopHost = document.getElementById('ham-home-modal');
    if (shopHost) shopHost.querySelectorAll('[data-coin-pack]').forEach(function (btn) {
      btn.onclick = function () {
        var pid = btn.getAttribute('data-coin-pack');
        var cp = V25().COIN_PACKS.filter(function (x) { return x.id === pid; })[0];
        if (!cp) return;
        openBuyOrGiftChoice('coin:' + pid, L(cp.name), function () {
        grantPurchased(cp.coins);
        showLobbyToast('+' + cp.coins.toLocaleString() + ' ' + t('coins') + ' (' + L({ 'zh-TW': '模擬', 'zh-CN': '模拟', en: 'Sim', ja: '模擬', ko: '모의' }) + ')');
        openShop();
        });
      };
    });
    bindShopAdCoins();
    var fg = document.getElementById('ham-free-gift');
    if (fg) fg.onclick = function () {
      if (freeCoinClaimedToday()) return;
      lobby.shopFreeCoinDate = adDayKey();
      lobby.freeGiftDay = todayKey();
      write(lobby);
      if (root.Economy) Economy.grantBonus(5);
      showLobbyToast('' + freeCoinClaimedText());
      openShop();
    };
  }

  /* ===== v21: Sweet Shop daily free +5 coins & daily video lucky draw ===== */
  function freeCoinClaimedToday() {
    return lobby.shopFreeCoinDate === adDayKey() || lobby.freeGiftDay === todayKey();
  }
  function freeCoinText() {
    return L({ 'zh-TW': '免費領 +5 金幣', 'zh-CN': '免费领 +5 金币', en: 'Free +5 Coins', ja: '無料 +5 コイン', ko: '무료 +5 코인' });
  }
  function freeCoinClaimedText() {
    return L({ 'zh-TW': '今日已領 +5 金幣 ', 'zh-CN': '今日已领 +5 金币 ', en: 'Claimed +5 Coins today ', ja: '本日 +5 コイン受取済み ', ko: '오늘 +5 코인 받음 ' });
  }
  var SHOP_DRAW_WATCHES = 5;
  var SHOP_DRAW_MAX_SPINS = 5;
  var SHOP_DRAW_POOL = [
    { id: 'unlimited_30m', w: 38 },
    { id: 'coins_30', w: 18 },
    { id: 'slot', w: 11 },
    { id: 'shuffle', w: 11 },
    { id: 'ret', w: 11 },
    { id: 'vac', w: 11 }
  ];
  function syncShopDraw() {
    var key = adDayKey();
    if (lobby.shopAdDrawDate !== key) {
      lobby.shopAdDrawDate = key;
      lobby.shopAdWatchProgress = 0;
      lobby.shopAdSpinsToday = 0;
      write(lobby);
    }
    lobby.shopAdWatchProgress = Math.max(0, Math.min(SHOP_DRAW_WATCHES, Math.floor(Number(lobby.shopAdWatchProgress) || 0)));
    lobby.shopAdSpinsToday = Math.max(0, Math.min(SHOP_DRAW_MAX_SPINS, Math.floor(Number(lobby.shopAdSpinsToday) || 0)));
  }
  function rollShopDrawPrize() {
    var total = SHOP_DRAW_POOL.reduce(function (a, p) { return a + p.w; }, 0);
    var r = Math.random() * total;
    for (var i = 0; i < SHOP_DRAW_POOL.length; i++) {
      r -= SHOP_DRAW_POOL[i].w;
      if (r < 0) return SHOP_DRAW_POOL[i].id;
    }
    return SHOP_DRAW_POOL[SHOP_DRAW_POOL.length - 1].id;
  }
  function shopDrawPrizeInfo(id) {
    var files = { slot: 'slot', shuffle: 'shuffle', ret: 'pickup', vac: 'vacuum' };
    if (id === 'unlimited_30m') return { icon: infHeartHtml(40), label: L({ 'zh-TW': '30 分鐘無限愛心', 'zh-CN': '30 分钟无限爱心', en: '30 min Unlimited Hearts', ja: '30分ハート無限', ko: '30분 무한 하트' }) };
    if (id === 'coins_30') return { icon: goldCoinSvg(64), label: L({ 'zh-TW': '+30 金幣', 'zh-CN': '+30 金币', en: '+30 Coins', ja: '+30 コイン', ko: '+30 코인' }) };
    var names = {
      slot: L({ 'zh-TW': '擴充槽 ×1', 'zh-CN': '扩充槽 ×1', en: 'Extra Slot ×1', ja: 'スロット追加 ×1', ko: '슬롯 추가 ×1' }),
      shuffle: L({ 'zh-TW': '洗牌 ×1', 'zh-CN': '洗牌 ×1', en: 'Shuffle ×1', ja: 'シャッフル ×1', ko: '셔플 ×1' }),
      ret: L({ 'zh-TW': '撿回 ×1', 'zh-CN': '捡回 ×1', en: 'Pick Up ×1', ja: 'ピックアップ ×1', ko: '되돌리기 ×1' }),
      vac: L({ 'zh-TW': '同色消除 ×1', 'zh-CN': '同色消除 ×1', en: 'Clear Color ×1', ja: '同色消し ×1', ko: '같은색 제거 ×1' })
    };
    return { icon: '<img src="assets/boosters/' + files[id] + '.png" alt="">', label: names[id] || '' };
  }
  function grantShopDrawPrize(id) {
    if (id === 'unlimited_30m') grantUnlimitedMinutes(30);
    else if (id === 'coins_30') { if (root.Economy) Economy.grantBonus(30); }
    else addBoost(id, 1);
  }
  function shopAdDrawHtml() {
    syncShopDraw();
    var prog = lobby.shopAdWatchProgress, spins = lobby.shopAdSpinsToday;
    var title = L({ 'zh-TW': '每日看影片抽獎', 'zh-CN': '每日看视频抽奖', en: 'Daily Video Lucky Draw', ja: '毎日動画ガチャ', ko: '일일 영상 럭키 뽑기' });
    var spinsBadge = L({ 'zh-TW': '今日抽獎 ', 'zh-CN': '今日抽奖 ', en: 'Draws today ', ja: '本日の抽選 ', ko: '오늘 뽑기 ' }) + spins + ' / 5';
    var progLabel = L({ 'zh-TW': '看影片進度 ', 'zh-CN': '看视频进度 ', en: 'Video progress ', ja: '動画の進行 ', ko: '영상 진행 ' }) + prog + ' / 5';
    var rule = L({ 'zh-TW': '看 5 次影片可抽 1 次，每天最多 5 次抽獎（模擬）', 'zh-CN': '看 5 次视频可抽 1 次，每天最多 5 次抽奖（模拟）', en: 'Watch 5 videos for 1 draw, up to 5 draws a day (simulated)', ja: '動画5回で1回抽選、1日最大5回（模擬）', ko: '영상 5회 시청 시 1회 뽑기, 하루 최대 5회 (모의)' });
    var btn, cls = '';
    if (spins >= SHOP_DRAW_MAX_SPINS) {
      btn = L({ 'zh-TW': '今日 5 次抽獎已用完', 'zh-CN': '今日 5 次抽奖已用完', en: 'All 5 draws used today', ja: '本日の抽選5回を使い切りました', ko: '오늘 뽑기 5회를 모두 사용했어요' });
      cls = ' is-done';
    } else if (prog >= SHOP_DRAW_WATCHES) {
      btn = L({ 'zh-TW': '抽獎！（剩 ', 'zh-CN': '抽奖！（剩 ', en: 'Draw! (', ja: '抽選！（残り ', ko: '뽑기! (남은 ' }) + (SHOP_DRAW_MAX_SPINS - spins) + L({ 'zh-TW': ' 次）', 'zh-CN': ' 次）', en: ' left)', ja: ' 回）', ko: ' 회)' });
      cls = ' is-ready';
    } else {
      btn = '' + L({ 'zh-TW': '看影片集點', 'zh-CN': '看视频集点', en: 'Watch video', ja: '動画を見てポイント', ko: '영상 보고 포인트' }) + ' (' + prog + '/5) · ' + L({ 'zh-TW': '模擬', 'zh-CN': '模拟', en: 'Sim', ja: '模擬', ko: '모의' });
    }
    var segs = '';
    for (var i = 0; i < 5; i++) segs += '<i class="' + (i < prog ? 'is-on' : '') + '"></i>';
    var preview = ['unlimited_30m', 'coins_30', 'slot', 'shuffle', 'ret', 'vac'].map(function (id) {
      var info = shopDrawPrizeInfo(id);
      var pct = { unlimited_30m: '38%', coins_30: '18%' }[id] || '11%';
      var qty = id === 'unlimited_30m' ? '30m' : (id === 'coins_30' ? '+30' : '×1');
      return '<span class="ham-draw-prize is-' + id + '"><span class="ham-draw-prize-ico">' + info.icon + '</span><b class="ham-draw-qty">' + qty + '</b><em>' + pct + '</em></span>';
    }).join('');
    return '<div class="ham-draw" id="ham-draw">' +
      '<div class="ham-draw-head"><b class="ham-draw-title">' + title + '</b><span class="ham-draw-badge" id="ham-draw-badge">' + spinsBadge + '</span></div>' +
      '<p class="ham-draw-rule">' + rule + '</p>' +
      '<div class="ham-draw-preview">' + preview + '</div>' +
      '<div class="ham-draw-prog-label">' + progLabel + '</div>' +
      '<div class="ham-draw-bar" role="progressbar" aria-valuemin="0" aria-valuemax="5" aria-valuenow="' + prog + '">' + segs + '</div>' +
      '<button type="button" class="ham-draw-btn' + cls + '" id="ham-draw-btn"' + (spins >= SHOP_DRAW_MAX_SPINS ? ' disabled' : '') + '>' + btn + '</button>' +
    '</div>';
  }
  function bindShopAdDraw() {
    var btn = document.getElementById('ham-draw-btn');
    if (!btn) return;
    btn.onclick = function () {
      if (btn.disabled) return;
      syncShopDraw();
      if (lobby.shopAdSpinsToday >= SHOP_DRAW_MAX_SPINS) { openShop(); return; }
      if (lobby.shopAdWatchProgress < SHOP_DRAW_WATCHES) {
        if (isOffline()) { showLobbyToast(offlineLockText()); return; }
        if (window.Ads && typeof Ads.showRewarded === 'function') {
          Ads.showRewarded({
            placement: 'shop-lucky-draw',
            onReward: function () {
              syncShopDraw();
              if (lobby.shopAdSpinsToday < SHOP_DRAW_MAX_SPINS && lobby.shopAdWatchProgress < SHOP_DRAW_WATCHES) {
                lobby.shopAdWatchProgress += 1;
                write(lobby);
              }
              openShop();
            },
            onDismiss: function () {
              showLobbyToast(L({ 'zh-TW': '看完影片才能集點喔！', 'zh-CN': '看完视频才能集点哦！', en: 'Finish the video to earn a stamp!', ja: '動画を最後まで見るとスタンプ獲得！', ko: '영상을 끝까지 봐야 스탬프를 받아요!' }));
            },
            onUnavailable: function () {
              showLobbyToast(L({ 'zh-TW': '目前暫無影片，請稍後再試', 'zh-CN': '目前暂无视频，请稍后再试', en: 'No video right now, try again soon.', ja: '現在動画がありません。少し待ってね。', ko: '지금은 영상이 없어요. 잠시 후 다시 시도해 주세요.' }));
            }
          });
        } else {
          showLobbyToast(L({ 'zh-TW': '目前暫無影片，請稍後再試', 'zh-CN': '目前暂无视频，请稍后再试', en: 'No video right now, try again soon.', ja: '現在動画がありません。少し待ってね。', ko: '지금은 영상이 없어요. 잠시 후 다시 시도해 주세요.' }));
        }
        return;
      }
      lobby.shopAdWatchProgress = 0;
      lobby.shopAdSpinsToday += 1;
      var prize = rollShopDrawPrize();
      grantShopDrawPrize(prize);
      lobby.shopAdLastPrize = prize;
      write(lobby);
      openShop();
      showShopDrawGacha(prize);
    };
  }
  function showShopDrawGacha(prizeId) {
    var old = document.getElementById('ham-gacha');
    if (old) old.remove();
    var info = shopDrawPrizeInfo(prizeId);
    var conf = '';
    var cols = ['#FF5E8A', '#FFD23F', '#4CD97B', '#4DB8FF', '#B57BFF', '#FF9A3C'];
    for (var i = 0; i < 28; i++) {
      conf += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + cols[i % cols.length] + ';animation-delay:' + (Math.random() * 0.6).toFixed(2) + 's;transform:rotate(' + Math.floor(Math.random() * 360) + 'deg)"></i>';
    }
    var title = L({ 'zh-TW': '每日看影片抽獎', 'zh-CN': '每日看视频抽奖', en: 'Daily Video Lucky Draw', ja: '毎日動画ガチャ', ko: '일일 영상 럭키 뽑기' });
    var hint = L({ 'zh-TW': '點一下寶箱開獎！', 'zh-CN': '点一下宝箱开奖！', en: 'Tap the chest to reveal!', ja: '宝箱をタップして開封！', ko: '상자를 눌러 열어보세요!' });
    var okTxt = L({ 'zh-TW': '收下獎勵', 'zh-CN': '收下奖励', en: 'Collect', ja: '受け取る', ko: '받기' });
    var ov = document.createElement('div');
    ov.id = 'ham-gacha';
    ov.className = 'ham-gacha is-shop-draw';
    ov.setAttribute('data-prize', prizeId);
    ov.innerHTML =
      '<div class="ham-gacha-rays" aria-hidden="true"></div>' +
      '<div class="ham-gacha-confetti" aria-hidden="true">' + conf + '</div>' +
      '<div class="ham-gacha-flash" aria-hidden="true"></div>' +
      '<div class="ham-gacha-stage">' +
        '<div class="ham-gacha-title">' + title + '</div>' +
        '<button type="button" class="ham-gacha-chest" id="ham-gacha-chest" aria-label="' + hint + '">' +
          '<span class="ham-chest-glow3d is-big"><img class="ham-chest-3d-img" src="assets/icons/chest_gold_brown_3d.webp?v=25.11.12-cb9b3a6" alt="" draggable="false"></span>' +
        '</button>' +
        '<div class="ham-gacha-hint" id="ham-gacha-hint">' + hint + '</div>' +
        '<div class="ham-gacha-prize" id="ham-gacha-prize" hidden><span class="ham-gacha-prize-ico">' + info.icon + '</span><b>' + info.label + '</b></div>' +
        '<button type="button" class="ham-gacha-ok" id="ham-gacha-ok" hidden>' + okTxt + '</button>' +
      '</div>';
    document.body.appendChild(ov);
    function reveal() {
      if (ov.classList.contains('is-open')) return;
      ov.classList.add('is-open');
      var p = document.getElementById('ham-gacha-prize');
      var ok = document.getElementById('ham-gacha-ok');
      var h = document.getElementById('ham-gacha-hint');
      if (p) p.hidden = false;
      if (ok) ok.hidden = false;
      if (h) h.hidden = true;
    }
    document.getElementById('ham-gacha-chest').onclick = reveal;
    document.getElementById('ham-gacha-ok').onclick = function () { ov.remove(); openShop(); };
    setTimeout(reveal, 900);
  }

  function addBoost(id, n) {
    var progress = saveProgress();
    if (!progress.boostInv) { progress.boostInv = { slot: 2, shuffle: 2, ret: 2, vac: 2 }; progress.boostStarterV2 = true; }
    progress.boostInv[id] = (progress.boostInv[id] || 0) + (n || 1);
    if (root.Progress) Progress.save('hamster', progress);
    writeMeta(progress);
  }
  function openToolPreview(tid, name, cost, file) {
    var old = document.getElementById('ham-buy-preview');
    if (old) old.remove();
    var price = goldCoinSvg(26) + ' ' + cost;
    var ov = document.createElement('div');
    ov.id = 'ham-buy-preview';
    ov.className = 'ham-buy-preview';
    ov.innerHTML = '<div class="ham-buy-card" role="dialog" aria-modal="true">' +
      '<button type="button" class="ham-buy-x" id="ham-buy-x" aria-label="' + t('close') + '">✕</button>' +
      '<div class="ham-buy-art"><img src="assets/boosters/' + file + '.png" alt=""></div>' +
      '<div class="ham-buy-name">' + esc(name) + '</div>' +
      '<div class="ham-buy-price">' + price + '</div>' +
      '<div class="ham-buy-acts"><button type="button" class="ham-buy-btn is-buy" id="ham-buy-yes"><span>' + L({ 'zh-TW': '購買', 'zh-CN': '购买', en: 'Buy', ja: '購入', ko: '구매' }) + '</span><span class="ham-buy-btn-price">' + price + '</span></button></div>' +
      '</div>';
    document.body.appendChild(ov);
    document.getElementById('ham-buy-x').onclick = function () { ov.remove(); };
    ov.addEventListener('click', function (e) { if (e.target === ov) ov.remove(); });
    document.getElementById('ham-buy-yes').onclick = function () { ov.remove(); buyTool(tid, cost); };
  }
  function buyTool(id, cost) {
    if (!root.Economy || !Economy.canSpend(cost)) { modal(t('shopTitle'), '<p>' + t('coins') + '</p>'); return; }
    Economy.spend(cost);
    addBoost(id, 1);
    modal(t('shopTitle'), '<p>' + t('bought') + '</p>', [{ label: t('close'), primary: true, onClick: function () { renderHome('shop'); } }]);
  }
  function watchBoostAd(id) {
    if (!root.Ads) return;
    rewardedAd({
      placement: 'hamster-shop',
      onReward: function () {
        if (root.Economy) Economy.noteRewarded('hamster-shop');
        addBoost(id, 1);
        openShop();
      },
      onCapped: function () {
        modal(t('shopTitle'), '<p>' + t('adCapDone') + '</p>', [{ label: t('close'), primary: true, onClick: openShop }]);
      }
    });
  }

  /* ===== v21: Monthly Cheese Ranks season + Top-3 giveaway ===== */
  function monthKeyLocal(d) {
    d = d || new Date();
    var m = d.getMonth() + 1;
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m;
  }
  function monthSeedScore() {
    var done = 0;
    try { done = Object.keys(saveProgress().done || {}).length; } catch (e) {}
    return Math.max(0, Math.floor((lobby.seasonPoints || 0) + done * 20 + (lobby.decor || 0) * 10));
  }
  /* ===== v25.10.0: AAA Tiered Competitive Pacing for Monthly Cheese Leaderboard ===== */
  function monthBots(monthKey, dayFrac, playerScore) {
    var seed = 0;
    String(monthKey).split('').forEach(function (ch) { seed = (seed * 31 + ch.charCodeAt(0)) % 9973; });
    var names = [
      '奶油泡芙', 'Mochi', '焦糖布丁', '草莓塔', '抹茶捲', 'Butter', '蜂蜜鬆餅', '藍莓馬芬', 'Nori',
      '可可餅乾', '香草奶昔', '檸檬塔', 'Peanut', '肉桂捲', '楓糖鬆餅', '榛果拿鐵', 'Cookie', '櫻花糰子',
      '芒果慕斯', '栗子蒙布朗', 'Biscuit', '黑糖麻糬', '杏仁可頌', '莓果司康', 'Toffee', '牛奶糖',
      '開心果', '提拉米蘇', 'Waffle', '紅豆麵包', '伯爵紅茶', '蘋果派', 'Custard', '葡萄柚',
      '巧克力球', '椰子布丁', 'Pretzel', '香蕉蛋糕', '薰衣草', '起司蛋糕', 'Muffin', '鳳梨酥',
      '抹茶拿鐵', '焦糖瑪奇朵', 'Pudding', '草莓牛奶', '核桃派', '藍莓優格', 'Croissant'
    ];
    var frac = Math.max(0.04, Math.min(1, Number(dayFrac) || 0.1));
    var out = [];
    for (var i = 0; i < 49; i++) {
      var h = (seed * (i + 3) * 7 + i * 131) % 997;
      var dailyVar = ((h % 19) - 9) * 6; // realistic daily variance
      var endMonthTarget;
      if (i < 3) {
        // Ranks 1-3 (Grand Prizes): sustained high-intensity play (~2600-3450 pts by month end)
        endMonthTarget = 3420 - i * 340 + (h % 90);
      } else if (i < 10) {
        // Ranks 4-10 (Mid-tier Sweet-Spot Rewards): consistent moderate play (~1150-2250 pts)
        endMonthTarget = 2220 - (i - 3) * 155 + (h % 65);
      } else {
        // Ranks 11-49: natural casual curve down to ~80 pts
        endMonthTarget = Math.round(1080 * Math.pow(1 - (i - 10) / 42, 1.45)) + (h % 40);
      }
      // Smooth elapsed-day scaling with small day-1 floor so Top 3 are never trivially free on Day 1
      var floor = i < 3 ? (160 - i * 25) : (i < 10 ? 70 : 10);
      var sc = Math.max(floor, Math.round(floor + (endMonthTarget - floor) * Math.pow(frac, 0.92) + dailyVar * frac));
      var streak = i < 3 ? (5 + (h % 10)) : (i < 10 ? (2 + (h % 6)) : ((h % 5 === 0) ? 2 : h % 2));
      out.push([names[i], sc, streak, false]);
    }
    // Near-reward-line chasing tension: keep 2 mid-bracket rivals within +60..+160 pts (2-4 levels!) of player
    if (typeof playerScore === 'number' && playerScore > 0) {
      var pSc = Math.floor(playerScore);
      var nudged = 0;
      for (var j = 9; j >= 3 && nudged < 2; j--) {
        var gap = out[j][1] - pSc;
        if (gap > 200 && gap < 520) {
          out[j][1] = pSc + (nudged === 0 ? 70 : 140);
          nudged++;
        }
      }
    }
    return out;
  }
  function monthDayFrac(d) {
    d = d || new Date();
    var days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    return Math.min(1, ((d.getDate() - 1) + (d.getHours() * 60 + d.getMinutes()) / 1440) / days + 1 / days);
  }
  function monthRankOf(score, monthKey, dayFrac) {
    var better = monthBots(monthKey, dayFrac).filter(function (b) { return b[1] > score; }).length;
    return better + 1;
  }
  // Single source of truth for Monthly Leaderboard grants & displayed descriptions
  var MONTHLY_RANK_REWARDS = {
    1: { coins: 900, mins: 0,  boosts: { slot: 3, shuffle: 3, ret: 3, vac: 3 } },
    2: { coins: 300, mins: 0,  boosts: { slot: 1, shuffle: 1, ret: 1 } },
    3: { coins: 100, mins: 0,  boosts: { slot: 1, shuffle: 1, ret: 1, vac: 1 } },
    4: { coins: 50,  mins: 10, boosts: {} }
  };
  function monthlyRewardFor(rank) {
    if (rank === 1) return MONTHLY_RANK_REWARDS[1];
    if (rank === 2) return MONTHLY_RANK_REWARDS[2];
    if (rank === 3) return MONTHLY_RANK_REWARDS[3];
    if (rank >= 4 && rank <= 10) return MONTHLY_RANK_REWARDS[4];
    return null;
  }
  function grantMonthlyPrize(rank) {
    var rw = monthlyRewardFor(rank);
    if (!rw) return;
    if (rw.coins && root.Economy) Economy.grantBonus(rw.coins);
    if (rw.mins) grantUnlimitedMinutes(rw.mins);
    if (rw.boosts && Object.keys(rw.boosts).length) grantPackBoosts(rw.boosts);
  }
  function monthlyPrizeName(rank) {
    if (rank === 1) return t('packBig');
    if (rank === 2) return t('packSmall');
    if (rank === 3) return L({ 'zh-TW': '道具體驗包', 'zh-CN': '道具体验包', en: 'Booster Trial Pack', ja: 'アイテムお試しパック', ko: '부스터 체험 팩' });
    return L({ 'zh-TW': '前 10 名甜頭獎勵', 'zh-CN': '前 10 名甜头奖励', en: 'Top 10 Sweet Reward', ja: 'TOP10 ボーナス', ko: 'TOP 10 스위트 보상' });
  }
  function settleMonthlyRank() {
    var cur = monthKeyLocal();
    if (!lobby.monthlyRankMonth) {
      lobby.monthlyRankMonth = cur;
      lobby.monthlyRankScore = monthSeedScore();
      write(lobby);
      return null;
    }
    if (lobby.monthlyRankMonth === cur) return null;
    var prev = lobby.monthlyRankMonth;
    var score = Math.max(0, Math.floor(Number(lobby.monthlyRankScore) || 0));
    var rank = monthRankOf(score, prev, 1);
    lobby.monthlyRankMonth = cur;
    lobby.monthlyRankScore = 0;
    lobby.monthlyRankLastResult = { month: prev, rank: rank, score: score };
    if (rank <= 10) {
      grantMonthlyPrize(rank);
      lobby.monthlyRankNotice = { month: prev, rank: rank };
    }
    write(lobby);
    return lobby.monthlyRankLastResult;
  }
  function showMonthlyNotice(n) {
    if (deferUntilInviteToast('monthly', function () { showMonthlyNotice(n); })) return;
    var old = document.getElementById('ham-month-claim');
    if (old) old.remove();
    var el = document.createElement('div');
    el.id = 'ham-month-claim';
    el.className = 'ham-month-claim';
    el.innerHTML = '<div class="ham-month-claim-card"><div class="ham-month-claim-rays" aria-hidden="true"></div><p>' + monthlyNoticeText(n) + '</p><button type="button" class="ham-month-claim-ok">' + t('close') + '</button></div>';
    document.body.appendChild(el);
    el.querySelector('.ham-month-claim-ok').onclick = function () { el.remove(); };
  }
  function monthlyNoticeText(n) {
    var medal = n.rank === 1 ? '' : n.rank === 2 ? '' : '';
    return medal + ' ' + L({
      'zh-TW': '上月起司月度排行第 ' + n.rank + ' 名！' + monthlyPrizeName(n.rank) + ' 已免費送達（模擬）',
      'zh-CN': '上月起司月度排行第 ' + n.rank + ' 名！' + monthlyPrizeName(n.rank) + ' 已免费送达（模拟）',
      en: 'You finished #' + n.rank + ' in last month\'s Cheese Ranks! ' + monthlyPrizeName(n.rank) + ' delivered free (simulated)',
      ja: '先月の月間チーズランキング ' + n.rank + ' 位！' + monthlyPrizeName(n.rank) + ' を無料でお届け（模擬）',
      ko: '지난달 월간 치즈 랭킹 ' + n.rank + '위! ' + monthlyPrizeName(n.rank) + ' 무료 지급 완료 (모의)'
    });
  }
  function monthCountdownText() {
    var now = new Date();
    var end = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0, 0);
    var ms = Math.max(0, end.getTime() - now.getTime());
    var s = Math.floor(ms / 1000);
    var d = Math.floor(s / 86400);
    function z(n) { return (n < 10 ? '0' : '') + n; }
    var hms = z(Math.floor((s % 86400) / 3600)) + ':' + z(Math.floor((s % 3600) / 60)) + ':' + z(s % 60);
    return L({
      'zh-TW': '本月剩 ' + d + ' 天 ' + hms,
      'zh-CN': '本月剩 ' + d + ' 天 ' + hms,
      en: d + 'd ' + hms + ' left',
      ja: '今月あと ' + d + ' 日 ' + hms,
      ko: '이번 달 ' + d + '일 ' + hms + ' 남음'
    });
  }
  function monthMergedPillText() {
    var now = new Date();
    var y = now.getFullYear(), m = now.getMonth() + 1;
    var end = new Date(y, m, 1, 0, 0, 0, 0);
    var s = Math.floor(Math.max(0, end.getTime() - now.getTime()) / 1000);
    var d = Math.floor(s / 86400);
    function z(n) { return (n < 10 ? '0' : '') + n; }
    var hms = z(Math.floor((s % 86400) / 3600)) + ':' + z(Math.floor((s % 3600) / 60)) + ':' + z(s % 60);
    var enM = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1];
    return L({
      'zh-TW': y + '年' + m + '月 · 剩 ' + d + '天 ' + hms,
      'zh-CN': y + '年' + m + '月 · 剩 ' + d + '天 ' + hms,
      en: enM + ' ' + y + ' · ' + d + 'd ' + hms + ' left',
      ja: y + '年' + m + '月 · あと ' + d + '日 ' + hms,
      ko: y + '년 ' + m + '월 · ' + d + '일 ' + hms + ' 남음'
    });
  }
  function monthLabelText() {
    var now = new Date();
    var y = now.getFullYear(), m = now.getMonth() + 1;
    var en = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1];
    return L({
      'zh-TW': y + ' 年 ' + m + ' 月賽季',
      'zh-CN': y + ' 年 ' + m + ' 月赛季',
      en: en + ' ' + y + ' Season',
      ja: y + '年' + m + '月シーズン',
      ko: y + '년 ' + m + '월 시즌'
    });
  }
  function monthlyPrizeGuideHtml() {
    var title = L({ 'zh-TW': '每月大放送獎勵說明', 'zh-CN': '每月大放送奖励说明', en: 'Monthly Giveaway Prize Guide', ja: '毎月プレゼント報酬ガイド', ko: '매월 대방출 보상 안내' });
    var free = L({ 'zh-TW': '免費送', 'zh-CN': '免费送', en: 'FREE', ja: '無料プレゼント', ko: '무료 증정' });
    var value = L({ 'zh-TW': '價值 ', 'zh-CN': '价值 ', en: 'Worth ', ja: '価値 ', ko: '가치 ' });
    var packs = [
      { rank: 1, medal: '', art: 'big', price: '$9.99', tone: 'is-gold',
        name: t('packBig'),
        desc: L({ 'zh-TW': '900 金幣＋4 種道具各 3 顆', 'zh-CN': '900 金币＋4 种道具各 3 颗', en: '900 coins + 3 of each of the 4 boosters', ja: '900コイン＋4種アイテム各3個', ko: '900 코인 + 부스터 4종 각 3개' }) },
      { rank: 2, medal: '', art: 'small', price: '$4.99', tone: 'is-silver',
        name: t('packSmall'),
        desc: L({ 'zh-TW': '300 金幣＋擴充槽／洗牌／撿回各 1 顆', 'zh-CN': '300 金币＋扩充槽／洗牌／捡回各 1 颗', en: '300 coins + 1 Extra Slot, Shuffle & Pick Up', ja: '300コイン＋スロット追加・シャッフル・ピックアップ各1個', ko: '300 코인 + 슬롯 추가·셔플·되돌리기 각 1개' }) },
      { rank: 3, medal: '', art: 'trial', price: '$1.99', tone: 'is-bronze',
        name: monthlyPrizeName(3),
        desc: L({ 'zh-TW': '100 金幣＋4 種道具各 1 顆', 'zh-CN': '100 金币＋4 种道具各 1 颗', en: '100 coins + 1 of each of the 4 boosters', ja: '100コイン＋4種アイテム各1個', ko: '100 코인 + 부스터 4종 각 1개' }) },
      { rank: '4–10', medal: '', art: 'trial', price: 'FREE', tone: 'is-sweet',
        name: monthlyPrizeName(4),
        desc: L({ 'zh-TW': '50 金幣＋10 分鐘無限愛心', 'zh-CN': '50 金币＋10 分钟无限爱心', en: '50 coins + 10m Unlimited Hearts', ja: '50コイン＋10分無限ハート', ko: '50 코인 + 10분 무한 하트' }) }
    ];
    var place = function (n) {
      return L({ 'zh-TW': '第 ' + n + ' 名', 'zh-CN': '第 ' + n + ' 名', en: '#' + n, ja: n + ' 位', ko: n + '위' });
    };
    var rule = L({
      'zh-TW': '每月 1 號重置賽季，月底結算！',
      'zh-CN': '每月 1 号重置赛季，月底结算！',
      en: 'Resets on the 1st, settles at month end!',
      ja: '毎月1日リセット、月末結算！',
      ko: '매월 1일 초기화, 월말 결산!'
    });
    return '<section class="ham-month-guide" id="ham-month-guide">' +
      '<div class="ham-month-guide-title">' + title + '</div>' +
      '<div class="ham-month-prizes">' + packs.map(function (p) {
        return '<div class="ham-month-prize ' + p.tone + '">' +
          '<div class="ham-month-prize-art ham-art" aria-hidden="true">' + shopArtSvg(p.art) + '</div>' +
          '<div class="ham-month-prize-info">' +
            '<b class="ham-month-prize-rank">' + p.medal + ' ' + place(p.rank) + ' — ' + p.name + '</b>' +
            '<span class="ham-month-prize-desc">' + p.desc + '</span>' +
          '</div>' +
          '<span class="ham-month-prize-tag"><small>' + value + '</small><b>' + p.price + '</b><em>' + free + '</em></span>' +
        '</div>';
      }).join('') + '</div>' +
      '<p class="ham-month-rule">' + rule + '</p>' +
    '</section>';
  }

  function openRanks() {
    lobby = read();
    settleMonthlyRank();
    var notice = lobby.monthlyRankNotice || null;
    var myScore = Math.max(0, Math.floor(Number(lobby.monthlyRankScore) || 0));
    var rows = monthBots(lobby.monthlyRankMonth, monthDayFrac(), myScore).concat([[lobby.nick, myScore, (root.Economy && Economy.getState().winStreak) || 0, true]]);
    rows.sort(function (a, b) { return b[1] - a[1] || (b[3] ? 1 : 0) - (a[3] ? 1 : 0); });
    var myRank = 1;
    rows.forEach(function (row, i) { if (row[3]) myRank = i + 1; });
    var medals = rows.map(function (row, i) { return String(i + 1); });
    var giftLbl = L({ 'zh-TW': '看禮物', 'zh-CN': '看礼物', en: 'Prizes', ja: '賞品を見る', ko: '보상 보기' });
    var html = '<div class="ham-month-top is-centered-stack">' +
        '<button type="button" class="ham-month-gift-btn is-big-center" id="ham-month-gift-btn" aria-label="' + giftLbl + '">' +
          '<img class="ham-month-gift-img" src="assets/items/ui_gift_3d.webp?v=25.11.12-cb9b3a6" alt="" draggable="false">' +
          '<span class="ham-month-gift-lbl">' + giftLbl + '</span>' +
        '</button>' +
        '<span class="ham-month-merged-pill" id="ham-month-count">' + monthMergedPillText() + '</span>' +
      '</div>' +
      (notice ? '<div class="ham-month-notice">' + monthlyNoticeText(notice) + '</div>' : '') +
      '<div class="ham-rank-list">' + rows.map(function (row, i) {
      var me = !!row[3];
      var tier = i === 0 ? ' is-gold' : i === 1 ? ' is-silver' : i === 2 ? ' is-bronze' : '';
      return '<div class="ham-rank-row' + tier + (me ? ' is-me' : '') + '">' +
        '<span class="ham-rank-medal">' + medals[i] + '</span>' +
        '<span class="ham-rank-ava">' + (me ? renderLivePlayerAvatarHtml() : '<img src="' + rowAvatarSrc(me, row[0], i) + '" alt="">') + '</span>' +
        '<b class="ham-rank-name">' + esc(row[0]) + '</b>' +
        '<em class="ham-rank-score">' + row[1] + '</em>' +
      '</div>';
    }).join('') + '</div>' +
    monthlyPrizeGuideHtml();
    if (notice) { lobby.monthlyRankNotice = null; write(lobby); }
    modal(t('ranksTitle'), html, [
      { label: t('close'), primary: true, onClick: function () { renderHome('home'); } }
    ]);
    var pop = document.querySelector('#ham-home-modal .ham-pop');
    if (pop) pop.classList.add('is-month-ranks');
    var gBtn = document.getElementById('ham-month-gift-btn');
    if (gBtn && pop) {
      gBtn.onclick = function (ev) {
        ev.preventDefault(); ev.stopPropagation();
        var target = pop.querySelector('#ham-month-guide');
        if (target) {
          var scrollBox = pop.querySelector('.ham-pop-scroll');
          if (scrollBox) {
            var tr = target.getBoundingClientRect();
            var sr = scrollBox.getBoundingClientRect();
            scrollBox.scrollTo({ top: Math.max(0, scrollBox.scrollTop + (tr.top - sr.top) - 8), behavior: 'smooth' });
          } else {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
          target.classList.remove('is-jump-highlight');
          void target.offsetWidth;
          target.classList.add('is-jump-highlight');
        }
      };
    }
  }

  var squadTab = 'lives';
  function weekKeyLocal() {
    var d = new Date(Date.now() + 8 * 3600 * 1000);
    var day = (d.getUTCDay() + 6) % 7;
    d.setUTCDate(d.getUTCDate() - day);
    return d.getUTCFullYear() + '-' + (d.getUTCMonth() + 1) + '-' + d.getUTCDate();
  }
  function squadWeekState() {
    var wk = weekKeyLocal();
    if (lobby.squadWeek !== wk) {
      if (lobby.squadWeek) {
        lobby.squadPrevWeek = lobby.squadWeek;
        lobby.squadPrevWeekClears = Math.max(0, Number(lobby.squadWeekClears) || 0);
      }
      lobby.squadWeek = wk;
      lobby.squadWeekClears = 0;
      lobby.squadChestClaimed = {};
      write(lobby);
    }
    return Math.max(0, Number(lobby.squadWeekClears) || 0);
  }

  /* ===== v23: Bakery Squad rewards need a personal contribution of 20 clears ===== */
  var MIN_SQUAD_CONTRIB = 20;
  var SQUAD_MATE_CLEARS = [38, 34, 31, 29, 27, 24, 22, 19, 17, 14, 12];
  function sqT(key, vars) {
    var M = {
      'zh-TW': { need: '個人貢獻 {n} / 20 關（滿 20 關才可領獎）', ok: '已達領獎資格（個人貢獻 {n} 關）', chestNote: '每位成員本週至少貢獻 20 關，才能領取完整協力寶箱獎勵（不拆分）！', tourNote: '週末 48 小時 · 20 支小隊比拚隊伍過關數！個人至少貢獻 20 關才能領取完整獎勵', lock: '差 {n} 關解鎖', toast: '個人至少貢獻 20 關才能領獎，你目前 {n} / 20 關，還差 {m} 關', claim: '領取', claimed: '已領取', tourClaim: '領取錦標賽獎勵', tourNone: '本輪未進入前 5 名', tourTitle: '本輪錦標賽獎勵', tourGot: '20 隊錦標賽獎勵已送達！' },
      'zh-CN': { need: '个人贡献 {n} / 20 关（满 20 关才可领奖）', ok: '已达领奖资格（个人贡献 {n} 关）', chestNote: '每位成员本周至少贡献 20 关，才能领取完整协力宝箱奖励（不拆分）！', tourNote: '周末 48 小时 · 20 支小队比拼队伍过关数！个人至少贡献 20 关才能领取完整奖励', lock: '差 {n} 关解锁', toast: '个人至少贡献 20 关才能领奖，你目前 {n} / 20 关，还差 {m} 关', claim: '领取', claimed: '已领取', tourClaim: '领取锦标赛奖励', tourNone: '本轮未进入前 5 名', tourTitle: '本轮锦标赛奖励', tourGot: '20 队锦标赛奖励已送达！' },
      en: { need: 'Your contribution {n} / 20 levels (reach 20 to claim)', ok: 'Eligible to claim (your contribution: {n} levels)', chestNote: 'Every member who contributes at least 20 level clears gets the full team chest reward (not split)!', tourNote: 'Weekend 48 hours · 20 squads race on team clears! Contribute at least 20 levels yourself to claim the full reward', lock: '{n} more to unlock', toast: 'Contribute at least 20 levels to claim. You have {n} / 20, {m} to go', claim: 'Claim', claimed: 'Claimed', tourClaim: 'Claim tournament reward', tourNone: 'Not in the top 5 this round', tourTitle: 'Tournament reward', tourGot: '20-team tournament reward delivered!' },
      ja: { need: '個人貢献 {n} / 20 クリア（20クリアで受取可能）', ok: '受取資格あり（個人貢献 {n} クリア）', chestNote: '20クリア以上貢献したメンバー全員が、協力宝箱の報酬をまるごと受け取れます（分割なし）！', tourNote: '週末48時間 · 20チームでクリア数を競います！個人で20クリア以上貢献すると報酬を受け取れます', lock: 'あと{n}クリア', toast: '個人で20クリア以上貢献すると受け取れます。現在 {n} / 20、あと {m} クリア', claim: '受け取る', claimed: '受取済み', tourClaim: 'トーナメント報酬を受け取る', tourNone: '今回はトップ5圏外', tourTitle: '今回のトーナメント報酬', tourGot: '20チームトーナメントの報酬をお届けしました！' },
      ko: { need: '개인 기여 {n} / 20 클리어 (20클리어 달성 시 수령 가능)', ok: '보상 수령 자격 달성 (개인 기여 {n} 클리어)', chestNote: '20클리어 이상 기여한 모든 멤버가 협력 상자 보상을 전부 받아요 (나누지 않음)!', tourNote: '주말 48시간 · 20개 팀이 클리어 수로 경쟁해요! 개인적으로 20클리어 이상 기여해야 보상을 받을 수 있어요', lock: '{n}클리어 더 필요', toast: '개인적으로 20클리어 이상 기여해야 받을 수 있어요. 현재 {n} / 20, {m}클리어 남음', claim: '받기', claimed: '받음', tourClaim: '토너먼트 보상 받기', tourNone: '이번 라운드 상위 5위 밖', tourTitle: '이번 토너먼트 보상', tourGot: '20팀 토너먼트 보상이 지급되었어요!' }
    };
    var str = (M[lang()] || M['zh-TW'])[key] || M['zh-TW'][key] || '';
    if (vars) Object.keys(vars).forEach(function (k) { str = str.split('{' + k + '}').join(String(vars[k])); });
    return str;
  }
  function squadEligBadge(n, scope) {
    var ok = n >= MIN_SQUAD_CONTRIB;
    return '<div class="ham-sq-elig ' + (ok ? 'is-ok' : 'is-need') + '" data-sq-elig="' + scope + '">' +
      (ok ? sqT('ok', { n: n }) : sqT('need', { n: n })) + '</div>';
  }
  function squadNeedToast(n) {
    showLobbyToast(sqT('toast', { n: n, m: Math.max(0, MIN_SQUAD_CONTRIB - n) }));
  }
  function squadLockLabel(n) { return vIco('lock', 14) + ' ' + sqT('lock', { n: Math.max(0, MIN_SQUAD_CONTRIB - n) }); }
  function squadPad2(n) { return (n < 10 ? '0' : '') + n; }
  function squadDateKey(d) { return d.getUTCFullYear() + '-' + (d.getUTCMonth() + 1) + '-' + d.getUTCDate(); }
  function squadTourWeekend() {
    var d = new Date(Date.now() + 8 * 3600 * 1000);
    var dow = d.getUTCDay();
    var active = dow === 0 || dow === 6;
    var sat = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    if (dow === 0) sat.setUTCDate(sat.getUTCDate() - 1);
    else if (dow !== 6) sat.setUTCDate(sat.getUTCDate() - (dow + 1));
    var mon = new Date(sat); mon.setUTCDate(mon.getUTCDate() - 5);
    return { key: squadDateKey(sat), week: squadDateKey(mon), active: active, sunday: dow === 0 || !active };
  }
  function squadTourContrib(wknd) {
    var mine = squadWeekState();
    if (lobby.squadWeek === wknd.week) return mine;
    if (lobby.squadPrevWeek === wknd.week) return Math.max(0, Number(lobby.squadPrevWeekClears) || 0);
    return 0;
  }
  function squadTourRank(contrib, sunday) {
    var rnd = seededRand(2026 + (sunday ? 1 : 0));
    var scores = [];
    for (var i = 0; i < 20; i++) {
      var sc = Math.round(20 + rnd() * 160);
      if (i === 0) sc = contrib + Math.round(SQUAD_MATE_CLEARS.reduce(function (a, b) { return a + b; }, 0) * 0.6);
      scores.push({ i: i, sc: sc });
    }
    scores.sort(function (a, b) { return (b.sc - a.sc) || (a.i === 0 ? -1 : b.i === 0 ? 1 : 0); });
    for (var k = 0; k < scores.length; k++) if (scores[k].i === 0) return k + 1;
    return 20;
  }
  function squadInternalRank(contrib) {
    // Competition ranking with ties honored: players tied for 1st/2nd/3rd all get that rank's full MVP bonus
    var strictlyBetter = SQUAD_MATE_CLEARS.filter(function (c) { return c > contrib; }).length;
    return strictlyBetter + 1;
  }
  function squadMvpBoosts(contrib) {
    var rk = squadInternalRank(contrib);
    if (rk === 1) return ['vac', 'ret', 'slot'];
    if (rk === 2) return ['vac', 'ret'];
    if (rk === 3) return ['vac'];
    return [];
  }
  function squadTourPrize(rank, contrib) {
    var mvp = squadMvpBoosts(contrib);
    if (rank === 1) return { coins: 50, heart: 60, mvpBoosts: mvp };
    if (rank === 2) return { coins: 35, heart: 30, mvpBoosts: mvp };
    if (rank === 3) return { coins: 25, heart: 10, mvpBoosts: mvp };
    if (rank <= 5) return { coins: 15, heart: 5, mvpBoosts: mvp };
    return null;
  }
  function squadShieldSvg() {
    return '<svg class="ham-sq-shield" viewBox="0 0 80 88" aria-hidden="true">' +
      '<defs><linearGradient id="sqSh18" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF3A8"/><stop offset=".5" stop-color="#FFC52E"/><stop offset="1" stop-color="#F08A0A"/></linearGradient>' +
      '<radialGradient id="sqIn18" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="#FF8FB8"/><stop offset="1" stop-color="#E0245E"/></radialGradient></defs>' +
      '<path d="M40 4 L74 16 V42 C74 64 58 78 40 85 C22 78 6 64 6 42 V16 Z" fill="#B35E08"/>' +
      '<path d="M40 1 L74 13 V39 C74 61 58 75 40 82 C22 75 6 61 6 39 V13 Z" fill="url(#sqSh18)" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M40 10 L66 19 V39 C66 56 54 67 40 73 C26 67 14 56 14 39 V19 Z" fill="url(#sqIn18)"/>' +
      '<ellipse cx="40" cy="50" rx="11" ry="9" fill="#F6C48A" stroke="#8A4A1A" stroke-width="1.6"/>' +
      '<circle cx="28" cy="38" r="4.6" fill="#F6C48A" stroke="#8A4A1A" stroke-width="1.6"/>' +
      '<circle cx="36" cy="32" r="4.6" fill="#F6C48A" stroke="#8A4A1A" stroke-width="1.6"/>' +
      '<circle cx="45" cy="32" r="4.6" fill="#F6C48A" stroke="#8A4A1A" stroke-width="1.6"/>' +
      '<circle cx="52" cy="38" r="4.6" fill="#F6C48A" stroke="#8A4A1A" stroke-width="1.6"/>' +
      '<ellipse cx="40" cy="51" rx="5" ry="4" fill="#E89A62"/>' +
      '<path d="M22 16 C30 12 50 12 58 16" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7" fill="none"/>' +
      '</svg>';
  }
  function squadBoostImg(kind) {
    var file = { slot: 'slot', shuffle: 'shuffle', ret: 'pickup', vac: 'vacuum' }[kind] || 'shuffle';
    return '<img class="ham-sq-boost" src="assets/boosters/' + file + '.png" alt="">';
  }
  var AI_SQUAD_CATALOG = [
    { id: 'sq_cream', code: 'CR2027', name: '奶油烘焙小隊', emblem: 'croissant', members: 24, max: 30, weekly: 312, total: 1840, mates: ['奶油泡芙', '焦糖布丁', '草莓塔', '抹茶捲', '蜂蜜鬆餅', '藍莓馬芬', '檸檬塔', '巧克力可頌'] },
    { id: 'sq_cheese', code: 'CH8888', name: '起司星星工坊', emblem: 'cheese', members: 27, max: 30, weekly: 368, total: 2490, mates: ['起司餅乾', '黃金吐司', '海鹽貝果', '可可捲', '核桃派', '蜜桃塔', '牛奶糖', '布蕾寶'] },
    { id: 'sq_berry', code: 'BR5200', name: '草莓鬆餅社團', emblem: 'berry', members: 18, max: 30, weekly: 245, total: 1420, mates: ['草莓大福', '覆盆子派', '香草泡芙', '櫻桃可麗餅', '糖霜甜甜圈', '奶酪球', '蜜糖吐司', '花茶小倉'] },
    { id: 'sq_matcha', code: 'MT7777', name: '宇治抹茶茶屋', emblem: 'matcha', members: 21, max: 30, weekly: 284, total: 1690, mates: ['抹茶糰子', '紅豆銅鑼燒', '黑糖蕨餅', '栗子蒙布朗', '芝麻麻糬', '柚子戚風', '焙茶布丁', '白玉湯圓'] },
    { id: 'sq_royal', code: 'RY9999', name: '皇家金可頌盟', emblem: 'crown', members: 15, max: 30, weekly: 198, total: 1180, mates: ['皇家可頌', '法式千層', '馬卡龍塔', '榛果可可', '焦糖蘋果派', '香橙瑪德蓮', '蜂蜜蛋糕', '酥皮濃湯'] }
  ];
  var SQUAD_EMBLEMS = [
    { id: 'croissant', label: '金可頌', bg: 'linear-gradient(160deg,#FFD86B,#F59E0B)', color: '#78350F' },
    { id: 'cheese', label: '起司星', bg: 'linear-gradient(160deg,#FEF08A,#EAB308)', color: '#713F12' },
    { id: 'berry', label: '草莓心', bg: 'linear-gradient(160deg,#FDA4AF,#EC4899)', color: '#831843' },
    { id: 'matcha', label: '抹茶葉', bg: 'linear-gradient(160deg,#86EFAC,#16A34A)', color: '#14532D' },
    { id: 'crown', label: '小皇冠', bg: 'linear-gradient(160deg,#C4B5FD,#7C3AED)', color: '#3B0764' }
  ];
  var squadHubTab = 'join'; // 'join' | 'create'
  var squadSearchQuery = '';
  var squadCreateEmblem = 'croissant';
  var squadShowDiscovery = false;

  function squadEmblemBadgeHtml(emblemId, size) {
    var em = SQUAD_EMBLEMS.filter(function (x) { return x.id === emblemId; })[0] || SQUAD_EMBLEMS[0];
    var s = size || 38;
    var ico = emblemId === 'cheese' ? '<img src="assets/icons/cheese_star_3d.webp?v=25.11.12-cb9b3a6" alt="" draggable="false">'
      : emblemId === 'croissant' ? '<img src="assets/icons/croissant_gold_3d.webp?v=25.11.12-cb9b3a6" alt="" draggable="false">'
      : emblemId === 'berry' ? heart3dSvg('sqem' + size, true)
      : squadShieldSvg();
    return '<span class="ham-sq-emblem" style="width:' + s + 'px;height:' + s + 'px;background:' + em.bg + '">' + ico + '</span>';
  }
  function currentSquadObj() {
    if (lobby.squad && lobby.squad.name) return lobby.squad;
    return null;
  }
  function joinSquadByCatalog(cat) {
    lobby.squad = {
      id: cat.id,
      code: cat.code,
      name: cat.name,
      emblem: cat.emblem,
      members: Math.min(cat.max, cat.members + 1),
      max: cat.max,
      weekly: cat.weekly,
      total: cat.total,
      mates: cat.mates.slice(),
      isCustom: false
    };
    squadShowDiscovery = false;
    squadTab = 'lives';
    write(lobby);
    openSquad();
    showLobbyToast(L({ 'zh-TW': '已加入「' + cat.name + '」！AI 隊友熱烈歡迎你！', 'zh-CN': '已加入「' + cat.name + '」！AI 队友热烈欢迎你！', en: 'Joined ' + cat.name + '! Teammates welcome you!', ja: '「' + cat.name + '」に参加しました！', ko: '「' + cat.name + '」에 가입했어요!' }));
  }
  function createCustomSquad(name, emblem) {
    var cleanName = String(name || '').trim().slice(0, 14) || L({ 'zh-TW': '我的烘焙小隊', 'zh-CN': '我的烘焙小队', en: 'My Baking Squad', ja: 'マイベーカリー隊', ko: '나의 베이킹 팀' });
    var aiStarterMates = ['奶油泡芙', '草莓塔', '焦糖布丁', '抹茶捲', '蜂蜜鬆餅', '藍莓馬芬'];
    lobby.squad = {
      id: 'sq_custom_' + Date.now(),
      code: 'HM' + String(1000 + (Date.now() % 8999)),
      name: cleanName,
      emblem: emblem || 'croissant',
      members: 1 + aiStarterMates.length,
      max: 30,
      weekly: 148,
      total: 420,
      mates: aiStarterMates,
      isCustom: true
    };
    squadShowDiscovery = false;
    squadTab = 'lives';
    write(lobby);
    openSquad();
    showLobbyToast(L({ 'zh-TW': '已建立「' + cleanName + '」！6 位友善 AI 小倉鼠立刻加入陪你一起衝寶箱！', 'zh-CN': '已创建「' + cleanName + '」！6 位友善 AI 小仓鼠立刻加入陪你一起冲宝箱！', en: 'Created ' + cleanName + '! 6 friendly AI hamsters joined right away!', ja: '「' + cleanName + '」を結成！AI仲間6匹がすぐ参加しました！', ko: '「' + cleanName + '」 생성 완료! AI 햄스터 6마리가 바로 합류했어요!' }));
  }

  function openSquadDiscovery() {
    var host = document.getElementById('ham-home-modal');
    var q = String(squadSearchQuery || '').trim().toLowerCase();
    var filtered = AI_SQUAD_CATALOG.filter(function (sq) {
      if (!q) return true;
      return sq.name.toLowerCase().indexOf(q) >= 0 || sq.code.toLowerCase().indexOf(q) >= 0;
    });
    var joinLbl = L({ 'zh-TW': '加入小隊', 'zh-CN': '加入小队', en: 'Join Squad', ja: 'チーム参加', ko: '팀 가입' });
    var createLbl = L({ 'zh-TW': '自建小隊', 'zh-CN': '自建小队', en: 'Create Squad', ja: 'チーム作成', ko: '팀 만들기' });
    var randLbl = L({ 'zh-TW': '隨機快速加入', 'zh-CN': '随机快速加入', en: 'Quick Random Join', ja: 'ランダム参加', ko: '랜덤 빠른 가입' });
    var searchPh = L({ 'zh-TW': '搜尋隊名或代碼 (例: CR2027)', 'zh-CN': '搜索队名或代码 (例: CR2027)', en: 'Search squad name or code...', ja: 'チーム名・コード検索', ko: '팀 이름 또는 코드 검색' });

    var hubTabs = '<div class="ham-sq-hub-tabs">' +
      '<button type="button" class="ham-sq-hub-tab' + (squadHubTab === 'join' ? ' is-on' : '') + '" id="ham-sq-hub-join" data-sq-hub="join">' + joinLbl + '</button>' +
      '<button type="button" class="ham-sq-hub-tab' + (squadHubTab === 'create' ? ' is-on' : '') + '" id="ham-sq-hub-create" data-sq-hub="create">' + createLbl + '</button>' +
    '</div>';

    var body = '';
    if (squadHubTab === 'join') {
      body =
        '<div class="ham-sq-search-row">' +
          '<input type="text" class="ham-sq-search-inp" id="ham-sq-search-inp" placeholder="' + searchPh + '" value="' + esc(squadSearchQuery) + '">' +
          '<button type="button" class="ham-sq-btn is-gold" id="ham-sq-rand-btn">' + randLbl + '</button>' +
        '</div>' +
        '<div class="ham-sq-dir-list">' +
          (filtered.length ? filtered.map(function (sq) {
            return '<div class="ham-sq-dir-card">' +
              squadEmblemBadgeHtml(sq.emblem, 44) +
              '<div class="ham-sq-dir-info">' +
                '<b>' + esc(sq.name) + '</b>' +
                '<span>' + sq.members + ' / ' + sq.max + ' · ' + L({ 'zh-TW': '本週活躍 ', 'zh-CN': '本周活跃 ', en: 'Weekly ', ja: '今週 ', ko: '주간 ' }) + sq.weekly + ' · #' + sq.code + '</span>' +
              '</div>' +
              '<button type="button" class="ham-sq-btn is-green" data-sq-join-id="' + sq.id + '">' + t('joinTeam') + '</button>' +
            '</div>';
          }).join('') : '<p class="ham-sq-empty">' + L({ 'zh-TW': '找不到符合的小隊，試試別的關鍵字或自建小隊吧！', 'zh-CN': '找不到符合的小队，试试别的关键字或自建小队吧！', en: 'No matching squads found. Try another keyword or create your own!', ja: '一致するチームがありません', ko: '일치하는 팀이 없어요' }) + '</p>') +
        '</div>';
    } else {
      body =
        '<div class="ham-sq-create-box">' +
          '<label class="ham-sq-create-lbl" for="ham-sq-create-name">' + L({ 'zh-TW': '小隊名稱', 'zh-CN': '小队名称', en: 'Squad Name', ja: 'チーム名', ko: '팀 이름' }) + '</label>' +
          '<input type="text" class="ham-sq-create-inp" id="ham-sq-create-name" maxlength="14" placeholder="' + L({ 'zh-TW': '輸入可愛的烘焙隊名…', 'zh-CN': '输入可爱的烘焙队名…', en: 'Enter your bakery squad name...', ja: 'チーム名を入力…', ko: '베이킹 팀 이름 입력…' }) + '">' +
          '<div class="ham-sq-create-lbl">' + L({ 'zh-TW': '選擇原創隊徽', 'zh-CN': '选择原创队徽', en: 'Pick Bakery Emblem', ja: 'エンブレム選択', ko: '팀 엠블럼 선택' }) + '</div>' +
          '<div class="ham-sq-emblem-grid">' + SQUAD_EMBLEMS.map(function (em) {
            return '<button type="button" class="ham-sq-emblem-pick' + (squadCreateEmblem === em.id ? ' is-on' : '') + '" data-sq-emblem="' + em.id + '">' +
              squadEmblemBadgeHtml(em.id, 38) + '<span>' + em.label + '</span></button>';
          }).join('') + '</div>' +
          '<p class="ham-sq-create-hint">' + L({ 'zh-TW': '建立後將立刻有友善 AI 小倉鼠加入陪你互送愛心、一起衝協力寶箱！', 'zh-CN': '创建后将立刻有友善 AI 小仓鼠加入陪你互送爱心、一起冲协力宝箱！', en: 'Friendly AI hamster teammates join immediately to exchange hearts & unlock team chests!', ja: '作成後すぐにAIハムスター仲間が参加してハート交換＆宝箱を目指します！', ko: '생성 즉시 AI 햄스터 팀원들이 합류해 하트를 나누고 보물상자를 함께 열어요!' }) + '</p>' +
          '<button type="button" class="ham-sq-btn is-green ham-sq-wide" id="ham-sq-create-go">' + createLbl + '</button>' +
        '</div>';
    }

    var backBtn = currentSquadObj()
      ? '<button type="button" class="ham-sq-back-btn" id="ham-sq-back-cur">' + L({ 'zh-TW': '← 返回目前小隊', 'zh-CN': '← 返回当前小队', en: '← Back to Current Squad', ja: '← 現在のチームへ戻る', ko: '← 현재 팀으로 돌아가기' }) + '</button>'
      : '';
    modal(t('squadTitle'), '<div class="ham-sq is-discovery">' + backBtn + hubTabs + '<div class="ham-sq-body">' + body + '</div></div>', []);
    var pop = document.querySelector('#ham-home-modal .ham-pop');
    if (pop) pop.classList.add('is-squad18');

    var backCur = document.getElementById('ham-sq-back-cur');
    if (backCur) backCur.onclick = function () { squadShowDiscovery = false; openSquad(); };
    host.querySelectorAll('[data-sq-hub]').forEach(function (btn) {
      btn.onclick = function () { squadHubTab = btn.getAttribute('data-sq-hub'); openSquadDiscovery(); };
    });
    var inp = document.getElementById('ham-sq-search-inp');
    if (inp) {
      inp.oninput = function () {
        squadSearchQuery = inp.value;
        var pos = inp.selectionStart;
        openSquadDiscovery();
        var inp2 = document.getElementById('ham-sq-search-inp');
        if (inp2) { inp2.focus(); try { inp2.setSelectionRange(pos, pos); } catch (e) {} }
      };
    }
    var randBtn = document.getElementById('ham-sq-rand-btn');
    if (randBtn) randBtn.onclick = function () {
      var pick = AI_SQUAD_CATALOG[Math.floor(Math.random() * AI_SQUAD_CATALOG.length)];
      joinSquadByCatalog(pick);
    };
    host.querySelectorAll('[data-sq-join-id]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-sq-join-id');
        var cat = AI_SQUAD_CATALOG.filter(function (x) { return x.id === id; })[0];
        if (cat) joinSquadByCatalog(cat);
      };
    });
    host.querySelectorAll('[data-sq-emblem]').forEach(function (btn) {
      btn.onclick = function () {
        squadCreateEmblem = btn.getAttribute('data-sq-emblem');
        openSquadDiscovery();
      };
    });
    var createGo = document.getElementById('ham-sq-create-go');
    if (createGo) createGo.onclick = function () {
      var nameInp = document.getElementById('ham-sq-create-name');
      createCustomSquad(nameInp ? nameInp.value : '', squadCreateEmblem);
    };
  }

  function openSquad() {
    markSocialRead('squad');
    var host = document.getElementById('ham-home-modal');
    var sq = currentSquadObj();
    if (!sq || squadShowDiscovery) {
      openSquadDiscovery();
      return;
    }
    var myWeek = squadWeekState();
    var mates = (sq.mates && sq.mates.length) ? sq.mates : AI_SQUAD_CATALOG[0].mates;
    var mateClears = mates.map(function (_, idx) { return Math.max(10, 38 - idx * 3); });
    var teamWeek = myWeek + mateClears.reduce(function (a, b) { return a + b; }, 0);
    var teamTotalLevels = (sq.total || 1840) + myWeek;
    var tabs = [
      ['lives', L({ 'zh-TW': '互助愛心', 'zh-CN': '互助爱心', en: 'Hearts', ja: 'ハート互助', ko: '하트 나누기' })],
      ['members', L({ 'zh-TW': '成員名單', 'zh-CN': '成员名单', en: 'Members', ja: 'メンバー', ko: '팀원 목록' })],
      ['chest', L({ 'zh-TW': '協力寶箱', 'zh-CN': '协力宝箱', en: 'Team Chest', ja: '協力宝箱', ko: '협동 상자' })],
      ['tour', L({ 'zh-TW': '小隊賽', 'zh-CN': '小队赛', en: 'Tournament', ja: 'チーム戦', ko: '팀전' })]
    ];
    var tabsHtml = '<div class="ham-sq-tabs">' + tabs.map(function (tb) {
      return '<button type="button" class="ham-sq-tab is-' + tb[0] + (squadTab === tb[0] ? ' is-on' : '') + '" data-sq-tab="' + tb[0] + '">' + tb[1] + '</button>';
    }).join('') + '</div>';
    var hero = '<div class="ham-sq-hero"><div class="ham-sq-rays" aria-hidden="true"></div>' +
      '<i class="ham-sq-spark k1"></i><i class="ham-sq-spark k2"></i><i class="ham-sq-spark k3"></i><i class="ham-sq-spark k4"></i>' +
      '<div class="ham-sq-hero-emblem">' + squadEmblemBadgeHtml(sq.emblem || 'croissant', 52) + '</div>' +
      '<div class="ham-sq-hero-txt">' +
        '<b class="ham-sq-hero-title">' + esc(sq.name) + '</b>' +
        '<div class="ham-sq-hero-stats">' +
          '<span class="ham-sq-stat-pill">' + (sq.members || (mates.length + 1)) + '/' + (sq.max || 30) + ' ' + L({ 'zh-TW': '位成員', 'zh-CN': '位成员', en: 'members', ja: '名', ko: '명' }) + ' · #' + esc(sq.code || 'HM01') + '</span>' +
          '<span class="ham-sq-stat-pill is-clears">' + L({ 'zh-TW': '隊伍總過關 ', 'zh-CN': '队伍总通关 ', en: 'Team Clears ', ja: '累計 ', ko: '누적 ' }) + '<em>' + teamTotalLevels + '</em></span>' +
        '</div>' +
      '</div>' +
      '<div class="ham-sq-hero-right">' +
        '<button type="button" class="ham-sq-switch-btn" id="ham-sq-switch-btn">' + L({ 'zh-TW': '更換／退出', 'zh-CN': '更换／退出', en: 'Switch', ja: '変更/脱退', ko: '변경/탈퇴' }) + '</button>' +
        '<div class="ham-sq-hero-heart">' + heart3dSvg('sqhero', false) + '<b>' + (lobby.squadHearts || 0) + '</b></div>' +
      '</div>' +
      '</div>';
    var body = '';
    var now = Date.now();
    if (squadTab === 'lives') {
      var askAt = Number(lobby.squadAskAt) || 0;
      var cd = Math.max(0, askAt + 4 * 3600 * 1000 - now);
      var incoming = Math.max(0, Math.min(5, Number(lobby.squadIncoming) || 0));
      if (lobby.squadHelpDay !== todayKey()) { lobby.squadHelpDay = todayKey(); lobby.squadHelpCount = 0; lobby.squadHelped = {}; }
      var helpCount = Math.max(0, Number(lobby.squadHelpCount) || 0);
      var helped = lobby.squadHelped || {};
      var reqs = mates.slice(0, 5);
      body = '<div class="ham-sq-ask">' +
          '<div class="ham-sq-ask-ico">' + heart3dSvg('sqask', true) + '</div>' +
          '<div class="ham-sq-ask-txt"><b>向隊友求救</b><span class="ham-sq-ask-l1">隊友會送來愛心</span><span class="ham-sq-ask-l2 ham-nowrap-frac">已收到 <b>' + incoming + ' / 5</b></span>' +
            '<div class="ham-sq-dots">' + [0, 1, 2, 3, 4].map(function (i) { return '<i class="' + (i < incoming ? 'is-on' : '') + '"></i>'; }).join('') + '</div></div>' +
          '<button type="button" class="ham-sq-btn is-pink" id="ham-sq-ask"' + (cd > 0 || incoming >= 5 ? ' disabled' : '') + '>' + (incoming >= 5 ? '已滿 5 ' : cd > 0 ? hmsLong(cd) : '求救 ') + '</button>' +
        '</div>' +
        (incoming > 0 ? '<button type="button" class="ham-sq-btn is-green ham-sq-wide" id="ham-sq-take">領取隊友愛心  ×' + incoming + '</button>' : '') +
        '<div class="ham-sq-sub">' + '隊友求助 <em>今日已送 ' + helpCount + ' / 5 · 每次 +3 金幣</em></div>' +
        '<div class="ham-sq-feed">' + reqs.map(function (mName, mi) {
          var done = !!helped[mi];
          return '<div class="ham-sq-row' + (done ? ' is-done' : '') + '">' +
            '<span class="ham-sq-ava"><img src="' + botAvatarSrc(mName, mi) + '" alt="" style="background:' + BOT_TINTS[mi % BOT_TINTS.length] + '"></span>' +
            '<div class="ham-sq-row-txt"><b>' + esc(mName) + ' ' + botLevelBadgeHtml(mName, 'is-rank') + '</b><span>需要愛心！' + heart3dSvg('sqr' + mi, false) + '</span></div>' +
            '<button type="button" class="ham-sq-btn is-green" data-sq-help="' + mi + '"' + (done || helpCount >= 5 ? ' disabled' : '') + '>' + (done ? '已送出' : '送愛心') + '</button>' +
          '</div>';
        }).join('') + '</div>' +
        (function () {
          var photos = readSquadPhotos();
          if (!photos.length) return '';
          return '<div class="ham-sq-sub">' + L({ 'zh-TW': '小隊美照動態牆', 'zh-CN': '小队美照动态墙', en: 'Squad Cottage Photo Feed', ja: 'チームフォトウォール', ko: '팀 하우스 포토 피드' }) + ' <em>' + photos.length + '</em></div>' +
            '<div class="ham-sq-photos" id="ham-sq-photos">' + photos.slice(0, 4).map(function (p) {
              var cHtml = (p.comments || []).slice(-2).map(function (c) {
                return '<div class="ham-sq-photo-cmt"><b>' + esc(c.from) + '</b> ' + esc(c.text) + '</div>';
              }).join('');
              return '<div class="ham-sq-photo-card">' +
                '<div class="ham-sq-photo-head"><b>' + esc(p.author || playerDisplayName()) + '</b><button type="button" class="ham-sq-photo-like' + (p.likedByMe ? ' is-liked' : '') + '" data-sq-like="' + esc(p.id) + '">' + heart3dSvg('spl_' + p.id, false) + '<span>' + (Number(p.likes) || 0) + '</span></button></div>' +
                '<img class="ham-sq-photo-img" src="' + p.url + '" alt="">' +
                (p.caption ? '<div class="ham-sq-photo-cap">' + esc(p.caption) + '</div>' : '') +
                (cHtml ? '<div class="ham-sq-photo-cmts">' + cHtml + '</div>' : '') +
              '</div>';
            }).join('') + '</div>';
        })();
    } else if (squadTab === 'members') {
      var memRows = [{ name: playerDisplayName(), clears: myWeek, me: true }].concat(mates.map(function (mName, idx) {
        return { name: mName, clears: mateClears[idx] || 15, me: false, idx: idx };
      }));
      memRows.sort(function (a, b) { return b.clears - a.clears || (a.me ? -1 : 1); });
      body = '<div class="ham-sq-feed">' + memRows.map(function (m, i) {
        var lvPill = m.me ? playerLevelBadgeHtml('is-rank is-sq-lv') : botLevelBadgeHtml(m.name);
        return '<div class="ham-sq-row is-member-row' + (m.me ? ' is-me' : '') + '">' +
          '<span class="ham-sq-rank-num">' + (i + 1) + '</span>' +
          '<span class="ham-sq-ava">' + (m.me ? renderLivePlayerAvatarHtml() : '<img src="' + botAvatarSrc(m.name, m.idx || i) + '" alt="" style="background:' + BOT_TINTS[i % BOT_TINTS.length] + '">') + '</span>' +
          '<div class="ham-sq-row-txt">' +
            '<div class="ham-sq-member-top"><b class="ham-sq-member-name">' + esc(m.name) + '</b>' + lvPill + '</div>' +
            '<span class="ham-sq-member-sub">' + L({ 'zh-TW': '本週貢獻', 'zh-CN': '本周贡献', en: 'Weekly Clears', ja: '今週の貢献', ko: '주간 기여' }) + '</span>' +
          '</div>' +
          '<em class="ham-sq-member-score">' + m.clears + '</em>' +
        '</div>';
      }).join('') + '</div>';
    } else if (squadTab === 'chest') {
      var claimed = lobby.squadChestClaimed || {};
      var tiers = [
        { n: 1, goal: 200, coins: 30, prize: '30 金幣 ＋ 10m 無限愛心' },
        { n: 2, goal: 600, coins: 60, prize: '60 金幣 ＋ 10m 無限愛心 ＋ 擴充槽 ×1' },
        { n: 3, goal: 1000, coins: 100, prize: '100 金幣 ＋ 30m 無限愛心 ＋ 全套道具 ×1' }
      ];
      body = squadEligBadge(myWeek, 'chest') +
        '<div class="ham-sq-sub">本週小隊協力過關 <em>' + teamWeek + ' 關</em></div>' +
        '<div class="ham-sq-chests">' + tiers.map(function (tr) {
          var pct = Math.min(100, Math.round(teamWeek / tr.goal * 100));
          var got = !!claimed[tr.n];
          var ready = teamWeek >= tr.goal && !got;
          var elig = myWeek >= MIN_SQUAD_CONTRIB;
          return '<div class="ham-sq-chest-card' + (ready ? ' is-ready' : '') + '">' +
            '<div class="ham-sq-chest-top"><b>第 ' + tr.n + ' 階協力寶箱</b><span>' + Math.min(teamWeek, tr.goal) + ' / ' + tr.goal + '</span></div>' +
            '<div class="ham-sq-bar"><i style="width:' + pct + '%"></i></div>' +
            '<div class="ham-sq-chest-bot"><small>' + tr.prize + '</small>' +
              '<button type="button" class="ham-sq-btn ' + (got ? 'is-done' : ready && elig ? 'is-green' : 'is-lock') + '" data-sq-chest="' + tr.n + '"' + (got || !ready ? ' disabled' : '') + '>' + (got ? '已領取' : !ready ? '未達標' : !elig ? squadLockLabel(myWeek) : '領取寶箱') + '</button>' +
            '</div></div>';
        }).join('') + '</div>';
    } else {
      var wknd = squadTourWeekend();
      var contrib = squadTourContrib(wknd);
      var myRank = squadTourRank(contrib, wknd.sunday);
      var tTeams = [
        { name: sq.name, score: teamWeek, me: true },
        { name: '起司星星工坊', score: Math.max(120, teamWeek + (myRank === 1 ? -18 : 24)), me: false },
        { name: '草莓鬆餅社團', score: Math.max(110, teamWeek + (myRank <= 2 ? -35 : 14)), me: false },
        { name: '宇治抹茶茶屋', score: Math.max(95, teamWeek - 48), me: false },
        { name: '皇家金可頌盟', score: Math.max(80, teamWeek - 62), me: false }
      ];
      tTeams.sort(function (a, b) { return b.score - a.score; });
      tTeams.forEach(function (tm, idx) { tm.rank = idx + 1; });
      body = squadEligBadge(contrib, 'tour') +
        '<div class="ham-tour-list">' + tTeams.map(function (tm) {
          var medal = tm.rank === 1 ? vIco('medal1', 22) : tm.rank === 2 ? vIco('medal2', 22) : tm.rank === 3 ? vIco('medal3', 22) : String(tm.rank);
          return '<div class="ham-tour-row' + (tm.rank <= 3 ? ' is-top' + tm.rank : '') + (tm.me ? ' is-me' : '') + '">' +
            '<span class="ham-tour-rank">' + medal + '</span>' +
            '<span class="ham-sq-crest-mini">' + squadShieldSvg() + '</span>' +
            '<b class="ham-tour-name">' + esc(tm.name) + '</b>' +
            '<em class="ham-tour-score">' + tm.score + ' 關</em></div>';
        }).join('') + '</div>';
    }
    var ref = '<button type="button" class="ham-squad-ref-btn" id="ham-squad-ref-btn">' + L({ 'zh-TW': '邀請好友領大禮包', 'zh-CN': '邀请好友领大礼包', en: 'Invite Friends for Gifts', ja: '友達招待でギフト', ko: '친구 초대 선물 받기' }) + '</button>';
    modal(t('squadTitle'), '<div class="ham-sq">' + hero + tabsHtml + '<div class="ham-sq-body">' + body + '</div>' + ref + renderGiftRedeemBarHtml() + '</div>', []);
    var pop = document.querySelector('#ham-home-modal .ham-pop');
    if (pop) pop.classList.add('is-squad18');
    bindGiftRedeemBar();
    var swBtn = document.getElementById('ham-sq-switch-btn');
    if (swBtn) swBtn.onclick = function () { squadShowDiscovery = true; squadHubTab = 'join'; openSquadDiscovery(); };
    host.querySelectorAll('[data-sq-tab]').forEach(function (btn) {
      btn.onclick = function () { squadTab = btn.getAttribute('data-sq-tab'); openSquad(); };
    });
    var refBtn = document.getElementById('ham-squad-ref-btn');
    if (refBtn) refBtn.onclick = function () { openInviteFriendsModal(); };
    host.querySelectorAll('[data-sq-like]').forEach(function (lbtn) {
      lbtn.onclick = function () {
        var pid = lbtn.getAttribute('data-sq-like');
        var list = readSquadPhotos();
        var item = list.find(function (p) { return p.id === pid; });
        if (!item) return;
        item.likedByMe = !item.likedByMe;
        item.likes = Math.max(0, (Number(item.likes) || 0) + (item.likedByMe ? 1 : -1));
        writeSquadPhotos(list);
        openSquad();
      };
    });
    var ask = document.getElementById('ham-sq-ask');
    if (ask) ask.onclick = function () {
      var a = Number(lobby.squadAskAt) || 0;
      if (Date.now() < a + 4 * 3600 * 1000) return;
      lobby.squadAskAt = Date.now();
      lobby.squadIncoming = Math.min(5, (Number(lobby.squadIncoming) || 0) + 3);
      write(lobby);
      openSquad();
      showLobbyToast('已向隊友求救，收到 3 顆愛心！');
    };
    var take = document.getElementById('ham-sq-take');
    if (take) take.onclick = function () {
      var inc = Math.max(0, Math.min(5, Number(lobby.squadIncoming) || 0));
      if (!inc) return;
      lobby.squadIncoming = 0;
      write(lobby);
      addHearts(inc);
      openSquad();
      showLobbyToast('領取 ' + inc + ' 顆隊友愛心！');
    };
    host.querySelectorAll('[data-sq-help]').forEach(function (btn) {
      btn.onclick = function () {
        if (lobby.squadHelpDay !== todayKey()) { lobby.squadHelpDay = todayKey(); lobby.squadHelpCount = 0; lobby.squadHelped = {}; }
        var k = btn.getAttribute('data-sq-help');
        lobby.squadHelped = lobby.squadHelped || {};
        if (lobby.squadHelped[k] || (lobby.squadHelpCount || 0) >= 5) return;
        lobby.squadHelped[k] = true;
        lobby.squadHelpCount = (lobby.squadHelpCount || 0) + 1;
        try { if (root.HamsterAchievements) root.HamsterAchievements.event('squadHelp'); } catch (eAchSq) {} /* achievements-hook */
        lobby.squadHearts = (lobby.squadHearts || 0) + 1;
        if (root.Economy) Economy.grantBonus(3);
        write(lobby);
        openSquad();
        showLobbyToast('已送出愛心，獲得 +3 金幣！');
      };
    });
    host.querySelectorAll('[data-sq-chest]').forEach(function (btn) {
      btn.onclick = function () {
        var n = Number(btn.getAttribute('data-sq-chest'));
        var mine = squadWeekState();
        if (mine < MIN_SQUAD_CONTRIB) { squadNeedToast(mine); return; }
        lobby.squadChestClaimed = lobby.squadChestClaimed || {};
        if (lobby.squadChestClaimed[n]) return;
        var goal = n === 1 ? 200 : n === 2 ? 600 : 1000;
        if (teamWeek < goal) return;
        lobby.squadChestClaimed[n] = true;
        write(lobby);
        if (root.Economy) Economy.grantBonus(n === 1 ? 30 : n === 2 ? 60 : 100);
        if (n === 1) { grantUnlimitedMinutes(10); }
        else if (n === 2) { grantUnlimitedMinutes(10); addBoost('slot', 1); }
        else if (n === 3) { grantUnlimitedMinutes(30); grantPackBoosts({ slot: 1, shuffle: 1, ret: 1, vac: 1 }); }
        openSquad();
        showLobbyToast('協力寶箱第 ' + n + ' 階獎勵已送達！');
      };
    });
  }

  function foodPreview(grid, palette) {
    if (!grid) return '';
    var html = '<div class="ham-preview" style="grid-template-columns:repeat(' + grid[0].length + ',1fr)">';
    grid.forEach(function (row) {
      row.forEach(function (cell) {
        var hex = palette && palette[cell] ? palette[cell] : '#ffe08a';
        html += '<i class="ham-cell" style="background:linear-gradient(180deg, #fff8 0%, ' + hex + ' 58%, rgba(70,18,0,.28) 100%), ' + hex + '"></i>';
      });
    });
    return html + '</div>';
  }

  function openAlbum() {
    var progress = saveProgress();
    var ids = Object.keys(progress.done || {});
    var html = ids.length ? '<div class="ham-album">' : '<p>' + t('emptyAlbum') + '</p>';
    ids.sort(function (a, b) { return a - b; }).forEach(function (id) {
      var levels = root.HamsterLevels || [];
      var lv = levels[+id - 1];
      if (!lv) return;
      var name = I18n ? I18n.food(lv.name) : lv.name;
      html += '<figure>' + foodPreview(lv.grid, lv.palette) + '<figcaption>' + name + '</figcaption></figure>';
    });
    if (ids.length) html += '</div>';
    modal(t('albumTitle'), html, [{ label: t('close'), primary: true, onClick: function () { renderHome('home'); } }]);
  }

  /* ===== v18: 30-player tournaments (可頌漂流賽 24h · 起司星星錦標賽) ===== */
  var RACE_MS = 24 * 3600 * 1000;
  var RACE_REWARDS = { 1: { mins: 90, coins: 100, slot: 1, vac: 1 }, 2: { mins: 60, coins: 60, slot: 1 }, 3: { mins: 30, coins: 30, slot: 1 } };
  function seededRand(seed) {
    var s = (seed >>> 0) || 1;
    return function () {
      s |= 0; s = (s + 0x6D2B79F5) | 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function botNames() {
    return ['奶油泡芙', '焦糖布丁', '草莓塔', '抹茶捲', '蜂蜜鬆餅', '藍莓馬芬', '檸檬塔', '巧克力可頌', '香草泡芙', '肉桂捲', '芒果慕斯', '櫻花糰子', '楓糖鬆餅', '椰子球', '花生餅乾', '覆盆莓派', '栗子蒙布朗', '黑糖珍奶', '杏仁可頌', '蜜桃果凍', '開心果蛋糕', '伯爵奶茶', '香蕉磅蛋糕', '莓果司康', '焦糖瑪奇朵', '柚子戚風', '牛奶糖', '布丁狗狗', '蘋果派'].map(function (n, i) {
      var lg = lang();
      if (lg === 'zh-TW') return n;
      var en = ['Cream Puff', 'Caramel Pudding', 'Berry Tart', 'Matcha Roll', 'Honey Waffle', 'Blueberry Muffin', 'Lemon Tart', 'Choco Croissant', 'Vanilla Puff', 'Cinnamon Roll', 'Mango Mousse', 'Sakura Dango', 'Maple Waffle', 'Coconut Ball', 'Peanut Cookie', 'Raspberry Pie', 'Mont Blanc', 'Brown Sugar', 'Almond Croissant', 'Peach Jelly', 'Pistachio Cake', 'Earl Grey', 'Banana Bread', 'Berry Scone', 'Macchiato', 'Yuzu Chiffon', 'Milk Candy', 'Pudding Pup', 'Apple Pie'];
      return en[i];
    });
  }
  var BOT_TINTS = ['#FFD1E6', '#FFE2A8', '#FFC1C1', '#CFEFBF', '#D6E8FF', '#F3D9FF', '#FFF1B8', '#C9F5F0'];
  function ensureRace() {
    var now = Date.now();
    if (!lobby.raceStart || (now >= lobby.raceStart + RACE_MS && lobby.raceClaimed)) {
      lobby.raceStart = now;
      lobby.raceSeed = Math.floor(Math.random() * 1e9) + 1;
      lobby.race = 0;
      lobby.raceClaimed = false;
      write(lobby);
    }
    if (!lobby.raceSeed) { lobby.raceSeed = 7; write(lobby); }
  }
  function raceBoard() {
    ensureRace();
    var now = Date.now();
    var end = lobby.raceStart + RACE_MS;
    var ended = now >= end;
    var frac = Math.max(0, Math.min(1, (now - lobby.raceStart) / RACE_MS));
    var rnd = seededRand(lobby.raceSeed);
    var names = botNames();
    var rows = [{ name: playerDisplayName(), score: Math.max(0, Number(lobby.race) || 0), me: true, tint: '#FFF1B8' }];
    for (var i = 0; i < 29; i++) {
      var pace = 3 + Math.floor(rnd() * 22);
      var jitter = rnd();
      var score = Math.floor(pace * Math.min(1, frac * (0.75 + jitter * 0.5)));
      if (ended) score = Math.floor(pace * (0.8 + jitter * 0.2));
      rows.push({ name: names[i], score: score, tint: BOT_TINTS[i % BOT_TINTS.length] });
    }
    rows.sort(function (a, b) { return (b.score - a.score) || (a.me ? -1 : b.me ? 1 : 0); });
    rows.forEach(function (r, i) { r.rank = i + 1; });
    return { rows: rows, ended: ended, left: Math.max(0, end - now), myRank: rows.filter(function (r) { return r.me; })[0].rank };
  }
  function hmsLong(ms) {
    var s = Math.floor(ms / 1000);
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
    function z(n) { return (n < 10 ? '0' : '') + n; }
    return z(h) + ':' + z(m) + ':' + z(ss);
  }
  function croissantBoatSvg(uid) {
    var rk = Number(uid) || 1;
    var strokeC = rk === 1 ? '#6A2E00' : rk === 2 ? '#2F4663' : '#5E2408';
    var fillTop = rk === 1 ? '#FFFCE0' : rk === 2 ? '#FFFFFF' : '#FFE8CC';
    var fillBot = rk === 1 ? '#FFD038' : rk === 2 ? '#C8D8EC' : '#F39C55';
    var tilt = rk === 1 ? -7 : rk === 2 ? -5 : 6;
    return '<svg class="ham-race-boat is-r' + rk + '" viewBox="0 0 80 48" aria-hidden="true"><defs>' +
      '<linearGradient id="crb18' + uid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0B0"/><stop offset=".5" stop-color="#F8BE4A"/><stop offset="1" stop-color="#E08A1C"/></linearGradient>' +
      '<linearGradient id="crn' + uid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + fillTop + '"/><stop offset="1" stop-color="' + fillBot + '"/></linearGradient>' +
      '</defs>' +
      '<ellipse cx="40" cy="43" rx="32" ry="3.6" fill="rgba(20,110,140,.25)"/>' +
      '<path d="M6 27 C10 11, 30 5, 46 9 C62 12, 74 19, 76 29 C70 41, 18 43, 6 27 Z" fill="#B8650A"/>' +
      '<path d="M6 24 C10 8, 30 2, 46 6 C62 9, 74 16, 76 26 C70 38, 18 40, 6 24 Z" fill="url(#crb18' + uid + ')" stroke="#A85B10" stroke-width="1.6"/>' +
      '<path d="M22 11 C26 21, 26 29, 22 35" fill="none" stroke="#C8761A" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M38 8 C42 19, 42 29, 38 36" fill="none" stroke="#C8761A" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M54 11 C57 20, 57 28, 54 34" fill="none" stroke="#C8761A" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M16 17 C26 9, 44 9, 56 14" fill="none" stroke="#FFF8D6" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>' +
      '<g transform="translate(41 25) rotate(' + tilt + ')">' +
        '<text x="0" y="10" text-anchor="middle" font-family="\'Lilita One\',\'Fredoka\',system-ui,sans-serif" font-size="31" font-weight="900" fill="' + strokeC + '" stroke="' + strokeC + '" stroke-width="6.5" stroke-linejoin="round" paint-order="stroke fill" opacity=".9">' + rk + '</text>' +
        '<text x="0" y="7.5" text-anchor="middle" font-family="\'Lilita One\',\'Fredoka\',system-ui,sans-serif" font-size="31" font-weight="900" fill="url(#crn' + uid + ')" stroke="' + strokeC + '" stroke-width="4.4" stroke-linejoin="round" paint-order="stroke fill">' + rk + '</text>' +
        '<text x="-1" y="5.5" text-anchor="middle" font-family="\'Lilita One\',\'Fredoka\',system-ui,sans-serif" font-size="31" font-weight="900" fill="#FFFFFF" opacity=".32">' + rk + '</text>' +
      '</g>' +
      '<path d="M60 11 L61.6 14.6 L65.2 16 L61.6 17.4 L60 21 L58.4 17.4 L54.8 16 L58.4 14.6 Z" fill="#FFFDF2"/>' +
      '</svg>';
  }
  function cheeseTrophySvg(rank) {
    var file = rank === 1 ? 'trophy_gold_3d' : rank === 2 ? 'trophy_silver_3d' : 'trophy_bronze_3d';
    return '<img class="ham-cup-trophy is-r' + rank + '" src="assets/icons/' + file + '.webp?v=25.11.12-cb9b3a6" alt="" draggable="false">';
  }
  function cheeseTrophySvgLegacy(rank) {
    var col = rank === 1 ? ['#FFF9C4', '#FFCA28', '#C67100', '#5E2B00'] : rank === 2 ? ['#FFFFFF', '#DCE6F2', '#8A9BB0', '#2E3B4E'] : ['#FFE0B8', '#F29A52', '#A8521A', '#4A1E04'];
    return '<svg class="ham-cup-trophy is-r' + rank + '" viewBox="0 0 72 72" aria-hidden="true">' +
      '<defs><linearGradient id="trCup' + rank + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + col[0] + '"/><stop offset=".45" stop-color="' + col[1] + '"/><stop offset="1" stop-color="' + col[2] + '"/></linearGradient></defs>' +
      '<path d="M14 13 H58 V27 C58 43 49 52 36 52 C23 52 14 43 14 27 Z" fill="' + col[2] + '"/>' +
      '<path d="M14 9 H58 V24 C58 40 49 48 36 48 C23 48 14 40 14 24 Z" fill="url(#trCup' + rank + ')" stroke="' + col[3] + '" stroke-width="2.2"/>' +
      '<path d="M14 15 C3 15 3 34 16 34" fill="none" stroke="' + col[1] + '" stroke-width="4.8" stroke-linecap="round"/>' +
      '<path d="M58 15 C69 15 69 34 56 34" fill="none" stroke="' + col[1] + '" stroke-width="4.8" stroke-linecap="round"/>' +
      '<path d="M20 13 C21 24 23 33 26 39" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" opacity=".75"/>' +
      '<rect x="31" y="48" width="10" height="9" fill="' + col[2] + '" stroke="' + col[3] + '" stroke-width="1.5"/>' +
      '<rect x="21" y="56" width="30" height="9" rx="4" fill="#8A4FD0" stroke="#461C7A" stroke-width="2"/>' +
      '<text x="36" y="38.5" text-anchor="middle" font-family="\'Lilita One\',\'Fredoka\',system-ui,sans-serif" font-size="31" font-weight="900" fill="#FFFDF4" stroke="' + col[3] + '" stroke-width="5.2" paint-order="stroke fill">' + rank + '</text>' +
      '<text x="36" y="37" text-anchor="middle" font-family="\'Lilita One\',\'Fredoka\',system-ui,sans-serif" font-size="31" font-weight="900" fill="' + col[0] + '" opacity=".45">' + rank + '</text>' +
      '<path d="M53 14 L54.6 17.6 L58.2 19 L54.6 20.4 L53 24 L51.4 20.4 L47.8 19 L51.4 17.6 Z" fill="#FFFDF2"/>' +
      '<path d="M19 37 L20 39.2 L22.2 40 L20 40.8 L19 43 L18 40.8 L15.8 40 L18 39.2 Z" fill="#FFFDF2"/>' +
      '</svg>';
  }
  function esc(s) { return String(s).replace(/</g, '&lt;'); }
  /* Unified competition rank-reward config table (placeholder values for manager review; tests read this config directly) */
  var CUP_MS = 24 * 3600 * 1000;
  // Cheese Star Cup round is 72h (supervisor reject batch: daily=midnight, race=24h, cup=72h, bundle=24h). Friends race keeps CUP_MS 24h.
  var CHEESE_CUP_MS = 72 * 3600 * 1000;
  var COMPETITION_REWARDS = {
    // Existing Cheese Cup podium values preserved; marked as configurable placeholder for manager
    cup: {
      1: { coins: 100, mins: 30, boosts: { vac: 1 } },
      2: { coins: 60,  mins: 20, boosts: { slot: 1 } },
      3: { coins: 30,  mins: 10, boosts: { slot: 1 } }
    },
    // Friends Race placeholder config (manager to finalize amounts)
    friendsRace: {
      1: { coins: 120, mins: 30, boosts: { slot: 1 } },
      2: { coins: 80,  mins: 20, boosts: { shuffle: 1 } },
      3: { coins: 40,  mins: 10, boosts: { ret: 1 } }
    }
  };
  function ensureCup() {
    var now = Date.now();
    if (!lobby.cupStart) {
      lobby.cupStart = now;
      lobby.cupSeed = lobby.cupSeed || (Math.floor(Math.random() * 1e9) + 1);
      lobby.cup = Math.max(0, Number(lobby.cup) || 0);
      lobby.cupClaimed = false;
      write(lobby);
    } else if (now >= lobby.cupStart + CHEESE_CUP_MS && lobby.cupClaimed) {
      lobby.cupStart = now;
      lobby.cupSeed = Math.floor(Math.random() * 1e9) + 1;
      lobby.cup = 0;
      lobby.cupClaimed = false;
      write(lobby);
    }
    if (!lobby.cupSeed) { lobby.cupSeed = 4242; write(lobby); }
  }
  function cupBoard() {
    ensureCup();
    var now = Date.now();
    var end = lobby.cupStart + CHEESE_CUP_MS;
    var ended = now >= end;
    var frac = Math.max(0, Math.min(1, (now - lobby.cupStart) / CHEESE_CUP_MS));
    var rnd = seededRand(lobby.cupSeed);
    var names = botNames();
    var mine = Math.max(0, Number(lobby.cup) || 0);
    var rows = [{ name: playerDisplayName(), score: mine, me: true, tint: '#FFF1B8' }];
    // Fixed rival pace independent of player score so winning climbs the leaderboard cleanly
    for (var i = 0; i < 29; i++) {
      var pace = 2 + Math.floor(rnd() * 20);
      var jitter = rnd();
      var sc = Math.floor(pace * Math.min(1, frac * (0.7 + jitter * 0.5)));
      if (ended) sc = Math.floor(pace * (0.8 + jitter * 0.2));
      rows.push({ name: names[(i + 5) % 29], score: sc, tint: BOT_TINTS[(i + 2) % BOT_TINTS.length] });
    }
    rows.sort(function (a, b) { return (b.score - a.score) || (a.me ? -1 : b.me ? 1 : 0); });
    rows.forEach(function (r, k) { r.rank = k + 1; });
    return { rows: rows, ended: ended, left: Math.max(0, end - now), myRank: rows.filter(function (r) { return r.me; })[0].rank };
  }
  function claimCupReward() {
    var b = cupBoard();
    if (!b.ended || lobby.cupClaimed) return { ok: false, reason: lobby.cupClaimed ? 'already_claimed' : 'not_ended' };
    lobby.cupClaimed = true;
    var rw = COMPETITION_REWARDS.cup[b.myRank] || null;
    if (rw) {
      if (rw.coins && root.Economy) Economy.grantBonus(rw.coins);
      if (rw.mins) grantUnlimitedMinutes(rw.mins);
      if (rw.boosts) Object.keys(rw.boosts).forEach(function (k) { addBoost(k, rw.boosts[k]); });
    }
    write(lobby);
    return { ok: true, rank: b.myRank, reward: rw };
  }
  function ensureFriendsRace() {
    var now = Date.now();
    if (!lobby.frRaceStart || (now >= lobby.frRaceStart + CUP_MS && lobby.frRaceClaimed)) {
      lobby.frRaceStart = now;
      lobby.frRaceSeed = Math.floor(Math.random() * 1e9) + 1;
      lobby.frRaceScore = 0;
      lobby.frRaceClaimed = false;
      write(lobby);
    }
    if (!lobby.frRaceSeed) { lobby.frRaceSeed = 8888; write(lobby); }
  }
  function friendsRaceBoard() {
    ensureFriendsRace();
    var now = Date.now();
    var end = lobby.frRaceStart + CUP_MS;
    var ended = now >= end;
    var frac = Math.max(0, Math.min(1, (now - lobby.frRaceStart) / CUP_MS));
    var rnd = seededRand(lobby.frRaceSeed);
    var st = readFriendHeartsState();
    var roster = (st.roster || []).slice(0, 15);
    var mine = Math.max(0, Number(lobby.frRaceScore) || 0);
    var rows = [{ name: playerDisplayName(), score: mine, me: true, tint: '#FFF1B8' }];
    roster.forEach(function (f, i) {
      var pace = 2 + Math.floor(rnd() * 16);
      var sc = ended ? Math.floor(pace * 0.9) : Math.floor(pace * Math.min(1, frac * (0.75 + rnd() * 0.4)));
      rows.push({ name: f.name, score: sc, tint: BOT_TINTS[i % BOT_TINTS.length] });
    });
    rows.sort(function (a, b) { return (b.score - a.score) || (a.me ? -1 : b.me ? 1 : 0); });
    rows.forEach(function (r, k) { r.rank = k + 1; });
    return { rows: rows, ended: ended, left: Math.max(0, end - now), myRank: rows.filter(function (r) { return r.me; })[0].rank };
  }
  function claimFriendsRaceReward() {
    var b = friendsRaceBoard();
    if (!b.ended || lobby.frRaceClaimed) return { ok: false, reason: lobby.frRaceClaimed ? 'already_claimed' : 'not_ended' };
    lobby.frRaceClaimed = true;
    var rw = COMPETITION_REWARDS.friendsRace[b.myRank] || null;
    if (rw) {
      if (rw.coins && root.Economy) Economy.grantBonus(rw.coins);
      if (rw.mins) grantUnlimitedMinutes(rw.mins);
      if (rw.boosts) Object.keys(rw.boosts).forEach(function (k) { addBoost(k, rw.boosts[k]); });
    }
    write(lobby);
    return { ok: true, rank: b.myRank, reward: rw };
  }
  function openTournament(kind) {
    var isRace = kind === 'race';
    var board, rows, myRank, ended = false, left = 0;
    if (isRace) {
      board = raceBoard();
      rows = board.rows; myRank = board.myRank; ended = board.ended; left = board.left;
    } else {
      board = cupBoard();
      rows = board.rows; myRank = board.myRank; ended = board.ended; left = board.left;
    }
    var top = [rows[1], rows[0], rows[2]];
    var order = [2, 1, 3];
    var podium = '<div class="ham-podium' + (isRace ? ' is-race' : ' is-cup') + '">' + top.map(function (r, idx) {
      var rk = order[idx];
      var prize = isRace
        ? '<span class="ham-pod-prize">' + infHeartHtml(30) + '<b>' + (rk === 1 ? '1.5h' : rk === 2 ? '1h' : '30m') + '</b></span>' +
          '<span class="ham-pod-prize">' + goldCoinSvg(18) + '<b>' + RACE_REWARDS[rk].coins + '</b></span>' +
          '<span class="ham-pod-prize is-b">' + squadBoostImg('slot') + '<b>×1</b></span>' +
          (rk === 1 ? '<span class="ham-pod-prize is-b">' + squadBoostImg('vac') + '<b>×1</b></span>' : '')
        : '<span class="ham-pod-prize">' + infHeartHtml(30) + '<b>' + (rk === 1 ? '30m' : rk === 2 ? '20m' : '10m') + '</b></span><span class="ham-pod-prize">' + goldCoinSvg(16) + '<b>' + (rk === 1 ? 100 : rk === 2 ? 60 : 30) + '</b></span><span class="ham-pod-prize is-b">' + squadBoostImg(rk === 1 ? 'vac' : 'slot') + '<b>×1</b></span>';
      return '<div class="ham-pod is-r' + rk + (r.me ? ' is-me' : '') + '">' +
        '<div class="ham-pod-ava">' + (r.me ? renderLivePlayerAvatarHtml() : '<img src="' + rowAvatarSrc(r.me, r.name, rk) + '" alt="" style="background:' + r.tint + '">') + '</div>' +
        (isRace ? '<span class="ham-race-croissant"><img src="assets/icons/croissant_gold_3d.webp?v=25.11.12-cb9b3a6" alt=""><b>' + rk + '</b></span>' : cheeseTrophySvg(rk)) +
        '<div class="ham-pod-block"><em>' + rk + '</em></div>' +
        '<div class="ham-pod-rewards' + (isRace && rk === 1 ? ' is-grid4' : ' is-grid3') + '">' + prize + '</div>' +
      '</div>';
    }).join('') + '</div>';
    var legend = '';
    var head = '<div class="ham-tour-head' + (isRace ? '' : ' is-cup-timer') + '">' +
      '<span class="ham-tour-pill">' + '<b id="ham-tour-timer">' + hmsLong(left) + '</b></span>' +
      '</div>';
    var list = '<div class="ham-tour-list">' + rows.map(function (r) {
      var medal = r.rank === 1 ? vIco('medal1', 22) : r.rank === 2 ? vIco('medal2', 22) : r.rank === 3 ? vIco('medal3', 22) : String(r.rank);
      return '<div class="ham-tour-row' + (r.rank <= 3 ? ' is-top' + r.rank : '') + (r.me ? ' is-me' : '') + '">' +
        '<span class="ham-tour-rank">' + medal + '</span>' +
        '<span class="ham-tour-ava">' + (r.me ? renderLivePlayerAvatarHtml() : '<img src="' + rowAvatarSrc(r.me, r.name, r.rank) + '" alt="" style="background:' + r.tint + '">') + '</span>' +
        '<b class="ham-tour-name">' + esc(r.name) + '</b>' +
        '<em class="ham-tour-score">' + r.score + '</em>' +
      '</div>';
    }).join('') + '</div>';
    var html = '<div class="ham-tour' + (isRace ? ' is-race' : ' is-cup') + '">' + head + podium + legend + list + '</div>';
    var acts = [];
    if (isRace && ended && !lobby.raceClaimed && myRank <= 3) {
      acts.push({ label: '領取第 ' + myRank + ' 名獎勵', primary: true, onClick: function () {
        if (lobby.raceClaimed) return;
        lobby.raceClaimed = true;
        write(lobby);
        try { if (root.HamsterAchievements) root.HamsterAchievements.event('raceClaim', { rank: myRank }); } catch (eAchRc) {} /* achievements-hook */
        var rw = RACE_REWARDS[myRank];
        if (root.Economy) Economy.grantBonus(rw.coins);
        grantUnlimitedMinutes(rw.mins);
        addBoost('slot', rw.slot || 1);
        if (rw.vac) addBoost('vac', rw.vac);
        showLobbyToast('第 ' + myRank + ' 名：' + (rw.mins / 60) + ' 小時無限愛心 + 擴充槽 ×1' + (rw.vac ? ' + 磁鐵 ×' + rw.vac : '') + ' + ' + rw.coins + ' 金幣');
        openFeature('race');
      } });
    } else if (isRace && ended && !lobby.raceClaimed) {
      acts.push({ label: '開始下一場', primary: true, onClick: function () {
        lobby.raceClaimed = true;
        write(lobby);
        openFeature('race');
      } });
    } else if (!isRace && ended && !lobby.cupClaimed && myRank <= 3) {
      acts.push({ label: L({ 'zh-TW': '領取第 ' + myRank + ' 名獎勵', 'zh-CN': '领取第 ' + myRank + ' 名奖励', en: 'Claim #' + myRank + ' Reward', ja: myRank + '位報酬を受取', ko: myRank + '위 보상 받기' }), primary: true, onClick: function () {
        var r = claimCupReward();
        if (r && r.ok) {
          showLobbyToast(L({ 'zh-TW': '起司盃第 ' + myRank + ' 名獎勵已送達！', 'zh-CN': '芝士杯第 ' + myRank + ' 名奖励已送达！', en: 'Cheese Cup #' + myRank + ' reward delivered!', ja: 'チーズカップ' + myRank + '位報酬をお届け！', ko: '치즈 컵 ' + myRank + '위 보상 지급!' }));
          openFeature('cup');
        }
      } });
    } else if (!isRace && ended && !lobby.cupClaimed) {
      acts.push({ label: L({ 'zh-TW': '開始下一場', 'zh-CN': '开始下一场', en: 'Start Next Cup', ja: '次の大会へ', ko: '다음 대회 시작' }), primary: true, onClick: function () {
        lobby.cupClaimed = true;
        write(lobby);
        openFeature('cup');
      } });
    }
    acts.push({ label: t('close'), primary: !acts.length, onClick: closeModal });
    modal(isRace ? t('raceTitle') : t('cupTitle'), html, acts);
    var pop = document.querySelector('#ham-home-modal .ham-pop');
    if (pop) pop.classList.add(isRace ? 'is-race18' : 'is-cup18');
    var rib = pop && pop.querySelector('.ham-pop-ribbon');
    if (rib && !rib.querySelector('.ham-ribbon-star')) {
      var starSrc = isRace ? 'assets/icons/croissant_gold_3d.webp?v=25.11.12-cb9b3a6' : 'assets/icons/cheese_star_3d.webp?v=25.11.12-cb9b3a6';
      var starCls = isRace ? ' is-croissant' : '';
      rib.insertAdjacentHTML('beforeend', '<img class="ham-ribbon-star is-l' + starCls + '" src="' + starSrc + '" alt="" draggable="false"><img class="ham-ribbon-star is-r' + starCls + '" src="' + starSrc + '" alt="" draggable="false">');
    }
    clearInterval(window.__hamTourTimer);
    window.__hamTourTimer = setInterval(function () {
      var el = document.getElementById('ham-tour-timer');
      if (!el) { clearInterval(window.__hamTourTimer); return; }
      if (isRace) {
        var b = raceBoard();
        el.textContent = b.ended ? '00:00:00' : hmsLong(b.left);
      } else {
        var wk2 = new Date(); wk2.setHours(24, 0, 0, 0);
        el.textContent = hmsLong(Math.max(0, wk2.getTime() - Date.now()));
      }
    }, 1000);
  }

  function openFeature(id) {
    if (id === 'decor') {
      var names = [t('stage1'), t('stage2'), t('stage3'), t('stage4'), t('stage5'), t('stage6')];
      modal(t('decorTitle'), '<p>' + t('stars') + ' ' + lobby.stars + ' · ' + lobby.decor + '/6</p>' + names.map(function (name, i) {
        return '<p>' + (i < lobby.decor ? '' : '') + name + '</p>';
      }).join(''), [
        { label: t('decorate'), primary: true, onClick: function () { closeModal(); decorate(); } },
        { label: t('close'), onClick: closeModal }
      ]);
      return;
    }
    if (id === 'daily') {
      openDaily();
      return;
    }
    if (id === 'noads') {
      var owned = noAdsOn() || !!lobby.adsPackOwned;
      var megaArt =
        '<svg class="ham-mega-art" viewBox="0 0 320 170" aria-hidden="true">' +
          artGlow(160, 96, 96) +
          '<ellipse cx="160" cy="156" rx="130" ry="9" fill="rgba(40,10,70,.28)"/>' +
          artStack(52, 150, 6, 17) + artStack(84, 154, 4, 15) + artStack(262, 150, 5, 16) +
          artCoin(30, 132, 13, -18) + artCoin(112, 140, 13, 14) + artCoin(236, 138, 12, -10) + artCoin(292, 128, 12, 20) +
          artChest(160, 128, 1.05) +
          artBoost('shuffle', 112, 84, 58, -14, 1) +
          artBoost('ret', 160, 66, 62, 0, 1) +
          artBoost('vac', 208, 84, 58, 14, 1) +
          artBoost('slot', 246, 118, 50, 10, 1) +
          artHeart(66, 84, 50, true) +
          artSpark(22, 60, 1.5) + artSpark(296, 62, 1.4, '#FFF6B0') + artSpark(140, 22, 1.2) + artSpark(196, 18, 1, '#FFF6B0') + artSpark(300, 150, 1) + artSpark(14, 150, 1.1, '#FFF6B0') +
        '</svg>';
      var noadsHtml =
        '<div class="ham-mega">' +
          '<div class="ham-mega-hero">' +
            '<div class="ham-mega-rays" aria-hidden="true"></div>' +
            '<i class="ham-mega-confetti c1"></i><i class="ham-mega-confetti c2"></i><i class="ham-mega-confetti c3"></i><i class="ham-mega-confetti c4"></i><i class="ham-mega-confetti c5"></i><i class="ham-mega-confetti c6"></i>' +
            '<div class="ham-mega-badge"><span class="ham-mega-star s1"></span><b>NO</b><b>ADS</b><span class="ham-mega-star s2"></span></div>' +
            '<div class="ham-mega-ribbon2">' + L(ADS_PERM_NAME) + '</div>' +
          '</div>' +
          '<div class="ham-mega-loot-title">' + L({ 'zh-TW': '禮包內含豪華道具', 'zh-CN': '礼包内含豪华道具', en: 'Included Bundle Items', ja: 'パック収録アイテム', ko: '패키지 구성품' }) + '</div>' +
          bundleItemCards([
            { kind: 'coins', qty: '+200' },
            { kind: 'slot', qty: '×1' },
            { kind: 'shuffle', qty: '×1' },
            { kind: 'ret', qty: '×1' },
            { kind: 'vac', qty: '×1' }
          ], false) +
          '<div class="ham-mega-perks">' +
            '<div class="ham-mega-perk is-pink"><b>' + L({ 'zh-TW': '移除強制插頁與底部橫幅廣告', 'zh-CN': '移除强制插页与底部横幅广告', en: 'Removes forced interstitials & banner ads', ja: '強制広告とバナー広告をオフ', ko: '강제 전면·배너 광고 제거' }) + '</b></div>' +
            '<div class="ham-mega-duo is-top">' +
              '<div class="ham-mega-duo-card is-offline">' + '<svg class="ham-mega-offline-ico" viewBox="0 0 64 64" aria-hidden="true"><path d="M18 40c-6 0-10-4-10-9 0-5 4-9 9-9 1-7 7-12 14-12 6 0 11 3 13 8 6 0 11 4 11 10 0 6-5 11-11 11H18z" fill="#7dd3fc" stroke="#0369a1" stroke-width="3"/><path d="M22 46 L46 22" stroke="#e11d48" stroke-width="5" stroke-linecap="round"/></svg>' + '<b>' + L({ 'zh-TW': '解鎖離線暢玩', 'zh-CN': '解锁离线畅玩', en: 'Unlock Offline Play', ja: 'オフラインプレイ解放', ko: '오프라인 플레이 해제' }) + '</b></div>' +
              '<div class="ham-mega-duo-card is-daily">' + icon('noads') + '<b>' + L({ 'zh-TW': '每日獎勵免廣告', 'zh-CN': '每日奖励免广告', en: 'Ad-Free Daily Rewards', ja: 'デイリー広告なし', ko: '일일 보상 광고 제거' }) + '</b></div>' +
            '</div>' +
            '<div class="ham-mega-duo is-bottom">' +
              '<div class="ham-mega-duo-card is-heart">' + infHeartHtml(42) + '<b>+30m</b></div>' +
              '<div class="ham-mega-duo-card is-pass"><img src="assets/icons/croissant_gold_3d.webp?v=25.11.12-cb9b3a6" alt="" draggable="false"><b>' + L({ 'zh-TW': '永久黃金可頌通行證<br><span class="ham-nowrap">雙軌全開・終身免續期</span>', 'zh-CN': '永久黄金可颂通行证<br><span class="ham-nowrap">双轨全开・终身免续期</span>', en: 'Lifetime Golden Pass<br><span class="ham-nowrap">Both Tracks Forever</span>', ja: '永久黄金クロワッサンパス<br><span class="ham-nowrap">両トラック永久解放</span>', ko: '영구 황금 크루아상 패스<br><span class="ham-nowrap">양쪽 트랙 영구 개방</span>' }) + '</b></div>' +
            '</div>' +
          '</div>' +
          adsScopeHtml() +
          (noAdsPermOn()
            ? '<div class="ham-mega-owned">' + L({ 'zh-TW': '已啟用永久去廣告', 'zh-CN': '已启用永久去广告', en: 'Permanent No Ads Active', ja: '永久広告オフ適用中', ko: '영구 광고 제거 적용 중' }) + '</div>'
            : (function () {
                var remMs = Math.max(0, noAdsUntilMs() - Date.now());
                var remDays = remMs > 0 ? Math.ceil(remMs / 86400000) : 0;
                var statusBanner = remDays > 0
                  ? '<div class="ham-noads-active-days">' + L({ 'zh-TW': '30 天免廣告生效中 · 剩餘 ' + remDays + ' 天', 'zh-CN': '30 天免广告生效中 · 剩余 ' + remDays + ' 天', en: '30-Day No-Ads Active · ' + remDays + 'd left', ja: '30日広告オフ適用中 · 残り ' + remDays + ' 日', ko: '30일 광고 제거 적용 중 · ' + remDays + '일 남음' }) + '</div>'
                  : '';
                return statusBanner +
                  '<div class="ham-noads-tiers">' +
                    '<button type="button" class="ham-noads-tier is-30d" id="ham-mega-buy-30d">' +
                      '<span class="ham-noads-tname">' + L({ 'zh-TW': '30 天免廣告', 'zh-CN': '30 天免广告', en: '30-Day No Ads', ja: '30日間 広告オフ', ko: '30일 광고 제거' }) + '</span>' +
                      '<b class="ham-noads-tprice">$3.99</b>' +
                      '<small>' + L({ 'zh-TW': '模擬 · 可疊加天數', 'zh-CN': '模拟 · 可叠加天数', en: 'Sim · Stackable', ja: '模擬 · 日数加算可', ko: '모의 · 기간 누적' }) + '</small>' +
                    '</button>' +
                    '<button type="button" class="ham-noads-tier is-perm" id="ham-mega-buy-perm">' +
                      '<em class="ham-noads-hot">' + L({ 'zh-TW': '超值推薦', 'zh-CN': '超值推荐', en: 'BEST VALUE', ja: '一番人気', ko: '최고 인기' }) + '</em>' +
                      '<span class="ham-noads-tname">' + L({ 'zh-TW': '永久去廣告', 'zh-CN': '永久去广告', en: 'Permanent No Ads', ja: '永久広告オフ', ko: '영구 광고 제거' }) + '</span>' +
                      '<b class="ham-noads-tprice">$7.99</b>' +
                      '<small>' + L({ 'zh-TW': '含永久黃金可頌通行證（模擬）', 'zh-CN': '含永久黄金可颂通行证（模拟）', en: 'Includes Lifetime Golden Pass (Sim)', ja: '永久黄金パス付き（模擬）', ko: '영구 황금 패스 포함 (모의)' }) + '</small>' +
                    '</button>' +
                  '</div>';
              })()
          ) +
        '</div>';
      modal(L(ADS_PERM_NAME), noadsHtml, []);
      var nPop = document.querySelector('#ham-home-modal .ham-pop');
      if (nPop) nPop.classList.add('is-noads', 'is-mega');
      function grantNoAdsLoot() {
        grantPurchased(200);
        addBoost('slot', 1); addBoost('shuffle', 1); addBoost('ret', 1); addBoost('vac', 1);
        grantUnlimitedMinutes(30);
      }
      var buy30 = document.getElementById('ham-mega-buy-30d');
      if (buy30) buy30.onclick = function () { openBuyOrGiftChoice('noads:30d', '', function () {
        var nextUntil = Math.max(Date.now(), noAdsUntilMs()) + 30 * 86400 * 1000;
        lobby.noAdsUntil = nextUntil;
        try { localStorage.setItem('puzzle10:hamster-noads-until', String(nextUntil)); } catch (e) {}
        grantNoAdsLoot();
        write(lobby);
        if (window.HamsterPlay && window.HamsterPlay.syncBanner) window.HamsterPlay.syncBanner();
        closeModal();
        renderHome();
        showLobbyToast(L({ 'zh-TW': '已啟用 30 天免廣告＋豪華大禮（模擬）', 'zh-CN': '已启用 30 天免广告＋豪华大礼（模拟）', en: '30-Day No Ads + Mega Bundle activated (Sim)', ja: '30日間広告オフ＋豪華パックを有効化（模擬）', ko: '30일 광고 제거 + 대패키지 활성화 (모의)' }));
      }); };
      var buyPerm = document.getElementById('ham-mega-buy-perm');
      if (buyPerm) buyPerm.onclick = function () { openBuyOrGiftChoice('noads:perm', '', function () {
        lobby.adsPackOwned = true;
        try { localStorage.setItem(noAdsKey(), '1'); } catch (e) {}
        grantNoAdsLoot();
        if (root.HamsterPass && root.HamsterPass.grantGoldPassPermanent) {
          root.HamsterPass.grantGoldPassPermanent();
        }
        write(lobby);
        if (window.HamsterPlay && window.HamsterPlay.syncBanner) window.HamsterPlay.syncBanner();
        closeModal();
        renderHome();
        showLobbyToast(L({
          'zh-TW': '已解鎖永久去廣告＋永久黃金可頌通行證（模擬）',
          'zh-CN': '已解锁永久去广告＋永久黄金可颂通行证（模拟）',
          en: 'Unlocked Permanent No Ads + Lifetime Golden Pass (Sim)',
          ja: '永久広告オフ＋永久黄金パスを解放（模擬）',
          ko: '영구 광고 제거 + 영구 황금 패스 해제 (모의)'
        }));
      }); };
      return;
    }
    if (id === 'friends') { markSocialRead('friends'); openInviteFriendsModal(); return; }
    if (id === 'bundle') {
      var deals = WEEKLY_CONSUMABLE_DEALS;
      var deal = deals[new Date().getDay()] || deals[1];
      var bought = lobby.dealDay === todayKey();
      var dealItems = [];
      if (deal.coins) dealItems.push({ kind: 'coins', qty: '+' + deal.coins });
      if (deal.passMonths) dealItems.push({ kind: 'heart', id: 'dealp', qty: deal.passMonths + L({ 'zh-TW': '個月', 'zh-CN': '个月', en: 'mo', ja: 'ヶ月', ko: '개월' }) });
      Object.keys(deal.boosts || {}).forEach(function (k) { dealItems.push({ kind: k, qty: '×' + deal.boosts[k] }); });
      if (deal.mins) dealItems.push({ kind: 'heart', id: 'dealh', qty: deal.mins >= 60 ? (deal.mins / 60) + 'h' : deal.mins + 'm' });
      var rewards = bundleItemCards(dealItems, false);
      var end = new Date(); end.setHours(24, 0, 0, 0);
      var left = Math.max(0, end.getTime() - Date.now());
      function hms(ms) { var s = Math.floor(ms / 1000); var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60; function z(n) { return (n < 10 ? '0' : '') + n; } return z(h) + ':' + z(m) + ':' + z(ss); }
      var dealHtml =
        '<div class="ham-deal">' +
          '<div class="ham-deal-top"><span class="ham-deal-badge">今日 7 折</span><span class="ham-deal-timer">今日剩餘 <b id="ham-deal-timer">' + hms(left) + '</b></span></div>' +
          '<div class="ham-deal-card">' +
            '<div class="ham-deal-ico ham-art ham-deal-hero3d" aria-hidden="true"><span class="ham-deal-glow"></span>' +
              '<img class="ham-deal-boost b1" src="assets/boosters/slot.png" alt=""><img class="ham-deal-boost b2" src="assets/boosters/shuffle.png" alt=""><img class="ham-deal-boost b3" src="assets/boosters/pickup.png" alt=""><img class="ham-deal-boost b4" src="assets/boosters/vacuum.png" alt="">' +
              '<img class="ham-deal-chest" src="assets/icons/chest_gold_brown_3d.webp?v=25.11.12-cb9b3a6" alt="" draggable="false"></div>' +
            '<div class="ham-deal-name">' + deal.name + '</div>' +
            '<div class="ham-deal-rewards">' + rewards + '</div>' +
            '<div class="ham-deal-price"><s>' + deal.orig + '</s><b>' + deal.price + '</b></div>' +
          '</div>' +
        '</div>';
      modal(L({ 'zh-TW': '限時優惠', 'zh-CN': '限时优惠', en: 'Limited Offer', ja: '限定オファー', ko: '한정 특가' }), dealHtml, [
        { label: bought ? L({ 'zh-TW': '今日已購買', 'zh-CN': '今日已购买', en: 'Purchased Today', ja: '本日購入済み', ko: '오늘 구매 완료' }) : deal.price + ' ' + L({ 'zh-TW': '立即購買（模擬）', 'zh-CN': '立即购买（模拟）', en: 'Buy Now (Sim)', ja: '購入する（模擬）', ko: '구매하기 (모의)' }), primary: true, disabled: bought, onClick: function () {
          openBuyOrGiftChoice('deal:' + new Date().getDay(), deal.name, function () {
          if (lobby.dealDay === todayKey()) return;
          lobby.dealDay = todayKey();
          write(lobby);
          if (deal.coins) grantPurchased(deal.coins);
          if (deal.passMonths && root.HamsterPass && root.HamsterPass.grantGoldPass3Months) root.HamsterPass.grantGoldPass3Months();
          Object.keys(deal.boosts || {}).forEach(function (k) { addBoost(k, deal.boosts[k]); });
          if (deal.mins) grantUnlimitedMinutes(deal.mins);
          openFeature('bundle');
          showLobbyToast('限時優惠禮包已送達（模擬）');
          }, deal.price);
        } }
      ]);
      var dPop = document.querySelector('#ham-home-modal .ham-pop');
      if (dPop) dPop.classList.add('is-deal');
      clearInterval(window.__hamDealTimer);
      window.__hamDealTimer = setInterval(function () {
        var el = document.getElementById('ham-deal-timer');
        if (!el) { clearInterval(window.__hamDealTimer); return; }
        el.textContent = hms(Math.max(0, end.getTime() - Date.now()));
      }, 1000);
      return;
    }
    if (id === 'macaron') {
      var streak = Math.max(0, Number(eco().winStreak) || 0);
      var pos = Math.min(7, streak);
      var macStackHero =
        '<svg class="ham-mac-stack-svg" viewBox="0 0 180 128" aria-hidden="true">' +
          '<defs>' +
            '<radialGradient id="macGlow24" cx="50%" cy="55%" r="50%"><stop offset="0%" stop-color="#FFFDF0" stop-opacity=".95"/><stop offset="60%" stop-color="#FFD1DC" stop-opacity=".5"/><stop offset="100%" stop-color="#FF7EB3" stop-opacity="0"/></radialGradient>' +
          '</defs>' +
          '<circle cx="90" cy="68" r="60" fill="url(#macGlow24)"/>' +
          '<ellipse cx="90" cy="116" rx="56" ry="8" fill="rgba(120,30,70,.24)"/>' +
          // Bottom Lavender Macaron
          '<g transform="translate(36 82)">' +
            '<rect x="4" y="16" width="100" height="16" rx="8" fill="#8C5CE6"/>' +
            '<rect x="4" y="13" width="100" height="15" rx="7.5" fill="#C4A1FF" stroke="#fff" stroke-width="2.2"/>' +
            '<rect x="2" y="8" width="104" height="9" rx="4.5" fill="#FFF4FF"/>' +
            '<path d="M5 10 C5 -6, 103 -6, 103 10 Z" fill="#C4A1FF" stroke="#fff" stroke-width="2.2"/>' +
            '<ellipse cx="32" cy="3" rx="14" ry="3.6" fill="rgba(255,255,255,.6)"/>' +
          '</g>' +
          // Pistachio Mint Macaron (slightly tilted)
          '<g transform="translate(46 58) rotate(-4 45 14)">' +
            '<rect x="4" y="15" width="90" height="15" rx="7.5" fill="#2FB074"/>' +
            '<rect x="4" y="12" width="90" height="14" rx="7" fill="#7CE8B4" stroke="#fff" stroke-width="2.2"/>' +
            '<rect x="2" y="7" width="94" height="8.5" rx="4.2" fill="#F0FFF7"/>' +
            '<path d="M5 9 C5 -6, 93 -6, 93 9 Z" fill="#7CE8B4" stroke="#fff" stroke-width="2.2"/>' +
            '<ellipse cx="28" cy="2" rx="13" ry="3.4" fill="rgba(255,255,255,.6)"/>' +
          '</g>' +
          // Lemon Gold Macaron
          '<g transform="translate(44 35) rotate(5 45 14)">' +
            '<rect x="6" y="14" width="84" height="14" rx="7" fill="#E59B0B"/>' +
            '<rect x="6" y="11" width="84" height="13" rx="6.5" fill="#FFE055" stroke="#fff" stroke-width="2.2"/>' +
            '<rect x="4" y="6.5" width="88" height="8" rx="4" fill="#FFFDF0"/>' +
            '<path d="M7 8 C7 -6, 89 -6, 89 8 Z" fill="#FFE055" stroke="#fff" stroke-width="2.2"/>' +
            '<ellipse cx="28" cy="1.5" rx="12" ry="3.2" fill="rgba(255,255,255,.65)"/>' +
          '</g>' +
          // Top Strawberry Pink Macaron
          '<g transform="translate(52 13) rotate(-6 38 12)">' +
            '<rect x="4" y="13" width="74" height="13" rx="6.5" fill="#D93B78"/>' +
            '<rect x="4" y="10" width="74" height="12" rx="6" fill="#FF7FB5" stroke="#fff" stroke-width="2.2"/>' +
            '<rect x="2" y="6" width="78" height="7.5" rx="3.8" fill="#FFF2F8"/>' +
            '<path d="M5 7 C5 -5, 77 -5, 77 7 Z" fill="#FF7FB5" stroke="#fff" stroke-width="2.2"/>' +
            '<ellipse cx="24" cy="1.2" rx="11" ry="3" fill="rgba(255,255,255,.7)"/>' +
          '</g>' +
          '<path d="M24 28 L26.5 34 L32.5 36.5 L26.5 39 L24 45 L21.5 39 L15.5 36.5 L21.5 34 Z" fill="#FFFDF0"/>' +
          '<path d="M154 22 L156 27 L161 29 L156 31 L154 36 L152 31 L147 29 L152 27 Z" fill="#FFE66D"/>' +
          '<path d="M148 76 L149.8 80 L154 81.8 L149.8 83.6 L148 87.6 L146.2 83.6 L142 81.8 L146.2 80 Z" fill="#FFFDF0"/>' +
        '</svg>';
      var macColors = [
        ['#FF8FBF', '#D93B78'],
        ['#FFB36B', '#DF6E1C'],
        ['#FFE055', '#D99306'],
        ['#7CE8B4', '#29A36B'],
        ['#7CC8FF', '#287FD6'],
        ['#C4A1FF', '#7B4CE0'],
        ['#FFD84A', '#D97706']
      ];
      var stepsHtml = '<div class="ham-mac-track"><div class="ham-mac-ribbon"><i style="width:' + Math.round((pos / 7) * 100) + '%"></i></div><div class="ham-mac-steps">';
      for (var n = 1; n <= 7; n++) {
        var mc = macColors[n - 1];
        var done = streak >= n;
        var here = n === Math.max(1, pos);
        stepsHtml += '<div class="ham-mac-jewel is-plump' + (done ? ' is-done' : '') + (here ? ' is-here' : '') + (n === 7 ? ' is-goal' : '') + '">' +
          (here ? '<span class="ham-mac-hop" aria-hidden="true"><img src="assets/dressed/hamster_base.webp?v=25.11.12-cb9b3a6" alt="" draggable="false"><i></i></span>' : '') +
          '<img class="ham-mac-single-3d is-tint-' + n + (done ? '' : ' is-todo') + '" src="assets/items/macaron_single_3d.webp?v=25.11.12-cb9b3a6" alt="" draggable="false"><b class="ham-mac-num">' + n + '</b>' +
        '</div>';
      }
      stepsHtml += '</div></div>';
      var macHtml =
        '<div class="ham-mac24">' +
          '<div class="ham-mac24-hero">' +
            '<div class="ham-mac24-rays" aria-hidden="true"></div>' +
            '<i class="ham-mac24-conf c1"></i><i class="ham-mac24-conf c2"></i><i class="ham-mac24-conf c3"></i><i class="ham-mac24-conf c4"></i>' +
            '<img class="ham-mac-tower-3d" src="assets/items/macaron_tower_3d.webp?v=25.11.12-cb9b3a6" alt="" draggable="false">' +
            '<div class="ham-mac24-badge">' + L({ 'zh-TW': '目前 ' + pos + ' / 7 連勝', 'zh-CN': '目前 ' + pos + ' / 7 连胜', en: 'Streak ' + pos + ' / 7', ja: '現在 ' + pos + ' / 7 連勝', ko: '현재 ' + pos + ' / 7 연승' }) + '</div>' +
          '</div>' +
          stepsHtml +
          '<div class="ham-mac24-chest">' +
            '<span class="ham-mac24-chest-ico is-3d" aria-hidden="true"><img class="ham-chest-3d-img" src="assets/icons/chest_gold_brown_3d.webp?v=25.11.12-cb9b3a6" alt="" draggable="false"></span>' +
            '<div class="ham-mac24-chest-txt">' +
              '<b>' + L({ 'zh-TW': '十五連勝豪華三選一大寶箱', 'zh-CN': '十五连胜豪华三选一大宝箱', en: '15-Win Luxury 3-Pick Grand Chest', ja: '15連勝豪華3択ビッグ宝箱', ko: '15연승 럭셔리 3택 대보물상자' }) + '</b>' +
            '</div>' +
          '</div>' +
        '</div>';
      modal(t('macaronTitle'), macHtml, []);
      var mPop = document.querySelector('#ham-home-modal .ham-pop');
      if (mPop) mPop.classList.add('is-macaron', 'is-mac24');
      return;
    }
    if (id === 'picnic') {
      modal(t('picnicTitle'), '<p>' + Math.min(5, lobby.picnic) + '/5</p><p>+25 ' + t('coins') + '</p>', [
        { label: t('claim'), primary: true, onClick: function () {
          if (lobby.picnic >= 5 && !lobby.picnicClaimed) {
            lobby.picnicClaimed = true;
            write(lobby);
            if (root.Economy) Economy.grantBonus(12);
          }
          openFeature('picnic');
        } },
        { label: t('close'), onClick: closeModal }
      ]);
      return;
    }
    if (id === 'race' || id === 'cup') {
      openTournament(id);
      return;
    }
  }

  function flowerSvg(color, left, top) {
    return '<svg viewBox="0 0 40 40" width="36" height="36" style="left:' + left + ';top:' + top + '"><circle cx="20" cy="12" r="7" fill="' + color + '"/><circle cx="28" cy="18" r="7" fill="' + color + '"/><circle cx="25" cy="28" r="7" fill="' + color + '"/><circle cx="15" cy="28" r="7" fill="' + color + '"/><circle cx="12" cy="18" r="7" fill="' + color + '"/><circle cx="20" cy="20" r="5" fill="#ffe58a"/></svg>';
  }
  function grassSvg(left, top) {
    return '<svg viewBox="0 0 28 36" width="24" height="32" style="left:' + left + ';top:' + top + '"><path d="M8 34 C6 20 10 10 14 4" fill="none" stroke="#3f9a4a" stroke-width="4" stroke-linecap="round"/><path d="M16 34 C18 22 16 12 20 6" fill="none" stroke="#67c85a" stroke-width="4" stroke-linecap="round"/></svg>';
  }
  function berrySvg(left, top) {
    return '<svg viewBox="0 0 32 36" width="26" height="30" style="left:' + left + ';top:' + top + '"><path d="M16 8c2 3 6 3 6 3s-1 3-6 4c-5-1-6-4-6-4s4 0 6-3z" fill="#3fbf62"/><path d="M16 14c7 1 10 8 7 14-2 4-12 4-14 0-3-6 0-13 7-14z" fill="#ff3b5c"/><circle cx="13" cy="22" r="1.2" fill="#ffd0d8"/><circle cx="19" cy="25" r="1.2" fill="#ffd0d8"/></svg>';
  }
  function earSvg() {
    return '<svg viewBox="0 0 36 36" width="34" height="34"><circle cx="18" cy="18" r="15" fill="#e8a15a"/><circle cx="18" cy="18" r="8" fill="#ffb3c7"/></svg>';
  }
  function starSvg() {
    return '<svg viewBox="0 0 36 36" width="28" height="28"><path d="M18 3l3.4 8.2 8.8.8-6.6 5.6 2 8.6L18 21.8 10.4 26.2l2-8.6-6.6-5.6 8.8-.8z" fill="#ffd24a" stroke="#fff" stroke-width="2"/></svg>';
  }

  function showSplash(hold) {
    var isValSeason = (V25().getActiveSeason && V25().getActiveSeason() === 'valentine');
    app.innerHTML =
      '<div class="ham-splash' + (isValSeason ? ' is-valentine' : '') + '" id="ham-splash">' +
        '<div class="ham-logo"><img src="' + logoSrc() + '" alt="' + t('logo') + '"></div>' +
        '<div class="ham-ny-splash-ribbon' + (isValSeason ? ' is-valentine' : '') + '" aria-label="' + (isValSeason ? "Happy Valentine's Day" : 'Happy New Year') + '">' + (V25().cute2027Html ? V25().cute2027Html() : '<span>2027</span>') + '<span class="ham-ny-hny-txt">' + (isValSeason ? "HAPPY VALENTINE'S DAY" : 'HAPPY NEW YEAR') + '</span></div>' +
        '<div class="ham-load"><div class="ham-load-track"><div class="ham-load-bar" id="ham-load-bar"></div><span id="ham-load-pct">0%</span></div></div>' +
      '</div>';
    var bar = document.getElementById('ham-load-bar');
    var pct = document.getElementById('ham-load-pct');
    var start = Date.now();
    var dur = 3600;
    var done = false;
    function finish() {
      if (done) return;
      done = true;
      if (!hold) renderHome('home');
    }
    function step() {
      var p = Math.min(100, Math.round((Date.now() - start) / dur * 100));
      if (bar) bar.style.width = p + '%';
      if (pct) pct.textContent = p + '%';
      if (p >= 100) finish();
      else requestAnimationFrame(step);
    }
    document.getElementById('ham-splash').onclick = function () {
      if (bar) bar.style.width = '100%';
      if (pct) pct.textContent = '100%';
      if (hold) return;
      finish();
    };
    requestAnimationFrame(step);
  }

  function notePlayDrop(isWin) {
    if (!isWin) return;
    // 7-win-streak reward is now presented as the interactive 3-Card Mystery Gacha Flip modal in game.js
  }

  function grantDoubleWinExtras(cheeseAdd, piggyAdd) {
    lobby = read();
    var cheese = Math.max(0, Number(cheeseAdd) || 0);
    var piggy = Math.max(0, Number(piggyAdd) || 0);
    lobby.stars = (Number(lobby.stars) || 0) + cheese;
    lobby.cup = (Number(lobby.cup) || 0) + cheese;
    lobby.piggyCoins = Math.min(500, (Number(lobby.piggyCoins) || 0) + piggy);
    write(lobby);
    return { stars: lobby.stars, cup: lobby.cup, piggy: lobby.piggyCoins };
  }

  function discardLegacyLevelUp() {
    if (!lobby || !lobby.pendingLevelUp) return;
    var legacy = read();
    var ev = legacy.pendingLevelUp;
    var changed = false;
    if (ev && ev.to) {
      if (Number(ev.to) > Number(legacy.lastShownBakingLevel || 0)) {
        legacy.lastShownBakingLevel = Number(ev.to);
        // Preserve an unclaimed milestone gift from the previous version.
        if (ev.from < 100 && ev.to >= 100) addBoost('vac', 1);
        else if (ev.from < 50 && ev.to >= 50) addBoost('slot', 1);
      }
      changed = true;
    }
    legacy.pendingLevelUp = null;
    lobby.pendingLevelUp = null;
    if (legacy.lastShownBakingLevel) lobby.lastShownBakingLevel = legacy.lastShownBakingLevel;
    if (changed) write(legacy);
  }

  function openLevelUpCeremony(ev) {
    if (!ev || !ev.to || !(Number(ev.to) > Number(ev.from))) return;
    var saved = read();
    if (Number(ev.to) <= Number(saved.lastShownBakingLevel || 0)) return;
    saved.lastShownBakingLevel = Number(ev.to);
    saved.pendingLevelUp = null;
    write(saved);
    lobby.lastShownBakingLevel = saved.lastShownBakingLevel;
    lobby.pendingLevelUp = null;
    var old = document.getElementById('ham-lvup-ov');
    if (old) old.remove();
    var tier = playerLevelTier(ev.to);
    var isSilverGift = ev.from < 50 && ev.to >= 50;
    var isGoldGift = ev.from < 100 && ev.to >= 100;
    var giftHtml = '';
    if (isGoldGift) {
      addBoost('vac', 1);
      giftHtml = '<div class="ham-lvup-gift is-gold"><img src="assets/items/ui_gift_3d.webp?v=25.11.12-cb9b3a6" alt=""><b>' +
        L({ 'zh-TW': '純金里程碑禮盒：磁鐵 ×1！', 'zh-CN': '纯金里程碑礼盒：磁铁 ×1！', en: 'Pure Gold Milestone: Magnet ×1!', ja: '純金達成ギフト：マグネット ×1！', ko: '순금 달성 선물: 자석 ×1!' }) + '</b></div>';
    } else if (isSilverGift) {
      addBoost('slot', 1);
      giftHtml = '<div class="ham-lvup-gift is-silver"><img src="assets/items/ui_gift_3d.webp?v=25.11.12-cb9b3a6" alt=""><b>' +
        L({ 'zh-TW': '銀牌里程碑禮盒：空格 ×1！', 'zh-CN': '银牌里程碑礼盒：空格 ×1！', en: 'Silver Milestone: Extra Slot ×1!', ja: 'シルバー達成ギフト：スロット ×1！', ko: '실버 달성 선물: 슬롯 ×1!' }) + '</b></div>';
    }
    var ov = document.createElement('div');
    ov.id = 'ham-lvup-ov';
    ov.className = 'ham-lvup-ov is-tier-' + tier;
    ov.innerHTML =
      '<div class="ham-lvup-card" role="dialog" aria-label="Level Up">' +
        '<div class="ham-lvup-foil" aria-hidden="true"></div>' +
        '<div class="ham-lvup-title">' + L({ 'zh-TW': '烘焙等級提升！', 'zh-CN': '烘焙等级提升！', en: 'Chef Level Up!', ja: 'シェフレベルアップ！', ko: '셰프 레벨 업!' }) + '</div>' +
        '<div class="ham-lvup-badge-wrap">' + levelBadgeFor(ev.to, 'is-ceremony') + '</div>' +
        '<div class="ham-lvup-tier">' + playerLevelTierLabel(tier) + '</div>' +
        giftHtml +
        '<button type="button" class="ham-lvup-ok" id="ham-lvup-ok">' + L({ 'zh-TW': '太棒了！', 'zh-CN': '太棒了！', en: 'Awesome!', ja: 'やったね！', ko: '최고예요!' }) + '</button>' +
      '</div>';
    document.body.appendChild(ov);
    var ok = document.getElementById('ham-lvup-ok');
    if (ok) ok.onclick = function () { ov.remove(); };
  }

  function openPiggyOverlay(onUpdated) {
    lobby = read();
    var old = document.getElementById('ham-piggy-ov');
    if (old) old.remove();
    var saved = Math.max(0, Math.min(500, Number(lobby.piggyCoins) || 0));
    var canBreak = saved >= 250;
    var pct = Math.max(4, Math.min(100, Math.round((saved / 500) * 100)));
    var ov = document.createElement('div');
    ov.id = 'ham-piggy-ov';
    ov.className = 'ham-piggy-ov';
    ov.innerHTML =
      '<div class="ham-piggy-ov-card" role="dialog" aria-label="' + t('piggyTitle') + '">' +
        '<button type="button" class="ham-piggy-ov-x" id="ham-piggy-ov-x" aria-label="' + t('close') + '">×</button>' +
        '<div class="ham-piggy-ov-ribbon">' + t('piggyTitle') + '</div>' +
        '<div class="ham-piggy-ov-art">' + shopArtSvg('piggy') + '</div>' +
        '<div class="ham-piggy-ov-bar"><i style="width:' + pct + '%"></i><span>' + saved + ' / 500 ' + t('coins') + '</span></div>' +
        '<p class="ham-piggy-ov-desc">' + (canBreak
          ? L({ 'zh-TW': '已達 250 金幣門檻！現在只需 $0.99 就能敲開帶走 ' + saved + ' 金幣！', 'zh-CN': '已达 250 金币门槛！现在只需 $0.99 就能敲开带走 ' + saved + ' 金币！', en: 'Ready to break! Smash now for $0.99 to claim ' + saved + ' coins!', ja: '250コイン達成！$0.99 で割って ' + saved + ' コインをゲット！', ko: '250코인 달성! $0.99로 깨고 ' + saved + ' 코인을 받으세요!' })
          : t('piggyNeed')) + '</p>' +
        '<div class="ham-piggy-ov-acts">' +
          (canBreak
            ? '<button type="button" class="ham-piggy-ov-buy" id="ham-piggy-ov-buy">' + vIco('hammer', 18) + ' ' + L({ 'zh-TW': '敲開撲滿 · $0.99', 'zh-CN': '敲开存钱罐 · $0.99', en: 'Break Piggy · $0.99', ja: '割る · $0.99', ko: '깨기 · $0.99' }) + '</button>'
            : '') +
          '<button type="button" class="ham-piggy-ov-close" id="ham-piggy-ov-close">' + t('close') + '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(ov);
    var closeFn = function () { ov.remove(); };
    document.getElementById('ham-piggy-ov-x').onclick = closeFn;
    document.getElementById('ham-piggy-ov-close').onclick = closeFn;
    var buyBtn = document.getElementById('ham-piggy-ov-buy');
    if (buyBtn) {
      buyBtn.onclick = function () {
        grantPurchased(saved);
        lobby.piggyCoins = 0;
        write(lobby);
        ov.remove();
        showLobbyToast(t('piggyDone', { n: saved }));
        if (typeof onUpdated === 'function') onUpdated(0);
      };
    }
  }

  function noteClear(stars, paceTier) {
    lobby = read();
    var prevLv = playerLevelInfo().level;
    var xpAdd = paceTier === 'super' ? 35 : (paceTier === 'hard' ? 22 : 10);
    if (typeof lobby.playerXp !== 'number' || isNaN(lobby.playerXp)) {
      var pr0 = root.Progress ? Progress.load('hamster') : { unlocked: 1 };
      lobby.playerXp = Math.max(0, (Number(pr0.unlocked) || 1) - 1) * 12;
    }
    lobby.playerXp += xpAdd;
    var nextLv = playerLevelInfo().level;
    if (nextLv > prevLv) {
      if (lobby.pendingLevelUp) discardLegacyLevelUp();
      lobby.pendingLevelUp = null;
    }
    var levelUpEvent = nextLv > prevLv ? { from: prevLv, to: nextLv } : null;
    lobby.piggyCoins = Math.min(500, (lobby.piggyCoins || 0) + 15);
    if (isOffline()) bumpOfflineClears();
    else resetOfflineClears();
    lobby.stars += Math.max(1, stars || 1);
    bumpAcornRound(lobby);
    lobby.picnic = Math.min(5, lobby.picnic + 1);
    if (!lobby.raceStart) { lobby.raceStart = Date.now(); lobby.raceSeed = Math.floor(Math.random() * 1e9) + 1; lobby.race = 0; lobby.raceClaimed = false; }
    if (Date.now() < lobby.raceStart + 24 * 3600 * 1000) lobby.race += 1;
    if (!lobby.cupStart) { lobby.cupStart = Date.now(); lobby.cupSeed = lobby.cupSeed || (Math.floor(Math.random() * 1e9) + 1); lobby.cupClaimed = false; }
    lobby.cup = (Number(lobby.cup) || 0) + (stars || 1);
    squadWeekState();
    lobby.squadWeekClears = (Number(lobby.squadWeekClears) || 0) + 1;
    lobby.pass = Math.min(10, lobby.pass + 1);
    settleMonthlyRank();
    lobby.monthlyRankScore = Math.max(0, Math.floor(Number(lobby.monthlyRankScore) || 0)) + 20 + Math.max(1, stars || 1) * 10;
    write(lobby);
    if (levelUpEvent) {
      // Show after the current win screen finishes rendering, on the same win.
      setTimeout(function () { openLevelUpCeremony(levelUpEvent); }, 0);
    }
  }


  function syncHtmlLang(l) {
    try {
      var cur = l || lang();
      var map = { 'zh-TW': 'zh-Hant', 'zh-CN': 'zh-Hans', 'ja': 'ja', 'ko': 'ko', 'en': 'en' };
      document.documentElement.lang = map[cur] || 'zh-Hant';
    } catch (e) {}
  }

  var inviteFirstActive = false;
  var inviteFriendToShow = null;
  var inviteDeferredPopups = [];

  function initInviteFirst() {
    try {
      var inv = (new URLSearchParams(location.search || '').get('invite') || '').trim().toUpperCase();
      if (!inv || !/^HAM-[A-Z0-9]{3,8}$/.test(inv) || inv === getReferralCode()) return;
      var applied = JSON.parse(localStorage.getItem('puzzle10:hamster-applied-friend-invites') || '[]');
      if (!Array.isArray(applied) || applied.indexOf(inv) >= 0) return;
      if (readFriendHeartsState().roster.some(function (f) { return f.id === inv; })) return;
      inviteFirstActive = true;
    } catch (e) {}
  }
  function deferUntilInviteToast(key, fn) {
    if (!inviteFirstActive) return false;
    if (!inviteDeferredPopups.some(function (x) { return x.key === key; })) inviteDeferredPopups.push({ key: key, fn: fn });
    return true;
  }
  function finishInviteFirst() {
    inviteFirstActive = false;
    inviteFriendToShow = null;
    var queue = inviteDeferredPopups;
    inviteDeferredPopups = [];
    queue.forEach(function (x) { x.fn(); });
  }
  function showInviteFriendToast(force) {
    if (!inviteFirstActive || !inviteFriendToShow || inviteFriendToShow.shown) return;
    if (!force && (!document.getElementById('ham-home') || document.getElementById('ham-splash'))) return;
    var f = inviteFriendToShow;
    f.shown = true;
    var name = f.name || f.id;
    showLobbyToast(L({
      'zh-TW': '已加入好友：',
      'zh-CN': '已添加好友：',
      en: 'Friend added: ',
      ja: 'フレンドを追加しました：',
      ko: '친구가 추가되었어요: '
    }) + name);
    var el = document.getElementById('ham-lobby-toast');
    if (el) {
      el.classList.add('is-invite-friend');
      el.setAttribute('role', 'status');
      el.style.zIndex = '40000';
      el.style.width = 'max-content';
      el.style.maxWidth = 'calc(100vw - 32px)';
      el.style.whiteSpace = 'normal';
      el.style.textAlign = 'center';
    }
    setTimeout(function () {
      if (el && el.parentNode) el.remove();
      finishInviteFirst();
    }, 2200);
  }

  function boot(screen) {
    initInviteFirst();
    syncHtmlLang();
    document.body.classList.add('ham-page');
    if (screen === 'home') renderHome('home');
    else showSplash(screen === 'splash');
    clearInterval(tickTimer);
    tickTimer = setInterval(paintTimers, 1000);
    setTimeout(handleIncomingUrlParams, 350);
    setTimeout(maybeShowValentineGiftCeremony, 650);
  }


  /* ===== HAPPY NEW YEAR 2027 SEASONAL COLLECTIBLES, LIVING HAMSTER & FIREWORKS ===== */
  function L(map) {
    var lg = lang();
    return map[lg] || map['zh-TW'] || map.en || '';
  }

  var SEASONAL_KEY = 'puzzle10:hamster-seasonal-v1';
  var SEASONAL_EVENTS = {
    newyear2027: {
      id: 'newyear2027',
      title: { 'zh-TW': '2027 新春裝扮與家園', 'zh-CN': '2027 新春装扮与家园', en: '2027 Lunar New Year Collection', ja: '2027 春節コレクション', ko: '2027 설날 컬렉션' },
      items: (root.HamsterV25 && root.HamsterV25.LNY_ITEMS) || []
    }
  };

  /* ===== v25: Wardrobe (Tab 2) & Home Decor (Tab 3) State (Pikmin-Bloom style: price disappears once owned) ===== */
  var WARDROBE_KEY = 'puzzle10:hamster-wardrobe-v25';
  var HOMEDECOR_KEY = 'puzzle10:hamster-homedecor-v25';
  var collectionTab = 'monthly'; // 'monthly' | 'wardrobe' | 'homedecor'

  function readWardrobe() {
    var def = { owned: [], headwear: '', outfit: '', handheld: '', decorPos: {} };
    try {
      var raw = JSON.parse(localStorage.getItem(WARDROBE_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        def.owned = Array.isArray(raw.owned) ? raw.owned.slice() : [];
        def.headwear = typeof raw.headwear === 'string' ? raw.headwear : '';
        def.outfit = typeof raw.outfit === 'string' ? raw.outfit : '';
        def.handheld = typeof raw.handheld === 'string' ? raw.handheld : '';
        def.decorPos = (raw.decorPos && typeof raw.decorPos === 'object' && !Array.isArray(raw.decorPos)) ? Object.assign({}, raw.decorPos) : {};
      }
    } catch (e) {}
    // Auto-unlock free seasonal mission outfit (of_lny_cloak) once player clears >= 1 level
    if (typeof def.adCape !== 'number') def.adCape = 0;
    try {
      var raw2 = JSON.parse(localStorage.getItem(WARDROBE_KEY) || 'null');
      if (raw2 && typeof raw2.adCape === 'number') def.adCape = raw2.adCape;
    } catch (e3) {}
    if (def.owned.indexOf('of_lny_cloak') >= 0 && def.owned.indexOf('lny_cape') < 0) def.owned.push('lny_cape');
    if (def.outfit === 'of_lny_cloak') def.outfit = 'lny_cape';
    return def;
  }
  function writeWardrobe(w) { try { localStorage.setItem(WARDROBE_KEY, JSON.stringify(w)); } catch (e) {} }

  function readHomeDecor() {
    var def = { owned: [], equipped: [] };
    try {
      var raw = JSON.parse(localStorage.getItem(HOMEDECOR_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        def.owned = Array.isArray(raw.owned) ? raw.owned.slice() : [];
        def.equipped = Array.isArray(raw.equipped) ? raw.equipped.slice() : [];
      }
    } catch (e) {}
    return def;
  }
  function writeHomeDecor(hd) { try { localStorage.setItem(HOMEDECOR_KEY, JSON.stringify(hd)); } catch (e) {} }
  function homeDecorHas(id) { return readHomeDecor().equipped.indexOf(id) >= 0; }

    function readSeasonal() {
    var def = { wardrobeCapacity: 30, events: { newyear2027: { owned: [], equipped: [], counts: {} } } };
    try {
      var raw = JSON.parse(localStorage.getItem(SEASONAL_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return def;
      var cap = Number(raw.wardrobeCapacity);
      if (!cap || cap < 30) cap = 30;
      var ev = (raw.events && raw.events.newyear2027) || {};
      return {
        wardrobeCapacity: cap,
        events: {
          newyear2027: {
            owned: Array.isArray(ev.owned) ? ev.owned.slice() : [],
            equipped: Array.isArray(ev.equipped) ? ev.equipped.slice() : [],
            counts: (ev.counts && typeof ev.counts === 'object') ? Object.assign({}, ev.counts) : {},
            celebrated8: !!ev.celebrated8
          }
        }
      };
    } catch (e) { return def; }
  }
  function writeSeasonal(data) {
    try { localStorage.setItem(SEASONAL_KEY, JSON.stringify(data)); } catch (e) {}
  }
  function seasonalEv() { return readSeasonal().events.newyear2027; }
  function seasonalHas(id) { return seasonalEv().equipped.indexOf(id) >= 0; }
  function countSeasonalItems(ev, items) {
    var owned = (ev && ev.owned) || [];
    return (items || []).filter(function (it) { return owned.indexOf(it.id) >= 0; }).length;
  }
  function seasonalOwnedCount() {
    var items = (V25().LNY_ITEMS && V25().LNY_ITEMS.length) ? V25().LNY_ITEMS : SEASONAL_EVENTS.newyear2027.items;
    return countSeasonalItems(seasonalEv(), items);
  }

  function seasonalOwnedHas(id) {
    var owned = seasonalEv().owned || [];
    if (owned.indexOf(id) >= 0) return true;
    if (id === 'lny_mahjong_lamp' && owned.indexOf('hd_star_lamp') >= 0) return true;
    if (id === 'hd_star_lamp' && owned.indexOf('lny_mahjong_lamp') >= 0) return true;
    return false;
  }
  function markSeasonalOwned(id) {
    var data = readSeasonal();
    var ev = data.events.newyear2027;
    if (ev.owned.indexOf(id) < 0) ev.owned.push(id);
    writeSeasonal(data);
  }
  function markSeasonalEquipped(id, on) {
    var data = readSeasonal();
    var ev = data.events.newyear2027;
    var i = ev.equipped.indexOf(id);
    var newlyOn = on && i < 0;
    if (on && i < 0) ev.equipped.push(id);
    if (!on && i >= 0) ev.equipped.splice(i, 1);
    if (id === 'lny_mahjong_lamp') {
      var j = ev.equipped.indexOf('hd_star_lamp');
      if (!on && j >= 0) ev.equipped.splice(j, 1);
    }
    writeSeasonal(data);
    if (newlyOn) resetPlacedDecorToCenter(id);
  }

  function seasonalTotalOwned() {
    var data = readSeasonal();
    var sum = 0;
    Object.keys(data.events || {}).forEach(function (k) {
      var ev = data.events[k];
      if (ev && Array.isArray(ev.owned)) sum += ev.owned.length;
    });
    return sum;
  }

  function weightedPickSeasonal(pool) {
    var total = pool.reduce(function (sum, it) { return sum + (it.weight || 10); }, 0);
    var r = Math.random() * total;
    for (var i = 0; i < pool.length; i++) {
      r -= (pool[i].weight || 10);
      if (r < 0) return pool[i];
    }
    return pool[pool.length - 1];
  }
  function rollSeasonalGift(excludeId) {
    var items = SEASONAL_EVENTS.newyear2027.items;
    var ev = seasonalEv();
    var pool = excludeId ? items.filter(function (it) { return it.id !== excludeId; }) : items.slice();
    var pick = weightedPickSeasonal(pool);
    return { item: pick || items[0], isNew: ev.owned.indexOf((pick || items[0]).id) < 0 };
  }
  function commitSeasonalGift(itemId) {
    var data = readSeasonal();
    var ev = data.events.newyear2027;
    var isNew = ev.owned.indexOf(itemId) < 0;
    var justCompleted8 = false;
    var dupeCoins = 0;
    if (isNew) {
      ev.owned.push(itemId);
      if (countSeasonalItems(ev, SEASONAL_EVENTS.newyear2027.items) >= SEASONAL_EVENTS.newyear2027.items.length && !ev.celebrated8) justCompleted8 = true;
    } else {
      dupeCoins = 0; // v25.11.12：重複收藏不發金幣、不補愛心、無保底，僅提供 1 次看廣告重抽
    }
    ev.counts[itemId] = (ev.counts[itemId] || 0) + 1;
    writeSeasonal(data);
    // v25.4.0: Cross-sync LNY gift into Wardrobe & Home Decor so it ALWAYS shows Owned & equips immediately!
    try {
      var wwSync = readWardrobe();
      if (wwSync.owned.indexOf(itemId) < 0) { wwSync.owned.push(itemId); writeWardrobe(wwSync); }
      var hdSync = readHomeDecor();
      if (hdSync.owned.indexOf(itemId) < 0) { hdSync.owned.push(itemId); writeHomeDecor(hdSync); }
    } catch (eSync) {}
    if (justCompleted8) setTimeout(function () { showCollectionCongratsModal(false); }, 320);
    return { isNew: isNew, count: ev.counts[itemId], dupeCoins: dupeCoins, justCompleted8: justCompleted8 };
  }

  var SEASONAL_WEAR_IDS = ['lny_red_envelope', 'lny_jp_fan', 'lny_kr_pouch', 'lny_lion_hat', 'of_sheep_onesie', 'of_pink_ny_cape', 'of_kr_male_hanbok', 'of_hanbok_pastel', 'of_jp_male_kimono', 'of_jp_female_kimono', 'lny_cape'];
  var MOVABLE_LAWN_IDS = ['lny_blossom', 'lny_mahjong_lamp', 'hd_star_lamp', 'hd_lion_buddy', 'hd_peach_bed', 'hd_kumquat_pots', 'hd_ingot_fountain', 'lny_ingot_cart', 'hd_daruma_doll', 'val_heart_fountain', 'val_rose_arch'];
  function isSeasonalWearable(id) { return SEASONAL_WEAR_IDS.indexOf(id) >= 0; }
  function placedLawnHint() {
    return L({ 'zh-TW': '已放置！可拖曳移動位置，長按裝飾才會出現 ✕ 可收回', 'zh-CN': '已放置！可拖曳移动位置，长按装饰才会出现 ✕ 可收回', en: 'Placed! Drag to move it, or long-press it to show ✕ and put it away', ja: '置きました！ドラッグで移動、右上の ✕ を長押しでしまえます', ko: '배치했어요! 드래그해서 옮기고, 오른쪽 위 ✕를 길게 눌러 치울 수 있어요' });
  }

  function yardDecorPosKey(id) {
    return id === 'lny_mahjong_lamp' ? 'hd_star_lamp' : id;
  }
  function isMovableLawnDecor(id) {
    return MOVABLE_LAWN_IDS.indexOf(id) >= 0 || MOVABLE_LAWN_IDS.indexOf(yardDecorPosKey(id)) >= 0;
  }
  function resetPlacedDecorToCenter(id) {
    if (!id || !isMovableLawnDecor(id)) return;
    var key = yardDecorPosKey(id);
    var map = readDecorPos();
    var occupied = [];
    function noteLeft(v) {
      v = Number(v);
      if (isFinite(v)) occupied.push(v);
    }
    document.querySelectorAll('.ham-yard-item[data-yard-id]').forEach(function (el) {
      var yid = el.getAttribute('data-yard-id');
      if (!yid || yid === key || yid === id) return;
      var left = parseFloat(el.style.left);
      if (!isFinite(left) && map[yid]) left = Number(map[yid].left);
      noteLeft(left);
    });
    Object.keys(map).forEach(function (yid) {
      if (yid === key || yid === id) return;
      var placed = false;
      try { placed = homeDecorHas(yid) || seasonalHas(yid) || (yid === 'hd_star_lamp' && (homeDecorHas('lny_mahjong_lamp') || seasonalHas('lny_mahjong_lamp'))); } catch (eP) {}
      if (placed && map[yid]) noteLeft(map[yid].left);
    });
    function taken(v) {
      return occupied.some(function (o) { return Math.abs(o - v) < 0.51; });
    }
    var left = 50;
    if (taken(50)) {
      var opts = [53, 47];
      left = 53;
      for (var i = 0; i < opts.length; i++) {
        if (!taken(opts[i])) { left = opts[i]; break; }
      }
    }
    map[key] = { left: left, top: 62 };
    if (id !== key) map[id] = { left: left, top: 62 };
    saveDecorPos(map);
    root.__hamStepAside = true;
  }

  function toggleSeasonalEquip(itemId) {
    var data = readSeasonal();
    var ev = data.events.newyear2027;
    if (ev.owned.indexOf(itemId) < 0) return false;
    var idx = ev.equipped.indexOf(itemId);
    if (idx >= 0) ev.equipped.splice(idx, 1);
    else {
      // One outfit at a time: a newly worn outfit replaces any other worn outfit.
      if (itemId.indexOf('of_') === 0 || itemId === 'lny_cape') {
        ev.equipped = ev.equipped.filter(function (id) { return !(id.indexOf('of_') === 0 || id === 'lny_cape'); });
        var w = readWardrobe();
        if (w.outfit && w.outfit !== itemId) { w.outfit = ''; writeWardrobe(w); }
      }
      if (itemId === 'lny_lion_hat') {
        var wh = readWardrobe();
        if (wh.headwear) { wh.headwear = ''; writeWardrobe(wh); }
      }
      ev.equipped.push(itemId);
    }
    writeSeasonal(data);
    if (idx < 0) resetPlacedDecorToCenter(itemId);
    // v25.7.0 fix: keep 家園裝飾 placement state in sync so 刪除 really removes a friend-gifted decor.
    try {
      var hdT = readHomeDecor();
      var aliasT = itemId === 'lny_mahjong_lamp' ? 'hd_star_lamp' : (itemId === 'hd_star_lamp' ? 'lny_mahjong_lamp' : '');
      if (idx < 0) {
        if (hdT.equipped.indexOf(itemId) < 0 && !(aliasT && hdT.equipped.indexOf(aliasT) >= 0)) hdT.equipped.push(itemId);
      } else {
        hdT.equipped = hdT.equipped.filter(function (x) { return x !== itemId && (!aliasT || x !== aliasT); });
      }
      writeHomeDecor(hdT);
    } catch (eHdT) {}
    syncHomeSeasonalDom();
    return idx < 0;
  }
  function resetOutfitOnly() {
    var data = readSeasonal();
    var ev = data.events.newyear2027;
    ev.equipped = ev.equipped.filter(function (id) { return !isSeasonalWearable(id); });
    writeSeasonal(data);
    var w = readWardrobe();
    w.outfit = '';
    w.headwear = '';
    writeWardrobe(w);
    syncHomeSeasonalDom();
  }

  function equipAllSeasonal() {
    var data = readSeasonal();
    var ev = data.events.newyear2027;
    ev.equipped = ev.owned.slice();
    writeSeasonal(data);
    syncHomeSeasonalDom();
  }

  function unequipAllSeasonal() {
    var data = readSeasonal();
    data.events.newyear2027.equipped = [];
    writeSeasonal(data);
    syncHomeSeasonalDom();
  }

  function collectionLogoSvg() {
    return '<svg viewBox="0 0 64 64" class="ham-col-logo-svg" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="nyHatG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5a6e"/><stop offset="1" stop-color="#c91834"/></linearGradient>' +
        '<linearGradient id="nyGoldG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4b8"/><stop offset=".5" stop-color="#ffd23a"/><stop offset="1" stop-color="#e58c00"/></linearGradient>' +
      '</defs>' +
      '<path d="M32 10 L50 48 Q32 54 14 48 Z" fill="url(#nyHatG)" stroke="#fff6e0" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<ellipse cx="32" cy="48" rx="19" ry="5.5" fill="url(#nyGoldG)" stroke="#a85a00" stroke-width="2"/>' +
      '<circle cx="32" cy="10" r="5.5" fill="url(#nyGoldG)" stroke="#fff" stroke-width="1.6"/>' +
      '<path d="M32 23 l2 4.4 4.8.5-3.6 3.2 1 4.6-4.2-2.4-4.2 2.4 1-4.6-3.6-3.2 4.8-.5z" fill="#fff4a8"/>' +
      '<circle cx="24" cy="39" r="2.2" fill="#ffe266"/><circle cx="41" cy="37" r="2.2" fill="#ffe266"/>' +
    '</svg>';
  }

  function seasonalItemSvg(id) {
    return V25().itemSvg(id);
  }

  function renderHamsterWearHtml() {
    var html = '';
    var w = readWardrobe();
    // Monthly limited wearable items
    var headId = w.headwear || (seasonalHas('lny_lion_hat') ? 'lny_lion_hat' : '');
    if (headId) html += '<div class="ham-wear-hat is-v25-wear is-' + headId + '" aria-hidden="true">' + V25().itemSvg(headId) + '</div>';
    if (seasonalHas('lny_red_envelope')) html += '<div class="ham-wear-hand is-fu-env" aria-hidden="true">' + V25().itemSvg('lny_red_envelope') + '</div>';
    else if (seasonalHas('lny_kr_pouch')) html += '<div class="ham-wear-hand is-kr-pouch" aria-hidden="true">' + V25().itemSvg('lny_kr_pouch') + '</div>';
    if (seasonalHas('lny_jp_fan')) html += '<div class="ham-wear-fan" aria-hidden="true">' + V25().itemSvg('lny_jp_fan') + '</div>';
    if (valentineContentLive() && w && w.handheld === 'val_cupid_wings') html += '<div class="ham-wear-wings" aria-hidden="true">' + V25().itemSvg('val_cupid_wings') + '</div>';
    if (valentineContentLive() && w && w.handheld === 'val_heart_bow') html += '<div class="ham-wear-hand is-val-bow" aria-hidden="true">' + V25().itemSvg('val_heart_bow') + '</div>';
    if (valentineContentLive() && w && w.handheld === 'val_rose_bouquet') html += '<div class="ham-wear-hand is-val-bouquet" aria-hidden="true">' + V25().itemSvg('val_rose_bouquet') + '</div>';
    return html;
  }

  function readDecorPos() {
    var w = readWardrobe();
    return (w && w.decorPos && typeof w.decorPos === 'object') ? w.decorPos : {};
  }
  function saveDecorPos(map) {
    var w = readWardrobe();
    w.decorPos = map || {};
    writeWardrobe(w);
  }
  var DEFAULT_DECOR_POS = {
    hd_star_lamp:      { left: 26, top: 55 },
    lny_mahjong_lamp:  { left: 26, top: 55 },
    lny_blossom:       { left: 26, top: 53 },
    hd_lion_buddy:     { left: 26, top: 63 },
    hd_peach_bed:      { left: 24, top: 66 },
    hd_kumquat_pots:   { left: 76, top: 55 },
    hd_ingot_fountain: { left: 76, top: 63 },
    lny_ingot_cart:    { left: 72, top: 67 },
    hd_daruma_doll:    { left: 26, top: 65 },
    val_heart_fountain:{ left: 76, top: 63 },
    val_rose_arch:     { left: 26, top: 55 }
  };
  var FW_TUBE_KEY = 'puzzle10:hamster-ground-fw-v253';
  function readGroundFwState() {
    try {
      var raw = JSON.parse(localStorage.getItem(FW_TUBE_KEY) || 'null');
      if (raw && typeof raw === 'object') return raw;
    } catch (e) {}
    return { claimedDays: {}, tubes: [], previewSeen: false };
  }
  function writeGroundFwState(st) {
    try { localStorage.setItem(FW_TUBE_KEY, JSON.stringify(st)); } catch (e) {}
  }
  function activeFireworkGiftSlot() {
    var now = new Date();
    var y = now.getFullYear(), m = now.getMonth() + 1, d = now.getDate(), hr = now.getHours();
    var key = y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    if (key === '2027-02-05' && hr >= 16) return { key: key, label: L({ 'zh-TW': '除夕煙火大禮', 'zh-CN': '除夕烟花大礼', en: 'NYE Firework Gift', ja: '大晦日の花火ギフト', ko: '섣달그믐 불꽃 선물' }) };
    if (key === '2027-02-06' && hr >= 8) return { key: key, label: L({ 'zh-TW': '正月初一煙火禮', 'zh-CN': '正月初一烟花礼', en: 'New Year Firework Gift', ja: '元旦の花火ギフト', ko: '설날 불꽃 선물' }) };
    if (key === '2027-02-20' && hr >= 8) return { key: key, label: L({ 'zh-TW': '元宵節煙火禮', 'zh-CN': '元宵节烟花礼', en: 'Lantern Festival Fireworks', ja: '元宵節の花火ギフト', ko: '정월대보름 불꽃 선물' }) };
    return null;
  }
  function grantSixGroundFireworks(slotKey) {
    var st = readGroundFwState();
    st.claimedDays = st.claimedDays || {};
    st.claimedDays[slotKey || 'preview'] = true;
    st.previewSeen = true;
    var defaults = [
      { left: 16, top: 69 }, { left: 28, top: 70 }, { left: 40, top: 71 },
      { left: 60, top: 71 }, { left: 72, top: 70 }, { left: 84, top: 69 }
    ];
    st.tubes = defaults.map(function (pos, i) {
      return { id: 'fw_tube_' + Date.now() + '_' + i, left: pos.left, top: pos.top, popped: false };
    });
    writeGroundFwState(st);
    syncHomeSeasonalDom();
    bindYardInteractions();
  }
  function renderHomeDecoHtml() {
    var html = '';
    var posMap = readDecorPos();
    function isDecorPlaced(id) { return homeDecorHas(id) || seasonalHas(id); }
    // STRICT OWNERSHIP + TOGGLE: Only render what the player ACTUALLY OWNS AND EQUIPPED!
    if (isDecorPlaced('lny_lights') || isDecorPlaced('ny_lights')) {
      var bulbs = [
        { x: 518, y: 362, s: 1.08, d: 0.0 }, { x: 498, y: 396, s: 1.02, d: 0.25 }, { x: 478, y: 432, s: 1.0, d: 0.5 },
        { x: 458, y: 468, s: 1.0, d: 0.75 }, { x: 438, y: 504, s: 0.98, d: 1.0 }, { x: 416, y: 538, s: 0.96, d: 0.15 },
        { x: 398, y: 562, s: 0.94, d: 0.4 },
        { x: 540, y: 394, s: 1.02, d: 0.3 }, { x: 562, y: 430, s: 1.0, d: 0.6 }, { x: 584, y: 466, s: 1.0, d: 0.9 },
        { x: 606, y: 502, s: 0.98, d: 0.2 }, { x: 628, y: 534, s: 0.96, d: 0.5 }, { x: 650, y: 558, s: 0.95, d: 0.8 },
        { x: 462, y: 556, s: 0.9, d: 0.1 }, { x: 494, y: 536, s: 0.92, d: 0.45 }, { x: 530, y: 528, s: 0.95, d: 0.8 },
        { x: 566, y: 536, s: 0.92, d: 0.35 }, { x: 598, y: 556, s: 0.9, d: 0.7 }
      ];
      var bSvg = bulbs.map(function (b) {
        return '<g class="ham-fairy-bulb" style="animation-delay:' + b.d + 's">' +
          '<circle cx="' + b.x + '" cy="' + b.y + '" r="' + (22 * b.s) + '" fill="url(#fairyHalo)"/>' +
          '<ellipse cx="' + b.x + '" cy="' + b.y + '" rx="' + (6.0 * b.s) + '" ry="' + (7.0 * b.s) + '" fill="url(#fairyCore)"/>' +
        '</g>';
      }).join('');
      html += '<svg class="ham-deco-lights ham-cottage-anchored-svg" viewBox="0 0 720 1280" preserveAspectRatio="xMidYMin slice" aria-hidden="true">' +
        '<defs>' +
          '<radialGradient id="fairyHalo" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#FFE680" stop-opacity=".85"/><stop offset="55%" stop-color="#FFB326" stop-opacity=".35"/><stop offset="100%" stop-color="#FFB326" stop-opacity="0"/></radialGradient>' +
          '<radialGradient id="fairyCore" cx="42%" cy="35%" r="65%"><stop offset="0%" stop-color="#FFFDF5"/><stop offset="50%" stop-color="#FFE680"/><stop offset="100%" stop-color="#F59E0B"/></radialGradient>' +
        '</defs>' +
        '<g class="ham-lights-scale ham-house-fixed-tap" data-house-tap="lamp" transform="translate(0 0)">' +
        '<path d="M398 562 L518 362 L650 558" fill="none" stroke="#5A2E0E" stroke-width="3" opacity=".75"/>' +
        '<path d="M462 556 Q530 518 598 556" fill="none" stroke="#5A2E0E" stroke-width="2.4" opacity=".7"/>' +
        bSvg + '</g></svg>';
    }
    if (isDecorPlaced('lny_couplets')) {
      html += '<svg class="ham-deco-lights ham-cottage-anchored-svg is-couplets-svg" viewBox="0 0 720 1280" preserveAspectRatio="xMidYMin slice" aria-hidden="true">' +
        '<defs><linearGradient id="cplRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#EF4444"/><stop offset="100%" stop-color="#B91C1C"/></linearGradient></defs>' +
        '<g class="ham-couplet-scale ham-house-fixed-tap" data-house-tap="lamp" transform="translate(530 612) scale(0.68) translate(-530 -612)">' +
        '<rect x="478" y="538" width="104" height="22" rx="4" fill="url(#cplRed)" stroke="#FBBF24" stroke-width="2.5"/>' +
        '<text x="530" y="555" text-anchor="middle" font-size="14" font-weight="900" fill="#FEF08A" letter-spacing="3">新春大吉</text>' +
        '<rect x="467" y="576" width="22" height="114" rx="4" fill="url(#cplRed)" stroke="#FBBF24" stroke-width="2.5"/>' +
        '<text x="478" y="600" text-anchor="middle" font-size="15" font-weight="900" fill="#FEF08A">招</text>' +
        '<text x="478" y="626" text-anchor="middle" font-size="15" font-weight="900" fill="#FEF08A">財</text>' +
        '<text x="478" y="652" text-anchor="middle" font-size="15" font-weight="900" fill="#FEF08A">進</text>' +
        '<text x="478" y="678" text-anchor="middle" font-size="15" font-weight="900" fill="#FEF08A">寶</text>' +
        '<rect x="573" y="576" width="22" height="114" rx="4" fill="url(#cplRed)" stroke="#FBBF24" stroke-width="2.5"/>' +
        '<text x="584" y="600" text-anchor="middle" font-size="15" font-weight="900" fill="#FEF08A">萬</text>' +
        '<text x="584" y="626" text-anchor="middle" font-size="15" font-weight="900" fill="#FEF08A">事</text>' +
        '<text x="584" y="652" text-anchor="middle" font-size="15" font-weight="900" fill="#FEF08A">如</text>' +
        '<text x="584" y="678" text-anchor="middle" font-size="15" font-weight="900" fill="#FEF08A">意</text>' +
      '</g>' +
      '</svg>';
    }
    if (isDecorPlaced('lny_banner2027') || isDecorPlaced('ny_banner')) {
      /* v25.3.2: pure 3D golden 2027 + floating ingots artwork, no banner / ribbon / extra text */
      html += '<div class="ham-deco-banner is-sky-gold-2027 ham-house-fixed-tap" data-house-tap="lamp" aria-label="2027">' +
        '<img class="ham-sky-2027-art" src="assets/items/lny_banner2027.webp?v=25.11.12-cb9b3a6" alt="" aria-hidden="true" draggable="false">' +
      '</div>';
    }
    function lawnSlot(id, cls, tapKind, label, extraHtml) {
      var p = posMap[id] || DEFAULT_DECOR_POS[id] || { left: 50, top: 62 };
      var z = yardZIndexFor(id, p.top);
      return '<div class="ham-lny-slot ham-yard-item ' + cls + '" data-yard-id="' + id + '" data-decor-tap="' + tapKind + '" style="left:' + p.left + '%;top:' + p.top + '%;z-index:' + z + '" role="button" tabindex="0" aria-label="' + label + '">' +
        (extraHtml || '') + V25().itemSvg(id) +
        
      '</div>';
    }
    if (isDecorPlaced('lny_mahjong_lamp') || isDecorPlaced('hd_star_lamp')) {
      html += lawnSlot('hd_star_lamp', 'is-star-lamp is-tap-decor', 'lamp', 'Lucky Mahjong Lamp', '<span class="ham-lamp-halo" aria-hidden="true"></span>');
    }
    if (isDecorPlaced('lny_blossom')) {
      html += lawnSlot('lny_blossom', 'is-blossom is-tap-decor', 'blossom', 'Peach Blossom');
    }
    if (isDecorPlaced('hd_lion_buddy')) {
      html += lawnSlot('hd_lion_buddy', 'is-lion-buddy is-tap-decor', 'lion', 'Lucky Lion');
    }
    if (isDecorPlaced('hd_peach_bed')) {
      html += lawnSlot('hd_peach_bed', 'is-peach-bed is-tap-decor', 'blossom', 'Peach Flowerbed');
    }
    if (isDecorPlaced('hd_kumquat_pots')) {
      html += lawnSlot('hd_kumquat_pots', 'is-kumquat is-tap-decor', 'kumquat', 'Lucky Kumquat');
    }
    if (isDecorPlaced('hd_ingot_fountain')) {
      html += lawnSlot('hd_ingot_fountain', 'is-fountain is-tap-decor', 'fountain', 'Lucky Water Fountain', '<span class="ham-fountain-spray" aria-hidden="true"><i></i><i></i><i></i><i></i></span>');
    }
    if (isDecorPlaced('lny_ingot_cart')) {
      html += lawnSlot('lny_ingot_cart', 'is-ingot-cart is-tap-decor', 'cart', 'Gold Ingot Cart');
    }
    if (isDecorPlaced('hd_daruma_doll')) {
      html += lawnSlot('hd_daruma_doll', 'is-daruma is-tap-decor', 'daruma', 'Lucky Daruma');
    }
    if (valentineContentLive() && isDecorPlaced('val_heart_fountain')) {
      html += lawnSlot('val_heart_fountain', 'is-val-fountain is-tap-decor', 'fountain', 'Heart Marble Fountain');
    }
    if (valentineContentLive() && isDecorPlaced('val_rose_arch')) {
      html += lawnSlot('val_rose_arch', 'is-val-arch is-tap-decor', 'blossom', 'Rose Heart Arch');
    }
    if (V25().getActiveSeason && V25().getActiveSeason() === 'valentine') {
      html += '<div class="ham-val-petals" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>';
    }
    var fwSt = readGroundFwState();
    if (fwSt.tubes && fwSt.tubes.length) {
      fwSt.tubes.forEach(function (tb) {
        var z = 5 + Math.round((tb.top - 45) * 0.6);
        html += '<div class="ham-lny-slot ham-yard-item is-fw-tube' + (tb.popped ? ' is-popped' : ' is-fresh-coin') + '" data-yard-id="' + tb.id + '" data-fw-tube="' + tb.id + '" style="left:' + tb.left + '%;top:' + tb.top + '%;z-index:' + z + '" role="button" tabindex="0" aria-label="Firework Tube">' +
          '<span class="ham-fw-tube-glow" aria-hidden="true"></span>' +
          V25().itemSvg('lny_ground_firework') +
          
        '</div>';
      });
      html += '<button type="button" class="ham-light-all-fw" id="ham-light-all-fw">' + '<span>' + L({ 'zh-TW': '一起放煙火', 'zh-CN': '一起放烟花', en: 'Light All Fireworks', ja: 'みんなで花火', ko: '함께 불꽃놀이' }) + '</span></button>';
    }
    return html;
  }


  function parkGoldBanner() {
    var scene = document.getElementById('ham-scene');
    var deco = document.getElementById('ham-ny-deco-layer');
    if (!scene || !deco) return;
    scene.querySelectorAll(':scope > .ham-deco-banner').forEach(function (n) { n.remove(); });
    var b = deco.querySelector('.ham-deco-banner');
    if (b) scene.appendChild(b);
  }

  function syncHomeSeasonalDom() {
    var scene = document.getElementById('ham-scene');
    if (scene) { scene.classList.toggle('is-nightsky', seasonalHas('ny_nightsky')); scene.classList.toggle('is-deluxe-aurora', seasonalHas('ny_nightsky')); }
    var deco = document.getElementById('ham-ny-deco-layer');
    if (deco) { deco.innerHTML = renderHomeDecoHtml(); bindYardInteractions(); }
    parkGoldBanner();
    var heroEl = document.querySelector('#home-hamster-actor .ham-hero-img');
    if (heroEl) heroEl.src = myHeroSrc();
    var wear = document.getElementById('ham-wear-layer');
    if (wear) wear.innerHTML = renderHamsterWearHtml();
    var badge = document.getElementById('ham-col-badge');
    if (badge) badge.textContent = seasonalOwnedCount() + '/' + ((V25().LNY_ITEMS && V25().LNY_ITEMS.length) || 15);
  }

  function showLobbyToast(msg) {
    var old = document.getElementById('ham-lobby-toast');
    if (inviteFirstActive && old && old.classList.contains('is-invite-friend')) {
      inviteDeferredPopups.push({ key: 'toast-' + inviteDeferredPopups.length, fn: function () { showLobbyToast(msg); } });
      return;
    }
    if (old) old.remove();
    var el = document.createElement('div');
    el.id = 'ham-lobby-toast';
    el.className = 'ham-lobby-toast';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.remove(); }, 2200);
  }

  /* v25.4.1: every 本月限定 item is purchasable with coins via the standard preview + confirm modal */
  var SEASONAL_EXTRA_PRICES = { lny_lights: 500, lny_blossom: 500, lny_banner2027: 500 };
  function seasonalShopEntry(id) {
    var v = V25();
    var lists = [
      ['outfit:', v.WARDROBE_OUTFITS || []],
      ['head:', v.WARDROBE_HEADWEAR || []],
      ['handheld:', v.WARDROBE_HANDHELD || []],
      ['decor:', v.HOME_DECOR || []]
    ];
    for (var i = 0; i < lists.length; i++) {
      var hit = lists[i][1].filter(function (x) { return x.id === id; })[0];
      if (hit) return { key: lists[i][0] + id, price: Math.max(350, Number(hit.price) || SEASONAL_EXTRA_PRICES[id] || 350), cat: lists[i][0] };
    }
    return { key: 'decor:' + id, price: Math.max(350, SEASONAL_EXTRA_PRICES[id] || 350), cat: 'decor:' };
  }
  function seasonalShopPrice(id) { return seasonalShopEntry(id).price; }
  function openSeasonalBuy(id) {
    var it = (V25().LNY_ITEMS || []).filter(function (x) { return x.id === id; })[0];
    if (!it) return;
    var data = readSeasonal();
    if (data.events.newyear2027.owned.indexOf(id) >= 0) return;
    var ent = seasonalShopEntry(id);
    openBuyOrGiftChoice(ent.key, L(it.name), function () {
      if (!root.Economy || Economy.getState().coins < ent.price) {
        showLobbyToast(L({ 'zh-TW': '金幣不足！可到甜點市集補貨或過關賺金幣', 'zh-CN': '金币不足！可到甜点市集补货或过关赚金币', en: 'Not enough coins! Visit Sweet Shop or clear levels.', ja: 'コイン不足です！ショップかクリアでコインを集めよう', ko: '코인이 부족해요! 상점에서 채우거나 클리어로 모아요' }));
        openCollectionModal('monthly');
        return;
      }
      Economy.spend(ent.price);
      markSeasonalOwned(id);
      try {
        if (ent.cat === 'decor:') {
          var hd = readHomeDecor();
          if (hd.owned.indexOf(id) < 0) hd.owned.push(id);
          writeHomeDecor(hd);
        } else {
          var w = readWardrobe();
          if (w.owned.indexOf(id) < 0) w.owned.push(id);
          writeWardrobe(w);
        }
      } catch (eOwn) {}
      var d2 = readSeasonal();
      if (d2.events.newyear2027.equipped.indexOf(id) < 0) toggleSeasonalEquip(id);
      var coinN = document.getElementById('ham-coin-n');
      if (coinN && root.Economy) coinN.textContent = String(Economy.getState().coins);
      syncHomeSeasonalDom();
      showLobbyToast(L({ 'zh-TW': '已入手：', 'zh-CN': '已入手：', en: 'Unlocked: ', ja: '入手：', ko: '구매 완료: ' }) + L(it.name));
      openCollectionModal('monthly');
    }, goldCoinSvg(26) + ' ' + ent.price);
  }

  function openCollectionModal(tabOverride) {
    if (tabOverride) collectionTab = tabOverride;
    var tabs = [
      ['monthly', L({ 'zh-TW': '金幣商店', 'zh-CN': '金币商店', en: 'Coin Shop', ja: 'コインショップ', ko: '코인 상점' })],
      ['wardrobe', L({ 'zh-TW': '裝扮收藏', 'zh-CN': '装扮收藏', en: 'Wardrobe', ja: 'きせかえ', ko: '의상 옷장' })],
      ['homedecor', L({ 'zh-TW': '家園裝飾', 'zh-CN': '家园装饰', en: 'Home Decor', ja: 'おうち装飾', ko: '집 꾸미기' })]
    ];
    var tabsHtml = '<div class="ham-col3-tabs">' + tabs.map(function (tb) {
      return '<button type="button" class="ham-col3-tab' + (collectionTab === tb[0] ? ' is-on' : '') + '" data-col3-tab="' + tb[0] + '">' + tb[1] + '</button>';
    }).join('') + '</div>';

    var bodyHtml = '';
    var actions = [];
    var coinsNow = Math.max(0, Number(eco().coins) || 0);

    if (collectionTab === 'monthly') {
      var data = readSeasonal();
      var ev = data.events.newyear2027;
      var items = V25().LNY_ITEMS;
      var ownedN = items.filter(function (it) { return ev.owned.indexOf(it.id) >= 0; }).length;
      var pct = Math.round(ownedN / Math.max(1, items.length) * 100);
      var wearTxt = L({ 'zh-TW': '穿戴', 'zh-CN': '穿戴', en: 'Wear', ja: '着る', ko: '착용' });
      var takeOffTxt = L({ 'zh-TW': '脫下', 'zh-CN': '脱下', en: 'Take Off', ja: 'はずす', ko: '벗기' });
      var placeTxt = L({ 'zh-TW': '放置', 'zh-CN': '放置', en: 'Place', ja: '置く', ko: '배치' });
      var deleteTxt = L({ 'zh-TW': '刪除', 'zh-CN': '删除', en: 'Remove', ja: 'しまう', ko: '치우기' });
      var rarityLbl = {
        common: L({ 'zh-TW': '一般', 'zh-CN': '一般', en: 'Common', ja: '一般', ko: '일반' }),
        rare: L({ 'zh-TW': '稀有', 'zh-CN': '稀有', en: 'Rare', ja: 'レア', ko: '희귀' }),
        legendary: L({ 'zh-TW': '傳說', 'zh-CN': '传说', en: 'Ultra-Rare', ja: '伝説', ko: '전설' })
      };
      var cards = items.map(function (it) {
        var owned = ev.owned.indexOf(it.id) >= 0;
        var eq = ev.equipped.indexOf(it.id) >= 0 || (!isSeasonalWearable(it.id) && (homeDecorHas(it.id) || (it.id === 'lny_mahjong_lamp' && homeDecorHas('hd_star_lamp'))));
        var rar = it.rarity || 'common';
        return '<div class="ham-col-card is-rar-' + rar + (owned ? ' is-owned' : ' is-buyable') + (eq ? ' is-eq' : '') + '"' + (owned ? '' : ' data-col-buy="' + it.id + '" role="button" tabindex="0"') + '>' +
          '<span class="ham-col-rar is-' + rar + '">' + (rarityLbl[rar] || '') + '</span>' +
          '<div class="ham-col-ico is-popout">' + V25().itemSvg(it.id) + '</div>' +
          '<b>' + L(it.name) + '</b>' +
          (owned ? '<button type="button" class="ham-col-toggle' + (eq ? ' is-on' : '') + '" data-col-item="' + it.id + '">' + (isSeasonalWearable(it.id) ? (eq ? takeOffTxt : wearTxt) : (eq ? deleteTxt : placeTxt)) + '</button>' : '<span class="ham-ward-price ham-col-buy-price">' + goldCoinSvg(15) + ' <b>' + seasonalShopPrice(it.id) + '</b></span>') +
        '</div>';
      }).join('');
      var congratsBtn = ownedN >= items.length
        ? '<button type="button" class="ham-col-congrats-replay" id="ham-col-congrats-replay">' + L({ 'zh-TW': '15/15 慶祝與炫耀海報！', 'zh-CN': '15/15 庆祝与炫耀海报！', en: '15/15 Celebration & Brag Poster!', ja: '15/15 祝福＆シェアポスター！', ko: '15/15 축하 & 자랑 포스터!' }) + '</button>'
        : '';
      bodyHtml = '<div class="ham-col-wrap">' +
        (congratsBtn ? '<div class="ham-col-prog">' + congratsBtn + '</div>' : '') +
        '<div class="ham-col-grid">' + cards + '</div>' +
      '</div>';
      actions = [
        { label: L({ 'zh-TW': '恢復原裝扮', 'zh-CN': '恢复原装扮', en: 'Reset Outfit', ja: '衣装を元に戻す', ko: '의상 되돌리기' }), onClick: function () { resetOutfitOnly(); openCollectionModal(collectionTab); } }
      ];
    } else if (collectionTab === 'wardrobe') {
      var w = readWardrobe();
      var tryOutfit = wardTryOn && wardTryOn.cat === 'outfit' ? wardTryOn.id : '';
      var tryHead = wardTryOn && wardTryOn.cat === 'headwear' ? wardTryOn.id : '';
      var tryHand = wardTryOn && wardTryOn.cat === 'handheld' ? wardTryOn.id : '';
      var previewHead = tryHead || (wardTryOn && wardTryOn.cat !== 'headwear' ? w.headwear : w.headwear);
      var previewSrc = tryOutfit ? dressedForBreed(tryOutfit) : myHeroSrc();
      var previewHtml = '<div class="ham-ward-stage' + (wardTryOn ? ' is-tryon' : '') + '">' +
        '<div class="ham-ward-coins">' + goldCoinSvg(18) + ' <b>' + coinsNow + '</b></div>' +
        '<div class="ham-ward-hamster">' +
          '<img class="ham-ward-base" src="' + previewSrc + '" alt="Hamster Preview">' +
          (previewHead ? '<div class="ham-ward-ov is-head is-' + previewHead + '">' + V25().itemSvg(previewHead) + '</div>' : '') +
          (tryHand ? '<div class="ham-ward-ov is-try-hand is-' + tryHand + '">' + V25().itemSvg(tryHand) + '</div>' : '') +
          (seasonalHas('lny_red_envelope') ? '<div class="ham-ward-ov is-fu-env">' + V25().itemSvg('lny_red_envelope') + '</div>' : '') +
          (seasonalHas('lny_jp_fan') ? '<div class="ham-ward-ov is-fan">' + V25().itemSvg('lny_jp_fan') + '</div>' : '') +
        '</div>' +
      '</div>';
      var renderShelf = function (titleTxt, list, curEq) {
        return '<div class="ham-ward-sec"><h3>' + titleTxt + '</h3><div class="ham-ward-grid">' + list.map(function (it) {
          var owned = w.owned.indexOf(it.id) >= 0 || seasonalOwnedHas(it.id);
          var worn = curEq === it.id || (it.id === 'lny_lion_hat' && seasonalHas('lny_lion_hat'));
          // Pikmin Bloom rule: price tag COMPLETELY DISAPPEARS once owned!
          var adN = Math.min(3, Number(w.adCape) || 0);
          var adLabel = L({ 'zh-TW': '看廣告領取', 'zh-CN': '看广告领取', en: 'Watch Ads', ja: '広告で受取', ko: '광고 보고 받기' }) + ' (' + adN + '/3)';
          var wearOn = L({ 'zh-TW': '穿戴', 'zh-CN': '穿戴', en: 'Wear', ja: '着る', ko: '착용' });
          var wearOff = L({ 'zh-TW': '脫下', 'zh-CN': '脱下', en: 'Take Off', ja: 'はずす', ko: '벗기' });
          var footer = owned
            ? '<span class="ham-col-toggle' + (worn ? ' is-on' : '') + '">' + (worn ? wearOff : wearOn) + '</span>'
            : (it.adUnlock
                ? '<span class="ham-ward-adbtn">' + playAdIcon() + ' ' + adLabel + '</span>'
                : '<span class="ham-ward-price">' + goldCoinSvg(15) + ' <b>' + it.price + '</b></span>');
          var badge = (!owned && it.adUnlock) ? '<span class="ham-ward-hny">Happy New Year</span>' : '';
          return '<button type="button" class="ham-ward-card' + (owned ? ' is-owned' : '') + (worn ? ' is-worn' : '') + '" data-ward-id="' + it.id + '" data-ward-cat="' + it.cat + '">' +
            badge +
            '<div class="ham-ward-ico">' + V25().itemSvg(it.id) + '</div>' +
            '<b>' + L(it.name) + '</b>' +
            footer +
          '</button>';
        }).join('') + '</div></div>';
      };
      bodyHtml = '<div class="ham-ward-wrap">' + previewHtml +
        renderShelf(L({ 'zh-TW': '頭飾類', 'zh-CN': '头饰类', en: 'Headwear', ja: 'あたま飾り', ko: '머리 장식' }), V25().WARDROBE_HEADWEAR, w.headwear) +
        renderShelf(L({ 'zh-TW': '衣服類', 'zh-CN': '衣服类', en: 'Outfits', ja: 'お洋服', ko: '의상' }), V25().WARDROBE_OUTFITS, w.outfit) +
        renderShelf(L({ 'zh-TW': '手持類', 'zh-CN': '手持类', en: 'Handheld', ja: 'もちもの', ko: '손에 들기' }), V25().WARDROBE_HANDHELD || [], '') +
      '</div>';
    } else {
      var hd = readHomeDecor();
      bodyHtml = '<div class="ham-hd-wrap">' +
        '<div class="ham-hd-top"><span class="ham-ward-coins">' + goldCoinSvg(18) + ' <b>' + coinsNow + '</b></span></div>' +
        '<div class="ham-hd-grid">' + V25().HOME_DECOR.map(function (it) {
          var owned = hd.owned.indexOf(it.id) >= 0 || seasonalOwnedHas(it.id) || (it.id === 'lny_mahjong_lamp' && hd.owned.indexOf('hd_star_lamp') >= 0);
          var placed = hd.equipped.indexOf(it.id) >= 0 || seasonalHas(it.id) || (it.id === 'lny_mahjong_lamp' && (seasonalHas('hd_star_lamp') || hd.equipped.indexOf('hd_star_lamp') >= 0));
          // Pikmin Bloom rule: price tag COMPLETELY DISAPPEARS once owned!
          var placeTxt = L({ 'zh-TW': '放置', 'zh-CN': '放置', en: 'Place', ja: '置く', ko: '배치' });
          var deleteTxt = L({ 'zh-TW': '刪除', 'zh-CN': '删除', en: 'Remove', ja: 'しまう', ko: '치우기' });
          var footer = owned
            ? '<span class="ham-col-toggle' + (placed ? ' is-on' : '') + '">' + (placed ? deleteTxt : placeTxt) + '</span>'
            : '<span class="ham-ward-price">' + goldCoinSvg(15) + ' <b>' + it.price + '</b></span>';
          return '<button type="button" class="ham-ward-card is-hd' + (owned ? ' is-owned' : '') + (placed ? ' is-worn' : '') + '" data-hd-id="' + it.id + '">' +
            '<div class="ham-ward-ico">' + V25().itemSvg(it.id) + '</div>' +
            '<b>' + L(it.name) + '</b>' +
            footer +
          '</button>';
        }).join('') + '</div>' +
      '</div>';
    }

    if (!actions.length) {
      actions = [{ label: L({ 'zh-TW': '恢復原裝扮', 'zh-CN': '恢复原装扮', en: 'Reset Outfit', ja: '衣装を元に戻す', ko: '의상 되돌리기' }), onClick: function () { resetOutfitOnly(); openCollectionModal(collectionTab); } }];
    }

    modal(L({ 'zh-TW': '2027 新春裝扮與家園', 'zh-CN': '2027 新春装扮与家园', en: '2027 Lunar New Year Studio', ja: '2027 春節きせかえ＆おうち', ko: '2027 설날 의상 & 집 꾸미기' }), tabsHtml + bodyHtml, actions);

    var host = document.getElementById('ham-home-modal');
    if (!host) return;
    host.querySelectorAll('[data-col3-tab]').forEach(function (btn) {
      btn.onclick = function () { openCollectionModal(btn.getAttribute('data-col3-tab')); };
    });
    host.querySelectorAll('[data-col-buy]').forEach(function (card) {
      card.onclick = function () { openSeasonalBuy(card.getAttribute('data-col-buy')); };
    });
    host.querySelectorAll('[data-col-item]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-col-item');
        var nowOn = toggleSeasonalEquip(id);
        openCollectionModal('monthly');
        if (nowOn && MOVABLE_LAWN_IDS.indexOf(id) >= 0) showLobbyToast(placedLawnHint());
      };
    });
    var replayBtn = document.getElementById('ham-col-congrats-replay');
    if (replayBtn) replayBtn.onclick = function () { showCollectionCongratsModal(true); };

    host.querySelectorAll('[data-ward-id]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-ward-id');
        var cat = btn.getAttribute('data-ward-cat');
        var list = cat === 'headwear' ? V25().WARDROBE_HEADWEAR : (cat === 'handheld' ? (V25().WARDROBE_HANDHELD || []) : V25().WARDROBE_OUTFITS);
        var it = list.filter(function (x) { return x.id === id; })[0];
        if (!it) return;
        var w = readWardrobe();
        if (w.owned.indexOf(id) >= 0 || seasonalOwnedHas(id)) {
          if (w.owned.indexOf(id) < 0) w.owned.push(id);
          if (cat === 'handheld') {
            markSeasonalEquipped(id, !seasonalHas(id));
          } else if (cat === 'headwear') {
            w.headwear = (w.headwear === id ? '' : id);
            if (id === 'lny_lion_hat') markSeasonalEquipped(id, w.headwear === id);
          } else w.outfit = (w.outfit === id ? '' : id);
          writeWardrobe(w);
          syncHomeSeasonalDom();
          openCollectionModal('wardrobe');
          return;
        }
        wardTryOn = { cat: cat, id: id };
        openCollectionModal('wardrobe');
        if (it.adUnlock) {
          var grant = function () {
            var ww = readWardrobe();
            ww.adCape = Math.min(3, (Number(ww.adCape) || 0) + 1);
            if (ww.adCape >= 3) {
              if (ww.owned.indexOf(id) < 0) ww.owned.push(id);
              ww.outfit = id;
              markSeasonalOwned(id);
              markSeasonalEquipped(id, true);
            }
            writeWardrobe(ww);
            wardTryOn = null;
            syncHomeSeasonalDom();
            openCollectionModal('wardrobe');
          };
          openWardrobeAdPreview(id, L(it.name), grant);
          return;
        }
        openBuyOrGiftChoice((cat === 'headwear' ? 'head:' : cat === 'handheld' ? 'handheld:' : 'outfit:') + id, L(it.name), function () {
        if (!root.Economy || Economy.getState().coins < it.price) {
          showLobbyToast(L({ 'zh-TW': '金幣不足！可到甜點市集補貨或過關賺金幣', 'zh-CN': '金币不足！可到甜点市集补货或过关赚金币', en: 'Not enough coins! Visit Sweet Shop or clear levels.', ja: 'コイン不足です！ショップで補充できます', ko: '코인이 부족해요! 상점에서 충전해 보세요' }));
          return;
        }
        Economy.spend(it.price);
        if (w.owned.indexOf(id) < 0) w.owned.push(id);
        if (cat === 'handheld') markSeasonalEquipped(id, true);
        else if (cat === 'headwear') {
          w.headwear = id;
          if (id === 'lny_lion_hat') markSeasonalEquipped(id, true);
        } else w.outfit = id;
        markSeasonalOwned(id);
        writeWardrobe(w);
        syncHomeSeasonalDom();
        showLobbyToast(L({ 'zh-TW': '已入手並穿戴：', 'zh-CN': '已入手并穿戴：', en: 'Unlocked & worn: ', ja: '入手＆着用：', ko: '구매 & 착용: ' }) + L(it.name));
        openCollectionModal('wardrobe');
        });
      };
    });

    host.querySelectorAll('[data-hd-id]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-hd-id');
        var it = V25().HOME_DECOR.filter(function (x) { return x.id === id; })[0];
        if (!it) return;
        var hd = readHomeDecor();
        if (hd.owned.indexOf(id) >= 0 || seasonalOwnedHas(id) || (id === 'lny_mahjong_lamp' && hd.owned.indexOf('hd_star_lamp') >= 0)) {
          var currentlyPlaced = hd.equipped.indexOf(id) >= 0 || seasonalHas(id) || (id === 'lny_mahjong_lamp' && (hd.equipped.indexOf('hd_star_lamp') >= 0 || seasonalHas('hd_star_lamp')));
          var placing = !currentlyPlaced;
          var i = hd.equipped.indexOf(id);
          if (currentlyPlaced) { if (i >= 0) hd.equipped.splice(i, 1); }
          else if (i < 0) hd.equipped.push(id);
          if (hd.owned.indexOf(id) < 0) hd.owned.push(id);
          markSeasonalOwned(id);
          markSeasonalEquipped(id, placing);
          writeHomeDecor(hd);
          if (placing) resetPlacedDecorToCenter(id);
          syncHomeSeasonalDom();
          openCollectionModal('homedecor');
          if (placing && MOVABLE_LAWN_IDS.indexOf(id) >= 0) showLobbyToast(placedLawnHint());
          return;
        }
        openBuyOrGiftChoice('decor:' + id, L(it.name), function () {
        if (!root.Economy || Economy.getState().coins < it.price) {
          showLobbyToast(L({ 'zh-TW': '金幣不足！可到甜點市集補貨或過關賺金幣', 'zh-CN': '金币不足！可到甜点市集补货或过关赚金币', en: 'Not enough coins! Visit Sweet Shop or clear levels.', ja: 'コイン不足です！ショップで補充できます', ko: '코인이 부족해요! 상점에서 충전해 보세요' }));
          return;
        }
        Economy.spend(it.price);
        if (hd.owned.indexOf(id) < 0) hd.owned.push(id);
        var wasPlacedBuy = hd.equipped.indexOf(id) >= 0 || seasonalHas(id);
        if (hd.equipped.indexOf(id) < 0) hd.equipped.push(id);
        markSeasonalOwned(id);
        markSeasonalEquipped(id, true);
        writeHomeDecor(hd);
        if (!wasPlacedBuy) resetPlacedDecorToCenter(id);
        syncHomeSeasonalDom();
        showLobbyToast(L({ 'zh-TW': '已布置於家園：', 'zh-CN': '已布置于家园：', en: 'Placed in yard: ', ja: 'おうちに配置：', ko: '집에 배치 완료: ' }) + L(it.name));
        openCollectionModal('homedecor');
        });
      };
    });
  }

  /* Live Home Fireworks Canvas + Autonomous Walking/Swaying/Bouncing Hamster */
  var fwRaf = 0;
  /* v25.11.12 perf: home effects stop their rAF loop while paused. Hidden pages resume on visibilitychange;
     a covered home (modal, game) is re-checked every 500 ms instead of drawing 30-60 frames a second. */
  var homeFxWake = {};
  function homeFxCancelWake(name) {
    var w = homeFxWake[name];
    if (!w) return;
    if (w.timer) clearTimeout(w.timer);
    if (w.onVis) document.removeEventListener('visibilitychange', w.onVis);
    homeFxWake[name] = null;
  }
  function homeFxSleep(name, resume) {
    homeFxCancelWake(name);
    var w = homeFxWake[name] = {};
    var go = function () { homeFxCancelWake(name); resume(); };
    if (document.hidden) {
      w.onVis = function () { if (!document.hidden) go(); };
      document.addEventListener('visibilitychange', w.onVis);
    } else {
      w.timer = setTimeout(go, 500);
    }
  }
  var wanderTimer = 0;
  function playPokeChime() {
    if (root.Feel && !root.Feel.read().sound) return;
    try {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return;
      var c = root.__hamsterAudioCtx;
      if (!c || c.state === 'closed') {
        c = new AC();
        root.__hamsterAudioCtx = c;
      }
      if (c.state === 'suspended' || c.state === 'interrupted') {
        try { var pr = c.resume(); if (pr && pr.catch) pr.catch(function () {}); } catch (eR) {}
      }
      var now = c.currentTime;
      [587.3, 880, 1174.6].forEach(function (freq, idx) {
        var o = c.createOscillator();
        var g = c.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(freq, now + idx * 0.055);
        g.gain.setValueAtTime(0.001, now + idx * 0.055);
        g.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.055 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.055 + 0.22);
        o.connect(g); g.connect(c.destination);
        o.start(now + idx * 0.055); o.stop(now + idx * 0.055 + 0.24);
      });
    } catch (e) {}
  }


  // v25.11.1：新年禮物衣服連結直達「毛領唐裝小披風」的看廣告領取卡
  function openNewYearGiftOutfitAd() {
    var giftId = 'lny_cape';
    openCollectionModal('wardrobe');
    var focus = function () {
      var card = document.querySelector('#ham-home-modal [data-ward-id="' + giftId + '"]');
      if (!card) return;
      var scrollBox = card.closest('.ham-pop-scroll');
      if (scrollBox) {
        var cr = card.getBoundingClientRect();
        var sr = scrollBox.getBoundingClientRect();
        var top = scrollBox.scrollTop + (cr.top - sr.top) - (sr.height - cr.height) / 2;
        scrollBox.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      } else {
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      card.classList.remove('is-ny-gift-focus');
      void card.offsetWidth;
      card.classList.add('is-ny-gift-focus');
      var w = readWardrobe();
      var owned = w.owned.indexOf(giftId) >= 0 || seasonalOwnedHas(giftId);
      if (!owned) card.click();
      // card.click() re-renders the wardrobe, so restore center scroll + highlight afterwards.
      setTimeout(function () {
        var again = document.querySelector('#ham-home-modal [data-ward-id="' + giftId + '"]');
        if (!again) return;
        var scrollBox = again.closest('.ham-pop-scroll');
        if (scrollBox) {
          var cr = again.getBoundingClientRect();
          var sr = scrollBox.getBoundingClientRect();
          var top = scrollBox.scrollTop + (cr.top - sr.top) - (sr.height - cr.height) / 2;
          scrollBox.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        }
        again.classList.remove('is-ny-gift-focus');
        void again.offsetWidth;
        again.classList.add('is-ny-gift-focus');
      }, 180);
    };
    requestAnimationFrame(function () { setTimeout(focus, 80); });
  }

  var EVENT_INTRO_KEY = 'hamster_event_intro_seen_2027_lny';
  var _pendingEventLaunch = false;
  function isOnCleanHomeScreen() {
    var home = document.getElementById('ham-home');
    if (!home || home.hidden || getComputedStyle(home).display === 'none') return false;
    var app = document.querySelector('.ham-app');
    if (app && !app.hidden && getComputedStyle(app).display !== 'none') return false;
    if (document.querySelector('.ham-modal:not([hidden]), .ham-home-modal:not([hidden]), .ham-rate25-ov, .ham-daily-card, .ham-fail-card, .ham-oos-card')) return false;
    return true;
  }
  function maybeShowEventLaunch() {
    if (deferUntilInviteToast('event', function () { maybeShowEventLaunch(); })) return;
    try { if (localStorage.getItem(EVENT_INTRO_KEY) === '1') { _pendingEventLaunch = false; return; } } catch (e) {}
    if (document.getElementById('event-launch-popup')) return;
    if (!isOnCleanHomeScreen()) {
      _pendingEventLaunch = true;
      return;
    }
    _pendingEventLaunch = false;
    var ov = document.createElement('div');
    ov.id = 'event-launch-popup';
    ov.className = 'ham-event-launch';
    ov.innerHTML =
      '<div class="ham-event-launch-card" role="dialog" aria-label="Happy New Year">' +
        '<button type="button" class="ham-event-launch-x" id="ham-event-launch-x" aria-label="close">×</button>' +
        '<h2 class="ham-event-launch-title"><span class="ham-hny-bouncy">Happy New Year!</span></h2>' +
        '<p class="ham-event-launch-sub">' + (V25().cute2027Html ? V25().cute2027Html() : '2027') + ' ' + L({ 'zh-TW': '新春限定活動開跑！', 'zh-CN': '新春限定活动开跑！', en: 'Lunar New Year Event!', ja: '春節イベント開催中！', ko: '설날 한정 이벤트!' }) + '</p>' +
        '<div class="ham-event-launch-hero">' +
          '<img src="assets/dressed/lny_cape.webp?v=25.11.12-cb9b3a6" alt="Hamster in white-fur Tang cape">' +
          '<span class="ham-el-float is-coin">' + V25().itemSvg('lny_red_envelope') + '</span>' +
        '</div>' +
        '<div class="ham-event-launch-hi">' +
          '<span>' + L({ 'zh-TW': '看廣告免費領「毛領紅唐裝小披風」', 'zh-CN': '看广告免费领「毛领红唐装小披风」', en: 'Watch ads for Free Fur-Trim Tang Cape', ja: '広告で無料「白ファー唐装マント」', ko: '광고 보고 무료 「털깃 당나라 망토」' }) + '</span>' +
        '</div>' +
        '<button type="button" class="ham-event-launch-cta" id="ham-event-launch-cta">' + L({ 'zh-TW': '馬上逛活動！', 'zh-CN': '马上逛活动！', en: 'Explore Event!', ja: 'イベントを見る！', ko: '이벤트 보러 가기!' }) + '</button>' +
      '</div>';
    document.body.appendChild(ov);
    function markSeen() { try { localStorage.setItem(EVENT_INTRO_KEY, '1'); } catch (e) {} ov.remove(); }
    document.getElementById('ham-event-launch-x').onclick = function () { markSeen(); };
    document.getElementById('ham-event-launch-cta').onclick = function () {
      markSeen();
      openNewYearGiftOutfitAd();
    };
    var hi = ov.querySelector('.ham-event-launch-hi');
    if (hi) {
      hi.setAttribute('role', 'button');
      hi.setAttribute('tabindex', '0');
      hi.style.cursor = 'pointer';
      hi.onclick = function () { markSeen(); openNewYearGiftOutfitAd(); };
    }
  }


  function buildGardenRunway(actor) {
    var hero = actor.querySelector('.ham-hero-img');
    var scene = document.getElementById('ham-scene');
    if (!hero || !scene) return [];
    var hr = hero.getBoundingClientRect();
    var sr = scene.getBoundingClientRect();
    var baseCx = hr.left + hr.width / 2;
    var baseFeet = hr.bottom;
    var vw = window.innerWidth || 390;
    var vh = window.innerHeight || 844;
    function beside(sel, side, drop) {
      var el = document.querySelector(sel);
      if (!el) return null;
      var r = el.getBoundingClientRect();
      if (r.width < 4 || r.right < sr.left + 8 || r.left > sr.right - 8) return null;
      var cx = r.left + r.width / 2 + side * Math.max(34, r.width * 0.72);
      var feet = r.bottom + (drop || 8);
      var minX = sr.left + sr.width * 0.24;
      var maxX = sr.left + sr.width * 0.76;
      if (cx < minX) cx = minX;
      if (cx > maxX) cx = maxX;
      var minFeet = sr.top + sr.height * 0.60;
      var maxFeet = sr.top + sr.height * 0.84;
      if (feet < minFeet) feet = minFeet;
      if (feet > maxFeet) feet = maxFeet;
      return {
        x: (cx - baseCx) / vw * 100,
        y: (feet - baseFeet) / vh * 100
      };
    }
    var route = [
      beside('.is-couplets', -1, 46),
      beside('.is-blossom', 1, 10),
      beside('.is-lion-buddy', 1, 6),
      beside('.is-daruma', 1, 4),
      { x: 0, y: (Math.min(sr.top + sr.height * 0.84, baseFeet + vh * 0.08) - baseFeet) / vh * 100 },
      beside('.is-ingot-cart', -1, 2),
      beside('.is-fountain', -1, 8),
      beside('.is-peach-bed', 1, 2)
    ].filter(Boolean);
    return route;
  }

  function homeFaceLayerHtml() {
    return '<span class="ham-face-layer" id="ham-face-layer" aria-hidden="true">' +
      '<i class="ham-lid is-l"></i><i class="ham-lid is-r"></i>' +
      '<i class="ham-happy-eye is-l"></i><i class="ham-happy-eye is-r"></i>' +
      '<i class="ham-eye-spark is-l"></i><i class="ham-eye-spark is-r"></i>' +
      '<i class="ham-blush is-l"></i><i class="ham-blush is-r"></i>' +
    '</span>';
  }
  function homePetHeartSvg() {
    return '<svg viewBox="0 0 32 30" aria-hidden="true"><defs><radialGradient id="hamPetHg" cx="35%" cy="28%" r="75%"><stop offset="0" stop-color="#FFD1E6"/><stop offset=".45" stop-color="#FF7EB6"/><stop offset="1" stop-color="#FF5C9E"/></radialGradient></defs><path d="M16 28 C6 21 1 15 1 9.5 C1 4.8 4.6 1.5 8.8 1.5 C11.8 1.5 14.4 3.2 16 5.8 C17.6 3.2 20.2 1.5 23.2 1.5 C27.4 1.5 31 4.8 31 9.5 C31 15 26 21 16 28 Z" fill="url(#hamPetHg)" stroke="#E8437F" stroke-width="1.2"/><ellipse cx="9" cy="8" rx="3.2" ry="2" fill="#fff" opacity=".85" transform="rotate(-30 9 8)"/></svg>';
  }
  function homePetStarSvg() {
    return '<svg viewBox="0 0 32 32" aria-hidden="true"><defs><radialGradient id="hamPetSg" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#FFFBD6"/><stop offset=".5" stop-color="#FFD84A"/><stop offset="1" stop-color="#FFAE12"/></radialGradient></defs><path d="M16 1 C17.4 9.6 22.4 14.6 31 16 C22.4 17.4 17.4 22.4 16 31 C14.6 22.4 9.6 17.4 1 16 C9.6 14.6 14.6 9.6 16 1 Z" fill="url(#hamPetSg)" stroke="#E08A00" stroke-width="1.1" stroke-linejoin="round"/></svg>';
  }

  function initHomeLiveEffects() {
    if (fwRaf) { cancelAnimationFrame(fwRaf); fwRaf = 0; }
    homeFxCancelWake('fw');
    if (wanderTimer) { clearTimeout(wanderTimer); wanderTimer = 0; }

    // 1. Living Hamster Wander & Tap/Poke
    var actor = document.getElementById('home-hamster-actor');
    var mover = document.getElementById('ham-actor-mover');
    var flip = document.getElementById('ham-actor-flip');
    var body = document.getElementById('ham-actor-body');
    var fx = document.getElementById('ham-poke-fx');
    if (root.__hamRunwayRaf) { cancelAnimationFrame(root.__hamRunwayRaf); root.__hamRunwayRaf = 0; }
    homeFxCancelWake('runway');
    if (actor && mover && flip && body) {
      var spots = buildGardenRunway(actor);
      if (spots.length < 2) spots = [{ x: -14, y: 0 }, { x: 0, y: 2 }, { x: 14, y: 0 }, { x: 0, y: 4 }];
      var baseSpots = spots.slice();
      function centerDecor() {
        var found = null;
        document.querySelectorAll('#ham-ny-deco-layer .ham-yard-item[data-yard-id]').forEach(function (el) {
          if (el.getAttribute('data-fw-tube')) return;
          var l = parseFloat(el.style.left);
          if (isFinite(l) && Math.abs(l - 50) < 12) found = el;
        });
        return found;
      }
      function sideSpots(el) {
        var vw = window.innerWidth || 390;
        var w = (el && el.offsetWidth) || 110;
        var hw = (actor.offsetWidth || 160) * 0.32;
        var off = Math.min(vw * 0.27, w * 0.5 + hw * 0.8) / vw * 100;
        return [{ x: off, y: 1 }, { x: off * 0.92, y: 3 }, { x: off, y: 0 }];
      }
      var aside = centerDecor();
      if (aside) spots = sideSpots(aside);
      var si = 0;
      var x = aside ? spots[0].x : 0, y = aside ? spots[0].y : 0;
      var tx = spots[1].x, ty = spots[1].y;
      var mode = 'walk';
      var pauseUntil = 0;
      var last = performance.now();
      var face = 1;
      var segLen = 1, segDone = 0;
      var sh = actor.querySelector('.ham-actor-shadow');
      var lastStep = 0;
      var yMin = spots[0].y, yMax = spots[0].y;
      spots.forEach(function (sp) { if (sp.y < yMin) yMin = sp.y; if (sp.y > yMax) yMax = sp.y; });
      function depthScale(yy) {
        var span = yMax - yMin;
        var t = span < 0.4 ? 0.5 : (yy - yMin) / span;
        if (t < 0) t = 0; if (t > 1) t = 1;
        return 0.78 + t * 0.32;
      }
      function homeFxPaused() {
        if (document.hidden) return true;
        var home = document.getElementById('ham-home');
        if (!home || home.hidden || getComputedStyle(home).display === 'none') return true;
        var hm = document.getElementById('ham-home-modal');
        if (hm && !hm.hidden) return true;
        var gm = document.getElementById('ham-modal');
        if (gm && !gm.hidden) return true;
        if (document.querySelector('#ham-home-modal.is-open, .ham-pop-ov, #hpass-overlay, .ham-ov.is-open, .ham-ad, .hpass-overlay')) return true;
        return false;
      }
      function tickRunway(now) {
        if (!document.getElementById('home-hamster-actor')) { root.__hamRunwayRaf = 0; return; }
        if (homeFxPaused()) {
          root.__hamRunwayRaf = 0;
          homeFxSleep('runway', function () { last = performance.now(); root.__hamRunwayRaf = requestAnimationFrame(tickRunway); });
          return;
        }
        root.__hamRunwayRaf = requestAnimationFrame(tickRunway);
        if (now - lastStep < 33) return;
        lastStep = now;
        if (root.__hamStepAside || (aside && !centerDecor())) {
          root.__hamStepAside = false;
          aside = centerDecor();
          spots = aside ? sideSpots(aside) : baseSpots;
          si = 0;
          tx = spots[0].x; ty = spots[0].y;
          if (aside) { x = tx; y = ty; }
          mode = 'walk';
          segLen = Math.max(0.5, Math.sqrt((tx - x) * (tx - x) + (ty - y) * (ty - y)));
          segDone = 0;
        }
        var dt = Math.min(0.08, (now - last) / 1000);
        last = now;
        if (mode === 'pause') {
          body.classList.remove('is-walk');
          body.classList.add('is-look');
          if (now >= pauseUntil) {
            si = (si + 1) % spots.length;
            tx = spots[si].x; ty = spots[si].y;
            mode = 'walk';
            segLen = Math.max(0.5, Math.sqrt((tx - x) * (tx - x) + (ty - y) * (ty - y)));
            segDone = 0;
            body.classList.remove('is-look');
          }
        } else {
          var dx = tx - x, dy = ty - y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 0.35) {
            x = tx; y = ty;
            mode = 'pause';
            pauseUntil = now + 2000 + Math.random() * 2000;
            body.classList.remove('is-walk');
            body.classList.add('is-look');
          } else {
            var prog = Math.min(1, segDone / segLen);
            var ease = 0.35 + 0.65 * Math.sin(Math.PI * prog);
            var sp = 6.4 * ease;
            var step = Math.min(dist, sp * dt);
            segDone += step;
            x += dx / dist * step;
            y += dy / dist * step;
            if (Math.abs(dx) > 0.15) face = dx < 0 ? -1 : 1;
            body.classList.add('is-walk');
            body.classList.remove('is-look');
          }
        }
        var sc = depthScale(y);
        if (!root.__hamCamPose) {
        mover.style.transform = 'translate(' + x.toFixed(2) + 'vw,' + y.toFixed(2) + 'vh) scale(' + sc.toFixed(3) + ')';
        flip.style.transform = 'scaleX(' + face + ')';
        }
        actor.style.zIndex = String(3 + Math.round(sc * 3));
        if (sh) sh.style.transform = 'translateX(-50%) scale(' + (0.75 + sc * 0.35).toFixed(3) + ')';
      }
      root.__hamRunwayRaf = requestAnimationFrame(tickRunway);
    }
    if (actor) {
      var poke = function () {
        if (!body || !fx) return;
        body.classList.remove('is-poke');
        void body.offsetWidth;
        body.classList.add('is-poke');
        playPokeChime();
        body.classList.remove('is-happy');
        void body.offsetWidth;
        body.classList.add('is-happy');
        var faceHappy = document.getElementById('ham-face-layer');
        if (faceHappy) faceHappy.classList.add('is-happy');
        setTimeout(function () { body.classList.remove('is-happy'); if (faceHappy) faceHappy.classList.remove('is-happy'); }, 1300);
        var nParts = 6 + Math.floor(Math.random() * 3);
        for (var i = 0; i < nParts; i++) {
          var sp = document.createElement('span');
          var isStar = (i % 3) === 2;
          sp.className = 'ham-poke-heart ham-pet-particle' + (isStar ? ' is-star' : ' is-heart');
          sp.innerHTML = isStar ? homePetStarSvg() : homePetHeartSvg();
          sp.style.setProperty('--sway', (i % 2 ? 1 : -1) * (8 + Math.round(Math.random() * 10)) + 'px');
          sp.style.width = (isStar ? 18 + Math.round(Math.random() * 8) : 22 + Math.round(Math.random() * 10)) + 'px';
          sp.style.left = (25 + Math.random() * 50) + '%';
          sp.style.setProperty('--dx', Math.round(Math.random() * 48 - 24) + 'px');
          sp.style.animationDelay = (i * 0.06) + 's';
          fx.appendChild(sp);
          (function (node) { setTimeout(function () { if (node.parentNode) node.remove(); }, 1700); })(sp);
        }
      };
      actor.onclick = poke;
      actor.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); poke(); } };
    }
    if (root.__hamBlinkTimer) { clearTimeout(root.__hamBlinkTimer); root.__hamBlinkTimer = 0; }
    (function scheduleBlink() {
      root.__hamBlinkTimer = setTimeout(function () {
        var faceEl = document.getElementById('ham-face-layer');
        if (!faceEl) { root.__hamBlinkTimer = 0; return; }
        if (!document.hidden && !faceEl.classList.contains('is-happy')) {
          var curious = Math.random() < 0.25;
          faceEl.classList.remove('is-blink', 'is-curious');
          void faceEl.offsetWidth;
          faceEl.classList.add(curious ? 'is-curious' : 'is-blink');
          setTimeout(function () { faceEl.classList.remove('is-blink', 'is-curious'); }, curious ? 900 : 260);
        }
        scheduleBlink();
      }, 3000 + Math.random() * 2000);
    })();

    // 2. Live HTML5 Canvas New Year Fireworks (vivid festive sky bursts, pauses when document.hidden)
    var canvas = document.getElementById('ham-fw-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var dpr = 1;
    function resize() {
      if (!canvas.parentNode) return;
      canvas.width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    }
    resize();
    var sparks = [];
    var colors = ['#FFE066', '#FF5A79', '#5CF0FF', '#FFF6C2', '#FF9F43', '#9BFF78', '#FFB3E6'];
    function spawnBurst(normX, normY, big) {
      var w = canvas.width, h = canvas.height;
      var cx = w * (normX != null ? normX : (0.14 + Math.random() * 0.72));
      var cy = h * (normY != null ? normY : (0.11 + Math.random() * 0.25));
      var col = colors[Math.floor(Math.random() * colors.length)];
      var count = big ? 24 : 18;
      for (var i = 0; i < count; i++) {
        var ang = (Math.PI * 2 * i / count) + (Math.random() * 0.14);
        var spd = (big ? 2.6 : 1.95) * dpr * (0.55 + Math.random() * 0.85);
        sparks.push({ x: cx, y: cy, px: cx, py: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 1, decay: 0.011 + Math.random() * 0.008, col: col, r: (big ? 3.4 : 2.7) * dpr });
      }
    }
    root.__hamSpawnSkyBurst = spawnBurst;
    spawnBurst(0.26, 0.18, true);
    spawnBurst(0.74, 0.22, true);
    setTimeout(function () { if (document.getElementById('ham-fw-canvas')) spawnBurst(0.50, 0.15, true); }, 360);
    var lastBurst = performance.now();
    var lastFwDraw = 0;
    function fwPaused() {
      if (document.hidden) return true;
      var home = document.getElementById('ham-home');
      if (!home || home.hidden || getComputedStyle(home).display === 'none') return true;
      var hm = document.getElementById('ham-home-modal');
      if (hm && !hm.hidden) return true;
      var gm = document.getElementById('ham-modal');
      if (gm && !gm.hidden) return true;
      if (document.querySelector('#ham-home-modal.is-open, .ham-pop-ov, #hpass-overlay, .ham-ov.is-open, .ham-ad, .hpass-overlay')) return true;
      return false;
    }
    function tick(now) {
      if (!document.getElementById('ham-fw-canvas')) { fwRaf = 0; return; }
      if (fwPaused()) {
        fwRaf = 0;
        homeFxSleep('fw', function () { lastBurst = performance.now(); fwRaf = requestAnimationFrame(tick); });
        return;
      }
      fwRaf = requestAnimationFrame(tick);
      if (now - lastFwDraw < 40) return;
      lastFwDraw = now;
      if (canvas.width !== Math.floor(canvas.clientWidth * dpr)) resize();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (now - lastBurst > 1700) { lastBurst = now; spawnBurst(); }
      for (var i = sparks.length - 1; i >= 0; i--) {
        var s = sparks[i];
        s.px = s.x; s.py = s.y;
        s.x += s.vx; s.y += s.vy;
        s.vy += 0.025 * dpr;
        s.vx *= 0.982; s.vy *= 0.982;
        s.life -= s.decay;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, s.life * 0.85);
        ctx.strokeStyle = s.col;
        ctx.lineWidth = s.r * 0.9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * (0.45 + 0.45 * s.life), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    fwRaf = requestAnimationFrame(tick);
    bindYardInteractions();
    maybeShowGroundFwSurprise();
  }


  /* ===== v12: CRISP 3D GOLD COIN SVG, OFFLINE MODE, QUICK-SNAP POSTCARD & MUTUAL REFERRAL ===== */
  var _goldCoinSeq = 0;
  function playAdIcon() {
    return '<svg class="ham-play3d" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><defs><linearGradient id="play3d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF7C2"/><stop offset="1" stop-color="#F59E0B"/></linearGradient></defs><circle cx="12" cy="12" r="10" fill="url(#play3d)" stroke="#92400E" stroke-width="1.6"/><path d="M10 7.5 L17 12 L10 16.5 Z" fill="#7C2D12"/><ellipse cx="9" cy="8" rx="3" ry="1.4" fill="#fff" opacity=".7"/></svg>';
  }
  function goldCoinSvg(px) {
    var s = px || 18;
    return '<img class="ham-gold-coin-svg" src="assets/items/ui_coin_gold.webp?v=25.11.12-cb9b3a6" width="' + s + '" height="' + s + '" alt="" draggable="false" aria-hidden="true">';
  }

  function cameraLogoSvg() {
    return '<svg class="ham-cam-logo" viewBox="0 0 64 64" aria-hidden="true">' +
      '<defs>' +
        '<radialGradient id="camGoldBg" cx="35%" cy="25%" r="72%"><stop offset="0" stop-color="#FFFDF0"/><stop offset=".48" stop-color="#FFE17A"/><stop offset="1" stop-color="#F59E0B"/></radialGradient>' +
        '<linearGradient id="camBody3d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFDF7"/><stop offset="1" stop-color="#F2D3A0"/></linearGradient>' +
        '<radialGradient id="camLens3d" cx="35%" cy="30%" r="65%"><stop offset="0" stop-color="#7CE8FF"/><stop offset=".55" stop-color="#2563EB"/><stop offset="1" stop-color="#1E1B4B"/></radialGradient>' +
      '</defs>' +
      '<circle cx="32" cy="34" r="28" fill="#B45309" opacity=".55"/>' +
      '<circle cx="32" cy="31" r="28.5" fill="url(#camGoldBg)" stroke="#FFFFFF" stroke-width="4"/>' +
      '<rect x="14" y="21" width="36" height="24" rx="7" fill="url(#camBody3d)" stroke="#92400E" stroke-width="2.4"/>' +
      '<path d="M23 21 L26.5 15.2 H37.5 L41 21 Z" fill="#FFE082" stroke="#92400E" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<circle cx="32" cy="33" r="9.2" fill="#FFFBEB" stroke="#92400E" stroke-width="2.2"/>' +
      '<circle cx="32" cy="33" r="6.4" fill="url(#camLens3d)"/>' +
      '<circle cx="29.4" cy="30.4" r="2.3" fill="#FFFFFF" opacity=".95"/>' +
      '<circle cx="34.5" cy="35.6" r="1.1" fill="#BAE6FD" opacity=".85"/>' +
      '<circle cx="43.5" cy="26.5" r="2.5" fill="#FF4D6D" stroke="#FFFFFF" stroke-width="1"/>' +
      '<path d="M49 11 L50.8 15 L54.8 16.8 L50.8 18.6 L49 22.6 L47.2 18.6 L43.2 16.8 L47.2 15 Z" fill="#FFFFFF"/>' +
    '</svg>';
  }

  var OFFLINE_CLEARS_KEY = 'puzzle10:hamster-offline-clears-v12';
  function isOffline() {
    if (typeof root.__HAMSTER_OFFLINE_SIM === 'boolean') return root.__HAMSTER_OFFLINE_SIM;
    try { return typeof navigator !== 'undefined' && navigator.onLine === false; } catch (e) { return false; }
  }
  function offlineLockText() {
    return L({ 'zh-TW': '連線後可使用', 'zh-CN': '联网后可使用', en: 'Available Online', ja: 'オンラインで利用可', ko: '온라인에서 이용 가능' });
  }
  function getOfflineClears() {
    try { return Math.max(0, parseInt(localStorage.getItem(OFFLINE_CLEARS_KEY) || '0', 10) || 0); } catch (e) { return 0; }
  }
  function bumpOfflineClears() {
    try { localStorage.setItem(OFFLINE_CLEARS_KEY, String(getOfflineClears() + 1)); } catch (e) {}
  }
  function resetOfflineClears() {
    try { localStorage.setItem(OFFLINE_CLEARS_KEY, '0'); } catch (e) {}
  }
  function syncOfflineUi() {
    var off = isOffline();
    document.body.classList.toggle('ham-is-offline', off);
    document.querySelectorAll('.ham-tab[data-tab="ranks"], .ham-tab[data-tab="squad"], .ham-side-btn[data-open="daily"]').forEach(function (el) {
      el.classList.toggle('is-offline-locked', off);
      if (off) el.setAttribute('data-offline-tip', offlineLockText());
      else el.removeAttribute('data-offline-tip');
    });
  }
  function openOfflineSyncModal() {
    var title = L({ 'zh-TW': '需要連線同步一次', 'zh-CN': '需要联网同步一次', en: 'Quick Online Sync Needed', ja: 'オンライン同期が必要です', ko: '온라인 동기화 필요' });
    var body = '<div class="ham-offline-card">' +
      '<div class="ham-offline-ico"></div>' +
      '<p>' + L({
        'zh-TW': '免費玩家離線已暢玩滿 8 關！請恢復網路連線同步進度一次，即可繼續免費遊玩。',
        'zh-CN': '免费玩家离线已畅玩满 8 关！请恢复网络连接同步进度一次，即可继续免费游玩。',
        en: 'You have cleared 8 levels offline! Reconnect once to sync your progress and keep playing free.',
        ja: 'オフラインで8ステージクリアしました！一度オンラインで同期すると続けて遊べます。',
        ko: '오프라인으로 8스테이지를 클리어했습니다! 한 번 연결해 동기화하면 계속 플레이할 수 있어요.'
      }) + '</p>' +
      '<div class="ham-offline-perk">' + L({
        "zh-TW": "購買 US$7.99 永久去廣告或 US$3.99 30 天方案即可解鎖「無限離線暢玩」！",
        "zh-CN": "购买 US$7.99 永久去广告或 US$3.99 30 天方案即可解锁「无限离线畅玩」！",
        "en": "Buy US$7.99 Permanent No Ads or the US$3.99 30-day plan to unlock Unlimited Offline Play!",
        "ja": "US$7.99 永久広告オフまたは US$3.99 30日間プランで無制限オフラインプレイを解放！",
        "ko": "US$7.99 영구 광고 제거 또는 US$3.99 30일 상품을 구매하면 무제한 오프라인 플레이가 열려요!"
      }) + '</div></div>';
    modal(title, body, [
      { label: L({ 'zh-TW': '我知道了', 'zh-CN': '我知道了', en: 'OK', ja: 'OK', ko: '확인' }), primary: true, onClick: closeModal }
    ]);
  }
  try {
    root.addEventListener('online', function () { resetOfflineClears(); syncOfflineUi(); });
    root.addEventListener('offline', function () { syncOfflineUi(); });
  } catch (eNet) {}

  var REF_KEY = 'puzzle10:hamster-referral-v12';
  function readReferral() {
    var def = { code: '', redeemedByMe: '', inviteCount: 0, lastSnapDay: '' };
    try {
      var raw = JSON.parse(localStorage.getItem(REF_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        def.code = String(raw.code || '');
        def.redeemedByMe = String(raw.redeemedByMe || '');
        def.inviteCount = Math.max(0, Number(raw.inviteCount) || 0);
        def.lastSnapDay = String(raw.lastSnapDay || '');
      }
    } catch (e) {}
    if (!def.code) {
      var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      var s = 'HAM-';
      for (var i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
      def.code = s;
      writeReferral(def);
    }
    return def;
  }
  function writeReferral(data) {
    try { localStorage.setItem(REF_KEY, JSON.stringify(data)); } catch (e) {}
  }
  function getReferralCode() { return readReferral().code; }


  function snapLoadImage(src) {
    return new Promise(function (resolve) {
      var im = new Image();
      im.onload = function () { resolve(im); };
      im.onerror = function () { resolve(null); };
      im.src = src;
    });
  }
  function snapSvgImage(svg) {
    var xml = new XMLSerializer().serializeToString(svg);
    if (xml.indexOf('xmlns=') < 0) xml = xml.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    return snapLoadImage('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml));
  }
  function snapMatrix(el, stop) {
    var rot = 0, sx = 1, sy = 1, flipX = false;
    var node = el;
    while (node && node !== stop) {
      var t = getComputedStyle(node).transform;
      var m = t && t !== 'none' ? t.match(/matrix\(([^)]+)\)/) : null;
      if (m) {
        var p = m[1].split(',').map(Number);
        var det = p[0] * p[3] - p[1] * p[2];
        var a0 = p[0], b0 = p[1];
        if (det < 0) {
          flipX = !flipX;
          a0 = -a0;
          b0 = -b0;
        }
        rot += Math.atan2(b0, a0);
        sx *= Math.hypot(a0, b0) || 1;
        sy *= Math.hypot(p[2], p[3]) || 1;
      }
      node = node.parentElement;
    }
    return { rot: rot, sx: sx, sy: sy, flipX: flipX };
  }
  function snapVisible(el) {
    if (!el || el.closest('button, .ham-yard-stow, .ham-light-all-fw, .ham-home-top, .ham-side, .ham-tabs')) return false;
    var cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
    var r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  }
  async function paintLiveHomeScene(ctx, W, H, topPad, bottomPad) {
    var scene = document.getElementById('ham-scene');
    if (!scene) return false;
    var sr = scene.getBoundingClientRect();
    if (sr.width < 8 || sr.height < 8) return false;
    var destH = H - topPad - bottomPad;
    var scale = Math.max(W / sr.width, destH / sr.height);
    var dw = sr.width * scale, dh = sr.height * scale;
    var ox = (W - dw) / 2;
    var oy = topPad + (destH - dh) / 2;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, topPad, W, destH);
    ctx.clip();
    ctx.fillStyle = '#7ec8ff';
    ctx.fillRect(0, 0, W, H);

    var bg = scene.querySelector('.ham-scene-img:not(.is-up)') || scene.querySelector('.ham-scene-img');
    if (bg && bg.currentSrc) {
      var bgImg = bg.complete && bg.naturalWidth ? bg : await snapLoadImage(bg.currentSrc || bg.src);
      if (bgImg && bgImg.naturalWidth) {
        var lw = bg.offsetWidth || sr.width;
        var lh = bg.offsetHeight || sr.height;
        var fit = getComputedStyle(bg).objectFit || 'cover';
        var sc = fit === 'contain' ? Math.min(lw / bgImg.naturalWidth, lh / bgImg.naturalHeight) : Math.max(lw / bgImg.naturalWidth, lh / bgImg.naturalHeight);
        var iw = bgImg.naturalWidth * sc, ih = bgImg.naturalHeight * sc;
        var ix = (lw - iw) / 2;
        var iy = (lh - ih) * 0.42;
        var csb = getComputedStyle(bg);
        var tm = csb.transform && csb.transform !== 'none' ? csb.transform.match(/matrix\(([^)]+)\)/) : null;
        var origin = (csb.transformOrigin || '50% 50%').split(' ');
        var oxo = parseFloat(origin[0]); if (!isFinite(oxo)) oxo = lw / 2;
        var oyo = parseFloat(origin[1]); if (!isFinite(oyo)) oyo = lh / 2;
        if (String(origin[0]).indexOf('%') >= 0) oxo = lw * parseFloat(origin[0]) / 100;
        if (String(origin[1]).indexOf('%') >= 0) oyo = lh * parseFloat(origin[1]) / 100;
        ctx.save();
        ctx.translate(ox, oy);
        ctx.scale(scale, scale);
        if (tm) {
          var mp = tm[1].split(',').map(Number);
          ctx.translate(oxo, oyo);
          ctx.transform(mp[0], mp[1], mp[2], mp[3], mp[4], mp[5]);
          ctx.translate(-oxo, -oyo);
        }
        try { ctx.filter = csb.filter && csb.filter !== 'none' ? csb.filter : 'none'; } catch (eF) {}
        ctx.drawImage(bgImg, ix, iy, iw, ih);
        ctx.restore();
      }
    }

    var night = scene.querySelector('.ham-ny-night-default');
    if (night && snapVisible(night)) {
      var ng = ctx.createLinearGradient(0, oy, 0, oy + dh);
      ng.addColorStop(0, 'rgba(10, 18, 62, 0.84)');
      ng.addColorStop(0.36, 'rgba(22, 30, 88, 0.66)');
      ng.addColorStop(0.62, 'rgba(36, 40, 96, 0.28)');
      ng.addColorStop(1, 'rgba(16, 22, 42, 0.08)');
      ctx.fillStyle = ng;
      ctx.fillRect(ox, oy, dw, dh);
    }
    var fw = document.getElementById('ham-fw-canvas');
    if (fw && fw.width > 2) {
      try { ctx.drawImage(fw, ox, oy, dw, dh); } catch (eFw) {}
    }

    var nodes = Array.prototype.slice.call(scene.querySelectorAll('img, svg'));
    var jobs = [];
    nodes.forEach(function (el, idx) {
      if (el.classList && el.classList.contains('ham-scene-img')) return;
      if (el.tagName.toLowerCase() === 'svg' && el.parentElement && el.parentElement.closest('svg')) return;
      if (!snapVisible(el)) return;
      jobs.push({ el: el, idx: idx });
    });
    jobs.sort(function (a, b) {
      var za = parseInt(getComputedStyle(a.el).zIndex, 10); if (!isFinite(za)) za = 0;
      var zb = parseInt(getComputedStyle(b.el).zIndex, 10); if (!isFinite(zb)) zb = 0;
      return (za - zb) || (a.idx - b.idx);
    });
    for (var i = 0; i < jobs.length; i++) {
      var el = jobs[i].el;
      var boxEl = el.closest('.ham-wear-hat, .ham-wear-hand, .ham-wear-fan, .ham-lny-slot, .ham-deco-banner') || el;
      var rect = boxEl.getBoundingClientRect();
      var img = null;
      if (el.tagName.toLowerCase() === 'img') {
        img = (el.complete && el.naturalWidth) ? el : await snapLoadImage(el.currentSrc || el.src);
      } else {
        img = await snapSvgImage(el);
      }
      if (!img) continue;
      var mx = snapMatrix(boxEl, scene);
      var lw = (boxEl.offsetWidth || rect.width) * mx.sx;
      var lh = (boxEl.offsetHeight || rect.height) * mx.sy;
      var cx = ox + ((rect.left + rect.right) / 2 - sr.left) * scale;
      var cy = oy + ((rect.top + rect.bottom) / 2 - sr.top) * scale;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(mx.rot);
      if (mx.flipX) ctx.scale(-1, 1);
      var fit2 = getComputedStyle(el).objectFit || 'fill';
      var nw = img.naturalWidth || lw, nh = img.naturalHeight || lh;
      var tw = lw * scale, th = lh * scale;
      if (fit2 === 'contain' && nw && nh) {
        var k = Math.min(tw / nw, th / nh);
        tw = nw * k; th = nh * k;
      }
      try { ctx.drawImage(img, -tw / 2, -th / 2, tw, th); } catch (eDraw) {}
      ctx.restore();
    }
    ctx.restore();
    return true;
  }

  function renderPostcardCanvas(canvas, refCode) {
    if (!canvas) return Promise.resolve();
    var W = 680, H = 960;
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    function paintScene(bgImg, heroImg, logoImg, liveOk) {
      if (liveOk) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 14;
        ctx.strokeRect(7, 7, W - 14, H - 14);
      }
      // Sky & Meadow background
      if (!liveOk) {
      var sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#0b1442');
      sky.addColorStop(0.55, '#1e2462');
      sky.addColorStop(1, '#1b3f3d');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      if (bgImg && bgImg.naturalWidth) {
        var scale = Math.max(W / bgImg.naturalWidth, H / bgImg.naturalHeight);
        var dw = bgImg.naturalWidth * scale;
        var dh = bgImg.naturalHeight * scale;
        ctx.drawImage(bgImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
        var nightGrad = ctx.createLinearGradient(0, 0, 0, H);
        nightGrad.addColorStop(0, 'rgba(11, 18, 58, 0.68)');
        nightGrad.addColorStop(0.5, 'rgba(22, 26, 74, 0.38)');
        nightGrad.addColorStop(1, 'rgba(20, 28, 48, 0.14)');
        ctx.fillStyle = nightGrad;
        ctx.fillRect(0, 0, W, H);
      }

      // Festive New Year fireworks bursts
      var bursts = [
        { x: 115, y: 92, r: 52, col: '#ffe05a' },
        { x: 565, y: 84, r: 58, col: '#ff6b92' },
        { x: 340, y: 66, r: 42, col: '#6aeaff' }
      ];
      bursts.forEach(function (b) {
        for (var i = 0; i < 14; i++) {
          var a = (Math.PI * 2 * i) / 14;
          ctx.strokeStyle = b.col;
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(b.x + Math.cos(a) * 10, b.y + Math.sin(a) * 10);
          ctx.lineTo(b.x + Math.cos(a) * b.r, b.y + Math.sin(a) * b.r);
          ctx.stroke();
          ctx.fillStyle = '#fffbe0';
          ctx.beginPath();
          ctx.arc(b.x + Math.cos(a) * b.r, b.y + Math.sin(a) * b.r, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Roof fairy lights garland if owned/equipped (or festive glow)
      if (seasonalHas('ny_lights')) {
        ctx.strokeStyle = '#5c2d0c';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(350, 185);
        ctx.quadraticCurveTo(465, 95, 620, 185);
        ctx.stroke();
        var lCols = ['#FFFDF0', '#FFE680', '#FFD24D', '#FFB326'];
        for (var li = 0; li <= 8; li++) {
          var u = li / 8;
          var lx = (1 - u) * (1 - u) * 350 + 2 * (1 - u) * u * 465 + u * u * 620;
          var ly = (1 - u) * (1 - u) * 185 + 2 * (1 - u) * u * 95 + u * u * 185;
          ctx.fillStyle = 'rgba(255, 224, 90, 0.45)';
          ctx.beginPath(); ctx.arc(lx, ly, 12, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = lCols[li % lCols.length];
          ctx.beginPath(); ctx.arc(lx, ly, 6, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Dressed-up Hero Hamster in foreground center-left
      var hx = 240, hy = 305, hs = 195;
      ctx.fillStyle = 'rgba(30, 50, 20, 0.28)';
      ctx.beginPath();
      ctx.ellipse(hx, hy + 72, 64, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      if (heroImg && heroImg.naturalWidth) {
        // v19: keep the selected chef hamster's true aspect ratio (no squashing)
        var hdh = hs * 1.08, hdw = hdh * heroImg.naturalWidth / heroImg.naturalHeight;
        ctx.drawImage(heroImg, hx - hdw / 2, hy + hs / 2 - hdh, hdw, hdh);
      }
      // Draw equipped wearables badges on hamster
      if (seasonalHas('ny_hat')) {
        ctx.fillStyle = '#ff4b6e';
        ctx.strokeStyle = '#fff5c0';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(hx - 24, hy - 66);
        ctx.lineTo(hx + 2, hy - 122);
        ctx.lineTo(hx + 26, hy - 66);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffe05a';
        ctx.beginPath(); ctx.arc(hx + 2, hy - 124, 8, 0, Math.PI * 2); ctx.fill();
      }
      if (seasonalHas('ny_glasses')) {
        ctx.fillStyle = '#ffd23a';
        ctx.font = '900 22px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('2027', hx, hy - 20);
      }
      if (seasonalHas('ny_bowtie')) {
        ctx.fillStyle = '#e62244';
        ctx.beginPath();
        ctx.moveTo(hx, hy + 26); ctx.lineTo(hx - 20, hy + 16); ctx.lineTo(hx - 20, hy + 36); ctx.closePath();
        ctx.moveTo(hx, hy + 26); ctx.lineTo(hx + 20, hy + 16); ctx.lineTo(hx + 20, hy + 36); ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffd23a';
        ctx.beginPath(); ctx.arc(hx, hy + 26, 6, 0, Math.PI * 2); ctx.fill();
      }

      }

      // Branded top ribbon + bottom souvenir frame
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 14;
      ctx.strokeRect(7, 7, W - 14, H - 14);

      // Top official Game 07 Logo image
      if (logoImg && logoImg.naturalWidth) {
        var maxLw = 290, maxLh = 98;
        var lScale = Math.min(maxLw / logoImg.naturalWidth, maxLh / logoImg.naturalHeight);
        var lw = logoImg.naturalWidth * lScale;
        var lh = logoImg.naturalHeight * lScale;
        ctx.save();
        ctx.shadowColor = 'rgba(15, 23, 42, 0.55)';
        ctx.shadowBlur = 16;
        ctx.shadowOffsetY = 4;
        ctx.drawImage(logoImg, (W - lw) / 2, 12, lw, lh);
        ctx.restore();
      } else {
        ctx.fillStyle = 'rgba(20, 28, 64, 0.82)';
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(140, 18, 400, 48, 24);
        else ctx.rect(140, 18, 400, 48);
        ctx.fill();
        ctx.strokeStyle = '#ffe05a';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#fff9d6';
        ctx.font = '900 24px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(t('logo'), W / 2, 50);
      }

      // Bottom referral ad footer card (bigger bolder ad copy + Apple App Store & Google Play badges)
      var fy = H - 134, fh = 116;
      ctx.fillStyle = 'rgba(255, 252, 242, 0.96)';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(20, fy, W - 40, fh, 20);
      else ctx.rect(20, fy, W - 40, fh);
      ctx.fill();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Bigger bold ad headline & reward copy
      // v17: localized game name in chunky official-logo typography + localized invite
      (function () {
        var lg = lang();
        var parts = (lg === 'zh-TW') ? ['倉鼠', '美食家'] : (lg === 'zh-CN') ? ['仓鼠', '美食家'] : ['HAMSTER', ' FLOW'];
        var tail = { 'zh-TW': ' 邀請你一起玩！', 'zh-CN': ' 邀请你一起玩！', en: ' invites you to play!', ja: ' 一緒に遊ぼう！', ko: ' 함께 플레이해요!' }[lg] || ' 邀請你一起玩！';
        var maxRight = W - 222;
        var size = 24;
        var fontFam = '"Arial Rounded MT Bold", "Nunito", "PingFang TC", "Hiragino Maru Gothic ProN", "Yuanti SC", system-ui, sans-serif';
        function widths() {
          ctx.font = '900 ' + size + 'px ' + fontFam;
          var a = ctx.measureText(parts[0]).width, b = ctx.measureText(parts[1]).width;
          ctx.font = '900 ' + Math.round(size * 0.82) + 'px ' + fontFam;
          return [a, b, ctx.measureText(tail).width];
        }
        var w = widths();
        while (38 + w[0] + w[1] + w[2] > maxRight && size > 14) { size -= 1; w = widths(); }
        var baseY = fy + 32;
        var x = 38;
        ctx.save();
        ctx.textAlign = 'left';
        ctx.lineJoin = 'round';
        ctx.font = '900 ' + size + 'px ' + fontFam;
        var grads = [
          ['#F08CFF', '#C44BF0', '#8A22C8'],
          ['#FFF07A', '#FFD21F', '#F5A800']
        ];
        for (var pi = 0; pi < 2; pi++) {
          var txt = parts[pi];
          var top = baseY - size * 0.82, bot = baseY + size * 0.12;
          // 3D depth
          ctx.fillStyle = '#4A1478';
          ctx.fillText(txt, x, baseY + 3);
          // outer purple outline
          ctx.strokeStyle = '#5B1A8E';
          ctx.lineWidth = size * 0.30;
          ctx.strokeText(txt, x, baseY);
          // white outline
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = size * 0.17;
          ctx.strokeText(txt, x, baseY);
          var g = ctx.createLinearGradient(0, top, 0, bot);
          g.addColorStop(0, grads[pi][0]); g.addColorStop(0.5, grads[pi][1]); g.addColorStop(1, grads[pi][2]);
          ctx.fillStyle = g;
          ctx.fillText(txt, x, baseY);
          ctx.fillStyle = 'rgba(255,255,255,.55)';
          ctx.font = '900 ' + size + 'px ' + fontFam;
          x += w[pi];
        }
        x += 4;
        ctx.font = '900 ' + Math.round(size * 0.82) + 'px ' + fontFam;
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#FFFFFF';
        ctx.strokeText(tail, x, baseY);
        ctx.fillStyle = '#7c2d12';
        ctx.fillText(tail, x, baseY);
        ctx.restore();
      })();

      ctx.textAlign = 'left'; // v17: earlier repaint leaves textAlign 'right', which pushed this line off the left edge
      ctx.fillStyle = '#c2410c';
      ctx.font = '800 13.5px system-ui, -apple-system, sans-serif';
      ctx.fillText('掃碼加入！完成今日任務，雙方各送 4 道具大禮包', 38, fy + 63);

      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(W - 310, fy + 10, 166, 38, 12);
      else ctx.rect(W - 310, fy + 10, 166, 38);
      ctx.fill();
      ctx.strokeStyle = '#b45309'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = '900 20px ui-monospace, SFMono-Regular, monospace'; ctx.textAlign = 'center';
      ctx.fillText(refCode, W - 227, fy + 36);

      // Helper to draw crisp App Store & Google Play store badges
      function drawStoreBadge(x, y, bw, bh, kind) {
        ctx.save();
        ctx.fillStyle = '#111827';
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x, y, bw, bh, 10);
        else ctx.rect(x, y, bw, bh);
        ctx.fill();
        ctx.strokeStyle = '#374151';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        if (kind === 'apple') {
          // Crisp Apple icon
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(x + 21, y + 21, 7.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#111827';
          ctx.beginPath();
          ctx.arc(x + 28, y + 19, 3.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.ellipse(x + 22, y + 10.5, 2.2, 4, 0.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.textAlign = 'left';
          ctx.fillStyle = '#d1d5db';
          ctx.font = '600 9px system-ui, sans-serif';
          ctx.fillText('Download on the', x + 36, y + 15);
          ctx.fillStyle = '#ffffff';
          ctx.font = '800 14px system-ui, sans-serif';
          ctx.fillText('App Store', x + 36, y + 30);
        } else {
          // Crisp colorful Google Play triangle
          ctx.beginPath();
          ctx.moveTo(x + 14, y + 10);
          ctx.lineTo(x + 29, y + 19);
          ctx.lineTo(x + 14, y + 28);
          ctx.closePath();
          ctx.fillStyle = '#34d399';
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(x + 14, y + 10);
          ctx.lineTo(x + 24, y + 16);
          ctx.lineTo(x + 14, y + 19);
          ctx.closePath();
          ctx.fillStyle = '#38bdf8';
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(x + 24, y + 16);
          ctx.lineTo(x + 29, y + 19);
          ctx.lineTo(x + 24, y + 22);
          ctx.closePath();
          ctx.fillStyle = '#fbbf24';
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(x + 14, y + 19);
          ctx.lineTo(x + 24, y + 22);
          ctx.lineTo(x + 14, y + 28);
          ctx.closePath();
          ctx.fillStyle = '#f87171';
          ctx.fill();
          ctx.textAlign = 'left';
          ctx.fillStyle = '#d1d5db';
          ctx.font = '600 9px system-ui, sans-serif';
          ctx.fillText('GET IT ON', x + 36, y + 15);
          ctx.fillStyle = '#ffffff';
          ctx.font = '800 14px system-ui, sans-serif';
          ctx.fillText('Google Play', x + 36, y + 30);
        }
        ctx.restore();
      }
      drawStoreBadge(38, fy + 70, 142, 38, 'apple');
      drawStoreBadge(188, fy + 70, 146, 38, 'google');
      var qrUrl = 'https://claire330646.github.io/Claire-Lee/games/07-hamster/?invite=' + encodeURIComponent(refCode);
      if (root.HamsterQR && root.HamsterQR.draw) {
        var qrSize = 86, qrX = W - 122, qrY = fy + 24;
        ctx.save();
        ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#D97706'; ctx.lineWidth = 2.5;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(qrX - 5, qrY - 5, qrSize + 10, qrSize + 10, 10);
        else ctx.rect(qrX - 5, qrY - 5, qrSize + 10, qrSize + 10);
        ctx.fill(); ctx.stroke();
        root.HamsterQR.draw(ctx, qrUrl, qrX, qrY, qrSize, '#1E1108', '#FFFFFF');
        ctx.restore();
      }
      ctx.fillStyle = '#92400e'; ctx.font = '800 12px system-ui, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText('長按掃碼領好禮', 344, fy + 94);
    }

    var logoImg = new Image();
    var ready = (async function () {
      var logoReady = snapLoadImage('assets/splash-logo-cheeky-flow.png?v=25.11.12-cb9b3a6');
      var liveOk = false;
      try { liveOk = await paintLiveHomeScene(ctx, W, H, 10, 146); } catch (eLive) { liveOk = false; }
      var logo = await logoReady;
      paintScene(null, null, logo, liveOk);
      canvas.__snapPainted = true;
    })();
    canvas.__snapReady = ready;
    return ready;
  }


  function sfxOn() {
    try { if (root.Feel && root.Feel.read && root.Feel.read().sound === false) return false; } catch (e) {}
    return true;
  }
  function playSnapShutter() {
    if (!sfxOn()) return;
    try {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return;
      var c = root.__hamsterAudioCtx;
      if (!c || c.state === 'closed') { c = new AC(); root.__hamsterAudioCtx = c; }
      if (c.state === 'suspended' || c.state === 'interrupted') { try { var pr = c.resume(); if (pr && pr.catch) pr.catch(function () {}); } catch (eR) {} }
      var now = c.currentTime;
      function click(at, freq, dur, vol) {
        var o = c.createOscillator();
        var g = c.createGain();
        o.type = 'square';
        o.frequency.setValueAtTime(freq, at);
        o.frequency.exponentialRampToValueAtTime(Math.max(80, freq * 0.35), at + dur);
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(vol, at + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
        o.connect(g); g.connect(c.destination);
        o.start(at); o.stop(at + dur + 0.01);
      }
      click(now, 1800, 0.045, 0.16);
      click(now + 0.055, 1200, 0.07, 0.12);
      var len = Math.floor(c.sampleRate * 0.05);
      var buf = c.createBuffer(1, len, c.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      var src = c.createBufferSource();
      src.buffer = buf;
      var ng = c.createGain();
      ng.gain.setValueAtTime(0.08, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      src.connect(ng); ng.connect(c.destination);
      src.start(now);
    } catch (eS) {}
  }
  function runSnapFlash(done) {
    var flash = document.getElementById('ham-snap-flash');
    var frame = document.getElementById('ham-snap-frame');
    if (frame) { frame.classList.add('is-waiting'); frame.classList.remove('is-pop'); }
    if (flash) {
      flash.classList.remove('is-on');
      void flash.offsetWidth;
      flash.classList.add('is-on');
    }
    setTimeout(function () {
      if (flash) flash.classList.remove('is-on');
      if (frame) { frame.classList.remove('is-waiting'); frame.classList.add('is-pop'); }
      if (done) done();
    }, 220);
  }
  function openSnapPreviewLightbox(canvas) {
    if (!canvas) return;
    var url = '';
    try { url = canvas.toDataURL('image/jpeg', 0.92); } catch (e) { return; }
    var old = document.getElementById('ham-alb-lb'); if (old) old.remove();
    var lb = document.createElement('div'); lb.id = 'ham-alb-lb'; lb.className = 'ham-alb-lb';
    lb.innerHTML = '<button type="button" class="ham-alb-lb-x" id="ham-alb-lb-x" aria-label="close">✕</button><img class="ham-alb-lb-img" src="' + url + '" alt="">';
    document.body.appendChild(lb);
    document.getElementById('ham-alb-lb-x').onclick = function (ev) { ev.stopPropagation(); lb.remove(); };
    lb.addEventListener('click', function (ev) { if (ev.target === lb) lb.remove(); });
  }
  function saveSnapToAlbum(canvas) {
    var go = function () {
      var alb = readPhotoAlbum();
      if (alb.photos.length >= alb.slotCap) { showLobbyToast(L({ 'zh-TW': '相簿已滿！花 200 金幣即可擴充 +5 格', 'zh-CN': '相簿已满！花 200 金币即可扩充 +5 格', en: 'Album full! Expand +5 slots for 200 coins', ja: 'フォト・カード帳がいっぱいです！', ko: '포토·카드 앨범이 가득 찼어요!' })); return; }
      alb.photos.push({ url: compressToThumb(canvas), friend: false, at: Date.now() });
      writePhotoAlbum(alb);
      showLobbyToast(L({ 'zh-TW': '已存進美照 / 卡片相簿！', 'zh-CN': '已存进美照 / 卡片相册！', en: 'Saved to Photo & Card Album!', ja: 'フォト・カード帳に保存しました！', ko: '포토·카드 앨범에 저장했어요!' }));
      openQuickSnapModal(false);
    };
    if (canvas && canvas.__snapReady && !canvas.__snapPainted) canvas.__snapReady.then(go); else go();
  }
  function bindSnapShutter(canvas, refCode) {
    runSnapFlash();
    var again = document.getElementById('ham-snap-again');
    if (again) again.onclick = function () {
      playSnapShutter();
      renderPostcardCanvas(canvas, refCode);
      runSnapFlash();
    };
    var albumBtn = document.getElementById('ham-snap-album');
    if (albumBtn) albumBtn.onclick = function () { saveSnapToAlbum(canvas); };
    var frame = document.getElementById('ham-snap-frame');
    if (frame) frame.onclick = function () {
      var open = function () { openSnapPreviewLightbox(canvas); };
      if (canvas && canvas.__snapReady && !canvas.__snapPainted) canvas.__snapReady.then(open); else open();
    };
  }


  /* ===== v25.3.3: Pokemon-GO style live camera viewfinder ===== */
  function camShutterSvg() {
    return '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="camShBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#FFE3B0"/></linearGradient></defs>' +
      '<rect x="8" y="20" width="48" height="34" rx="10" fill="url(#camShBody)" stroke="#B45309" stroke-width="3"/>' +
      '<path d="M22 20 L26 13 H38 L42 20 Z" fill="#FFF7E0" stroke="#B45309" stroke-width="3" stroke-linejoin="round"/>' +
      '<circle cx="32" cy="37" r="11" fill="#3B82F6" stroke="#1E3A8A" stroke-width="3"/>' +
      '<circle cx="32" cy="37" r="6" fill="#93C5FD"/>' +
      '<circle cx="28.5" cy="33.5" r="2.2" fill="#fff"/>' +
      '<circle cx="49" cy="27" r="2.6" fill="#F43F5E"/></svg>';
  }

  var camPose = null;
  function camActorEls() {
    return { actor: document.getElementById('home-hamster-actor'), mover: document.getElementById('ham-actor-mover'), flip: document.getElementById('ham-actor-flip') };
  }
  function camFlipValue() {
    var f = document.getElementById('ham-actor-flip');
    if (!f) return 1;
    var m = (getComputedStyle(f).transform || '').match(/matrix\(([^)]+)\)/);
    if (!m) return 1;
    return Number(m[1].split(',')[0]) < 0 ? -1 : 1;
  }
  function beginCamPose() {
    var e = camActorEls();
    if (!e.actor || !e.mover) return;
    root.__hamCamPose = true;
    if (!camPose) camPose = { dx: 0, dy: 0, flip: camFlipValue(), moverT: e.mover.style.transform, flipT: e.flip ? e.flip.style.transform : '' };
    e.actor.classList.add('is-cam-pose');
    var startX = 0, startY = 0, baseDx = 0, baseDy = 0, moved = false, pid = null;
    e.actor.onpointerdown = function (ev) {
      if (!root.__hamCamPose) return;
      pid = ev.pointerId; startX = ev.clientX; startY = ev.clientY; baseDx = camPose.dx; baseDy = camPose.dy; moved = false;
      try { e.actor.setPointerCapture(pid); } catch (eC) {}
      ev.preventDefault();
    };
    e.actor.onpointermove = function (ev) {
      if (!root.__hamCamPose || pid !== ev.pointerId) return;
      var dx = ev.clientX - startX, dy = ev.clientY - startY;
      if (Math.hypot(dx, dy) > 6) moved = true;
      if (!moved) return;
      camPose.dx = baseDx + dx; camPose.dy = baseDy + dy;
      applyCamPose();
    };
    var end = function (ev) {
      if (pid !== ev.pointerId) return;
      pid = null;
      if (!moved) toggleCamFlip();
    };
    e.actor.onpointerup = end;
    e.actor.onpointercancel = function () { pid = null; };
  }
  function applyCamPose() {
    var e = camActorEls();
    if (!e.actor || !camPose) return;
    e.actor.style.transform = 'translate(' + camPose.dx.toFixed(1) + 'px,' + camPose.dy.toFixed(1) + 'px)';
    if (e.flip) e.flip.style.transform = 'scaleX(' + camPose.flip + ')';
  }
  function toggleCamFlip() {
    if (!camPose) return;
    camPose.flip = -camPose.flip;
    applyCamPose();
  }
  function endCamPose() {
    var e = camActorEls();
    root.__hamCamPose = false;
    if (e.actor) {
      e.actor.style.transition = 'transform .35s ease';
      e.actor.style.transform = '';
      setTimeout(function () { if (e.actor) e.actor.style.transition = ''; }, 400);
      e.actor.onpointerdown = null; e.actor.onpointermove = null; e.actor.onpointerup = null; e.actor.onpointercancel = null;
      e.actor.classList.remove('is-cam-pose');
    }
    if (e.flip && camPose) e.flip.style.transform = camPose.flipT;
    camPose = null;
  }
  function exitCameraViewfinder() {
    var vf = document.getElementById('ham-viewfinder');
    if (vf) vf.remove();
    document.body.classList.remove('is-viewfinder');
    if (!exitCameraViewfinder.keepPose) endCamPose();
    exitCameraViewfinder.keepPose = false;
  }
  function openCameraViewfinder() {
    closeModal();
    exitCameraViewfinder();
    var res = document.getElementById('ham-photo-result');
    if (res) res.remove();
    document.body.classList.add('is-viewfinder');
    beginCamPose();
    var alb = readPhotoAlbum();
    var thumb = alb.photos.length ? '<img src="' + alb.photos[alb.photos.length - 1].url + '" alt="">' : '<span class="ham-vf-alb-empty"></span>';
    var vf = document.createElement('div');
    vf.id = 'ham-viewfinder';
    vf.className = 'ham-viewfinder';
    vf.innerHTML =
      '<i class="ham-vf-corner is-tl"></i><i class="ham-vf-corner is-tr"></i><i class="ham-vf-corner is-bl"></i><i class="ham-vf-corner is-br"></i>' +
      '<button type="button" class="ham-vf-x" id="ham-vf-x" aria-label="' + t('close') + '">✕</button>' +
      '<div class="ham-vf-flash" id="ham-vf-flash" aria-hidden="true"></div>' +
      '<button type="button" class="ham-vf-shutter" id="ham-vf-shutter" aria-label="' + L({ 'zh-TW': '拍照', 'zh-CN': '拍照', en: 'Take photo', ja: '撮影', ko: '촬영' }) + '"><span>' + camShutterSvg() + '</span></button>' +
      '<button type="button" class="ham-vf-flip" id="ham-vf-flip">' + L({ 'zh-TW': '左右轉向', 'zh-CN': '左右转向', en: 'Flip', ja: '左右反転', ko: '좌우 전환' }) + '</button>' +
      '<button type="button" class="ham-vf-album" id="ham-vf-album" aria-label="' + L({ 'zh-TW': '美照 / 卡片相簿', 'zh-CN': '美照 / 卡片相册', en: 'Photo Album', ja: 'フォト帳', ko: '사진 앨범' }) + '">' + thumb + '<b>' + L({ 'zh-TW': '相簿', 'zh-CN': '相册', en: 'Album', ja: 'アルバム', ko: '앨범' }) + '</b></button>';
    document.body.appendChild(vf);
    document.getElementById('ham-vf-x').onclick = function () { exitCameraViewfinder(); };
    document.getElementById('ham-vf-album').onclick = function () { exitCameraViewfinder(); openAlbumOnlyModal(); };
    document.getElementById('ham-vf-shutter').onclick = function () { snapFromViewfinder(); };
    document.getElementById('ham-vf-flip').onclick = function () { toggleCamFlip(); };
  }
  function snapFromViewfinder() {
    var btn = document.getElementById('ham-vf-shutter');
    if (btn && btn.disabled) return;
    if (btn) btn.disabled = true;
    playSnapShutter();
    var flash = document.getElementById('ham-vf-flash');
    if (flash) { flash.classList.remove('is-on'); void flash.offsetWidth; flash.classList.add('is-on'); }
    var ref = readReferral();
    var canvas = document.createElement('canvas');
    canvas.id = 'ham-snap-canvas';
    var ready = renderPostcardCanvas(canvas, ref.code);
    Promise.resolve(ready).catch(function () {}).then(function () {
      setTimeout(function () {
        exitCameraViewfinder.keepPose = true;
        exitCameraViewfinder();
        showPhotoResult(canvas);
      }, 260);
    });
  }
  function showPhotoResult(canvas) {
    var old = document.getElementById('ham-photo-result');
    if (old) old.remove();
    var url = '';
    try { url = canvas.toDataURL('image/jpeg', 0.92); } catch (e) {}
    var ov = document.createElement('div');
    ov.id = 'ham-photo-result';
    ov.className = 'ham-photo-result';
    ov.innerHTML =
      '<div class="ham-photo-card" role="dialog" aria-modal="true">' +
        '<button type="button" class="ham-buy-x" id="ham-photo-x" aria-label="' + t('close') + '">✕</button>' +
        '<img class="ham-photo-img" id="ham-photo-img" src="' + url + '" alt="">' +
        '<div class="ham-photo-acts">' +
          '<button type="button" class="ham-photo-btn is-squad" id="ham-photo-squad">' + L({ 'zh-TW': '分享到烘焙小隊／好友', 'zh-CN': '分享到烘焙小队／好友', en: 'Share to Squad & Friends', ja: 'チーム・友達にシェア', ko: '베이킹 팀·친구에게 공유' }) + '</button>' +
          '<button type="button" class="ham-photo-btn is-share" id="ham-photo-share">' + L({ 'zh-TW': '分享美照', 'zh-CN': '分享美照', en: 'Share Photo', ja: '写真をシェア', ko: '사진 공유' }) + '</button>' +
          '<button type="button" class="ham-photo-btn is-save" id="ham-photo-save">' + L({ 'zh-TW': '存進相簿', 'zh-CN': '存进相册', en: 'Save to Album', ja: 'アルバムに保存', ko: '앨범에 저장' }) + '</button>' +
          '<button type="button" class="ham-photo-btn is-again" id="ham-photo-again">' + L({ 'zh-TW': '重拍', 'zh-CN': '重拍', en: 'Retake', ja: '撮り直す', ko: '다시 찍기' }) + '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(ov);
    ov.__canvas = canvas;
    document.getElementById('ham-photo-x').onclick = function () { ov.remove(); endCamPose(); };
    document.getElementById('ham-photo-again').onclick = function () {
      ov.remove();
      exitCameraViewfinder.keepPose = true;
      openCameraViewfinder();
      applyCamPose();
    };
    document.getElementById('ham-photo-save').onclick = function () {
      var alb = readPhotoAlbum();
      if (alb.photos.length >= alb.slotCap) { showLobbyToast(L({ 'zh-TW': '相簿已滿！花 200 金幣即可擴充 +5 格', 'zh-CN': '相簿已满！花 200 金币即可扩充 +5 格', en: 'Album full!', ja: 'アルバムがいっぱいです！', ko: '앨범이 가득 찼어요!' })); return; }
      alb.photos.push({ url: compressToThumb(canvas), friend: false, at: Date.now() });
      writePhotoAlbum(alb);
      showLobbyToast(L({ 'zh-TW': '已存進美照 / 卡片相簿！', 'zh-CN': '已存进美照 / 卡片相册！', en: 'Saved to album!', ja: 'アルバムに保存しました！', ko: '앨범에 저장했어요!' }));
    };
    var sqShareBtn = document.getElementById('ham-photo-squad');
    if (sqShareBtn) sqShareBtn.onclick = function () {
      sharePhotoToSquad(canvas);
    };
    document.getElementById('ham-photo-share').onclick = function () {
      try {
        canvas.toBlob(function (blob) {
          if (!blob) return;
          var ref = readReferral();
          var file = new File([blob], 'hamster-flow-' + ref.code + '.png', { type: 'image/png' });
          if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
            navigator.share({ title: '倉鼠美食家 · Hamster Flow', files: [file] }).catch(function () {});
          } else {
            var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'hamster-flow-' + ref.code + '.png'; a.click();
          }
        }, 'image/png');
      } catch (eSh) {}
      var curRef = readReferral();
      if (curRef.lastSnapDay !== todayKey()) {
        curRef.lastSnapDay = todayKey();
        writeReferral(curRef);
        if (root.Economy && Economy.grantBonus) Economy.grantBonus(50);
        showLobbyToast(L({ 'zh-TW': '分享成功！+50 金幣', 'zh-CN': '分享成功！+50 金币', en: 'Shared! +50 coins', ja: 'シェア成功！+50コイン', ko: '공유 성공! +50코인' }));
      }
    };
  }
  function openAlbumOnlyModal() {
    modal(L({ 'zh-TW': '美照 / 卡片相簿', 'zh-CN': '美照 / 卡片相册', en: 'Photo & Card Album', ja: 'フォト・カード帳', ko: '포토·카드 앨범' }), renderPhotoAlbumHtml(), []);
    bindAlbumControls();
  }
  function openQuickSnapModal(focusReferral) {
    var ref = readReferral();
    var snappedToday = ref.lastSnapDay === todayKey();
    var title = L({ 'zh-TW': '快拍美照 · 好友推薦', 'zh-CN': '快拍美照 · 好友推荐', en: 'Quick-Snap & Referral', ja: 'スナップ＆友達招待', ko: '스냅샷 & 친구 추천' });
    var shareBtnTxt = snappedToday
      ? L({ 'zh-TW': '分享 / 儲存美照（今日已領 +50）', 'zh-CN': '分享 / 保存美照（今日已领 +50）', en: 'Share / Save Photo (Claimed Today)', ja: 'シェア / 保存（本日受取済）', ko: '공유 / 저장 (오늘 수령 완료)' })
      : (L({ 'zh-TW': '分享 / 儲存美照領 ', 'zh-CN': '分享 / 保存美照领 ', en: 'Share / Save Photo ', ja: 'シェア / 保存で ', ko: '공유 / 저장하고 ' }) + goldCoinSvg(18) + ' +50');
    var html = '<div class="ham-snap-wrap">' +
      '<div class="ham-snap-stage" id="ham-snap-stage">' +
        '<div class="ham-snap-flash" id="ham-snap-flash" aria-hidden="true"></div>' +
        '<div class="ham-snap-frame is-polaroid is-waiting" id="ham-snap-frame"><canvas id="ham-snap-canvas" class="ham-snap-canvas"></canvas></div>' +
      '</div>' +
      '<div class="ham-snap-acts">' +
        '<button type="button" class="ham-snap-again" id="ham-snap-again">' + L({ 'zh-TW': '再拍一張', 'zh-CN': '再拍一张', en: 'Take Another', ja: 'もう一枚撮る', ko: '한 장 더 찍기' }) + '</button>' +
        '<button type="button" class="ham-snap-album" id="ham-snap-album">' + L({ 'zh-TW': '存進相簿', 'zh-CN': '存进相册', en: 'Save to Album', ja: 'アルバムに保存', ko: '앨범에 저장' }) + '</button>' +
      '</div>' +
      '<button type="button" class="ham-snap-squad" id="ham-snap-squad">' + L({ 'zh-TW': '分享到烘焙小隊／好友', 'zh-CN': '分享到烘焙小队／好友', en: 'Share to Baking Squad & Friends', ja: 'ベーカリー隊・友達にシェア', ko: '베이킹 팀·친구에게 공유' }) + '</button>' +
      '<button type="button" class="ham-snap-share" id="ham-snap-share">' + shareBtnTxt + '</button>' +
      '<p class="ham-snap-note">' + L({ 'zh-TW': '每日限領 1 次', 'zh-CN': '每日限领 1 次', en: 'Once per day', ja: '1日1回限定', ko: '하루 1회 한정' }) + '</p>' +
      '<div class="ham-ref-box">' +
        '<div class="ham-ref-head"><b>' + L({ 'zh-TW': '雙向好友推薦碼', 'zh-CN': '双向好友推荐码', en: 'Mutual Referral Code', ja: '友達招待コード', ko: '양방향 친구 추천 코드' }) + '</b><span class="ham-ref-mile">' + Math.min(3, ref.inviteCount) + '/3 好友派對裝</span></div>' +
        '<p class="ham-ref-desc"><span class="ham-ref-line">' + L({ 'zh-TW': '好友輸入推薦碼並打過第 5 關', 'zh-CN': '好友输入推荐码并打过第 5 关', en: 'Friend enters the code and clears Lv.5', ja: '友達が招待コードを入れて Lv.5 クリア', ko: '친구가 추천 코드를 넣고 Lv.5 클리어' }) + '</span><span class="ham-ref-line">' + L({ 'zh-TW': '雙方各領 ', 'zh-CN': '双方各领 ', en: 'Both get ', ja: '双方に ', ko: '양쪽 모두 ' }) + '<span class="ham-nowrap-pair">' + goldCoinSvg(18) + ' <b>100</b></span>' + L({ 'zh-TW': ' + 隨機道具 1 顆！', 'zh-CN': ' + 随机道具 1 颗！', en: ' + 1 random booster!', ja: ' + ランダム道具 1個！', ko: ' + 랜덤 아이템 1개!' }) + '</span></p>' +
        '<div class="ham-ref-my"><span>' + L({ 'zh-TW': '我的推薦碼', 'zh-CN': '我的推荐码', en: 'My Code', ja: '自分のコード', ko: '내 코드' }) + '</span><code id="ham-ref-code">' + ref.code + '</code><button type="button" class="ham-ref-copy" id="ham-ref-copy">' + L({ 'zh-TW': '複製', 'zh-CN': '复制', en: 'Copy', ja: 'コピー', ko: '복사' }) + '</button></div>' +
        '<div class="ham-ref-redeem">' +
          '<input type="text" id="ham-ref-input" maxlength="10" placeholder="' + L({ 'zh-TW': '輸入好友碼 (如 HAM-8K2P)', 'zh-CN': '输入好友码 (如 HAM-8K2P)', en: 'Enter friend code (HAM-XXXX)', ja: '招待コードを入力', ko: '친구 코드 입력' }) + '"' + (ref.redeemedByMe ? ' value="' + ref.redeemedByMe + '" disabled' : '') + '>' +
          '<button type="button" class="ham-ref-go" id="ham-ref-go"' + (ref.redeemedByMe ? ' disabled' : '') + '>' + (ref.redeemedByMe ? '已領取' : L({ 'zh-TW': '兌換領獎', 'zh-CN': '兑换领奖', en: 'Redeem', ja: '受取', ko: '받기' })) + '</button>' +
        '</div>' +
      '</div>' +
    '</div>';
    html += renderPhotoAlbumHtml();
    modal(title, html, []);
    var canvas = document.getElementById('ham-snap-canvas');
    renderPostcardCanvas(canvas, ref.code);
    playSnapShutter();
    bindSnapShutter(canvas, ref.code);

    var shareBtn = document.getElementById('ham-snap-share');
    if (shareBtn) shareBtn.onclick = function () {
      try {
        if (canvas && canvas.toBlob) {
          canvas.toBlob(function (blob) {
            if (blob && navigator.share && navigator.canShare) {
              var file = new File([blob], 'hamster-flow-' + ref.code + '.png', { type: 'image/png' });
              var invUrl = inviteLinkFor(ref.code);
              var shareMsg = L({ 'zh-TW': '快來玩倉鼠美食家！點連結自動帶入邀請碼 ' + ref.code + '，首次完成今日任務雙方各送 4 道具大禮包！', 'zh-CN': '快来玩仓鼠美食家！点链接自动带入邀请码 ' + ref.code + '，首次完成今日任务双方各送 4 道具大礼包！', en: 'Play Hamster Flow with me! Complete 1st Daily Tasks & we BOTH get a 4-Booster Pack!', ja: 'ハムスター美食家で遊ぼう！初回デイリー全達成で双方に4道具パック！', ko: '햄스터 미식가 같이 해요! 첫 일일미션 올클리어 시 양쪽 4아이템팩!' });
              if (navigator.canShare({ files: [file] })) {
                navigator.share({ title: '倉鼠美食家 · Hamster Flow', text: shareMsg + ' ' + invUrl, url: invUrl, files: [file] }).catch(function () {});
              } else {
                var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'hamster-flow-' + ref.code + '.png'; a.click();
              }
            } else if (blob) {
              var a2 = document.createElement('a'); a2.href = URL.createObjectURL(blob); a2.download = 'hamster-flow-' + ref.code + '.png'; a2.click();
            }
          }, 'image/png');
        }
      } catch (eSh) {}
      var curRef = readReferral();
      if (curRef.lastSnapDay !== todayKey()) {
        curRef.lastSnapDay = todayKey();
        writeReferral(curRef);
        if (root.Economy && Economy.grantBonus) Economy.grantBonus(50);
        var coinEl = document.getElementById('ham-coin-n');
        if (coinEl && root.Economy) coinEl.textContent = String(Economy.getState().coins);
        showLobbyToast('分享成功！獲得 +50 金幣！');
        openQuickSnapModal();
      } else {
        showLobbyToast('已儲存美照！');
      }
    };

    var snapSqBtn = document.getElementById('ham-snap-squad');
    if (snapSqBtn) snapSqBtn.onclick = function () {
      sharePhotoToSquad(canvas);
    };
    var copyBtn = document.getElementById('ham-ref-copy');
    if (copyBtn) copyBtn.onclick = function () {
      try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ref.code); } catch (eCp) {}
      showLobbyToast(' 已複製推薦碼：' + ref.code);
    };

    var goBtn = document.getElementById('ham-ref-go');
    if (goBtn) goBtn.onclick = function () {
      var inp = document.getElementById('ham-ref-input');
      var val = (inp ? inp.value : '').trim().toUpperCase();
      if (!/^HAM-[A-Z0-9]{3,6}$/.test(val)) {
        showLobbyToast(' 請輸入正確格式的推薦碼（例如 HAM-8K2P）');
        return;
      }
      if (val === ref.code) {
        showLobbyToast(' 不能輸入自己的推薦碼喔！');
        return;
      }
      var cur = readReferral();
      if (cur.redeemedByMe) return;
      cur.redeemedByMe = val;
      cur.inviteCount = (cur.inviteCount || 0) + 1;
      writeReferral(cur);
      if (root.Economy && Economy.grantBonus) Economy.grantBonus(100);
      var pool = ['slot', 'shuffle', 'ret', 'vac'];
      addBoost(pool[Math.floor(Math.random() * pool.length)], 1);
      var coinEl = document.getElementById('ham-coin-n');
      if (coinEl && root.Economy) coinEl.textContent = String(Economy.getState().coins);
      showLobbyToast('推薦碼綁定成功！獲得 100 金幣＋隨機道具 1 顆！');
      openQuickSnapModal();
    };
    bindPhotoAlbum(canvas, ref.code);
    if (focusReferral) {
      var inp2 = document.getElementById('ham-ref-input');
      if (inp2 && !inp2.disabled) setTimeout(function () { try { inp2.focus(); } catch (e) {} }, 120);
    }
  }


  /* ===== v24: Acorn 30/30 Round Counter (win AND lose) ===== */
  function bumpAcornRound(lob) {
    lob = lob || read();
    lob.acornRounds = Math.max(0, Math.floor(Number(lob.acornRounds) || 0)) + 1;
    if (lob.acornRounds >= 30) {
      lob.acornRounds = 0;
      write(lob);
      try { if (root.HamsterAchievements) root.HamsterAchievements.event('acorn30'); } catch (eAchAc) {} /* achievements-hook */
      grantUnlimitedMinutes(20);
      showLobbyToast(L({ 'zh-TW': '累積 30 局達成！自動贈送 20 分鐘無限愛心！', 'zh-CN': '累积 30 局达成！自动赠送 20 分钟无限爱心！', en: '30/30 Rounds! +20m Unlimited Hearts!', ja: '30ラウンド達成！20分無限ハート獲得！', ko: '30판 달성! 20분 무한 하트 획득!' }));
      return;
    }
    write(lob);
  }
  function noteLoseRound() {
    lobby = read();
    bumpAcornRound(lobby);
  }

  /* ===== v25.7.0: Sweet Shop Rewarded Video Coins (1 video = instant +10 coins, max 5/day = 50 coins) ===== */
  var SHOP_AD_COINS_KEY = 'puzzle10:hamster-shop-ad-coins-v1';
  var SHOP_AD_COINS_MAX = 5;
  var SHOP_AD_COINS_REWARD = 10;
  function readShopAdCoins() {
    var today = adDayKey();
    try {
      var raw = JSON.parse(localStorage.getItem(SHOP_AD_COINS_KEY) || 'null');
      if (raw && raw.date === today) {
        var claims = Math.max(0, Math.min(SHOP_AD_COINS_MAX, Math.floor(Number(raw.claims) || 0)));
        return { date: today, progress: claims, claims: claims };
      }
    } catch (e) {}
    return { date: today, progress: 0, claims: 0 };
  }
  function writeShopAdCoins(st) { try { localStorage.setItem(SHOP_AD_COINS_KEY, JSON.stringify(st)); } catch (e) {} }
  function shopAdCoinsHtml() {
    var st = readShopAdCoins();
    var title = L({ 'zh-TW': '看影片拿金幣', 'zh-CN': '看视频拿金币', en: 'Watch Videos for Coins', ja: '動画でコイン獲得', ko: '영상 보고 코인 받기' });
    var badge = L({ 'zh-TW': '今日領取 ', 'zh-CN': '今日领取 ', en: 'Claims today ', ja: '本日の受取 ', ko: '오늘 수령 ' }) + st.claims + ' / ' + SHOP_AD_COINS_MAX;
    var rule = L({ 'zh-TW': '每次觀看立即 +10 金幣', 'zh-CN': '每次观看立即 +10 金币', en: 'Instant +10 coins per video', ja: '1回視聴ごとに即 +10 コイン', ko: '1회 시청 시 즉시 +10 코인' });
    var segs = '';
    for (var i = 0; i < SHOP_AD_COINS_MAX; i++) segs += '<i class="' + (i < st.claims ? 'is-on' : '') + '"></i>';
    var btn, cls = '';
    if (st.claims >= SHOP_AD_COINS_MAX) {
      btn = L({ 'zh-TW': '今日已領滿 (5/5)', 'zh-CN': '今日已领满 (5/5)', en: 'Daily Limit Reached (5/5)', ja: '本日の上限達成 (5/5)', ko: '오늘 수령 완료 (5/5)' });
      cls = ' is-done';
    } else {
      btn = L({
        'zh-TW': '看影片領 +10 金幣 (' + st.claims + '/5)',
        'zh-CN': '看视频领 +10 金币 (' + st.claims + '/5)',
        en: 'Watch Video for +10 Coins (' + st.claims + '/5)',
        ja: '動画で +10 コイン獲得 (' + st.claims + '/5)',
        ko: '영상 보고 +10 코인 (' + st.claims + '/5)'
      });
    }
    return '<div class="ham-draw is-ad-coins" id="ham-ad-coins"><div class="ham-draw-head"><b class="ham-draw-title">' + title + '</b><span class="ham-draw-badge">' + badge + '</span></div><p class="ham-draw-rule">' + rule + '</p><div class="ham-draw-prog-label">' + L({ 'zh-TW': '今日進度 ', 'zh-CN': '今日进度 ', en: 'Today ', ja: '本日の進行 ', ko: '오늘 진행 ' }) + st.claims + ' / ' + SHOP_AD_COINS_MAX + ' · <b>+10</b></div><div class="ham-draw-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + SHOP_AD_COINS_MAX + '" aria-valuenow="' + st.claims + '">' + segs + '</div><button type="button" class="ham-draw-btn' + cls + '" id="ham-ad-coins-btn"' + (st.claims >= SHOP_AD_COINS_MAX ? ' disabled' : '') + '>' + btn + '</button></div>';
  }
  function bindShopAdCoins() {
    var btn = document.getElementById('ham-ad-coins-btn');
    if (!btn) return;
    btn.onclick = function () {
      if (btn.disabled) return;
      var st = readShopAdCoins();
      if (st.claims >= SHOP_AD_COINS_MAX) { openShop(); return; }
      if (isOffline()) { showLobbyToast(offlineLockText()); return; }
      var grantNow = function () {
        var cur = readShopAdCoins();
        if (cur.claims >= SHOP_AD_COINS_MAX) { openShop(); return; }
        cur.claims += 1;
        cur.progress = cur.claims;
        writeShopAdCoins(cur);
        if (root.Economy) {
          Economy.grantBonus(SHOP_AD_COINS_REWARD);
          var coinEl = document.getElementById('ham-coin-n');
          if (coinEl) coinEl.textContent = String(Economy.getState().coins);
        }
        showLobbyToast(L({ 'zh-TW': '獲得 +10 金幣！(' + cur.claims + '/5)', 'zh-CN': '获得 +10 金币！(' + cur.claims + '/5)', en: '+10 Coins claimed! (' + cur.claims + '/5)', ja: '+10 コイン獲得！(' + cur.claims + '/5)', ko: '+10 코인 획득! (' + cur.claims + '/5)' }));
        openShop();
      };
      if (root.Ads && Ads.showRewarded) Ads.showRewarded({ placement: 'shop-ad-coins', onReward: grantNow, onDismiss: function () {}, onUnavailable: grantNow });
      else grantNow();
    };
  }

  /* ===== v24: 15/15 CONGRATULATIONS! Modal ===== */
  function showCollectionCongratsModal(isReplay) {
    var old = document.getElementById('ham-congrats-8');
    if (old) old.remove();
    var data = readSeasonal(), ev = data.events.newyear2027, bonusGiven = false;
    var items = V25().LNY_ITEMS;
    if (!ev.celebrated8 && countSeasonalItems(ev, items) >= items.length) {
      ev.celebrated8 = true; writeSeasonal(data);
      if (root.Economy && Economy.grantBonus) Economy.grantBonus(100);
      bonusGiven = true;
      var cn = document.getElementById('ham-coin-n');
      if (cn && root.Economy) cn.textContent = String(Economy.getState().coins);
    }
    var conf = '', cols = ['#FF4D79', '#FFD43B', '#4CD97B', '#4DB8FF', '#C07BFF', '#FF922B', '#FFFFFF'];
    for (var i = 0; i < 42; i++) conf += '<i style="left:' + ((i * 2.4) % 100).toFixed(1) + '%;background:' + cols[i % cols.length] + ';animation-delay:' + ((i % 9) * 0.14).toFixed(2) + 's;width:' + (7 + (i % 6)) + 'px;height:' + (12 + (i % 10)) + 'px"></i>';
    var gallery = items.map(function (it) { return '<div class="ham-c8-item"><div class="ham-c8-ico">' + V25().itemSvg(it.id) + '</div><span>' + L(it.name) + '</span></div>'; }).join('');
    var shareBtnTxt = L({ 'zh-TW': '和朋友分享快樂', 'zh-CN': '和朋友分享快乐', en: 'Share Happiness with Friends', ja: '友だちと喜びをシェア', ko: '친구와 기쁨 나누기' });
    var ov = document.createElement('div');
    ov.id = 'ham-congrats-8'; ov.className = 'ham-c8';
    ov.innerHTML = '<div class="ham-c8-rays" aria-hidden="true"></div><div class="ham-c8-confetti" aria-hidden="true">' + conf + '</div>' +
      '<div class="ham-c8-stage" role="dialog" aria-label="CONGRATULATIONS!">' +
        '<button type="button" class="ham-c8-x" id="ham-c8-x" aria-label="' + t('close') + '">×</button>' +
        '<div class="ham-c8-cheer"><img src="assets/hamster-win-cheeks.png" alt="Cheering Hamster"></div>' +
        '<div class="ham-c8-crown">8 / 8</div>' +
        '<h2 class="ham-c8-title" data-text="CONGRATULATIONS!">CONGRATULATIONS!</h2>' +
        '<p class="ham-c8-sub">' + L({ 'zh-TW': '2027 新春限定裝扮 100% 全套收藏達成！', 'zh-CN': '2027 新春限定装扮 100% 全套收藏达成！', en: 'All 8 Lunar New Year 2027 Collectibles Unlocked!', ja: '2027 春節コレクション 15/15 完全制覇！', ko: '2027 설날 한정 컬렉션 15/15 올컬렉션 달성!' }) + '</p>' +
        '<div class="ham-c8-bonus">' + goldCoinSvg(24) + '<b>' + (bonusGiven ? '+100 ' : '100 ') + L({ 'zh-TW': '全收集大獎金幣', 'zh-CN': '全收集大奖金币', en: 'Completion Bonus', ja: 'コンプ記念ボーナス', ko: '완성 기념 보너스' }) + '</b></div>' +
        '<div class="ham-c8-grid">' + gallery + '</div>' +
        '<button type="button" class="ham-c8-btn is-share-one" id="ham-c8-share">' + vIco('share', 20) + ' ' + shareBtnTxt + '</button>' +
      '</div>';
    document.body.appendChild(ov);
    document.getElementById('ham-c8-x').onclick = function () {
      ov.remove();
      if (!isReplay) setTimeout(function () { maybePromptRating('collection8'); }, 450);
    };
    document.getElementById('ham-c8-share').onclick = function () {
      equipAllSeasonal();
      var code = getReferralCode();
      var link = inviteLinkFor(code);
      V25().generateBragPoster({ nick: lobby.nick, code: code, link: link, heroSrc: myHeroSrc() }, function (dataUrl) {
        if (!dataUrl) { showLobbyToast(L({ 'zh-TW': '已複製分享連結！', 'zh-CN': '已复制分享链接！', en: 'Share link copied!', ja: 'シェアリンクをコピーしました！', ko: '공유 링크 복사 완료!' })); return; }
        lobby.photoShareCount = (Number(lobby.photoShareCount) || 0) + 1;
        write(lobby);
        var a = document.createElement('a');
        a.href = dataUrl;
        a.download = 'hamster-flow-2027-8of8-' + code + '.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
        try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link); } catch (e) {}
        showLobbyToast(L({ 'zh-TW': '已生成專屬 15/15 炫耀海報圖並複製好友邀請連結！', 'zh-CN': '已生成专属 15/15 炫耀海报图并复制好友邀请链接！', en: '15/15 Brag Poster saved & Friend Invite link copied!', ja: '15/15 シェアポスター保存＆招待リンクをコピーしました！', ko: '15/15 자랑 포스터 저장 & 친구 초대 링크 복사 완료!' }));
      });
    };
  }

  /* ===== v24: Unified Invite Friends + Sparkling Gift-Box Unboxing + Viral Share ===== */
  var FRIENDS_KEY = 'puzzle10:hamster-friends-v24';
  var SHARE_KEY = 'puzzle10:hamster-daily-share-v24';
  function inviteLinkFor(code, shareToken) {
    var base = 'https://claire330646.github.io/Claire-Lee/games/07-hamster/?invite=' + encodeURIComponent(code || getReferralCode());
    if (shareToken) base += '&sh=' + encodeURIComponent(shareToken);
    return base;
  }
  function readFriendsState() {
    var def = { list: [{ id: 'sim-mochi', name: L({ 'zh-TW': '麻糬大廚 (模擬好友)', 'zh-CN': '麻糬大厨 (模拟好友)', en: 'Chef Mochi (Sim Friend)', ja: 'モチシェフ (模擬フレンド)', ko: '모찌 셰프 (모의 친구)' }), ava: 2, level: 12, dailyDone: true, claimed: { lv5: false, lv10: false, lv50: false, daily: false }, sim: true }], invitedBy: '' };
    try { var raw = JSON.parse(localStorage.getItem(FRIENDS_KEY) || 'null'); if (raw && Array.isArray(raw.list) && raw.list.length) return raw; } catch (e) {}
    return def;
  }
  function writeFriendsState(st) { try { localStorage.setItem(FRIENDS_KEY, JSON.stringify(st)); } catch (e) {} }
  function countClaimableFriendGifts() {
    var st = readFriendsState(), n = 0;
    st.list.forEach(function (f) { var cl = f.claimed || {}; if (f.level >= 5 && !cl.lv5) n++; if (f.level >= 10 && !cl.lv10) n++; if (f.level >= 50 && !cl.lv50) n++; if (f.dailyDone && !cl.daily) n++; });
    return n;
  }
  function readDailyShareState() {
    var today = adDayKey();
    try { var raw = JSON.parse(localStorage.getItem(SHARE_KEY) || 'null'); if (raw && raw.date === today) return { date: today, count: Math.max(0, Math.min(3, Number(raw.count) || 0)), tokens: Array.isArray(raw.tokens) ? raw.tokens : [] }; } catch (e) {}
    return { date: today, count: 0, tokens: [] };
  }
  function writeDailyShareState(st) { try { localStorage.setItem(SHARE_KEY, JSON.stringify(st)); } catch (e) {} }
  function inviteFourBoostersStripHtml() {
    return '<div class="ham-inv-pack-strip"><img src="assets/boosters/slot.png" alt="+1 Slot"><img src="assets/boosters/shuffle.png" alt="Shuffle"><img src="assets/boosters/pickup.png" alt="Return"><img src="assets/boosters/vacuum.png" alt="Vacuum"></div>';
  }
  function renderInviteMilestonesHtml() {
    return '<div class="ham-inv-miles">' +
      '<div class="ham-inv-mile is-m1"><span class="ham-inv-mile-ico"><img class="ham-inv-3d" src="assets/items/ui_coin_gold.webp?v=25.11.12-cb9b3a6" alt=""></span><b>Lv.5</b><em>+30</em></div>' +
      '<div class="ham-inv-mile is-m2"><span class="ham-inv-mile-ico"><img class="ham-inv-3d" src="assets/items/shop_coin_1.webp?v=25.11.12-cb9b3a6" alt=""></span><b>Lv.10</b><em>+50</em></div>' +
      '<div class="ham-inv-mile is-m3"><span class="ham-inv-mile-ico ham-chest-glow3d is-mini"><img class="ham-chest-3d-img" src="assets/icons/chest_gold_brown_3d.webp?v=25.11.12-cb9b3a6" alt=""></span><b>Lv.50</b><em>+100</em></div>' +
      '<button type="button" class="ham-inv-mile is-redenv-card" data-inv-redenv="1"><span class="ham-inv-mile-ico is-redenv-ico"><img class="ham-inv-3d" src="assets/icon-red-envelope.webp?v=25.11.12-cb9b3a6" alt=""></span><b class="ham-redenv-cover-label">' + L({ 'zh-TW': '送紅包給朋友', 'zh-CN': '送红包给朋友', en: 'Send Red Packet', ja: 'お年玉を送る', ko: '세뱃돈 보내기' }) + '</b></button>' +
      '<div class="ham-inv-mile is-m4">' + inviteFourBoostersStripHtml() + '<b>' + L({ 'zh-TW': '首次全達今日任務', 'zh-CN': '首次全达今日任务', en: '1st Full Daily Tasks', ja: '初回デイリー全達成', ko: '첫 일일미션 올클리어' }) + '</b><em>' + L({ 'zh-TW': '雙方各送 4 道具大禮包！', 'zh-CN': '双方各送 4 道具大礼包！', en: 'Both Get 4-Booster Pack!', ja: '双方に4道具パック！', ko: '양쪽 4아이템팩 증정!' }) + '</em></div>' +
    '</div>';
  }
  function renderDailyViralTasksHtml() {
    var sh = readDailyShareState(), shPct = Math.round(sh.count / 3 * 100), shDone = sh.count >= 3;
    return '<div class="ham-cal-head is-task"><span>' + L({ 'zh-TW': '好友同樂獎勵', 'zh-CN': '好友同乐奖励', en: 'Friends & Share Rewards', ja: '友達＆シェア報酬', ko: '친구 & 공유 보상' }) + '</span></div>' +
      '<div class="ham-task-card is-viral-share' + (shDone ? ' is-claimed' : '') + '"><div class="ham-task-top"><b>' + L({ 'zh-TW': '分享遊戲給朋友', 'zh-CN': '分享游戏给朋友', en: 'Share Game with Friends', ja: '友達にゲームをシェア', ko: '친구에게 게임 공유하기' }) + '</b><em>' + goldCoinSvg(16) + ' +5</em></div><div class="ham-task-bottom"><div class="ham-task-track"><i style="width:' + shPct + '%"></i><span>' + sh.count + '/3</span></div>' + (shDone ? '<span class="ham-task-btn is-done">' + t('claimed') + '</span>' : '<button type="button" class="ham-task-btn is-ready" id="ham-viral-share-btn">' + L({ 'zh-TW': '分享 +5', 'zh-CN': '分享 +5', en: 'Share +5', ja: 'シェア +5', ko: '공유 +5' }) + '</button>') + '</div></div>' +
      '<div class="ham-inv-daily-card" id="ham-daily-invite-card"><div class="ham-inv-daily-head"><b> ' + L({ 'zh-TW': '邀請好朋友一起玩（無人數上限！）', 'zh-CN': '邀请好朋友一起玩（无人数上限！）', en: 'Invite Friends (Unlimited!)', ja: '友達を招待しよう（上限なし！）', ko: '친구 초대하기 (인원 무제한!)' }) + '</b></div>' + renderInviteMilestonesHtml() + '<button type="button" class="ham-inv-open-btn" id="ham-daily-open-friends">' + L({ 'zh-TW': '查看好友進度與領禮物', 'zh-CN': '查看好友进度与领礼物', en: 'View Friend Progress & Gifts', ja: '友達の進捗＆ギフトを見る', ko: '친구 진행도 & 선물 보기' }) + (countClaimableFriendGifts() ? ' (' + countClaimableFriendGifts() + ')' : '') + '</button></div>';
  }
  function bindDailyViralTasks() {
    var shBtn = document.getElementById('ham-viral-share-btn');
    if (shBtn) shBtn.onclick = function () {
      var sh = readDailyShareState();
      if (sh.count >= 3) { openDaily(); return; }
      var tok = Math.random().toString(36).slice(2, 8).toUpperCase();
      var url = inviteLinkFor(getReferralCode(), tok);
      var msg = L({ 'zh-TW': '快來一起玩倉鼠美食家！', 'zh-CN': '快来一起玩仓鼠美食家！', en: 'Come play Hamster Flow!', ja: 'ハムスター美食家で遊ぼう！', ko: '햄스터 미식가 같이 해요!' }) + ' ' + url;
      try { if (navigator.share) navigator.share({ title: '倉鼠美食家 · Hamster Flow', text: msg, url: url }).catch(function () {}); else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(msg).catch(function () {}); } catch (e) {}
      sh.count += 1; sh.tokens.push(tok); writeDailyShareState(sh);
      if (root.Economy) Economy.grantBonus(5);
      showLobbyToast('' + L({ 'zh-TW': '已複製專屬分享連結！獲得 +5 金幣 (' + sh.count + '/3)', 'zh-CN': '已复制专属分享链接！获得 +5 金币 (' + sh.count + '/3)', en: 'Share link copied! +5 Coins (' + sh.count + '/3)', ja: '専用シェアリンクをコピー！+5コイン (' + sh.count + '/3)', ko: '공유 링크 복사 완료! +5코인 (' + sh.count + '/3)' }));
      openDaily();
    };
    var frBtn = document.getElementById('ham-daily-open-friends');
    if (frBtn) frBtn.onclick = openInviteFriendsModal;
    document.querySelectorAll('[data-inv-redenv]').forEach(function (btn) {
      btn.onclick = function (ev) {
        ev.preventDefault(); ev.stopPropagation();
        openSendRedEnvelopeModal(null, function () { openDaily(); });
      };
    });
  }
  function showSparklingGiftUnbox(rewardKind, amount, onDone) {
    var old = document.getElementById('ham-unbox-fx'); if (old) old.remove();
    var conf = '', cols = ['#FF4D79', '#FFD43B', '#4CD97B', '#4DB8FF', '#C07BFF', '#FF922B'];
    for (var i = 0; i < 32; i++) conf += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + cols[i % cols.length] + ';animation-delay:' + (Math.random() * 0.4).toFixed(2) + 's"></i>';
    var prizeHtml = rewardKind === 'boost4'
      ? '<div class="ham-unbox-boosts">' + inviteFourBoostersStripHtml() + '</div><b>' + L({ 'zh-TW': '4 種道具大禮包 ×1！', 'zh-CN': '4 种道具大礼包 ×1！', en: '4-Booster Gift Pack ×1!', ja: '4種道具パック ×1！', ko: '4종 아이템 팩 ×1!' }) + '</b>'
      : '<div class="ham-unbox-coin">' + goldCoinSvg(54) + '</div><b>+' + amount + ' ' + t('coins') + '</b>';
    var ov = document.createElement('div'); ov.id = 'ham-unbox-fx'; ov.className = 'ham-unbox';
    ov.innerHTML = '<div class="ham-unbox-rays" aria-hidden="true"></div><div class="ham-unbox-conf" aria-hidden="true">' + conf + '</div><div class="ham-unbox-card"><div class="ham-unbox-box" id="ham-unbox-box"></div><div class="ham-unbox-reveal" id="ham-unbox-reveal" hidden><div class="ham-unbox-stars"></div>' + prizeHtml + '<button type="button" class="ham-unbox-ok" id="ham-unbox-ok">' + L({ 'zh-TW': '太棒了！收下禮物', 'zh-CN': '太棒了！收下礼物', en: 'Awesome! Collect', ja: 'やった！受け取る', ko: '최고예요! 받기' }) + '</button></div></div>';
    document.body.appendChild(ov);
    setTimeout(function () { var bx = document.getElementById('ham-unbox-box'), rv = document.getElementById('ham-unbox-reveal'); if (bx) bx.classList.add('is-open'); if (rv) rv.hidden = false; }, 520);
    document.getElementById('ham-unbox-ok').onclick = function () { ov.remove(); if (onDone) onDone(); };
  }

  /* ===== v25.11.12-fix1: Friends Tab & Daily Heart Gifting (Claire 2026-12-31 09:42; 模擬 data) ===== */
  var FRIEND_CAP = 300;
  var FRIEND_HEART_SEND_CAP = 30;
  var FRIEND_HEART_RECV_CAP = 30;
  var FRIENDS_HEARTS_KEY = 'puzzle10:hamster-friends-hearts-v1';
  var friendsModalTab = 'hearts';
  var FL_TINTS = ['#FFE4EC', '#E3F2FD', '#FFF3D6', '#E8F5E9', '#F3E5F5', '#FCE4EC'];
  var FL_SIM_NAMES = ['麻糬大廚', '可頌小虎', '起司布丁', '草莓泡芙', '抹茶湯圓', '焦糖栗子', '蜂蜜鬆餅', '奶茶波波', '藍莓塔塔', '奶油捲捲'];

  function defaultSimRoster() {
    var inv = readFriendsState();
    var out = [];
    if (inv && Array.isArray(inv.list)) {
      inv.list.forEach(function (f, i) {
        out.push({ id: String(f.id), name: String(f.name || 'Friend').replace(/\s*\([^)]*\)\s*/g, ''), level: Number(f.level) || 12, ava: i % 6 });
      });
    }
    for (var i = 0; i < 6; i++) {
      var fid = 'sim-f-' + (i + 1);
      if (out.some(function (x) { return x.id === fid; })) continue;
      out.push({ id: fid, name: FL_SIM_NAMES[(i + 1) % FL_SIM_NAMES.length], level: 8 + i * 7, ava: (i + 1) % 6 });
    }
    return out;
  }

  function readFriendHeartsState() {
    var today = adDayKey();
    var st = null;
    try { st = JSON.parse(localStorage.getItem(FRIENDS_HEARTS_KEY) || 'null'); } catch (e) {}
    if (!st || !Array.isArray(st.roster)) {
      var r0 = defaultSimRoster();
      var initInbox = {};
      if (r0[0]) initInbox[r0[0].id] = 1;
      if (r0[1]) initInbox[r0[1].id] = 1;
      st = { day: today, sentIds: {}, sentCount: 0, recvCount: 0, inbox: initInbox, roster: r0 };
      writeFriendHeartsState(st);
      return st;
    }
    if (st.day !== today) {
      st.day = today;
      st.sentIds = {};
      st.sentCount = 0;
      st.recvCount = 0;
      // Preserve unclaimed inbox hearts across daily reset so received hearts are never lost
      st.inbox = st.inbox || {};
      writeFriendHeartsState(st);
    }
    st.sentIds = st.sentIds || {};
    st.inbox = st.inbox || {};
    return st;
  }
  function writeFriendHeartsState(st) {
    try { localStorage.setItem(FRIENDS_HEARTS_KEY, JSON.stringify(st)); } catch (e) {}
  }
  function seedSimFriends(count) {
    var n = Math.max(1, Math.min(FRIEND_CAP, Number(count) || 300));
    var st = readFriendHeartsState();
    var seen = {};
    st.roster.forEach(function (f) { seen[f.id] = true; });
    var idx = 1;
    while (st.roster.length < n) {
      var id = 'sim-u-' + idx;
      if (!seen[id]) {
        seen[id] = true;
        st.roster.push({ id: id, name: FL_SIM_NAMES[idx % FL_SIM_NAMES.length] + ' #' + idx, level: 5 + ((idx * 13) % 195), ava: idx % 6 });
      }
      idx++;
    }
    if (st.roster.length > FRIEND_CAP) st.roster = st.roster.slice(0, FRIEND_CAP);
    writeFriendHeartsState(st);
    return st.roster.length;
  }
  function sendFriendHeart(friendId) {
    var st = readFriendHeartsState();
    var fid = String(friendId || '');
    if (!fid) return { ok: false, reason: 'invalid' };
    if (st.sentIds[fid]) return { ok: false, reason: 'already_sent' };
    if ((st.sentCount || 0) >= FRIEND_HEART_SEND_CAP) return { ok: false, reason: 'cap' };
    st.sentIds[fid] = true;
    st.sentCount = (st.sentCount || 0) + 1;
    writeFriendHeartsState(st);
    return { ok: true, sentCount: st.sentCount };
  }
  function claimFriendHeart(friendId) {
    var st = readFriendHeartsState();
    var fid = String(friendId || '');
    if (!st.inbox[fid]) return { ok: false, reason: 'empty' };
    if ((st.recvCount || 0) >= FRIEND_HEART_RECV_CAP) return { ok: false, reason: 'cap' };
    var meta = loadHearts();
    var hMax = getHeartsMax();
    if ((meta.hearts || 0) >= hMax) return { ok: false, reason: 'full' };
    delete st.inbox[fid];
    st.recvCount = (st.recvCount || 0) + 1;
    writeFriendHeartsState(st);
    addHearts(1);
    paintHeartPill();
    return { ok: true, recvCount: st.recvCount };
  }
  function addFriendById(rawId) {
    var id = String(rawId || '').trim().slice(0, 24);
    if (!id) return { ok: false, reason: 'empty' };
    var st = readFriendHeartsState();
    if (st.roster.length >= FRIEND_CAP) return { ok: false, reason: 'cap' };
    if (st.roster.some(function (f) { return f.id === id; })) return { ok: false, reason: 'dup' };
    st.roster.unshift({ id: id, name: id, level: 1 + (id.length * 7) % 60, ava: id.length % 6 });
    writeFriendHeartsState(st);
    return { ok: true, total: st.roster.length };
  }
  function addFriendsFromSquad() {
    var st = readFriendHeartsState();
    var mates = (typeof SQUAD_BOTS !== 'undefined' && Array.isArray(SQUAD_BOTS)) ? SQUAD_BOTS : ['小栗子', '糖霜圓圓', '布丁捲', '奶油球', '焦糖豆'];
    var added = 0;
    for (var i = 0; i < mates.length && st.roster.length < FRIEND_CAP; i++) {
      var fid = 'sq-' + i;
      if (st.roster.some(function (f) { return f.id === fid; })) continue;
      st.roster.push({ id: fid, name: mates[i], level: 18 + i * 9, ava: i % 6 });
      added++;
    }
    if (added > 0) writeFriendHeartsState(st);
    return { ok: added > 0, added: added, total: st.roster.length };
  }
  function flTxt() {
    return {
      tabHearts: L({ 'zh-TW': '好友名單', 'zh-CN': '好友列表', en: 'Friends', ja: 'フレンド', ko: '친구 목록' }),
      tabInvite: L({ 'zh-TW': '邀請與紅包', 'zh-CN': '邀请与红包', en: 'Invite & Gifts', ja: '招待・お年玉', ko: '초대·세뱃돈' }),
      send: L({ 'zh-TW': '送愛心', 'zh-CN': '送爱心', en: 'Send', ja: '送る', ko: '보내기' }),
      sent: L({ 'zh-TW': '已送出', 'zh-CN': '已送出', en: 'Sent', ja: '送信済', ko: '보냄' }),
      cap: L({ 'zh-TW': '今日已達上限', 'zh-CN': '今日已达上限', en: 'Daily Limit', ja: '本日上限', ko: '오늘 한도' }),
      claim: L({ 'zh-TW': '領取', 'zh-CN': '领取', en: 'Claim', ja: '受取', ko: '받기' }),
      ret: L({ 'zh-TW': '回送', 'zh-CN': '回送', en: 'Send Back', ja: 'お返し', ko: '답례' }),
      sentYou: L({ 'zh-TW': '送你一顆愛心', 'zh-CN': '送你一颗爱心', en: 'Sent you a heart', ja: 'ハートが届いたよ', ko: '하트를 보냈어요' }),
      inboxFull: L({ 'zh-TW': '愛心已滿，先存信箱', 'zh-CN': '爱心已满，先存邮箱', en: 'Hearts full · Saved in inbox', ja: '満タン・受信箱に保管', ko: '하트 가득 · 보관함에 저장' }),
      addPh: L({ 'zh-TW': '輸入玩家 ID', 'zh-CN': '输入玩家 ID', en: 'Player ID', ja: 'プレイヤーID', ko: '플레이어 ID' }),
      addBtn: L({ 'zh-TW': '加好友', 'zh-CN': '加好友', en: 'Add', ja: '追加', ko: '추가' }),
      fromSq: L({ 'zh-TW': '小隊加入', 'zh-CN': '小队加入', en: 'From Squad', ja: 'チームから', ko: '팀에서 추가' }),
      invLink: L({ 'zh-TW': '邀請連結', 'zh-CN': '邀请链接', en: 'Invite Link', ja: '招待リンク', ko: '초대 링크' }),
      simTag: L({ 'zh-TW': '模擬', 'zh-CN': '模拟', en: 'Sim', ja: '模擬', ko: '모의' }),
      counter: function (s, r) {
        return L({
          'zh-TW': '今日已送 ' + s + '／' + FRIEND_HEART_SEND_CAP + '・已收 ' + r + '／' + FRIEND_HEART_RECV_CAP,
          'zh-CN': '今日已送 ' + s + '／' + FRIEND_HEART_SEND_CAP + '・已收 ' + r + '／' + FRIEND_HEART_RECV_CAP,
          en: 'Sent ' + s + '/' + FRIEND_HEART_SEND_CAP + ' · Received ' + r + '/' + FRIEND_HEART_RECV_CAP,
          ja: '送信 ' + s + '/' + FRIEND_HEART_SEND_CAP + '・受取 ' + r + '/' + FRIEND_HEART_RECV_CAP,
          ko: '보냄 ' + s + '/' + FRIEND_HEART_SEND_CAP + ' · 받음 ' + r + '/' + FRIEND_HEART_RECV_CAP
        });
      }
    };
  }
  function renderFriendsHeartsTab(modalRoot, code, url) {
    var st = readFriendHeartsState();
    var tx = flTxt();
    var meta = loadHearts();
    var hMax = getHeartsMax();
    var heartsFull = (meta.hearts || 0) >= hMax;
    var inboxCnt = Object.keys(st.inbox || {}).length;
    var sendCapped = (st.sentCount || 0) >= FRIEND_HEART_SEND_CAP;
    var recvCapped = (st.recvCount || 0) >= FRIEND_HEART_RECV_CAP;

    var wrap = modalRoot.querySelector('#ham-fl-tab-body');
    if (!wrap) return;
    wrap.innerHTML =
      '<div class="ham-fl-head">' +
        '<div class="ham-fl-counter" id="ham-fl-counter">' + tx.counter(st.sentCount || 0, st.recvCount || 0) + '</div>' +
        '<div class="ham-fl-meta-row">' +
          '<span class="ham-fl-sim-pill">' + tx.simTag + ' · ' + st.roster.length + ' / ' + FRIEND_CAP + '</span>' +
          (inboxCnt > 0 && heartsFull ? '<span class="ham-fl-full-pill" id="ham-fl-full-pill">' + tx.inboxFull + ' (' + inboxCnt + ')</span>' : '') +
        '</div>' +
      '</div>' +
      '<div class="ham-fl-add-bar">' +
        '<input type="text" class="ham-fl-input" id="ham-fl-add-id" maxlength="24" placeholder="' + esc(tx.addPh) + '" aria-label="' + esc(tx.addPh) + '">' +
        '<button type="button" class="ham-sq-btn is-green ham-fl-top-btn" id="ham-fl-add-btn">' + tx.addBtn + '</button>' +
        '<button type="button" class="ham-sq-btn is-pink ham-fl-top-btn" id="ham-fl-add-sq">' + tx.fromSq + '</button>' +
        '<button type="button" class="ham-sq-btn ham-fl-top-btn is-blue" id="ham-fl-add-link">' + tx.invLink + '</button>' +
      '</div>' +
      '<div class="ham-fl-viewport" id="ham-fl-viewport" role="list">' +
        '<div class="ham-fl-spacer" id="ham-fl-spacer"></div>' +
        '<div class="ham-fl-pool" id="ham-fl-pool"></div>' +
      '</div>';

    var vp = wrap.querySelector('#ham-fl-viewport');
    var spacer = wrap.querySelector('#ham-fl-spacer');
    var pool = wrap.querySelector('#ham-fl-pool');
    var ROW_STEP = 76; // 68px row + 8px gap
    spacer.style.height = (st.roster.length * ROW_STEP) + 'px';

    function rowHtml(f, idx) {
      var hasIn = !!(st.inbox && st.inbox[f.id]);
      var alreadySent = !!(st.sentIds && st.sentIds[f.id]);
      var bg = FL_TINTS[idx % FL_TINTS.length];
      var actions = '';
      if (hasIn) {
        var claimDisabled = heartsFull || recvCapped;
        var claimLbl = recvCapped ? tx.cap : tx.claim;
        var retDisabled = alreadySent || sendCapped;
        var retLbl = alreadySent ? tx.sent : (sendCapped ? tx.cap : tx.ret);
        actions =
          '<button type="button" class="ham-sq-btn is-green ham-fl-act-btn is-pair" data-fl-claim="' + esc(f.id) + '"' + (claimDisabled ? ' disabled' : '') + (heartsFull ? ' data-full-inbox="1"' : '') + '>' + claimLbl + '</button>' +
          '<button type="button" class="ham-sq-btn is-pink ham-fl-act-btn is-pair" data-fl-ret="' + esc(f.id) + '"' + (retDisabled ? ' disabled' : '') + '>' + retLbl + '</button>';
      } else {
        var sendDisabled = alreadySent || sendCapped;
        var sendLbl = alreadySent ? tx.sent : (sendCapped ? tx.cap : tx.send);
        actions =
          '<button type="button" class="ham-sq-btn is-pink ham-fl-act-btn is-single' + (sendDisabled ? ' is-muted' : ' is-lit') + '" data-fl-send="' + esc(f.id) + '"' + (sendDisabled ? ' disabled' : '') + '>' +
            (sendDisabled ? '' : '<span class="ham-fl-hrt-ico">' + heart3dSvg('flh' + (idx % 12), false) + '</span>') +
            '<span>' + sendLbl + '</span>' +
          '</button>';
      }
      return '<div class="ham-sq-row is-member-row ham-fl-row" role="listitem" data-fl-idx="' + idx + '" style="transform:translateY(' + (idx * ROW_STEP) + 'px)">' +
        '<span class="ham-sq-ava ham-fl-ava" style="background:' + bg + '">' + hamsterSvg((f.ava || idx) % 6) + '</span>' +
        '<div class="ham-sq-row-txt ham-fl-txt">' +
          '<div class="ham-fl-name-line"><b class="ham-fl-name">' + esc(f.name) + '</b><em class="ham-fl-lv">Lv.' + f.level + '</em></div>' +
          (hasIn ? '<span class="ham-fl-in-tag">' + tx.sentYou + '</span>' : '') +
        '</div>' +
        '<div class="ham-fl-acts">' + actions + '</div>' +
      '</div>';
    }

    var lastStart = -1, lastEnd = -1, rafId = 0;
    function renderSlice(force) {
      var scrollTop = vp.scrollTop || 0;
      var viewH = vp.clientHeight || 340;
      var start = Math.max(0, Math.floor(scrollTop / ROW_STEP) - 2);
      var end = Math.min(st.roster.length, Math.ceil((scrollTop + viewH) / ROW_STEP) + 2);
      if (!force && start === lastStart && end === lastEnd) return;
      lastStart = start; lastEnd = end;
      var out = [];
      for (var i = start; i < end; i++) out.push(rowHtml(st.roster[i], i));
      pool.innerHTML = out.join('');
    }
    vp.addEventListener('scroll', function () {
      if (rafId) return;
      rafId = requestAnimationFrame(function () { rafId = 0; renderSlice(false); });
    }, { passive: true });
    pool.onclick = function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('button') : null;
      if (!btn || btn.disabled) return;
      var sid = btn.getAttribute('data-fl-send');
      var cid = btn.getAttribute('data-fl-claim');
      var rid = btn.getAttribute('data-fl-ret');
      if (sid) {
        var r1 = sendFriendHeart(sid);
        if (r1.ok) { showLobbyToast(tx.sent); renderFriendsHeartsTab(modalRoot, code, url); }
      } else if (cid) {
        var r2 = claimFriendHeart(cid);
        if (r2.ok) { showLobbyToast('+1 ❤️'); renderFriendsHeartsTab(modalRoot, code, url); }
      } else if (rid) {
        var r3 = sendFriendHeart(rid);
        if (r3.ok) { showLobbyToast(tx.sent); renderFriendsHeartsTab(modalRoot, code, url); }
      }
    };
    var addBtn = wrap.querySelector('#ham-fl-add-btn');
    var addInp = wrap.querySelector('#ham-fl-add-id');
    if (addInp && pendingFriendInvite && !addInp.value) addInp.value = pendingFriendInvite;
    if (addBtn && addInp) addBtn.onclick = function () {
      var r = addFriendById(addInp.value);
      if (r.ok) { addInp.value = ''; renderFriendsHeartsTab(modalRoot, code, url); }
      else if (r.reason === 'cap') showLobbyToast(st.roster.length + ' / ' + FRIEND_CAP);
    };
    var sqBtn = wrap.querySelector('#ham-fl-add-sq');
    if (sqBtn) sqBtn.onclick = function () {
      var r = addFriendsFromSquad();
      if (r.ok) renderFriendsHeartsTab(modalRoot, code, url);
      else showLobbyToast(st.roster.length + ' / ' + FRIEND_CAP);
    };
    var lnkBtn = wrap.querySelector('#ham-fl-add-link');
    if (lnkBtn) lnkBtn.onclick = function () {
      try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url); } catch (e) {}
      showLobbyToast(tx.invLink);
    };
    renderSlice(true);
  }

  function openInviteFriendsModal(initialTab) {
    if (!FRIENDS_TAB_ENABLED) friendsModalTab = 'invite';
    else if (initialTab === 'hearts' || initialTab === 'invite') friendsModalTab = initialTab;
    var st = readFriendsState(), code = getReferralCode(), url = inviteLinkFor(code);
    var rowsHtml = st.list.map(function (f, idx) {
      var cl = f.claimed || {};
      var milestones = [
        { k: 'lv5', lbl: 'Lv.5', ok: f.level >= 5, rw: '+30' },
        { k: 'lv10', lbl: 'Lv.10', ok: f.level >= 10, rw: '+50' },
        { k: 'lv50', lbl: 'Lv.50', ok: f.level >= 50, rw: '+100' },
        { k: 'daily', lbl: L({ 'zh-TW': '今日任務', 'zh-CN': '今日任务', en: 'Daily', ja: 'デイリー', ko: '일일' }), ok: !!f.dailyDone, rw: '4道具' }
      ];
      var pills = milestones.map(function (m) {
        if (cl[m.k]) return '<span class="ham-fr-pill is-done">' + m.lbl + '</span>';
        if (m.ok) return '<button type="button" class="ham-fr-pill is-claim" data-fr-claim="' + idx + ':' + m.k + '">' + m.lbl + ' ' + m.rw + '</button>';
        return '<span class="ham-fr-pill is-lock">' + m.lbl + '</span>';
      }).join('');
      var reSt = readRedEnvState();
      var incEnv = reSt.incoming.filter(function (e) { return e.fromId === String(f.id); })[0];
      var incBtn = incEnv
        ? '<button type="button" class="ham-fr-claim-env-btn" data-fr-claim-env="' + esc(incEnv.id) + '">' + redEnvIconSvg(15) + '<span>' + L({ 'zh-TW': '領紅包 +' + incEnv.amount, 'zh-CN': '领红包 +' + incEnv.amount, en: 'Open +' + incEnv.amount, ja: '受取 +' + incEnv.amount, ko: '받기 +' + incEnv.amount }) + '</span></button>'
        : '';
      return '<div class="ham-fr-row"><div class="ham-fr-top"><img class="ham-fr-ava" src="assets/avatar-hamster-' + (f.ava || 2) + '.webp" alt=""><div class="ham-fr-info"><b>' + esc(f.name) + '</b><span>Lv.' + f.level + '</span></div><div class="ham-fr-env-acts">' + incBtn + '</div></div><div class="ham-fr-pills">' + pills + '</div></div>';
    }).join('');
    var html = '<div class="ham-fr-wrap"><div class="ham-fr-hero"' + (FRIENDS_TAB_ENABLED ? '' : ' style="margin-bottom: 0"') + '><p class="ham-fr-lead">' + L({ 'zh-TW': '邀好友闖關，達標再送 4 道具！', 'zh-CN': '邀好友闯关，达标再送 4 道具！', en: 'Invite friends, earn coins, get 4 boosters!', ja: '友達を誘ってコインGET！', ko: '친구 초대하고 코인 받기!' }) + '</p>' + renderInviteMilestonesHtml() + '<div class="ham-fr-code-row"><span>' + L({ 'zh-TW': '我的邀請碼', 'zh-CN': '我的邀请码', en: 'My Invite Code', ja: '招待コード', ko: '내 초대 코드' }) + '</span><b>' + code + '</b></div><div class="ham-gc-fr-bar"' + (FRIENDS_TAB_ENABLED ? '' : ' style="grid-template-columns: 1fr"') + '><button type="button" class="ham-gc-fr-btn is-ext" id="ham-fr-gc-ext"><span>' + L({ 'zh-TW': '分享給親友', 'zh-CN': '分享给亲友', en: 'Share Card', ja: '親友へ送る', ko: '지인에게 공유' }) + '</span></button>' + (FRIENDS_TAB_ENABLED ? '<button type="button" class="ham-gc-fr-btn is-in" id="ham-fr-gc-in"><span>' + L({ 'zh-TW': '寄給遊戲好友', 'zh-CN': '寄给游戏好友', en: 'Send to Friend', ja: 'フレンドへ送る', ko: '게임 친구에게' }) + '</span></button>' : '') + '</div><div class="ham-fr-actions"><button type="button" class="ham-fr-act is-photo" id="ham-fr-photo">' + L({ 'zh-TW': '拍倉鼠美照邀好友', 'zh-CN': '拍仓鼠美照邀好友', en: 'Snap Photo to Invite', ja: 'スナップ写真で招待', ko: '스냅 사진으로 초대' }) + '</button><button type="button" class="ham-fr-act is-copy" id="ham-fr-copy">' + L({ 'zh-TW': '複製邀請連結', 'zh-CN': '复制邀请链接', en: 'Copy Invite Link', ja: '招待リンクをコピー', ko: '초대 링크 복사' }) + '</button><button type="button" class="ham-fr-act is-share" id="ham-fr-share">' + L({ 'zh-TW': '直接分享', 'zh-CN': '直接分享', en: 'Share', ja: 'シェア', ko: '공유하기' }) + '</button></div></div>' + (FRIENDS_TAB_ENABLED ? '<div class="ham-fr-sec-title">' + L({ 'zh-TW': '我的好友進度（本機模擬）', 'zh-CN': '我的好友进度（本机模拟）', en: 'My Friends Progress (Local Sim)', ja: '友達の進捗（模擬）', ko: '내 친구 진행도 (모의)' }) + '</div><div class="ham-fr-list">' + rowsHtml + '</div>' : '') + '</div>';
        var flT = flTxt();
    var tabbedHtml = '<div class="ham-sq-tabs ham-fl-tabs">' +
      (FRIENDS_TAB_ENABLED ? '<button type="button" class="' + (friendsModalTab === 'hearts' ? 'is-on' : '') + '" data-fl-tab="hearts">' + flT.tabHearts + '</button><button type="button" class="' + (friendsModalTab === 'race' ? 'is-on' : '') + '" data-fl-tab="race">' + L({ 'zh-TW': '好友比賽（本機模擬）', 'zh-CN': '好友比赛（本机模拟）', en: 'Friends Race (Local Sim)', ja: 'フレンド競争（ローカル模擬）', ko: '친구 대결 (로컬 모의)' }) + '</button>' : '') +
      '<button type="button" class="' + (friendsModalTab === 'invite' ? 'is-on' : '') + '" data-fl-tab="invite">' + flT.tabInvite + '</button>' +
    '</div>' +
    '<div id="ham-fl-tab-body"' + (friendsModalTab === 'hearts' ? '' : ' hidden') + '></div>' +
    (FRIENDS_TAB_ENABLED ? '<div id="ham-fr-race-pane"' + (friendsModalTab === 'race' ? '' : ' hidden') + '>' + (function () {
      var b = friendsRaceBoard();
      var rw = COMPETITION_REWARDS.friendsRace[b.myRank] || null;
      return '<p class="ham-fr-sim-note" style="margin:6px 0 8px;font-weight:800;color:#92400E;text-align:center">' + L({ 'zh-TW': '好友比賽（本機模擬 · 上限 300 人）', 'zh-CN': '好友比赛（本机模拟 · 上限 300 人）', en: 'Friends Race (Local Sim · cap 300)', ja: 'フレンド競争（ローカル模擬・上限300人）', ko: '친구 대결 (로컬 모의 · 최대 300명)' }) + '</p>' +
        '<div class="ham-rank-list">' + b.rows.map(function (r, idx) { return '<div class="ham-rank-row' + (r.me ? ' is-me' : '') + '"><span class="ham-rank-medal">' + (idx + 1) + '</span><b class="ham-rank-name">' + esc(r.name) + '</b><em class="ham-rank-score">' + r.score + ' ★</em></div>'; }).join('') + '</div>' +
        '<button type="button" class="ham-card-btn is-primary" id="ham-fr-race-claim" style="margin-top:10px;width:100%">' + (rw ? L({ 'zh-TW': '結算領取第 ' + b.myRank + ' 名獎勵（+' + rw.coins + ' 金幣）', 'zh-CN': '结算领取第 ' + b.myRank + ' 名奖励（+' + rw.coins + ' 金币）', en: 'Claim #' + b.myRank + ' Reward (+' + rw.coins + ' Coins)', ja: b.myRank + '位報酬を受取（+' + rw.coins + 'コイン）', ko: b.myRank + '위 보상 받기 (+' + rw.coins + ' 코인)' }) : L({ 'zh-TW': '繼續闖關衝進前 3 名！', 'zh-CN': '继续闯关冲进前 3 名！', en: 'Clear more levels to reach Top 3!', ja: 'クリアしてトップ3を目指そう！', ko: '더 클리어해서 상위 3위에 도전!' })) + '</button>';
    })() + '</div>' : '') +
    '<div id="ham-fr-invite-body"' + (friendsModalTab === 'invite' ? '' : ' hidden') + '>' + html + '</div>';
    modal(L({ 'zh-TW': '好友邀請與進度', 'zh-CN': '好友邀请与进度', en: 'Invite Friends & Progress', ja: '友達招待＆進捗', ko: '친구 초대 & 진행도' }), tabbedHtml, []);
    var flHost = document.getElementById('ham-home-modal');
    if (flHost) {
      flHost.querySelectorAll('[data-fl-tab]').forEach(function (tb) {
        tb.onclick = function () {
          friendsModalTab = tb.getAttribute('data-fl-tab');
          openInviteFriendsModal(friendsModalTab);
        };
      });
      if (friendsModalTab === 'hearts') renderFriendsHeartsTab(flHost, code, url);
      var frClaim = document.getElementById('ham-fr-race-claim'); if (frClaim) frClaim.onclick = function () { var got = claimFriendsRaceReward(); if (got) { showLobbyToast('+' + got.coins + ' ' + t('coins')); openInviteFriendsModal('race'); } else { showLobbyToast(L({ 'zh-TW': '本輪已結算或未進前 3 名', 'zh-CN': '本轮已结算或未进前 3 名', en: 'Already claimed or outside Top 3', ja: '受取済みまたは圏外です', ko: '이미 받았거나 순위권 밖이에요' })); } };
    }
    var pop = document.querySelector('#ham-home-modal .ham-pop'); if (pop) pop.classList.add('is-friends-modal');
    var photoBtn = document.getElementById('ham-fr-photo'); if (photoBtn) photoBtn.onclick = function () { openQuickSnapModal(false); };
    document.querySelectorAll('[data-inv-redenv]').forEach(function (btn) {
      btn.onclick = function (ev) {
        ev.preventDefault(); ev.stopPropagation();
        openSendRedEnvelopeModal(null, function () { openInviteFriendsModal(); });
      };
    });
    document.querySelectorAll('[data-fr-redenv]').forEach(function (rb) {
      rb.onclick = function () {
        var fi = Number(rb.getAttribute('data-fr-redenv'));
        var fr = readFriendsState().list[fi];
        if (!fr) return;
        openSendRedEnvelopeModal(fr, function () { openInviteFriendsModal(); });
      };
    });
    document.querySelectorAll('[data-fr-claim-env]').forEach(function (cb) {
      cb.onclick = function () {
        var eid = cb.getAttribute('data-fr-claim-env');
        openClaimRedEnvelopeModal(eid, function () { openInviteFriendsModal(); });
      };
    });
    var gcExtBtn = document.getElementById('ham-fr-gc-ext'); if (gcExtBtn) gcExtBtn.onclick = function () { openGreetingCardModal('external'); };
    var gcInBtn = document.getElementById('ham-fr-gc-in'); if (gcInBtn) gcInBtn.onclick = function () { openGreetingCardModal('ingame'); };
    var copyBtn = document.getElementById('ham-fr-copy');
    if (copyBtn) copyBtn.onclick = function () {
      var txt = L({ 'zh-TW': '快來一起玩倉鼠美食家！點連結自動套用邀請碼 ' + code + '，首次全達今日任務雙方各送 4 道具大禮包：', 'zh-CN': '快来一起玩仓鼠美食家！点链接自动套用邀请码 ' + code + '，首次全达今日任务双方各送 4 道具大礼包：', en: 'Play Hamster Flow with me! Complete 1st Daily Tasks & we BOTH get a 4-Booster Pack: ', ja: 'ハムスター美食家で遊ぼう！初回デイリー全達成で双方に4道具パック：', ko: '햄스터 미식가 같이 해요! 첫 일일미션 올클리어 시 양쪽 4아이템팩: ' }) + url;
      try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt); } catch (e) {}
      showLobbyToast(' ' + L({ 'zh-TW': '已複製邀請連結！貼給 LINE / 微信好友吧', 'zh-CN': '已复制邀请链接！贴给微信 / LINE 好友吧', en: 'Invite link copied!', ja: '招待リンクをコピーしました！', ko: '초대 링크를 복사했어요!' }));
    };
    var shareBtn = document.getElementById('ham-fr-share');
    if (shareBtn) shareBtn.onclick = function () { if (navigator.share) navigator.share({ title: '倉鼠美食家 · Hamster Flow', text: '快來一起玩倉鼠美食家！邀請碼 ' + code, url: url }).catch(function () {}); else if (copyBtn) copyBtn.click(); };
    var host = document.getElementById('ham-home-modal');
    if (host) host.querySelectorAll('[data-fr-claim]').forEach(function (btn) {
      btn.onclick = function () {
        var parts = btn.getAttribute('data-fr-claim').split(':'), fi = Number(parts[0]), mk = parts[1];
        var cur = readFriendsState(), fr = cur.list[fi]; if (!fr) return;
        fr.claimed = fr.claimed || {}; if (fr.claimed[mk]) return;
        fr.claimed[mk] = true; writeFriendsState(cur);
        if (mk === 'daily') { grantPackBoosts({ slot: 1, shuffle: 1, ret: 1, vac: 1 }); showSparklingGiftUnbox('boost4', 1, function () { openInviteFriendsModal(); }); }
        else { var amt = mk === 'lv5' ? 30 : mk === 'lv10' ? 50 : 100; if (root.Economy) Economy.grantBonus(amt); showSparklingGiftUnbox('coins', amt, function () { openInviteFriendsModal(); }); }
      };
    });
  }
  function openWelcomeInviteModal(code) {
    var html = '<div class="ham-wel-inv"><img class="ham-wel-hero" src="assets/hamster-hero.png" alt=""><div class="ham-wel-badge">' + L({ 'zh-TW': '已自動套用好友邀請碼：', 'zh-CN': '已自动套用好友邀请码：', en: 'Friend Invite Code Applied: ', ja: '招待コード適用済み：', ko: '친구 초대 코드 적용됨: ' }) + '<b>' + esc(code) + '</b></div><p class="ham-wel-msg">' + L({ 'zh-TW': '好友邀你一起開烘焙店！完成首次全部今日任務，你和好友就能一起免費領「4 種道具大禮包」！', 'zh-CN': '好友邀你一起开烘焙店！完成首次全部今日任务，你和好友就能一起免费领「4 种道具大礼包」！', en: 'Your friend invited you! Complete your 1st Full Daily Tasks & you BOTH unlock the 4-Booster Gift Pack!', ja: '友達からの招待です！初回デイリー全達成であなたと友達の両方に「4道具大パック」を無料プレゼント！', ko: '친구가 초대했어요! 첫 일일미션을 모두 완료하면 나와 친구 모두에게 4종 아이템 대박 팩 증정!' }) + '</p>' + inviteFourBoostersStripHtml() + '</div>';
    modal(L({ 'zh-TW': '歡迎來到倉鼠烘焙店！', 'zh-CN': '欢迎来到仓鼠烘焙店！', en: 'Welcome to Hamster Flow!', ja: 'ハムスター美食家へようこそ！', ko: '햄스터 미식가에 오신 걸 환영해요!' }), html, [{ label: L({ 'zh-TW': '太棒了，馬上開玩！', 'zh-CN': '太棒了，马上开玩！', en: 'Awesome, Let\'s Play!', ja: 'やった！今すぐ遊ぶ！', ko: '최고예요, 바로 플레이!' }), primary: true, onClick: closeModal }]);
  }

  /* ===== v24: Gift a Pack to a Friend ===== */
  var GIFT_SENT_KEY = 'puzzle10:hamster-gifts-sent-v24', GIFT_CLAIMED_KEY = 'puzzle10:hamster-gifts-claimed-v24';
  function readLastSentGift() { try { return JSON.parse(localStorage.getItem(GIFT_SENT_KEY) || 'null'); } catch (e) { return null; } }
  function saveLastSentGift(code) { try { localStorage.setItem(GIFT_SENT_KEY, JSON.stringify({ code: code, at: Date.now() })); } catch (e) {} }
  function readClaimedGifts() { try { return JSON.parse(localStorage.getItem(GIFT_CLAIMED_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function saveClaimedGifts(map) { try { localStorage.setItem(GIFT_CLAIMED_KEY, JSON.stringify(map)); } catch (e) {} }
  function genGiftCode() { var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = 'GIFT-'; for (var i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)]; return s; }
  function giftUrlFor(code) { return 'https://claire330646.github.io/Claire-Lee/games/07-hamster/?gift=' + encodeURIComponent(code); }
  function exportGiftPosterPng(code) {
    var cv = document.createElement('canvas'); cv.width = 720; cv.height = 960;
    var ctx = cv.getContext('2d'), grd = ctx.createLinearGradient(0, 0, 0, 960);
    grd.addColorStop(0, '#E61E4D'); grd.addColorStop(0.55, '#C81038'); grd.addColorStop(1, '#7D0620');
    ctx.fillStyle = grd; ctx.fillRect(0, 0, 720, 960);
    ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 10; ctx.strokeRect(24, 24, 672, 912);
    ctx.fillStyle = '#FFF5B8'; ctx.textAlign = 'center'; ctx.font = '900 44px system-ui, sans-serif'; ctx.fillText('好友送你暖心大禮包！', 360, 108);
    ctx.fillStyle = '#FFE082'; ctx.font = '800 24px system-ui, sans-serif'; ctx.fillText('200 金幣 ＋ 30分無限愛心 ＋ 4種道具各×1', 360, 156);
    ctx.fillStyle = '#FFFDF5'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(110, 460, 500, 420, 28); else ctx.rect(110, 460, 500, 420); ctx.fill();
    if (root.HamsterQR && root.HamsterQR.draw) root.HamsterQR.draw(ctx, giftUrlFor(code), 230, 492, 260, '#1E1108', '#FFFFFF');
    ctx.fillStyle = '#B91C1C'; ctx.font = '900 40px ui-monospace, monospace'; ctx.fillText(code, 360, 804);
    ctx.fillStyle = '#78350F'; ctx.font = '700 20px system-ui, sans-serif'; ctx.fillText('長按辨識二維碼，或在遊戲禮物區輸入禮物碼領取', 360, 848);
    var finish = function () { try { var a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = 'hamster-gift-' + code + '.png'; a.click(); } catch (e) {} };
    var hero = new Image(); hero.onload = function () { ctx.drawImage(hero, 230, 178, 260, 260); finish(); }; hero.onerror = finish; hero.src = 'assets/hamster-hero.png';
  }

  /* ===== v25.3.2: Universal Gifting — every purchasable item can be sent to a friend ===== */
  var giftModeOn = false;
  var GIFT_ALPHA32 = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  function giftTxt(k) {
    var M = {
      toFriend: { 'zh-TW': '送禮物給朋友', 'zh-CN': '送礼物给朋友', en: 'Send a Gift', ja: '友達にギフトを贈る', ko: '친구에게 선물하기' },
      gift: { 'zh-TW': '送給朋友', 'zh-CN': '送给朋友', en: 'Gift', ja: '友達に贈る', ko: '친구에게 선물' },
      self: { 'zh-TW': '買給自己', 'zh-CN': '买给自己', en: 'Buy for Me', ja: '自分用に買う', ko: '나에게 구매' },
      modeTip: { 'zh-TW': '送禮模式：點選任何商品，就能送給朋友！', 'zh-CN': '送礼模式：点选任何商品，就能送给朋友！', en: 'Gift Mode: tap any item to send it to a friend!', ja: 'ギフトモード：好きな商品をタップして友達に贈ろう！', ko: '선물 모드: 원하는 상품을 눌러 친구에게 보내세요!' },
      exitMode: { 'zh-TW': '結束送禮模式', 'zh-CN': '结束送礼模式', en: 'Exit Gift Mode', ja: 'ギフトモード終了', ko: '선물 모드 종료' },
      created: { 'zh-TW': '禮物碼已產生！', 'zh-CN': '礼物码已生成！', en: 'Gift code created!', ja: 'ギフトコードを作成しました！', ko: '선물 코드가 생성됐어요!' },
      giftFor: { 'zh-TW': '送朋友的禮物', 'zh-CN': '送朋友的礼物', en: 'Gift for a friend', ja: '友達へのギフト', ko: '친구에게 보낼 선물' }
    };
    return L(M[k] || {});
  }
  /* v25.11.2: Weekly Daily 30%-Off Deals — EXCLUSIVELY consumable real-money IAP >= US$4.99.
     Monday = 大補給包. Strictly excludes Permanent No Ads, Golden Croissant Pass, and all outfits/decorations. */
  var WEEKLY_CONSUMABLE_DEALS = {
    1: { id: 'packBig',    consumable: true, origUsd: 9.99,  name: '大補給包',   ico: '', orig: '$9.99',  price: '$6.99',  coins: 3600,  boosts: { slot: 9, shuffle: 9, ret: 9, vac: 9 }, mins: 0 },
    2: { id: 'coin_1200',  consumable: true, origUsd: 4.99,  name: '金幣寶箱',   ico: '', orig: '$4.99',  price: '$3.49',  coins: 1200,  boosts: {}, mins: 0 },
    3: { id: 'packSmall',  consumable: true, origUsd: 4.99,  name: '小補給包',   ico: '', orig: '$4.99',  price: '$3.49',  coins: 1600,  boosts: { slot: 4, shuffle: 4, ret: 4, vac: 4 }, mins: 0 },
    4: { id: 'coin_2600',  consumable: true, origUsd: 9.99,  name: '豪華金幣箱', ico: '', orig: '$9.99',  price: '$6.99',  coins: 2600,  boosts: {}, mins: 0 },
    5: { id: 'coin_5600',  consumable: true, origUsd: 19.99, name: '烘焙大金庫', ico: '', orig: '$19.99', price: '$13.99', coins: 5600,  boosts: {}, mins: 0 },
    6: { id: 'coin_15000', consumable: true, origUsd: 49.99, name: '皇家黃金庫', ico: '', orig: '$49.99', price: '$34.99', coins: 15000, boosts: {}, mins: 0 },
    0: { id: 'gold_pass_3m', consumable: true, origUsd: 4.99, name: '黃金可頌通行證（3 個月）', ico: '', orig: '$4.99', price: '$3.49', coins: 0, boosts: {}, mins: 0, passMonths: 3 }
  };
  function giftDealTable() {
    return WEEKLY_CONSUMABLE_DEALS;
  }
  function isNonGiftableKey(key) {
    return /^(outfit|head|decor|handheld|noads):/.test(String(key || ''));
  }

  function grantPurchased(n) {
    if (!n || !root.Economy) return;
    if (Economy.grantPurchasedCoins) Economy.grantPurchasedCoins(n);
    else if (Economy.grantBonus) Economy.grantBonus(n);
  }
  function giftPurchasedCoinsOnly() {
    var rw = root.ECONOMY_CONFIG && root.ECONOMY_CONFIG.hamsterRewards;
    return !rw || rw.giftPurchasedCoinsOnly !== false;
  }
  function giftableCoinBalance() {
    if (!giftPurchasedCoinsOnly()) return eco().coins;
    if (root.Economy && Economy.getPurchasedCoins) return Economy.getPurchasedCoins();
    return 0;
  }

  /* ===== v25.11.2: Friends List Standalone 「送朋友紅包」 System ===== */
  var REDENV_KEY = 'puzzle10:hamster-redenv-v25112';
  var REDENV_MIN_COINS = 10;
  var REDENV_MAX_COINS = 500;
  var REDENV_MAX_FRIENDS_DAY = 3;
  function readRedEnvState() {
    var today = adDayKey();
    var def = { date: today, sentFriends: [], history: [], incoming: [] };
    try {
      var raw = JSON.parse(localStorage.getItem(REDENV_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        var inc = Array.isArray(raw.incoming) ? raw.incoming : [];
        var hist = Array.isArray(raw.history) ? raw.history.slice(-20) : [];
        if (raw.date === today) {
          return { date: today, sentFriends: Array.isArray(raw.sentFriends) ? raw.sentFriends : [], history: hist, incoming: inc };
        }
        return { date: today, sentFriends: [], history: hist, incoming: inc };
      }
    } catch (e) {}
    return def;
  }
  function writeRedEnvState(st) {
    try { localStorage.setItem(REDENV_KEY, JSON.stringify(st)); } catch (e) {}
  }
  function countIncomingRedEnvelopes() {
    return readRedEnvState().incoming.length;
  }
  function redEnvRuleText() {
    if (giftPurchasedCoinsOnly()) {
      return L({
        'zh-TW': '僅限使用儲值購買的金幣發紅包（遊玩獲得的金幣不可贈送） · 每日每友限送 1 次 · 每日最多送 3 位好友 · 單封上限 500 金幣',
        'zh-CN': '仅限使用充值购买的金币发红包（游玩获得的金币不可赠送） · 每日每友限送 1 次 · 每日最多送 3 位好友 · 单封上限 500 金币',
        en: 'Purchased coins only (earned coins cannot be gifted) · 1 per friend daily · Up to 3 friends/day · Max 500 coins each',
        ja: '購入したコインのみ送付可（プレイ獲得コインは不可） · 1日1人1回まで · 1日最大3人まで · 1封上限500コイン',
        ko: '유료 구매 코인만 선물 가능(플레이 획득 코인 불가) · 친구당 1일 1회 · 하루 최대 3명 · 봉투당 최대 500코인'
      });
    }
    return L({
      'zh-TW': '每日每友限送 1 次 · 每日最多送 3 位好友 · 單封上限 500 金幣',
      'zh-CN': '每日每友限送 1 次 · 每日最多送 3 位好友 · 单封上限 500 金币',
      en: '1 per friend daily · Up to 3 friends/day · Max 500 coins each',
      ja: '1日1人1回まで · 1日最大3人まで · 1封上限500コイン',
      ko: '친구당 1일 1회 · 하루 최대 3명 · 봉투당 최대 500코인'
    });
  }
  function redEnvIconSvg(sz) {
    var s = sz || 18;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true">' +
      '<rect x="3" y="2.5" width="18" height="19" rx="3" fill="#DC2626" stroke="#FDE047" stroke-width="1.6"/>' +
      '<path d="M3.5 7.5 Q12 13.5 20.5 7.5" fill="none" stroke="#FDE047" stroke-width="1.6" stroke-linecap="round"/>' +
      '<circle cx="12" cy="11.5" r="3.1" fill="#FDE047" stroke="#991B1B" stroke-width="1.1"/>' +
      '</svg>';
  }
  function canSendRedEnvelope(friendId, amount) {
    var amt = Math.floor(Number(amount) || 0);
    var st = readRedEnvState();
    var fid = String(friendId || '');
    if (!fid) return { ok: false, reason: 'no_friend' };
    if (amt < REDENV_MIN_COINS) return { ok: false, reason: 'min', msg: L({ 'zh-TW': '每封紅包最少需 10 金幣', 'zh-CN': '每封红包最少需 10 金币', en: 'Minimum 10 coins per envelope', ja: '最低10コインから送れます', ko: '최소 10코인부터 보낼 수 있어요' }) };
    if (amt > REDENV_MAX_COINS) return { ok: false, reason: 'max', msg: L({ 'zh-TW': '單封紅包上限為 500 金幣', 'zh-CN': '单封红包上限为 500 金币', en: 'Max 500 coins per envelope', ja: '1封の上限は500コインです', ko: '봉투당 최대 500코인까지 가능해요' }) };
    if (st.sentFriends.indexOf(fid) >= 0) return { ok: false, reason: 'friend_limit', msg: L({ 'zh-TW': '今日已送過紅包給這位好友囉！', 'zh-CN': '今日已送过红包给这位好友啰！', en: 'Already sent a red envelope to this friend today!', ja: '今日はこの友達にすでに送っています！', ko: '오늘은 이 친구에게 이미 보냈어요!' }) };
    if (st.sentFriends.length >= REDENV_MAX_FRIENDS_DAY) return { ok: false, reason: 'daily_limit', msg: L({ 'zh-TW': '今日已送滿 3 位好友，明天再來發紅包吧！', 'zh-CN': '今日已送满 3 位好友，明天再来发红包吧！', en: 'Daily limit of 3 friends reached — come back tomorrow!', ja: '本日の上限（3人）に達しました！', ko: '오늘 최대 3명에게 모두 보냈어요!' }) };
    var purchasedOnly = giftPurchasedCoinsOnly();
    var bal = giftableCoinBalance();
    if (bal < amt) return { ok: false, reason: purchasedOnly ? 'purchased_balance' : 'balance', msg: purchasedOnly
      ? L({
          'zh-TW': '可贈送的儲值金幣不足！（遊玩獲得的金幣不可包紅包）',
          'zh-CN': '可赠送的充值金币不足！（游玩获得的金币不可包红包）',
          en: 'Not enough purchased coins! (Earned coins cannot be gifted)',
          ja: '送付可能な購入コインが不足しています（プレイ獲得コインは送れません）',
          ko: '선물 가능한 구매 코인이 부족해요! (플레이로 얻은 코인은 보낼 수 없어요)'
        })
      : L({ 'zh-TW': '金幣餘額不足！', 'zh-CN': '金币余额不足！', en: 'Not enough coins!', ja: 'コインが足りません！', ko: '코인이 부족해요!' }) };
    return { ok: true, amount: amt };
  }
  function sendRedEnvelope(friendId, friendName, amount) {
    var chk = canSendRedEnvelope(friendId, amount);
    if (!chk.ok) return chk;
    var amt = chk.amount;
    if (giftPurchasedCoinsOnly()) {
      if (!(root.Economy && Economy.spendPurchasedCoins && Economy.spendPurchasedCoins(amt))) return { ok: false, reason: 'purchased_balance' };
    } else if (root.Economy && Economy.spend) {
      Economy.spend(amt);
    }
    var st = readRedEnvState();
    st.sentFriends.push(String(friendId));
    st.history.push({ date: st.date, toId: String(friendId), toName: String(friendName || ''), amount: amt, at: Date.now() });
    // Friendly AI return red envelope (occasional / first send of day) so player experiences claiming + red-dot badge!
    if (st.incoming.length < 2) {
      var backAmt = [30, 50, 88][st.history.length % 3];
      st.incoming.push({
        id: 'env_' + Date.now() + '_' + Math.floor(Math.random() * 999),
        fromId: String(friendId),
        fromName: String(friendName || ''),
        amount: backAmt,
        note: L({
          'zh-TW': '謝謝你的紅包！回送你一封小紅包祝你大吉大利！',
          'zh-CN': '谢谢你的红包！回送你一封小红包祝你大吉大利！',
          en: 'Thanks for the red envelope! Here is a lucky one back for you!',
          ja: 'お年玉ありがとう！お返しのラッキー封筒だよ！',
          ko: '세뱃돈 고마워요! 행운의 답례 봉투를 보냈어요!'
        })
      });
    }
    writeRedEnvState(st);
    var cnTop = document.getElementById("ham-coin-n"); if (cnTop && root.Economy) cnTop.textContent = String(Economy.getState().coins);
    syncSocialBadgesDom();
    return { ok: true, amount: amt, state: st };
  }
  function openClaimRedEnvelopeModal(envId, onDone) {
    var st = readRedEnvState();
    var idx = -1;
    for (var i = 0; i < st.incoming.length; i++) if (st.incoming[i].id === envId) { idx = i; break; }
    if (idx < 0) return;
    var env = st.incoming[idx];
    var old = document.getElementById('ham-redenv-claim');
    if (old) old.remove();
    var ov = document.createElement('div');
    ov.id = 'ham-redenv-claim';
    ov.className = 'ham-redenv-ov';
    ov.innerHTML =
      '<div class="ham-redenv-card is-claim" role="dialog" aria-modal="true">' +
        '<div class="ham-redenv-env-art">' + redEnvIconSvg(64) + '</div>' +
        '<h3 class="ham-redenv-title">' + L({ 'zh-TW': '好友送你一封紅包！', 'zh-CN': '好友送你一封红包！', en: 'A Friend Sent You a Red Envelope!', ja: '友達からお年玉が届いたよ！', ko: '친구가 행운의 봉투를 보냈어요!' }) + '</h3>' +
        (FRIENDS_TAB_ENABLED ? '<p class="ham-redenv-from">' + esc(env.fromName) + '</p>' : '') +
        '<p class="ham-redenv-note">' + esc(env.note || '') + '</p>' +
        '<div class="ham-redenv-prize">' + goldCoinSvg(24) + ' <b>+' + env.amount + '</b></div>' +
        '<button type="button" class="ham-redenv-send-btn" id="ham-redenv-claim-go">' + L({ 'zh-TW': '開心打開領取！', 'zh-CN': '开心打开领取！', en: 'Open & Collect!', ja: '開けて受け取る！', ko: '열어서 받기!' }) + '</button>' +
      '</div>';
    document.body.appendChild(ov);
    document.getElementById('ham-redenv-claim-go').onclick = function () {
      var cur = readRedEnvState();
      var fi = -1;
      for (var j = 0; j < cur.incoming.length; j++) if (cur.incoming[j].id === envId) { fi = j; break; }
      if (fi >= 0) {
        var got = cur.incoming.splice(fi, 1)[0];
        writeRedEnvState(cur);
        if (root.Economy && Economy.grantBonus) Economy.grantBonus(got.amount);
        var cnTop = document.getElementById("ham-coin-n"); if (cnTop && root.Economy) cnTop.textContent = String(Economy.getState().coins);
        syncSocialBadgesDom();
        showLobbyToast('+' + got.amount + ' ' + t('coins') + (FRIENDS_TAB_ENABLED ? ' · ' + esc(got.fromName) : ''));
      }
      ov.remove();
      if (typeof onDone === 'function') onDone();
    };
  }
  function openSendRedEnvelopeModal(friend, onDone) {
    var frList = (readFriendsState().list || []);
    if (!friend) {
      if (!frList.length) {
        showLobbyToast(L({ 'zh-TW': '先邀請好友就能送紅包囉！', 'zh-CN': '先邀请好友就能送红包啰！', en: 'Invite a friend first to send a Red Envelope!', ja: 'まず友達を招待してお年玉を送ろう！', ko: '먼저 친구를 초대해 봉투를 보내보세요!' }));
        return;
      }
      var stPre = readRedEnvState();
      friend = frList.filter(function (f) { return stPre.sentFriends.indexOf(String(f.id)) < 0; })[0] || frList[0];
    }
    var old = document.getElementById('ham-redenv-modal');
    if (old) old.remove();
    var st = readRedEnvState();
    var bal = giftableCoinBalance();
    var alreadyFriend = st.sentFriends.indexOf(String(friend.id)) >= 0;
    var dailyFull = st.sentFriends.length >= REDENV_MAX_FRIENDS_DAY;
    var pickerHtml = FRIENDS_TAB_ENABLED && frList.length > 1
      ? '<div class="ham-redenv-picker">' +
          '<label for="ham-redenv-friend-sel">' + L({ 'zh-TW': '選擇收紅包的好友', 'zh-CN': '选择收红包的好友', en: 'Select Friend', ja: '送る友達を選ぶ', ko: '받을 친구 선택' }) + '</label>' +
          '<select id="ham-redenv-friend-sel">' + frList.map(function (f) {
            var done = st.sentFriends.indexOf(String(f.id)) >= 0;
            return '<option value="' + esc(String(f.id)) + '"' + (String(f.id) === String(friend.id) ? ' selected' : '') + '>' + esc(f.name) + (done ? ' (' + L({ 'zh-TW': '今日已送', 'zh-CN': '今日已送', en: 'Sent', ja: '送信済', ko: '전송됨' }) + ')' : '') + '</option>';
          }).join('') + '</select>' +
        '</div>'
      : '';
    var ov = document.createElement('div');
    ov.id = 'ham-redenv-modal';
    ov.className = 'ham-redenv-ov';
    ov.innerHTML =
      '<div class="ham-redenv-card" role="dialog" aria-modal="true">' +
        '<button type="button" class="ham-redenv-x" id="ham-redenv-x" aria-label="' + t('close') + '">✕</button>' +
        '<div class="ham-redenv-head">' + redEnvIconSvg(34) + '<h3>' + L({ 'zh-TW': '送朋友紅包', 'zh-CN': '送朋友红包', en: 'Send Red Envelope', ja: '友達にお年玉を送る', ko: '친구에게 행운 봉투 보내기' }) + '</h3></div>' +
        pickerHtml +
        '<div class="ham-redenv-target">' +
          (FRIENDS_TAB_ENABLED ? '<img class="ham-fr-ava" id="ham-redenv-ava" src="assets/avatar-hamster-' + (friend.ava || 2) + '.webp" alt="">' : '') +
          '<div>' + (FRIENDS_TAB_ENABLED ? '<b id="ham-redenv-fname">' + esc(friend.name) + '</b>' : '') + '<span>' + (giftPurchasedCoinsOnly()
            ? L({ 'zh-TW': '可送儲值金幣', 'zh-CN': '可送充值金币', en: 'Giftable Purchased Coins', ja: '送付可能な購入コイン', ko: '선물 가능 구매 코인' })
            : L({ 'zh-TW': '我的金幣餘額', 'zh-CN': '我的金币余额', en: 'My Coins', ja: '所持コイン', ko: '보유 코인' })) + '：' + goldCoinSvg(15) + ' <em id="ham-redenv-bal">' + bal + '</em></span></div>' +
        '</div>' +
        '<div class="ham-redenv-presets">' +
          [50, 100, 200, 500].map(function (v) { return '<button type="button" class="ham-redenv-pill' + (v === 100 ? ' is-on' : '') + '" data-re-amt="' + v + '">' + v + '</button>'; }).join('') +
        '</div>' +
        '<div class="ham-redenv-input-row">' +
          '<label for="ham-redenv-amt">' + L({ 'zh-TW': '自訂金幣金額（10–500）', 'zh-CN': '自定义金币金额（10–500）', en: 'Custom Coins (10–500)', ja: 'コイン数（10〜500）', ko: '코인 입력 (10–500)' }) + '</label>' +
          '<input id="ham-redenv-amt" type="number" inputmode="numeric" min="10" max="500" value="100">' +
        '</div>' +
        '<p class="ham-redenv-rule">' + redEnvRuleText() + '</p>' +
        '<p class="ham-redenv-quota">' + L({ 'zh-TW': '今日已送', 'zh-CN': '今日已送', en: 'Sent Today', ja: '本日の送信', ko: '오늘 보낸 횟수' }) + '：<b>' + st.sentFriends.length + ' / 3</b></p>' +
        '<button type="button" class="ham-redenv-send-btn" id="ham-redenv-submit"' + (alreadyFriend || dailyFull ? ' disabled' : '') + '>' +
          (alreadyFriend
            ? L({ 'zh-TW': '今日已送過給這位好友', 'zh-CN': '今日已送过给这位好友', en: 'Sent to Friend Today', ja: '本日は送信済み', ko: '오늘 이미 보냄' })
            : dailyFull
            ? L({ 'zh-TW': '今日已送滿 3 位好友', 'zh-CN': '今日已送满 3 位好友', en: 'Daily Limit (3/3) Reached', ja: '本日の上限(3/3)達成', ko: '오늘 한도(3/3) 도달' })
            : L({ 'zh-TW': '確認包紅包送出', 'zh-CN': '确认包红包送出', en: 'Send Red Envelope', ja: 'お年玉を送る', ko: '행운 봉투 보내기' })) +
        '</button>' +
      '</div>';
    document.body.appendChild(ov);
    var inp = document.getElementById('ham-redenv-amt');
    var sel = document.getElementById('ham-redenv-friend-sel');
    if (sel) {
      sel.onchange = function () {
        var picked = frList.filter(function (f) { return String(f.id) === String(sel.value); })[0];
        if (picked) openSendRedEnvelopeModal(picked, onDone);
      };
    }
    ov.querySelectorAll('[data-re-amt]').forEach(function (pb) {
      pb.onclick = function () {
        var v = pb.getAttribute('data-re-amt');
        if (inp) inp.value = v;
        ov.querySelectorAll('[data-re-amt]').forEach(function (x) { x.classList.toggle('is-on', x === pb); });
      };
    });
    document.getElementById('ham-redenv-x').onclick = function () { ov.remove(); };
    ov.addEventListener('click', function (e) { if (e.target === ov) ov.remove(); });
    document.getElementById('ham-redenv-submit').onclick = function () {
      var val = inp ? Number(inp.value) : 0;
      var res = sendRedEnvelope(friend.id, friend.name, val);
      if (!res.ok) {
        showLobbyToast(res.msg || redEnvRuleText());
        return;
      }
      ov.remove();
      var displayName = FRIENDS_TAB_ENABLED ? friend.name : L({ 'zh-TW': '好友', 'zh-CN': '好友', en: 'a friend', ja: '友達', ko: '친구' });
      showLobbyToast(L({
        'zh-TW': '已送出 ' + res.amount + ' 金幣紅包給 ' + displayName + '！',
        'zh-CN': '已送出 ' + res.amount + ' 金币红包给 ' + displayName + '！',
        en: 'Sent ' + res.amount + ' coins red envelope to ' + displayName + '!',
        ja: displayName + ' に ' + res.amount + ' コインのお年玉を送りました！',
        ko: displayName + '님에게 ' + res.amount + '코인 봉투를 보냈어요!'
      }));
      if (typeof onDone === 'function') onDone();
    };
  }
  function giftCatalog() {
    var v = V25(), list = [];
    (v.COIN_PACKS || []).forEach(function (cp) { list.push({ key: 'coin:' + cp.id, kind: 'coin', id: cp.id, name: L(cp.name), coins: cp.coins }); });
    [1, 2, 3, 4, 5, 6, 0].forEach(function (d) { var dl = giftDealTable()[d]; list.push({ key: 'deal:' + d, kind: 'deal', day: d, name: dl.name, deal: dl }); });
    list.push({ key: 'noads:30d', kind: 'noads30', name: L({ 'zh-TW': '30 天免廣告', 'zh-CN': '30 天免广告', en: '30-Day No Ads', ja: '30日間 広告オフ', ko: '30일 광고 제거' }) });
    list.push({ key: 'noads:perm', kind: 'noadsPerm', name: L({ 'zh-TW': '永久去廣告', 'zh-CN': '永久去广告', en: 'Permanent No Ads', ja: '永久広告オフ', ko: '영구 광고 제거' }) });
    list.push({ key: 'noads:pack', kind: 'noadsPack', name: L({"zh-TW":"永久去廣告","zh-CN":"永久去广告","en":"Permanent No Ads","ja":"永久広告オフ","ko":"영구 광고 제거"}) });
    (v.WARDROBE_OUTFITS || []).forEach(function (it) { list.push({ key: 'outfit:' + it.id, kind: 'outfit', id: it.id, name: L(it.name) }); });
    (v.WARDROBE_HEADWEAR || []).forEach(function (it) { list.push({ key: 'head:' + it.id, kind: 'head', id: it.id, name: L(it.name) }); });
    (v.HOME_DECOR || []).forEach(function (it) { list.push({ key: 'decor:' + it.id, kind: 'decor', id: it.id, name: L(it.name) }); });
    (v.WARDROBE_HANDHELD || []).forEach(function (it) { list.push({ key: 'handheld:' + it.id, kind: 'handheld', id: it.id, name: L(it.name) }); });
    (v.LNY_ITEMS || []).forEach(function (it) {
      if (list.some(function (x) { return x.id === it.id; })) return;
      list.push({ key: 'decor:' + it.id, kind: 'decor', id: it.id, name: L(it.name) });
    });
    var shopPacks = [
      ['starter', { 'zh-TW': '新手禮包', 'zh-CN': '新手礼包', en: 'Starter Pack', ja: 'スタートパック', ko: '스타터 팩' }],
      ['trial', { 'zh-TW': '道具體驗包', 'zh-CN': '道具体验包', en: 'Booster Trial Pack', ja: 'アイテムお試しパック', ko: '부스터 체험 팩' }],
      ['unlimited', { 'zh-TW': '1 小時無限愛心', 'zh-CN': '1 小时无限爱心', en: '1h Unlimited Hearts', ja: '1時間ハート無限', ko: '1시간 하트 무제한' }],
      ['small', { 'zh-TW': '小禮包', 'zh-CN': '小礼包', en: 'Small Pack', ja: 'スモールパック', ko: '스몰 팩' }],
      ['big', { 'zh-TW': '大禮包', 'zh-CN': '大礼包', en: 'Big Pack', ja: 'ビッグパック', ko: '빅 팩' }],
      ['speed2x', { 'zh-TW': '2 倍加速 ×10', 'zh-CN': '2 倍加速 ×10', en: '10× 2× Speed', ja: '2倍速 ×10', ko: '2배속 ×10' }],
      ['piggy', { 'zh-TW': '小豬撲滿', 'zh-CN': '小猪扑满', en: 'Piggy Bank', ja: 'ブタの貯金箱', ko: '돼지 저금통' }]
    ];
    shopPacks.forEach(function (p) { list.push({ key: 'pack:' + p[0], kind: 'pack', id: p[0], name: L(p[1]) }); });
    return list;
  }
  function giftB32(n, len) { var s = ''; for (var i = 0; i < len; i++) { s = GIFT_ALPHA32[n % 32] + s; n = Math.floor(n / 32); } return s; }
  function giftItemByKey(key) { var c = giftCatalog(); for (var i = 0; i < c.length; i++) if (c[i].key === key) return { idx: i, item: c[i] }; return null; }
  function makeItemGiftCode(key) {
    var f = giftItemByKey(key); if (!f) return genGiftCode();
    var chk = GIFT_ALPHA32[(f.idx * 7 + 11) % 32];
    var rnd = GIFT_ALPHA32[Math.floor(Math.random() * 32)] + GIFT_ALPHA32[Math.floor(Math.random() * 32)];
    return 'GIFT-U' + giftB32(f.idx, 2) + chk + rnd;
  }
  function decodeItemGiftCode(code) {
    var m = /^GIFT-U([A-Z2-9]{2})([A-Z2-9])[A-Z2-9]{2}$/.exec(String(code || '').toUpperCase());
    if (!m) return null;
    var idx = GIFT_ALPHA32.indexOf(m[1][0]) * 32 + GIFT_ALPHA32.indexOf(m[1][1]);
    if (idx < 0 || GIFT_ALPHA32[(idx * 7 + 11) % 32] !== m[2]) return null;
    var c = giftCatalog();
    return c[idx] || null;
  }
  function grantGiftItem(it) {
    if (!it) return;
    if (it.kind === 'coin') { if (root.Economy) Economy.grantBonus(it.coins); return; }
    if (it.kind === 'deal') {
      var d = it.deal;
      if (root.Economy) Economy.grantBonus(d.coins);
      Object.keys(d.boosts).forEach(function (k) { addBoost(k, d.boosts[k]); });
      if (d.mins) grantUnlimitedMinutes(d.mins);
      return;
    }
    if (it.kind === 'noads30') {
      var nextUntil = Math.max(Date.now(), noAdsUntilMs()) + 30 * 86400 * 1000;
      lobby.noAdsUntil = nextUntil;
      try { localStorage.setItem('puzzle10:hamster-noads-until', String(nextUntil)); } catch (e) {}
      if (root.Economy) Economy.grantBonus(200);
      grantPackBoosts({ slot: 1, shuffle: 1, ret: 1, vac: 1 });
      grantUnlimitedMinutes(30);
      write(lobby); if (window.HamsterPlay && window.HamsterPlay.syncBanner) window.HamsterPlay.syncBanner(); return;
    }
    if (it.kind === 'noadsPerm' || it.kind === 'noadsPack') {
      lobby.adsPackOwned = true;
      try { localStorage.setItem(noAdsKey(), '1'); } catch (e) {}
      if (root.Economy) Economy.grantBonus(200);
      grantPackBoosts({ slot: 1, shuffle: 1, ret: 1, vac: 1 });
      grantUnlimitedMinutes(30);
      write(lobby); if (window.HamsterPlay && window.HamsterPlay.syncBanner) window.HamsterPlay.syncBanner(); return;
    }
    if (it.kind === 'outfit' || it.kind === 'head') {
      var w = readWardrobe();
      if (w.owned.indexOf(it.id) < 0) w.owned.push(it.id);
      if (it.kind === 'head') w.headwear = it.id; else w.outfit = it.id;
      writeWardrobe(w);
      try { var sev = readSeasonal(); var ev = sev.events && sev.events.newyear2027; if (ev && Array.isArray(ev.owned) && ev.owned.indexOf(it.id) < 0) { ev.owned.push(it.id); localStorage.setItem(SEASONAL_KEY, JSON.stringify(sev)); } } catch (e) {}
      return;
    }
    if (it.kind === 'handheld') {
      markSeasonalOwned(it.id);
      markSeasonalEquipped(it.id, true);
      return;
    }
    if (it.kind === 'decor') {
      var wasPlacedShop = homeDecorHas(it.id) || seasonalHas(it.id);
      markSeasonalOwned(it.id);
      markSeasonalEquipped(it.id, true);
      var hd = readHomeDecor();
      if (hd.owned.indexOf(it.id) < 0) hd.owned.push(it.id);
      if (hd.equipped.indexOf(it.id) < 0) hd.equipped.push(it.id);
      writeHomeDecor(hd);
      if (!wasPlacedShop) resetPlacedDecorToCenter(it.id);
      return;
    }
    if (it.kind === 'pack') {
      if (it.id === 'starter') { if (root.Economy) Economy.grantBonus(500); grantPackBoosts({ slot: 2, shuffle: 2, ret: 2, vac: 2 }); }
      else if (SUPPLY_PACKS[it.id]) { grantSupplyPack(it.id); }
      else if (it.id === 'unlimited') { grantUnlimitedMinutes(60); }
      else if (it.id === 'piggy') { if (root.Economy) Economy.grantBonus(500); }
      else if (it.id === 'speed2x') {
        var cur = 0; try { cur = Math.max(0, parseInt(localStorage.getItem('puzzle10:hamster-speed2x-charges') || '0', 10) || 0); } catch (e) {}
        try { localStorage.setItem('puzzle10:hamster-speed2x-charges', String(cur + 10)); } catch (e) {}
      }
    }
  }
  function giftArtFor(it) {
    if (!it) return '';
    if (it.kind === 'coin') { var i = (V25().COIN_PACKS || []).map(function (c) { return c.id; }).indexOf(it.id); var n = Math.max(0, i) + 1; return '<img src="' + ((n === 3 || n === 4 || n === 6) ? 'assets/icons/chest_gold_brown_3d.webp?v=25.11.12-cb9b3a6' : ('assets/items/shop_coin_' + n + '.webp?v=25.11.12-cb9b3a6')) + '" alt="">'; }
    if (it.kind === 'deal') return '<img src="assets/icons/chest_gold_brown_3d.webp?v=25.11.12-cb9b3a6" alt="">';
    if (it.kind === 'noads30' || it.kind === 'noadsPerm' || it.kind === 'noadsPack') return '<img src="assets/icons/chest_gold_brown_3d.webp?v=25.11.12-cb9b3a6" alt="">';
    if (it.kind === 'outfit' || it.kind === 'head' || it.kind === 'decor' || it.kind === 'handheld') return V25().itemSvg(it.id);
    return '<img src="assets/items/ui_gift_3d.webp?v=25.11.12-cb9b3a6" alt="">';
  }
  /* v25.3.2 Gift Card composer: sender + optional note travel with the code (registry + URL payload) */
  var GIFT_CARDS_KEY = 'puzzle10:hamster-gift-cards-v2532';
  function readGiftCards() { try { return JSON.parse(localStorage.getItem(GIFT_CARDS_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function saveGiftCard(code, card) { try { var m = readGiftCards(); m[code] = card; localStorage.setItem(GIFT_CARDS_KEY, JSON.stringify(m)); } catch (e) {} }
  function giftCardUrl(code, card) {
    var u = giftUrlFor(code);
    if (card && card.sender) u += '&gs=' + encodeURIComponent(card.sender);
    if (card && card.note) u += '&gn=' + encodeURIComponent(card.note);
    return u;
  }
  function giftCameLine(sender) {
    return L({ 'zh-TW': sender + ' 送禮物來了唷！', 'zh-CN': sender + ' 送礼物来了哟！', en: sender + ' sent you a gift!', ja: sender + ' からプレゼントが届いたよ！', ko: sender + ' 님이 선물을 보냈어요!' });
  }
  function giftCardText(code, card, it) {
    var lines = [giftCameLine(card.sender || '')];
    if (card.note) lines.push(card.note);
    if (it && it.name) lines.push(it.name);
    lines.push(L({ 'zh-TW': '兌換碼：', 'zh-CN': '兑换码：', en: 'Redeem code: ', ja: '交換コード：', ko: '교환 코드: ' }) + code);
    lines.push(giftCardUrl(code, card));
    return lines.join('\n');
  }
  function copyTextSafe(txt) {
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt); return; } } catch (e) {}
    try { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); } catch (e2) {}
  }
  function createItemGift(key) {
    var f = giftItemByKey(key); if (!f) return;
    var it = f.item;
    var nick = String(lobby.nick || '').replace(/"/g, '');
    var html = '<div class="ham-gift-compose">' +
      '<div class="ham-gift-made-art">' + giftArtFor(it) + '</div>' +
      '<div class="ham-gift-made-name">' + esc(it.name) + '</div>' +
      '<label class="ham-gift-field"><span>' + L({ 'zh-TW': '送禮人名字', 'zh-CN': '送礼人名字', en: 'From', ja: '贈り主の名前', ko: '보내는 사람' }) + '</span><input type="text" id="ham-gift-sender" maxlength="12" value="' + esc(nick) + '"></label>' +
      '<label class="ham-gift-field"><span>' + L({ 'zh-TW': '祝福小語（可不填）', 'zh-CN': '祝福小语（可不填）', en: 'Short message (optional)', ja: 'メッセージ（任意）', ko: '축하 메시지 (선택)' }) + '</span><input type="text" id="ham-gift-note" maxlength="40" placeholder="' + L({ 'zh-TW': '寫一段祝福給朋友吧～', 'zh-CN': '写一段祝福给朋友吧～', en: 'Write a sweet wish for your friend~', ja: '友達へのメッセージを書こう～', ko: '친구에게 축하 메시지를 써 보세요~' }) + '"></label>' +
    '</div>';
    modal(giftTxt('gift'), html, [
      { label: L({ 'zh-TW': '產生禮物卡片', 'zh-CN': '生成礼物卡片', en: 'Create Gift Card', ja: 'ギフトカードを作る', ko: '선물 카드 만들기' }), primary: true, onClick: function () {
        var sEl = document.getElementById('ham-gift-sender'), nEl = document.getElementById('ham-gift-note');
        var sender = ((sEl && sEl.value) || nick || '').trim().slice(0, 12) || L({ 'zh-TW': '好友', 'zh-CN': '好友', en: 'A friend', ja: '友達', ko: '친구' });
        var note = ((nEl && nEl.value) || '').trim().slice(0, 40);
        showGiftCardPreview(key, sender, note);
      } }
    ]);
  }
  function showGiftCardPreview(key, sender, note) {
    var f = giftItemByKey(key); if (!f) return;
    var it = f.item;
    var code = makeItemGiftCode(key);
    var card = { sender: sender, note: note, itemId: it.id || it.key, kind: it.kind, key: it.key };
    saveGiftCard(code, card);
    saveLastSentGift(code);
    var html = '<div class="ham-gift-card">' +
      '<div class="ham-gift-card-from">' + esc(giftCameLine(sender)) + ' ' + playerLevelBadgeHtml('is-rank') + '</div>' +
      (note ? '<p class="ham-gift-card-note">' + esc(note) + '</p>' : '') +
      '<div class="ham-gift-made-art">' + giftArtFor(it) + '</div>' +
      '<div class="ham-gift-made-name">' + esc(it.name) + '</div>' +
      '<div class="ham-gf-code-bar"><span>' + L({ 'zh-TW': '兌換碼', 'zh-CN': '兑换码', en: 'Redeem Code', ja: '交換コード', ko: '교환 코드' }) + '</span><b>' + code + '</b></div>' +
    '</div>';
    modal(L({ 'zh-TW': '禮物卡片完成！', 'zh-CN': '礼物卡片完成！', en: 'Gift Card Ready!', ja: 'ギフトカード完成！', ko: '선물 카드 완성!' }), html, [
      { label: L({ 'zh-TW': '複製祝福與兌換碼', 'zh-CN': '复制祝福与兑换码', en: 'Copy Wish & Code', ja: 'メッセージとコードをコピー', ko: '메시지와 코드 복사' }), primary: true, onClick: function () {
        copyTextSafe(giftCardText(code, card, it));
        showLobbyToast(L({ 'zh-TW': '已複製祝福與兌換碼！', 'zh-CN': '已复制祝福与兑换码！', en: 'Wish and code copied!', ja: 'メッセージとコードをコピーしました！', ko: '메시지와 코드를 복사했어요!' }));
      } },
      { label: L({ 'zh-TW': '儲存小卡照片', 'zh-CN': '保存小卡照片', en: 'Save Card Photo', ja: 'カード画像を保存', ko: '카드 사진 저장' }), onClick: function () { saveGiftCardPhoto(code, card, it); } }
    ]);
  }
  function giftArtSrcFor(it) {
    if (!it) return 'assets/items/ui_gift_3d.webp?v=25.11.12-cb9b3a6';
    if (it.kind === 'coin') { var i = (V25().COIN_PACKS || []).map(function (c) { return c.id; }).indexOf(it.id); var n = Math.max(0, i) + 1; return (n === 3 || n === 4 || n === 6) ? 'assets/icons/chest_gold_brown_3d.webp?v=25.11.12-cb9b3a6' : ('assets/items/shop_coin_' + n + '.webp?v=25.11.12-cb9b3a6'); }
    if (it.kind === 'deal') return 'assets/icons/chest_gold_brown_3d.webp?v=25.11.12-cb9b3a6';
    if (it.kind === 'noads30' || it.kind === 'noadsPerm' || it.kind === 'noadsPack') return 'assets/icons/chest_gold_brown_3d.webp?v=25.11.12-cb9b3a6';
    if (it.kind === 'outfit' || it.kind === 'head' || it.kind === 'decor') { try { return V25().itemImgSrc(it.id); } catch (e) { return 'assets/items/ui_gift_3d.webp?v=25.11.12-cb9b3a6'; } }
    return 'assets/items/ui_gift_3d.webp?v=25.11.12-cb9b3a6';
  }
  function loadCardImg(src) {
    return new Promise(function (res) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = src; });
  }
  function drawFit(ctx, im, cx, cy, box) {
    if (!im) return;
    var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, sc = Math.min(box / w, box / h);
    ctx.drawImage(im, cx - w * sc / 2, cy - h * sc / 2, w * sc, h * sc);
  }
  function wrapCardText(ctx, text, cx, y, maxW, lh, maxLines) {
    var chars = String(text || '').split(''), line = '', lines = [];
    chars.forEach(function (ch) { if (ctx.measureText(line + ch).width > maxW && line) { lines.push(line); line = ch; } else line += ch; });
    if (line) lines.push(line);
    lines = lines.slice(0, maxLines || 3);
    lines.forEach(function (ln, i) { ctx.fillText(ln, cx, y + i * lh); });
    return y + lines.length * lh;
  }
  function renderGiftCardPng(code, card, it) {
    return Promise.all([loadCardImg(giftArtSrcFor(it)), loadCardImg(myHeroSrc())]).then(function (imgs) {
      var cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350;
      var ctx = cv.getContext('2d');
      var bg = ctx.createLinearGradient(0, 0, 0, 1350);
      bg.addColorStop(0, '#FFF8E6'); bg.addColorStop(0.55, '#FFEFC8'); bg.addColorStop(1, '#FFE0A3');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 1080, 1350);
      var gold = ctx.createLinearGradient(0, 0, 1080, 1350);
      gold.addColorStop(0, '#FFF1A8'); gold.addColorStop(0.5, '#F2B632'); gold.addColorStop(1, '#C9820E');
      ctx.strokeStyle = gold; ctx.lineWidth = 34; ctx.strokeRect(30, 30, 1020, 1290);
      ctx.strokeStyle = '#FFFDF2'; ctx.lineWidth = 6; ctx.strokeRect(58, 58, 964, 1234);
      ctx.strokeStyle = '#E8A317'; ctx.lineWidth = 4; ctx.setLineDash([14, 12]); ctx.strokeRect(80, 80, 920, 1190); ctx.setLineDash([]);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#B45309'; ctx.font = '900 54px "Fredoka", "Yuanti TC", "PingFang TC", system-ui, sans-serif';
      ctx.fillText(L({ 'zh-TW': '倉鼠美食家', 'zh-CN': '仓鼠美食家', en: 'Hamster Flow', ja: 'ハムスター美食家', ko: '햄스터 미식가' }), 540, 160);
      ctx.fillStyle = '#9D174D'; ctx.font = '900 76px "Fredoka", "Yuanti TC", "PingFang TC", system-ui, sans-serif';
      wrapCardText(ctx, giftCameLine(card.sender || ''), 540, 280, 880, 88, 2);
      if (card.note) {
        ctx.fillStyle = '#7C2D12'; ctx.font = '700 46px "Yuanti TC", "PingFang TC", system-ui, sans-serif';
        wrapCardText(ctx, card.note, 540, 400, 840, 58, 2);
      }
      var glow = ctx.createRadialGradient(540, 760, 40, 540, 760, 330);
      glow.addColorStop(0, 'rgba(255, 236, 150, 0.95)'); glow.addColorStop(0.6, 'rgba(251, 191, 36, 0.35)'); glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(540, 760, 330, 0, Math.PI * 2); ctx.fill();
      drawFit(ctx, imgs[1], 360, 790, 380);
      drawFit(ctx, imgs[0], 720, 740, 400);
      ctx.fillStyle = '#7C2D12'; ctx.font = '900 56px "Fredoka", "Yuanti TC", "PingFang TC", system-ui, sans-serif';
      ctx.fillText(it && it.name ? it.name : '', 540, 1030);
      ctx.fillStyle = '#FFFFFF';
      if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(250, 1090, 580, 130, 36); ctx.fill(); } else ctx.fillRect(250, 1090, 580, 130);
      ctx.strokeStyle = '#F2B632'; ctx.lineWidth = 6;
      if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(250, 1090, 580, 130, 36); ctx.stroke(); } else ctx.strokeRect(250, 1090, 580, 130);
      ctx.fillStyle = '#BE123C'; ctx.font = '900 72px ui-monospace, Menlo, monospace';
      ctx.fillText(code, 540, 1156);
      ctx.fillStyle = '#92400E'; ctx.font = '700 32px "Yuanti TC", "PingFang TC", system-ui, sans-serif';
      ctx.fillText(L({ 'zh-TW': '在遊戲的「禮物兌換碼」輸入即可領取', 'zh-CN': '在游戏的「礼物兑换码」输入即可领取', en: 'Enter this code in Gift Code to claim', ja: 'ゲームの「ギフトコード」で入力してね', ko: '게임의 「선물 코드」에 입력하면 받아요' }), 540, 1262);
      return new Promise(function (res) { cv.toBlob(function (b) { res(b); }, 'image/png'); });
    });
  }
  function saveGiftCardPhoto(code, card, it) {
    renderGiftCardPng(code, card, it).then(function (blob) {
      if (!blob) return;
      var title = giftCameLine(card.sender || '');
      var file = null;
      try { file = new File([blob], 'hamster-gift-card.png', { type: 'image/png' }); } catch (e) {}
      if (file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: title, text: giftCardText(code, card, it) }).catch(function () {});
        return;
      }
      var url = URL.createObjectURL(blob);
      var old = document.getElementById('ham-gift-card-save'); if (old) old.remove();
      var ov = document.createElement('div'); ov.id = 'ham-gift-card-save'; ov.className = 'ham-gift-save-ov';
      ov.innerHTML = '<div class="ham-gift-save-card"><button type="button" class="ham-gift-save-x" aria-label="' + t('close') + '">×</button><img src="' + url + '" alt="gift card"><a class="ham-gift-save-dl" href="' + url + '" download="hamster-gift-card.png">' + L({ 'zh-TW': '儲存小卡照片', 'zh-CN': '保存小卡照片', en: 'Save Card Photo', ja: 'カード画像を保存', ko: '카드 사진 저장' }) + '</a><p>' + L({ 'zh-TW': '也可以長按圖片儲存到相簿', 'zh-CN': '也可以长按图片保存到相册', en: 'Or long-press the image to save', ja: '画像を長押ししても保存できます', ko: '이미지를 길게 눌러 저장할 수도 있어요' }) + '</p></div>';
      document.body.appendChild(ov);
      ov.querySelector('.ham-gift-save-x').onclick = function () { ov.remove(); };
      ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
      try { var a = document.createElement('a'); a.href = url; a.download = 'hamster-gift-card.png'; document.body.appendChild(a); a.click(); a.remove(); } catch (e2) {}
    });
  }

  /* ===== v25.3.3: Zoomed preview & purchase confirmation (never buy on a single tap) ===== */
  var wardTryOn = null;
  function buyPriceLabel(key) {
    var f = giftItemByKey(key);
    var it = f && f.item;
    if (!it) return '';
    var coin = function (n) { return goldCoinSvg(26) + ' ' + n; };
    if (it.kind === 'outfit' || it.kind === 'head' || it.kind === 'handheld') {
      var lists = [].concat(V25().WARDROBE_OUTFITS || [], V25().WARDROBE_HEADWEAR || [], V25().WARDROBE_HANDHELD || []);
      var w = lists.filter(function (x) { return x.id === it.id; })[0];
      return w ? coin(w.price) : '';
    }
    if (it.kind === 'decor') {
      var d = (V25().HOME_DECOR || []).filter(function (x) { return x.id === it.id; })[0];
      if (!d && SEASONAL_EXTRA_PRICES[it.id]) return coin(SEASONAL_EXTRA_PRICES[it.id]);
      return d ? coin(d.price) : '';
    }
    if (it.kind === 'coin') {
      var cp = (V25().COIN_PACKS || []).filter(function (x) { return x.id === it.id; })[0];
      return cp ? cp.price : '';
    }
    if (it.kind === 'deal') {
      var dp = { 1: '$1.99', 2: '$1.99', 3: '$2.79', 4: '$3.49', 5: '$3.99', 6: '$5.49', 0: '$6.99' };
      return dp[it.day] || '';
    }
    if (it.kind === 'noads30') return '$3.99';
    if (it.kind === 'noadsPerm' || it.kind === 'noadsPack') return '$7.99';
    if (it.kind === 'pack') {
      var pp = { starter: '$1.99', trial: '$0.99', unlimited: '$0.99', small: '$4.99', big: '$9.99', speed2x: '$0.99', piggy: '' };
      if (it.id === 'piggy') return coin(Math.max(0, lobby.piggyCoins || 0));
      return pp[it.id] || '';
    }
    return '';
  }
  function closeBuyPreview(cancelled) {
    var ov = document.getElementById('ham-buy-preview');
    if (ov) ov.remove();
    if (cancelled && wardTryOn) {
      wardTryOn = null;
      if (document.getElementById('ham-home-modal') && !document.getElementById('ham-home-modal').hidden) openCollectionModal(collectionTab);
    }
  }
  function openWardrobeAdPreview(id, name, grant) {
    var old = document.getElementById('ham-buy-preview');
    if (old) old.remove();
    var w = readWardrobe();
    var n = Math.min(3, Number(w.adCape) || 0);
    var ov = document.createElement('div');
    ov.id = 'ham-buy-preview';
    ov.className = 'ham-buy-preview';
    ov.innerHTML = '<div class="ham-buy-card" role="dialog" aria-modal="true">' +
      '<button type="button" class="ham-buy-x" id="ham-buy-x" aria-label="' + t('close') + '">✕</button>' +
      '<div class="ham-buy-art">' + V25().itemSvg(id) + '</div>' +
      '<div class="ham-buy-name">' + esc(name) + '</div>' +
      '<div class="ham-buy-price">' + L({ 'zh-TW': '看廣告領取', 'zh-CN': '看广告领取', en: 'Watch Ads', ja: '広告で受取', ko: '광고 보고 받기' }) + ' (' + n + '/3)</div>' +
      '<div class="ham-buy-acts"><button type="button" class="ham-buy-btn is-buy" id="ham-buy-yes">' + L({ 'zh-TW': '看廣告領取', 'zh-CN': '看广告领取', en: 'Watch Ad', ja: '広告を見る', ko: '광고 보기' }) + ' (' + n + '/3)</button></div>' +
      '</div>';
    document.body.appendChild(ov);
    document.getElementById('ham-buy-x').onclick = function () { closeBuyPreview(true); };
    ov.addEventListener('click', function (e) { if (e.target === ov) closeBuyPreview(true); });
    document.getElementById('ham-buy-yes').onclick = function () {
      closeBuyPreview(false);
      rewardedAd({ placement: 'lny-cape-unlock', onReward: grant, onUnavailable: function () {} });
    };
  }
  var ADS_SCOPE_TEXT = {"zh-TW":"移除底部橫幅廣告與關卡之間強制跳出的影片廣告；自願獎勵影片（2 倍獎勵、保住連勝）仍可自由選擇觀看。","zh-CN":"移除底部横幅广告与关卡之间强制弹出的视频广告；自愿奖励视频（2 倍奖励、保住连胜）仍可自由选择观看。","en":"Removes bottom banner ads and forced pop-up video ads between levels. Optional reward videos (2x rewards, keep streak) remain available.","ja":"下部バナー広告とステージ間に強制表示される動画広告を削除します。任意の報酬動画（2倍報酬・連続勝利の維持）は引き続き視聴できます。","ko":"하단 배너 광고와 레벨 사이에 강제로 표시되는 동영상 광고를 제거해요. 선택형 보상 동영상(2배 보상, 연승 유지)은 계속 볼 수 있어요."};
  var ADS_PERM_NAME = {"zh-TW":"永久去廣告","zh-CN":"永久去广告","en":"Permanent No Ads","ja":"永久広告オフ","ko":"영구 광고 제거"};
  function adsScopeHtml() { return '<div class="ham-ads-scope">' + L(ADS_SCOPE_TEXT) + '</div>'; }
  function openBuyPreviewOverlay(key, title, buyFn, priceHtml) {
    var old = document.getElementById('ham-buy-preview');
    if (old) old.remove();
    var f = giftItemByKey(key);
    var it = f && f.item;
    var name = title || (it && it.name) || '';
    var price = priceHtml != null ? priceHtml : buyPriceLabel(key);
    var buyWord = L({ 'zh-TW': '購買', 'zh-CN': '购买', en: 'Buy', ja: '購入', ko: '구매' });
    var ov = document.createElement('div');
    ov.id = 'ham-buy-preview';
    ov.className = 'ham-buy-preview';
    ov.innerHTML =
      '<div class="ham-buy-card" role="dialog" aria-modal="true" aria-label="' + esc(name) + '">' +
        '<button type="button" class="ham-buy-x" id="ham-buy-x" aria-label="' + t('close') + '">✕</button>' +
        '<div class="ham-buy-art' + (it && it.kind === 'head' ? ' is-tryon-hero' : '') + '">' + (it && it.kind === 'head'
          ? '<div class="ham-buy-hero"><img class="ham-hero-img" src="' + myHeroSrc() + '" alt=""><div class="ham-wear-layer"><div class="ham-wear-hat is-v25-wear is-' + it.id + '" aria-hidden="true">' + V25().itemSvg(it.id) + '</div></div></div>'
          : giftArtFor(it)) + '</div>' +
        '<div class="ham-buy-name">' + esc(name) + '</div>' +
        (price ? '<div class="ham-buy-price">' + price + '</div>' : '') +
        (/^noads:/.test(String(key)) ? adsScopeHtml() : '') +
        '<div class="ham-buy-acts">' +
          '<button type="button" class="ham-buy-btn is-buy" id="ham-buy-yes"><span>' + buyWord + '</span>' + (price ? '<span class="ham-buy-btn-price">' + price + '</span>' : '') + '</button>' +
          (isNonGiftableKey(key) ? '' : '<button type="button" class="ham-buy-btn is-gift" id="ham-buy-gift">' + giftTxt('gift') + '</button>') +
        '</div>' +
      '</div>';
    document.body.appendChild(ov);
    document.getElementById('ham-buy-x').onclick = function () { closeBuyPreview(true); };
    ov.addEventListener('click', function (e) { if (e.target === ov) closeBuyPreview(true); });
    document.getElementById('ham-buy-yes').onclick = function () { closeBuyPreview(false); wardTryOn = null; buyFn(); };
    var gBtn = document.getElementById('ham-buy-gift'); if (gBtn) gBtn.onclick = function () { closeBuyPreview(false); createItemGift(key); };
  }
  function openBuyOrGiftChoice(key, title, buyFn, priceHtml) {
    if (giftModeOn && !isNonGiftableKey(key)) { createItemGift(key); return; }
    openBuyPreviewOverlay(key, title, buyFn, priceHtml);
  }
  function giftModeBannerHtml() {
    if (!giftModeOn) return '';
    return '<div class="ham-giftmode-bar"><b>' + giftTxt('modeTip') + '</b><button type="button" id="ham-giftmode-exit">' + giftTxt('exitMode') + '</button></div>';
  }
  function bindGiftModeExit(rerender) {
    var b = document.getElementById('ham-giftmode-exit');
    if (b) b.onclick = function () { giftModeOn = false; rerender(); };
  }
  function injectGiftButtons() {
    var host = document.getElementById('ham-home-modal');
    if (!host) return;
    host.querySelectorAll('[data-pack]').forEach(function (btn) {
      var pid = btn.getAttribute('data-pack');
      if (pid === 'ads') return;
      if (!giftItemByKey('pack:' + pid)) return;
      if (btn.parentNode.querySelector('[data-gift-key="pack:' + pid + '"]')) return;
      var g = document.createElement('button');
      g.type = 'button'; g.className = 'ham-gift-mini'; g.setAttribute('data-gift-key', 'pack:' + pid);
      g.textContent = giftTxt('gift');
      g.onclick = function (e) { e.preventDefault(); e.stopPropagation(); createItemGift('pack:' + pid); };
      btn.insertAdjacentElement('afterend', g);
      if (giftModeOn) btn.addEventListener('click', function (e) { e.preventDefault(); e.stopImmediatePropagation(); createItemGift('pack:' + pid); }, true);
    });
  }

  function renderGiftRedeemBarHtml() {
    return '<div class="ham-gf-box is-shop-redeem"><div class="ham-gf-redeem-label">' + L({ 'zh-TW': '禮物兌換碼', 'zh-CN': '礼物兑换码', en: 'Gift Code', ja: 'ギフトコード', ko: '선물 코드' }) + '</div><div class="ham-gf-redeem"><input type="text" id="ham-gf-input" placeholder="' + L({ 'zh-TW': '輸入禮物碼或官方序號', 'zh-CN': '输入礼物码或官方序号', en: 'Gift code or official code', ja: 'ギフトコード・公式コード', ko: '선물 코드 또는 공식 코드' }) + '" ><button type="button" id="ham-gf-redeem-btn">' + L({ 'zh-TW': '領取', 'zh-CN': '领取', en: 'Redeem', ja: '受取', ko: '받기' }) + '</button></div></div>';
  }
  /* Official promo codes: each can be redeemed once per player (saved). */
  var OFFICIAL_REDEEM_CODES = {
    'HAMSTER2027': { coins: 200, mins: 15 }
  };
  var OFFICIAL_REDEEM_KEY = 'puzzle10:hamster-official-redeem-v2532';
  function readOfficialRedeemed() { try { return JSON.parse(localStorage.getItem(OFFICIAL_REDEEM_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function redeemOfficialCode(code) {
    var def = OFFICIAL_REDEEM_CODES[code];
    if (!def) return false;
    var done = readOfficialRedeemed();
    if (done[code]) { showLobbyToast(L({ 'zh-TW': '這個官方序號已經領取過囉！', 'zh-CN': '这个官方序号已经领取过咯！', en: 'This official code was already redeemed!', ja: 'この公式コードは受取済みです！', ko: '이미 사용한 공식 코드예요!' })); return true; }
    done[code] = Date.now();
    try { localStorage.setItem(OFFICIAL_REDEEM_KEY, JSON.stringify(done)); } catch (e) {}
    if (def.coins && root.Economy) Economy.grantBonus(def.coins);
    if (def.mins) grantUnlimitedMinutes(def.mins);
    var cn = document.getElementById('ham-coin-n'); if (cn && root.Economy) cn.textContent = String(Economy.getState().coins);
    showLobbyToast(L({ 'zh-TW': '官方序號兌換成功！+' + (def.coins || 0) + ' 金幣＋' + (def.mins || 0) + ' 分鐘無限愛心', 'zh-CN': '官方序号兑换成功！+' + (def.coins || 0) + ' 金币＋' + (def.mins || 0) + ' 分钟无限爱心', en: 'Official code redeemed! +' + (def.coins || 0) + ' coins + ' + (def.mins || 0) + 'm unlimited hearts', ja: '公式コード交換成功！+' + (def.coins || 0) + 'コイン＋' + (def.mins || 0) + '分ハート無限', ko: '공식 코드 사용 성공! +' + (def.coins || 0) + '코인 + ' + (def.mins || 0) + '분 무한 하트' }));
    return true;
  }
  function bindGiftRedeemBar() {
    var redBtn = document.getElementById('ham-gf-redeem-btn');
    var inp = document.getElementById('ham-gf-input');
    function go() {
      var rawIn = (inp ? inp.value : '').trim();
      var code = rawIn.toUpperCase().replace(/\s+/g, '');
      if (redeemOfficialCode(code)) { if (inp) inp.value = ''; return; }
      var found = rawIn.toUpperCase().match(/GIFT-[A-Z0-9]{3,8}/);
      if (found && !/^GIFT-[A-Z0-9]{3,8}$/.test(code)) {
        code = found[0];
        var pm = rawIn.match(/[?&]gs=([^&\s]+)/), pn = rawIn.match(/[?&]gn=([^&\s]+)/);
        if (pm || pn) { try { pendingGiftCardFromUrl = { sender: pm ? decodeURIComponent(pm[1]) : '', note: pn ? decodeURIComponent(pn[1]) : '' }; } catch (e) {} }
        else {
          var lines = rawIn.split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean);
          var fi = -1; for (var li = 0; li < lines.length; li++) if (/(送禮物來了唷|送礼物来了哟|sent you a gift|プレゼントが届いた|선물을 보냈어요)/.test(lines[li])) { fi = li; break; }
          if (fi >= 0) {
            var snd = lines[fi].replace(/\s*(送禮物來了唷！?|送礼物来了哟！?|sent you a gift!?|からプレゼントが届いたよ！?|님이 선물을 보냈어요!?)$/, '').trim();
            var nxt = lines[fi + 1] || '';
            var dIt = decodeItemGiftCode(code);
            var isNote = nxt && !/GIFT-/.test(nxt) && !/^https?:/.test(nxt) && !(dIt && dIt.name === nxt);
            pendingGiftCardFromUrl = { sender: snd, note: isNote ? nxt : '' };
          }
        }
      }
      if (!/^GIFT-[A-Z0-9]{3,8}$/.test(code)) { showLobbyToast(L({ 'zh-TW': '請輸入正確的禮物碼或官方序號', 'zh-CN': '请输入正确的礼物码或官方序号', en: 'Enter a valid gift code or official code', ja: '正しいギフトコードか公式コードを入力してください', ko: '올바른 선물 코드나 공식 코드를 입력하세요' })); return; }
      openGiftUnboxModal(code);
    }
    if (redBtn) redBtn.onclick = go;
    if (inp) inp.onkeydown = function (e) { if (e.key === 'Enter') go(); };
  }
  function renderGiftFriendSectionHtml() {
    var last = readLastSentGift();
    var lastItem = last && last.code ? decodeItemGiftCode(last.code) : null;
    var sentHtml = last && last.code
      ? '<div class="ham-gf-sent">' + (lastItem ? '<div class="ham-gf-last-item">' + giftTxt('giftFor') + '：<b>' + esc(lastItem.name) + '</b></div>' : '') + '<div class="ham-gf-code-bar"><span>' + L({ 'zh-TW': '專屬禮物碼', 'zh-CN': '专属礼物码', en: 'Gift Code', ja: 'ギフトコード', ko: '선물 코드' }) + '</span><b>' + last.code + '</b></div><div class="ham-gf-acts"><button type="button" class="ham-gf-act is-copy" id="ham-gf-copy">' + L({ 'zh-TW': '一鍵複製禮物連結', 'zh-CN': '一键复制礼物链接', en: 'Copy Gift Link', ja: 'ギフトリンクコピー', ko: '선물 링크 복사' }) + '</button><button type="button" class="ham-gf-act is-share" id="ham-gf-share">' + L({ 'zh-TW': '直接分享', 'zh-CN': '直接分享', en: 'Share', ja: 'シェア', ko: '공유' }) + '</button></div></div>'
      : '';
    return '<div class="ham-gf-box"><button type="button" class="ham-gf-buy is-tofriend" id="ham-gf-tofriend">' + giftTxt('toFriend') + '</button>' + sentHtml + '<div class="ham-gf-redeem"><input type="text" id="ham-gf-input" placeholder="' + L({ 'zh-TW': '輸入好友禮物碼 (GIFT-XXXX)', 'zh-CN': '输入好友礼物码 (GIFT-XXXX)', en: 'Enter gift code (GIFT-XXXX)', ja: 'ギフトコード入力 (GIFT-XXXX)', ko: '선물 코드 입력 (GIFT-XXXX)' }) + '"><button type="button" id="ham-gf-redeem-btn">' + L({ 'zh-TW': '領取', 'zh-CN': '领取', en: 'Redeem', ja: '受取', ko: '받기' }) + '</button></div></div>';
  }
  function bindGiftFriendSection() {
    var toFriend = document.getElementById('ham-gf-tofriend');
    if (toFriend) toFriend.onclick = function () { giftModeOn = true; openTab('shop'); };
    var buyBtn = document.getElementById('ham-gf-buy');
    if (buyBtn) buyBtn.onclick = function () {
      var code = genGiftCode(); saveLastSentGift(code);
      if (root.Economy) Economy.grantBonus(30);
      showLobbyToast('' + L({ 'zh-TW': '禮物碼 ' + code + ' 已產生！送禮回饋 +30 金幣（模擬）', 'zh-CN': '礼物码 ' + code + ' 已生成！送礼回馈 +30 金币（模拟）', en: 'Gift ' + code + ' created! +30 Coins sender bonus (Sim)', ja: 'ギフト ' + code + ' 作成！+30コイン獲得（模擬）', ko: '선물 ' + code + ' 생성 완료! +30코인 보너스 (모의)' }));
      openFeature('bundle');
    };
    var last = readLastSentGift(), copyBtn = document.getElementById('ham-gf-copy');
    if (copyBtn && last) copyBtn.onclick = function () {
      var msg = L({ 'zh-TW': '我送你一份「倉鼠美食家」好友暖心禮包（200金幣＋30分無限愛心＋4道具）！點開立刻領取：', 'zh-CN': '我送你一份「仓鼠美食家」好友暖心礼包（200金币＋30分无限爱心＋4道具）！点开立刻领取：', en: 'I sent you a Hamster Flow Friend Gift Pack! Tap to open: ', ja: 'ハムスター美食家のギフトパックを贈ったよ！：', ko: '햄스터 미식가 친구 선물 팩을 보냈어요! ' }) + giftUrlFor(last.code);
      try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(msg); } catch (e) {}
      showLobbyToast('' + L({ 'zh-TW': '已複製禮物連結！可直接貼微信 / LINE / iMessage', 'zh-CN': '已复制礼物链接！可直接贴微信 / LINE / iMessage', en: 'Gift link copied!', ja: 'ギフトリンクをコピーしました！', ko: '선물 링크 복사 완료!' }));
    };
    var posterBtn = document.getElementById('ham-gf-poster');
    if (posterBtn && last) posterBtn.onclick = function () { exportGiftPosterPng(last.code); showLobbyToast(' ' + L({ 'zh-TW': '已下載精美送禮圖卡（含 QR Code，微信長按可直接領）！', 'zh-CN': '已下载精美送礼图卡（含二维码，微信长按可直接领）！', en: 'Gift poster saved with scannable QR code!', ja: 'QRコード付きギフト画像を保存しました！', ko: 'QR 코드 포함 선물 카드를 저장했어요!' })); };
    var shareBtn = document.getElementById('ham-gf-share');
    if (shareBtn && last) shareBtn.onclick = function () { if (navigator.share) navigator.share({ title: '倉鼠美食家好友禮物', text: '送你一份好友暖心禮包！禮物碼：' + last.code, url: giftUrlFor(last.code) }).catch(function () {}); else if (copyBtn) copyBtn.click(); };
    var redBtn = document.getElementById('ham-gf-redeem-btn');
    if (redBtn) redBtn.onclick = function () {
      var inp = document.getElementById('ham-gf-input'), code = (inp ? inp.value : '').trim().toUpperCase();
      if (!/^GIFT-[A-Z0-9]{3,8}$/.test(code)) { showLobbyToast(' ' + L({ 'zh-TW': '請輸入正確禮物碼（例如 GIFT-8K2P）', 'zh-CN': '请输入正确礼物码（例如 GIFT-8K2P）', en: 'Enter a valid gift code (e.g. GIFT-8K2P)', ja: '正しいギフトコードを入力してください', ko: '올바른 선물 코드를 입력하세요' })); return; }
      openGiftUnboxModal(code);
    };
  }
  function openGiftUnboxModal(code) {
    var claimed = readClaimedGifts();
    if (claimed[code]) { showLobbyToast(L({ 'zh-TW': '此禮物碼已領取過囉！', 'zh-CN': '此礼物码已领取过咯！', en: 'This gift code was already claimed!', ja: 'このギフトは受取済みです！', ko: '이미 수령한 선물 코드예요!' })); return; }
    var item = decodeItemGiftCode(code);
    if (/^GIFT-U/.test(code) && !item) { showLobbyToast(L({ 'zh-TW': '找不到這個禮物碼，請確認後再試一次', 'zh-CN': '找不到这个礼物码，请确认后再试一次', en: 'Gift code not found, please check and try again', ja: 'ギフトコードが見つかりません', ko: '선물 코드를 찾을 수 없어요' })); return; }
    var card = readGiftCards()[code] || pendingGiftCardFromUrl || null;
    var cardHead = card && card.sender ? '<div class="ham-gift-card-from">' + esc(giftCameLine(card.sender)) + ' ' + levelBadgeFor(card.senderLv || playerLevelInfo().level, 'is-rank') + '</div>' + (card.note ? '<p class="ham-gift-card-note">' + esc(card.note) + '</p>' : '') : '';
    var html = item
      ? '<div class="ham-gift-unbox">' + cardHead + '<div class="ham-gift-made-art">' + giftArtFor(item) + '</div><div class="ham-gift-unbox-code">' + esc(code) + '</div><p>' + L({ 'zh-TW': '好友送你：', 'zh-CN': '好友送你：', en: 'Your friend sent you: ', ja: '友達からのギフト：', ko: '친구가 보낸 선물: ' }) + '<b>' + esc(item.name) + '</b></p></div>'
      : '<div class="ham-gift-unbox">' + cardHead + '<div class="ham-gift-unbox-hero"></div><div class="ham-gift-unbox-code">' + esc(code) + '</div><p>' + L({ 'zh-TW': '好友送你一份暖心大禮包：+200 金幣、30 分鐘無限愛心、4 種道具各 ×1（模擬）！', 'zh-CN': '好友送你一份暖心大礼包：+200 金币、30 分钟无限爱心、4 种道具各 ×1（模拟）！', en: 'Your friend sent you a Warm Gift Pack: +200 Coins, 30m Unlimited Hearts & All 4 Boosters ×1 (Sim)!', ja: '友達からのギフト：+200コイン、30分無限ハート、4道具各×1（模擬）！', ko: '친구가 보낸 선물 팩: +200코인, 30분 무한 하트, 4종 아이템 각×1 (모의)!' }) + '</p>' + inviteFourBoostersStripHtml() + '</div>';
    modal(L({ 'zh-TW': '好友送你一份禮物！', 'zh-CN': '好友送你一份礼物！', en: 'A Friend Sent You a Gift!', ja: '友達からギフトが届きました！', ko: '친구가 선물을 보냈어요!' }), html, [{ label: L({ 'zh-TW': '立刻開箱領取！', 'zh-CN': '立刻开箱领取！', en: 'Open & Claim!', ja: '開封して受け取る！', ko: '지금 열어서 받기!' }), primary: true, onClick: function () {
      var c2 = readClaimedGifts(); if (c2[code]) { closeModal(); return; }
      c2[code] = Date.now(); saveClaimedGifts(c2);
      if (item) { grantGiftItem(item); }
      else { if (root.Economy) Economy.grantBonus(200); grantUnlimitedMinutes(30); grantPackBoosts({ slot: 1, shuffle: 1, ret: 1, vac: 1 }); }
      closeModal(); showSparklingGiftUnbox('boost4', item && item.kind === 'coin' ? item.coins : 200, function () { renderHome('home'); });
    } },
    { label: L({ 'zh-TW': '存進美照 / 卡片相簿', 'zh-CN': '存进美照 / 卡片相册', en: 'Save to Photo & Card Album', ja: 'フォト・カード帳に保存', ko: '포토·카드 앨범에 저장' }), onClick: function () {
      var alb0 = readPhotoAlbum();
      if (alb0.photos.length >= alb0.slotCap) { showLobbyToast(L({ 'zh-TW': '美照 / 卡片相簿已滿！可在相簿擴充格子', 'zh-CN': '美照 / 卡片相册已满！可在相册扩充格子', en: 'Photo & Card Album is full! Expand it in the album.', ja: 'フォト・カード帳がいっぱいです！', ko: '포토·카드 앨범이 가득 찼어요!' })); return; }
      var c = card || { sender: L({ 'zh-TW': '好友', 'zh-CN': '好友', en: 'A friend', ja: '友達', ko: '친구' }), note: '' };
      var it2 = item || { kind: 'legacy', name: L({ 'zh-TW': '好友暖心禮包', 'zh-CN': '好友暖心礼包', en: 'Warm Friend Pack', ja: 'フレンドギフト', ko: '친구 선물 팩' }) };
      renderGiftCardPng(code, c, it2).then(function (blob) {
        if (!blob) return;
        var url = URL.createObjectURL(blob);
        var im = new Image();
        im.onload = function () {
          var alb = readPhotoAlbum();
          if (alb.photos.length >= alb.slotCap) { showLobbyToast(L({ 'zh-TW': '美照 / 卡片相簿已滿！可在相簿擴充格子', 'zh-CN': '美照 / 卡片相册已满！可在相册扩充格子', en: 'Photo & Card Album is full! Expand it in the album.', ja: 'フォト・カード帳がいっぱいです！', ko: '포토·카드 앨범이 가득 찼어요!' })); return; }
          alb.photos.push({ url: compressToThumb(im), friend: true, at: Date.now() });
          writePhotoAlbum(alb);
          URL.revokeObjectURL(url);
          showLobbyToast(L({ 'zh-TW': '已存進美照 / 卡片相簿！', 'zh-CN': '已存进美照 / 卡片相册！', en: 'Saved to Photo & Card Album!', ja: 'フォト・カード帳に保存しました！', ko: '포토·카드 앨범에 저장했어요!' }));
        };
        im.src = url;
      });
    } }
    ]);
  }

  /* ===== v24: Photo Booth Album Slots ===== */
  var ALBUM_KEY = 'puzzle10:hamster-photo-album-v24';
  function readPhotoAlbum() { try { var raw = JSON.parse(localStorage.getItem(ALBUM_KEY) || 'null'); if (raw && typeof raw === 'object') return { slotCap: Math.max(10, Math.floor(Number(raw.slotCap) || 10)), photos: Array.isArray(raw.photos) ? raw.photos : [] }; } catch (e) {} return { slotCap: 10, photos: [] }; }
  function writePhotoAlbum(st) { try { localStorage.setItem(ALBUM_KEY, JSON.stringify(st)); return true; } catch (e) { return false; } }
  function compressToThumb(src) {
    var tc = document.createElement('canvas'), maxW = 300, w = src.width || 300, h = src.height || 300, sc = Math.min(1, maxW / Math.max(w, h));
    tc.width = Math.max(1, Math.round(w * sc)); tc.height = Math.max(1, Math.round(h * sc));
    tc.getContext('2d').drawImage(src, 0, 0, tc.width, tc.height);
    return tc.toDataURL('image/jpeg', 0.72);
  }
  function renderPhotoAlbumHtml() {
    var alb = readPhotoAlbum(), slots = '';
    for (var i = 0; i < alb.slotCap; i++) {
      var p = alb.photos[i];
      slots += p ? '<button type="button" class="ham-alb-slot is-filled" data-alb-idx="' + i + '"><img src="' + p.url + '" alt="">' + (p.friend ? '<em class="ham-alb-tag">' + L({ 'zh-TW': '好友', 'zh-CN': '好友', en: 'Friend', ja: '友達', ko: '친구' }) + '</em>' : '') + '</button>' : '<div class="ham-alb-slot is-empty"><span>＋</span></div>';
    }
    return '<div class="ham-alb-box"><div class="ham-alb-head"><b>' + L({ 'zh-TW': '美照 / 卡片相簿', 'zh-CN': '美照 / 卡片相册', en: 'Photo & Card Album', ja: 'フォト・カード帳', ko: '포토·카드 앨범' }) + '</b><span>' + alb.photos.length + ' / ' + alb.slotCap + '</span></div><div class="ham-alb-acts"><button type="button" class="ham-alb-btn is-save" id="ham-alb-save-own">' + L({ 'zh-TW': '存進相簿', 'zh-CN': '存进相簿', en: 'Save to Album', ja: 'アルバムに保存', ko: '앨범에 저장' }) + '</button><label class="ham-alb-btn is-imp"> ' + L({ 'zh-TW': '存入朋友美照', 'zh-CN': '存入朋友美照', en: 'Import Friend Photo', ja: '友達の写真を保存', ko: '친구 사진 저장' }) + '<input type="file" accept="image/*" id="ham-alb-import" hidden></label><button type="button" class="ham-alb-btn is-exp" id="ham-alb-expand">+5 ' + L({ 'zh-TW': '格', 'zh-CN': '格', en: 'slots', ja: '枠', ko: '칸' }) + ' · 200</button></div><div class="ham-alb-grid">' + slots + '</div></div>';
  }
  function openAlbumLightbox(idx) {
    var alb = readPhotoAlbum(), p = alb.photos[idx]; if (!p) return;
    var old = document.getElementById('ham-alb-lb'); if (old) old.remove();
    var lb = document.createElement('div'); lb.id = 'ham-alb-lb'; lb.className = 'ham-alb-lb';
    lb.innerHTML = '<button type="button" class="ham-alb-lb-x" id="ham-alb-lb-x" aria-label="close">✕</button><img class="ham-alb-lb-img" src="' + p.url + '" alt=""><div class="ham-alb-lb-acts"><a class="ham-alb-lb-btn is-dl" href="' + p.url + '" download="hamster-album-' + (idx + 1) + '.jpg">' + L({ 'zh-TW': '下載', 'zh-CN': '下载', en: 'Download', ja: '保存', ko: '다운로드' }) + '</a><button type="button" class="ham-alb-lb-btn is-del" id="ham-alb-lb-del">' + L({ 'zh-TW': '刪除', 'zh-CN': '删除', en: 'Delete', ja: '削除', ko: '삭제' }) + '</button></div>';
    document.body.appendChild(lb);
    document.getElementById('ham-alb-lb-x').onclick = function (ev) { ev.stopPropagation(); lb.remove(); };
    lb.addEventListener('click', function (ev) { if (ev.target === lb) lb.remove(); });
    document.getElementById('ham-alb-lb-del').onclick = function () { var a2 = readPhotoAlbum(); a2.photos.splice(idx, 1); writePhotoAlbum(a2); lb.remove(); openQuickSnapModal(false); };
  }
  function bindAlbumControls() { bindPhotoAlbum(null); }
  function bindPhotoAlbum(canvas) {
    var saveBtn = document.getElementById('ham-alb-save-own');
    if (saveBtn) saveBtn.onclick = function () {
      var alb = readPhotoAlbum();
      if (alb.photos.length >= alb.slotCap) { showLobbyToast('' + L({ 'zh-TW': '相簿已滿！花 200 金幣即可擴充 +5 格', 'zh-CN': '相簿已满！花 200 金币即可扩充 +5 格', en: 'Album full! Expand +5 slots for 200 coins', ja: 'フォト・カード帳がいっぱいです！', ko: '포토·카드 앨범이 가득 찼어요!' })); return; }
      if (!canvas) return;
      alb.photos.push({ url: compressToThumb(canvas), friend: false, at: Date.now() }); writePhotoAlbum(alb);
      showLobbyToast('' + L({ 'zh-TW': '已存進美照 / 卡片相簿！', 'zh-CN': '已存进美照 / 卡片相册！', en: 'Saved to Photo & Card Album!', ja: 'フォト・カード帳に保存しました！', ko: '포토·카드 앨범에 저장했어요!' }));
      openQuickSnapModal(false);
    };
    var imp = document.getElementById('ham-alb-import');
    if (imp) imp.onchange = function (e) {
      var file = e.target && e.target.files && e.target.files[0]; if (!file) return;
      var alb = readPhotoAlbum(); if (alb.photos.length >= alb.slotCap) { showLobbyToast('相簿已滿！'); return; }
      var reader = new FileReader();
      reader.onload = function () { var img = new Image(); img.onload = function () { var a2 = readPhotoAlbum(); if (a2.photos.length >= a2.slotCap) return; a2.photos.push({ url: compressToThumb(img), friend: true, at: Date.now() }); writePhotoAlbum(a2); showLobbyToast(' 已存入朋友美照！'); openQuickSnapModal(false); }; img.src = reader.result; };
      reader.readAsDataURL(file);
    };
    var expBtn = document.getElementById('ham-alb-expand');
    if (expBtn) expBtn.onclick = function () {
      if (!root.Economy || !Economy.canSpend(200)) { showLobbyToast(L({ 'zh-TW': '金幣不足！擴充 +5 格需要 200 金幣', 'zh-CN': '金币不足！扩充 +5 格需要 200 金币', en: 'Need 200 coins for +5 slots!', ja: '+5枠拡張には200コイン必要です', ko: '+5칸 확장에 200코인이 필요해요!' })); return; }
      Economy.spend(200); var alb = readPhotoAlbum(); alb.slotCap += 5; writePhotoAlbum(alb);
      var cn = document.getElementById('ham-coin-n'); if (cn) cn.textContent = String(Economy.getState().coins);
      showLobbyToast('相簿已擴充 +5 格！'); openQuickSnapModal(false);
    };
    var host = document.getElementById('ham-home-modal');
    if (host) host.querySelectorAll('[data-alb-idx]').forEach(function (b) { b.onclick = function () { openAlbumLightbox(Number(b.getAttribute('data-alb-idx'))); }; });
  }

  var pendingGiftCardFromUrl = null;

  /* ===== v25.7.0: 2027-02-14 Valentine's Day Special Gift Ceremony ===== */
  var VAL_GIFT_KEY = 'puzzle10:hamster-val-gift-2027-claimed';
  function maybeShowValentineGiftCeremony() {
    if (deferUntilInviteToast('valentine', function () { maybeShowValentineGiftCeremony(); })) return;
    try {
      if (!V25().isValentineDay || !V25().isValentineDay()) return;
      var forcePreview = false;
      try { forcePreview = new URLSearchParams(location.search).get('valentine_gift') === '1'; } catch (eP) {}
      if (!forcePreview && localStorage.getItem(VAL_GIFT_KEY) === '1') return;
      if (document.getElementById('ham-val-gift-ov')) return;

      var ov = document.createElement('div');
      ov.id = 'ham-val-gift-ov';
      ov.className = 'ham-val-gift-ov';
      ov.innerHTML =
        '<div class="ham-val-gift-card" role="dialog" aria-modal="true" aria-label="Happy Valentine">' +
          '<button type="button" class="ham-val-gift-x" id="ham-val-gift-x" aria-label="' + t('close') + '">✕</button>' +
          '<div class="ham-val-gift-badge">2027 · 2/14</div>' +
          '<h3 class="ham-val-gift-title">' + L({ 'zh-TW': '情人節驚喜愛心禮盒', 'zh-CN': '情人节惊喜爱心礼盒', en: "Valentine's Surprise Gift", ja: 'バレンタイン特別ギフト', ko: '발렌타인 깜짝 선물' }) + '</h3>' +
          '<button type="button" class="ham-val-gift-stage" id="ham-val-gift-tap" aria-label="Open Valentine Gift">' +
            '<span class="ham-val-gift-glow" aria-hidden="true"></span>' +
            '<img class="ham-val-gift-img" src="assets/hamster-valentine-gift.webp?v=25.11.12-cb9b3a6" alt="" draggable="false">' +
            '<span class="ham-val-gift-hint">' + L({ 'zh-TW': '點一下打開愛心禮盒！', 'zh-CN': '点一下打开爱心礼盒！', en: 'Tap to open your Heart Gift!', ja: 'タップして開けよう！', ko: '탭해서 하트 선물 열기!' }) + '</span>' +
          '</button>' +
          '<div class="ham-val-gift-result" id="ham-val-gift-res" hidden></div>' +
        '</div>';
      document.body.appendChild(ov);

      var closeFn = function () { if (ov.parentNode) ov.remove(); };
      document.getElementById('ham-val-gift-x').onclick = closeFn;
      var opened = false;
      document.getElementById('ham-val-gift-tap').onclick = function () {
        if (opened) return;
        opened = true;
        try { if (!forcePreview) localStorage.setItem(VAL_GIFT_KEY, '1'); } catch (eS) {}
        var heartsWon = 2 + Math.floor(Math.random() * 3);
        var coinsWon = 200; // v25.8.0 (t1401u): Valentine surprise gift = fixed +200 coins
        try {
          if (root.Economy && Economy.grantBonus) Economy.grantBonus(coinsWon);
          var st = read();
          st.hearts = Math.min(99, (Number(st.hearts) || 5) + heartsWon);
          write(st);
        } catch (eG) {}
        var stage = document.getElementById('ham-val-gift-tap');
        if (stage) stage.classList.add('is-opened');
        var res = document.getElementById('ham-val-gift-res');
        if (res) {
          res.hidden = false;
          res.innerHTML =
            '<div class="ham-val-spray-banner">Happy Valentine\'s Day!</div>' +
            '<div class="ham-val-reward-row">' +
              '<div class="ham-val-rew-pill"><img src="assets/items/ui_heart_3d.webp?v=25.11.12-cb9b3a6" alt=""><b>+' + heartsWon + '</b></div>' +
              '<div class="ham-val-rew-pill"><img src="assets/items/ui_coin_gold.webp?v=25.11.12-cb9b3a6" alt=""><b>+' + coinsWon + '</b></div>' +
            '</div>' +
            '<button type="button" class="ham-val-claim-btn" id="ham-val-gift-ok">' + t('claim') + '</button>';
          var okBtn = document.getElementById('ham-val-gift-ok');
          if (okBtn) okBtn.onclick = function () { closeFn(); try { paintTopBar(); } catch (eP2) {} };
        }
        for (var k = 0; k < 18; k++) {
          var p = document.createElement('span');
          p.className = 'ham-val-confetti ' + (k % 2 === 0 ? 'is-heart' : 'is-coin');
          p.style.left = (15 + Math.random() * 70) + '%';
          p.style.top = (35 + Math.random() * 25) + '%';
          p.style.setProperty('--vx', ((Math.random() - 0.5) * 180) + 'px');
          p.style.setProperty('--vy', (-80 - Math.random() * 140) + 'px');
          p.innerHTML = k % 2 === 0
            ? '<img src="assets/items/ui_heart_3d.webp?v=25.11.12-cb9b3a6" alt="">'
            : '<img src="assets/items/ui_coin_gold.webp?v=25.11.12-cb9b3a6" alt="">';
          ov.appendChild(p);
          setTimeout((function (n) { return function () { if (n.parentNode) n.remove(); }; })(p), 1300);
        }
      };
    } catch (e) {}
  }

  var pendingFriendInvite = '';
  function handleIncomingUrlParams() {
    try { return processIncomingUrlParams(); }
    finally {
      if (inviteFirstActive) {
        if (!inviteFriendToShow) finishInviteFirst();
        else showInviteFriendToast(!document.getElementById('ham-splash'));
      }
    }
  }
  function processIncomingUrlParams() {
    try {
      var sp = new URLSearchParams(location.search || '');
      var inv = (sp.get('invite') || '').trim().toUpperCase();
      var gft = (sp.get('gift') || '').trim().toUpperCase();
      if (inv && /^HAM-[A-Z0-9]{3,8}$/.test(inv) && inv !== getReferralCode()) {
        var appliedKey = 'puzzle10:hamster-applied-friend-invites';
        var applied = [];
        try { applied = JSON.parse(localStorage.getItem(appliedKey) || '[]'); } catch (e) {}
        if (!Array.isArray(applied)) applied = [];
        if (applied.indexOf(inv) < 0) {
          var added = addFriendById(inv);
          if (added.ok && inviteFirstActive) {
            var newFriend = readFriendHeartsState().roster.filter(function (f) { return f.id === inv; })[0];
            inviteFriendToShow = { id: inv, name: newFriend && newFriend.name || inv, shown: false };
          }
          if (added.ok || added.reason === 'dup') {
            applied.push(inv);
            try { localStorage.setItem(appliedKey, JSON.stringify(applied)); } catch (e) {}
          } else {
            pendingFriendInvite = inv;
          }
        }
        var fr = readFriendsState();
        if (fr.invitedBy !== inv) { fr.invitedBy = inv; writeFriendsState(fr); openWelcomeInviteModal(inv); return; }
      }
      if (gft && /^GIFT-[A-Z0-9]{3,8}$/.test(gft)) {
        var gs = sp.get('gs') || '', gn = sp.get('gn') || '';
        if (gs || gn) pendingGiftCardFromUrl = { sender: gs, note: gn };
        openGiftUnboxModal(gft);
      }
    } catch (e) {}
  }

  root.HamsterOffline = {
    isOffline: isOffline,
    lockText: offlineLockText,
    clears: getOfflineClears,
    bump: bumpOfflineClears,
    reset: resetOfflineClears,
    noAdsOn: noAdsOn,
    openSyncModal: openOfflineSyncModal,
    syncUi: syncOfflineUi
  };
  root.HamsterGoldCoinSvg = goldCoinSvg;

  root.HamsterSeasonal = {
    events: SEASONAL_EVENTS,
    read: readSeasonal,
    rollGift: rollSeasonalGift,
    commitGift: commitSeasonalGift,
    itemSvg: seasonalItemSvg,
    ownedCount: seasonalOwnedCount,
    openCollection: openCollectionModal,
    readHomeDecor: readHomeDecor,
    writeHomeDecor: writeHomeDecor,
    syncHome: syncHomeSeasonalDom,
    readDecorPos: readDecorPos,
    showCongrats: showCollectionCongratsModal,
    label: L
  };

  root.HamsterAvatar = function (id) { lobby = read(); return avatarInfo(id); };
  root.HamsterAvatar.breeds = function () { return [1, 2, 3, 4, 5, 6].map(function (n) { return avatarInfo(n); }); };
  
  /* ===== v25.2: All-Holiday Reusable Hamster Greeting Card Engine (t771u-t782u) ===== */
  var HOLIDAY_CARD_CONFIG = {
    id: 'lny_2027',
    endDate: '2027-02-28',
    title: { 'zh-TW': '2027 新春倉鼠賀卡', 'zh-CN': '2027 新春仓鼠贺卡', en: '2027 New Year Hamster Card', ja: '2027 新春ハムスター賀状', ko: '2027 새해 햄스터 카드' },
    dailyPrompt: { 'zh-TW': '你今天寫新春賀卡給親友了嗎？', 'zh-CN': '你今天写新春贺卡给亲友了吗？', en: 'Have you sent a New Year card to loved ones today?', ja: '今日、大切な人に新春カードを送りましたか？', ko: '오늘 소중한 분께 새해 카드를 보냈나요?' },
    frameColors: { top: '#C81E2B', bot: '#7F0B16', gold: '#FDE047', cream: '#FFF9E8' },
    badgeText: '2027 HAPPY NEW YEAR',
    presets: [
      { 'zh-TW': '新年快樂！願你遇水則發、財源滾滾、天天開心！', 'zh-CN': '新年快乐！愿你遇水则发、财源滚滚、天天开心！', en: 'Happy New Year! Wishing you joy, luck & sweet treats!', ja: 'あけましておめでとう！金運も笑顔もいっぱいの1年に！', ko: '새해 복 많이 받으세요! 행운과 웃음이 가득하길!' },
      { 'zh-TW': '招財小倉鼠來拜年！祝你平安健康、萬事如意！', 'zh-CN': '招财小仓鼠来拜年！祝你平安健康、万事如意！', en: 'Lucky Hamster wishes you health, peace & happiness!', ja: '招福ハムスターより愛を込めて！健康で素敵な一年を！', ko: '복덩이 햄스터가 전하는 새해 인사! 늘 건강하세요!' },
      { 'zh-TW': '一起來玩倉鼠美食家，天天都有好運氣！', 'zh-CN': '一起来玩仓鼠美食家，天天都有好运气！', en: 'Come play Hamster Flow with me for daily good luck!', ja: 'ハムスター美食家で一緒に遊ぼう！毎日ラッキー！', ko: '햄스터 미식가 같이 해요! 매일 행운이 가득!' }
    ]
  };
  var GC_STORAGE_KEY = 'puzzle10:hamster-greeting-cards-v252';
  function isHolidayCardActive() {
    var today = todayKey();
    return today <= HOLIDAY_CARD_CONFIG.endDate;
  }
  function readGreetingCardState() {
    var def = { day: '', sentToday: 0, dailyCoinClaimedDay: '', totalSent: 0, milestoneClaimed: false, storedInfHeart30: 0, promptDay: '' };
    try {
      var raw = JSON.parse(localStorage.getItem(GC_STORAGE_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        var st = Object.assign(def, raw);
        var td = todayKey();
        if (st.day !== td) { st.day = td; st.sentToday = 0; }
        return st;
      }
    } catch (e) {}
    def.day = todayKey();
    return def;
  }
  function writeGreetingCardState(st) {
    try { localStorage.setItem(GC_STORAGE_KEY, JSON.stringify(st)); } catch (e) {}
  }
  function recordGreetingCardSent(targetMode) {
    var st = readGreetingCardState();
    var td = todayKey();
    if (st.day !== td) { st.day = td; st.sentToday = 0; }
    st.sentToday += 1;
    st.totalSent += 1;
    var msgs = [];
    if (st.sentToday >= 3 && st.dailyCoinClaimedDay !== td) {
      st.dailyCoinClaimedDay = td;
      if (root.Economy && Economy.grantBonus) Economy.grantBonus(50);
      msgs.push(L({ 'zh-TW': '今日已寄滿 3 張賀卡！獲得 +50 金幣！', 'zh-CN': '今日已寄满 3 张贺卡！获得 +50 金币！', en: '3 cards sent today! +50 Gold Coins!', ja: '本日3枚送信達成！+50コイン獲得！', ko: '오늘 3장 발송 달성! +50 코인 획득!' }));
    }
    if (isHolidayCardActive() && st.totalSent >= 10 && !st.milestoneClaimed) {
      st.milestoneClaimed = true;
      st.storedInfHeart30 = (Number(st.storedInfHeart30) || 0) + 1;
      msgs.push(L({ 'zh-TW': '累積寄出 10 張賀卡！獲得 1 張「30 分鐘無限愛心券」（可自選時間啟用）！', 'zh-CN': '累计寄出 10 张贺卡！获得 1 张「30 分钟无限爱心券」（可自选时间启用）！', en: '10 Cards Milestone! Earned 1x 30m Unlimited Hearts Voucher (activate anytime)!', ja: '累計10枚達成！「30分無限ハート券」獲得（好きな時に使用OK）！', ko: '누적 10장 달성! 30분 무한 하트권 획득 (원할 때 사용)!' }));
    }
    writeGreetingCardState(st);
    var coinEl = document.getElementById('ham-coin-n');
    if (coinEl && root.Economy) coinEl.textContent = String(Economy.getState().coins);
    if (msgs.length) showLobbyToast(msgs.join(' '));
    else showLobbyToast(targetMode === 'ingame'
      ? L({ 'zh-TW': '賀卡已寄給遊戲內好友！', 'zh-CN': '贺卡已寄给游戏内好友！', en: 'Card sent to in-game friend!', ja: 'フレンドにカードを送りました！', ko: '게임 친구에게 카드를 보냈어요!' })
      : L({ 'zh-TW': '賀卡已準備好分享給親友！', 'zh-CN': '贺卡已准备好分享给亲友！', en: 'Greeting card ready to share!', ja: 'カードのシェア準備完了！', ko: '카드 공유 준비 완료!' }));
    return st;
  }
  function renderGreetingCardCanvas(canvas, opts) {
    if (!canvas) return;
    var W = 720, H = 1080;
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d');
    var fc = HOLIDAY_CARD_CONFIG.frameColors;
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, fc.top); g.addColorStop(1, fc.bot);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // Outer ornate gold border
    ctx.strokeStyle = fc.gold; ctx.lineWidth = 10;
    ctx.strokeRect(24, 24, W - 48, H - 48);
    ctx.strokeStyle = 'rgba(255,248,220,0.65)'; ctx.lineWidth = 3;
    ctx.strokeRect(38, 38, W - 76, H - 76);
    // Top festive badge
    ctx.fillStyle = fc.gold;
    ctx.font = '900 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(HOLIDAY_CARD_CONFIG.badgeText, W / 2, 92);
    // Inner cream scenic card window
    var winX = 56, winY = 120, winW = W - 112, winH = 540;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(winX, winY, winW, winH, 28);
    ctx.clip();
    if (opts.bgImg) {
      ctx.drawImage(opts.bgImg, winX, winY, winW, winH);
    } else {
      ctx.fillStyle = '#FFE9B8';
      ctx.fillRect(winX, winY, winW, winH);
    }
    if (opts.decorImgs && opts.decorImgs.length) {
      opts.decorImgs.forEach(function (d) {
        if (d && d.img) ctx.drawImage(d.img, winX + d.x * winW - d.w / 2, winY + d.y * winH - d.h / 2, d.w, d.h);
      });
    }
    var isDual = opts.mode === 'ingame';
    var cx = isDual ? (W / 2 - 92) : (W / 2);
    if (isDual && opts.friendImg) {
      var fw = 220, fh = 220;
      ctx.drawImage(opts.friendImg, W / 2 + 92 - fw / 2, winY + winH - fh - 16, fw, fh);
    }
    if (opts.heroImg) {
      var hw = isDual ? 236 : 264, hh = isDual ? 236 : 264;
      var hy = winY + winH - hh - 12;
      ctx.drawImage(opts.heroImg, cx - hw / 2, hy, hw, hh);
      if (opts.outfitImg) {
        var ow = Math.round(hw * 0.80), oh = Math.round(hh * 0.52);
        ctx.drawImage(opts.outfitImg, cx - ow / 2, hy + hh - oh - 4, ow, oh);
      }
      if (opts.hatImg) {
        var hatW = Math.round(hw * 0.48), hatH = Math.round(hh * 0.42);
        ctx.drawImage(opts.hatImg, cx - hatW / 2, hy - Math.round(hatH * 0.58), hatW, hatH);
      }
    }
    ctx.restore();
    ctx.strokeStyle = fc.gold; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.roundRect(winX, winY, winW, winH, 28); ctx.stroke();

    // Blessing message box (directly printed onto PNG!)
    var boxY = 688, boxH = 210;
    ctx.fillStyle = fc.cream;
    ctx.beginPath(); ctx.roundRect(56, boxY, W - 112, boxH, 24); ctx.fill();
    ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#7C2D12';
    ctx.font = '900 30px sans-serif';
    ctx.textAlign = 'center';
    var msg = String(opts.message || L(HOLIDAY_CARD_CONFIG.presets[0])).trim();
    // Wrap text cleanly
    var lines = [], cur = '';
    for (var i = 0; i < msg.length; i++) {
      var ch = msg[i];
      if (ch === '\n') { lines.push(cur); cur = ''; continue; }
      if (ctx.measureText(cur + ch).width > W - 170) { lines.push(cur); cur = ch; }
      else cur += ch;
    }
    if (cur) lines.push(cur);
    lines = lines.slice(0, 4);
    var startY = boxY + 62 + (4 - lines.length) * 14;
    lines.forEach(function (ln, li) { ctx.fillText(ln, W / 2, startY + li * 42); });

    // Sender signature & Game Name + Invite Code footer printed directly on PNG
    ctx.fillStyle = '#FEF08A';
    ctx.font = '900 26px sans-serif';
    ctx.fillText(L({ 'zh-TW': '倉鼠美食家 Hamster Flow', 'zh-CN': '仓鼠美食家 Hamster Flow', en: 'Hamster Flow', ja: 'ハムスター美食家', ko: '햄스터 미식가' }) + '  ·  From ' + (opts.nick || 'Hamster'), W / 2, 954);
    ctx.fillStyle = '#FFFDF5';
    ctx.font = '800 22px sans-serif';
    ctx.fillText(L({ 'zh-TW': '好友邀請碼：', 'zh-CN': '好友邀请码：', en: 'Invite Code: ', ja: '招待コード：', ko: '초대 코드: ' }) + (opts.code || ''), W / 2, 996);
  }
  function openGreetingCardModal(initialMode) {
    var mode = initialMode || 'external';
    if (!FRIENDS_TAB_ENABLED) mode = 'external';
    var st = readGreetingCardState();
    var code = getReferralCode();
    var frState = readFriendsState();
    var defaultMsg = L(HOLIDAY_CARD_CONFIG.presets[0]);
    var dailyDone = st.dailyCoinClaimedDay === todayKey();
    var storedCnt = Number(st.storedInfHeart30) || 0;

    var friendOpts = (frState.list || []).map(function (f, i) {
      return '<option value="' + i + '">' + esc(f.name) + ' (Lv.' + f.level + ')</option>';
    }).join('');
    var presetBtns = HOLIDAY_CARD_CONFIG.presets.map(function (p, i) {
      var txt = L(p);
      return '<button type="button" class="ham-gc-preset" data-gc-pre="' + i + '">' + esc(txt.slice(0, 14)) + '...</button>';
    }).join('');

    var html =
      '<div class="ham-gc-wrap">' +
        '<div class="ham-gc-modes"' + (FRIENDS_TAB_ENABLED ? '' : ' style="grid-template-columns: 1fr"') + '>' +
          '<button type="button" class="ham-gc-mode' + (mode === 'external' ? ' is-on' : '') + '" data-gc-mode="external">' + L({ 'zh-TW': '給站外親友', 'zh-CN': '给站外亲友', en: 'External Friends', ja: '親しい人へ', ko: '지인에게' }) + '</button>' +
          (FRIENDS_TAB_ENABLED ? '<button type="button" class="ham-gc-mode' + (mode === 'ingame' ? ' is-on' : '') + '" data-gc-mode="ingame">' + L({ 'zh-TW': '給遊戲內好友', 'zh-CN': '给游戏内好友', en: 'In-Game Friends', ja: 'ゲーム内フレンド', ko: '게임 친구에게' }) + '</button>' : '') +
        '</div>' +
        '<div class="ham-gc-rewards">' +
          '<div class="ham-gc-rw-pill' + (dailyDone ? ' is-done' : '') + '">' + '<span>' + L({ 'zh-TW': '今日 ' + Math.min(3, st.sentToday) + '/3 張 · +50 金幣', 'zh-CN': '今日 ' + Math.min(3, st.sentToday) + '/3 张 · +50 金币', en: 'Daily ' + Math.min(3, st.sentToday) + '/3 · +50 Coins', ja: '本日 ' + Math.min(3, st.sentToday) + '/3 · +50コイン', ko: '오늘 ' + Math.min(3, st.sentToday) + '/3 · +50코인' }) + '</span></div>' +
          '<div class="ham-gc-rw-pill' + (st.milestoneClaimed ? ' is-done' : '') + '">' + '<span>' + L({ 'zh-TW': '累積 ' + Math.min(10, st.totalSent) + '/10 張 · 30分無限愛心', 'zh-CN': '累计 ' + Math.min(10, st.totalSent) + '/10 张 · 30分无限爱心', en: 'Season ' + Math.min(10, st.totalSent) + '/10 · 30m ∞ Hearts', ja: '累計 ' + Math.min(10, st.totalSent) + '/10 · 30分無限ハート', ko: '누적 ' + Math.min(10, st.totalSent) + '/10 · 30분 무한하트' }) + '</span></div>' +
        '</div>' +
        (storedCnt > 0
          ? '<button type="button" class="ham-gc-use-heart" id="ham-gc-use-heart">' + vIco('heartInf', 20) + '<span>' + L({ 'zh-TW': '立即啟用 30 分鐘無限愛心（剩 ' + storedCnt + ' 張）', 'zh-CN': '立即启用 30 分钟无限爱心（剩 ' + storedCnt + ' 张）', en: 'Activate 30m Unlimited Hearts (' + storedCnt + ' left)', ja: '30分無限ハートを今すぐ使う（残り' + storedCnt + '）', ko: '30분 무한 하트 지금 사용하기 (' + storedCnt + '장)' }) + '</span></button>'
          : '') +
        '<div class="ham-gc-preview-box"><canvas id="ham-gc-canvas" class="ham-gc-canvas"></canvas></div>' +
        (FRIENDS_TAB_ENABLED ? (
        '<div class="ham-gc-ingame-row" id="ham-gc-ingame-row"' + (mode === 'ingame' ? '' : ' hidden') + '>' +
          '<label for="ham-gc-friend-sel">' + L({ 'zh-TW': '選擇好友：', 'zh-CN': '选择好友：', en: 'Choose Friend:', ja: 'フレンド選択：', ko: '친구 선택:' }) + '</label>' +
          '<select id="ham-gc-friend-sel">' + friendOpts + '</select>' +
        '</div>'
        ) : '') +
        '<div class="ham-gc-presets">' + presetBtns + '</div>' +
        '<textarea id="ham-gc-msg" class="ham-gc-msg" rows="2" maxlength="80">' + esc(defaultMsg) + '</textarea>' +
        '<div class="ham-gc-acts">' +
          '<button type="button" class="ham-gc-send" id="ham-gc-send">' + (mode === 'ingame'
            ? L({ 'zh-TW': '寄出賀卡給好友', 'zh-CN': '寄出贺卡给好友', en: 'Send to Friend', ja: 'フレンドに送る', ko: '친구에게 보내기' })
            : L({ 'zh-TW': '分享 / 儲存新春賀卡 PNG', 'zh-CN': '分享 / 保存新春贺卡 PNG', en: 'Share / Save Card PNG', ja: '年賀カードPNGをシェア・保存', ko: '새해 카드 PNG 공유 / 저장' })) + '</button>' +
        '</div>' +
      '</div>';

    modal(L(HOLIDAY_CARD_CONFIG.title), html, []);
    var pop = document.querySelector('#ham-home-modal .ham-pop');
    if (pop) pop.classList.add('is-gc-modal');

    var canvas = document.getElementById('ham-gc-canvas');
    var msgEl = document.getElementById('ham-gc-msg');
    var w = readWardrobe();
    var headId = w.headwear || (seasonalHas('lny_lion_hat') ? 'lny_lion_hat' : '');
    var outfitId = w.outfit || (seasonalHas('lny_cape') ? 'lny_cape' : '');
    var imgs = { bgImg: null, heroImg: null, friendImg: null, hatImg: null, outfitImg: null, decorImgs: [] };

    function redraw() {
      renderGreetingCardCanvas(canvas, {
        bgImg: imgs.bgImg, heroImg: imgs.heroImg, friendImg: imgs.friendImg,
        hatImg: imgs.hatImg, outfitImg: imgs.outfitImg, decorImgs: imgs.decorImgs,
        mode: mode,
        message: msgEl ? msgEl.value : defaultMsg,
        nick: lobby.nick,
        code: code
      });
    }
    function loadImg(src, key) {
      if (!src) return;
      var im = new Image();
      im.onload = function () { imgs[key] = im; redraw(); };
      im.src = src;
    }
    // Live snapshot of the player's actual Home cottage & currently equipped yard decor!
    loadImg('assets/home-meadow.webp?v=25.11.12-cb9b3a6', 'bgImg');
    loadImg(myHeroSrc(), 'heroImg');
    loadImg('assets/dressed/of_kr_male_hanbok.webp?v=25.11.12-cb9b3a6', 'friendImg');
    if (headId && V25().itemImgSrc) loadImg(V25().itemImgSrc(headId), 'hatImg');
    // v25.3: heroImg is already the integrated 3D dressed hamster sprite!
    var customPos = readDecorPos();
    var yardLayout = [
      { id: 'hd_star_lamp', x: 0.16, y: 0.56, w: 96, h: 102 },
      { id: 'hd_kumquat_pots', x: 0.82, y: 0.55, w: 100, h: 100 },
      { id: 'hd_ingot_fountain', x: 0.84, y: 0.63, w: 146, h: 146 },
      { id: 'hd_daruma_doll', x: 0.30, y: 0.67, w: 84, h: 84 },
      { id: 'hd_lion_buddy', x: 0.22, y: 0.64, w: 104, h: 104 },
      { id: 'hd_peach_bed', x: 0.15, y: 0.68, w: 100, h: 80 },
      { id: 'lny_blossom', x: 0.32, y: 0.54, w: 94, h: 104 },
      { id: 'lny_ingot_cart', x: 0.76, y: 0.68, w: 108, h: 96 }
    ].map(function (it) {
      if (customPos[it.id]) { it.x = customPos[it.id].left / 100; it.y = customPos[it.id].top / 100; }
      return it;
    });
    var fwTubesNow = (readGroundFwState().tubes || []);
    fwTubesNow.forEach(function (tb) {
      yardLayout.push({ id: 'lny_ground_firework', x: tb.left / 100, y: tb.top / 100, w: 68, h: 84, forceShow: true });
    });
    yardLayout.forEach(function (slot) {
      var active = (w.decor && w.decor[slot.id]) || seasonalHas(slot.id);
      if (active && V25().itemImgSrc) {
        var di = new Image();
        di.onload = function () { imgs.decorImgs.push({ img: di, x: slot.x, y: slot.y, w: slot.w, h: slot.h }); redraw(); };
        di.src = V25().itemImgSrc(slot.id);
      }
    });
    redraw();

    if (msgEl) msgEl.oninput = redraw;
    document.querySelectorAll('[data-gc-pre]').forEach(function (btn) {
      btn.onclick = function () {
        var idx = Number(btn.getAttribute('data-gc-pre')) || 0;
        if (msgEl) { msgEl.value = L(HOLIDAY_CARD_CONFIG.presets[idx]); redraw(); }
      };
    });
    document.querySelectorAll('[data-gc-mode]').forEach(function (btn) {
      btn.onclick = function () {
        mode = btn.getAttribute('data-gc-mode');
        document.querySelectorAll('[data-gc-mode]').forEach(function (b) { b.classList.toggle('is-on', b === btn); });
        redraw(); var row = document.getElementById('ham-gc-ingame-row');
        if (row) row.hidden = (mode !== 'ingame');
        var sb = document.getElementById('ham-gc-send');
        if (sb) sb.textContent = mode === 'ingame'
          ? L({ 'zh-TW': '寄出賀卡給好友', 'zh-CN': '寄出贺卡给好友', en: 'Send to Friend', ja: 'フレンドに送る', ko: '친구에게 보내기' })
          : L({ 'zh-TW': '分享 / 儲存新春賀卡 PNG', 'zh-CN': '分享 / 保存新春贺卡 PNG', en: 'Share / Save Card PNG', ja: '年賀カードPNGをシェア・保存', ko: '새해 카드 PNG 공유 / 저장' });
      };
    });
    var useBtn = document.getElementById('ham-gc-use-heart');
    if (useBtn) useBtn.onclick = function () { if (activateStoredInfHeart30()) openGreetingCardModal(mode); };

    var sendBtn = document.getElementById('ham-gc-send');
    if (sendBtn) sendBtn.onclick = function () {
      if (mode === 'ingame') {
        recordGreetingCardSent('ingame');
        openGreetingCardModal('ingame');
        return;
      }
      // External share: image-first PNG via Web Share API or clean download fallback
      try {
        canvas.toBlob(function (blob) {
          var shareDone = function () {
            recordGreetingCardSent('external');
            openGreetingCardModal('external');
          };
          if (blob && navigator.share && navigator.canShare) {
            var file = new File([blob], 'hamster-2027-card.png', { type: 'image/png' });
            if (navigator.canShare({ files: [file] })) {
              navigator.share({
                files: [file],
                title: L(HOLIDAY_CARD_CONFIG.title),
                text: (msgEl ? msgEl.value : defaultMsg) + ' ' + inviteLinkFor(code)
              }).then(shareDone).catch(shareDone);
              return;
            }
          }
          if (blob) {
            var a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'hamster-2027-card.png';
            a.click();
            setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
          }
          shareDone();
        }, 'image/png');
      } catch (e) {
        recordGreetingCardSent('external');
        openGreetingCardModal('external');
      }
    };
  }
  function maybePromptGreetingCard() {
    if (deferUntilInviteToast('greeting', function () { maybePromptGreetingCard(); })) return;
    if (!isHolidayCardActive()) return;
    if (!isOnCleanHomeScreen()) return;
    var st = readGreetingCardState();
    var td = todayKey();
    if (st.promptDay === td) return;
    // Never collide with Launch popup, Check-in, or any open modal
    if (document.querySelector('#event-launch-popup, .ham-home-modal:not([hidden]), .ham-rate25-ov')) return;
    st.promptDay = td;
    writeGreetingCardState(st);
    var bar = document.createElement('div');
    bar.className = 'ham-gc-toast-prompt';
    bar.id = 'ham-gc-toast-prompt';
    bar.innerHTML =
      '<span class="ham-gc-tp-ico">' + vIco('gift', 24) + '</span>' +
      '<button type="button" class="ham-gc-tp-txt" id="ham-gc-tp-open">' + L(HOLIDAY_CARD_CONFIG.dailyPrompt) + '</button>' +
      '<button type="button" class="ham-gc-tp-x" id="ham-gc-tp-x" aria-label="close">×</button>';
    var home = document.getElementById('ham-home');
    if (home) home.appendChild(bar);
    var op = document.getElementById('ham-gc-tp-open');
    if (op) op.onclick = function () { bar.remove(); openGreetingCardModal('external'); };
    var xx = document.getElementById('ham-gc-tp-x');
    if (xx) xx.onclick = function () { bar.remove(); };
    setTimeout(function () { if (bar.parentNode) bar.remove(); }, 9000);
  }

  
  /* ===== v25.3: FREE-PLACEMENT LAWN MODE + GROUND FIREWORK COIN BURSTS + SURPRISE GIFT POPUP ===== */
  /* ===== v25.7.1: yard X only on stationary long-press of ONE decoration (t1403u-t1405u) ===== */
  var yardEditMode = false;
  var yardEditTarget = null;
  var yardSuppressClickUntil = 0;
  function clearYardDeleteButtons() {
    yardEditMode = false;
    yardEditTarget = null;
    var home = document.getElementById('ham-home');
    if (home) home.classList.remove('is-yard-edit');
    document.querySelectorAll('.ham-yard-item.is-editing').forEach(function (n) { n.classList.remove('is-editing'); });
    var oldBar = document.getElementById('ham-yard-edit-bar');
    if (oldBar) oldBar.remove();
  }
  function showYardDeleteFor(el) {
    clearYardDeleteButtons();
    if (!el || !el.isConnected) return;
    yardEditMode = true;
    yardEditTarget = el;
    el.classList.add('is-editing');
    if (root.Feel && Feel.tap) { try { Feel.tap(); } catch (e) {} }
  }
  function setYardEditMode(on) {
    // Kept for API compatibility. Global edit mode (which showed every X) is retired;
    // the X now appears only on the decoration that was long-pressed.
    if (!on) clearYardDeleteButtons();
  }
  if (!root.__hamYardDismissBound) {
    root.__hamYardDismissBound = true;
    // Tap anywhere outside the visible X hides it.
    document.addEventListener('pointerdown', function (e) {
      if (document.getElementById('ham-yard-layer-pill') && !(e.target && e.target.closest && e.target.closest('#ham-yard-layer-pill, .ham-yard-item'))) hideYardLayerPill();
      if (!document.querySelector('.ham-yard-item.is-editing')) return;
      var t = e.target;
      if (t && t.closest && t.closest('.ham-yard-stow')) return;
      clearYardDeleteButtons();
    }, true);
    // Swallow the synthetic click iOS/Safari fires after a drag or long-press.
    document.addEventListener('click', function (e) {
      if (Date.now() < yardSuppressClickUntil) {
        var t = e.target;
        if (t && t.closest && t.closest('.ham-yard-item, .ham-yard-stow, #ham-scene')) {
          e.preventDefault();
          e.stopPropagation();
        }
      }
    }, true);
  }

  function flyCoinsToHud(originEl, amount) {
    var target = document.getElementById('ham-coin-btn');
    if (!originEl || !target) return;
    var or = originEl.getBoundingClientRect();
    var tr = target.getBoundingClientRect();
    var sx = or.left + or.width / 2, sy = or.top + or.height * 0.35;
    var tx = tr.left + tr.width * 0.4, ty = tr.top + tr.height / 2;
    var count = Math.min(14, Math.max(8, Math.round(amount / 2)));
    for (var i = 0; i < count; i++) {
      (function (idx) {
        setTimeout(function () {
          var c = document.createElement('img');
          c.src = 'assets/items/ui_coin_gold.webp?v=25.11.12-cb9b3a6';
          c.className = 'ham-fly-coin';
          c.style.left = sx + 'px';
          c.style.top = sy + 'px';
          var dx = (Math.random() - 0.5) * 90;
          var dy = -45 - Math.random() * 55;
          document.body.appendChild(c);
          requestAnimationFrame(function () {
            c.style.transform = 'translate(' + dx.toFixed(0) + 'px,' + dy.toFixed(0) + 'px) scale(1.18)';
            setTimeout(function () {
              c.classList.add('is-homing');
              c.style.left = tx + 'px';
              c.style.top = ty + 'px';
              c.style.transform = 'translate(-50%,-50%) scale(0.55)';
              c.style.opacity = '0.2';
              setTimeout(function () {
                if (c.parentNode) c.remove();
                target.classList.remove('is-coin-bump');
                void target.offsetWidth;
                target.classList.add('is-coin-bump');
              }, 460);
            }, 220);
          });
        }, idx * 36);
      })(i);
    }
    var pop = document.createElement('div');
    pop.className = 'ham-fw-coin-pop';
    pop.textContent = '+' + amount;
    pop.style.left = sx + 'px';
    pop.style.top = (sy - 16) + 'px';
    document.body.appendChild(pop);
    setTimeout(function () { if (pop.parentNode) pop.remove(); }, 1100);
  }

  function igniteGroundFirework(tubeId, el) {
    var st = readGroundFwState();
    var tb = (st.tubes || []).find(function (t) { return t.id === tubeId; });
    if (el) {
      el.classList.remove('is-igniting');
      void el.offsetWidth;
      el.classList.add('is-igniting');
      setTimeout(function () { el.classList.remove('is-igniting'); }, 950);
    }
    if (root.__hamSpawnSkyBurst && el) {
      var r = el.getBoundingClientRect();
      var nx = Math.max(0.12, Math.min(0.88, (r.left + r.width / 2) / Math.max(1, window.innerWidth)));
      root.__hamSpawnSkyBurst(nx, 0.16 + Math.random() * 0.12, true);
    }
    if (tb && !tb.popped) {
      tb.popped = true;
      writeGroundFwState(st);
      if (el) { el.classList.remove('is-fresh-coin'); el.classList.add('is-popped'); }
      var bonus = 10 + Math.floor(Math.random() * 21);
      if (root.Economy) Economy.grantBonus(bonus);
      flyCoinsToHud(el, bonus);
      setTimeout(function () {
        var coinEl = document.getElementById('ham-coin-n');
        if (coinEl && root.Economy) coinEl.textContent = String(Economy.getState().coins);
      }, 650);
      if (root.Feel && Feel.coin) Feel.coin();
    } else if (root.Feel && Feel.tap) {
      Feel.tap();
    }
  }


  function yardZOrderList() {
    if (!Array.isArray(lobby.yardZOrder)) lobby.yardZOrder = [];
    return lobby.yardZOrder;
  }
  function yardZIndexFor(id, topPct) {
    var list = yardZOrderList();
    var idx = list.indexOf(id);
    if (idx >= 0) return Math.min(24, 5 + idx);
    return Math.max(4, Math.min(18, 4 + Math.round(((Number(topPct) || 60) - 20) * 0.2)));
  }
  function hideYardLayerPill() {
    var old = document.getElementById('ham-yard-layer-pill');
    if (old) old.remove();
  }
  function applyYardZIndices() {
    var scene = document.getElementById('ham-scene');
    if (!scene) return;
    scene.querySelectorAll('.ham-yard-item[data-yard-id]').forEach(function (node) {
      var yId = node.getAttribute('data-yard-id');
      var topPct = parseFloat(node.style.top) || 60;
      node.style.zIndex = String(yardZIndexFor(yId, topPct));
    });
  }
  function moveYardLayer(yId, toFront) {
    if (!yId) return;
    var scene = document.getElementById('ham-scene');
    var allIds = scene
      ? Array.prototype.map.call(scene.querySelectorAll('.ham-yard-item[data-yard-id]'), function (n) { return n.getAttribute('data-yard-id'); })
      : [];
    var list = yardZOrderList().filter(function (x) { return allIds.indexOf(x) >= 0; });
    allIds.forEach(function (x) { if (list.indexOf(x) < 0) list.push(x); });
    list = list.filter(function (x) { return x !== yId; });
    if (toFront) list.push(yId);
    else list.unshift(yId);
    lobby.yardZOrder = list;
    write(lobby);
    applyYardZIndices();
    hideYardLayerPill();
  }
  function showYardLayerPill(el) {
    hideYardLayerPill();
    var scene = document.getElementById('ham-scene');
    if (!scene || !el) return;
    var yId = el.getAttribute('data-yard-id');
    if (!yId || el.getAttribute('data-fw-tube')) return;
    var lx = parseFloat(el.style.left) || 50;
    var ty = parseFloat(el.style.top) || 60;
    var pill = document.createElement('div');
    pill.id = 'ham-yard-layer-pill';
    pill.className = 'ham-yard-layer-pill';
    var pillLeft = Math.max(22, Math.min(78, lx));
    var pillTop = ty < 22 ? Math.min(90, ty + 11) : Math.max(10, ty - 10);
    pill.style.left = pillLeft.toFixed(1) + '%';
    pill.style.top = pillTop.toFixed(1) + '%';
    pill.innerHTML =
      '<button type="button" class="ham-yl-btn is-front" data-yl-act="front">' + L({ 'zh-TW': '移到最上層', 'zh-CN': '移到最上层', en: 'Bring to Front', ja: '最前面へ', ko: '맨 앞으로' }) + '</button>' +
      '<button type="button" class="ham-yl-btn is-back" data-yl-act="back">' + L({ 'zh-TW': '移到最下層', 'zh-CN': '移到最下层', en: 'Send to Back', ja: '最背面へ', ko: '맨 뒤로' }) + '</button>';
    var layerHost = document.getElementById('ham-ny-deco-layer') || scene;
    layerHost.appendChild(pill);
    pill.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
    pill.querySelector('[data-yl-act="front"]').onclick = function (ev) { ev.stopPropagation(); moveYardLayer(yId, true); };
    pill.querySelector('[data-yl-act="back"]').onclick = function (ev) { ev.stopPropagation(); moveYardLayer(yId, false); };
  }

  function playDecorTapSound(kind) {
    if (root.Feel && Feel.read && !Feel.read().sound) return;
    try {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return;
      var c = root.__hamsterAudioCtx;
      if (!c || c.state === 'closed') { c = new AC(); root.__hamsterAudioCtx = c; }
      if (c.state === 'suspended' || c.state === 'interrupted') { try { c.resume(); } catch (e) {} }
      var now = c.currentTime;
      function tone(f0, f1, delay, dur, vol) {
        var o = c.createOscillator();
        var g = c.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f0, now + delay);
        o.frequency.exponentialRampToValueAtTime(f1, now + delay + dur);
        g.gain.setValueAtTime(0.0001, now + delay);
        g.gain.exponentialRampToValueAtTime(vol, now + delay + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        o.connect(g); g.connect(c.destination);
        o.start(now + delay); o.stop(now + delay + dur + 0.015);
      }
      if (kind === 'fountain') {
        // Gentle bubbling water droplets
        tone(320, 480, 0, 0.09, 0.08);
        tone(420, 580, 0.06, 0.09, 0.075);
        tone(360, 520, 0.12, 0.11, 0.065);
      } else if (kind === 'lamp') {
        // Warm soft bell chime
        tone(440, 444, 0, 0.22, 0.08);
        tone(554.4, 558, 0.06, 0.24, 0.07);
      } else if (kind === 'blossom' || kind === 'kumquat') {
        // Gentle leaf rustle chime
        tone(392, 440, 0, 0.12, 0.07);
        tone(493.9, 523.3, 0.07, 0.14, 0.06);
      } else if (kind === 'lion' || kind === 'daruma') {
        // Playful soft wooden boing
        tone(220, 390, 0, 0.11, 0.10);
        tone(310, 460, 0.08, 0.10, 0.075);
      } else {
        // Cozy pastry pop
        tone(280, 420, 0, 0.09, 0.09);
      }
    } catch (e) {}
  }

  function triggerDecorTapAnim(el, kind) {
    if (!el) return;
    var k = kind || el.getAttribute('data-decor-tap') || el.getAttribute('data-house-tap') || 'cart';
    el.classList.remove('is-tapped');
    void el.offsetWidth;
    el.classList.add('is-tapped');
    var dur = k === 'fountain' ? 1200 : (k === 'lamp' ? 1300 : (k === 'daruma' || k === 'lion' ? 1100 : 950));
    clearTimeout(el.__tapTimer);
    el.__tapTimer = setTimeout(function () { el.classList.remove('is-tapped'); }, dur);
    if (el.tagName && el.tagName.toLowerCase() !== 'g') {
      var fx = document.createElement('span');
      fx.className = 'ham-decor-burst is-' + k;
      fx.setAttribute('aria-hidden', 'true');
      fx.innerHTML = '<i></i><i></i><i></i><i></i><i></i><i></i>';
      el.appendChild(fx);
      setTimeout(function () { if (fx.parentNode) fx.parentNode.removeChild(fx); }, dur);
    }
    playDecorTapSound(k);
    if (root.Feel && Feel.tap) { try { Feel.tap(); } catch (e) {} }
  }

  function bindYardInteractions() {
    var scene = document.getElementById('ham-scene');
    if (!scene) return;
    var homeEl = document.getElementById('ham-home');
    applyYardZIndices();
    var lightAll = document.getElementById('ham-light-all-fw');
    if (lightAll) {
      lightAll.onclick = function (e) {
        e.stopPropagation();
        var tubes = Array.prototype.slice.call(scene.querySelectorAll('[data-fw-tube]'));
        tubes.forEach(function (el, idx) {
          setTimeout(function () { igniteGroundFirework(el.getAttribute('data-fw-tube'), el); }, idx * 150);
        });
      };
    }
    // House-attached FIXED decorations (couplets, roof lights, 2027): non-draggable, tappable for glow/chime!
    scene.querySelectorAll('.ham-house-fixed-tap').forEach(function (el) {
      el.onclick = function (e) {
        e.stopPropagation();
        triggerDecorTapAnim(el, el.getAttribute('data-house-tap') || 'lamp');
      };
    });

    // Movable Yard Objects: Full-Screen Free Drag (x: 5%..95%, y: 6%..94%) + Silky iOS Safari Touch Lock + Tap Anim
    scene.querySelectorAll('.ham-yard-item').forEach(function (el) {
      el.oncontextmenu = function (e) { e.preventDefault(); };
      el.ondragstart = function (e) { e.preventDefault(); };

      var dragging = false, moved = false, activePid = null;
      var startX = 0, startY = 0, downAt = 0, offsetX = 0, offsetY = 0;

      function setScrollLock(on) {
        document.documentElement.classList.toggle('is-yard-dragging', !!on);
        if (homeEl) homeEl.classList.toggle('is-yard-dragging', !!on);
        el.classList.toggle('is-dragging', !!on);
      }
      function updatePosition(clientX, clientY) {
        var sr = scene.getBoundingClientRect();
        var cx = clientX - offsetX;
        var cy = clientY - offsetY;
        var lx = Math.max(5, Math.min(95, ((cx - sr.left) / Math.max(1, sr.width)) * 100));
        var ty = Math.max(6, Math.min(94, ((cy - sr.top) / Math.max(1, sr.height)) * 100));
        el.style.left = lx.toFixed(1) + '%';
        el.style.top = ty.toFixed(1) + '%';
        el.style.zIndex = String(Math.max(4, Math.min(28, 4 + Math.round((ty - 20) * 0.25))));
      }
      function persistPosition() {
        var lx = parseFloat(el.style.left);
        var ty = parseFloat(el.style.top);
        if (isNaN(lx) || isNaN(ty)) return;
        var fwId = el.getAttribute('data-fw-tube');
        var yId = el.getAttribute('data-yard-id');
        if (fwId) {
          var st = readGroundFwState();
          (st.tubes || []).forEach(function (t) { if (t.id === fwId) { t.left = lx; t.top = ty; } });
          writeGroundFwState(st);
        } else if (yId) {
          var map = readDecorPos();
          map[yId] = { left: lx, top: ty };
          saveDecorPos(map);
        }
      }

      // Non-passive touchstart / touchmove to guarantee ZERO iOS Safari rubber-band scroll during drag
      el.addEventListener('touchstart', function (e) {
        if (e.touches && e.touches.length === 1) {
          e.preventDefault();
          e.stopPropagation();
        }
      }, { passive: false });
      el.addEventListener('touchmove', function (e) {
        if (e.touches && e.touches.length === 1) {
          e.preventDefault();
          e.stopPropagation();
        }
      }, { passive: false });

      el.onpointerdown = function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        moved = false;
        dragging = false;
        var longPressed = false;
        activePid = e.pointerId;
        startX = e.clientX;
        startY = e.clientY;
        downAt = Date.now();
        var er = el.getBoundingClientRect();
        offsetX = e.clientX - (er.left + er.width / 2);
        offsetY = e.clientY - (er.top + er.height / 2);
        try { el.setPointerCapture(e.pointerId); } catch (err) {}

        /* v25.11.3: Short tap (<450ms) = cute animation ONLY; Long press (~450ms) = Layer Menu */
        var lpTimer = null;
        if (!el.getAttribute('data-fw-tube')) {
          lpTimer = setTimeout(function () {
            lpTimer = null;
            if (!dragging && !moved && activePid === e.pointerId) {
              longPressed = true;
              try { if (vibrateOn() && navigator.vibrate) navigator.vibrate(14); } catch (eV) {}
              showYardLayerPill(el);
            }
          }, 450);
        }
        function clearLp() { if (lpTimer) { clearTimeout(lpTimer); lpTimer = null; } }

        var onMove = function (ev) {
          if (activePid !== null && ev.pointerId !== activePid) return;
          var dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
          if (!dragging) {
            if (dist >= 8) {
              clearLp();
              dragging = true;
              moved = true;
              hideYardLayerPill();
              setScrollLock(true);
            } else {
              return;
            }
          }
          ev.preventDefault();
          updatePosition(ev.clientX, ev.clientY);
        };
        var onUp = function (ev) {
          if (ev && activePid !== null && ev.pointerId !== undefined && ev.pointerId !== activePid) return;
          clearLp();
          activePid = null;
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onUp);
          setScrollLock(false);
          var cancelled = ev && ev.type === 'pointercancel';
          if (dragging && moved) {
            persistPosition();
            yardSuppressClickUntil = Date.now() + 450;
          } else if (!cancelled && !longPressed && (Date.now() - downAt) < 450) {
            hideYardLayerPill();
            var fwId2 = el.getAttribute('data-fw-tube');
            if (fwId2) igniteGroundFirework(fwId2, el);
            else triggerDecorTapAnim(el, el.getAttribute('data-decor-tap'));
          }
          dragging = false;
          moved = false;
        };
        window.addEventListener('pointermove', onMove, { passive: false });
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
      };
    });
  }

  function showGroundFireworkGiftPopup(slotKey, titleOverride) {
    if (deferUntilInviteToast('firework', function () { showGroundFireworkGiftPopup(slotKey, titleOverride); })) return;
    if (document.getElementById('ham-fw-gift-ov')) return;
    var ov = document.createElement('div');
    ov.id = 'ham-fw-gift-ov';
    ov.className = 'ham-event-launch is-fw-gift';
    ov.innerHTML =
      '<div class="ham-event-launch-card is-fw-gift-card" role="dialog" aria-label="Firework Gift">' +
        '<button type="button" class="ham-event-launch-x" id="ham-fw-gift-x" aria-label="close">×</button>' +
        '<h2 class="ham-event-launch-title"><span class="ham-hny-bouncy">' + (titleOverride || L({ 'zh-TW': '元宵節驚喜煙火禮！', 'zh-CN': '元宵节惊喜烟花礼！', en: 'Festive Firework Gift!', ja: '新春サプライズ花火！', ko: '설날 깜짝 불꽃 선물!' })) + '</span></h2>' +
        '<div class="ham-fw-gift-stage">' +
          '<div class="ham-chest-radiant-glow" aria-hidden="true"></div>' +
          '<img class="ham-fw-gift-ham" src="' + myHeroSrc() + '" alt="">' +
          '<div class="ham-fw-gift-tubes">' +
            '<img src="assets/items/lny_ground_firework.webp?v=25.11.12-cb9b3a6" alt="">' +
            '<span class="ham-fw-gift-x6">×6</span>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="ham-event-launch-cta" id="ham-fw-gift-claim">' + L({ 'zh-TW': '收下放煙火！', 'zh-CN': '收下放烟花！', en: 'Claim & Light Up!', ja: '受け取って花火を上げる！', ko: '받고 불꽃 터뜨리기!' }) + '</button>' +
      '</div>';
    document.body.appendChild(ov);
    document.getElementById('ham-fw-gift-x').onclick = function () {
      var st = readGroundFwState(); st.previewSeen = true; writeGroundFwState(st); ov.remove();
    };
    document.getElementById('ham-fw-gift-claim').onclick = function () {
      ov.remove();
      grantSixGroundFireworks(slotKey || 'preview');
      showLobbyToast(L({ 'zh-TW': '已擺上 6 個地上煙火！點一下點燃噴金幣！', 'zh-CN': '已摆上 6 个地上烟花！点一下点燃喷金币！', en: '6 Ground Fireworks placed! Tap to light for coins!', ja: '地上花火6個を設置！タップでコイン噴出！', ko: '지상 불꽃 6개 배치! 터치해 코인 받기!' }));
    };
  }

  function maybeShowGroundFwSurprise() {
    var st = readGroundFwState();
    var slot = activeFireworkGiftSlot();
    if (slot && !(st.claimedDays && st.claimedDays[slot.key])) {
      setTimeout(function () { showGroundFireworkGiftPopup(slot.key, slot.label); }, 650);
      return;
    }
    if (!st.previewSeen && !(st.tubes && st.tubes.length)) {
      if (new URLSearchParams(location.search).get('fwgift') === '1') {
        setTimeout(function () { showGroundFireworkGiftPopup('preview'); }, 450);
      }
    }
  }

  if (!root.__hamVisBound) {
    root.__hamVisBound = true;
    document.addEventListener('visibilitychange', function () {
      document.documentElement.classList.toggle('is-bg-paused', !!document.hidden);
    });
  }

  root.HamsterLobby = {
    markPlayed: markHamsterPlayed,
    showGroundFireworkGiftPopup: showGroundFireworkGiftPopup,
    grantSixGroundFireworks: grantSixGroundFireworks,
    setYardEditMode: setYardEditMode,
    openGreetingCardModal: openGreetingCardModal,
    activateStoredInfHeart30: activateStoredInfHeart30,
    boot: boot,
    avatar: function (id) { lobby = read(); return avatarInfo(id); },
    openQuickSnap: openQuickSnapModal,
    showHome: function () { if (root.HamsterBGM) root.HamsterBGM.setInGameplay(false); renderHome('home'); },
    noteClear: noteClear,
    grantDoubleWinExtras: grantDoubleWinExtras,
    noteLoseRound: noteLoseRound,
    openInviteFriends: openInviteFriendsModal,
    WEEKLY_CONSUMABLE_DEALS: WEEKLY_CONSUMABLE_DEALS,
    SUPPLY_PACKS: SUPPLY_PACKS,
    isNonGiftableKey: isNonGiftableKey,
    readRedEnvState: readRedEnvState,
    canSendRedEnvelope: canSendRedEnvelope,
    sendRedEnvelope: sendRedEnvelope,
    openSendRedEnvelopeModal: openSendRedEnvelopeModal,
    openNoAds: function () { openFeature('noads'); },
    openProfile: openProfile,
    openSquad: openSquad,
    bumpSocialNotif: bumpSocialNotif,
    showSocialToast: showSocialToast,
    syncSocialBadgesDom: syncSocialBadgesDom,
    openShop: openShop,
    openPiggyOverlay: openPiggyOverlay,
    openLevelUpCeremony: openLevelUpCeremony,
    playerLevelInfo: playerLevelInfo,
    openFeature: openFeature,
    syncHomeChest: syncHomeChest,
    refreshPassUi: function () {
      paintHeartPill();
      var ava = document.getElementById('ham-profile');
      if (ava && root.HamsterPass && root.HamsterPass.hasGoldPass) {
        ava.classList.toggle('is-gold-pass', !!root.HamsterPass.hasGoldPass());
      }
    },
    showSplash: showSplash,
    openRateModal: openRateModal,
    setLargeText: setLargeText,
    largeTextOn: largeTextOn,
    maybeShowEventLaunch: maybeShowEventLaunch,
    maybePromptRating: maybePromptRating,
    openCollectionTab: function (tab) { collectionTab = tab || 'monthly'; openCollectionModal(); },
    openGiftUnbox: openGiftUnboxModal,
    openWelcomeInvite: openWelcomeInviteModal,
    openFriendsModal: function (tab) { openInviteFriendsModal(tab); },
    friends: { FRIEND_CAP: FRIEND_CAP, DAILY_SEND_CAP: FRIEND_HEART_SEND_CAP, DAILY_RECV_CAP: FRIEND_HEART_RECV_CAP, getState: readFriendHeartsState, seedSimFriends: seedSimFriends, sendHeart: sendFriendHeart, claimHeart: claimFriendHeart, addById: addFriendById, addFromSquad: addFriendsFromSquad, open: function (tab) { openInviteFriendsModal(tab || 'hearts'); } },
    getStreakMeta: function () {
      return { pts: lobby.lastPts || 50, mult: lobby.lastMult || 1.0, piggy: lobby.piggyCoins || 0, totalPts: lobby.seasonPoints || 0 };
    },
    noteAttempt: function () {
      var st = (root.Economy && Economy.getState().winStreak) || 1;
      var mult = st >= 10 ? 2.0 : st >= 5 ? 1.5 : st >= 3 ? 1.2 : 1.0;
      var pts = Math.round((20 + 3 * 10) * mult);
      lobby.seasonPoints = (lobby.seasonPoints || 0) + pts;
      lobby.lastPts = pts;
      lobby.lastMult = mult;
      write(lobby);
    },
    read: read,
    toast: showLobbyToast,
    competitions: { rewards: COMPETITION_REWARDS, monthlyRewards: MONTHLY_RANK_REWARDS, cupBoard: cupBoard, raceBoard: raceBoard, friendsRaceBoard: friendsRaceBoard, claimCup: claimCupReward, claimFriendsRace: claimFriendsRaceReward },
    hearts: {
      max: HEARTS_MAX,
      regenMs: HEART_REGEN_MS,
      syncHearts: syncHearts,
      load: loadHearts,
      hasUnlimited: hasUnlimitedHearts,
      canPlay: canPlayHearts,
      deduct: deductHeart,
      add: addHearts,
      fill: fillHearts,
      grantUnlimited: grantUnlimitedMinutes,
      adRemaining: adRemaining,
      noteAd: noteAdWatched,
      rewardedAd: rewardedAd,
      adLeftLabel: adLeftLabel,
      noteWinStreak: noteWinStreakHearts,
      noteStreakBroken: noteStreakBroken,
      openModal: openHeartModal,
      refillFull: function () { fillHearts(); paintHeartPill(); },
      guardPlay: guardPlay,
      touch: touchActive,
      text: function (key, vars) { return t(key, vars); },
      pillText: heartPillText,
      dailyFree15Used: dailyFreeHeartUsedToday,
      claimDailyFree15: claimDailyFreeHeart30m,
      renderDailyFree15Html: renderDailyFreeHeartCardHtml,
      dailyFree30Used: dailyFree30mUsedToday,
      dailyFree30Claimed: dailyFree30mClaimedToday,
      claimDailyFree30ToStore: claimDailyFree30mToStore,
      activateDailyFree30: activateDailyFree30m,
      hasUnusedDailyFree: hasUnusedDailyFreeHeart,
      unusedDailyFreeMinutes: unusedDailyFreeHeartMinutes,
      activateAllUnusedDailyFree: activateAllUnusedDailyFreeHearts
    }
  };
  // v25.4.0: Auto-migrate any previously claimed 2027 LNY gifts across seasonal / wardrobe / homeDecor
  try {
    (function syncAllLnyOwnership() {
      var sData = readSeasonal();
      var ev = sData.events.newyear2027;
      var w = readWardrobe();
      var hd = readHomeDecor();
      var changedS = false, changedW = false, changedH = false;
      if ((Number(w.adCape) || 0) >= 3 && w.owned.indexOf('lny_cape') < 0) { w.owned.push('lny_cape'); changedW = true; }
      if (w.owned.indexOf('lny_cape') >= 0 && ev.owned.indexOf('lny_cape') < 0) { ev.owned.push('lny_cape'); changedS = true; }
      ev.owned.forEach(function (id) {
        if (w.owned.indexOf(id) < 0) { w.owned.push(id); changedW = true; }
        if (hd.owned.indexOf(id) < 0) { hd.owned.push(id); changedH = true; }
      });
      w.owned.forEach(function (id) {
        if ((id.indexOf('lny_') === 0 || id === 'of_pink_ny_cape' || id === 'of_sheep_onesie' || id === 'of_hanbok_pastel' || id === 'of_kr_male_hanbok' || id === 'of_jp_male_kimono' || id === 'of_jp_female_kimono') && ev.owned.indexOf(id) < 0) {
          ev.owned.push(id); changedS = true;
        }
      });
      if (changedS) writeSeasonal(sData);
      if (changedW) writeWardrobe(w);
      if (changedH) writeHomeDecor(hd);
    })();
  } catch (eMig) {}
  if (I18n) I18n.onChange(function () {
    if (document.getElementById('ham-home')) renderHome('home');
  });

  /* v25.11.12-fix1: iPad friends-list scroll FPS helper (friends-sidesnap.js) loads only when the friends modal opens. */
  (function () {
    var loading = false;
    function check() {
      if (loading || window.__hamSideSnapLoaded) return;
      var m = document.getElementById('ham-home-modal');
      if (!m || m.hidden || !m.querySelector('.ham-pop.is-friends-modal')) return;
      loading = true;
      window.__hamSideSnapLoaded = true;
      var sc = document.createElement('script');
      sc.src = 'friends-sidesnap.js?v=25.11.12-cb9b3a6';
      sc.async = true;
      document.head.appendChild(sc);
    }
    function start() {
      new MutationObserver(check).observe(document.documentElement, { attributes: true, attributeFilter: ['hidden'], childList: true, subtree: true });
      check();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
  })();
})(window);
