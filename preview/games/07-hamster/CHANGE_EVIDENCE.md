# 倉鼠美食家 v25.11.12-fix1 修改依據（CHANGE_EVIDENCE）

基準版本：v25.11.10（commit `761bafe`）。

## 量測方法
- 模擬器在 `difficulty.js`，搬運只呼叫 `logic.js` 的 `resolve()`。
- 亂點勝率：每關用固定亂數種子跑 100 次隨機點擊。
- 先解再亂點：先照該關正解走 25% 或 50%，之後全部隨機點擊。
- 超級難關解法數：把正解路徑分成前、中、後三段，各段取最窄的一個決策點，計算該點還能過關的選項數，再把三段相乘。某一段沒有三選一以上的決策時，改用該段的二選一決策。內建正解與解題器自行找到的路徑各算一次，取較大值。
- 放寬分數（easeScore）：模擬一般玩家（優先點可吃到的顏色）與隨機點擊的加權勝率。

## 1. 每一下都要動腦（levels.js、difficulty.js、endless.js）
依據：Yu-Ling 2026-12-29 回饋「整體太簡單」「把前面的一兩排解決之後後面都是亂點就會過」。

| 範圍 | 開局亂點 前→後 | 走 25% 後亂點 前→後 | 走 50% 後亂點 前→後 |
|---|---|---|---|
| Lv.1–3 | 100% → 100% | 100% → 100% | 100% → 100% |
| Lv.4 | 100% → 4% | 100% → 0% | 100% → 4% |
| 主線普通 | 16.5% → 0.9% | 88.0% → 1.2% | 98.5% → 1.8% |
| 主線困難 | 11.9% → 0.9% | 88.8% → 0.6% | 95.6% → 1.1% |
| 主線超級難 | 18.7% → 0.3% | 81.9% → 0.1% | 97.5% → 0.4% |
| 無盡普通（201–260） | 88.5% → 1.9% | 92.9% → 1.1% | 96.3% → 1.4% |
| 無盡困難（201–260） | 85.5% → 0.6% | 88.0% → 0.8% | 93.0% → 1.6% |
| 無盡超級難（201–260） | 79.8% → 0% | 100% → 0.3% | 100% → 0.3% |

- 改後每關上限：普通 ≤10%、困難 ≤5%、超級難 ≤2%。Lv.5 起每關前、中、後段都有陷阱決策。
- 做法參考《Colony Flow!》的卡槽原理：箱子數量大於當下吃得到的方塊時會卡住槽位，連體箱會壓縮可用槽位。https://colonyflowguide.com/guides/strategy/
- 用模擬玩家通過率衡量難度，是手遊益智遊戲的常見做法。https://doi.org/10.1155/2024/5592373
- Lv.4–9 原本能被舊的盲點策略（由左到右、由右到左、隨機、貪心）打過，每關 1–5 次成功，現已重排為 0 次。
- 盤面只做少量埋點調整，配色與圖案名稱不變。重點關 Lv.30、46、80、100、126 各只動 0–6 格。
- 截圖（390×844）：`/tmp/v251111_preview/lv4.png`、`lv5.png`、`lv22.png`（困難）、`lv30.png`（超級難）。副本在 `/cursor/stores/store-2c5e411b-eb8d-4a3e-bdf5-b194f655688e/v251111-evidence/`。
- 已知限制：上表是沿內建正解量測。若改沿解題器自行找到的路徑走 50% 再亂點，普通與困難關平均仍約 3–19%。這次已針對最弱的 60 多關重排，整體由 24.9% 降到 16.9%。

## 2. 超級難關只留 1–2 條解法
依據：Yu-Ling「超級難關最好只留一到兩種解答方式」。

| 關卡 | 15 | 30 | 45 | 60 | 75 | 90 | 105 | 120 | 135 | 150 | 165 | 180 | 195 | 210 | 225 | 240 | 255 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 改前 | 36 | 60 | 60 | 18 | 36 | 60 | 36 | 60 | 36 | 48 | 27 | 18 | 27 | 8 | 12 | 18 | 18 |
| 改後 | 1 | 2 | 1 | 1 | 1 | 1 | 1 | 2 | 1 | 2 | 1 | 1 | 1 | 1 | 2 | 2 | 2 |

- 沿解題器路徑先解再亂點，超級難關也都 ≤2%。全部通過 `Logic.replay`，不需道具。

## 3. 喘息關只在超級難關之後出現一次
- 改前：主線 52 關、無盡 201–260 有 24 關是簡單關，困難關後面也接簡單關，而且會連續兩關。
- 改後：主線 16、31、46、61、76、91、106、121、136、151、166、181、196；無盡 211、226、241、256。每關的前一關都是超級難關。困難關後面一律是普通關。
- 研究：鋸齒狀難度曲線，最難的關卡後面接一關較輕鬆的喘息關。https://www.rnftechnologies.com/blog/level-designing-mobile-game-development

## 4. 連敗暗調（game.js、difficulty.js）
- 依據：Yu-Ling「超過七次沒有再想辦法讓他們偷偷地不是一次變臉，但是漸漸的漸漸的變簡單」。
- 改前第 6 次失敗就放寬。改後第 1–7 次完全不變，第 8 次起每多輸一次多調一步，最多 5 步，過關歸零。
- 只交換下方佇列中非連體箱的位置，盤面、木箱、鑰匙、箱子數字、連體都不變。每一步都通過 `Logic.replay`，載入時再用 `Logic.findSolution` 確認。
- Lv.4–260 共 240 個非喘息關都有 4–5 步的漸進階梯，每一步都比前一步容易，單步最多增加 0.28。平均放寬分數：10.4% → 19.9% → 29.7% → 38.2% → 47.3% → 55.8%。
- 超級難關的解法數也逐步放寬，最後一步約 4–6 條。
- 實機檢查：沿用督導的 `pity.js`，在瀏覽器裡 Lv.15 失敗 0、5、6、7 次時佇列不變，8 次起逐步改變。截圖 `/tmp/v251111_preview/review/pity-lv15-fails*.png`。
- 研究：動態難度調整（DDA）用於依玩家表現調整關卡內容。https://doi.org/10.1155/2024/5592373

## 5. 廣告載入失敗的每日 1 次免費保連勝
- 改前這段程式誤放在道具金幣不足的 `payTool()` 裡，真正的保連勝按鈕在廣告失敗時只顯示「沒有廣告」。
- 改後移到 `placement: 'keep-streak'` 的 `onUnavailable`，每天 1 次免費保連勝重試，並附五語提示。

## 6. 無盡關 Lv.201+ 空白盤面
- 改前 `game.js` 呼叫 `HamsterEndless.makeLevel`，但 `endless.js` 只匯出 `getLevel`。督導截圖：`/workspace/hamster-review/endless-v10.png`。
- 改後匯出 `makeLevel`（指向 `getLevel`）。新增瀏覽器實測，實際打開 Lv.201 與 Lv.260，確認盤面格子與佇列都有內容。截圖 `/tmp/v251111_preview/lv201.png`、`lv260.png`。
- Lv.201–350 的佇列預先算好。Lv.351 之後在載入時即時產生，速度較慢，也沒有逐關驗證。

## 7. verify-release.js 鎖定
- 新增上述難度、喘息關、解法數、連敗暗調、無盡關實測的檢查。
- 舊的 `AAA Progressive DDA` 檢查鎖住第 6 次就放寬，已改寫成超過 7 次才啟動。
- `Post-Keep-Streak level is 100% interactive and NOT frozen` 原本是 `assert(true)`。現在會真的觸發失敗、按保連勝，再點一個箱子，確認點擊數與佇列長度確實改變。為此在 `HamsterPlay` 加了唯讀的 `debugState()`。
- 快取版本號改為 `?v=25.11.11`。

## 8. 督導清單
- `SUPERVISOR_CHECKLIST.md` 開頭註明督導也要逐項檢查 `SUPERVISOR_REPEATED_ISSUES.md`。後者由督導整理，原樣提交。


## v25.11.12 最終定案與研究依據（2026-12-30）

### 1. 商店 42 件收藏品金幣定價（2026-12-30 23:07–23:08 Claire 定案）
- 一般款一律原價 +150 金幣；`val_heart_fountain`（愛心大理石噴泉）定為 800；`val_rose_arch`（情人節玫瑰愛心拱門）與原 666／888 特別款統一為 888 金幣；任何一般款不得高於 888 金幣；`lny_cape` 維持免費。
- 合計：**42 件付費收藏品共 25,528 金幣**（詳見 `/workspace/hamster-review/free-coins-per-day.md`）。

#### 一般收藏品（原價 → 新價）
| ID | 名稱 | 原價 | 新價 | 調整 |
|---|---|---:|---:|---|
| `hd_peach_bed` | 粉嫩桃花小花壇 | 350 | 500 | +150 |
| `hd_kumquat_pots` | 開運金桔盆栽 | 350 | 500 | +150 |
| `lny_couplets` | 紅金福字春聯 | 350 | 500 | +150 |
| `lny_mahjong_lamp` | 麻將發財小燈箱 | 738 | 888 | +150 |
| `lny_ingot_cart` | 金元寶招財車 | 420 | 570 | +150 |
| `hd_daruma_doll` | 招福達摩不倒翁 | 360 | 510 | +150 |
| `hd_lion_buddy` | 招財萌萌小舞獅 | 738 | 888 | +150 |

#### 特別款（888 金幣）
| ID | 名稱 | 新價 | 備註 |
|---|---|---:|---|
| `hd_ingot_fountain` | 遇水則發噴泉 | 888 | 特別款 888 |

### 2. 抽獎重複規則與禮物結果畫面最終定案（2026-12-30 23:14–23:21 Claire 定案）
- **完全移除重複保底**：刪除 `lobby.js` 中 `ev.pityDupes >= 3 → weightedPickSeasonal(unowned)` 保底邏輯與五語「連續重複 N/3 必出新款」文案（保留 15/15 慶祝海報按鈕）；重複不再發金幣（+0）、不補 5 分鐘無限愛心；衣櫃／家園不顯示第二件或 `×2` 數量。
- **新款結果畫面**：自動收下，無任何按鈕與叉叉，顯示 `NEW!`＋物品圖示＋名稱約 2 秒後自動進下一關（點擊畫面可提前跳過）。
- **重複結果畫面**：顯示「這個你已經有了」＋唯一廣告按鈕「▶ 看 1 支廣告，再抽 1 次」（五語一致、限 1 次、獨立廣告綠色樣式）＋右上角立即顯示的 44×44px 高對比 `✕`（點擊 `✕` 或暗色背景直接進下一關，無確認窗、無額外廣告；重抽後若仍重複則只留 `✕`）。
- **參考依據**：
  - Google AdMob Rewarded Ads Policy（明確標示觀看廣告條件與可自由關閉）：https://support.google.com/admob/answer/7313578
  - Apple Human Interface Guidelines — Minimum 44×44 pt touch target：https://developer.apple.com/design/human-interface-guidelines/layout
  - Unity LevelPlay Rewarded Video Placement Best Practices：https://docs.unity.com/grow/en-us/levelplay/rewarded-video-best-practices

### 3. 每 10 關一輪節奏與留存研究功能（2026-12-30 23:21）
- **每 10 關一輪節奏**：`endless.js` `paceFor(id)` 與主線 `Difficulty.cadenceFor(id)` 統一（尾數 0 超級難關、尾數 1 與 5 爽關喘息、尾數 3 與 8 困難關，高難關絕不連續），並同步更新 `SUPERVISOR_CHECKLIST.md` 與 `SUPERVISOR_REPEATED_ISSUES.md`。
- **失敗畫面真實進度**：顯示本局完成百分比與剩餘盒子數（五語）；僅在完成 ≥ 85% 或剩餘 ≤ 3 盒時才顯示「差一點點就過關了」。
- **過關畫面目標倒數**：顯示距 7 連勝禮物還差幾勝、距下一階段寶箱還差幾關（五語）。
- **非自願中斷自動續關**：監聽 `visibilitychange`（hidden）與 `pagehide` 保存關卡中途狀態（`puzzle10:hamster-midlevel-v1`），重開同關自動續玩；主動按回首頁／重來仍清除快照並依原規則扣愛心。
- **研究來源**：
  - King Difficulty & Complexity Staircase：https://www.pocketgamer.biz/crafting-candy-crushs-difficulty-blockers-level-design-ai-and-the-complexity-staircase/
  - Rao Fernandes & Levieux (2023) Difficulty Curves：https://link.springer.com/chapter/10.1007/978-3-031-20212-4_11
  - Larche et al. (2017) Near-Miss Effects：https://europepmc.org/articles/PMC5445157
  - Debeauvais (2016) Casual Game Retention：https://escholarship.org/uc/item/6k3357qx
  - Kivetz et al. (2006) Goal-Gradient Hypothesis：https://papers.ssrn.com/sol3/papers.cfm?abstract_id=2733214
  - Ghibellini & Meier (2025) Mobile Micro-Sessions：https://www.nature.com/articles/s41599-025-05000-w
  - Facebook Gaming Genre & Great Games Report：https://investgame.net/wp-content/uploads/2023/08/Genre-and-Great-Games-Report.pdf


