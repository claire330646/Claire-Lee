> **督導必讀：除了本清單，督導也必須逐項檢查同目錄 `SUPERVISOR_REPEATED_ISSUES.md` 裡的每一項。**

# 倉鼠美食家 督導驗收清單（v25.11.11 起）

每一版上線前，督導都要親自試玩一輪並逐項核對；督導通過才可上線。
每一項修改都要在 `CHANGE_EVIDENCE.md` 附上依據（實測數字、研究連結或截圖），沒有依據的修改不通過。

**共同做法**
- 自動驗證：在 `games/07-hamster/` 執行 `node verify-release.js`，必須 0 FAIL。下文「斷言：…」指該腳本輸出的 `[PASS]` 名稱。
- 截圖：iPhone **390×844** 與 iPad **820×1180** 兩種尺寸都要看。
- 試玩範圍：前幾關、困難關、超級難關、無盡關（Lv.201+）、故意亂點、同一關連輸 8 次以上、逐顆按鈕與開關。

## 1. 難度：每一下都要動腦
- [ ] Lv.1–3 維持新手簡單。檢查：斷言 `v25.11.11 Lv.1-3 stay easy onboarding`。
- [ ] Lv.4 起要動腦，亂點勝率明顯偏低（≤20%）。檢查：斷言 `v25.11.11 Lv.4 requires thinking`；試玩 Lv.4。
- [ ] Lv.5 起，非喘息關從開局、照正解走 25%、走 50% 之後改成亂點，勝率都要 ≤10%（普通）、≤5%（困難）、≤2%（超級難）。檢查：斷言 `v25.11.11 main clear-then-random caps`。
- [ ] 無盡關 Lv.201–260 套用同樣上限。檢查：斷言 `v25.11.11 endless clear-then-random caps`。
- [ ] 前、中、後段都有會致命的選擇，不能解掉前一兩排就亂點過關。檢查：斷言 `v25.11.11 traps across front/mid/tail`；試玩 Lv.5、Lv.20、Lv.60 時先照正解走一半再亂點。
- [ ] Lv.4–9 用固定盲點策略（由左到右、由右到左、隨機、貪心）也過不了。檢查：斷言 `v25.11.11 Lv.4-9 blind-tap bot pass rate 0%`。
- [ ] 超級難關只剩 1–2 條解法（以三段最窄瓶頸的存活選項乘積衡量，並同時檢查內建解法與解題器自己找到的解法）。檢查：斷言 `v25.11.11 super-hard 1-2 strategies`。
- [ ] 喘息關只在每個超級難關之後出現一次；困難關後面是普通關；Lv.4 之後沒有其他簡單關。檢查：斷言 `v25.11.11 breather only right after super-hard`。
- [ ] 困難／超級難不連續。檢查：斷言 `v25.11.5 sawtooth breathers: no back-to-back hard/super`。
- [ ] 困難與超級難關前、中、後段都有 2／3 連體箱，並有 2–3 顆「？」神秘盒。檢查：斷言 `v25.11.8 continuous multi-wave 2/3-links across early/mid/late on Hard/Super`、`v25.11.11 every Hard/Super has 2-3 mystery boxes`。
- [ ] 包覆殘留卡槽（29/30）結構存在。檢查：斷言 `v25.11.8 genuine opening 29/30 trapped-remainder slot-lock levels`。
- [ ] 每關不用道具都能過。檢查：斷言 `v25.11.5 all 200 levels pass Logic.replay`、`Regression lock: 100% booster-free solvable, 0 deadlocks`。
- [ ] 無盡關真的進得去。檢查：斷言 `v25.11.11 endless makeLevel wired`、`v25.11.11 endless Lv.201 opens in game with a filled board and queue`、`v25.11.11 endless Lv.260 opens in game with a filled board and queue`；在瀏覽器執行 `HamsterPlay.start(200)` 並截圖。
- [ ] 搬運規則只有 `logic.js` 的 `resolve()`；改動箱子順序前先用 `Logic.findSolution()` 確認有解；用完道具呼叫 `afterBoost()`。檢查：斷言 `v25.11.11 architecture invariants`。

