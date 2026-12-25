/**
 * 倉鼠搬家啟動畫面與烘焙小屋首頁。狀態存在本機。
 */
(function (root) {
  'use strict';

  var KEY = 'puzzle10:hamster-lobby';
  var app = document.getElementById('app');
  var I18n = root.I18n;
  var tickTimer = null;

  var COPY = {
    'zh-TW': {
      logo: '倉鼠美食家', logoEn: 'Hamster Flow', loading: '正在準備甜點小屋',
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
      ranksTitle: '起司排行', squadTitle: '烘焙小隊', passTitle: '烘焙季通行證',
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
      packAds: '永久去強制廣告', packAdsDesc: '$2.99 · 關閉底部橫幅與強制插頁，自願獎勵廣告仍可看。',
      packStart: '新手超值包', packStartDesc: '$0.99 · 限購 1 次。500 金幣，4 種道具各 2 顆。',
      packSmall: '小補給包', packSmallDesc: '$1.99 · 300 金幣，擴充槽、洗牌、撿回各 1 顆。',
      packBig: '大補給包', packBigDesc: '$4.99 · 900 金幣，4 種道具各 3 顆。',
      packOwned: '已擁有', packOnce: '已購買過新手包',
      heartsTitle: '愛心體力', heartsOut: '愛心用完了', heartRule: '過關不扣愛心，只有失敗或中途放棄才扣 1 顆。每 20 分鐘回復 1 顆。',
      heartRefill: '補滿 5 顆愛心', heartAd: '看廣告 +1 愛心', heartUnlimitedBuy: '30 分鐘無限愛心 · $0.99',
      heartUnlimitedTitle: '30 分鐘無限愛心', heartUnlimitedDesc: '$0.99 · 模擬內購。立刻獲得 30 分鐘無限愛心，時間可疊加。',
      heartUnlimitedDone: '已加上 30 分鐘無限愛心',
      heartShopDesc: '$0.99 · 30 分鐘內失敗也不扣愛心，時間可疊加。',
      adToday: '今日剩 {n}/3', adLeft: '今日廣告 {n}/3', adCapDone: '今日免費廣告次數已用完 (3/3)',
      heartNoCoins: '需要 {n} 金幣才能補滿愛心',
      welcomeBack: '歡迎回來！', welcomeBackBody: '送你 {n} 分鐘無限愛心，盡情狂玩吧！', welcomeBackShuffle: '另外送你 1 個洗牌道具。',
      streakHeart15: '💖 無限愛心 +15 分鐘', streakHeart30: '💖 無限愛心 +30 分鐘', adTask3: '觀看 3 次廣告'
    },
    'zh-CN': {
      logo: '仓鼠美食家', logoEn: 'Hamster Flow', loading: '正在准备甜点小屋',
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
      ranksTitle: '芝士排行', squadTitle: '烘焙小队', passTitle: '烘焙季通行证',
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
      packAds: '永久去强制广告', packAdsDesc: '$2.99 · 关闭底部横幅与强制插页，自愿奖励广告仍可看。',
      packStart: '新手超值包', packStartDesc: '$0.99 · 限购 1 次。500 金币，4 种道具各 2 颗。',
      packSmall: '小补给包', packSmallDesc: '$1.99 · 300 金币，扩充槽、洗牌、捡回各 1 颗。',
      packBig: '大补给包', packBigDesc: '$4.99 · 900 金币，4 种道具各 3 颗。',
      packOwned: '已拥有', packOnce: '已购买过新手包',
      heartsTitle: '爱心体力', heartsOut: '爱心用完了', heartRule: '过关不扣爱心，只有失败或中途放弃才扣 1 颗。每 20 分钟恢复 1 颗。',
      heartRefill: '补满 5 颗爱心', heartAd: '看广告 +1 爱心', heartUnlimitedBuy: '30 分钟无限爱心 · $0.99',
      heartUnlimitedTitle: '30 分钟无限爱心', heartUnlimitedDesc: '$0.99 · 模拟内购。立刻获得 30 分钟无限爱心，时间可叠加。',
      heartUnlimitedDone: '已加上 30 分钟无限爱心',
      heartShopDesc: '$0.99 · 30 分钟内失败也不扣爱心，时间可叠加。',
      adToday: '今日剩 {n}/3', adLeft: '今日广告 {n}/3', adCapDone: '今日免费广告次数已用完 (3/3)',
      heartNoCoins: '需要 {n} 金币才能补满爱心',
      welcomeBack: '欢迎回来！', welcomeBackBody: '送你 {n} 分钟无限爱心，尽情畅玩吧！', welcomeBackShuffle: '另外送你 1 个洗牌道具。',
      streakHeart15: '💖 无限爱心 +15 分钟', streakHeart30: '💖 无限爱心 +30 分钟', adTask3: '观看 3 次广告'
    },
    en: {
      logo: 'Hamster Flow', logoEn: 'Hamster Flow', loading: 'Warming up the bakery',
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
      ranksTitle: 'Cheese Ranks', squadTitle: 'Bakery squad', passTitle: 'Bakery pass',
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
      packAds: 'Remove Forced Ads', packAdsDesc: '$2.99 · Turns off the bottom banner and forced interstitials. Optional reward ads stay.',
      packStart: 'Starter Bundle', packStartDesc: '$0.99 · Once only. 500 coins and 2 of each of the 4 boosters.',
      packSmall: 'Small supply pack', packSmallDesc: '$1.99 · 300 coins, plus 1 Extra Slot, 1 Shuffle, and 1 Pick Up.',
      packBig: 'Large supply pack', packBigDesc: '$4.99 · 900 coins and 3 of each of the 4 boosters.',
      packOwned: 'Owned', packOnce: 'Starter bundle already bought',
      heartsTitle: 'Hearts', heartsOut: 'Out of hearts', heartRule: 'Wins never cost a heart. Only a loss or leaving mid-run costs 1. One heart returns every 20 minutes.',
      heartRefill: 'Full refill (5 hearts)', heartAd: 'Watch ad +1 heart', heartUnlimitedBuy: '30-min unlimited hearts · $0.99',
      heartUnlimitedTitle: '30-min unlimited hearts', heartUnlimitedDesc: '$0.99 · simulated purchase. Adds 30 minutes of unlimited hearts. Time stacks.',
      heartUnlimitedDone: 'Added 30 minutes of unlimited hearts',
      heartShopDesc: '$0.99 · 30 minutes with no heart loss, even on a fail. Time stacks.',
      adToday: 'Left today {n}/3', adLeft: 'Ads today {n}/3', adCapDone: 'Today\'s free ads are used up (3/3)',
      heartNoCoins: 'Need {n} Coins to refill hearts',
      welcomeBack: 'Welcome back!', welcomeBackBody: 'Here are {n} minutes of unlimited hearts. Play as much as you like!', welcomeBackShuffle: 'Plus 1 Shuffle booster.',
      streakHeart15: '💖 Unlimited hearts +15 min', streakHeart30: '💖 Unlimited hearts +30 min', adTask3: 'Watch 3 ads'
    },
    ja: {
      logo: 'ハムスターフロー', logoEn: 'Hamster Flow', loading: 'スイーツのおうちを準備中',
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
      ranksTitle: 'チーズランキング', squadTitle: 'ベーカリーチーム', passTitle: 'ベーカリーパス',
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
      packAds: '強制広告を永久オフ', packAdsDesc: '$2.99 · 下部バナーと強制広告を止めます。任意の報酬広告は残ります。',
      packStart: 'スターターパック', packStartDesc: '$0.99 · 1回限り。コイン500と4種のブースターを各2個。',
      packSmall: '小さな補給', packSmallDesc: '$1.99 · コイン300、スロット追加・シャッフル・ピックアップを各1個。',
      packBig: '大きな補給', packBigDesc: '$4.99 · コイン900と4種のブースターを各3個。',
      packOwned: '所持済み', packOnce: 'スターターパックは購入済み',
      heartsTitle: 'ハート', heartsOut: 'ハートがなくなりました', heartRule: 'クリアではハートは減りません。失敗または途中でやめたときだけ1つ減ります。20分ごとに1つ回復します。',
      heartRefill: 'ハートを5つ全回復', heartAd: '広告を見て +1 ハート', heartUnlimitedBuy: '30分無限ハート · $0.99',
      heartUnlimitedTitle: '30分無限ハート', heartUnlimitedDesc: '$0.99 · 模擬購入。すぐに無限ハート30分。時間は加算されます。',
      heartUnlimitedDone: '無限ハートを30分追加しました',
      heartShopDesc: '$0.99 · 30分間は失敗してもハートが減りません。時間は加算されます。',
      adToday: '本日残り {n}/3', adLeft: '本日の広告 {n}/3', adCapDone: '本日の無料広告は終了しました (3/3)',
      heartNoCoins: 'ハート全回復には {n} コイン必要です',
      welcomeBack: 'おかえりなさい！', welcomeBackBody: '無限ハートを {n} 分プレゼント！思いきり遊んでね。', welcomeBackShuffle: 'さらにシャッフルを1個プレゼント。',
      streakHeart15: '💖 無限ハート +15分', streakHeart30: '💖 無限ハート +30分', adTask3: '広告を3回見る'
    },
    ko: {
      logo: '햄스터 플로우', logoEn: 'Hamster Flow', loading: '디저트 하우스를 준비하는 중',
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
      ranksTitle: '치즈 랭킹', squadTitle: '베이커리 팀', passTitle: '베이커리 패스',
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
      packAds: '강제 광고 영구 제거', packAdsDesc: '$2.99 · 하단 배너와 강제 광고를 끕니다. 선택 보상 광고는 남습니다.',
      packStart: '스타터 묶음', packStartDesc: '$0.99 · 1회 한정. 코인 500과 부스터 4종 각 2개.',
      packSmall: '작은 보급 묶음', packSmallDesc: '$1.99 · 코인 300, 슬롯 추가·셔플·되돌리기 각 1개.',
      packBig: '큰 보급 묶음', packBigDesc: '$4.99 · 코인 900과 부스터 4종 각 3개.',
      packOwned: '보유 중', packOnce: '스타터 묶음은 이미 구매했어요',
      heartsTitle: '하트', heartsOut: '하트가 없어요', heartRule: '클리어하면 하트가 줄지 않아요. 실패하거나 중간에 나가면 1개가 줄어요. 20분마다 1개가 회복돼요.',
      heartRefill: '하트 5개 모두 충전', heartAd: '광고 보고 하트 +1', heartUnlimitedBuy: '30분 무한 하트 · $0.99',
      heartUnlimitedTitle: '30분 무한 하트', heartUnlimitedDesc: '$0.99 · 모의 구매. 무한 하트 30분을 바로 받아요. 시간은 더해져요.',
      heartUnlimitedDone: '무한 하트 30분을 추가했어요',
      heartShopDesc: '$0.99 · 30분 동안 실패해도 하트가 줄지 않아요. 시간은 더해져요.',
      adToday: '오늘 남음 {n}/3', adLeft: '오늘 광고 {n}/3', adCapDone: '오늘의 무료 광고를 모두 사용했어요 (3/3)',
      heartNoCoins: '하트를 모두 채우려면 코인 {n}개가 필요해요',
      welcomeBack: '다시 만나서 반가워요!', welcomeBackBody: '무한 하트 {n}분을 드려요. 마음껏 플레이하세요!', welcomeBackShuffle: '셔플 아이템 1개도 드려요.',
      streakHeart15: '💖 무한 하트 +15분', streakHeart30: '💖 무한 하트 +30분', adTask3: '광고 3회 보기'
    }
  };

  function lang() {
    var cur = I18n && I18n.lang();
    return cur === 'en' || cur === 'zh-CN' || cur === 'ja' || cur === 'ko' ? cur : 'zh-TW';
  }
  function logoSrc() {
    if (lang() === 'zh-CN') return 'assets/splash-logo-zh-cn.png';
    if (lang() === 'zh-TW') return 'assets/splash-logo-zh.png';
    return 'assets/splash-logo-en.png';
  }
  var EXTRA = {
    'zh-TW': { piggyTitle: '倉鼠存錢筒', piggyDesc: '已存 {n} / 300 金幣', piggyNeed: '存錢筒存到 120 金幣就能敲開', piggyDone: '敲開存錢筒，拿到 {n} 金幣！', rankPts: '分', bestValue: '超值', hot: 'HOT', randomBoost: '隨機道具', joinTeam: '加入', chatTeam: '聊天', members: '{n} 位成員', you: '你', soundLabel: '音效', vibrateLabel: '震動', langLabel2: '語言', noAdsLabel: '去廣告' },
    'zh-CN': { piggyTitle: '仓鼠存钱罐', piggyDesc: '已存 {n} / 300 金币', piggyNeed: '存钱罐存到 120 金币就能敲开', piggyDone: '敲开存钱罐，拿到 {n} 金币！', rankPts: '分', bestValue: '超值', hot: 'HOT', randomBoost: '随机道具', joinTeam: '加入', chatTeam: '聊天', members: '{n} 位成员', you: '你', soundLabel: '音效', vibrateLabel: '震动', langLabel2: '语言', noAdsLabel: '去广告' },
    en: { piggyTitle: 'Hamster Piggy Bank', piggyDesc: 'Saved {n} / 300 coins', piggyNeed: 'Fill the piggy to 120 coins to break it', piggyDone: 'Piggy broken! You got {n} coins!', rankPts: 'pts', bestValue: 'BEST VALUE', hot: 'HOT', randomBoost: 'Random booster', joinTeam: 'Join', chatTeam: 'Chat', members: '{n} members', you: 'You', soundLabel: 'Sound', vibrateLabel: 'Vibration', langLabel2: 'Language', noAdsLabel: 'No ads' },
    ja: { piggyTitle: 'ハムスター貯金箱', piggyDesc: '{n} / 300 コイン', piggyNeed: '120コインたまると割れます', piggyDone: '貯金箱を割って {n} コイン獲得！', rankPts: 'pt', bestValue: 'お得', hot: 'HOT', randomBoost: 'ランダムアイテム', joinTeam: '参加', chatTeam: 'チャット', members: '{n} 人', you: 'あなた', soundLabel: '効果音', vibrateLabel: 'バイブ', langLabel2: '言語', noAdsLabel: '広告なし' },
    ko: { piggyTitle: '햄스터 저금통', piggyDesc: '{n} / 300 코인', piggyNeed: '120코인을 모으면 깰 수 있어요', piggyDone: '저금통을 깨서 {n} 코인 획득!', rankPts: '점', bestValue: '최고 가치', hot: 'HOT', randomBoost: '랜덤 아이템', joinTeam: '가입', chatTeam: '채팅', members: '멤버 {n}명', you: '나', soundLabel: '효과음', vibrateLabel: '진동', langLabel2: '언어', noAdsLabel: '광고 제거' }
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
      return base;
    } catch (e) { return base; }
  }
  function write(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }
  var lobby = read();

  function eco() { return root.Economy ? Economy.getState() : { coins: 0, winStreak: 0, streakCharms: 0 }; }
  function saveProgress() {
    var progress = root.Progress ? Progress.load('hamster') : { current: 1, unlocked: 1, done: {} };
    try {
      var meta = JSON.parse(localStorage.getItem('puzzle10:hamster-meta') || '{}') || {};
      progress.boostInv = meta.boostInv || progress.boostInv;
      progress.tutorialDone = !!meta.tutorialDone;
      progress.tutorialStep = meta.tutorialStep || 1;
      progress.unlockSeen = meta.unlockSeen || {};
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
        boostInv: progress.boostInv || { slot: 1, shuffle: 1, ret: 1, vac: 1 },
        unlockSeen: progress.unlockSeen || {},
        mechSeen: progress.mechSeen || {},
        streakBoostAt: progress.streakBoostAt || 0
      });
      if (progress.boostStarterV2 != null) next.boostStarterV2 = !!progress.boostStarterV2;
      if (progress.boostTut) next.boostTut = progress.boostTut;
      localStorage.setItem('puzzle10:hamster-meta', JSON.stringify(next));
    } catch (e) {}
  }
  function noAdsKey() { return root.ECONOMY_CONFIG && ECONOMY_CONFIG.hamsterAds ? ECONOMY_CONFIG.hamsterAds.noAdsKey : 'puzzle10:hamster-noads'; }
  function noAdsOn() { try { return localStorage.getItem(noAdsKey()) === '1'; } catch (e) { return false; } }
  function soundOn() { return !root.Feel || Feel.read().sound; }
  function vibrateOn() { return !root.Feel || Feel.read().vibrate; }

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
    host.hidden = false;
    host.innerHTML = '<div class="ham-pop" role="dialog"><button type="button" class="ham-pop-x" aria-label="' + t('close') + '">×</button><div class="ham-pop-ribbon"><h2>' + title + '</h2></div><div class="ham-pop-scroll"><div class="ham-home-body">' + html + '</div><div class="ham-home-actions"></div></div></div>';
    host.querySelector('.ham-pop').classList.add(toneFor(title));
    host.querySelector('.ham-pop-x').onclick = closeModal;
    var row = host.querySelector('.ham-home-actions');
    (actions || [{ label: t('close'), primary: true }]).forEach(function (action) {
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
  }
  function closeModal() {
    var host = document.getElementById('ham-home-modal');
    if (host) host.hidden = true;
  }
  function taskLabel(task) {
    if (I18n && I18n.taskDesc) return I18n.taskDesc(task);
    return task.desc || task.id;
  }
  function openDaily() {
    var host = document.getElementById('ham-home-modal');
    var view = root.Economy ? Economy.checkinView() : { streak: 0, canCheck: true, done: false, gap: 99, rewards: [10, 15, 20, 25, 30, 40, 80] };
    var tasks = root.Economy ? Economy.taskView() : [];
    var rewards = view.rewards || [10, 15, 20, 25, 30, 40, 80];
    var streak = view.streak || 0;
    var claimedThrough = (view.done || view.gap === 1 || view.gap === 2) ? streak : 0;
    var todayDay = 0;
    if (view.canCheck) todayDay = view.gap === 1 ? Math.min(7, streak + 1) : 1;
    var days = '';
    for (var day = 1; day <= 7; day++) {
      var claimed = day <= claimedThrough;
      var today = day === todayDay;
      var prize = (day === 7 ? '🎁 +' : '+') + rewards[day - 1] + ' ' + t('coins') + (day === 7 ? ' · ' + t('randomBoost') : '');
      days +=
        '<button type="button" class="ham-cheese-day' + (day === 7 ? ' is-jackpot' : '') + (claimed ? ' is-done' : '') + (today ? ' is-today' : '') + '" data-day="' + day + '">' +
          '<div class="ham-cheese-card">' +
            (day === 7 ? '<i class="ham-cheese-crown" aria-hidden="true"></i>' : '') +
            '<img src="assets/icons/cheese.png" alt="">' +
            '<b class="ham-cheese-num">' + day + '</b>' +
            (claimed ? '<em class="ham-cheese-check" aria-hidden="true">✓</em>' : '') +
          '</div>' +
          '<span class="ham-cheese-prize' + (day === 7 ? ' is-gift' : '') + '">' + prize + '</span>' +
        '</button>';
    }
    var taskHtml = tasks.map(function (task) {
      var goal = task.id === 'watch5' ? 3 : task.goal;
      var reward = task.id === 'watch5' ? 40 : (task.reward || 0);
      var claimed = task.id === 'watch5' ? lobby.adsTaskDay === todayKey() : task.claimed;
      var value = Math.min(task.value, goal);
      var pct = goal ? Math.round(value / goal * 100) : 0;
      return '<div class="ham-task-card' + (claimed ? ' is-claimed' : '') + '">' +
        '<div class="ham-task-top"><b>' + (task.id === 'watch5' ? t('adTask3') : taskLabel(task)) + '</b><em>+' + reward + ' ' + t('coins') + '</em></div>' +
        '<div class="ham-task-bottom"><div class="ham-task-track"><i style="width:' + pct + '%"></i><span>' + value + '/' + goal + '</span></div>' +
        (claimed ? '<span class="ham-task-btn is-done">✓ ' + t('claimed') + '</span>' : '<button type="button" class="ham-task-btn' + (task.id === 'watch5' ? ' is-ad' : '') + (value >= goal ? ' is-ready' : '') + '" data-task-claim="' + task.id + '">' + (task.id === 'watch5' && value < goal ? '🎬 ' + t('claim') : t('claim')) + '</button>') +
        '</div>' +
      '</div>';
    }).join('');
    host.hidden = false;
    host.innerHTML =
      '<div class="ham-daily-card tone-gold" role="dialog" aria-labelledby="ham-daily-title">' +
        '<button type="button" class="ham-daily-x" id="ham-daily-x" aria-label="' + t('close') + '">×</button>' +
        '<div class="ham-daily-ribbon"><h2 id="ham-daily-title">' + t('dailyTitle') + '</h2></div>' +
        '<div class="ham-pop-scroll"><div class="ham-daily-days">' + days + '</div>' +
        '<div class="ham-daily-tasks">' + taskHtml + '</div>' +
        '<button type="button" class="ham-daily-claim" id="ham-daily-claim">' + t('claim') + '</button></div>' +
      '</div>';
    document.getElementById('ham-daily-x').onclick = closeModal;
    function claimDaily() {
      var result = root.Economy ? Economy.doCheckin() : { ok: false };
      if (result && result.ok) {
        if (result.streak === 10) addBoost('shuffle', 1);
        if (result.streak === 20) addBoost('ret', 1);
        if (result.streak === 30) addBoost('vac', 1);
      }
      tasks.forEach(function (task) {
        if (task.id === 'watch5') {
          if (lobby.adsTaskDay !== todayKey() && task.value >= 3) {
            lobby.adsTaskDay = todayKey();
            write(lobby);
            if (root.Economy) Economy.grantBonus(40);
          }
          return;
        }
        if (root.Economy && !task.claimed && task.value >= task.goal) Economy.claimTask(task.id);
      });
      openDaily();
    }
    document.getElementById('ham-daily-claim').onclick = claimDaily;
    host.querySelectorAll('[data-task-claim]').forEach(function (btn) { btn.onclick = claimDaily; });
    host.querySelectorAll('.ham-cheese-day').forEach(function (btn) {
      btn.onclick = function () {
        if (btn.classList.contains('is-today')) claimDaily();
      };
    });
  }

  function sideBtn(id, label, icon, badge) {
    return '<button type="button" class="ham-side-btn" data-open="' + id + '">' + icon + '<span>' + label + '</span><small class="ham-timer" data-timer></small>' + (badge ? '<em class="ham-dot">' + badge + '</em>' : '') + '</button>';
  }


  var HEARTS_MAX = 5;
  var HEART_REGEN_MS = 20 * 60 * 1000;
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
    meta = meta || {};
    now = now || Date.now();
    if (meta.hearts == null || !isFinite(Number(meta.hearts))) meta.hearts = HEARTS_MAX;
    meta.hearts = Math.max(0, Math.min(HEARTS_MAX, Math.floor(Number(meta.hearts))));
    if (!meta.lastHeartAt || !isFinite(Number(meta.lastHeartAt))) meta.lastHeartAt = now;
    meta.unlimitedHeartsUntil = Math.max(0, Number(meta.unlimitedHeartsUntil) || 0);
    if (meta.hearts >= HEARTS_MAX) {
      meta.hearts = HEARTS_MAX;
      meta.lastHeartAt = now;
      return meta;
    }
    var elapsed = now - meta.lastHeartAt;
    if (elapsed < 0) { meta.lastHeartAt = now; return meta; }
    var gained = Math.floor(elapsed / HEART_REGEN_MS);
    if (gained > 0) {
      meta.hearts = Math.min(HEARTS_MAX, meta.hearts + gained);
      meta.lastHeartAt += gained * HEART_REGEN_MS;
      if (meta.hearts >= HEARTS_MAX) meta.lastHeartAt = now;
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
    var meta = loadHearts();
    meta.hearts = Math.min(HEARTS_MAX, (meta.hearts || 0) + (n || 1));
    if (meta.hearts >= HEARTS_MAX) meta.lastHeartAt = Date.now();
    writeMetaRaw(meta);
    return meta;
  }
  function fillHearts() {
    var meta = loadHearts();
    meta.hearts = HEARTS_MAX;
    meta.lastHeartAt = Date.now();
    writeMetaRaw(meta);
    return meta;
  }
  function deductHeart() {
    var meta = loadHearts();
    if (hasUnlimitedHearts(meta)) return meta;
    if (meta.hearts >= HEARTS_MAX) meta.lastHeartAt = Date.now();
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
  function heartPillText(meta) {
    meta = meta || loadHearts();
    if (hasUnlimitedHearts(meta)) return '💖 ∞ ' + mmss(meta.unlimitedHeartsUntil - Date.now());
    if (meta.hearts >= HEARTS_MAX) return '❤️ ' + meta.hearts;
    return '❤️ ' + meta.hearts + ' · ' + mmss(nextHeartMs(meta));
  }
  function streakUnlimitedMinutes(streak) {
    if (streak === 5) return 15;
    if (streak >= 15 && (streak - 15) % 10 === 0) return 30;
    return 0;
  }
  function noteWinStreakHearts(streak) {
    streak = Math.floor(Number(streak) || 0);
    var meta = loadHearts();
    var claimed = Math.floor(Number(meta.heartStreakClaimed) || 0);
    if (streak < claimed) claimed = 0;
    var mins = streakUnlimitedMinutes(streak);
    if (!mins || streak <= claimed) {
      meta.heartStreakClaimed = Math.max(claimed, streak < 5 ? 0 : claimed);
      if (streak < 5) meta.heartStreakClaimed = 0;
      writeMetaRaw(meta);
      return 0;
    }
    meta.heartStreakClaimed = streak;
    var base = Math.max(Date.now(), meta.unlimitedHeartsUntil || 0);
    meta.unlimitedHeartsUntil = base + mins * 60 * 1000;
    writeMetaRaw(meta);
    return mins;
  }
  function noteStreakBroken() {
    var meta = readMetaRaw();
    meta.heartStreakClaimed = 0;
    writeMetaRaw(meta);
  }
  function rewardedAd(opts) {
    opts = opts || {};
    if (adRemaining() <= 0) {
      if (opts.onCapped) opts.onCapped();
      else if (opts.onUnavailable) opts.onUnavailable();
      return false;
    }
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
    var btn = document.getElementById('ham-heart-btn');
    if (!btn) return;
    var meta = loadHearts();
    var unlimited = hasUnlimitedHearts(meta);
    btn.classList.toggle('is-unlimited', unlimited);
    var label = btn.querySelector('span');
    if (label) label.textContent = heartPillText(meta);
    btn.setAttribute('aria-label', t('heartsTitle'));
  }

  function openHeartModal(opts) {
    opts = opts || {};
    var meta = loadHearts();
    var unlimited = hasUnlimitedHearts(meta);
    var status = unlimited
      ? ('💖 ∞ ' + mmss(meta.unlimitedHeartsUntil - Date.now()))
      : (meta.hearts + '/5' + (meta.hearts < HEARTS_MAX ? ' · ' + mmss(nextHeartMs(meta)) : ''));
    var left = adRemaining();
    var html = '<div class="ham-heart-modal">' +
      '<div class="ham-heart-hero"><span class="ham-heart-big" aria-hidden="true">' + (unlimited ? '💖' : '❤️') + '<b>' + (unlimited ? '∞' : meta.hearts) + '</b></span>' +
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
        if (opts.afterRefill) opts.afterRefill();
        else openHeartModal(opts);
      } },
      { label: left > 0 ? (t('heartAd') + ' · ' + t('adToday', { n: left })) : t('adCapDone'), disabled: left <= 0, onClick: function () {
        if (adRemaining() <= 0) { openHeartModal(opts); return; }
        rewardedAd({
          placement: 'hamster-heart',
          onReward: function () {
            addHearts(1);
            paintHeartPill();
            openHeartModal(opts);
          },
          onDismiss: function () { openHeartModal(opts); },
          onUnavailable: function () { openHeartModal(opts); },
          onCapped: function () { openHeartModal(opts); }
        });
      } },
      { label: t('heartUnlimitedBuy'), onClick: function () {
        modal(t('heartUnlimitedTitle'), '<p>' + t('simNote') + '</p><p>' + t('heartUnlimitedDesc') + '</p>', [
          { label: t('simBuy') + ' · $0.99', primary: true, onClick: function () {
            grantUnlimitedMinutes(30);
            paintHeartPill();
            modal(t('heartUnlimitedTitle'), '<p>' + t('heartUnlimitedDone') + '</p>', [{ label: t('close'), primary: true, onClick: function () {
              if (opts.afterRefill && canPlayHearts()) opts.afterRefill();
              else openHeartModal(opts);
            } }]);
          } },
          { label: t('close'), onClick: function () { openHeartModal(opts); } }
        ]);
      } },
      { label: t('close'), onClick: function () { if (opts.onClose) opts.onClose(); else closeModal(); } }
    ];
    modal(opts.out ? t('heartsOut') : t('heartsTitle'), html, actions);
    var hh = document.querySelector('#ham-home-modal .ham-pop');
    if (hh) {
      hh.classList.add('is-hearts');
      var hb = hh.querySelectorAll('.ham-home-actions button');
      ['is-hcoin', 'is-had', 'is-hunl', 'is-hclose'].forEach(function (c, i) { if (hb[i]) hb[i].classList.add(c); });
    }
  }

  function guardPlay(startFn) {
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

  function renderHome(tab) {
    tab = tab || 'home';
    lobby = read();
    write(lobby);
    var ecoState = eco();
    var progress = saveProgress();
    var levelNo = progress.current || 1;
    var berry = Math.min(3, lobby.berries);
    app.innerHTML =
      '<div class="ham-home" id="ham-home">' +
        '<div class="ham-scene' + (lobby.decor >= 1 ? ' is-upgraded' : '') + '" id="ham-scene">' +
          '<img class="ham-scene-img" src="assets/home-base.webp" alt="">' +
          '<img class="ham-scene-img is-up" src="assets/home-upgraded.webp" alt="">' +
        '</div>' +
        '<div class="ham-home-top">' +
          '<button type="button" class="ham-avatar" id="ham-profile" aria-label="' + t('profile') + '"><img src="assets/avatar-hamster.webp" alt=""></button>' +
          '<div class="ham-status-row">' +
            '<button type="button" class="ham-coin" id="ham-coin-btn">' + icon('coin') + '<b id="ham-coin-n">' + ecoState.coins + '</b><span class="ham-plus" id="ham-coin-plus" aria-hidden="true">+</span></button>' +
            '<button type="button" class="ham-shield" id="ham-shield-btn">' + icon('heart') + '<span>' + (ecoState.winStreak || 0) + ' · ' + (ecoState.streakCharms || 0) + '</span></button>' +
            '<button type="button" class="ham-heart-pill" id="ham-heart-btn" aria-label="' + t('heartsTitle') + '"><span>' + heartPillText(loadHearts()) + '</span></button>' +
          '</div>' +
          '<button type="button" class="ham-gear" id="ham-settings" aria-label="' + t('settings') + '">' + icon('gear') + '</button>' +
        '</div>' +
        '<div class="ham-event">' +
          icon('acorn') +
          '<div><div class="ham-event-track"><i style="width:' + (berry / 3 * 100) + '%"></i><b>' + berry + '/3</b></div><small data-timer></small></div>' +
          '<button type="button" class="ham-claim" id="ham-berry-claim"' + (berry < 3 || lobby.berryClaimed ? ' disabled' : '') + '>' + icon('gift') + '</button>' +
        '</div>' +
        '<div class="ham-stage">' +
          '<div class="ham-side is-left">' +
            sideBtn('macaron', t('macaron'), icon('macaron')) +
            sideBtn('picnic', t('picnic'), icon('picnic')) +
            sideBtn('race', t('race'), icon('race')) +
            sideBtn('cup', t('cup'), icon('cup')) +
          '</div>' +
          '<div class="ham-side is-right">' +
            sideBtn('pass', t('pass'), icon('pass')) +
            sideBtn('noads', t('noads'), icon('noads')) +
            sideBtn('daily', t('daily'), icon('daily'), '!') +
            '<button type="button" class="ham-side-btn" id="ham-decor" data-open="decor">' + icon('decor') + '<span>' + t('decorate') + '</span><b class="ham-star-badge" id="ham-star-badge"><img class="ham-cheese" src="assets/icons/cheese.png" alt="">' + lobby.stars + '</b></button>' +
            sideBtn('bundle', t('bundle'), icon('bundle')) +
          '</div>' +
        '</div>' +
        '<div class="ham-start-wrap"><button type="button" class="ham-start" id="ham-start">' + t('start', { n: levelNo }) + '</button></div>' +
        '<nav class="ham-tabs">' +
          ['shop', 'ranks', 'home', 'squad'].map(function (id) {
            return '<button type="button" class="ham-tab' + (tab === id ? ' is-on' : '') + (id === 'home' ? ' is-home' : '') + '" data-tab="' + id + '" aria-label="' + t(id) + '">' + icon(id) + (id === 'home' ? '' : '<div>' + t(id) + '</div>') + '</button>';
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
    if (tab !== 'home') openTab(tab);
  }

  function paintTimers() {
    var text = leftText(lobby.eventEnds - Date.now());
    document.querySelectorAll('[data-timer]').forEach(function (node) { node.textContent = text; });
    paintHeartPill();
    var status = document.getElementById('ham-heart-status');
    if (status) {
      var meta = loadHearts();
      status.textContent = hasUnlimitedHearts(meta)
        ? ('💖 ∞ ' + mmss(meta.unlimitedHeartsUntil - Date.now()))
        : (meta.hearts + '/5' + (meta.hearts < HEARTS_MAX ? ' · ' + mmss(nextHeartMs(meta)) : ''));
    }
  }

  function bindHome() {
    document.getElementById('ham-profile').onclick = openProfile;
    document.getElementById('ham-coin-btn').onclick = function () { openTab('shop'); };
    document.getElementById('ham-shield-btn').onclick = function () { openFeature('macaron'); };
    var heartBtn = document.getElementById('ham-heart-btn');
    if (heartBtn) heartBtn.onclick = function () { openHeartModal(); };
    paintHeartPill();
    document.getElementById('ham-settings').onclick = openSettings;
    document.getElementById('ham-start').onclick = function () {
      var progress = saveProgress();
      guardPlay(function () {
        if (root.HamsterPlay) root.HamsterPlay.start(Math.max(0, (progress.current || 1) - 1));
      });
    };
    document.getElementById('ham-berry-claim').onclick = function () {
      if (lobby.berries < 3 || lobby.berryClaimed) return;
      lobby.berryClaimed = true;
      write(lobby);
      if (root.Economy) Economy.grantBonus(30);
      renderHome('home');
    };
    document.getElementById('ham-decor').onclick = function () { decorate(); };
    document.querySelectorAll('[data-open]').forEach(function (btn) {
      if (btn.id === 'ham-decor') return;
      btn.onclick = function () { openFeature(btn.getAttribute('data-open')); };
    });
    document.querySelectorAll('[data-tab]').forEach(function (btn) {
      btn.onclick = function () { openTab(btn.getAttribute('data-tab')); };
    });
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
    var html = '<p>' + t('nick') + '</p><input id="ham-nick" maxlength="12" value="' + lobby.nick.replace(/"/g, '') + '"><div class="ham-avatars">';
    for (var i = 0; i < 6; i++) html += '<button type="button" class="ham-pick' + (lobby.avatar === i ? ' is-on' : '') + '" data-avatar="' + i + '">' + hamsterSvg(i) + '</button>';
    html += '</div>';
    modal(t('profile'), html, [
      { label: t('save'), primary: true, onClick: function () {
        var input = document.getElementById('ham-nick');
        lobby.nick = (input && input.value.trim()) || lobby.nick;
        write(lobby);
        renderHome('home');
      } },
      { label: t('close'), onClick: closeModal }
    ]);
    document.querySelectorAll('[data-avatar]').forEach(function (btn) {
      btn.onclick = function () {
        lobby.avatar = +btn.getAttribute('data-avatar');
        write(lobby);
        openProfile();
      };
    });
  }

  function openSettings() {
    function sw(on) { return '<i class="ham-switch' + (on ? ' is-on' : '') + '" aria-hidden="true"><b></b></i>'; }
    var cur = lang();
    var langs = [['zh-TW', '繁中'], ['zh-CN', '简中'], ['en', 'EN'], ['ja', '日本語'], ['ko', '한국어']];
    var html = '<div class="ham-set-list">' +
      '<div class="ham-set-profile"><img src="assets/avatar-hamster.webp" alt=""><b>' + lobby.nick + '</b></div>' +
      '<button type="button" class="ham-set-row" data-set="sound"><span class="ham-set-ico">🔊</span><b>' + t('soundLabel') + '</b>' + sw(soundOn()) + '</button>' +
      '<button type="button" class="ham-set-row" data-set="vibrate"><span class="ham-set-ico">📳</span><b>' + t('vibrateLabel') + '</b>' + sw(vibrateOn()) + '</button>' +
      '<button type="button" class="ham-set-row" data-set="noads"><span class="ham-set-ico">🚫</span><b>' + t('noAdsLabel') + '</b>' + sw(noAdsOn()) + '</button>' +
      '<div class="ham-set-row is-lang"><span class="ham-set-ico">🌐</span><b>' + t('langLabel2') + '</b><div class="ham-lang-pills">' +
        langs.map(function (l) { return '<button type="button" class="ham-lang-pill' + (cur === l[0] ? ' is-on' : '') + '" data-lang="' + l[0] + '">' + l[1] + '</button>'; }).join('') +
      '</div></div>' +
      '<button type="button" class="ham-set-row is-link" data-set="catalog"><span class="ham-set-ico">🏠</span><b>' + t('catalog') + '</b><em>›</em></button>' +
      '</div>';
    modal(t('settings'), html, [{ label: t('close'), primary: true, onClick: closeModal }]);
    var host = document.getElementById('ham-home-modal');
    host.querySelectorAll('[data-set]').forEach(function (btn) {
      btn.onclick = function () {
        var k = btn.getAttribute('data-set');
        if (k === 'sound') { if (root.Feel) Feel.toggle('sound'); openSettings(); }
        else if (k === 'vibrate') { if (root.Feel) Feel.toggle('vibrate'); if (vibrateOn()) try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} openSettings(); }
        else if (k === 'noads') { try { localStorage.setItem(noAdsKey(), noAdsOn() ? '0' : '1'); } catch (e) {} openSettings(); }
        else if (k === 'catalog') location.href = '../../index.html';
      };
    });
    host.querySelectorAll('[data-lang]').forEach(function (btn) {
      btn.onclick = function () {
        if (I18n && I18n.set) I18n.set(btn.getAttribute('data-lang'));
        renderHome('home');
        openSettings();
      };
    });
  }

  function openTab(tab) {
    if (tab === 'home') { renderHome('home'); return; }
    document.querySelectorAll('.ham-tab').forEach(function (btn) { btn.classList.toggle('is-on', btn.getAttribute('data-tab') === tab); });
    if (tab === 'shop') openShop();
    if (tab === 'ranks') openRanks();
    if (tab === 'squad') openSquad();
    if (tab === 'album') openAlbum();
  }

  function packCard(id, title, desc, owned) {
    return '<div class="ham-pack"><b>' + title + '</b><p>' + desc + '</p><button type="button" class="ham-pick" data-pack="' + id + '"' + (owned ? ' disabled' : '') + '>' + (owned ? t('packOwned') : t('simBuy')) + '</button></div>';
  }
  function grantPackBoosts(counts) {
    Object.keys(counts).forEach(function (id) { addBoost(id, counts[id]); });
  }
  function buySimPack(id) {
    if (id === 'ads' && (lobby.adsPackOwned || noAdsOn())) { modal(t('shopTitle'), '<p>' + t('packOwned') + '</p>', [{ label: t('close'), primary: true, onClick: openShop }]); return; }
    if (id === 'starter' && lobby.starterBought) { modal(t('shopTitle'), '<p>' + t('packOnce') + '</p>', [{ label: t('close'), primary: true, onClick: openShop }]); return; }
    if (id === 'unlimited') {
      modal(t('heartUnlimitedTitle'), '<p>' + t('simNote') + '</p><p>' + t('heartUnlimitedDesc') + '</p>', [
        { label: t('simBuy') + ' · $0.99', primary: true, onClick: function () {
          grantUnlimitedMinutes(30);
          modal(t('heartUnlimitedTitle'), '<p>' + t('heartUnlimitedDone') + '</p>', [{ label: t('close'), primary: true, onClick: openShop }]);
        } },
        { label: t('close'), onClick: openShop }
      ]);
      return;
    }
    if (id === 'piggy') {
      var saved = lobby.piggyCoins || 0;
      if (saved < 120) { modal(t('shopTitle'), '<p>' + t('piggyNeed') + '</p>', [{ label: t('close'), primary: true, onClick: openShop }]); return; }
      modal(t('piggyTitle'), '<p>' + t('simNote') + '</p><p>' + t('piggyDesc', { n: saved }) + '</p>', [
        { label: t('simBuy'), primary: true, onClick: function () {
          if (root.Economy) Economy.grantBonus(saved);
          lobby.piggyCoins = 0;
          write(lobby);
          modal(t('piggyTitle'), '<p>' + t('piggyDone', { n: saved }) + '</p>', [{ label: t('close'), primary: true, onClick: openShop }]);
        } },
        { label: t('close'), onClick: openShop }
      ]);
      return;
    }
    modal(t('shopTitle'), '<p>' + t('simNote') + '</p>', [
      { label: t('simBuy'), primary: true, onClick: function () {
        if (id === 'ads') {
          lobby.adsPackOwned = true;
          try { localStorage.setItem(noAdsKey(), '1'); } catch (e) {}
        } else if (id === 'starter') {
          lobby.starterBought = true;
          if (root.Economy) Economy.grantBonus(500);
          grantPackBoosts({ slot: 2, shuffle: 2, ret: 2, vac: 2 });
        } else if (id === 'small') {
          if (root.Economy) Economy.grantBonus(300);
          grantPackBoosts({ slot: 1, shuffle: 1, ret: 1 });
        } else if (id === 'big') {
          if (root.Economy) Economy.grantBonus(900);
          grantPackBoosts({ slot: 3, shuffle: 3, ret: 3, vac: 3 });
        }
        write(lobby);
        modal(t('shopTitle'), '<p>' + t('simDone') + '</p>', [{ label: t('close'), primary: true, onClick: openShop }]);
      } },
      { label: t('close'), onClick: openShop }
    ]);
  }
  function openShop() {
    var prices = (root.ECONOMY_CONFIG && ECONOMY_CONFIG.prices) || {};
    var pSlot = prices.hamsterSlot || 170, pShuffle = prices.hamsterShuffle || 140, pRet = prices.hamsterReturn || 110, pVac = prices.hamsterVacuum || 200;
    var saved = Math.min(300, lobby.piggyCoins || 0);
    var adsOwned = lobby.adsPackOwned || noAdsOn();
    var left = adRemaining();
    function priceOf(desc) { var m = String(desc).match(/\$[\d.]+/); return m ? m[0] : ''; }
    function cleanDesc(desc) { return String(desc).replace(/^\$[\d.]+\s*·\s*/, ''); }
    function pack(id, tone, badge, ico, title, desc, price, owned) {
      return '<div class="ham-pack2 ' + tone + '">' +
        (badge ? '<span class="ham-pack-badge">' + badge + '</span>' : '') +
        '<div class="ham-pack-ico" aria-hidden="true">' + ico + '</div>' +
        '<div class="ham-pack-info"><b>' + title + '</b><p>' + cleanDesc(desc) + '</p></div>' +
        '<button type="button" class="ham-price-btn" data-pack="' + id + '"' + (owned ? ' disabled' : '') + '>' + (owned ? t('packOwned') : price) + '</button>' +
      '</div>';
    }
    function tool(id, file, name, cost) {
      return '<div class="ham-tool-card is-' + id + '">' +
        '<div class="ham-tool-ico"><img src="assets/boosters/' + file + '.png" alt=""></div>' +
        '<b>' + name + '</b>' +
        '<button type="button" class="ham-tool-buy" data-tool="' + id + '" data-cost="' + cost + '">🪙 ' + cost + '</button>' +
        '<button type="button" class="ham-tool-ad" data-tool-ad="' + id + '"' + (left > 0 ? '' : ' disabled') + '>🎬 ' + (left > 0 ? t('adToday', { n: left }) : '0/3') + '</button>' +
      '</div>';
    }
    var html = '<div class="ham-shop">' +
      '<div class="ham-shop-coins"><span>🪙 ' + t('coins') + '</span><b>' + eco().coins + '</b></div>' +
      '<div class="ham-piggy-hero">' +
        '<span class="ham-piggy-spark" aria-hidden="true">✨</span>' +
        '<div class="ham-piggy-ico" aria-hidden="true">🐷</div>' +
        '<div class="ham-piggy-info"><b>' + t('piggyTitle') + '</b>' +
          '<div class="ham-piggy-bar"><i style="width:' + Math.round(saved / 300 * 100) + '%"></i><span>' + saved + ' / 300 ' + t('coins') + '</span></div>' +
        '</div>' +
        '<button type="button" class="ham-piggy-break" data-pack="piggy">🔨 $0.99</button>' +
      '</div>' +
      pack('starter', 'is-violet', '★ ' + t('bestValue'), '🎁', t('packStart'), t('packStartDesc'), priceOf(t('packStartDesc')) || '$0.99', !!lobby.starterBought) +
      pack('unlimited', 'is-rose', t('hot'), '💖', t('heartUnlimitedTitle'), t('heartShopDesc'), '$0.99', false) +
      pack('ads', 'is-sky', '', '🚫', t('packAds'), t('packAdsDesc'), priceOf(t('packAdsDesc')) || '$2.99', adsOwned) +
      pack('small', 'is-amber', '', '🧺', t('packSmall'), t('packSmallDesc'), priceOf(t('packSmallDesc')) || '$1.99', false) +
      pack('big', 'is-violet', '★ ' + t('bestValue'), '👑', t('packBig'), t('packBigDesc'), priceOf(t('packBigDesc')) || '$4.99', false) +
      '<div class="ham-tool-grid">' +
        tool('slot', 'slot', t('slotName'), pSlot) +
        tool('shuffle', 'shuffle', t('shuffleName'), pShuffle) +
        tool('ret', 'pickup', t('pickupName'), pRet) +
        tool('vac', 'vacuum', t('vacuumName'), pVac) +
      '</div>' +
      '<button type="button" class="ham-free-gift" id="ham-free-gift">🎁 ' + t('free') + ' +20 ' + t('coins') + '</button>' +
      '<p class="ham-sim-note">' + t('simNote') + '</p>' +
      '</div>';
    modal(t('shopTitle'), html, [
      { label: t('close'), onClick: function () { renderHome('home'); } }
    ]);
    document.querySelectorAll('[data-pack]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.disabled) return;
        buySimPack(btn.getAttribute('data-pack'));
      });
    });
    document.querySelectorAll('[data-tool]').forEach(function (btn) {
      btn.addEventListener('click', function () { buyTool(btn.getAttribute('data-tool'), +btn.getAttribute('data-cost')); });
    });
    document.querySelectorAll('[data-tool-ad]').forEach(function (btn) {
      btn.addEventListener('click', function () { if (!btn.disabled) watchBoostAd(btn.getAttribute('data-tool-ad')); });
    });
    var fg = document.getElementById('ham-free-gift');
    if (fg) fg.onclick = function () {
      if (lobby.freeGiftDay === todayKey()) { modal(t('shopTitle'), '<p>' + t('giftDone') + '</p>', [{ label: t('close'), primary: true, onClick: openShop }]); return; }
      lobby.freeGiftDay = todayKey();
      write(lobby);
      if (root.Economy) Economy.grantBonus(20);
      openShop();
    };
  }
  function addBoost(id, n) {
    var progress = saveProgress();
    progress.boostInv = progress.boostInv || { slot: 0, shuffle: 0, ret: 0, vac: 0 };
    progress.boostInv[id] = (progress.boostInv[id] || 0) + (n || 1);
    if (root.Progress) Progress.save('hamster', progress);
    writeMeta(progress);
  }
  function buyTool(id, cost) {
    if (!root.Economy || !Economy.canSpend(cost)) { modal(t('shopTitle'), '<p>' + t('coins') + '</p>'); return; }
    Economy.spend(cost);
    addBoost(id, 1);
    modal(t('shopTitle'), '<p>' + t('bought') + '</p>', [{ label: t('close'), primary: true, onClick: function () { renderHome('shop'); } }]);
  }
  function watchBoostAd(id) {
    if (adRemaining() <= 0) {
      modal(t('shopTitle'), '<p>' + t('adCapDone') + '</p>', [{ label: t('close'), primary: true, onClick: openShop }]);
      return;
    }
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

  function openRanks() {
    var stars = (lobby.seasonPoints || 0) + Object.keys(saveProgress().done || {}).length * 20 + lobby.decor * 10;
    var rows = [
      ['Mochi', stars + 65, 12],
      [lobby.nick, stars, (root.Economy && Economy.getState().winStreak) || 0],
      ['Butter', Math.max(0, stars - 30), 4],
      ['Nori', Math.max(0, stars - 55), 2]
    ].sort(function (a, b) { return b[1] - a[1]; });
    var medals = ['👑', '2', '3', '4'];
    var html = '<div class="ham-rank-list">' + rows.map(function (row, i) {
      var me = row[0] === lobby.nick;
      var tier = i === 0 ? ' is-gold' : i === 1 ? ' is-silver' : i === 2 ? ' is-bronze' : '';
      return '<div class="ham-rank-row' + tier + (me ? ' is-me' : '') + '">' +
        '<span class="ham-rank-medal">' + medals[i] + '</span>' +
        '<span class="ham-rank-ava"><img src="assets/avatar-hamster.webp" alt=""></span>' +
        '<b class="ham-rank-name">' + String(row[0]).replace(/</g, '&lt;') + (me ? ' <small>' + t('you') + '</small>' : '') + '</b>' +
        (row[2] >= 2 ? '<span class="ham-rank-streak">🔥' + row[2] + '</span>' : '') +
        '<em class="ham-rank-score">' + row[1] + ' ' + t('rankPts') + '</em>' +
      '</div>';
    }).join('') + '</div>';
    modal(t('ranksTitle'), html, [
      { label: t('close'), primary: true, onClick: function () { renderHome('home'); } }
    ]);
  }

  function openSquad() {
    var teams = [
      ['Mochi', '🐹', 24, 'is-pink'],
      ['Butter', '🥐', 18, 'is-gold'],
      ['Nori', '🍙', 31, 'is-green']
    ];
    var html = '<div class="ham-squad">' +
      '<div class="ham-squad-hero"><span class="ham-squad-crest">🛡️</span><div><b>' + t('squadTitle') + '</b><span>' + t('members', { n: 12 }) + '</span></div><em class="ham-squad-hearts">♥ ' + lobby.squadHearts + '</em></div>' +
      teams.map(function (tm) {
        return '<div class="ham-squad-card ' + tm[3] + '"><span class="ham-squad-badge">' + tm[1] + '</span>' +
          '<div class="ham-squad-info"><b>' + tm[0] + '</b><span class="ham-squad-count">👥 ' + t('members', { n: tm[2] }) + '</span></div>' +
          '<button type="button" class="ham-squad-join" data-squad-join>' + t('joinTeam') + '</button>' +
          '<button type="button" class="ham-squad-chat" data-squad-chat>💬</button>' +
        '</div>';
      }).join('') +
      '</div>';
    modal(t('squadTitle'), html, [
      { label: t('claim') + ' ♥', primary: true, onClick: function () {
        lobby.squadHearts += 1;
        write(lobby);
        if (root.Economy) Economy.grantBonus(8);
        openSquad();
      } },
      { label: t('close'), onClick: function () { renderHome('home'); } }
    ]);
    var host = document.getElementById('ham-home-modal');
    host.querySelectorAll('[data-squad-join]').forEach(function (btn) {
      btn.onclick = function () {
        lobby.squadHearts += 1;
        write(lobby);
        if (root.Economy) Economy.grantBonus(8);
        openSquad();
      };
    });
    host.querySelectorAll('[data-squad-chat]').forEach(function (btn) {
      btn.onclick = function () { btn.classList.add('is-on'); btn.textContent = '💬 ✓'; };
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

  function openFeature(id) {
    if (id === 'decor') {
      var names = [t('stage1'), t('stage2'), t('stage3'), t('stage4'), t('stage5'), t('stage6')];
      modal(t('decorTitle'), '<p>' + t('stars') + ' ' + lobby.stars + ' · ' + lobby.decor + '/6</p>' + names.map(function (name, i) {
        return '<p>' + (i < lobby.decor ? '✓ ' : '') + name + '</p>';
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
      modal(t('noadsTitle'), '<p>' + (noAdsOn() ? t('noAdsOn') : t('noAdsOff')) + '</p>', [
        { label: noAdsOn() ? t('noAdsOff') : t('noAdsOn'), primary: true, onClick: function () {
          try { localStorage.setItem(noAdsKey(), noAdsOn() ? '0' : '1'); } catch (e) {}
          openFeature('noads');
        } },
        { label: t('close'), onClick: closeModal }
      ]);
      return;
    }
    if (id === 'bundle') {
      modal(t('bundleTitle'), '<p>NT$30 · ' + t('free') + '</p><p>+15 ' + t('coins') + '</p>', [
        { label: t('free'), primary: true, onClick: function () {
          if (lobby.bundleDay === todayKey()) { modal(t('bundleTitle'), '<p>' + t('giftDone') + '</p>'); return; }
          lobby.bundleDay = todayKey();
          write(lobby);
          if (root.Economy) Economy.grantBonus(15);
          openFeature('bundle');
        } },
        { label: t('close'), onClick: closeModal }
      ]);
      return;
    }
    if (id === 'macaron') {
      var streak = eco().winStreak || 0;
      modal(t('macaronTitle'), '<p>' + t('streak') + ' ' + streak + '</p><p>1 / 3 / 5</p>', [{ label: t('close'), primary: true, onClick: closeModal }]);
      return;
    }
    if (id === 'picnic') {
      modal(t('picnicTitle'), '<p>' + Math.min(5, lobby.picnic) + '/5</p><p>+25 ' + t('coins') + '</p>', [
        { label: t('claim'), primary: true, onClick: function () {
          if (lobby.picnic >= 5 && !lobby.picnicClaimed) {
            lobby.picnicClaimed = true;
            write(lobby);
            if (root.Economy) Economy.grantBonus(25);
          }
          openFeature('picnic');
        } },
        { label: t('close'), onClick: closeModal }
      ]);
      return;
    }
    if (id === 'race') {
      var racers = [['You', lobby.race], ['Mochi', 2], ['Butter', 1], ['Nori', 3], ['Puff', 0]].sort(function (a, b) { return b[1] - a[1]; });
      modal(t('raceTitle'), racers.map(function (row, i) { return '<p>' + (i + 1) + '. ' + row[0] + ' · ' + row[1] + '</p>'; }).join('') + '<p>+40 ' + t('coins') + '</p>', [
        { label: t('claim'), primary: true, onClick: function () {
          if (!lobby.raceClaimed && lobby.race >= 3) {
            lobby.raceClaimed = true;
            write(lobby);
            if (root.Economy) Economy.grantBonus(40);
          }
          openFeature('race');
        } },
        { label: t('close'), onClick: closeModal }
      ]);
      return;
    }
    if (id === 'cup') {
      modal(t('cupTitle'), '<p>' + lobby.nick + ' · ' + lobby.cup + '</p><p>Mochi · ' + (lobby.cup + 2) + '</p><p>Butter · ' + Math.max(0, lobby.cup - 1) + '</p>', [
        { label: t('close'), primary: true, onClick: closeModal }
      ]);
      return;
    }
    if (id === 'pass') {
      modal(t('passTitle'), '<p>' + lobby.pass + '/10</p><p>+12 ' + t('coins') + '</p>', [
        { label: t('claim'), primary: true, onClick: function () {
          if (lobby.pass >= 1 && !lobby.passClaimed.free) {
            lobby.passClaimed.free = true;
            write(lobby);
            if (root.Economy) Economy.grantBonus(12);
          }
          openFeature('pass');
        } },
        { label: t('close'), onClick: closeModal }
      ]);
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
    app.innerHTML =
      '<div class="ham-splash" id="ham-splash">' +
        '<div class="ham-logo"><img src="' + logoSrc() + '" alt="' + t('logo') + '"></div>' +
        '<div class="ham-load"><div class="ham-load-track"><div class="ham-load-bar" id="ham-load-bar"></div><span id="ham-load-pct">0%</span></div></div>' +
      '</div>';
    var bar = document.getElementById('ham-load-bar');
    var pct = document.getElementById('ham-load-pct');
    var start = Date.now();
    var dur = 1050;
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

  function notePlayDrop() {
    lobby.playsCount = (lobby.playsCount || 0) + 1;
    if (lobby.playsCount % 7 === 0) {
      var pool = ['slot', 'shuffle', 'ret', 'vac'];
      addBoost(pool[Math.floor(Math.random() * pool.length)], 1);
    }
  }

  function noteClear(stars) {
    lobby = read();
    lobby.piggyCoins = Math.min(300, (lobby.piggyCoins || 0) + 15);
    notePlayDrop();
    lobby.stars += Math.max(1, stars || 1);
    lobby.berries = Math.min(3, lobby.berries + 1);
    lobby.picnic = Math.min(5, lobby.picnic + 1);
    lobby.race += 1;
    lobby.cup += stars || 1;
    lobby.pass = Math.min(10, lobby.pass + 1);
    write(lobby);
  }

  function boot(screen) {
    document.body.classList.add('ham-page');
    if (screen === 'home') renderHome('home');
    else showSplash(screen === 'splash');
    clearInterval(tickTimer);
    tickTimer = setInterval(paintTimers, 1000);
  }

  root.HamsterLobby = {
    boot: boot,
    showHome: function () { renderHome('home'); },
    noteClear: noteClear,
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
    notePlayDrop();
      write(lobby);
    },
    read: read,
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
      guardPlay: guardPlay,
      touch: touchActive,
      text: function (key, vars) { return t(key, vars); },
      pillText: heartPillText
    }
  };
  if (I18n) I18n.onChange(function () {
    if (document.getElementById('ham-home')) renderHome('home');
  });
})(window);