### 4. Colony Flow Lv.1–80 對標功能與無盡關效能預計算（2026-12-31）
- **道具分段解鎖（Lv.3 / 6 / 9 / 16）**：`game.js` `unlockAt = { slot: 3, shuffle: 6, ret: 9, vac: 16 }`，未解鎖按鈕維持可見並以高對比膠囊標示五語「第 N 關解鎖」，達標關卡彈出獨立解鎖介紹畫面，且保留使用前確認視窗（實測截圖：`/workspace/v251112-work/ui/booster-lv1-locked-iphone.png`、`booster-lv3-unlock-iphone.png`）。
- **超級難關通關慶祝加大**：`showWin()` 於 `paceTier === 'super'` 加上 `.is-win-super` 與金色脈動橫幅「👑 超級難關制霸！+15 金幣」（五語一致，金幣維持 3 / 3 / 5 / 15）。
- **無盡關 Lv.261–500 預計算（載入 < 1 秒）**：於 `endless.js` `TUNED` 補齊 116 個 Lv.261–500 預計算關卡；Chromium 實測載入時間（皆 0 JS 錯誤）：
  - iPhone (390×844)：Lv.201 **380ms**、Lv.260 **425ms**、Lv.351 **260ms**、Lv.500 **860ms**
  - iPad (768×1024)：Lv.201 **218ms**、Lv.260 **420ms**、Lv.351 **244ms**、Lv.500 **835ms**
  - 截圖：`/workspace/v251112-work/ui/endless-iphone-lv351.png`、`endless-ipad-lv500.png`
- **禮物結果畫面 iPhone + iPad 雙裝置 E2E 通過**：
  - iPad 重複路徑（`gift-dup-ipad.png`）：單一「這個你已經有了」標題＋44×44px `✕`＋「▶ 看 1 支廣告，再抽 1 次」，點暗色背景直進 Level 2。
  - iPad 新款路徑（`gift-new-ipad.png`）：`NEW!`＋物品＋名稱、0 按鈕、0 叉叉、自動收下，點畫面提前直進 Level 2。


## 免費金幣與 42 件全收集重算（現行定案：移除 3 次重複保底，重複僅 1 次看廣告重抽、0 金幣）

> 【模擬】困難關過關金幣改為 6 後重算。對應 `/workspace/hamster-review/free-coins-per-day.md` 重算（2026-12-31 01:40 Asia/Taipei，純計算、不改遊戲數值與價格、道具解鎖不加送免費道具）。
> 現行規則：過關金幣 爽關 3／一般 3／困難 6／超級難 15（每 10 關 48 金幣）；重玩已過關卡 **0 金幣**；階段寶箱 50 金幣；廣告里程碑 125 金幣；42 件商店付費收藏總價 **25,528 金幣**（均價 **607.8 金幣**）；7 連勝抽獎 **無 3 次重複保底**，抽到重複僅能看 1 次廣告重抽（0 金幣、無愛心補償）；好友紅包僅儲值金幣可贈送（不計入免費收入）。

### 一、每日免費金幣分項明細（2h＝30 關／日，3h＝45 關／日）

| 情境 | 過關金幣 | 過關 2× 廣告 | 階段寶箱 (50/10關) | 廣告里程碑 (3/6/10) | 每日活動合計* | 市集影片抽獎金幣 | 每日現金幣合計（含市集抽獎） | 7 連勝抽獎等效日均價值** |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **2h · 不看 2×** | 144.0 | 0.0 | 150.0 | 0.0 | 379.4 | 27.0 | **700.4** | 7 連勝抽獎另計（見下） |
| **2h · 1/3 關 2×** | 144.0 | 48.0 | 150.0 | 125.0 | 379.4 | 27.0 | **873.4** | 7 連勝抽獎另計（見下） |
| **2h · 每關 2×** | 144.0 | 144.0 | 150.0 | 125.0 | 379.4 | 27.0 | **969.4** | 7 連勝抽獎另計（見下） |
| **3h · 不看 2×** | 216.0 | 0.0 | 225.0 | 0.0 | 423.9 | 27.0 | **891.9** | 7 連勝抽獎另計（見下） |
| **3h · 1/3 關 2×** | 216.0 | 72.0 | 225.0 | 125.0 | 423.9 | 27.0 | **1,088.9** | 7 連勝抽獎另計（見下） |
| **3h · 每關 2×** | 216.0 | 216.0 | 225.0 | 125.0 | 423.9 | 27.0 | **1,232.9** | 7 連勝抽獎另計（見下） |

- *「每日活動合計」含：接金幣小遊戲（2h: 30／3h: 45）、15 連勝三選一（14／21）、每日獎勵階梯（30）、甜點市集免費（5）＋看片拿金幣（50）、通行證免費軌（45／67.5）、每日拍照（50）、賀卡（50）、烘焙小隊送心（15）＋週里程碑日均（27.1）、24h 競賽（60）、月榜日均（3.3）。
- ** 10,000 次蒙地卡羅模擬（依 `v25-assets.js` `LNY_ITEMS` 實際權重、**移除 3 次重複保底**、僅限重複時看 1 次廣告重抽、0 金幣補償）：15 款新年獎池中 12 款與 42 件商店付費收藏重疊（總值 **7,526 金幣**）；在 15–26 天內玩家可抽 65–110+ 次，即使無 3 次重複保底仍幾乎 100% 抽滿全部 12 款重疊收藏（平均省 **7,525–7,526 金幣**）。

### 二、收齊全部 42 件（25,528 金幣）天數與「僅計過關＋2× 廣告」單件天數

| 情境 | 純金幣收齊 42 件（不含 7 連勝抽獎） | 含 7 連勝抽獎收齊 42 件（無保底、1 次重抽） | 僅計過關＋2× 金幣／日 | 僅計過關＋2× 買 1 件均價 (607.8) | 買 500 一般款 | 買 670 進階款 | 買 888 特別款 |
|---|---:|---:|---:|---:|---:|---:|---:|
| **2h · 不看 2×** | **36.4 天** | **25.7 天** | 144 | **4.22 天** | 3.47 天 | 4.65 天 | 6.17 天 |
| **2h · 1/3 關 2×** | **29.2 天** | **20.6 天** | 192 | **3.17 天** | 2.60 天 | 3.49 天 | 4.63 天 |
| **2h · 每關 2×** | **26.3 天** | **18.6 天** | 288 | **2.11 天** | 1.74 天 | 2.33 天 | 3.08 天 |
| **3h · 不看 2×** | **28.6 天** | **20.2 天** | 216 | **2.81 天** | 2.31 天 | 3.10 天 | 4.11 天 |
| **3h · 1/3 關 2×** | **23.4 天** | **16.5 天** | 288 | **2.11 天** | 1.74 天 | 2.33 天 | 3.08 天 |
| **3h · 每關 2×** | **20.7 天** | **14.6 天** | 432 | **1.41 天** | 1.16 天 | 1.55 天 | 2.06 天 |

## Lv.1–80 關鍵轉折、前 1–2 排最佳解後隨機點擊勝率與通關次數分布（Colony Flow! 對標驗收）

> 驗收門檻（Claire 2026-12-31 00:12）：爽關（尾數 1、5）不限；一般 ≤ 20%；困難 ≤ 5%；超級難 ≈ 0%（≤ 1%）。
> 模擬方式：沿最佳解先走完前 1 排（K 步）與前 2 排（2K 步），之後完全隨機點擊 100 次計算勝率；並以熟練玩家模型（skillFail）估算認真玩家期望通關次數。

### 分級彙總（Lv.1–80）

| 難度 | 關數 | 前 1 排最佳解後隨機勝率（平均／最大） | 前 2 排最佳解後隨機勝率（平均／最大） | 熟練玩家首試卡關率（平均） | 超標關數 |
|---|---:|---:|---:|---:|---:|
| easy | 17 | 14.5% / 100% | 13.0% / 100% | 0.4% | 0 |
| normal | 43 | 3.2% / 100% | 3.5% / 100% | 3.9% | 0 |
| hard | 12 | 0.3% / 1% | 0.5% / 5% | 58.9% | 0 |
| super | 8 | 0.0% / 0% | 0.1% / 1% | 63.3% | 0 |

### 逐關明細（Lv.1–80）