## 2. 連敗暗調
- [ ] 同一關連輸 1–7 次完全不放寬，第 8 次才開始。檢查：斷言 `v25.11.11 pity starts only after more than 7 losses`。
- [ ] 之後每多輸一次只多調一步，逐次變簡單，不一次變臉。檢查：斷言 `v25.11.11 pity eases gradually`。
- [ ] 只調下方佇列順序；盤面、木箱、箱子數量與數字、連體都不變。檢查：斷言 `v25.11.11 pity only reorders the queue`。
- [ ] 放寬後仍可解，且過關後歸零。檢查：斷言 `v25.11.11 pity solvable and reset on win`。
- [ ] 看廣告保連勝時若廣告載入失敗，每天 1 次免費保連勝重試。檢查：斷言 `v25.11.11 daily free keep-streak retry on ad failure`。
- [ ] 玩家看不出被放水，沒有任何提示文字。檢查：同一關連輸 8 次以上並截圖。

- [ ] 看廣告保連勝後關卡可以正常點擊、不會卡住。檢查：斷言 `Post-Keep-Streak level is 100% interactive and NOT frozen`。

## 3. 盤面圖案與配色
- [ ] 主線 120 款、無盡 108 款原創圖案，長間隔輪替。檢查：斷言 `v25.11.10 levels.js has >=100 distinct original board templates`、`v25.11.10 levels.js enforces >=50-level minimum repeat gap`、`v25.11.10 endless.js Lv.201-350 rotates >=100 distinct templates with >=50-level gap`。
- [ ] 重點關卡圖案不變：Lv.30 富士山、Lv.46 編織·格紋、Lv.80 戴珍珠耳環的少女、Lv.100 星夜、Lv.126 漢堡。檢查：斷言 `v25.11.5 highlight boards`。
- [ ] 以可愛食物、動物、風景為主，少量名畫與編織紋，沒有亂碼盤面。檢查：斷言 `v25.11.5 boards are mostly cute foods, animals and landscapes`；抽看 Lv.1–200 與 Lv.201–260 縮圖。
- [ ] 非喘息關沒有大片單色塊。檢查：斷言 `v25.11.8 zero giant monolithic single-color slabs on non-easy Lv.3-200`。
- [ ] 溫潤配色、零螢光、同色系最多 2 種深淺且一眼可辨。檢查：斷言 `v25.11.8 warm non-neon 2-shade palettes across all 200 levels`、`v25.11.2 All-200-level senior-friendly color separation`。
- [ ] 外框多樣化，不全是單一外框；外框用溫潤咖啡色。檢查：斷言 `v25.11.6 Lv.5-200 uniform outer-ring ratio <= 35%`、`v25.11.3 Lv.30+ boards use Warm Cocoa Wood Frame`。
- [ ] 手機盤面寬約螢幕 86–90%。檢查：斷言含 `phone board width 86%-92%` 的項目；390×844 截圖。

## 4. 木箱與鎖頭
- [ ] 木箱是立體木紋門板；彩色鎖定框用解鎖色包住外框、十字壓條與中央圓扣，數字白色清楚。檢查：斷言 `v25.11.6 game.js renders ALL crates as 3D Colony Flow!-style wooden shutter doors`、`v25.11.6 game.css styles 3D wooden shutter crates`；截圖 Lv.20 與任一有彩色鎖框的關。
- [ ] 鑰匙與透明鎖頭顏色等於所在格色號。檢查：斷言 `v25.10.0 All-200-level key color === exact cell palette hex`、`v25.11.2 endless.js Lv.201+ key color synced to exact target cell palette hex`。
- [ ] 鑰匙鎖頭零死鎖，吃到鑰匙時鎖頭同步解開。檢查：斷言 `levels 100% solvable (0 key/lock deadlocks)`；試玩 Lv.10。
- [ ] 新機關教學只在第一次登場時出現一次。檢查：斷言 `v25.11.4 debut levels detected from LEVELS data`、`v25.11.4 tutorials only trigger when curId === debut level`。
- [ ] 關卡內沒有囉嗦提示泡泡。檢查：試玩任一關。

