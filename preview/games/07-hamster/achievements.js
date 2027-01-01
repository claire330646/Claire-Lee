/* ===== Achievements (achievements branch, 2027-01-01) =====
 * 倉鼠美食家成就系統：58 項、9 類、138 階。清單與獎勵照陪跑經理 REPORT.md（achievements-research/REPORT.md）。
 * - 獨立存檔 puzzle10:hamster-achievements-v1，不動 shared/。
 * - 達成不自動發獎；玩家在成就頁按「領取」才發，金幣走 Economy.grantBonus（不經 grantLevel，不受過關扣回影響）。
 * - 先寫 claimed 再發獎，防止重複領。
 * 掛點（game.js / lobby.js 內以 "achievements-hook" 標記）：
 *   HamsterAchievements.win(info) / lose() / boost(id) / event(name, data) / sample(state) / resetRun() / homeShown()
 */
(function (root) {
  'use strict';
  var KEY = 'puzzle10:hamster-achievements-v1';
  var LOBBY_KEY = 'puzzle10:hamster-lobby';
  var META_KEY = 'puzzle10:hamster-meta';

  function L5(tw, cn, en, ja, ko) { return { 'zh-TW': tw, 'zh-CN': cn, en: en, ja: ja, ko: ko }; }
  function lang() {
    var cur = root.I18n && root.I18n.lang ? root.I18n.lang() : 'zh-TW';
    return cur === 'en' || cur === 'zh-CN' || cur === 'ja' || cur === 'ko' ? cur : 'zh-TW';
  }
  function T(o) { return (o && (o[lang()] || o['zh-TW'])) || ''; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function readJson(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v && typeof v === 'object' ? v : d; } catch (e) { return d; } }
  function writeJson(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }

  var UI = {
    title: L5('成就', '成就', 'Achievements', '実績', '업적'),
    page: L5('第 {n} 頁', '第 {n} 页', 'Page {n}', '{n}ページ', '{n}쪽'),
    done: L5('已完成 {a} / {b}', '已完成 {a} / {b}', 'Done {a} / {b}', '達成 {a} / {b}', '완료 {a} / {b}'),
    claim: L5('領取', '领取', 'Claim', '受取', '받기'),
    claimed: L5('已領取', '已领取', 'Claimed', '受取済', '받음'),
    locked: L5('進行中', '进行中', 'In progress', '挑戦中', '진행 중'),
    tier: L5('第 {n} 階', '第 {n} 阶', 'Tier {n}', 'ランク{n}', '{n}단계'),
    close: L5('關閉', '关闭', 'Close', '閉じる', '닫기'),
    unlocked: L5('成就達成', '成就达成', 'Achievement!', '実績達成', '업적 달성'),
    got: L5('領到了！', '领到了！', 'Claimed!', '受け取りました！', '받았어요!'),
    badgeOnly: L5('紀念徽章', '纪念徽章', 'Badge', '記念バッジ', '기념 배지'),
    coins: L5('金幣', '金币', 'coins', 'コイン', '코인'),
    mins: L5('分無限愛心', '分钟无限爱心', 'min ∞ hearts', '分無限ハート', '분 무한 하트'),
    entry: L5('成就', '成就', 'Achievements', '実績', '업적'),
    next: L5('下一頁', '下一页', 'Next', '次へ', '다음'),
    prev: L5('上一頁', '上一页', 'Back', '前へ', '이전')
  };
  var BOOST_NAME = {
    slot: L5('擴充槽', '扩充槽', 'Extra Slot', '枠追加', '칸 추가'),
    shuffle: L5('洗牌', '洗牌', 'Shuffle', 'シャッフル', '섞기'),
    ret: L5('撿回', '捡回', 'Take Back', '戻す', '되돌리기'),
    vac: L5('吸塵器', '吸尘器', 'Vacuum', 'そうじき', '청소기')
  };
  var CATS = [
    { id: 'progress', page: 1, name: L5('過關旅程', '过关旅程', 'Journey', 'クリアの旅', '클리어 여정') },
    { id: 'challenge', page: 1, name: L5('難關挑戰', '难关挑战', 'Challenges', '難関挑戦', '난관 도전') },
    { id: 'streak', page: 1, name: L5('連勝實力', '连胜实力', 'Streaks', '連勝', '연승') },
    { id: 'daily', page: 1, name: L5('每日寶箱', '每日宝箱', 'Daily', 'デイリー', '데일리') },
    { id: 'collection', page: 1, name: L5('收藏裝扮', '收藏装扮', 'Collection', 'コレクション', '컬렉션') },
    { id: 'social', page: 2, name: L5('好友小隊', '好友小队', 'Friends', 'フレンド', '친구·팀') },
    { id: 'race', page: 2, name: L5('比賽', '比赛', 'Race', 'レース', '레이스') },
    { id: 'boost', page: 2, name: L5('道具使用', '道具使用', 'Boosters', 'アイテム', '아이템') },
    { id: 'memory', page: 2, name: L5('每月紀念', '每月纪念', 'Memories', '記念', '기념') }
  ];

  // 獎勵：c=金幣, b=[道具, 數量], m=無限愛心分鐘, badge=只給徽章
  function C(n) { return { c: n }; }
  var D1 = C(1); // 第 1 天就能拿到的第 1 階：1 金幣（REPORT 4.3 提案，派工指示採用）
  var MONTH_NAMES = [
    L5('一月煙火紀念', '一月烟花纪念', 'Jan Fireworks', '1月花火記念', '1월 불꽃 기념'),
    L5('二月年糕紀念', '二月年糕纪念', 'Feb Rice Cake', '2月お餅記念', '2월 떡 기념'),
    L5('三月野餐紀念', '三月野餐纪念', 'March Picnic', '3月ピクニック', '3월 소풍 기념'),
    L5('四月彩蛋紀念', '四月彩蛋纪念', 'April Eggs', '4月エッグ記念', '4월 달걀 기념'),
    L5('五月草莓紀念', '五月草莓纪念', 'May Strawberry', '5月いちご記念', '5월 딸기 기념'),
    L5('六月聖代紀念', '六月圣代纪念', 'June Sundae', '6月サンデー', '6월 선데 기념'),
    L5('七月海邊紀念', '七月海边纪念', 'July Beach', '7月ビーチ記念', '7월 해변 기념'),
    L5('八月祭典紀念', '八月祭典纪念', 'August Festival', '8月お祭り記念', '8월 축제 기념'),
    L5('九月月餅紀念', '九月月饼纪念', 'Sep Mooncake', '9月お月見記念', '9월 월병 기념'),
    L5('十月南瓜紀念', '十月南瓜纪念', 'October Pumpkin', '10月かぼちゃ', '10월 호박'),
    L5('十一月楓葉紀念', '十一月枫叶纪念', 'November Maple', '11月もみじ記念', '11월 단풍'),
    L5('十二月薑餅紀念', '十二月姜饼纪念', 'Dec Gingerbread', '12月菓子記念', '12월 쿠키')
  ];
  var MONTH_DESC = [
    L5('1月玩過 1 關', '1月玩过 1 关', 'Play a level in January', '1月に1ステージ遊ぶ', '1월에 1판 플레이'),
    L5('2月玩過 1 關', '2月玩过 1 关', 'Play a level in February', '2月に1ステージ遊ぶ', '2월에 1판 플레이'),
    L5('3月玩過 1 關', '3月玩过 1 关', 'Play a level in March', '3月に1ステージ遊ぶ', '3월에 1판 플레이'),
    L5('4月玩過 1 關', '4月玩过 1 关', 'Play a level in April', '4月に1ステージ遊ぶ', '4월에 1판 플레이'),
    L5('5月玩過 1 關', '5月玩过 1 关', 'Play a level in May', '5月に1ステージ遊ぶ', '5월에 1판 플레이'),
    L5('6月玩過 1 關', '6月玩过 1 关', 'Play a level in June', '6月に1ステージ遊ぶ', '6월에 1판 플레이'),
    L5('7月玩過 1 關', '7月玩过 1 关', 'Play a level in July', '7月に1ステージ遊ぶ', '7월에 1판 플레이'),
    L5('8月玩過 1 關', '8月玩过 1 关', 'Play a level in August', '8月に1ステージ遊ぶ', '8월에 1판 플레이'),
    L5('9月玩過 1 關', '9月玩过 1 关', 'Play a level in September', '9月に1ステージ遊ぶ', '9월에 1판 플레이'),
    L5('10月玩過 1 關', '10月玩过 1 关', 'Play a level in October', '10月に1ステージ遊ぶ', '10월에 1판 플레이'),
    L5('11月玩過 1 關', '11月玩过 1 关', 'Play a level in November', '11月に1ステージ遊ぶ', '11월에 1판 플레이'),
    L5('12月玩過 1 關', '12月玩过 1 关', 'Play a level in December', '12月に1ステージ遊ぶ', '12월에 1판 플레이')
  ];

  var DEFS = [
    { id: 'prog_first', cat: 'progress', metric: 'firstClears', name: L5('第一口甜點', '第一口甜点', 'First Sweet Bite', 'はじめの一口', '첫 한 입'), desc: L5('通過第 1 關', '通过第 1 关', 'Clear level 1', 'ステージ1をクリア', '1스테이지 클리어'), tiers: [[1, D1]] },
    { id: 'prog_clear', cat: 'progress', metric: 'firstClears', name: L5('烘焙小學徒', '烘焙小学徒', 'Baker Trainee', '見習いパン職人', '베이킹 견습생'), desc: L5('首次過關 {n} 關', '首次过关 {n} 关', 'Clear {n} levels', '{n}ステージ初クリア', '{n}스테이지 첫 클리어'), tiers: [[10, D1], [50, C(4)], [150, C(6)]] },
    { id: 'prog_master', cat: 'progress', metric: 'firstClears', name: L5('甜點大廚', '甜点大厨', 'Dessert Chef', 'スイーツシェフ', '디저트 셰프'), desc: L5('首次過關 {n} 關', '首次过关 {n} 关', 'Clear {n} levels', '{n}ステージ初クリア', '{n}스테이지 첫 클리어'), tiers: [[300, C(2)], [600, C(4)], [1200, C(6)]] },
    { id: 'prog_endless', cat: 'progress', metric: 'endlessClears', name: L5('無盡小徑', '无尽小径', 'Endless Path', 'エンドレス小道', '끝없는 오솔길'), desc: L5('通過 {n} 個無盡關', '通过 {n} 个无尽关', 'Clear {n} endless levels', 'エンドレス{n}回クリア', '끝없는 판 {n}회 클리어'), tiers: [[1, C(2)], [100, C(4)], [600, { b: ['slot', 1] }]] },
    { id: 'prog_legend', cat: 'progress', metric: 'firstClears', name: L5('烘焙傳奇', '烘焙传奇', 'Baking Legend', 'ベーキング伝説', '베이킹 전설'), desc: L5('首次過關 {n} 關', '首次过关 {n} 关', 'Clear {n} levels', '{n}ステージ初クリア', '{n}스테이지 첫 클리어'), tiers: [[2000, C(2)], [3500, C(4)], [5000, C(6)]] },
    { id: 'prog_endless2', cat: 'progress', metric: 'endlessClears', name: L5('無盡遠征', '无尽远征', 'Endless Voyage', 'エンドレス遠征', '끝없는 원정'), desc: L5('通過 {n} 個無盡關', '通过 {n} 个无尽关', 'Clear {n} endless levels', 'エンドレス{n}回クリア', '끝없는 판 {n}회 클리어'), tiers: [[1500, C(2)], [3000, C(4)], [4500, C(6)]] },

    { id: 'chal_easy', cat: 'challenge', metric: 'easyClears', name: L5('爽關散步', '爽关散步', 'Breezy Stroll', 'らくらく散歩', '신나는 산책'), desc: L5('通過 {n} 個爽關', '通过 {n} 个爽关', 'Clear {n} breezy levels', 'らくらく{n}回クリア', '쉬운 판 {n}회 클리어'), tiers: [[3, D1], [20, C(4)], [80, C(6)]] },
    { id: 'chal_hard', cat: 'challenge', metric: 'hardClears', name: L5('困難不慌', '困难不慌', 'Hard? No Sweat', 'ハードも平気', '어려워도 괜찮아'), desc: L5('通過 {n} 個困難關', '通过 {n} 个困难关', 'Clear {n} hard levels', 'ハード{n}回クリア', '어려운 판 {n}회 클리어'), tiers: [[1, D1], [10, C(4)], [50, C(6)]] },
    { id: 'chal_super', cat: 'challenge', metric: 'superClears', name: L5('超級難突破', '超级难突破', 'Super Hard Hero', '超ハード突破', '슈퍼하드 돌파'), desc: L5('通過 {n} 個超級難關', '通过 {n} 个超级难关', 'Clear {n} super hard levels', '超ハード{n}回クリア', '슈퍼하드 {n}회 클리어'), tiers: [[1, C(2)], [5, C(4)], [25, { b: ['ret', 1] }]] },
    { id: 'chal_noboost', cat: 'challenge', metric: 'noBoostClears', name: L5('空手過關', '空手过关', 'Bare-Paw Clear', '手ぶらクリア', '맨손 클리어'), desc: L5('不用道具過關 {n} 次', '不用道具过关 {n} 次', 'Win {n} times, no boosters', 'アイテムなし{n}回', '아이템 없이 {n}회'), tiers: [[5, D1], [50, C(4)], [300, C(6)]] },
    { id: 'chal_run', cat: 'challenge', metric: 'noBoostRunBest', name: L5('一路空手', '一路空手', 'Bare-Paw Streak', 'ずっと手ぶら', '계속 맨손'), desc: L5('不用道具連過 {n} 關', '不用道具连过 {n} 关', '{n} wins in a row, no boosters', 'アイテムなし{n}連勝', '아이템 없이 {n}연승'), tiers: [[5, D1], [10, C(4)], [15, { m: 15 }]] },
    { id: 'chal_comeback', cat: 'challenge', metric: 'comebackWins', name: L5('最後一格翻盤', '最后一格翻盘', 'Last Slot Win', '残り1枠で逆転', '한 칸 역전'), desc: L5('只剩 1 格時過關 {n} 次', '只剩 1 格时过关 {n} 次', 'Win {n} times with 1 slot left', '残り1枠で{n}回クリア', '1칸 남기고 {n}회 클리어'), tiers: [[1, { m: 10 }], [5, C(4)], [20, C(6)]] },

    { id: 'str_three', cat: 'streak', metric: 'bestWinStreak', name: L5('連勝起步', '连胜起步', 'Streak Starter', '連勝スタート', '연승 시작'), desc: L5('連勝達到 3', '连胜达到 3', 'Reach a 3 win streak', '3連勝する', '3연승 달성'), tiers: [[3, D1]] },
    { id: 'str_best', cat: 'streak', metric: 'bestWinStreak', name: L5('最長連勝', '最长连胜', 'Longest Streak', '最長連勝', '최장 연승'), desc: L5('最高連勝 {n}', '最高连胜 {n}', 'Best win streak of {n}', '最高{n}連勝', '최고 {n}연승'), tiers: [[7, D1], [10, C(4)], [15, { m: 15 }]] },
    { id: 'str_seven', cat: 'streak', metric: 'streak7Count', name: L5('七連勝常客', '七连胜常客', 'Seven-Streak Fan', '7連勝の常連', '7연승 단골'), desc: L5('拿到 {n} 次 7 連勝', '拿到 {n} 次 7 连胜', 'Reach 7 wins {n} times', '7連勝を{n}回', '7연승 {n}회'), tiers: [[1, D1], [10, C(4)], [40, { b: ['shuffle', 1] }]] },
    { id: 'str_fourteen', cat: 'streak', metric: 'streak14Count', name: L5('十四連勝', '十四连胜', 'Fourteen Streak', '14連勝', '14연승'), desc: L5('拿到 {n} 次 14 連勝', '拿到 {n} 次 14 连胜', 'Reach 14 wins {n} times', '14連勝を{n}回', '14연승 {n}회'), tiers: [[1, D1], [2, C(4)], [3, { m: 15 }]] },
    { id: 'str_seven2', cat: 'streak', metric: 'streak7Count', name: L5('七連勝老手', '七连胜老手', 'Seven-Streak Pro', '7連勝の達人', '7연승 고수'), desc: L5('拿到 {n} 次 7 連勝', '拿到 {n} 次 7 连胜', 'Reach 7 wins {n} times', '7連勝を{n}回', '7연승 {n}회'), tiers: [[60, C(2)], [80, C(4)], [100, C(6)]] },

    { id: 'day_first', cat: 'daily', metric: 'playDays', name: L5('今天也來玩', '今天也来玩', 'Hello Again', '今日も遊ぼう', '오늘도 놀자'), desc: L5('第 1 天來玩', '第 1 天来玩', 'Play on your first day', '初めて遊びに来る', '처음 놀러 오기'), tiers: [[1, D1]] },
    { id: 'day_week', cat: 'daily', metric: 'playDays', name: L5('天天見面', '天天见面', 'See You Daily', '毎日会おう', '매일 만나요'), desc: L5('累積玩 {n} 天', '累积玩 {n} 天', 'Play on {n} days', '通算{n}日プレイ', '누적 {n}일 플레이'), tiers: [[3, C(2)], [7, C(4)], [14, C(6)]] },
    { id: 'day_month', cat: 'daily', metric: 'playDays', name: L5('月月報到', '月月报到', 'Monthly Regular', '毎月のごあいさつ', '매달 출석'), desc: L5('累積玩 {n} 天', '累积玩 {n} 天', 'Play on {n} days', '通算{n}日プレイ', '누적 {n}일 플레이'), tiers: [[30, C(2)], [90, C(4)], [180, { m: 15 }]] },
    { id: 'day_chest', cat: 'daily', metric: 'stageChests', name: L5('寶箱收藏家', '宝箱收藏家', 'Chest Collector', '宝箱コレクター', '보물상자 수집가'), desc: L5('打開 {n} 個階段寶箱', '打开 {n} 个阶段宝箱', 'Open {n} stage chests', '宝箱を{n}個開ける', '단계 상자 {n}개 열기'), tiers: [[1, D1], [10, C(4)], [50, C(6)]] },
    { id: 'day_acorn', cat: 'daily', metric: 'acorn30', name: L5('橡實滿籃', '橡实满篮', 'Acorn Basket', 'どんぐりいっぱい', '도토리 바구니'), desc: L5('完成 {n} 次 30 局橡實', '完成 {n} 次 30 局橡实', 'Fill the acorn bar {n} times', 'どんぐり30回を{n}回', '도토리 30판 {n}회'), tiers: [[1, C(2)], [10, C(4)], [50, C(6)]] },
    { id: 'day_year', cat: 'daily', metric: 'playDays', name: L5('一年四季都在', '一年四季都在', 'All Year Round', '一年じゅう一緒', '일 년 함께'), desc: L5('累積玩 {n} 天', '累积玩 {n} 天', 'Play on {n} days', '通算{n}日プレイ', '누적 {n}일 플레이'), tiers: [[240, C(2)], [300, C(4)], [365, { m: 15 }]] },

    { id: 'col_first', cat: 'collection', metric: 'collectionOwned', name: L5('第一件收藏', '第一件收藏', 'First Keepsake', '初めての収集', '첫 컬렉션'), desc: L5('擁有 {n} 件收藏', '拥有 {n} 件收藏', 'Own {n} collectibles', 'コレクション{n}個', '컬렉션 {n}개 보유'), tiers: [[2, C(2)]] },
    { id: 'col_sets', cat: 'collection', metric: 'setsCompleted', name: L5('成套收藏', '成套收藏', 'Full Sets', 'セット完成', '세트 완성'), desc: L5('集滿 {n} 組收藏', '集满 {n} 组收藏', 'Complete {n} sets', '{n}セット完成', '{n}세트 완성'), tiers: [[1, C(2)], [3, C(4)], [5, { b: ['slot', 1] }]] },
    { id: 'col_head', cat: 'collection', metric: 'headwearOwned', name: L5('頭飾小架', '头饰小架', 'Hat Shelf', 'かざり棚', '머리 장식 선반'), desc: L5('收集 {n} 件頭飾', '收集 {n} 件头饰', 'Collect {n} hats', '頭かざり{n}個', '머리 장식 {n}개'), tiers: [[3, C(2)], [7, C(4)], [11, C(6)]] },
    { id: 'col_outfit', cat: 'collection', metric: 'outfitsOwned', name: L5('衣服衣櫃', '衣服衣柜', 'Outfit Closet', 'お洋服だんす', '옷장'), desc: L5('收集 {n} 件衣服', '收集 {n} 件衣服', 'Collect {n} outfits', 'お洋服{n}着', '옷 {n}벌'), tiers: [[3, C(2)], [8, C(4)], [15, C(6)]] },
    { id: 'col_hand', cat: 'collection', metric: 'handheldOwned', name: L5('手持小物', '手持小物', 'Little Handhelds', '手持ちアイテム', '손에 든 소품'), desc: L5('收集 {n} 件手持', '收集 {n} 件手持', 'Collect {n} handhelds', '手持ち{n}個', '손 소품 {n}개'), tiers: [[1, C(2)], [2, C(4)], [3, C(6)]] },
    { id: 'col_yard', cat: 'collection', metric: 'decorOwned', name: L5('庭院佈置', '庭院布置', 'Yard Decor', 'お庭のかざり', '정원 꾸미기'), desc: L5('收集 {n} 件家園裝飾', '收集 {n} 件家园装饰', 'Collect {n} yard decor', 'お庭かざり{n}個', '정원 장식 {n}개'), tiers: [[2, C(2)], [5, C(4)], [8, C(6)]] },
    { id: 'col_lny', cat: 'collection', metric: 'lnyOwned', name: L5('新年限定', '新年限定', 'New Year Finds', '新年限定', '새해 한정'), desc: L5('收集 {n} 件新年收藏', '收集 {n} 件新年收藏', 'Collect {n} New Year items', '新年アイテム{n}個', '새해 아이템 {n}개'), tiers: [[3, C(2)], [8, C(4)], [15, C(6)]] },
    { id: 'col_all', cat: 'collection', metric: 'collectionOwned', name: L5('收藏滿屋', '收藏满屋', 'Full House', '収集でいっぱい', '수집 가득한 집'), desc: L5('全部收藏 {n} 件', '全部收藏 {n} 件', 'Own {n} collectibles', 'コレクション{n}個', '컬렉션 {n}개 보유'), tiers: [[10, C(2)], [25, C(4)], [40, C(6)]] },

    { id: 'soc_invite', cat: 'social', metric: 'friendsInvited', name: L5('好友同樂', '好友同乐', 'Friends Together', '友だちと一緒', '친구와 함께'), desc: L5('邀請 {n} 位模擬好友', '邀请 {n} 位模拟好友', 'Add {n} friends', 'フレンドを{n}人招待', '친구 {n}명 초대'), tiers: [[1, D1], [3, C(4)], [10, C(6)]] },
    { id: 'soc_squad', cat: 'social', metric: 'squadHelps', name: L5('送出愛心', '送出爱心', 'Sending Hearts', 'ハートをお届け', '하트 보내기'), desc: L5('送小隊愛心 {n} 次', '送小队爱心 {n} 次', 'Send squad hearts {n} times', 'チームにハート{n}回', '팀에 하트 {n}회'), tiers: [[1, D1], [15, C(4)], [60, C(6)]] },
    { id: 'soc_squad2', cat: 'social', metric: 'squadHelps', name: L5('暖心小隊', '暖心小队', 'Warm Squad', 'あったかチーム', '따뜻한 팀'), desc: L5('送小隊愛心 {n} 次', '送小队爱心 {n} 次', 'Send squad hearts {n} times', 'チームにハート{n}回', '팀에 하트 {n}회'), tiers: [[120, C(2)], [240, C(4)], [400, C(6)]] },
    { id: 'soc_mvp', cat: 'social', metric: 'squadMvp', name: L5('小隊前三', '小队前三', 'Squad Top Three', 'チームトップ3', '팀 톱3'), desc: L5('小隊週榜前 3 名 {n} 次', '小队周榜前 3 名 {n} 次', 'Squad weekly top 3: {n} times', '週のチーム3位以内{n}回', '팀 주간 3위 안 {n}회'), tiers: [[1, C(2)], [3, C(4)], [8, C(6)]] },
    { id: 'soc_photo', cat: 'social', metric: 'photos', name: L5('拍照留念', '拍照留念', 'Photo Memories', '写真に残そう', '사진으로 추억'), desc: L5('拍照分享 {n} 次', '拍照分享 {n} 次', 'Share photos {n} times', '写真シェア{n}回', '사진 공유 {n}회'), tiers: [[1, D1], [10, C(4)], [40, C(6)]] },
    { id: 'soc_squad3', cat: 'social', metric: 'squadHelps', name: L5('愛心不停歇', '爱心不停歇', 'Endless Hearts', 'ハート止まらず', '하트 계속'), desc: L5('送小隊愛心 {n} 次', '送小队爱心 {n} 次', 'Send squad hearts {n} times', 'チームにハート{n}回', '팀에 하트 {n}회'), tiers: [[600, C(2)], [800, C(4)], [1000, C(6)]] },

    { id: 'race_top3', cat: 'race', metric: 'raceTop3', name: L5('可頌賽前三', '可颂赛前三', 'Race Top Three', 'レースでトップ3', '크루아상 톱3'), desc: L5('可頌賽前 3 名 {n} 次', '可颂赛前 3 名 {n} 次', 'Top 3 in the race {n} times', 'レース3位以内{n}回', '레이스 3위 안 {n}회'), tiers: [[1, C(2)], [5, C(4)], [20, C(6)]] },
    { id: 'race_first', cat: 'race', metric: 'raceFirst', name: L5('可頌冠軍', '可颂冠军', 'Croissant Champ', 'レース優勝', '크루아상 챔피언'), desc: L5('可頌賽第 1 名 {n} 次', '可颂赛第 1 名 {n} 次', 'Win the race {n} times', 'レース優勝{n}回', '레이스 1위 {n}회'), tiers: [[1, C(2)], [3, C(4)], [10, C(6)]] },
    { id: 'race_top3b', cat: 'race', metric: 'raceTop3', name: L5('可頌老將', '可颂老将', 'Race Veteran', 'レースのベテラン', '크루아상 베테랑'), desc: L5('可頌賽前 3 名 {n} 次', '可颂赛前 3 名 {n} 次', 'Top 3 in the race {n} times', 'レース3位以内{n}回', '레이스 3위 안 {n}회'), tiers: [[40, C(2)], [80, C(4)], [150, C(6)]] },

    { id: 'bst_first', cat: 'boost', metric: 'boostTotal', name: L5('第一次用道具', '第一次用道具', 'First Booster', '初めてのアイテム', '첫 아이템'), desc: L5('使用任一道具 1 次', '使用任一道具 1 次', 'Use any booster once', 'アイテムを1回使う', '아이템 1회 사용'), tiers: [[1, C(2)]] },
    { id: 'bst_ret', cat: 'boost', metric: 'boost_ret', name: L5('撿回小幫手', '捡回小帮手', 'Take Back Helper', '戻すの相棒', '되돌리기 도우미'), desc: L5('使用撿回 {n} 次', '使用捡回 {n} 次', 'Use Take Back {n} times', '戻すを{n}回使う', '되돌리기 {n}회 사용'), tiers: [[3, C(2)], [15, C(4)], [60, C(6)]] },
    { id: 'bst_shuffle', cat: 'boost', metric: 'boost_shuffle', name: L5('洗牌小幫手', '洗牌小帮手', 'Shuffle Helper', 'シャッフルの相棒', '섞기 도우미'), desc: L5('使用洗牌 {n} 次', '使用洗牌 {n} 次', 'Use Shuffle {n} times', 'シャッフル{n}回', '섞기 {n}회 사용'), tiers: [[3, C(2)], [15, C(4)], [60, C(6)]] },
    { id: 'bst_slot', cat: 'boost', metric: 'boost_slot', name: L5('擴充小幫手', '扩充小帮手', 'Slot Helper', '枠追加の相棒', '칸 추가 도우미'), desc: L5('使用擴充槽 {n} 次', '使用扩充槽 {n} 次', 'Use Extra Slot {n} times', '枠追加を{n}回使う', '칸 추가 {n}회 사용'), tiers: [[3, C(2)], [15, C(4)], [60, C(6)]] },
    { id: 'bst_vac', cat: 'boost', metric: 'boost_vac', name: L5('吸塵小幫手', '吸尘小帮手', 'Vacuum Helper', 'そうじきの相棒', '청소기 도우미'), desc: L5('使用吸塵器 {n} 次', '使用吸尘器 {n} 次', 'Use Vacuum {n} times', 'そうじきを{n}回使う', '청소기 {n}회 사용'), tiers: [[3, C(2)], [15, C(4)], [60, C(6)]] },

    { id: 'mem_founder', cat: 'memory', metric: 'founder', name: L5('開服紀念', '开服纪念', 'Launch Memory', 'オープン記念', '오픈 기념'), desc: L5('開服期間來玩就送', '开服期间来玩就送', 'Thanks for playing at launch', 'オープン記念にプレゼント', '오픈 기념 선물'), tiers: [[1, { badge: true }]] }
  ];
  for (var mi = 1; mi <= 12; mi++) {
    DEFS.push({ id: 'mem_m' + (mi < 10 ? '0' : '') + mi, cat: 'memory', metric: 'month' + mi, month: mi, name: MONTH_NAMES[mi - 1], desc: MONTH_DESC[mi - 1], tiers: [[1, mi === 1 ? D1 : C(2)]] });
  }
  // soc_mvp 說明修正：上面 zh-TW 少了「3 名」，統一補上

  /* ---------------- 存檔 ---------------- */
  function blank() {
    return { v: 1, migrated: false, counters: {}, monthly: {}, unlocked: {}, claimed: {}, ledger: [], legacy: { badges: {} }, squadWeeks: {}, startDay: '', firstSeenAt: 0 };
  }
  var S = null;
  function load() {
    if (S) return S;
    var d = readJson(KEY, null);
    var b = blank();
    if (d) {
      Object.keys(b).forEach(function (k) { if (d[k] != null) b[k] = d[k]; });
      ['counters', 'monthly', 'unlocked', 'claimed', 'squadWeeks'].forEach(function (k) { if (!b[k] || typeof b[k] !== 'object' || Array.isArray(b[k])) b[k] = {}; });
      if (!Array.isArray(b.ledger)) b.ledger = [];
      if (!b.legacy || typeof b.legacy !== 'object') b.legacy = { badges: {} };
      if (!b.legacy.badges) b.legacy.badges = {};
    }
    S = b;
    if (!S.migrated) migrate();
    return S;
  }
  function save() { if (S) writeJson(KEY, S); }
  function ctr(k) { return num(S.counters[k]); }
  function bump(k, n) { S.counters[k] = ctr(k) + (n == null ? 1 : n); }

  function lobbyState() { return readJson(LOBBY_KEY, {}); }
  function progress() { try { return root.Progress ? root.Progress.load('hamster') : { unlocked: 1, done: {} }; } catch (e) { return { unlocked: 1, done: {} }; } }
  function todayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function taipeiMonth() { return new Date(Date.now() + 8 * 3600 * 1000).getUTCMonth() + 1; }
  function levelNow() { var p = progress(); return Math.max(1, num(p.unlocked) || 1); }

  /* ---------------- 舊徽章判定（遷移快照用，與 lobby.js 原 badgeStatus 相同） ---------------- */
  function oldBadgeStatus(b, lob) {
    var prog = progress();
    var clears = Object.keys(prog.done || {}).length;
    var stars = num(lob.stars);
    var st = root.Economy ? root.Economy.getState() : {};
    var bestStreak = Math.max(num(st.bestStreak), num(st.winStreak));
    if (b.autoUnlock) return { earned: true, tier: 3 };
    if (b.mo) {
      var curMo = taipeiMonth();
      var earnedMo = (b.mo === curMo || b.mo === 1 || b.mo === 12) && (clears >= 1 || b.mo === curMo);
      return { earned: !!earnedMo, tier: earnedMo ? (clears >= 50 ? 3 : clears >= 10 ? 2 : 1) : 0 };
    }
    var val = 0;
    if (b.id === 'c_clears') val = clears;
    else if (b.id === 'c_streak') val = bestStreak >= 7 ? 1 : 0;
    else if (b.id === 'c_race') val = num(lob.raceTop3Count);
    else if (b.id === 'c_stars') val = stars;
    else if (b.id === 'c_sets') val = (seasonalCount() >= 8 ? 1 : 0);
    else if (b.id === 's_invite') val = Math.max(0, friendsListLen() - 1);
    else if (b.id === 's_gift') val = num(lob.squadHelpCount);
    else if (b.id === 's_mvp') val = num(lob.squadMvpCount);
    else if (b.id === 's_photo') val = num(lob.photoShareCount);
    else if (b.id === 'x_comeback') val = lob.badgeComeback ? 1 : 0;
    else if (b.id === 'x_noboost') val = lob.badgeNoBoost ? 1 : 0;
    if (b.goals) {
      var tier = val >= b.goals[2] ? 3 : val >= b.goals[1] ? 2 : val >= b.goals[0] ? 1 : 0;
      return { earned: tier > 0, tier: tier };
    }
    return { earned: val > 0, tier: val > 0 ? 3 : 0 };
  }
  function friendsListLen() { var f = readJson('puzzle10:hamster-friends-v24', null); return f && Array.isArray(f.list) && f.list.length ? f.list.length : 1; }
  function seasonalOwned() { var s = readJson('puzzle10:hamster-seasonal-v1', {}); var ev = s.events && s.events.newyear2027; return (ev && Array.isArray(ev.owned)) ? ev.owned : []; }
  function seasonalCount() { var items = (root.HamsterV25 && root.HamsterV25.LNY_ITEMS) || []; var owned = seasonalOwned(); return items.filter(function (it) { return owned.indexOf(it.id) >= 0; }).length; }

  function migrate() {
    var lob = lobbyState();
    var snap = {};
    var all = root.HamsterV25 && root.HamsterV25.BADGES;
    if (all) {
      ['monthly', 'career', 'social', 'secret'].forEach(function (ck) {
        (all[ck] || []).forEach(function (b) { var st = oldBadgeStatus(b, lob); snap[b.id] = { earned: !!st.earned, tier: st.tier || 0 }; });
      });
    }
    var eco = readJson('puzzle10:economy', {});
    S.legacy = {
      badges: snap,
      equippedBadge: lob.equippedBadge || null,
      coins: num(eco.coins),
      economyAchievements: eco.achievements || {},
      at: Date.now()
    };
    // 舊資料能推出的下限
    var best = num(eco.bestWinStreak);
    if (best >= 7 && ctr('streak7Count') < 1) S.counters.streak7Count = 1;
    if (best >= 14 && ctr('streak14Count') < 1) S.counters.streak14Count = 1;
    S.counters.squadHelps = Math.max(ctr('squadHelps'), num(lob.squadHelpCount));
    var done = Object.keys(progress().done || {}).length;
    S.counters.playDays = Math.max(ctr('playDays'), 1);
    S.counters.lastPlayDay = todayKey();
    S.startDay = todayKey();
    S.firstSeenAt = Date.now();
    if (done >= 1) S.monthly[monthKey(new Date())] = true;
    S.migrated = true;
    save();
  }
  function monthKey(d) { return d.getFullYear() + '-' + (d.getMonth() + 1 < 10 ? '0' : '') + (d.getMonth() + 1); }

  /* ---------------- 收藏 ---------------- */
  function ownedSet() {
    var set = {};
    var w = readJson('puzzle10:hamster-wardrobe-v25', {});
    var h = readJson('puzzle10:hamster-homedecor-v25', {});
    (Array.isArray(w.owned) ? w.owned : []).forEach(function (id) { set[id] = true; });
    (Array.isArray(h.owned) ? h.owned : []).forEach(function (id) { set[id] = true; });
    seasonalOwned().forEach(function (id) { set[id] = true; });
    if (set.lny_mahjong_lamp) set.hd_star_lamp = true;
    if (set.hd_star_lamp) set.lny_mahjong_lamp = true;
    return set;
  }
  function groups() {
    var V = root.HamsterV25 || {};
    return {
      head: V.WARDROBE_HEADWEAR || [], outfit: V.WARDROBE_OUTFITS || [], hand: V.WARDROBE_HANDHELD || [],
      decor: V.HOME_DECOR || [], lny: V.LNY_ITEMS || []
    };
  }
  function collectionMetrics() {
    var own = ownedSet(), g = groups(), out = {}, sets = 0, all = {};
    var map = { head: 'headwearOwned', outfit: 'outfitsOwned', hand: 'handheldOwned', decor: 'decorOwned', lny: 'lnyOwned' };
    Object.keys(map).forEach(function (k) {
      var list = g[k];
      var n = list.filter(function (it) { return own[it.id]; }).length;
      out[map[k]] = n;
      if (list.length && n >= list.length) sets++;
      list.forEach(function (it) { all[it.id] = true; });
    });
    out.setsCompleted = sets;
    out.collectionOwned = Object.keys(all).filter(function (id) { return own[id]; }).length;
    return out;
  }

  /* ---------------- 小隊週結算 ---------------- */
  var SQUAD_MATE_CLEARS = [38, 34, 31, 29, 27, 24, 22, 19, 17, 14, 12];
  function settleSquad(lob) {
    if (!lob.squadPrevWeek) return;
    var wk = String(lob.squadPrevWeek);
    if (S.squadWeeks[wk]) return;
    S.squadWeeks[wk] = true;
    var contrib = Math.max(0, num(lob.squadPrevWeekClears));
    var rank = SQUAD_MATE_CLEARS.filter(function (c) { return c > contrib; }).length + 1;
    if (rank <= 3) bump('squadMvp', 1);
    save();
  }

  /* ---------------- 指標 ---------------- */
  function levelPaceMap() {
    var L = root.HamsterLevels || root.HAMSTER_LEVELS || [];
    var m = {};
    L.forEach(function (lv) { m[lv.id] = lv.pace || 'normal'; });
    return m;
  }
  function paceOf(id, pm) {
    if (id <= 200) return pm[id] || 'normal';
    if (root.HamsterEndless && root.HamsterEndless.paceFor) return root.HamsterEndless.paceFor(id);
    var d = id % 10;
    if (d === 0) return 'super';
    if (d === 1 || d === 5) return 'easy';
    if (d === 3 || d === 8) return 'hard';
    return 'normal';
  }
  function metrics() {
    load();
    var lob = lobbyState();
    settleSquad(lob);
    var prog = progress();
    var done = prog.done || {};
    var ids = Object.keys(done);
    var pm = levelPaceMap();
    var easy = 0, hard = 0, sup = 0, endless = 0;
    ids.forEach(function (k) {
      var id = Number(k);
      if (id > 200) endless++;
      var p = paceOf(id, pm);
      if (p === 'easy') easy++;
      else if (p === 'hard') hard++;
      else if (p === 'super') sup++;
    });
    var eco = root.Economy ? root.Economy.getState() : {};
    var chests = eco.chapterChests && eco.chapterChests.hamsterStage ? Object.keys(eco.chapterChests.hamsterStage).length : 0;
    var roster = readJson('puzzle10:hamster-friends-hearts-v1', null);
    var invited = 0;
    if (roster && Array.isArray(roster.roster)) {
      invited = roster.roster.filter(function (f) { var id = String(f.id); return id !== 'sim-mochi' && !/^sim-f-\d+$/.test(id); }).length;
    }
    invited = Math.max(invited, Math.max(0, friendsListLen() - 1));
    var m = {
      firstClears: ids.length,
      easyClears: easy, hardClears: hard, superClears: sup, endlessClears: endless,
      noBoostClears: ctr('noBoostClears'),
      noBoostRunBest: ctr('noBoostRunBest'),
      comebackWins: ctr('comebackWins'),
      bestWinStreak: Math.max(num(eco.bestWinStreak), num(eco.winStreak)),
      streak7Count: ctr('streak7Count'),
      streak14Count: ctr('streak14Count'),
      playDays: Math.max(1, ctr('playDays')),
      stageChests: chests,
      acorn30: ctr('acorn30'),
      friendsInvited: invited,
      squadHelps: Math.max(ctr('squadHelps'), num(lob.squadHelpCount)),
      squadMvp: ctr('squadMvp'),
      photos: num(lob.photoShareCount),
      raceTop3: ctr('raceTop3'),
      raceFirst: ctr('raceFirst'),
      boost_ret: ctr('boost_ret'), boost_shuffle: ctr('boost_shuffle'), boost_slot: ctr('boost_slot'), boost_vac: ctr('boost_vac'),
      founder: 1
    };
    m.boostTotal = m.boost_ret + m.boost_shuffle + m.boost_slot + m.boost_vac;
    var col = collectionMetrics();
    Object.keys(col).forEach(function (k) { m[k] = col[k]; });
    for (var i = 1; i <= 12; i++) {
      var got = Object.keys(S.monthly).some(function (k) { return Number(k.split('-')[1]) === i && S.monthly[k] === true; });
      m['month' + i] = got ? 1 : 0;
    }
    return m;
  }

  /* ---------------- 狀態（點亮與可領取共用同一個 reached） ---------------- */
  function tierKey(id, t) { return id + ':' + t; }
  function achState(def, tierIdx, m) {
    m = m || metrics();
    var tier = def.tiers[tierIdx];
    var goal = tier[0];
    var cur = Math.max(0, num(m[def.metric]));
    var reached = cur >= goal;
    var key = tierKey(def.id, tierIdx + 1);
    var claimed = !!S.claimed[key];
    return { cur: Math.min(cur, goal), raw: cur, goal: goal, reached: reached, claimed: claimed, claimable: reached && !claimed, reward: tier[1], key: key };
  }
  function noteUnlocks(m) {
    var fresh = [];
    DEFS.forEach(function (d) {
      d.tiers.forEach(function (t, i) {
        var st = achState(d, i, m);
        if (st.reached && !S.unlocked[st.key]) {
          var rec = { at: Date.now(), day: playDayNo(), playDays: Math.max(1, ctr('playDays')), level: levelNow() };
          S.unlocked[st.key] = rec;
          fresh.push({ id: d.id, tier: i + 1, name: d.name });
        }
      });
    });
    if (fresh.length) save();
    return fresh;
  }
  function playDayNo() {
    if (!S.startDay) return 1;
    var a = S.startDay.split('-').map(Number), b = todayKey().split('-').map(Number);
    var da = new Date(a[0], a[1] - 1, a[2]), db = new Date(b[0], b[1] - 1, b[2]);
    return Math.max(1, Math.round((db - da) / 86400000) + 1);
  }
  function notePlayDay() {
    var t = todayKey();
    if (S.counters.lastPlayDay !== t) {
      S.counters.lastPlayDay = t;
      bump('playDays', 1);
    }
  }

  /* ---------------- 發獎 ---------------- */
  function grantBoostReward(id, n) {
    var meta = readJson(META_KEY, {});
    meta.boostInv = meta.boostInv || { slot: 1, shuffle: 1, ret: 1, vac: 1 };
    meta.boostInv[id] = num(meta.boostInv[id]) + n;
    writeJson(META_KEY, meta);
  }
  function grantMinutes(mins) {
    var meta = readJson(META_KEY, {});
    var base = Math.max(Date.now(), num(meta.unlimitedHeartsUntil));
    meta.unlimitedHeartsUntil = base + mins * 60000;
    writeJson(META_KEY, meta);
  }
  function rewardText(r) {
    if (!r) return '';
    if (r.badge) return T(UI.badgeOnly);
    if (r.c) return r.c + ' ' + (lang() === 'en' && r.c === 1 ? 'coin' : T(UI.coins));
    if (r.b) return T(BOOST_NAME[r.b[0]]) + ' ×' + r.b[1];
    if (r.m) return r.m + ' ' + T(UI.mins);
    return '';
  }
  function claim(id, tier) {
    load();
    var def = null;
    DEFS.forEach(function (d) { if (d.id === id) def = d; });
    if (!def || !(tier >= 1 && tier <= def.tiers.length)) return { ok: false, reason: 'unknown' };
    var st = achState(def, tier - 1);
    if (!st.reached) return { ok: false, reason: 'locked' };
    if (S.claimed[st.key]) return { ok: false, reason: 'claimed' };
    // 先存 claimed，再發獎
    S.claimed[st.key] = { at: Date.now(), day: playDayNo(), level: levelNow() };
    if (!S.unlocked[st.key]) S.unlocked[st.key] = { at: Date.now(), day: playDayNo(), playDays: Math.max(1, ctr('playDays')), level: levelNow() };
    save();
    var r = st.reward || {};
    var before = root.Economy ? root.Economy.getState().coins : 0;
    if (r.c && root.Economy && root.Economy.grantBonus) root.Economy.grantBonus(r.c);
    if (r.b) grantBoostReward(r.b[0], r.b[1]);
    if (r.m) grantMinutes(r.m);
    var after = root.Economy ? root.Economy.getState().coins : 0;
    S.ledger.push({ key: st.key, reward: r, coinsBefore: before, coinsAfter: after, at: Date.now() });
    save();
    refreshCoinPill();
    return { ok: true, reward: r, coins: after - before };
  }
  function refreshCoinPill() {
    try { var el = document.getElementById('ham-coin-n'); if (el && root.Economy) el.textContent = String(root.Economy.getState().coins); } catch (e) {}
  }

  /* ---------------- 事件掛點 ---------------- */
  var run = { minFree: Infinity, sampled: false };
  function freeSlots(state) {
    if (!state || !Array.isArray(state.slots)) return Infinity;
    var n = 0;
    state.slots.forEach(function (s) { if (!s || !(s.n > 0)) n++; });
    return n;
  }
  function sample(state) {
    if (!state) return;
    var f = freeSlots(state);
    if (f < run.minFree) run.minFree = f;
    run.sampled = true;
  }
  var lastRun = { minFree: Infinity, sampled: false };
  function resetRun() { if (run.sampled) lastRun = { minFree: run.minFree, sampled: true }; run = { minFree: Infinity, sampled: false }; }
  function checkUnlocksAndToast() {
    var fresh = noteUnlocks(metrics());
    if (fresh.length) showUnlockToast(fresh);
    paintEntryBadge();
  }
  function win(info) {
    try {
      load();
      info = info || {};
      notePlayDay();
      var id = num(info.id);
      if (info.first) {
        if (id > 200) bump('endlessClears', 1);
      }
      if (!info.usedBoost) {
        bump('noBoostClears', 1);
        bump('noBoostRun', 1);
        if (ctr('noBoostRun') > ctr('noBoostRunBest')) S.counters.noBoostRunBest = ctr('noBoostRun');
      } else {
        S.counters.noBoostRun = 0;
      }
      var stk = num(info.streak);
      if (stk > 0 && stk % 7 === 0) bump('streak7Count', 1);
      if (stk > 0 && stk % 14 === 0) bump('streak14Count', 1);
      if (info.state) sample(info.state);
      if (run.sampled && run.minFree === 1) bump('comebackWins', 1);
      if (info.stageChest) bump('stageChestsSeen', 1);
      S.monthly[monthKey(new Date())] = true;
      save();
      resetRun();
      checkUnlocksAndToast();
    } catch (e) { try { console.warn('achievements win', e); } catch (e2) {} }
  }
  function lose() {
    try {
      load();
      S.counters.noBoostRun = 0;
      save();
      resetRun();
    } catch (e) {}
  }
  function boost(id) {
    try {
      load();
      if (['slot', 'shuffle', 'ret', 'vac'].indexOf(id) < 0) return;
      bump('boost_' + id, 1);
      S.counters.noBoostRun = 0;
      save();
    } catch (e) {}
  }
  function event(name, data) {
    try {
      load();
      data = data || {};
      if (name === 'squadHelp') bump('squadHelps', 1);
      else if (name === 'acorn30') bump('acorn30', 1);
      else if (name === 'raceClaim') {
        var rk = num(data.rank);
        if (rk >= 1 && rk <= 3) bump('raceTop3', 1);
        if (rk === 1) bump('raceFirst', 1);
      }
      save();
      checkUnlocksAndToast();
    } catch (e) {}
  }
  function homeShown() {
    try {
      load();
      notePlayDay();
      save();
      setTimeout(checkUnlocksAndToast, 50);
    } catch (e) {}
  }

  /* ---------------- 舊徽章牆（修好 8 枚拿不到的徽章；舊快照只能多不能少） ---------------- */
  function tierOf(val, goals) { return val >= goals[2] ? 3 : val >= goals[1] ? 2 : val >= goals[0] ? 1 : 0; }
  function badgeStatus(b) {
    load();
    var m = metrics();
    var lob = lobbyState();
    var earned = false, tier = 0, cur = 0, goal = 1;
    if (b.autoUnlock) { earned = true; tier = 3; cur = 1; }
    else if (b.mo) {
      earned = !!m['month' + b.mo];
      tier = earned ? (m.firstClears >= 50 ? 3 : m.firstClears >= 10 ? 2 : 1) : 0;
      cur = earned ? 1 : 0;
    } else {
      var val = 0;
      if (b.id === 'c_clears') val = m.firstClears;
      else if (b.id === 'c_streak') val = m.streak7Count;
      else if (b.id === 'c_race') val = m.raceTop3;
      else if (b.id === 'c_stars') val = num(lob.stars);
      else if (b.id === 'c_sets') val = m.setsCompleted;
      else if (b.id === 's_invite') val = m.friendsInvited;
      else if (b.id === 's_gift') val = m.squadHelps;
      else if (b.id === 's_mvp') val = m.squadMvp;
      else if (b.id === 's_photo') val = m.photos;
      else if (b.id === 'x_comeback') val = m.comebackWins > 0 || lob.badgeComeback ? 1 : 0;
      else if (b.id === 'x_noboost') val = m.noBoostRunBest >= 5 || lob.badgeNoBoost ? 1 : 0;
      if (b.goals) {
        tier = tierOf(val, b.goals);
        cur = val; goal = b.goals[Math.min(2, tier)];
      } else { tier = val > 0 ? 3 : 0; cur = val; }
      earned = tier > 0;
    }
    var lg = S.legacy && S.legacy.badges && S.legacy.badges[b.id];
    if (lg && lg.earned) { earned = true; tier = Math.max(tier, lg.tier || 1); }
    return { earned: earned, tier: tier, cur: cur, goal: goal };
  }

  /* ---------------- 畫面 ---------------- */
  var view = { page: 1, cat: 'progress' };
  function rewardIcon(r) {
    if (!r) return '';
    if (r.b) { var f = { slot: 'slot', shuffle: 'shuffle', ret: 'pickup', vac: 'vacuum' }[r.b[0]]; return '<img src="assets/boosters/' + f + '.png" alt="">'; }
    if (r.m) return '<img src="assets/icons/daily.png" alt="">';
    if (r.badge) return '<img src="assets/icons/medal.png" alt="">';
    return '<span class="ham-ach-coin" aria-hidden="true"></span>';
  }
  function medalHtml(def, tierShown, lit) {
    var cls = tierShown >= 3 ? 'is-gold' : tierShown === 2 ? 'is-silver' : tierShown === 1 ? 'is-bronze' : 'is-none';
    return '<span class="ham-ach-medal ' + cls + (lit ? ' is-lit' : '') + '" aria-hidden="true"><i>' + (def.month ? def.month : '★') + '</i></span>';
  }
  function fmt(s, n) { return String(s).split('{n}').join(String(n)); }
  function rowHtml(def, m) {
    var states = def.tiers.map(function (t, i) { return achState(def, i, m); });
    var litCount = states.filter(function (s) { return s.reached; }).length;
    var show = Math.min(states.length - 1, litCount); // 顯示下一個未達成的階；全達成顯示最後一階
    if (litCount === states.length) show = states.length - 1;
    var st = states[show];
    var pct = Math.max(0, Math.min(100, Math.round(st.cur / st.goal * 100)));
    var claimIdx = -1;
    for (var i = 0; i < states.length; i++) if (states[i].claimable) { claimIdx = i; break; }
    var actSt = claimIdx >= 0 ? states[claimIdx] : st;
    var btn;
    if (claimIdx >= 0) btn = '<button type="button" class="ham-ach-btn is-claim" data-ach-claim="' + def.id + '" data-ach-tier="' + (claimIdx + 1) + '">' + esc(T(UI.claim)) + '</button>';
    else if (states.every(function (s) { return s.claimed; })) btn = '<span class="ham-ach-btn is-done">✓ ' + esc(T(UI.claimed)) + '</span>';
    else btn = '<span class="ham-ach-btn is-locked">' + esc(T(UI.locked)) + '</span>';
    var dots = states.length > 1 ? '<span class="ham-ach-dots">' + states.map(function (s, i) { return '<i class="' + (s.reached ? 'is-on t' + (i + 1) : '') + '"></i>'; }).join('') + '</span>' : '';
    return '<div class="ham-ach-row' + (litCount ? ' is-lit' : '') + (claimIdx >= 0 ? ' is-claimable' : '') + '" data-ach-id="' + def.id + '">' +
      medalHtml(def, Math.max(litCount, 0), litCount > 0) +
      '<div class="ham-ach-mid">' +
        '<b class="ham-ach-name">' + esc(T(def.name)) + '</b>' +
        '<small class="ham-ach-desc">' + esc(fmt(T(def.desc), st.goal)) + '</small>' +
        '<div class="ham-ach-prog"><span class="ham-ach-bar"><i style="width:' + pct + '%"></i></span><em>' + st.cur + ' / ' + st.goal + '</em>' + dots + '</div>' +
      '</div>' +
      '<div class="ham-ach-side"><span class="ham-ach-rw">' + rewardIcon(actSt.reward) + '<b>' + esc(rewardText(actSt.reward)) + '</b></span>' + btn + '</div>' +
    '</div>';
  }
  function totals(m) {
    var all = 0, done = 0, claimable = 0;
    DEFS.forEach(function (d) { d.tiers.forEach(function (t, i) { all++; var s = achState(d, i, m); if (s.reached) done++; if (s.claimable) claimable++; }); });
    return { all: all, done: done, claimable: claimable };
  }
  function panelHtml() {
    var m = metrics();
    noteUnlocks(m);
    var tot = totals(m);
    var cats = CATS.filter(function (c) { return c.page === view.page; });
    if (!cats.some(function (c) { return c.id === view.cat; })) view.cat = cats[0].id;
    var list = DEFS.filter(function (d) { return d.cat === view.cat; });
    var pct = Math.round(tot.done / tot.all * 100);
    return '<div class="ham-daily-card ham-ach-card" role="dialog" aria-labelledby="ham-ach-title">' +
      '<button type="button" class="ham-daily-x ham-ach-x" id="ham-ach-x" aria-label="' + esc(T(UI.close)) + '">×</button>' +
      '<div class="ham-daily-ribbon"><h2 id="ham-ach-title">' + esc(T(UI.title)) + '</h2></div>' +
      '<div class="ham-ach-total"><span class="ham-ach-bar is-total"><i style="width:' + pct + '%"></i></span><b>' + esc(fmt2(T(UI.done), tot.done, tot.all)) + '</b></div>' +
      '<div class="ham-ach-pages">' + [1, 2].map(function (p) {
        var pc = CATS.filter(function (c) { return c.page === p; });
        var cl = 0; pc.forEach(function (c) { DEFS.forEach(function (d) { if (d.cat === c.id) d.tiers.forEach(function (t, i) { if (achState(d, i, m).claimable) cl++; }); }); });
        return '<button type="button" class="ham-ach-page' + (view.page === p ? ' is-on' : '') + '" data-ach-page="' + p + '">' + esc(fmt(T(UI.page), p)) + '</button>';
      }).join('') + '</div>' +
      '<div class="ham-ach-tabs" data-count="' + cats.length + '">' + cats.map(function (c) {
        var cl = 0; DEFS.forEach(function (d) { if (d.cat === c.id) d.tiers.forEach(function (t, i) { if (achState(d, i, m).claimable) cl++; }); });
        return '<button type="button" class="ham-bw-tab ham-ach-tab' + (view.cat === c.id ? ' is-on' : '') + '" data-ach-cat="' + c.id + '"><span>' + esc(T(c.name)) + '</span>' + '</button>';
      }).join('') + '</div>' +
      '<div class="ham-pop-scroll ham-ach-scroll"><div class="ham-ach-list">' + list.map(function (d) { return rowHtml(d, m); }).join('') + '</div></div>' +
    '</div>';
  }
  function fmt2(s, a, b) { return String(s).split('{a}').join(String(a)).split('{b}').join(String(b)); }
  function open(opts) {
    opts = opts || {};
    if (opts.cat) { view.cat = opts.cat; CATS.forEach(function (c) { if (c.id === opts.cat) view.page = c.page; }); }
    var host = document.getElementById('ham-home-modal');
    if (!host) return;
    host.hidden = false;
    host.innerHTML = panelHtml();
    bind(host);
  }
  function rerender(keepScroll) {
    var host = document.getElementById('ham-home-modal');
    var sc = host.querySelector('.ham-ach-scroll');
    var top = keepScroll && sc ? sc.scrollTop : 0;
    host.innerHTML = panelHtml();
    bind(host);
    sc = host.querySelector('.ham-ach-scroll');
    if (sc) sc.scrollTop = top;
  }
  function close() {
    var host = document.getElementById('ham-home-modal');
    if (!host) return;
    host.hidden = true;
    host.innerHTML = '';
    paintEntryBadge();
  }
  function bind(host) {
    var x = host.querySelector('#ham-ach-x');
    if (x) x.onclick = close;
    host.querySelectorAll('[data-ach-page]').forEach(function (b) {
      b.onclick = function () { view.page = Number(b.getAttribute('data-ach-page')); view.cat = CATS.filter(function (c) { return c.page === view.page; })[0].id; rerender(false); };
    });
    host.querySelectorAll('[data-ach-cat]').forEach(function (b) {
      b.onclick = function () { view.cat = b.getAttribute('data-ach-cat'); rerender(false); };
    });
    host.querySelectorAll('[data-ach-claim]').forEach(function (b) {
      b.onclick = function () {
        var res = claim(b.getAttribute('data-ach-claim'), Number(b.getAttribute('data-ach-tier')));
        rerender(true);
        if (res.ok) showClaimToast(res.reward);
      };
    });
  }
  function toastEl(cls, html) {
    var old = document.getElementById('ham-ach-toast');
    if (old) old.remove();
    var el = document.createElement('div');
    el.id = 'ham-ach-toast';
    el.className = 'ham-ach-toast ' + cls;
    el.innerHTML = html;
    document.body.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.classList.add('is-out'); }, 2600);
    setTimeout(function () { if (el.parentNode) el.remove(); }, 3100);
    return el;
  }
  function showUnlockToast(list) {
    var first = list[0];
    var more = list.length > 1 ? ' +' + (list.length - 1) : '';
    var el = toastEl('is-unlock', '<span class="ham-ach-medal is-gold is-lit" aria-hidden="true"><i>★</i></span><span class="ham-ach-toast-txt"><b>' + esc(T(UI.unlocked)) + more + '</b><small>' + esc(T(first.name)) + '</small></span>');
    el.onclick = function () { el.remove(); if (document.getElementById('ham-home')) open(); };
  }
  function showClaimToast(r) {
    toastEl('is-claim', '<span class="ham-ach-toast-txt"><b>' + esc(T(UI.got)) + '</b><small>' + esc(rewardText(r)) + '</small></span>');
  }

  /* 入口：每日獎勵彈窗徽章牆上方 + 首頁右側每日按鈕上的可領數 */
  function entryHtml() {
    var m = metrics();
    var tot = totals(m);
    return '<button type="button" class="ham-ach-entry" id="ham-ach-entry"><span class="ham-ach-medal is-gold is-lit" aria-hidden="true"><i>★</i></span>' +
      '<span class="ham-ach-entry-txt"><b>' + esc(T(UI.entry)) + '</b><small>' + esc(fmt2(T(UI.done), tot.done, tot.all)) + '</small></span>' +
      '<span class="ham-ach-entry-go">›</span></button>';
  }
  function injectEntry() {
    var bw = document.getElementById('ham-bw-host');
    if (!bw || document.getElementById('ham-ach-entry')) return;
    var wrap = document.createElement('div');
    wrap.innerHTML = entryHtml();
    var btn = wrap.firstChild;
    var sc = bw.parentNode;
    sc.insertBefore(btn, sc.firstChild); /* 放在每日獎勵最上面，打開就看得到 */
    btn.onclick = function () { open(); };
  }
  function paintEntryBadge() {
    // 不在首頁加紅點或數字角標；可領取的成就只在成就頁以綠色「領取」按鈕表示
  }
  if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
    var mo = new MutationObserver(function () { injectEntry(); });
    var startObs = function () { if (document.body) mo.observe(document.body, { childList: true, subtree: true }); };
    if (document.body) startObs(); else document.addEventListener('DOMContentLoaded', startObs);
  }

  /* ---------------- 唯讀除錯輸出（試玩／測試用） ---------------- */
  function debugAllowed() {
    try {
      var h = location.hostname;
      return h === 'localhost' || h === '127.0.0.1' || h === '' || /\.github\.io$/.test(h) || /[?&]achdebug=1/.test(location.search);
    } catch (e) { return false; }
  }
  function dump() {
    if (!debugAllowed()) return null;
    load();
    var m = metrics();
    var rows = [];
    DEFS.forEach(function (d) {
      d.tiers.forEach(function (t, i) {
        var st = achState(d, i, m);
        var u = S.unlocked[st.key];
        rows.push({
          id: d.id, tier: i + 1, cat: d.cat, goal: st.goal, cur: st.raw,
          reached: st.reached, claimed: st.claimed, claimable: st.claimable,
          unlockedAt: u ? u.at : null,
          unlockedAtTaipei: u ? new Date(u.at + 8 * 3600000).toISOString().replace('Z', '+08:00') : null,
          playDay: u ? u.day : null, playDays: u ? u.playDays : null, level: u ? u.level : null
        });
      });
    });
    return { version: 1, generatedAt: Date.now(), playDay: playDayNo(), level: levelNow(), totals: totals(m), tiers: rows, ledger: S.ledger.slice(), metrics: m };
  }


  /* 測試用（只在試玩／測試環境）：把某個成就某一階的計數推到目標 */
  function testSetMetric(id, tier) {
    if (!debugAllowed()) return false;
    load();
    var def = null;
    DEFS.forEach(function (d) { if (d.id === id) def = d; });
    if (!def) return false;
    var goal = def.tiers[tier - 1][0];
    var k = def.metric;
    var lob = lobbyState();
    function setDone(n, filter) {
      var p = progress();
      var ids = Object.keys(p.done || {}).map(Number);
      var pm = levelPaceMap();
      var count = ids.filter(function (x) { return !filter || filter(x, pm); }).length;
      var cand = [];
      if (!filter) { for (var i = 1; i <= 6000; i++) cand.push(i); }
      else if (filter.kind === 'endless') { for (var e = 201; e <= 6000; e++) cand.push(e); }
      else { for (var j = 1; j <= 200; j++) if (filter(j, pm)) cand.push(j); }
      for (var c = 0; c < cand.length && count < n; c++) {
        if (!p.done[cand[c]]) { p.done[cand[c]] = { stars: 3 }; count++; }
      }
      p.unlocked = Math.max(p.unlocked || 1, 1);
      root.Progress.save('hamster', p);
    }
    if (k === 'firstClears') setDone(goal);
    else if (k === 'easyClears') { var f1 = function (x, pm) { return paceOf(x, pm) === 'easy'; }; setDone(goal, f1); }
    else if (k === 'hardClears') { var f2 = function (x, pm) { return paceOf(x, pm) === 'hard'; }; setDone(goal, f2); }
    else if (k === 'superClears') { var f3 = function (x, pm) { return paceOf(x, pm) === 'super'; }; setDone(goal, f3); }
    else if (k === 'endlessClears') { var f4 = function (x) { return x > 200; }; f4.kind = 'endless'; setDone(goal, f4); }
    else if (k === 'bestWinStreak') {
      var eco = readJson('puzzle10:economy', {});
      eco.bestWinStreak = Math.max(num(eco.bestWinStreak), goal);
      writeJson('puzzle10:economy', eco);
    } else if (k === 'stageChests') {
      var eco2 = readJson('puzzle10:economy', {});
      eco2.chapterChests = eco2.chapterChests || {};
      eco2.chapterChests.hamsterStage = eco2.chapterChests.hamsterStage || {};
      for (var ci = 1; ci <= goal; ci++) eco2.chapterChests.hamsterStage[String(ci)] = true;
      writeJson('puzzle10:economy', eco2);
    } else if (k === 'photos') {
      lob.photoShareCount = Math.max(num(lob.photoShareCount), goal); writeJson(LOBBY_KEY, lob);
    } else if (k === 'friendsInvited') {
      var fh = readJson('puzzle10:hamster-friends-hearts-v1', { roster: [] });
      fh.roster = Array.isArray(fh.roster) ? fh.roster : [];
      var have = fh.roster.filter(function (f) { var i = String(f.id); return i !== 'sim-mochi' && !/^sim-f-\d+$/.test(i); }).length;
      for (var fi = have; fi < goal; fi++) fh.roster.push({ id: 'test-friend-' + fi, name: 'T' + fi });
      writeJson('puzzle10:hamster-friends-hearts-v1', fh);
    } else if (/^month(\d+)$/.test(k)) {
      var mo = Number(k.slice(5));
      S.monthly['2027-' + (mo < 10 ? '0' : '') + mo] = true;
    } else if (k === 'founder') {
      /* 自動 */
    } else if (k === 'boostTotal') {
      S.counters.boost_slot = Math.max(ctr('boost_slot'), goal);
    } else if (/Owned$/.test(k) || k === 'setsCompleted' || k === 'collectionOwned') {
      testCollections(k, goal);
    } else {
      S.counters[k] = Math.max(ctr(k), goal);
    }
    save();
    return true;
  }
  function testCollections(k, goal) {
    var g = groups();
    var w = readJson('puzzle10:hamster-wardrobe-v25', { owned: [] });
    var h = readJson('puzzle10:hamster-homedecor-v25', { owned: [] });
    var s = readJson('puzzle10:hamster-seasonal-v1', { events: { newyear2027: { owned: [] } } });
    s.events = s.events || {}; s.events.newyear2027 = s.events.newyear2027 || { owned: [] };
    w.owned = w.owned || []; h.owned = h.owned || []; s.events.newyear2027.owned = s.events.newyear2027.owned || [];
    function own(it) {
      if (w.owned.indexOf(it.id) < 0) w.owned.push(it.id);
      if (h.owned.indexOf(it.id) < 0) h.owned.push(it.id);
      if (s.events.newyear2027.owned.indexOf(it.id) < 0) s.events.newyear2027.owned.push(it.id);
    }
    var map = { headwearOwned: 'head', outfitsOwned: 'outfit', handheldOwned: 'hand', decorOwned: 'decor', lnyOwned: 'lny' };
    if (map[k]) {
      g[map[k]].slice(0, goal).forEach(own);
    } else if (k === 'setsCompleted') {
      ['head', 'outfit', 'hand', 'decor', 'lny'].slice(0, goal).forEach(function (gk) { g[gk].forEach(own); });
    } else {
      var all = [], seen = {};
      ['head', 'outfit', 'hand', 'decor', 'lny'].forEach(function (gk) { g[gk].forEach(function (it) { if (!seen[it.id]) { seen[it.id] = true; all.push(it); } }); });
      all.slice(0, goal).forEach(own);
    }
    writeJson('puzzle10:hamster-wardrobe-v25', w);
    writeJson('puzzle10:hamster-homedecor-v25', h);
    writeJson('puzzle10:hamster-seasonal-v1', s);
  }
  function testSeed(patch) {
    if (!debugAllowed()) return false;
    load();
    if (patch.counters) Object.keys(patch.counters).forEach(function (k) { S.counters[k] = patch.counters[k]; });
    save();
    return true;
  }
  function testSetsTier(n) {
    if (!debugAllowed()) return -1;
    load();
    ['puzzle10:hamster-wardrobe-v25', 'puzzle10:hamster-homedecor-v25', 'puzzle10:hamster-seasonal-v1'].forEach(function (k) { localStorage.removeItem(k); });
    testCollections('setsCompleted', n);
    var b = { id: 'c_sets', goals: [1, 3, 6] };
    // 舊徽章第 3 階門檻 6 組不存在，改以 5 組為第 3 階
    var v = metrics().setsCompleted;
    return v >= 5 ? 3 : v >= 3 ? 2 : v >= 1 ? 1 : 0;
  }
  function testFriendsTier(n) {
    if (!debugAllowed()) return -1;
    load();
    localStorage.removeItem('puzzle10:hamster-friends-hearts-v1');
    localStorage.removeItem('puzzle10:hamster-friends-v24');
    var fh = { roster: [{ id: 'sim-mochi' }, { id: 'sim-f-1' }] };
    for (var i = 0; i < n; i++) fh.roster.push({ id: 'added-' + i });
    writeJson('puzzle10:hamster-friends-hearts-v1', fh);
    var v = metrics().friendsInvited;
    return v >= 10 ? 3 : v >= 3 ? 2 : v >= 1 ? 1 : 0;
  }
  root.HamsterAchievements = {
    _testSetMetric: testSetMetric, _testSeed: testSeed, _testSetsTier: testSetsTier, _testFriendsTier: testFriendsTier, _testRun: function () { return { minFree: run.minFree, sampled: run.sampled, last: lastRun }; },
    win: win, lose: lose, boost: boost, event: event, sample: sample, resetRun: resetRun, homeShown: homeShown,
    open: open, close: close, claim: claim, badgeStatus: badgeStatus, dump: dump,
    defs: DEFS, cats: CATS, state: function (id, tier) { var d = null; DEFS.forEach(function (x) { if (x.id === id) d = x; }); return d ? achState(d, tier - 1) : null; },
    metrics: metrics, _store: function () { load(); return JSON.parse(JSON.stringify(S)); }, freeSlots: freeSlots
  };
  try { load(); } catch (e) {}
})(typeof window !== 'undefined' ? window : this);