| 關卡 | 難度 | 關鍵轉折可行走法數 (前/中/後) | 走 1 排最佳解後隨機勝率 | 走 2 排最佳解後隨機勝率 | 熟練首試卡關率 | 期望通關次數 | 門檻 |
|---|---|---|---:|---:|---:|---:|---|
| Lv.1 | easy | - | 100% | 100% | 0% | 1.0 | PASS |
| Lv.2 | easy | - | 100% | 100% | 0% | 1.0 | PASS |
| Lv.3 | normal | - | 100% | 100% | 0% | 1.0 | PASS |
| Lv.4 | normal | 4 | 1% | 9% | 13% | 1.1 | PASS |
| Lv.5 | easy | - | 4% | 1% | 0% | 1.0 | PASS |
| Lv.6 | normal | 3 | 2% | 3% | 0% | 1.0 | PASS |
| Lv.7 | normal | 3 | 0% | 0% | 0% | 1.0 | PASS |
| Lv.8 | normal | 4 | 0% | 0% | 0% | 1.0 | PASS |
| Lv.9 | normal | 3 | 3% | 2% | 0% | 1.0 | PASS |
| Lv.10 | super | 2/2/1 | 0% | 0% | 69% | 3.2 | PASS |
| Lv.11 | easy | - | 0% | 0% | 0% | 1.0 | PASS |
| Lv.12 | normal | 3 | 0% | 0% | 0% | 1.0 | PASS |
| Lv.13 | normal | 3 | 10% | 4% | 0% | 1.0 | PASS |
| Lv.14 | normal | 5 | 1% | 7% | 0% | 1.0 | PASS |
| Lv.15 | easy | - | 0% | 0% | 0% | 1.0 | PASS |
| Lv.16 | normal | 4 | 0% | 0% | 0% | 1.0 | PASS |
| Lv.17 | normal | 3 | 0% | 0% | 6% | 1.1 | PASS |
| Lv.18 | hard | 3 | 0% | 0% | 75% | 4.0 | PASS |
| Lv.19 | normal | 3 | 0% | 0% | 6% | 1.1 | PASS |
| Lv.20 | super | 1/2/2 | 0% | 0% | 88% | 8.0 | PASS |
| Lv.21 | easy | - | 0% | 0% | 0% | 1.0 | PASS |
| Lv.22 | normal | 5 | 0% | 0% | 0% | 1.0 | PASS |
| Lv.23 | normal | 3 | 1% | 0% | 0% | 1.0 | PASS |
| Lv.24 | normal | 4 | 0% | 0% | 0% | 1.0 | PASS |
| Lv.25 | easy | - | 0% | 0% | 0% | 1.0 | PASS |
| Lv.26 | normal | 3 | 0% | 0% | 0% | 1.0 | PASS |
| Lv.27 | normal | 3 | 0% | 0% | 0% | 1.0 | PASS |
| Lv.28 | hard | 4 | 1% | 0% | 75% | 4.0 | PASS |
| Lv.29 | normal | 4 | 0% | 0% | 13% | 1.1 | PASS |
| Lv.30 | super | 1/1/2 | 0% | 0% | 75% | 4.0 | PASS |
| Lv.31 | easy | - | 0% | 0% | 0% | 1.0 | PASS |
| Lv.32 | normal | 3 | 1% | 0% | 0% | 1.0 | PASS |
| Lv.33 | hard | 3/3 | 1% | 0% | 56% | 2.3 | PASS |
| Lv.34 | normal | 3 | 0% | 0% | 0% | 1.0 | PASS |
| Lv.35 | easy | - | 13% | 3% | 0% | 1.0 | PASS |
| Lv.36 | normal | 5 | 1% | 0% | 0% | 1.0 | PASS |
| Lv.37 | normal | 3 | 0% | 0% | 13% | 1.1 | PASS |
| Lv.38 | hard | 2/3 | 0% | 0% | 56% | 2.3 | PASS |
| Lv.39 | normal | 4 | 1% | 0% | 13% | 1.1 | PASS |
| Lv.40 | super | 2/2/1 | 0% | 0% | 69% | 3.2 | PASS |
| Lv.41 | easy | - | 7% | 5% | 0% | 1.0 | PASS |
| Lv.42 | normal | 4 | 0% | 0% | 0% | 1.0 | PASS |
| Lv.43 | hard | 2/2 | 1% | 0% | 75% | 4.0 | PASS |
| Lv.44 | normal | 5 | 0% | 0% | 6% | 1.1 | PASS |
| Lv.45 | easy | - | 0% | 0% | 6% | 1.1 | PASS |
| Lv.46 | normal | 4 | 0% | 0% | 13% | 1.1 | PASS |
| Lv.47 | normal | 3 | 0% | 1% | 6% | 1.1 | PASS |
| Lv.48 | hard | 3/3 | 1% | 5% | 38% | 1.6 | PASS |
| Lv.49 | normal | 3 | 1% | 2% | 6% | 1.1 | PASS |
| Lv.50 | super | 2/2/2 | 0% | 1% | 50% | 2.0 | PASS |
| Lv.51 | easy | - | 9% | 1% | 0% | 1.0 | PASS |
| Lv.52 | normal | 3 | 2% | 1% | 6% | 1.1 | PASS |
| Lv.53 | hard | 3/3 | 0% | 0% | 44% | 1.8 | PASS |
| Lv.54 | normal | 3 | 1% | 1% | 0% | 1.0 | PASS |
| Lv.55 | easy | - | 10% | 0% | 0% | 1.0 | PASS |
| Lv.56 | normal | 5 | 1% | 4% | 13% | 1.1 | PASS |
| Lv.57 | normal | 4 | 0% | 1% | 6% | 1.1 | PASS |
| Lv.58 | hard | 3/2 | 0% | 0% | 75% | 4.0 | PASS |
| Lv.59 | normal | 3 | 3% | 2% | 13% | 1.1 | PASS |
| Lv.60 | super | 2/1/2 | 0% | 0% | 50% | 2.0 | PASS |
| Lv.61 | easy | - | 0% | 3% | 0% | 1.0 | PASS |
| Lv.62 | normal | 4 | 0% | 0% | 0% | 1.0 | PASS |
| Lv.63 | hard | 2/2 | 0% | 0% | 44% | 1.8 | PASS |
| Lv.64 | normal | 5 | 0% | 5% | 0% | 1.0 | PASS |
| Lv.65 | easy | - | 1% | 3% | 0% | 1.0 | PASS |
| Lv.66 | normal | 3 | 0% | 3% | 0% | 1.0 | PASS |
| Lv.67 | normal | 3 | 0% | 0% | 6% | 1.1 | PASS |
| Lv.68 | hard | 2/2 | 0% | 0% | 69% | 3.2 | PASS |
| Lv.69 | normal | 3 | 0% | 0% | 0% | 1.0 | PASS |
| Lv.70 | super | 2/1/1 | 0% | 0% | 50% | 2.0 | PASS |
| Lv.71 | easy | - | 0% | 5% | 0% | 1.0 | PASS |
| Lv.72 | normal | 3 | 0% | 1% | 0% | 1.0 | PASS |
| Lv.73 | hard | 2/2 | 0% | 0% | 63% | 2.7 | PASS |
| Lv.74 | normal | 3 | 0% | 0% | 13% | 1.1 | PASS |
| Lv.75 | easy | - | 2% | 0% | 0% | 1.0 | PASS |
| Lv.76 | normal | 4 | 0% | 2% | 6% | 1.1 | PASS |
| Lv.77 | normal | 5 | 0% | 0% | 13% | 1.1 | PASS |
| Lv.78 | hard | 2/2 | 0% | 1% | 38% | 1.6 | PASS |
| Lv.79 | normal | 5 | 8% | 1% | 0% | 1.0 | PASS |
| Lv.80 | super | 1/2/1 | 0% | 0% | 56% | 2.3 | PASS |
### 全 260 關無道具可解與困難／超級難關嘗試次數分布（Lv.1–260）

- **無道具 100% 可解驗證**：Logic.replay(lv).ok 通過 **260 / 260**（Lv.1–200 主線 200/200 + Lv.201–260 無盡 60/60，全程零道具）。
- **連敗暗調（Pity Ladder）**：158 個主線非爽關 + 48 個無盡非爽關已預先建置漸進式底部佇列微調（僅於連敗 **>7 次** 後觸發，絕不更動盤面與外圍箱子）。
- **困難關（48 關）熟練玩家嘗試次數分布**：平均首試卡關率 57.6%，期望嘗試次數 P25 / 中位數 / 平均 / P75 = 1.78 / 2.29 / 2.61 / 3.2 次。
- **超級難關（26 關）熟練玩家嘗試次數分布**：平均首試卡關率 68.0%，期望嘗試次數 P25 / 中位數 / 平均 / P75 = 2 / 3.2 / 4.09 / 5.33 次。


## v25.11.12-fix1 修正紀錄（2026-12-31）

### Claire 核准紀錄（原文）
- **2026-12-26**：兩種去廣告方案都包含離線遊玩、200 金幣、4 種道具各 ×1、30 分鐘無限愛心（US$3.99＝30 天去廣告，作為價格錨點保留）；永久去廣告 US$7.99（2026-12-30 19:24 定案）。
- **2026-12-28 01:15**：「那如果你直接買強制廣告大禮包就直接有包含永久黃金可頌通行證這樣子很划算啊，而且$9.99還蠻算一個錢的吧」
- **2026-12-31 09:39**：超級難關首次過關贈送 15 分鐘無限愛心。
- **2026-12-31 09:41–09:42**：好友分頁（好友上限 300、每日送出 30／領取 30、每位好友每日 1 次、可回送）。參考：Candy Crush 每日可收 20 顆、好友上限 1,000；Pikmin Bloom 每位好友每日 1 張明信片、上限 650；Gardenscapes 好友上限 300；Pokémon GO 好友上限 650。