## 5. 聲音與開關
- [ ] 進入關卡不播背景音樂，只留音效與震動。檢查：斷言 `v25.11.7 BGM paused immediately on entering a level`、`v25.11.7 BGM stays paused on win -> next level`。
- [ ] 關閉背景音樂立刻靜音。檢查：斷言 `v25.11.7 Home Settings BGM OFF immediately silences BGM`。
- [ ] 關閉音效後所有點擊、消除、過關、按鈕聲都靜音。檢查：斷言 `v25.11.7 ZERO SFX (oscillators/buffers) play while SFX is OFF in Home Settings`、`v25.11.7 ZERO SFX play during gameplay while SFX is OFF`、`v25.11.7 Win SFX silent while SFX is OFF`；逐顆按鈕試。
- [ ] 關閉震動不觸發震動。檢查：斷言 `v25.11.7 navigator.vibrate never called while Vibration is OFF`。
- [ ] 全遊戲 UI 按鈕是低沉溫潤啵聲，且受音效開關控制。檢查：斷言 `v25.11.9 global UI button soft low boop SFX defined`、`v25.11.9 ZERO UI boop oscillators when SFX is OFF`。
- [ ] 過關音效正常播放。檢查：斷言 `v25.11.4 playWinVictorySfx plays decoded win-sfx`。

## 6. 7 連勝禮物
- [ ] 拿到盤面禮物盒時，倉鼠頭上彈出禮物圖示約 1.5 秒並播放禮物音效。檢查：斷言 `v25.11.9 7-streak gift popup preloaded, z-index 9999 & lasts 1550ms`、`v25.11.7 Gift pickup plays gift SFX when SFX is ON`。
- [ ] 連勝開局不自動翻開「？」盒。檢查：斷言 `v25.11.2 Level 8 with winStreak=7 renders >= 2 visible ? mystery boxes`。
- [ ] 神秘三選一只在每 15 連勝出現；重複裝飾不送金幣，可看廣告重抽 1 次。檢查：斷言 `Regression lock: mystery 3-pick gacha only on 15-win streak`、`v25.11.2 Gift box Watch-Ad Reroll strictly gated`。

## 7. 介面排版
- [ ] 等級徽章是立體金屬六角／盾牌，上 Lv 下數字，放在頭像右側不遮臉，不重複顯示。檢查：斷言 `v25.11.5 HUD crest sits to the right of the avatar`、`v25.11.5 old bottom Lv pill is not duplicated`；兩種尺寸截圖首頁。
- [ ] 過關與雙倍獎勵彈窗的小房子在左上角框上，標題與按鈕置中；雙倍獎勵三格等大。檢查：斷言 `Post-2x-ad card shows Level N+1 button, icon-only 3D Home`；兩種尺寸截圖。
- [ ] 失敗彈窗同時有「看廣告保連勝」與「100 金幣保連勝」，小房子在左下角。檢查：兩種尺寸截圖失敗彈窗。
- [ ] 好友邀請 2×2 第四格是立體紅包，下方只有一行「送紅包給朋友」，四格等高置中。檢查：斷言 `v25.11.4 Invite 4th card cover label is the single line 送紅包給朋友 in five languages`、`v25.11.4 Invite 2x2 cards are vertically centered`、`v25.11.4 Friend progress row no longer shows the duplicate 送朋友紅包 button`。
- [ ] 烘焙小隊排版清楚、沒有白底白字。檢查：斷言 `v25.11.3 Baking Squad high-contrast Members tab & 3-zone aligned member rows`。
- [ ] 甜點市集禮包主圖不裁切、道具體驗包 2×2、無限愛心卡置中。檢查：斷言 `v25.11.3 Dessert Shop polished pack-specific CSS`；兩種尺寸截圖商店。
- [ ] 關卡下方左右探頭小倉鼠都在。檢查：斷言 `Regression lock: 390x660 both peeking hamsters stay visible`。
- [ ] 彈窗紅色 ✕ 是正圓且不被遮。檢查：斷言含 `close X is a circle` 的項目。
- [ ] 不使用系統 emoji，文字沒有模糊描邊。檢查：斷言 `contains 0 OS emojis`、`v25.11.2 Game-wide ban on blurry text-stroke`。