### 各項修正
- **盤面美術**：Lv.3 晴空帆船、Lv.6 香酥可頌、Lv.10 草莓奶油蛋糕、Lv.30 富士山重繪為清楚可辨的像素圖；眼睛／腮紅只畫在動物／角色盤面（`wantFace`）；Lv.30 木箱移離雪頂。Lv.6、Lv.10、Lv.30 無大面積單色塊（bigSlab=0），Lv.6 保留前／中／後三段關鍵轉折（tp=[8,11,6]），且 Lv.4–9 與 Lv.10+ 盲點機器人勝率皆為 0%。
- **愛心扣除 (#10)**：保留連勝（看廣告／100 金幣）時改用 `deductHeartKeepStreak()` → `api.deduct()`。修正前兩種路徑都停在 7/7；修正後 100 金幣 7/7→6/7、廣告 6/7→5/7，連勝維持 6。截圖：`/workspace/v251112-fix1-work/evidence/heart-{before,after}-*.png`。
- **評分彈窗時機**：延後到回到大廳 `goHome()` 才顯示（`__hamPendingRatingPrompt`），遊戲中或有彈窗時不顯示。依據 Apple Human Interface Guidelines「Ratings and reviews」：在使用者完成一項任務或流程之後再請求評分，不要打斷進行中的操作。
- **鎖定道具標籤對比**：鎖定按鈕不再整體變淡，標籤 11px 白字 #FFFFFF 配深棕底 #3A1C0C，對比 > 12:1。
- **好友分頁**：上限 300、每日送出／領取 30/30、每位好友每日 1 次、領取＋回送、愛心滿時保留收件、可用 ID／連結／小隊加入。300 位好友效能：iPhone 開啟 43 ms、+0.121 MB、7 個 DOM 列、47 FPS；iPad 開啟 58 ms、+0.119 MB、7 個 DOM 列、32 FPS。
- **精簡文字**：玩家可見文字無多餘裝飾符號（※、→、»、!!），無可見 v25.x 版本號。
- **經濟**：困難關過關金幣 5 → 6；季節加購 `SEASONAL_EXTRA_PRICES`（lny_lights、lny_blossom、lny_banner2027）350 → 500；每日免費無限愛心 15 分鐘；超級難關首次過關 15 分鐘無限愛心。
- **全畫面稽核**：5 語言 × 3 尺寸（iPhone 390×844、iPad 768×1024、iPad 1024×768）× 8 畫面 = 120 項，違規 0。
- **iPad 首頁倉鼠**：y 631 → 684（`7a50aaac`，`lobby.css:10722`）。

### 困難／超級難關熟練玩家期望嘗試次數（BEFORE → AFTER，模擬）

> 未針對待定的 3–4／5–6 次目標調整難度；以下僅如實回報。

| 類別 | BEFORE 平均 | AFTER 平均 |
|---|---:|---:|
| 困難關（48 關） | 2.61 | 2.60 |
| 超級難關（26 關） | 4.09 | 4.33 |

| 超級難關 | BEFORE | AFTER | 標記 |
|---|---:|---:|---|
| Lv.10 | 3.2 | 8 |  |
| Lv.20 | 8 | 8 |  |
| Lv.30 | 4 | 5.33 |  |
| Lv.40 | 3.2 | 3.2 |  |
| Lv.50 | 2 | 2.67 | <3 |
| Lv.60 | 2 | 4 |  |
| Lv.70 | 2 | 2 | <3 |
| Lv.80 | 2.29 | 2.29 | <3 |
| Lv.90 | 4 | 4 |  |
| Lv.100 | 8 | 8 |  |
| Lv.110 | 2 | 2 | <3 |
| Lv.120 | 4 | 4 |  |
| Lv.130 | 2 | 2 | <3 |
| Lv.140 | 2 | 2 | <3 |
| Lv.150 | 2.29 | 2.29 | <3 |
| Lv.160 | 8 | 8 |  |
| Lv.170 | 4 | 4 |  |
| Lv.180 | 8 | 5.33 |  |
| Lv.190 | 2 | 2 | <3 |
| Lv.200 | 8 | 8 |  |
| Lv.210 | 3.2 | 3.2 |  |
| Lv.220 | 2.67 | 2.67 | <3 |
| Lv.230 | 4 | 4 |  |
| Lv.240 | 5.33 | 5.33 |  |
| Lv.250 | 2.29 | 2.29 | <3 |
| Lv.260 | 8 | 8 |  |

- 超級難關 >8 次：0 關。超級難關 <3 次：10 關（Lv.50、70、80、110、130、140、150、190、220、250）。
- 500 次純隨機與 solverPath 前 2 排後隨機：26 個超級難關超標 0（BAD_SUPER_LOCK: []）。

### 7 連勝保留廣告模擬（verify-release 熟練玩家模型）
- 每個 7 連勝禮物平均保留連勝廣告 1.37 次（允許 0.8–2.0），最差區間 2.31（≤ 2.5）。
- 完全不用廣告的 7 連勝佔 15.0%（允許 3–30%）。
- 認真玩家在兩次卡關之間平均連勝 4.12 關；卡關集中在困難／超級難（0.92），無相鄰兩關同時卡關。

## v25.11.12-fix2 修正紀錄（2026-12-31）

### AD-3：Lv.20

- 依據：Claire 2026-12-31 09:35（D23），超級困難關約 5–6 次通過，不比螞蟻難，也不能太簡單。
- 參考：/workspace/hamster-review/colony-flow-superhard-research.md。Colony Flow! 的難度來自卡槽管理與機關（https://colonyflow-guide.com/guides/hard-levels/）；Pixel Flow! 的難關主要取決於佇列順序與畫面障礙（https://game-kitchen.com/pixel-flow/）。因此優先調整佇列。Colony Flow! 未公開官方嘗試次數。
- 實際畫面：/workspace/v251112-fix2-work/before-lv20.png（390×844）。盤面圖案、連結箱與蓋牌位置保留，只調整下列佇列或障礙數值。
- 變更（從 0 起算的 [欄, 列, 欄, 列]）：交換 [0,2,2,3]；交換 [1,8,3,8]。
- 木箱：[23] → [23]；封鎖欄：[] → []。
- 連敗輔助階梯：重新建立，維持漸進變簡單。 啟動時機不變，第 8 次失敗後才開始。
- 重排前已呼叫 Logic.findSolution()；調整後 Logic.replay(level).ok = true（5 格、不用道具）。
- 估計嘗試次數：16.00 → 5.33；另一組 64 次模擬：64 次皆未過關 → 5.82。
- 關鍵決定可行路線：1/2/2；純隨機勝率 0；隨機接續 [0,0.01]、[0,0]、[0,0,0]；固定盲點策略勝場 {"ltr":0,"rtl":0,"rnd":0,"greedy":0,"greedyFull":0}。
- 模擬存檔：evidence/fix2/difficulty-before-lv20.json、evidence/fix2/difficulty-after-lv20.json。

### AD-5 與經濟模型共用每日假設

- 依據：/workspace/v251112-fix1-work/ad5-audit.md 記錄舊 AD-5 為每天 68.74 關，經濟模型為每天 2 小時 30 關。兩者都要求每天 2 小時。
- 共用假設沿用既有經濟文件（/workspace/hamster-review/free-coins-per-day.md）：每天主動遊玩 120 分鐘、30 關，平均每關含重試 4 分鐘。Claire 未另外指定每日關數；若團隊要改用其他假設，需由 Claire 確認。
- 參考：/workspace/hamster-review/colony-flow-lv1-80-benchmark.md 記錄 Colony Flow! 第 5–80 關攻略長度中位數約 60–178.5 秒，尚未計入重試；因此每關含重試 4 分鐘比舊 AD-5 的每次嘗試 15 秒加每步 1 秒更接近該資料。
- tools/hamster-daily-model.js 為 AD-5 與經濟計算提供同一組假設。每關的 4 分鐘平均分給該關各次嘗試；愛心等待會推進遊戲時鐘，但不計入 120 分鐘主動遊玩。這是模型假設，不是實測。
- 經濟長期收入沿用原表的 Lv.31–40 循環；另列首日 Lv.1–30 的實際過關收入。價格、獎勵與經濟規則未改。AD-5 維持只報告數字；舊時間估計保留為對照。
- 獨立的每步 1.5 秒愛心等待閘門不變。

### AD-3：Lv.100

- 依據：Claire 2026-12-31 09:35（D23），超級困難關約 5–6 次通過，不比螞蟻難，也不能太簡單。
- 參考：/workspace/hamster-review/colony-flow-superhard-research.md。Colony Flow! 的難度來自卡槽管理與機關（https://colonyflow-guide.com/guides/hard-levels/）；Pixel Flow! 的難關主要取決於佇列順序與畫面障礙（https://game-kitchen.com/pixel-flow/）。因此優先調整佇列。Colony Flow! 未公開官方嘗試次數。
- 實際畫面：/workspace/v251112-fix2-work/before-lv100.png（390×844）。盤面圖案、連結箱與蓋牌位置保留，只調整下列佇列或障礙數值。
- 變更（從 0 起算的 [欄, 列, 欄, 列]）：交換 [0,2,1,4]；{"cycle":[[0,2,0,0],[0,0,0,1]]}；交換 [1,11,2,10]；{"sealed":32}；{"crate":55}；交換 [3,12,3,9]；交換 [1,2,3,11]；交換 [3,7,3,4]。
- 木箱：[60] → [55]；封鎖欄：[{"col":3,"n":35}] → [{"col":3,"n":32}]。
- 連敗輔助階梯：重新建立，維持漸進變簡單。 啟動時機不變，第 8 次失敗後才開始。
- 重排前已呼叫 Logic.findSolution()；調整後 Logic.replay(level).ok = true（5 格、不用道具）。
- 估計嘗試次數：10.67 → 4.57；另一組 64 次模擬：21.33 → 4.00。
- 關鍵決定可行路線：1/2/2；純隨機勝率 0；隨機接續 [0,0]、[0,0]、[0,0,0]；固定盲點策略勝場 {"ltr":0,"rtl":0,"rnd":0,"greedy":0,"greedyFull":0}。
- 模擬存檔：evidence/fix2/difficulty-before-lv100.json、evidence/fix2/difficulty-after-lv100.json。

### AD-3：Lv.200

- 依據：Claire 2026-12-31 09:35（D23），超級困難關約 5–6 次通過，不比螞蟻難，也不能太簡單。
- 參考：/workspace/hamster-review/colony-flow-superhard-research.md。Colony Flow! 的難度來自卡槽管理與機關（https://colonyflow-guide.com/guides/hard-levels/）；Pixel Flow! 的難關主要取決於佇列順序與畫面障礙（https://game-kitchen.com/pixel-flow/）。因此優先調整佇列。Colony Flow! 未公開官方嘗試次數。
- 實際畫面：/workspace/v251112-fix2-work/before-lv200.png（390×844）。盤面圖案、連結箱與蓋牌位置保留，只調整下列佇列或障礙數值。
- 變更（從 0 起算的 [欄, 列, 欄, 列]）：交換 [0,3,4,5]；交換 [3,5,2,6]。
- 木箱：[60,65] → [60,65]；封鎖欄：[{"col":3,"n":35}] → [{"col":3,"n":35}]。
- 連敗輔助階梯：重新建立，維持漸進變簡單。 啟動時機不變，第 8 次失敗後才開始。
- 重排前已呼叫 Logic.findSolution()；調整後 Logic.replay(level).ok = true（5 格、不用道具）。
- 估計嘗試次數：16.00 → 6.40；另一組 64 次模擬：64.00 → 7.11。
- 關鍵決定可行路線：1/2/1；純隨機勝率 0；隨機接續 [0,0.02]、[0,0]、[0,0,0]；固定盲點策略勝場 {"ltr":0,"rtl":0,"rnd":0,"greedy":0,"greedyFull":0}。
- 模擬存檔：evidence/fix2/difficulty-before-lv200.json、evidence/fix2/difficulty-after-lv200.json。

### D23：記錄 Claire 09:35 的難度目標

- 依據：/workspace/v251112-fix1-work/CLAIRE_DECISIONS_PENDING.md 中 Claire 2026-12-31 09:35 原話。DECISIONS.md D23 已逐字記錄該原話並更新對應雜湊。
- 困難 3–4 次、超級難 5–6 次記為目標；AD-3 的硬性 FAIL 門檻仍是每個超級難關 ≤ 8 次，沒有新增嚴格門檻。

### Lv.100／Lv.200 目標差異

- Lv.100 調整後畫面：/workspace/v251112-fix2-work/after-lv100.png；Lv.200：/workspace/v251112-fix2-work/after-lv200.png。兩關盤面圖案不變。
- Lv.100 為 4.57 次、Lv.200 為 6.40 次，均符合 AD-3 ≤ 8，但沒有剛好落在 5–6 次。這兩關的搜尋中，較多候選失敗於盲點通關、隨機通關、關鍵決定或漸進連敗輔助；未放寬這些檢查。
- Lv.200 另有一組候選為 4.57 次（另一組 64 次模擬 5.82）；選用 6.40 次，使最後一關仍明顯比困難關目標 3–4 次難。兩組都在 AD-3 範圍內，可由 Claire 試玩後決定。

### 愛心等待閘門（每步 1.5 秒）

- 依據：/workspace/hamster-review/WORKING-MODEL.md 第 12、12a 項；/workspace/v251112-fix1-work/heart-sim.md；/workspace/hamster-review/v251112-fix1/RECHECK-a41dd23.md。
- tools/hamster-heart-game.js 讀取遊戲 lobby.js 的實際愛心函式。單次等待從愛心歸零（包含一局結束時剛好歸零）開始，到下一局可以開始為止。每步 1.5 秒，單次或每 10 關平均等待超過 5 分鐘即 FAIL；保留原有 1.0 秒檢查。

| 條件 | 調整前每 10 關平均（分） | 調整前單次最長（分） | 調整後每 10 關平均（分） | 調整後單次最長（分） |
|---|---:|---:|---:|---:|
| 實際遊戲愛心邏輯，1.5 秒／步 | 7.96 | 4.23 | 2.59 | 4.23 |
| 原模型，1.5 秒／步 | 7.74 | 4.23 | 2.46 | 4.23 |
| 原模型，1.0 秒／步 | 4.82 | 4.40 | 0.92 | 4.40 |

- 限制：現行遊戲每 5 分鐘回復 1 顆愛心，且愛心在一局結束時扣除，所以現行規則下單次等待仍不會超過 5 分鐘。新定義沒有把現行的 5 分鐘規則變成會自然觸發 FAIL 的情況。
- 反向測試只修改記憶體內的 lobby.js，並固定每關先失敗 2 次，避免測試隨關卡難度改變：回復改為 6 分鐘時，單次等待 5.22 分鐘，FAIL；歸零後漏掉第一顆回復的愛心時，單次等待 7.65 分鐘，FAIL。
- 若團隊希望單次檢查在維持 5 分鐘回復的情況下也能自然失敗，需由督導／Claire 選擇：維持現行定義並保留反向測試；或另外定義要累計的時間（例如把連續多次愛心耗盡合併）。本次沒有新增判定規則。
- 資料：evidence/fix2/hearts-economy-before.json、evidence/fix2/hearts-economy-after.json。

### 共用每日模型結果

- 調整前：每天 30.00 關；AD-5 每個廣告都看，平均 64.10、最多 151；參考口徑（只算第一次失敗的保連勝、1/3 過關看 2×、補愛心）17.07。
- 調整後：每天 30.00 關；AD-5 每個廣告都看，平均 54.02、最多 111；參考口徑（只算第一次失敗的保連勝、1/3 過關看 2×、補愛心）16.15。
- AD-5 參考目標仍為平均 ≤ 6、最多 ≤ 8，兩個口徑都未達標；AD-5 依 15:27 定案只報告。經濟收入數字仍依原有 30 關模型，價格與獎勵未改。

## v25.11.12-fix2 追加：AD-5 插頁廣告與參考分項（只報告）

- 依據：shared/economy-config.js 的 hamsterAds，Lv.1–10 不出現插頁廣告，之後每過 5 關一次。tools/hamster-interstitial-sim.js 執行遊戲實際的 game.js adPlan()、goNextLevel() 及 shared/ads.js；遊戲以 force:true 呼叫插頁廣告。
- 每天 30 關：首日 4 支（Lv.15、20、25、30），第 2–8 天每天 6 支，8 天平均 5.75 支；購買永久去廣告為 0 支。
- 83eb615 的 AD-5 參考值 16.15 = 保連勝（只算第一次失敗）4.07 + 2× 金幣（1/3 過關）10.00 + 補愛心 2.08。
- 插頁廣告另列：參考值加上插頁廣告，首日 20.15，第 2–8 天 22.15。廣告規則未改，AD-5 仍只報告。

## v25.11.12-fix2 追加：全部超級難關難度調整

- 依據：督導裁決（2026-12-31）及 D23。超級難關目標約 5–6 次；少於 4.5 次或超過 8 次為 FAIL。Lv.200 依指示完全保留。
- 參考：/workspace/hamster-review/colony-flow-lv1-80-benchmark.md 與 /workspace/hamster-review/colony-flow-superhard-research.md。調整前畫面：/workspace/v251112-fix2-super/before-lv70.png、before-lv100.png、before-lv110.png。
- 數字為 Diff.skillFail(lv,{N:32}) 換算的估計次數 1/(1−skillFail)，5 格、不用道具。32 次模擬中只有 6 勝剛好落在 5–6 次（5.33 次）。

| 關卡 | 調整前 | 調整後 | 另一組 64 次模擬（調整後） | 狀態 |
|---|---:|---:|---:|---|
| Lv.10 | 6.40 | 6.40 | — | 未改 |
| Lv.20 | 5.33 | 5.33 | — | 未改 |
| Lv.30 | 4.57 | 4.57 | — | 未改 |
| Lv.40 | 2.91 | 5.33 | 4.92 | 已調整 |
| Lv.50 | 3.56 | 5.33 | 4.92 | 已調整 |
| Lv.60 | 4.57 | 4.57 | — | 未改 |
| Lv.70 | 2.29 | 5.33 | 4.92 | 已調整 |
| Lv.80 | 2.00 | 6.40 | 7.11 | 已調整 |
| Lv.90 | 2.91 | 5.33 | 6.40 | 已調整 |
| Lv.100 | 4.57 | 5.33 | 4.57 | 已調整 |
| Lv.110 | 1.52 | 5.33 | 9.14 | 已調整 |
| Lv.120 | 5.33 | 5.33 | — | 未改 |
| Lv.130 | 2.29 | 6.40 | 3.20 | 已調整 |
| Lv.140 | 2.00 | 2.00 | — | 未改；仍低於 4.5，FAIL |
| Lv.150 | 2.00 | 5.33 | 3.76 | 已調整 |
| Lv.160 | 5.33 | 5.33 | — | 未改 |
| Lv.170 | 5.33 | 5.33 | — | 未改 |
| Lv.180 | 6.40 | 6.40 | — | 未改 |
| Lv.190 | 1.88 | 1.88 | — | 未改；仍低於 4.5，FAIL |
| Lv.200 | 6.40 | 6.40 | — | 依指示保留 |
| Lv.210 | 2.91 | 2.91 | — | 未改；仍低於 4.5，FAIL |
| Lv.220 | 1.68 | 5.33 | 8.00 | 已調整 |
| Lv.230 | 2.13 | 4.57 | 9.14 | 已調整 |
| Lv.240 | 4.00 | 4.00 | — | 未改；仍低於 4.5，FAIL |
| Lv.250 | 2.67 | 5.33 | 4.27 | 已調整 |
| Lv.260 | 6.40 | 6.40 | — | 未改 |

- 比對 Lv.1–260：只有 Lv.40、Lv.50、Lv.70、Lv.80、Lv.90、Lv.100、Lv.110、Lv.130、Lv.150、Lv.220、Lv.230、Lv.250 改變；盤面圖案、配色、各色總供給與蓋牌位置不變。Lv.30、Lv.60 原為 4.57，未在指定調整清單內，保留原樣。
- Lv.140、190、210、240 經過多輪搜尋，沒有找到同時符合次數、關鍵決定、陷阱、隨機點擊與連敗輔助條件的版本，因此保留原關卡；未放寬檢查。
- Lv.80、130、230 未找到符合條件的 5.33 次版本，採用仍在 4.5–8 次之間的合格版本。另一組模擬有抽樣差異，上表列出供參考。

| 關卡 | 變更欄位 | 重排前 findSolution 長度 | replay | 關鍵決定 | 純隨機 | 前綴後隨機／督導抽樣 | 盲點勝場 | 連敗輔助階梯 |
|---|---|---:|---|---|---:|---|---:|---|
| Lv.40 | columns, solution, crates, pity | 31 | ok | 1/2/2 | 0% | 0%/0%；0%/1%/0% | 0 | 0 → 0.031 → 0.094 → 0.125 → 0.188 → 0.25 |
| Lv.50 | columns, solution, crates, sealed, pity | 36 | ok | 1/2/1 | 0% | 0%/0%；0%/0%/0% | 0 | 0 → 0.031 → 0.094 → 0.156 → 0.234 → 0.266 |
| Lv.70 | columns, pity | 32 | ok | 2/1/1 | 0% | 0%/0%；0%/0%/0% | 0 | 0 → 0.062 → 0.094 → 0.156 → 0.172 → 0.219 |
| Lv.80 | columns, crates, sealed, pity | 34 | ok | 2/2/1 | 0% | 0%/0%；0%/0%/0% | 0 | 0 → 0.062 → 0.125 → 0.141 → 0.172 → 0.281 |
| Lv.90 | columns, sealed, pity | 28 | ok | 1/1/2 | 0% | 0%/0%；0%/0%/0% | 0 | 0.219 → 0.25 → 0.312 → 0.375 → 0.453 → 0.5 |
| Lv.100 | columns, pity | 40 | ok | 1/2/2 | 0% | 0%/0%；0%/0%/0% | 0 | 0.094 → 0.125 → 0.188 → 0.25 → 0.328 → 0.359 |
| Lv.110 | columns, solution, crates, pity | 44 | ok | 1/1/1 | 0% | 0%/0%；0%/0%/0% | 0 | 0.031 → 0.062 → 0.109 → 0.188 → 0.234 → 0.266 |
| Lv.130 | columns, solution, pity | 27 | ok | 1/2/1 | 0% | 0%/0%；0%/0%/0% | 0 | 0 → 0.031 → 0.094 → 0.156 → 0.188 → 0.312 |
| Lv.150 | columns, solution, sealed, pity | 44 | ok | 1/2/1 | 0% | 0%/0%；0%/0%/0% | 0 | 0.078 → 0.109 → 0.203 → 0.234 → 0.266 → 0.281 |
| Lv.220 | columns, solution, pity | 45 | ok | 2/1/1 | 0% | 0%/0%；0%/0%/0% | 0 | 0.031 → 0.125 → 0.156 → 0.219 → 0.25 → 0.281 |
| Lv.230 | columns, solution, crates, pity | 30 | ok | 2/1/1 | 0% | 0%/0%；1%/0%/0% | 0 | 0 → 0.062 → 0.125 → 0.156 → 0.188 → 0.203 |
| Lv.250 | columns, solution, crates, pity | 21 | ok | 2/2/1 | 0% | 0%/0%；0%/0%/0% | 0 | 0 → 0.031 → 0.109 → 0.141 → 0.188 → 0.25 |

逐關變更（從 0 起算的 [欄, 列, 欄, 列]）：

- Lv.40：交換 [2, 1, 2, 3]；交換 [0, 2, 3, 0]；交換 [2, 0, 4, 1]；{"crate": 0, "n": 35}；交換 [2, 0, 0, 0]；交換 [3, 3, 3, 0]；交換 [3, 4, 0, 5]；交換 [0, 0, 2, 1]；交換 [0, 3, 4, 4]；交換 [3, 2, 4, 4]；{"crate": 0, "n": 32}；交換 [1, 0, 3, 2]。木箱 [23] → [32]；封鎖欄 [35] → [35]。
- Lv.50：交換 [1, 3, 1, 0]；{"sealed": 0, "n": 45}；交換 [0, 4, 3, 1]；交換 [3, 1, 3, 4]；交換 [2, 0, 1, 1]；{"crate": 0, "n": 33}。木箱 [28] → [33]；封鎖欄 [35] → [45]。
- Lv.70：交換 [3, 3, 0, 3]；交換 [0, 3, 2, 3]；{"transfer": 8, "color": 2}。木箱 [42] → [42]；封鎖欄 [35] → [35]。
- Lv.80：交換 [1, 8, 1, 0]；交換 [1, 1, 1, 5]；交換 [2, 0, 1, 4]；{"sealed": 0, "n": 50}；{"crate": 0, "n": 66}；{"sealed": 0, "n": 55}；{"crate": 0, "n": 71}；交換 [1, 7, 1, 2]；交換 [1, 5, 1, 2]；交換 [1, 1, 1, 4]。木箱 [54] → [71]；封鎖欄 [35] → [55]。
- Lv.90：交換 [3, 1, 1, 3]；{"sealed": 0, "n": 50}；交換 [3, 3, 3, 2]。木箱 [50, 65] → [50, 65]；封鎖欄 [35] → [50]。
- Lv.100：{"transfer": 3, "color": 1}；交換 [4, 0, 3, 2]。木箱 [55] → [55]；封鎖欄 [32] → [32]。
- Lv.110：交換 [1, 4, 3, 3]；交換 [4, 0, 4, 2]；交換 [1, 3, 4, 2]；{"transfer": 2, "color": 7}；交換 [1, 3, 3, 4]；交換 [3, 8, 3, 5]；交換 [1, 5, 4, 14]；交換 [2, 1, 1, 1]；{"crate": 0, "n": 68}；交換 [4, 6, 4, 5]；交換 [1, 4, 0, 2]；交換 [2, 1, 2, 2]；交換 [3, 9, 2, 1]。木箱 [60] → [68]；封鎖欄 [35] → [35]。
- Lv.130：交換 [0, 1, 0, 0]；交換 [4, 3, 4, 1]。木箱 [60] → [60]；封鎖欄 [35] → [35]。
- Lv.150：{"sealed": 0, "n": 50}；交換 [2, 5, 2, 2]；{"transfer": 5, "color": 5}；交換 [0, 7, 0, 9]；交換 [0, 4, 0, 1]。木箱 [50, 65] → [50, 65]；封鎖欄 [35] → [50]。
- Lv.220：交換 [2, 4, 2, 3]；交換 [0, 0, 2, 1]；交換 [1, 2, 3, 1]；交換 [1, 3, 1, 8]；{"crate": 1, "n": 82}；{"crate": 1, "n": 79}；交換 [4, 0, 0, 2]。木箱 [80, 79] → [80, 79]；封鎖欄 [] → []。
- Lv.230：交換 [2, 3, 4, 1]；交換 [0, 3, 3, 2]；交換 [1, 3, 0, 2]；交換 [2, 4, 2, 3]；交換 [1, 4, 2, 1]；{"crate": 0, "n": 83}。木箱 [80, 80] → [83, 80]；封鎖欄 [] → []。
- Lv.250：{"crate": 1, "n": 75}；{"crate": 1, "n": 83}；{"crate": 0, "n": 83}；交換 [0, 1, 4, 3]；交換 [0, 1, 4, 2]；交換 [3, 0, 2, 1]；交換 [2, 1, 2, 0]；交換 [3, 0, 4, 3]；交換 [3, 2, 0, 0]；交換 [4, 5, 1, 6]；交換 [4, 4, 3, 0]。木箱 [80, 72] → [83, 83]；封鎖欄 [] → []。

- 連敗輔助啟動時機未改，仍從失敗超過 7 次後開始。全部調整關卡的多路徑隨機檢查為 20 條路徑、每條 ≤ 2%，前中尾均有陷阱。
- 愛心等待（每步 1.5 秒，實際 lobby.js 邏輯）：每 10 關平均 4.32 分鐘，單次最長 4.23 分鐘；兩項皆 ≤ 5 分鐘，PASS。
- 調整後 AD-5 參考值：保連勝 4.07 + 2× 金幣 10.00 + 補愛心 2.08 = 16.15；插頁廣告首日 4、之後每天 6。只報告。
- 資料：evidence/fix2/super-levels-all.json。
- 愛心等待調整前（83eb615）每 10 關平均 2.59 分鐘、單次最長 4.23 分鐘；超級難關變難後平均等待增加，但仍在 5 分鐘閘門內。AD-5 共用模型是每天 30 關，只涵蓋未改動的 Lv.1–30，因此數字不變。

## v25.11.12-fix2 追加：Lv.12 配色

- 依據：Claire 表示 Lv.12 配色不好看，需要重做。只改顏色，不改盤面、佇列、難度。
- 對照正式版 v25.11.10（761bafe）：當時 Lv.12 是另一張正面熊貓，配色為 meadowSky：#76C672、#24603C、#66B0DF、#20477A、#BC2E42、#ECC848、#4C352A、#FAF9F5。90aa129 同時換了盤面與配色，現在的胖胖熊貓若直接套回舊色票，顏色索引會對錯格子。沒有找到 Claire 核准過某一組 Lv.12 色票的紀錄，因此不把舊色票當成「已核准後被改掉」來回覆，也不依索引還原。
- 參考：遊戲內已驗證的暖色 autumnHarv（#F2D250、#B46A14 與既有粉、紅、綠、可可、象牙白），以及 Colony Flow! Lv.70 畫面的暖色對比。參考截圖：evidence/fix2/lv12-palette/reference-v251110-lv12-iphone.png、reference-v251110-lv12-ipad.png、reference-colony-flow-lv70.png。
- 與 Lv.12 修改前完全相同色票的關卡：主線 5、7、12、21、36、63、95、124、145、160、183；無盡 206、216、219。
- 已改：Lv.5、7、12、21、95、183、206、219，把索引 1、2 的 #66B0DF／#224B7D 換成 #F2D250／#B46A14。Lv.183 的 key 與 keys[0] 顏色同步改成 #F2D250。Lv.124 睡眼小貓改成同一組秋日色，但重新對應索引，讓貓維持暖色、背景維持藍：#F6A6B8、#B82B40、#F2D250、#B46A14、#245288、#24603C、#4C352A、#FAF9F5。
- 未改：Lv.36、63、145、160、無盡 216。它們同樣用這組色，但畫面是風景、瓢蟲或編織，不是 Lv.12 那種藍框動物，看起來沒有同樣難看。Lv.160 是超級難關，維持原樣。
- 檢查：相對 4450853，levels.js 與 endless.js 只有上述色票與 Lv.183 鑰匙顏色改變。各關 Logic.replay 仍為 ok，skillFail 與關鍵決定不變。新色票 8 色，最小 ΔE76 38.9，最小 CIEDE2000 24.7，同一色相最多 2 階。
- 截圖（修改前／修改後，iPhone 390×844 與 iPad 820×1180）：evidence/fix2/lv12-palette/。已逐張看過 Lv.12 的 iPhone 與 iPad：修改前外框是淺藍與深藍交錯，修改後是金黃與赭色交錯，熊貓臉仍是奶油色、棕色與粉紅。Lv.183、206 的藍框同樣換成暖色。Lv.219 外框本來就是綠，改掉的是原本的藍色點綴。

## v25.11.12-fix2：Lv.4 暖身關縮短

- 依據：Claire 2026-12-31 23:18「教學關可以五關啦沒關係，要讓人家覺得這個好玩」；23:19「教學真正有教學這件事情不要太多關可能三關或兩關就好，但是我說的教學關五關就是後面讓人家自己上手然後玩得好玩的意思，你現在第四關就卡關人家就不想玩了」。Lv.3–5 是暖身關，第一次就要能過（直覺玩家首次通過 ≥ 90%），亂按可以過。D17 的先解再亂點、前綴、多路徑上限，以及關鍵決定與陷阱要求，從 Lv.6 起才套用。Lv.4–5 不改標成教學關。
- 關卡：只改 Lv.4 下方佇列、解法與 pity。盤面 grid、palette、名稱、pace=normal 不變。各色供應量不變（合併同色箱子以縮短步數）。步數 32 → 23。
- 直覺玩家（倉鼠玩家 first／close／tiers，N=400）：0.975／1.000／0.932。
- 亂按仍可能過：clear-then-random 0.34／0.43／1，前綴 0.35／0.65。依上述暖身決定，這不再擋 Lv.4。
- pity 已依合併後的佇列重建：[[2,5,2,6],[2,1,2,4],[3,1,3,3],[3,0,3,2],[2,1,3,1]]。verify 的 pity 只重排佇列檢查通過。
- 驗證例外只動 Lv.4–5，Lv.6 以後不變。逐項列出：
  1. v25.11.11 Lv.4-9 blind-tap bot pass rate 0%：改為只檢查 Lv.6–9。Lv.4–5 暖身除外。
  2. v25.11.11 Lv.4 requires thinking：保留 pace 必須是 normal，拿掉亂點勝率 ≤ 20%。
  3. v25.11.12 breathers are not random-tap clearable (<=30%)：爽關亂點上限從 id≥5 改為 id≥6，Lv.5 除外。
  4. v25.11.12 multi-path clear-then-random：失敗判定從 id≥4 改為 id≥6。Lv.4–5 除外。摘要列仍會算到 Lv.4–5 的數字，但不列入 bad。
  5. v25.11.12 optimal 1-2 rows prefix then random-tap caps：迴圈從 id=4 改為 id=6。
  6. v25.11.12 key-decision tiers：id<6 不列入 badTier。Lv.4 目前關鍵決定寬度為 0。
- 新增閘門：Lv.4 步數 22–24；Lv.4 直覺玩家 first／close／tiers 皆 ≥ 90%。
- 未改：陷阱檢查本來就不含 Lv.4，且 Lv.5 是 easy，也不含 Lv.5。pity 檢查未放寬。Lv.6 以後的亂點、前綴、多路徑、關鍵決定、陷阱、盲點檢查未改。
- verify-release 全量：0 FAIL。啟動 JS+CSS 3295 KB，低於 3300 KB。

## v25.11.12-fix2：Lv.5 暖身爽關縮短

- 依據：Claire 2026-12-31 23:18–23:19 暖身關規則，Lv.3–5 第一次就要能過（直覺玩家首次通過 ≥ 90%），亂按可以過，D17 從 Lv.6 起套用；Lv.5 應短且是 Lv.1–9 中最輕鬆的一關。
- 關卡：只改 Lv.5 下方佇列、解法與 par。盤面 grid、palette、名稱、pace=easy 不變。各色供應量不變（合併同色箱子縮短步數）。步數 34 → 20（16–22 步目標內）。
- 直覺玩家（倉鼠玩家 first／close／tiers，N=400）：1.000／1.000／1.000（≥ 90%，且高於 Lv.4 的 min 0.932）。
- 新增驗證閘門（games/07-hamster/verify-release.js）：
  - Lv.5 維持 pace=easy；
  - Lv.5 步數介於 16–22；
  - Lv.5 直覺玩家 first／close／tiers 皆 ≥ 90%；
  - Lv.5 最低直覺勝率 ≥ Lv.4 最低直覺勝率。
- verify-release 全量：0 FAIL。啟動 JS+CSS 3294 KB（≤ 3300 KB）。

## v25.11.12-fix2：Lv.10 改為困難關（超級難關自 Lv.20 起）

- 依據：Claire 2026-12-31 23:09「第20關再出現超級難關，中間都是讓他們練習動腦就好有難就好了，但是超級難關不要出現在20關以前不要出現」。
- 關卡與節奏：
  - Lv.10 改為 `pace: "hard"`、移除 `superHard` 旗標；`difficulty.js` 的 `cadenceFor(10)` 回傳 `'hard'`，尾數 0 自 Lv.20 起為 `'super'`。Lv.1–19 無任何超級難關。
  - 遊戲獎勵與 UI 由 `pace` 驅動：Lv.10 顯示 HARD 標籤與橫幅、首次過關 6 金幣、不贈送 15 分鐘無限愛心、不跑超級難關慶祝。階段寶箱仍每 10 關發放一次。
  - 只改 Lv.10 下方佇列與解法；盤面 grid、palette、隱藏與連結配置、各色供應量不變；pity 5 步重播全數通過。
- 驗證數據：
  - 預估嘗試次數（skillFail N=32）：3.56 次（目標 3–4 次）；skillFail N=16 為 0.688（困難關區間 0.35–0.80）。
  - 關鍵決定：2 個、寬度 [2, 2]（困難關規格 2×2–3）。
  - 前／中／尾陷阱：1／6／4。
  - 盲點機器人通過率：0%。
  - D17 困難關上限（≤ 5%）：clear-then-random 0.01／0.00／0.00；1–2 列前綴 0.01／0.01；多路徑（20 條）max 0.04、avg 0.002、solver 0.02。
- 驗證腳本更新（games/07-hamster/verify-release.js）：依督導允許的唯一節奏變更，更新每 10 關節奏檢查與階段寶箱檢查，讓 Lv.10 為 hard（後接 Lv.11 easy 爽關）、自 Lv.20 起尾數 0 為 super，並新增斷言「Lv.1–19 無超級難關、Lv.10 為 hard、Lv.20 為第一個超級難關」。

## v25.11.12-fix2：Lv.7 直覺滑落調整

- 目標：Lv.6–9 直覺玩家首次通過率從 Lv.6 約 85% 平滑滑落至 Lv.19 約 70%，相鄰一般關差 ≤ 10 個百分點，且完整維持 D17 與所有既有關卡鎖定檢查。
- 關卡：只改 Lv.7 下方佇列、解法與 pity；盤面 grid、palette、pace=normal 與各色供應量不變。步數 46。
- 直覺玩家（倉鼠玩家 first／close／tiers，N=240）：0.754／0.775／0.821（平均 0.783）。
- 鎖定檢查全數通過：blind 0%、clear-then-random worst 0.04（≤ 10%）、1–2 列前綴 0.11（≤ 20%）、多路徑 20 條 max 0.08／avg 0.046／solver 0.10（皆 ≤ 10%）、關鍵決定 1×3、前／中／尾陷阱 1／11／1、skillFail16 0.00（≤ 0.15）、pity 5 步重播全數通過。

## v25.11.12-fix2：補齊四關超級難關（Lv.140／190／210／240）

- 依據：督導覆檢指出 Lv.140（2.00）、Lv.190（1.88）、Lv.210（2.91）、Lv.240（4.00）低於超級難關 4.5–8 次區間；依 Claire 2026-12-31 09:35 目標（超級難關約 5–6 次，上限 ≤ 8 次）補調這 4 關，不動 Lv.200 與其他已通過關卡。
- 調整後驗證（全部維持原盤面 grid、palette、隱藏與連結配置、各色供應量，並保留 3 個關鍵決定與 ≤ 1% 前綴／督導抽樣上限）：
  - Lv.140：預估嘗試 6.40 次（skillFail16 0.88），關鍵決定 2/2/1，前／中／尾陷阱 4/8/2，blind 0%，多路徑 max 0.00／avg 0.000／solver 0.00，pity 重建通過。
  - Lv.190：預估嘗試 6.40 次（skillFail16 0.88），關鍵決定 1/2/1，前／中／尾陷阱 10/5/4，blind 0%，多路徑與前綴皆在上限內，pity 重建通過。
  - Lv.210：預估嘗試 5.33 次（skillFail16 0.81），關鍵決定 1/1/2，前／中／尾陷阱 6/10/10，blind 0%，多路徑 max 0.00／avg 0.000／solver 0.00，pity 重建通過。
  - Lv.240：預估嘗試 6.40 次（skillFail16 0.69），關鍵決定 2/2/1，前／中／尾陷阱 1/6/4，blind 0%，多路徑與前綴皆在上限內，pity 重建通過。

## 2027-01-01 | Daily Free 30m Unlimited Hearts (Claire's B / 「分開」 Spec)
- **Claire's words**: 「分開」「對」
- **Changes**:
  - `games/07-hamster/lobby.js`: Added separate daily 30m unlimited-hearts gift (`DAILY_FREE_HEART_30M_KEY`, resets at midnight, stacks via `grantUnlimitedMinutes`), extra `「30 分鐘無限愛心」` cell on Daily Reward page (claiming stores only, no countdown), soft slow halo (`.is-free-glow`, no red dot) on home heart while any of today's 15m or 30m is unused, tapping glowing home heart activates all remaining unused free time at once (up to 45m), tapping non-glowing heart opens heart modal. 5 languages (`zh-TW`, `zh-CN`, `en`, `ja`, `ko`).
  - `games/07-hamster/game.js`: On fail screen when hearts run out and 30m is unused, shows `「今日贈送的 30 分鐘無限愛心，要啟用嗎？」` + `「啟用」` (activates only 30m, never shows 45), without covering or moving `「看廣告保連勝」` or `「100 金幣保連勝」`.
  - `games/07-hamster/lobby.css`, `games/07-hamster/game.css`: Added `.is-free-glow` halo animation and `.ham-fail-free30` card styling.
  - `tools/hamster-hearts-sim.js`: Updated daily free unlimited hearts to 45m total (15m + 30m).
- **Real-browser verification** (iPhone `390×844` & iPad `820×1180`): `ALL_DAILY_30M_CHECKS_PASS`
  - Screenshots: `evidence/fix2/daily-free-30m/{home-glow,daily-30m-cell,fail-30m-prompt}-{iphone,ipad}.png`

## 2027-01-01 | P0 Loss-Screen & Unlimited-Hearts Stuck-Loop Fix + Add-Only Lock
- **Claire's words**: 「這個問題很嚴重喔，要鎖好改好要鎖定不要再跑掉」
- **Root causes fixed (matching `/workspace/hamster-review/fail-loop-bug/REPRO.md`)**:
  1. `lobby.js` `openHeartModal`: activating daily 15m (`#ham-dfh-go`) or watching heart ad called `openHeartModal(opts)` instead of `opts.afterRefill()`, leaving the modal stuck with title `「愛心用完了」`. Now immediately closes modal and enters/restarts gameplay whenever `canPlayHearts()` is true, and never displays `heartsOut` when playable.
  2. `game.js` `openGameHeartModal` & `openLevelFailedScreen`: in-game out-of-hearts modal now renders daily 15m & 30m free cards and immediately restarts on any refill; fail-screen 30m `「啟用」` immediately restarts the level; closing `×` on out-of-hearts (from Retry, Keep-Streak Ad, or 100-Coin Streak) exits cleanly to Home (never strands on a dead clogged board and never loops back to the fail screen).
  3. Extracted continuation & dismiss controller into `games/07-hamster/loss-heart-flow.js`.
- **Add-only locks added**:
  - `.github/CODEOWNERS`: added `loss-heart-flow.js`, `game.js`, `lobby.js`.
  - `tools/hamster-regression/lib/lock.js` & `LOCK.sha256` & `APPROVED_CHANGES.md`: locked `loss-heart-flow.js` and `test-loss-screen-hearts.js` (`check-lock.js` passes: 167 locked files).
  - `tools/hamster-regression/AGENT_RULES.md`: marked `test-loss-screen-hearts.js` and `loss-heart-flow.js` as **add-only** (never removed or loosened without Claire's explicit words).
  - `games/07-hamster/verify-release.js`: wired `test-loss-screen-hearts.js` as a permanent hard gate.
- **Verification**: `ALL_LOSS_SCREEN_HEART_TESTS_PASS` on both iPhone `390×844` and iPad `820×1180` (all 6 heart sources + all 3 supervisor repros). Screenshots: `evidence/fix2/loss-screen-hearts/`.

## 2027-01-01 | P0 Pass/Season Reward Lit-Tile Claim Fix & Home Side-Button Sweep
- **Claire's words**: 「他已經亮起來啦應該要可以按，可是不行」「左右兩邊的那些活動都要去試試看按按看」
- **Root cause**:
  1. Unreached tiles on both `可愛倉鼠` and `黃金倉鼠` tracks had bright white/gold backgrounds with no `.is-unreached` dimmed state, so unreached tiles looked visually lit while tapping did nothing.
  2. Highlight rendering (`renderTile`) and click handling (`tile.onclick`) duplicated claim-condition logic separately, and ad-gated free tiers called `HamsterLobby.rewardedAd` (undefined; real export is `HamsterLobby.hearts.rewardedAd`).
- **Fix**:
  - `games/07-hamster/pass.js`: Unified highlight and claim into a single `getPassTileState(st, row, isGold)` function; fixed `HamsterLobby.hearts.rewardedAd` wiring; marked unreached tiles with `.is-unreached`.
  - `games/07-hamster/pass.css`: Dimmed `.is-unreached` tiles so ONLY claimable tiles appear lit.
  - `tools/hamster-regression/test-pass-and-home-sweep.js` + `verify-release.js`: Dual-device (iPhone `390×844`, iPad `820×1180`) automated lock checking `elementFromPoint`, exact reward state deltas, re-claim blocking, Gold Pass locked vs unlocked states, and 12-entry home side-button/event sweep.
- **Verification**: `ALL_PASS_AND_SWEEP_OK`, `check-lock.js` passes (168 locked files). Screenshots: `evidence/fix2/pass-claim/{before,after}-pass-{iphone,ipad}.png`.

## 2027-01-01 | Remove Lv.3/6/9/16 Tool Unlocks + Fresh Starter 2 Each + Lv.1-4 Guided Tutorials with X Skip
- **Claire's words**:
  - 01:52: 「下面的那個第幾關解鎖那個不要啦第一關就直接教學的時候就全部都給他解鎖了，第一關就把一些該教的教一教就好了，然後之後有新的招再新的去解鎖就好了」
  - 02:12: 「做親手按一次…第一關一種第二關一種第三關一種第四關一種，這樣子給他們手把手教學」
  - 02:13: 「我們每一個遊戲一開始都送兩個道具新手，那第一波道具就是讓他們拿去1234關試用掉的，那接下來他們都還會再各剩一個道具可以用」
  - 02:13: 「也可以有一個上面有一個叉叉就是他如果是不想要學他就叉叉他就不要用那個道具沒關係」
- **Changes**:
  - `games/07-hamster/game.js`:
    - Removed staged `Lv.3/6/9/16` locks (`unlockAt = { slot: 1, shuffle: 1, ret: 1, vac: 1 }`, zero `「第 N 關解鎖」` labels anywhere).
    - Fresh save starts with 2 of each tool (`{ ret: 2, shuffle: 2, slot: 2, vac: 2 }`, no double-grant on existing saves).
    - Guided hands-on tutorials in exact order: Lv.1 撿回 (`ret`), Lv.2 洗牌 (`shuffle`), Lv.3 擴充槽 (`slot`), Lv.4 吸塵器 (`vac`), consuming 1 from starter 2 (leaving 1 each), with immediate top-right `×` skip button (`44×44px`, skips with 0 consumed and never repeats).
    - Normal (non-tutorial) tool use keeps `confirmBoostUse` and prices `150 / 180 / 220 / 260`.
  - `games/07-hamster/game.css`: Added `.ham-guided-tool` and `.ham-guided-x` (`44×44px`).
  - `games/07-hamster/verify-release.js`: Updated booster unlock assertion to lock Lv.1 availability, guided order, `×` skip, and `confirmBoostUse`.
- **Verification**: `ALL_TOOL_TUTORIAL_CHECKS_PASS` on iPhone `390×844` & iPad `820×1180` (`useInv = 1/1/1/1`, `skipInv = 2/2/2/2`, `confirmCancelInv = 1`). Screenshots: `evidence/fix2/tool-tutorial/`.

## 2027-01-01 | Pass ×2 Chest, Rapid-Tap Fix, Monthly Single Source, Cheese Cup & Friends Race Settlement, Limited Offer Price Sync
- **Fixes per manager's side-activities report & Claire's competition requirements**:
  1. `games/07-hamster/pass.js`:
     - `openChestDraw` now honors `count = 1 | 2 | 3` (fixing Gold Tier 2 `×2` previously granting 1).
     - `getBadgeCount()` uses shared `getPassTileState` so ad-blocked tiles are excluded from the home badge.
     - Tapping an ad-blocked tile shows a short localized toast naming the blocking tier.
     - In-place DOM state update on coin/heart claims prevents rapid-tap drops caused by tearing down `#hpass-overlay` (root cause: `pass.js:947/951` rebuilding the entire modal on every tap).
  2. `games/07-hamster/lobby.js`:
     - `MONTHLY_RANK_REWARDS` single source of truth aligning grants with displayed top-10 descriptions (Rank 1: 900 coins + 4×3 boosters; Rank 2: 300 coins + 1/1/1; Rank 3: 100 coins + 4×1; Rank 4–10: 50 coins + 10m).
     - Cheese Cup (`起司星星錦標賽`): decoupled rival scores from player score (fixing rank stuck at #18) and added unified settlement + single claim + next-cycle reset reading from `COMPETITION_REWARDS.cup` placeholder config.
     - Friends Race (`朋友比賽`): added simulated-friends competition (`friendsRaceBoard`, `claimFriendsRaceReward`) reading from `COMPETITION_REWARDS.friendsRace` placeholder config (manager to finalize rank amounts).
     - Limited Offer (`openFeature('bundle')`): passes `deal.price` directly into `openBuyOrGiftChoice` so tile and confirm always display the exact same single config value (flagged as 「價格待 Claire 確認」).
- **Verification**: `ALL_COMMIT5_CHECKS_PASS` on iPhone `390×844` & iPad `820×1180`. Screenshots: `evidence/fix2/competitions/`.

## 2027-01-01 | Restagger Hidden '?' Across All Levels (Lv.1-200 + Endless) + Auto-Reveal & Lv.8 Intro Locks
- **Claire's words**:
  - 01:58: 「一罐可以有很多個？但是要在不同的層次不同的時間線出現」
  - 01:59: 「所以這種同一層全部都是問號的，我不要就算是超難關，我也不要用抽卡的方式，因為這個感覺很故意心裡的感受不舒服」
  - 02:04: 「對，可以改成這個移到最上面輪到可以點的時候就會自動顯示顏色」
  - 02:06: 「？輪到最前面就揭曉囉！」
- **Changes**:
  - `games/07-hamster/levels.js`: Restaggered all 64 violating levels across Lv.1–200 (including super-hard levels Lv.30, 50, 60, 80, 110, 120, 140, 170, 200) so **0 levels** have `?` at the same row depth in 2+ columns; Lv.8 staggered to 2 `?` boxes at rows `[1, 3]` in distinct columns.
  - `games/07-hamster/endless.js`: Added `hUsedRow` tracking so endless generation (Lv.201+) never places 2+ `?` at the same row depth.
  - `shared/i18n.js`: Updated `teachMystery` in all 5 languages (zh-TW locked to `「？輪到最前面就揭曉囉！」`).
  - `games/07-hamster/verify-release.js`: Added add-only locks for zero same-depth `?` across all Lv.1–200 + endless, `?` auto-reveal on reaching row 0, and Lv.8 mystery debut + locked `teachMystery` wording.
- **Verification**: `ALL_MYSTERY_STAGGER_AND_REVEAL_SHOTS_PASS` on iPhone `390×844` & iPad `820×1180`. Screenshots: `evidence/fix2/mystery-stagger/`.


## 2027-01-01 — Supervisor Reject Batch (#1–#6 + 90d Gold Pass + Rapid-Tap + Starter Pack Order)
- **Root causes fixed**:
  1. **Pass cross-month rollover (pass.js:140-159, pass.js:921)**: clicking a lit tile after midnight rollover now detects season/gold change, redraws Pass immediately, and pops 上季未領獎勵補發 with exact unclaimed quantities (including Gold Tier 2 ×2 chest = 2 boosters). Added visibilitychange/focus foreground refresh + next season reset date + 90-day Gold Pass expiry date & persistence across monthly rollovers.
  2. **Chest claim-before-grant (pass.js:940-941, 418-420)**: moved claimedFree/claimedGold[tier]=true into openChestDraw.onGranted after grantBoosterKey; fixed count===2 flip completion so mid-flip reload never loses a chest.
  3. **Shared 20h home countdown (lobby.js:268, 279, 2140-2142)**: per-activity rules (daily=midnight, race=24h, cup=72h, bundle=24h); removed countdown from permanent noads, macaron, and friends.
  4. **New Year Decor default tab (lobby.js:5259)**: renamed 本月抽獎 -> 金幣商店 (5 languages).
  5. **Pass localization, copy & alignment**: localized 20m/30m/1h/1.5h (5 languages); fixed misleading pass.js:610 dual-track wording; renamed 離線獎勵補發 -> 上季未領獎勵補發; aligned .hpass-col-heads (gap:6px; padding:8px 10px 6px) to .hpass-row within <=2px.
  6. **Monthly Rank help (pass.js:629)**: aligned copy with actual star scoring in lobby.js:4655 (1★ +30, 2★ +40, 3★ +50).
  7. **Game-wide rapid-tap (<300ms) & scroll preservation**: removed touchend <=300ms e.preventDefault() in game.js:34-44 in favor of CSS touch-action:manipulation (keeping pinch-zoom guards; noted for Lv.12 colleague); converted .hpass-tile to <button type="button">; preserved #hpass-body.scrollTop across Pass rebuilds.
  8. **Starter Pack buy-before-play vs play-before-buy**: unified fresh-save boostInv={slot:2,shuffle:2,ret:2,vac:2} + boostStarterV2=true across game.js, lobby.js, and pass.js.
- **Verification**: node tools/hamster-regression/test-supervisor-rejects.js -> PASS_IPHONE, PASS_IPAD, ALL_SUPERVISOR_REJECT_TESTS_PASS (wired into verify-release.js). Screenshots in games/07-hamster/evidence/fix2/supervisor-rejects/.

## 2027-01-01 — P0 Lv.12 Mid-Level Save Truth Fix + Slot Link Positioning + Economy Locks
- Applied /workspace/hamster-review/lv12-revert/fix.patch onto game.js & game.css (without touching softenHex, handled by colleague).
- Mid-level snapshot now saves truth (not mid-animation state) with slotCap, box/link sequence counters, and lock states; clears stale snapshot on foreground resume and pause-menu restart.
- releaseFinishedGameSlots() calls paintLinks() immediately so Lv.18 SVG link lines clear on the next frame.
- .ham-slot.is-slot-linked has position: relative and ::before anchored strictly between adjacent linked slots (no overflow past rightmost slot).
- Verified: board-integrity/release-check.js (matching PASS, state PASS), test-midlevel-economy-and-links.js (ALL_MIDLEVEL_ECON_AND_LINKS_PASS on iPhone & iPad).
- WebKit note: 已修正 Chromium 可重現的存檔路徑；本機無可用 Playwright WebKit 執行檔，未於 WebKit／實機 Safari 重現測試。

## 2027-01-01 — Interactive Stage Chest (Final Spec + Old-Save Migration)
- shared/economy.js: added peekHamsterStageChest(levelId) and listReadyHamsterStageChests(highestCleared) while keeping claimHamsterStageChest(levelId) intact (automatic old-save migration: already-claimed chapters in chapterChests.hamsterStage stay claimed, unclaimed ready chapters remain openable).
- games/07-hamster/game.js & game.css: Win screen Stage Chest now renders closed chest + >=44px 打開 button + >=44px X dismiss button (does not block Level N+1); rewards (+50 coins & +1 Extra Slot) are granted ONLY upon clicking open; same chest prompts once per chapter; non-milestone goal pill opens Stage Chest Progress modal (never fake-opens).
- games/07-hamster/lobby.js: glowing Stage Chest icon (#ham-stage-chest-home) appears on Home whenever any stage chest is ready to open and disappears once all ready chests are claimed.
- Verified: tools/hamster-regression/test-stage-chest.js -> STAGE_CHEST_PASS_IPHONE, STAGE_CHEST_PASS_IPAD, ALL_STAGE_CHEST_TESTS_PASS (wired into verify-release.js). Before/after screenshots in games/07-hamster/evidence/fix2/stage-chest/.

## 2027-01-01 — 5 Official-Only Regression Locks + Displayed-vs-Granted Audit
- Added tools/hamster-regression/test-official-regression-locks.js with 5 dedicated automated lock tests + displayed-vs-granted audit (wired into verify-release.js):
  1. Lock 1: Level clear coins (Normal 3 / Hard 6 / Super 15 / Replay 0).
  2. Lock 2: Permanent No-Ads US$7.99 + copy explicitly covers bottom banner & forced interstitials while keeping optional reward videos + hides bottom ad banner once owned.
  3. Lock 3: US$0.99 unlimited hearts = 1 hour (never 2 hours).
  4. Lock 4: Paid login offer never pops on 1st launch (only from 2nd launch).
  5. Lock 5: Daily free 15m stays on Home heart button; Daily Reward page has ONLY the 30m gift cell.
  6. Lock 6: Displayed vs granted audit on Pass Tier 1 & Limited Offer price sync.
- Verified: ALL_5_OFFICIAL_REGRESSION_LOCKS_AND_AUDIT_PASS on iPhone 390x844 & iPad 820x1180.

## 2027-01-01 — Mystery ? Box Restyle & Playful Tool-Confirm Dialog
- ? box restyle (game.js, game.css): chunky rounded vector SVG ? on harmonious pastel lavender-butter palette (#B794F6 -> #8B5CF6, #FFFDF5 glyph with #5B3A9E stroke, WCAG 5.1:1 >= 3:1, distinct from food warm hues & colorblind-safe). Alternatives logged in evidence/fix2/mystery-style/ALTERNATIVES.md.
- Playful tool-confirm dialog (game.js, game.css): reuses approved front-facing assets/dressed/hamster_base.webp peeking with tool icon + x1 pill, bounce-in animation respecting prefers-reduced-motion, chunky >=46px buttons (好呀！ / 先不要, 5 langs), cancel never consumes tool. Provisional baseline in evidence/fix2/tool-confirm/PROVISIONAL_BASELINE.md (暫定基準，Claire 尚未核准).
- Verified: tools/hamster-regression/test-mystery-and-tool-confirm.js -> ALL_MYSTERY_AND_TOOL_CONFIRM_PASS (wired into verify-release.js).

## 2027-01-01 — Mechanic Intro Show-Once Rule (Claire 03:29 + Supervisor Lv.9/12 Repro)
- Root cause fixed: lobby.js saveProgress() omitted meta.mechSeen and writeMeta() overwrote mechSeen with {}, wiping seen flags whenever lobby saved meta. Fixed with union-merge in both lobby.js & game.js, plus singular st.key detection in detectLevelMechanics() and old-save migration via save.unlocked.
- Debut inventory (Lv.1-200): mystery=Lv.8, link=Lv.9, key=Lv.12, link3=Lv.15, crate=Lv.19, sealed=Lv.25 (logged in evidence/fix2/mech-show-once/INVENTORY.md).
- Verified: tools/hamster-regression/test-mech-show-once.js -> ALL_MECH_SHOW_ONCE_TESTS_PASS (Lv.9/10/12 + all 6 debuts, replay, reload, viewport switch on iPhone & iPad; wired into verify-release.js).

## 2027-01-01 — P0 Lv.12 Playwright WebKit (Safari Engine) Revert & Mid-Animation Reload Lock
- Installed Playwright WebKit 26.4 locally and ran tools/hamster-regression/test-lv12-webkit-and-revert.js on iPhone 390x844 & iPad 820x1180:
  - Preview fix1 (a41dd23) on WebKit: FAILED as expected (ReproA restart reverted to stale snapshot clicks=2, queue=44, cells=169 instead of fresh start clicks=0).
  - fix2 on WebKit: PASSED on both iPhone & iPad (ReproA: 1 heart deducted, streak broken once, fresh clicks=0/cells=169; ReproB mid-animation reload at move 5: exact truth clicks=5, queue=41, cells=165).
  - fix2 on Chromium: PASSED on both iPhone & iPad (clicks=5, queue=41, cells=165).
- Screenshots saved in games/07-hamster/evidence/fix2/lv12-webkit/. Wired into verify-release.js.

## 2027-01-01 — Preview-Only Friends Tab + Friends Race UI + Time Harness + Long-Term Economy Sim
- lobby.js: FRIENDS_TAB_ENABLED defaults false in official build, enables in /preview/ or ?previewFriends=1; added Friends Race subtab (本機模擬, cap 300) with settlement claim button.
- tools/hamster-preview/time-harness.js: separate preview-only time-advance harness (zero harness code in official build, locked by verify-release.js).
- tools/hamster-regression/sim-longterm-player.js: 1.5h/day x 14-day exploratory economy model -> games/07-hamster/evidence/fix2/competitions/economy-weekly.csv & README.md.
- Verified: tools/hamster-regression/test-friends-preview-and-competitions.js -> ALL_FRIENDS_PREVIEW_AND_HARNESS_TESTS_PASS on iPhone & iPad.

## 2027-01-01 — 7-Streak Gift Full-Pool Reroll & Cute Second-Duplicate Copy (Claire 03:37 & 03:38)
- game.js: reroll now calls rollGift(null) (full pool, identical weights, no excludeId, no pity, no duplicate compensation). First duplicate keeps 「這個你已經有了」 + reroll button; 2nd duplicate after reroll shows 「已經有囉～下次好運！」 (5 concise langs, no clipping) with NO reroll button.
- pass.js:713: updated Macaron Win Streak help bullet so it does not imply guaranteed new on reroll.
- Verified: tools/hamster-regression/test-streak7-reroll-fullpool.js -> STAT_10000_PASS + ALL_STREAK7_REROLL_FULLPOOL_TESTS_PASS on iPhone & iPad (wired into verify-release.js). Screenshots in evidence/fix2/streak7-reroll/.

## 2027-01-01 — Lv.6 Warm-Up Curve Tuning (D17 Strict Pass)
- Updated Lv.6 in  from 40.4% to 81.0% avg win rate (fair 79.2%, casual 84.2%, tight 79.6%, blind 0%, worst 1%, D17 ok:true).

## 2027-01-01 — Design Rationale, Decisions & Add-Only Lock Registration
- Added  separating 2025-2026 casual-game references from classic UI principles.
- Recorded Claire verbatim quotes (02:05-03:38), overnight team decisions, and 4.32 vs 4.14 min heart-wait explanation in  (synced  in ).
- Updated  and registered 17 add-only regression tests in  +  (zero existing baselines/goldens modified;  PASS: 185 files).

## 2027-01-01 — P0 Launch-Gate Difficulty Tuning (Lv.6, Lv.8, Lv.9, Lv.20)
- Tuned ONLY Lv.6, Lv.8, Lv.9, and Lv.20 (Lv.4/5/7/10 untouched) verified with exact overnight-20270101 200-trial simulator (human.js + sim.js):
  - Lv.6: 68.0% -> 72.0% (D17 0.5%, rand 0%)
  - Lv.8: 30.5% -> 74.5% (D17 5.5%, ? strictly staggered)
  - Lv.9: 60.5% -> 73.5% (D17 6.0%, 2-link preserved)
  - Lv.20 (Super Hard): 6.0% (avg 7.68, 48.5% in 10) -> 20.5% (avg 5.05, 64.5% in 6, 86.0% in 10, D17 0%, rand 0%)
- Locked in tools/hamster-regression/test-difficulty-launch-gate.js.

## 2027-01-01 — Stage Chest Final Spec (Claire 03:48-03:49) + Fail Screen Redesign & High-Contrast Header (Claire 03:54-03:57)
- Removed all Stage Chest UI from win screen (card, button, winGoals line); winGoals now keeps only centered 7-streak countdown (<=2px, never 0).
- Home Stage Chest icon softly glows when claimable (no red dot), claims multi-stage accumulation one-by-one, shows progress modal when idle, preserves old-save migration.
- Fail screen removes progress %, remaining boxes, and current streak text; shows only prominent '🎁 距 7 連勝禮物還差 N 勝' above Keep Streak when streak>0 (hidden when 0).
- Restyled '.ham-fail-title' to warm deep crimson #B91C3C with white stroke & soft shadow (measured contrast 6.27:1 >= 4.5:1 across all 5 languages, zero clipping, zero button shift).
- Verified ALL_STAGE_CHEST_TESTS_PASS and ALL_FAIL_REDESIGN_TESTS_PASS on iPhone & iPad.

## 2027-01-01 — Full verify-release Fixes, CSS Size Budget (3288 KB <= 3300 KB) & Universal UI Guards
- Fixed verify-release.js: LEVELS->levels, Lv.10 Hard / Lv.20 Super Hard banner check, Daily row 1 selector (:not(.is-free30)), updated winGoals/fail-screen assertions, wired test-difficulty-launch-gate.js, test-fail-screen-redesign.js & test-universal-ui-guards.js.
- Lossless CSS comment/whitespace trim across lobby.css/game.css/pass.css: startup JS+CSS 3321 KB -> 3287.6 KB (<= 3300 KB budget untouched).
- Recorded Claire 03:48-03:59 verbatim quotes & Goal-Gradient Effect (Kivetz et al. 2006 JMR) in DECISIONS.md, synced DECISIONS_SHA256 & LOCK.sha256 (check-lock.js PASS: 188 files).

## 2027-01-01 — P0 WebKit Fresh-Save Flow, Festival Popup Guard, Zero-Red-Badge Home, Cheese Cup Score Preservation & Lv.10/12/18 Dual-Engine Revert Lock
- Diagnosed & resolved Linux Playwright WPEWebKit crash (missing gstreamer1.0-plugins-base/good for WebAudio); verified full iPhone & iPad WebKit flow (close X -> #ham-start -> Lv.1 -> clear -> Home Level 2).
- Guarded Happy New Year & Greeting Card popups with isOnCleanHomeScreen() so they never overlay gameplay or 0-heart fail screen (queued until Home).
- Replaced red '!' on Daily/Mailbox and red '1' on Golden Pass with soft golden glow (.is-soft-glow); added full-Home zero-red-badge scan.
- Fixed Cheese Cup ensureCup() score reset (auto-joins on first win, preserves pre-open & old-save scores, verified 11 pts on WebKit iPhone/iPad; Royal Match King's Cup & Candy Crush Weekly Contest refs in DECISIONS.md).
- Fixed Lv.20 linkWaveStats (early/mid/late 3 waves + 3-link, 56/56 PASS; mix 18.5%, D17 0.5%, avg 4.59, 87.5% in 10) and verified Lv.10/12/18 1-heart-per-restart & no-revert on both Chromium and WebKit.



## 配色分支 colorfix：連體槽搬運提示修正（2027-01-01，台北時間）

- 問題：督導複驗 /workspace/hamster-review/colorfix-review/REVIEW.md 第 D 項。Lv.18 連體槽搬運時，搬運框取代了金色連體外框。
- 修正：金色連體外框保留原本樣式；搬運提示改用獨立的內框。選擇理由、來源與未採用方案見 DECISIONS.md「配色分支的視覺設計決定」。
- 測試：node tools/test-lv18-linked-carrying.js，iPhone 390×844、844×390，iPad 820×1180、1180×820，四種畫面皆通過；d5b935f 上四種畫面皆失敗。
- 截圖：/workspace/hamster-review/colorfix-rereview/after/lv18-{iphone-portrait,iphone-landscape,ipad-portrait,ipad-landscape}-mid-carry.png。修改前：/workspace/hamster-review/colorfix-rereview/before/。
- 啟動體積：父提交 3,399,501 bytes（3319.83 KB）；d5b935f 3,402,878 bytes（3323.12 KB）；本次 3,399,462 bytes（3319.79 KB），比父提交少 39 bytes。仍高於 3300 KB 上限。
- 自檢：evidence/colorfix-self-check.md。色覺輔助提案（未實作）：evidence/colorfix-colorblind-proposal.md。

## 成就系統（2027-01-01，台北時間）

- 依據：/workspace/hamster-review/achievements-research/REPORT.md。新增 58 項成就、9 個分類、138 階。
- 修正：合併 fix2 後移除過關掛點對已刪除變數 stageChest 的引用。提高成就面板文字對比，移除通知角標，調整標題緞帶避免遮住總進度。
- 啟動檔：無損壓縮 games/07-hamster/food-art.js，載入時還原的資料與 cf9d64f 完全相同。
- 測試：node tools/test-achievements.js；紀錄見 evidence/achievements/test-achievements.txt 與 evidence/achievements/SELF-CHECK.md。
- 截圖、美術來源與前後對照：evidence/achievements/ART-CHANGES.md。長期玩家模擬：evidence/achievements/longterm-achievements.md。