## 8. 經濟、商店與送禮
- [ ] 過關 2× 廣告讓可頌金幣、起司塊、粉紅小豬三項都翻倍。檢查：斷言 `Win 2x ad closes after countdown and grants doubled coins`；實際領一次核對三項數值。
- [ ] 每日獎勵 +5／+10／+15，第 1 格免費，第 2–5 格看廣告。檢查：斷言 `Regression lock: Daily ladder +5/+10/+15`、`Regression lock: Daily rows 2-5 watch a rewarded video unless No-Ads is purchased`。
- [ ] 商店看影片 +10 金幣、每日 5 次；裝扮最低 350 金幣。檢查：斷言 `Regression lock: Shop video +10 × 5/day`、`Regression lock: cosmetic price floor >= 350`。
- [ ] 漂流賽 100/60/30、小隊里程碑 30/60/100。檢查：斷言 `Regression lock: Raft rewards 100/60/30`、`Regression lock: Squad milestones 30/60/100`。
- [ ] 紅包單封上限 500、每位好友每日 1 次、每日最多 3 位好友。檢查：在送紅包頁實際操作超過上限。
- [ ] 只能送紅包與道具／道具禮包；裝扮、小屋裝飾、去廣告大禮包不能送。檢查：逐一查看裝扮、裝飾與去廣告頁沒有贈送入口。
- [ ] 黃金可頌通行證標明 US$4.99、效期 3 個月／90 天。檢查：斷言 `v25.11.3 pass.js clearly displays 3-month (90-day) validity`。
- [ ] 去廣告文案寫「永久去強制廣告」。檢查：斷言 `v25.11.2 App Store compliance copy uses explicit 永久去強制廣告`。

## 9. 五語說明一致
- [ ] 改過的規則或數值，所有「？」說明與商品說明都已同步，繁中、簡中、英、日、韓五語一致。檢查：切換五種語言逐一打開相關「？」說明並截圖。
- [ ] 馬卡龍連勝說明四點正確。檢查：斷言含 `Macaron 4 bullets synced` 的項目。
- [ ] 連體與封鎖教學五語齊全。檢查：斷言 `v25.11.2 Data-driven maybeMechTeach() detects real level mechanics`。

## 10. 零回歸
- [ ] `node verify-release.js` 0 FAIL，且沒有刪除或放寬舊斷言。檢查：`git diff <上一版> -- games/07-hamster/verify-release.js`，逐條確認被改動的斷言都有理由。
- [ ] 已改好的東西不能跑掉。檢查：對照 `SUPERVISOR_REPEATED_ISSUES.md` 前 15 名逐項截圖。
- [ ] `index.html` 快取版本號已更新。檢查：`grep -o '?v=[0-9.]*' index.html | sort -u` 只剩新版本號。
- [ ] 試玩全程沒有 console 錯誤。檢查：斷言 `v25.10.0 Zero pageerrors & zero console errors during E2E run`。

## 11. App Store 零「模擬」關卡
- [ ] 正式送審 App Store／Google Play 的版本不得殘留「模擬」「模拟」「Sim」「測試／不會真的扣款」等字樣或假結帳彈窗，並改接真實內購與廣告 SDK。檢查：`grep -n '模擬\|模拟' game.js lobby.js pass.js index.html ../../shared/*.js` 在送審版本必須為 0 筆。
- [ ] 網頁測試版目前仍保留這些字樣；督導每次記錄剩餘筆數，送審前必須清零。檢查：`grep -c '模擬' game.js lobby.js pass.js`。


## 共用抽樣腳本
督導與倉鼠玩家必須使用同一套腳本：`tools/hamster-attempts.js`（每關預估嘗試次數，skillFail N:32，tries = 1/(1-fail)，難度用 cadenceFor），以及 verify-release.js 內的督導前綴抽樣。不要各自另寫抽樣。
