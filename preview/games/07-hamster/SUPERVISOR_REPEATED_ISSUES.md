# 倉鼠美食家｜督導「重複要求」必查清單

> 用途：每一版上線前，督導 Agent 用這份清單逐項檢查，專門抓 Yu-Ling 這幾天（2026-12-25 ～ 2026-12-29）**反覆講過、改好又跑掉**的點。
> 資料來源：與 Yu-Ling 的完整對話（只取她本人的訊息，共 1,931 則，含通話轉文字）＋已存的永久規則（memory）。
> 自動檢查對照：`games/07-hamster/verify-release.js`（以 v25.11.10 版本、分支 v25-11-11 當下的檔案為準；v25.11.11 正在修改中，新增的檢查請以最終檔案再對一次）。
> 截圖尺寸：iPhone **390×844**（另加 LINE／App 內建瀏覽器 390×660）、iPad **820×1180**（另加 768×1024）。
> 次數算法：同一件事她開口要求或抱怨一次算 1 次（同一輪連續幾句講同一件事合併算 1 次）；日期依版本上線時間推估，標到「日」。

---

## 最常跑掉、每版必查（前 15 名）

| # | 檢查點 | 她提過的次數 |
|---|---|---|
| 1 | 難度：Lv.4 起要動腦、Lv.5 起每一下都要想；絕不能「前面一兩排解掉後亂點就過」 | 36 |
| 2 | 每一關都要能過、能進下一關：零死局、零卡死、鑰匙鎖頭不死鎖 | 31 |
| 3 | 配色：溫潤中間飽和度、同色系最多 2 種一眼可辨的深淺、積極用雙深淺、禁螢光 | 26 |
| 4 | 總原則：已經改好、她確認過的東西絕不能再跑掉（每版都要回歸檢查） | 22 |
| 5 | 排版：置中、對齊、上下平衡、留呼吸空間、不擠不黏 | 20 |
| 6 | 鑰匙／鎖頭：立體會旋轉、尖端指向的格子＝鑰匙顏色＝鎖頭顏色、解開時同時消失 | 18 |
| 7 | 盤面圖案一眼可辨（食物／動物／風景為主），不亂碼；100 款以上長間隔輪替 | 14 |
| 8 | 聲音：關卡內不播背景音樂、音效／震動開關真的生效、所有 UI 按鈕低沉溫潤啵聲、過關音效要有 | 14 |
| 9 | 美術風格：介於 3D 與可愛之間的微立體軟萌，不要平面、不要太寫實；6 隻毛色倉鼠都要 3D | 14 |
| 10 | 盤面要大、長輩看得清楚：手機盤面寬約 86–90%，格子不能太小 | 13 |
| 11 | 首頁庭院：燈串／春聯貼合屋簷與門框、擺飾比例、放置回中央、✕ 不常駐、短按動畫長按調層 | 13 |
| 12 | 過關／雙倍獎勵彈窗：小房子位置、Level N＋箭頭、三項獎勵等大置中、慶祝倉鼠不擋按鈕 | 13 |
| 13 | 文字清楚：長輩看得懂、不要糊掉的描邊、不要白底白字 | 13 |
| 14 | 連體箱：前中後段都要有 2／3 連體，整組都解開才一起釋放 | 11 |
| 15 | 關卡下方左右兩側探頭小倉鼠（戴小元寶）不可消失、不可變小、元寶不可變大 | 10 |

同分 10 次的還有：禁止倉鼠廢話提示、各裝置比例一致、排行榜精簡、等級徽章。

---

## 2026-12-29 最新規則（每版必查，且要確認已寫進自動驗證）

| 新規則 | 取代／修正了什麼 | 目前自動檢查 |
|---|---|---|
| Lv.4 起必須動腦；Lv.5 起穿插「每一下都要想」的關卡；全程任何階段亂點都要大量失敗 | 取代舊的「第三關開始動腦」（12/26）、「第 30 關後不可瞎點」、「Lv.10+ 亂點 0%」 | 只有 `Regression lock: Lv.10+ blind-tap bot pass rate 0%`（從開局亂點、Lv.10 起）。**沒有** Lv.4–9、**沒有**「先照正解走一段再亂點」的檢查 |
| 每 10 關一輪節奏（尾數 0 超級難關、尾數 1 與 5 爽關喘息，高難關絕不連續） | 取代舊的「困難／超級難後都接喘息關」；目前資料是每個困難關、超級難關後都接 easy 喘息關（例如 10 困難→11、12 easy；15 超級難→16、17 easy） | 只有「困難／超級難不連續」（`v25.11.5 sawtooth breathers: no back-to-back hard/super`）。**沒有**檢查喘息關位置與數量 |
| 超級難關只留 1～2 種解法 | 延續 12/26「超難關卡…可能只有一到兩個完整解法」，這次再次強調並要求鎖定 | **沒有**解法數檢查 |
| 同一關連敗**超過 7 次**後才開始偷偷放寬，且逐次漸漸變簡單；只微調下方佇列順序，不動盤面與外圍箱子；原本 1～2 條解法慢慢放寬到約 3～5 條；看廣告失敗每日 1 次免費重試保留 | 取代 12/27「卡關五六次／五次之後偷偷讓他很容易過」與「第二天回來玩兩三次就過」 | 目前檢查反而鎖住**舊規則**：`AAA Progressive DDA (none/nudge1/nudge2/gentle)` 寫的是「1-5 fails => none, 6-7 => nudge1」，程式 `getPityTier` 也是第 6 次失敗就開始。**需要改成 >7 次才啟動並檢查逐次漸進** |
| 7 連勝拿到禮物時，右側倉鼠頭頂清楚顯示禮物圖示約 1.5 秒＋禮物音效 | — | 有：`v25.11.9 Gift pickup icon pops clearly above hamster head...`、`v25.11.7 Gift popup still fully visible ~1.2s`、`...removed after 1500ms`。仍要在 iPhone 實機截圖確認 |
| 進入關卡不播背景音樂，只留音效與震動 | — | 有：`v25.11.7 BGM paused immediately on entering a level` 等 |
| 所有 UI 按鈕低沉溫潤啵聲，且受音效開關控制；關音效要讓按鈕聲也靜音 | — | 有：`v25.11.9 Home UI button click plays soft low boop SFX...`、`v25.11.9 ZERO UI boop oscillators when SFX is OFF`、`v25.11.7 ZERO SFX ... while SFX is OFF` |
| 困難／超級難關（含無盡）可配置 2～3 顆蓋牌「？」盒子，且 100% 可解 | — | 有：`v25.11.10 Hard/Super levels feature 2-3 mystery ? boxes` |
| 盤面圖庫 100 款以上、長間隔不重複；原理、配色、難度階梯都不可以變 | 第一波 50 款（v25.11.9）→ 第二波 100 款（v25.11.10） | 有：`v25.11.10 levels.js has >=100 distinct original board templates`、`...>=50-level minimum repeat gap`、無盡同兩項 |

---

## 完整分群（依她重複的次數排序）

### 1. 難度：每一關、每一段、每一下都要動腦 — 36 次
- **規則**：Lv.1–3 輕鬆上手；Lv.4 起必須動腦；Lv.5 起穿插每一下都要想步驟的關卡；任何階段（包含解掉前面一兩排之後、中盤、尾盤）亂點都要大量失敗；困難關要有前段＋中段兩層卡點，超級難關要有前中尾三層與尾盤 Near-Miss；不可靠大片單色塊讓人一按就清光。
- **日期**：12/26、12/27、12/28、12/29
- **她的原話**：「我目前晚到45分，我都還是覺得不需要動腦你的難度要比照一下那個螞蟻拜託我已經跟你講1000次了」／「我每次都發現你只要把前面的一一排解決之後後面都是亂點就會過這個絕對不行」
- **怎麼查**：
  1. 自動：`Regression lock: Lv.10+ blind-tap bot pass rate 0%`、`v25.11.8 zero giant monolithic single-color slabs...`、`v25.11.8 genuine opening 29/30 trapped-remainder slot-lock levels`、`v25.11.8 continuous multi-wave 2/3-links...`（無盡：`v25.11.8 endless.js Lv.201+...`）。
  2. 試玩：iPhone 390×844 玩 Lv.4、5、6、8、10；每關做三種玩法：(a) 全程亂點、(b) 照正解走約 1/3 後改亂點、(c) 走約 2/3 後改亂點。**PASS**：(b)(c) 幾乎都失敗（她先前看到的試作是最多約 5%），且 Lv.4 起看得出需要選順序。
  3. 同樣抽測困難關（Lv.37、67）、超級難關（Lv.45、75、150）與無盡 Lv.201、230、300。

### 2. 每一關都要能過、能進下一關 — 31 次
- **規則**：全 200 關與 Lv.201+ 無盡關都必須不用道具就能解開；不可出現鑰匙／鎖頭死鎖、有空格卻點不動、點了完全不動、過關後不能跳下一關、看廣告保連勝後卡住。
- **日期**：12/26、12/27、12/28
- **她的原話**：「我又遇到不能跳轉下一關的問題了，我又卡住這個問題很嚴重」／「116罐卡罐的這種類似問題一定要幫我清除到完全沒有這個很重要我上線要是出現這個問題我會瘋掉」
- **怎麼查**：自動 `ALL ... queueSum[c] === boardCount[c]`、`... 100% solvable (0 key/lock deadlocks)`、`Regression lock: 100% booster-free solvable, 0 deadlocks`、`v25.11.5 all 200 levels pass Logic.replay`、`v25.11.6 endless.js Lv.201+ verified`、`Post-Keep-Streak level is 100% interactive and NOT frozen`（注意：這項目前寫成 assert(true)，實際上不會失敗，要靠試玩）、`Advanced cleanly to Level 2`、`Advanced cleanly to Level 3`。試玩：Lv.1→2→3 連續過關、故意輸掉後按「看廣告保連勝」再玩、失敗後重開；抽玩 Lv.12、22、100、116。**PASS**：每關都能清完並進入下一關，沒有卡住或無反應。

### 3. 配色：溫潤、雙深淺一眼可辨 — 26 次
- **規則**：盤面顏色維持早期淡色與過豔螢光之間的溫潤中間值；同一色系最多 2 種深淺，而且兩階要一眼分得出來（不能糊在一起）；要積極使用雙深淺漸層；禁止螢光色；外框用溫潤可可木框色不用死黑。
- **日期**：12/25（早期曾要求高飽和，已被後來的「不要刺眼」取代）、12/27、12/28、12/29
- **她的原話**：「最重要的就是那個顏色一個顏色只能有兩種深淺不要太混淆，但是也不要讓他太跳痛」／「我有發現你那個建成色用的很少我們不是有說一個顏色可以有兩種標準嗎？你現在好像都不見了」「漸層色要有，但是要讓人家一眼看得出來的不同」
- **取代說明**：12/27 以前曾提「三種等級的綠色」做難度 → 12/28 定案「同色系最多 2 種」「沒有必要到三種」。以 2 種為準。
- **怎麼查**：自動 `v25.11.8 warm non-neon 2-shade palettes across all 200 levels`、`v25.11.2 All-200-level senior-friendly color separation`（門檻 ΔE76 ≥ 38、CIEDE2000 ≥ 24、同色系 ≤ 2 種）、`v25.11.3 CC0 World Masterpiece palette contains ZERO forbidden neon hexes`、`v25.11.3 Lv.30+ boards use Warm Cocoa Wood Frame`。試玩截圖 Lv.16、46 及無盡關：**PASS** 顏色舒服不刺眼、同色系兩階看得出差別、畫面中看得到雙深淺的運用。

### 4. 總原則：改好的東西絕不能再跑掉 — 22 次
- **規則**：每次改版只能改她這次指定的東西；之前已確認做好的功能、畫面、規則一律保留，交付前要整輪回歸檢查（含她不會玩到的 Lv.201+）。
- **日期**：12/27、12/28、12/29
- **她的原話**：「已經改好的東西就是要把它固定，除非我有要再改，不然你不要再出現我又改了新的舊的已經改好的東西又壞掉的問題這個很重要，一定每一次都要再確認一次」／「每一次每一次都會有一樣類似的錯誤，就是已經改好了，又回歸」「我已經改過的東西不跑掉，這個東西很重要，我說1000次了」
- **怎麼查**：跑完整 `verify-release.js` 必須 0 失敗；再把本清單第 1～15 項全部回歸看一次；比對上一版截圖（首頁、關卡、過關、失敗、商店、排行、好友、設定）。**PASS**：除了本版指定修改處，其餘畫面與上一版一致。

### 5. 排版：置中、對齊、平衡、留白 — 20 次
- **規則**：標題、按鈕、數字要置中對齊；上下左右平衡，不能上面擠成一團、下面一大片空白；物件之間留呼吸空間、不黏在一起；每個裝置都要一致。
- **日期**：12/26、12/27、12/28
- **她的原話**：「就上面還是擠成一大堆啊，下面一大堆空位啊，我該說的你都沒有改」／「Level置中」「緞帶沒有致中三個格子沒有對齊排列好」
- **怎麼查**：自動只有局部：`Regression lock: 2x claimed three rewards are symmetrically centered`、`Regression lock: 2x claimed green Level N button is dead-centered`、`Regression lock: No-Ads bundle ... equal width`、邀請頁 2×2 置中。試玩：iPhone 390×844 與 iPad 820×1180 截首頁、關卡、過關、商店、通行證、好友頁。**PASS**：主要元素水平置中、同排等高對齊、上下留白均衡。

### 6. 鑰匙與鎖頭 — 18 次
- **規則**：鑰匙要是立體、會旋轉的鑰匙（不要用框框框住、不要有背景），尺寸看得清楚；鑰匙尖端指向的格子顏色＝鑰匙顏色＝對應鎖頭顏色；鎖頭不要有背後的框；鑰匙解開時鎖頭同時消失。
- **日期**：12/26、12/27、12/28
- **她的原話**：「你現在鑰匙又小到完全看不到了啊…你可以做那個跟螞蟻一樣立體的鑰匙，然後那個鑰匙會轉，然後鑰匙的尖尖指著那個格子」／「為什麼我現在看到的還是原本的樣子？那個鑰匙沒處理？」
- **怎麼查**：自動 `v25.10.0 All-200-level key color === exact cell palette hex`、`v25.11.2 endless.js Lv.201+ key color synced...`、`No key is placed on the deepest buried Row 0`、鑰匙鎖頭可解檢查。**沒有**檢查鑰匙外觀（立體、旋轉、大小）與「鎖頭同時消失」。試玩：找有鑰匙的關（Lv.10 起、Lv.100、116），截圖看鑰匙大小與顏色對應，解開鑰匙瞬間看鎖頭是否同時消失。

### 7. 盤面圖案一眼可辨＋圖庫夠多不重複 — 14 次
- **規則**：每關盤面必須一眼看出是什麼（可愛食物、動物、療癒風景為主，極少數家喻戶曉名畫，其餘用優雅編織紋），嚴禁亂碼般的雜亂盤面；主線與無盡圖庫各 100 款以上原創圖案，長間隔輪替不快速重複。
- **日期**：12/25、12/26、12/27、12/28、12/29
- **她的原話**：「而且剛剛那個圖片很明顯就是亂碼看不出來是什麼圖案」／「要看的出來東西」／「那個我有發現圖片重複的很快喔，我們要多一點至少要有 50個圖片以上去輪流」「50款做完之後可以擴充到$100 ，但是他的這個原理跟配色不可以變動跟難易度的那個階梯都不可以變原則規矩都不可以變動」
- **取代說明**：12/28 曾說「全部都用世界名畫」→ 之後改為「可愛食物／動物／風景為主＋極少數名畫＋編織紋」。以較新的為準。
- **怎麼查**：自動 `v25.11.5 every board is a recognizable food/animal/landscape/masterpiece/woven theme`、`v25.11.10 levels.js has >=100 distinct original board templates`、`v25.11.10 ... >=50-level minimum repeat gap`、無盡兩項。人工：把 Lv.1–200 與 Lv.201–350 盤面縮圖排成圖表逐一看，**PASS**：每張都認得出主題、沒有連續或短間隔重複。

### 8. 聲音、音樂、震動與按鈕啵聲 — 14 次
- **規則**：背景音樂只在首頁與其他介面播放，進入關卡就停，關卡內只有音效與震動；設定與暫停頁的音樂／音效／震動開關都要真的生效（關音效後按鈕聲也要靜音）；所有 UI 按鈕點擊播放低沉溫潤的「啵」聲；過關要有歡樂上揚的過關音效；音效不要尖銳。
- **日期**：12/25、12/26、12/27、12/28、12/29
- **她的原話**：「正在玩遊戲的時候只要有音效就好了」「現在變成玩遊戲也有背景音樂，我玩遊戲的時候不要有背景音樂」／「而且我試著關閉音效關不掉那些按鈕你都幫我測試一下」「沒有過關音效」
- **怎麼查**：自動 `v25.11.7 BGM paused immediately on entering a level`、`v25.11.7 BGM stays paused after tapping queue boxes / board during gameplay`、`v25.11.7 ZERO SFX ... while SFX is OFF in Home Settings`、`v25.11.7 ZERO SFX play during gameplay while SFX is OFF`、`v25.11.7 navigator.vibrate never called while Vibration is OFF`、`v25.11.9 Home UI button click plays soft low boop SFX when SFX is ON`、`v25.11.9 ZERO UI boop oscillators when SFX is OFF`、`v25.11.4 playWinVictorySfx ...`。試玩：逐顆切換首頁設定與暫停頁的開關，逐顆按首頁、商店、彈窗按鈕聽聲音。

### 9. 美術風格：微立體軟萌 3D — 14 次
- **規則**：角色、裝扮、擺飾、寶箱、圖示一律「介於 3D 與可愛之間」的微立體軟萌風，精緻但不寫實；首頁 6 隻毛色倉鼠（含咖啡色、黑白）都必須是 3D，不能變回平面；去背要自然沒有白邊。
- **日期**：12/26、12/27、12/28
- **她的原話**：「我要介於中間可愛的就是有一點像Candy Crush那種風格他又3D又立體又可愛」／「然後老鼠又變成不是3D變成醜醜的喔」「其他幾隻都可以，但是那個咖啡色老鼠跟黑白老鼠都變成醜醜平面的」「這個要鎖死喔」
- **怎麼查**：自動只檢查部分素材存在：`v25.11.3 breed-4 base 3D sprite exists`（breed-5、breed-6 同）、`breed-5 & breed-6 3D outfit sprites exist`。**沒有**檢查首頁實際顯示的是不是 3D 圖。試玩：首頁逐一換 6 隻倉鼠截圖，並看衣櫃、庭院擺飾。**PASS**：全部是微立體 3D、無平面或寫實風格、無白邊。

### 10. 盤面大小與長輩可讀性 — 13 次
- **規則**：關卡盤面框約占手機螢幕寬 86–90%，盤面要夠大讓長輩看得清楚；格子多不等於難，格子不能小到看不清楚；同時保留留白舒適感。
- **日期**：12/26、12/27、12/28
- **她的原話**：「目前還是圖案過小長輩看起來很痛苦喔」／「螞蟻的框框還是比較大…我朋友都反應看得很吃力調整一下比例」
- **怎麼查**：自動 `phone board width 86%-92%`、`ALL ... progressive grid cap <=28x28`。試玩 iPhone 390×844 截 Lv.5、50、150 與無盡 Lv.250。**PASS**：盤面接近滿寬、每顆方塊清楚可辨。

### 11. 首頁庭院與擺飾 — 13 次
- **規則**：燈串、春聯、2027 等固定在房子上的裝飾要貼合屋簷與門框（春聯分左右、對準門框）；沒得到的裝飾不能先出現在房子上；地上擺飾放置時回到畫面中央、可拖曳且順暢；擺飾旁不可常駐 ✕，✕ 不可直接移除；短按播放動畫、長按才出現移到最上層／最下層；擺飾大小依比例（燈牌不要太大、噴泉不要太小）。
- **日期**：12/26、12/27、12/28
- **她的原話**：「沒有春聯啊，燈串只要是跟著房子上面的東西都是固定位置」／「那個我得到的燈光，但是他沒有套在正確的位置上面喔，他沒有套在屋簷上」／「讓他拖曳之後長按才會有叉叉那個叉叉，不要一直在」「點一下是會有效果就是動畫效果，但是長按才會出現移動到最上層最下層」
- **怎麼查**：自動 `v25.9.0 full-scale roofline fairy lights trace cottage gable`、`Regression lock: placing a yard decoration resets saved position to yard center`、`Regression lock: default Home shows 0 visible yard ✕`、`Regression lock: zero remove buttons on scaled yard decor`、`v25.11.3 Short-tapping movable yard item plays animation WITHOUT showing #ham-yard-layer-pill`、`v25.11.3 Long-pressing (450ms+) movable yard item shows #ham-yard-layer-pill`、擺飾比例三項。試玩：放置、拖曳、短按、長按每一件擺飾。

### 12. 過關／雙倍獎勵彈窗 — 13 次
- **規則**：確定過關後先出現慶祝倉鼠約 1.5 秒，倉鼠離開後才跳出過關彈窗，倉鼠不可擋住按鈕；過關與雙倍彈窗的無框 3D 小房子在彈窗左上角外框上方，右下綠色膠囊鈕為「Level N」＋白色箭頭；標題緞帶與按鈕水平置中；雙倍獎勵領取後三項（金幣、起司、小豬）等大對稱置中；回首頁只有房子圖示、沒有藍色底。
- **日期**：12/27
- **她的原話**：「過關的那隻老鼠還是擋道那個按鈕喔…那個老鼠就會出來個3秒，然後結束之後老鼠消失在跳出那個你已經過關」／「Level的那個沒有致中，下面那兩條字中然後房屋移到左上角框框上面」
- **怎麼查**：自動 `Regression lock: Win Modal stays closed during Stage 1 cheer`、`Regression lock: Stage 1 solo duration about 1500ms`、`Regression lock: 2x claimed 3D home icon sits on top-left corner`、`Regression lock: 2x claimed three reward icons are equally big`、`...symmetrically centered`、`Post-2x-ad card shows Level N+1 button, icon-only 3D Home, and red X`。試玩過關一次、看 2x 廣告一次並截圖。

### 13. 文字清楚、不要糊掉的描邊 — 13 次
- **規則**：所有文字要大、清楚、長輩看得懂；不要用會糊掉的描邊／黑框字；不要白底白字或顏色太接近的字。
- **日期**：12/26、12/27、12/28
- **她的原話**：「以後這種東西就不要出現那種描邊了啦，描邊如果是中文很容易糊掉」／「不要再揉白立體描邊了啦，這樣子到最後又會亂七八糟就咖啡色就好了」
- **怎麼查**：自動 `v25.11.2 Game-wide ban on blurry text-stroke`、`v25.11.3 Leaderboard rank numbers use clean solid black with text-shadow: none`。試玩逐頁截圖看文字。**PASS**：沒有模糊描邊、對比足夠。

### 14. 連體箱多波段、整組一起釋放 — 11 次
- **規則**：2 連體、3 連體要在佇列前、中、後段都出現（不能只在第一層），困難／超級難關尤其要交叉配置；連體必須整組顏色都解開才一起釋放空格。
- **日期**：12/26、12/27、12/28、12/29
- **她的原話**：「我現在在玩他的連結都還是只有在第一層，低層解完之後就沒有連結了，我要後面的幾層也要有連結」／「一定要三個都解開那三個空格才會空下來喔，這個要嚴格做」
- **怎麼查**：自動 `Regression lock: Lv.10–200 contain 2-linked boxes`、`... 3-linked boxes`、`v25.11.8 continuous multi-wave 2/3-links across early/mid/late on Hard/Super`、`v25.9.0 Strict 2-Linked Slot-Hold...`、`v25.9.0 Strict 3-Linked Slot-Hold...`、`v25.9.0 Deep multi-wave linked boxes (row >= 2) present`。試玩困難／超級難關，看中後段是否仍有連體。

### 15. 關卡下方左右兩側探頭小倉鼠 — 10 次
- **規則**：關卡畫面下方左右兩側的探頭小倉鼠必須一直在，大小要看得到頭上戴的小元寶（或當季頭飾），元寶要小巧圓潤不能變大；頭飾隨首頁活動連動。
- **日期**：12/26、12/27、12/28
- **她的原話**：「然後現在遊戲畫面左右的兩個小松鼠帶小元寶的小松鼠又不見了為什麼會不見就講過100次要鎖住？」／「下面的小倉鼠變得太小隻囉…根本看不到他頭上戴著什麼元寶啊」「這個東西怎麼變來變去我又沒有下指令」
- **怎麼查**：自動 `<尺寸> peeking side hamsters visible`、`peek hamster computed width >= 72px`、`Regression lock: 390x660 both peeking hamsters stay visible`、`Regression lock: short viewport no longer hides peek hamsters`。**沒有**檢查元寶大小。試玩 390×844、390×660、820×1180 截圖。**PASS**：兩側小倉鼠都在、夠大、頭上小元寶清楚且不大。

### 16. 禁止倉鼠廢話與自動提示 — 10 次
- **規則**：關卡中不可出現自動提示、對話泡泡或倉鼠講話（暫存槽滿、連勝保住等），亂點也不能跳出提示；只有拿到禮物時在右側倉鼠頭頂跳出禮物圖示。遊戲開始時的咖啡色提示字也要拿掉。
- **日期**：12/26、12/27
- **她的原話**：「不可以有提示喔，我發現如果一直亂按他就會出現提示，你不要有提示不可以又出提示」／「那個倉鼠除了右邊倉鼠除了拿到禮物都不要再廢話了」
- **怎麼查**：自動 `No speech bubble or automatic hint after spam taps`。試玩時刻意亂點、把槽塞滿，看是否跳出提示或對話框。

### 17. 各裝置比例一致（iPhone／iPad／電腦） — 10 次
- **規則**：每個裝置上比例都要舒服一致，不能因裝置不同而整個設計亂掉、道具擋住盤面；iPad 動畫要順、不能 lag。
- **日期**：12/26、12/28
- **她的原話**：「確保每個裝置比例」／「而且你要配合裝置改變他整體的設計喔，不可以因為裝置然後就整個設計亂掉」「在iPad會有小lag」
- **怎麼查**：自動 `v25.11.4 iPad perf: carry runners moved via translate3d...`、各尺寸版面檢查。試玩 390×844、820×1180、768×1024 截圖比對。

### 18. 排行榜精簡 — 10 次
- **規則**：起司月度排行、可頌漂流賽、起司星星錦標賽：拿掉「你」字樣（用外框表示自己）、拿掉 Level、拿掉連勝欄、分數只寫數字；名次數字純黑、沒有奇怪的線；名字不被外框切到。
- **日期**：12/28
- **她的原話**：「然後起司閱讀排行那個米呀，不用寫了啦，反正框起來就知道是你了啊」／「那個連勝不重要啦，拿掉浪費位子」「只要遇到咿呀的部分都會有一條奇怪的線幫我把它弄乾淨」
- **怎麼查**：自動 `v25.11.3 Leaderboards remove (你) pill and orange streak column`、`v25.11.3 Leaderboard rank numbers use clean solid black with text-shadow: none`、`Regression lock (v25.11.3): Player Level Lv.N badge on HUD & Profile, zero (you) pill on Leaderboards`。試玩三個排行榜截圖。

### 19. 玩家等級徽章 — 10 次
- **規則**：頭像旁等級徽章是立體金屬圓角六角／盾牌，放在圓頭像右側、不壓到臉；上下兩行（上 `Lv`、下大數字，可放三位數），取代原本 Lv 文字不重複；經驗條放在頭像內頁；升級曲線前期快、中期變難、Lv.50 後超級難。
- **日期**：12/27、12/28
- **她的原話**：「然後我看到老鼠等級並沒有出現我們不是說要比照皮克敏有等級嗎？」／「不要壓到連放在右邊」「取代level字體」
- **怎麼查**：自動 `v25.11.5 HUD level badge uses stacked metallic crest markup`、`v25.11.5 HUD crest stacks small Lv above the level number`、`v25.11.5 HUD crest sits to the right of the avatar with a 6px gap`、`v25.11.5 old bottom Lv pill is not duplicated beside the HUD crest`、`v25.11.3 Wider centered Lv.N HUD pill & 3-stage steep Lv.50+ XP curve`。試玩首頁截圖。

### 20. 彈窗右上角紅色 ✕ — 9 次
- **規則**：所有彈窗的關閉鈕是正圓形紅色 ✕，疊在外框上方／外側，不被壓住、不被裁切、不變橢圓；點了要能關閉；已有 ✕ 的彈窗不再放「關閉」按鈕。
- **日期**：12/27
- **她的原話**：「那個圈圈又卡在框框裡面了這個問題已經講一千次了」／「這一類的外框全部都要找到喔，那個叉叉是要疊在外框的外面，不然都會被壓住」
- **怎麼查**：自動 `... close X is a circle`、`... close X is not obscured`、`... close X top >= 8`、`... modal closed after clicking red X`、`... audited N visible modal close buttons`、`iPad Pass red X is perfect circle`（390×660、390×844、820×1180）。試玩時打開每一個彈窗（含大字模式）看 ✕。

### 21. 連敗暗調（偷偷放寬） — 9 次
- **規則（最新）**：同一關連敗**超過 7 次**後才開始，逐次漸漸變簡單，不能一次變臉；只微調下方佇列順序，不動盤面與外圍箱子；約從 1～2 條解法放寬到 3～5 條；玩家不能察覺被放水。
- **日期**：12/27、12/28、12/29
- **她的原話**：「我覺得超過五次就變得很簡單，也太簡單了太明顯的給他過了」／「如果他們超過七次沒有再想辦法讓他們偷偷地不是一次變臉，但是漸漸的漸漸的變簡單」
- **取代說明**：12/27 早期「五六次／五次之後偷偷讓他過」「第二天回來玩兩三次就過」已被「超過 7 次、漸漸放寬、不跨日跳級」取代。
- **怎麼查**：目前自動檢查 `AAA Progressive DDA (none/nudge1/nudge2/gentle) preserves 1:1 color counts & NEVER splits big boxes` 仍是舊門檻（第 6 次失敗開始），只能保證不改盤面、不拆大箱。試玩：同一關故意連輸 8～10 次，記錄第 6、7、8、9、10 次重開時下方佇列是否改變。**PASS**：第 1～7 次完全不變，第 8 次起每次只小幅變動。

### 22. 鋸齒波節奏與喘息關 — 9 次
- **規則（最新）**：難關不能連續；每 10 關一輪節奏（尾數 0 超級難關、尾數 1 與 5 爽關喘息，高難關絕不連續）；前段不能太難（前十幾關不能超難）；喘息關也要動腦，不能瞎點過。
- **日期**：12/26、12/27、12/28、12/29
- **她的原話**：「雖然男的那些觀不能要連續喔…你都還要有喘息關」／「爽爽過的關大概就是超級難關之後後面的才會出現一次這樣」
- **怎麼查**：自動 `v25.11.5 sawtooth breathers: no back-to-back hard/super`、`v25.11.2 Sawtooth breather lock: zero back-to-back hard/super levels`、`v25.11.2 endless.js preserves sawtooth breather cadence`。**沒有**檢查「喘息關只在超級難後一次」。目前資料每個困難關後也接兩關 easy。

### 23. 外框結構多樣化 — 8 次
- **規則**：Lv.30 左右起可用外框增加難度，但不能每關都包一層外框、變成「解掉外框後面就無腦」；要混合無外框開口、框中框、交錯編織、選擇性外框。
- **日期**：12/27、12/28
- **她的原話**：「上次說還要增加外觀去增加難度啊，都沒」／「然後我還是沒有看到有外款的設計」／「你現在變成每一個圖案都有外框了，不一定要每個圖案都有外框」
- **怎麼查**：自動 `v25.11.6 Lv.5-200 uniform outer-ring ratio <= 35%`。試玩 Lv.30–60 連續幾關看結構是否多樣。

### 24. 衣服要穿在身上、帽子不擋臉 — 7 次
- **規則**：衣服要真的穿在倉鼠身上（有袖子就穿袖子），不能只是疊在上面；帽子對齊頭頂、不遮臉；商店示範圖也要看得到戴起來的樣子。
- **日期**：12/26、12/27
- **她的原話**：「你以後衣服的部分就是要讓那個老鼠穿上去耶，不是直接疊在它上面喔…不要每次我都跟你講」／「那個帽子的示範啊，示範圖還是會擋到臉喔，這個你還是要去處理」
- **怎麼查**：**沒有**自動檢查。試玩：衣櫃逐套穿上截圖，並點開商店示範圖。

### 25. 超級難關要真的難 — 6 次
- **規則（最新）**：超級難關只留 1～2 種解法；要有前中尾三層難度與尾盤 Near-Miss；但仍須 100% 可解。進場顯示 SUPER HARD 橫幅約 1.5 秒。
- **日期**：12/26、12/28、12/29
- **她的原話**：「超難關卡一點都不難…可能只有一到兩個完整解法參考螞蟻關卡去研究」／「我目前覺得超級難關超級不難，所以超級難關最好只留一到兩種解答方式」
- **怎麼查**：自動只有 `Lv15 shows SUPER HARD 1.5s entrance banner + top pill badge` 與多波段連體檢查。**沒有**解法數檢查。試玩 Lv.15、45、75、105、150、195 與無盡超級難關。

### 26. 新花樣教學只在第一次出現 — 6 次
- **規則**：新機制說明只在該機制全遊戲第一次登場的那一關出現一次，不要每關都跳；教學內容要和該關實際出現的機制一致。
- **日期**：12/27、12/28
- **她的原話**：「教學的關卡並沒有對照真正的第一次出現的道具喔」／「不用每一關開始都說明第一次新花樣再說明就好」「第八關說明有說什麼蓋著箱子，但是實際上沒有箱子喔」
- **怎麼查**：自動 `v25.11.4 tutorials only trigger when curId === debut level; past-debut mechanics silently marked seen`、`v25.11.4 debut levels detected from LEVELS data`。試玩 Lv.8、10、15、20 看教學是否對得上。

### 27. 好友邀請與送紅包封面 — 6 次
- **規則**：2×2 右下第 4 格放立體大紅包，比例與旁邊三格相同；下方只留一行無底色黑字「送紅包給朋友」；Lv.50 寶箱下移置中；下方好友進度列不要重複的送紅包按鈕；點進去的送紅包頁維持現行設計（上限 500、每日每友 1 次、每日最多 3 位）。
- **日期**：12/28
- **她的原話**：「送紅包給朋友只要跟左邊黑色字一樣就好不要底色簡單明瞭」／「這裡不用送朋友紅包了 重複」
- **怎麼查**：自動 `v25.11.4 Invite 4th card ...` 系列（立體紅包、無副標、無橘色底、單行、72px、置中）、`v25.11.4 Friend progress row no longer shows the duplicate 送朋友紅包 button`、`v25.11.2 Friends 「送朋友紅包」 enforces max 500 coins...`。

### 28. 蓋牌「？」神秘盒 — 5 次
- **規則**：困難／超級難關可配置 2～3 顆蓋牌「？」盒；「？」到第一排才能點開；五連勝不會自動翻開盲盒；「？」不放在連體箱上。
- **日期**：12/27、12/28、12/29
- **她的原話**：「我玩到47關還是沒有出現那個螞蟻那個蓋牌的那個畫面」／「有一些比較難的關卡，甚至可以有兩到三個蓋牌的盒子喔」
- **怎麼查**：自動 `v25.11.10 Hard/Super levels feature 2-3 mystery ? boxes`、`Regression lock: ? hidden is never placed on a linked box`、`v25.11.2 Zero residual hidden-box auto-reveal in game.js`。

### 29. 7 連勝禮物回饋 — 5 次
- **規則**：每 7 連勝盤面出現禮物盒送裝飾（不雙重送禮、重複不加金幣）；拿到時右側倉鼠頭頂顯示禮物圖示約 1.5 秒並播放禮物音效；15 連勝才是神秘三選一。
- **日期**：12/27、12/28、12/29
- **她的原話**：「而且我有說那個拿到禮物右邊的小老鼠，頭頂會出現1.5秒鐘的禮物圖案然後散發金光，這個沒有出現喔」／「剛剛玩的時候那個得到七連勝的小禮物的時候有聲音，但是倉鼠頭上沒有出現小禮物符號再檢查一次這個鎖死」
- **怎麼查**：自動 `v25.11.7 7-streak level shows the board gift tile`、`v25.11.9 Gift pickup icon pops clearly above hamster head with z>=9999, preloaded img & SVG fallback`、`v25.11.7 Gift popup still fully visible ~1.2s after pickup`、`v25.11.7 Gift popup removed after 1500ms`、`v25.11.7 Gift pickup plays gift SFX when SFX is ON`、`Regression lock: mystery 3-pick gacha only on 15-win streak`。試玩：把連勝設到 6 再過一關，iPhone 實機看倉鼠頭頂。

### 30. 禁用系統 Emoji — 5 次
- **規則**：全遊戲圖示、Logo、金幣都用原創圖，不用電腦內建 Emoji。
- **日期**：12/26、12/27
- **她的原話**：「然後全部的Logo我都不要是電腦內建的，你重新幫我做可愛的」／「那個有一些東西都還是Emoji喔」
- **怎麼查**：自動 `pass.js contains 0 OS emojis`（pass.css 同） 等（只掃部分常見 Emoji、部分檔案）。試玩逐頁看是否有 Emoji。

### 31. 頭像 — 4 次
- **規則**：頭像用有裝飾的大頭特寫（不要全身），並和玩家選的倉鼠毛色、裝扮同步。
- **日期**：12/26、12/27
- **她的原話**：「那個頭像的部分啊，我換了別種顏色的老鼠，但是我的老鼠還是沒有變喔」／「圈圈用頭飾就好，不用再加上上面的那個皇冠了很亂，然後用臉就好不要用全身喔」
- **怎麼查**：自動 `Regression lock: circular avatars are close-up headshot + headwear`、`Regression lock: HUD avatar uses close-up face markup`。試玩換毛色後看首頁與排行榜頭像。

### 32. 過關後回首頁與下一關 — 4 次
- **規則**：得到禮物或看完 2x 廣告後要能回首頁；回首頁只用房子圖示；下一關按鈕寫「Level N」加箭頭。
- **日期**：12/27
- **她的原話**：「然後得到禮物之後也沒有辦法回到首頁沒有home的這個東西」／「回首頁就是我們首頁那個房子的圖示就好了」
- **怎麼查**：自動 `Post-2x-ad card shows Level N+1 button, icon-only 3D Home, and red X`。

### 33. 慶祝倉鼠完整 — 4 次
- **規則**：過關慶祝倉鼠要完整、會搖晃、臉頰鼓鼓、開心；不要只剩兩顆腮紅，也不要出現像兩顆球的腮紅。
- **日期**：12/27
- **她的原話**：「老鼠不是說要搖晃，他的大兩臉頰也沒有啊」／「然後老鼠出來的動畫變成不完整喔，變得兩個腮紅出來而已」「鎖死這個好不好？這個已經出去幾次這個問題了」
- **怎麼查**：自動 `v25.9.0 Stage 1 Victory Hamster fully loaded with 0 CSS blush circles`、`Regression lock: Stage 1 happy crescent eyes and happy mouth visible`。

### 34. 拍照模式 — 4 次
- **規則**：拍照要真的進入相機取景、拍下當下畫面，不是丟一張模擬相片。
- **日期**：12/26、12/27
- **她的原話**：「一樣沒有出現拍照的模式喔，又出現那個像寶可夢這樣子給人家拍照那種感覺然後出現一張很像相片的模擬圖」
- **怎麼查**：自動 `Camera flipped hamster matrix decomposes right-side up (rot=0, flipX=true)`（只驗方向）。試玩按相機拍照。

### 35. 甜點市集排版 — 4 次
- **規則**：道具體驗包 4 顆道具 2×2 並排並放大；1 小時無限愛心卡拿掉重複小圖、文字置中；禮包主圖完整不裁切。
- **日期**：12/28
- **她的原話**：「道具體驗包的那個道具的圖是加大，然後讓他四個兩個兩個並排不要變成現在這種牌的很不平衡的樣子」
- **怎麼查**：自動 `v25.11.3 Dessert Shop polished pack-specific CSS (starter contain, trial 2x2, unlimited centered)`。

### 36. 烘焙小隊 — 4 次
- **規則**：成員名單按鈕不能白底白字；整體比照 Candy Crush 分層排版；成員列左中右對齊。
- **日期**：12/28
- **她的原話**：「烘焙小隊的成員名單啊，那個白色按鈕導致白色的字看不清楚喔」／「排版非常的奇怪幫我排好」
- **怎麼查**：自動 `v25.11.3 Baking Squad high-contrast Members tab & 3-zone aligned member rows`。

### 37. 說明文案一致 — 4 次
- **規則**：每個「？」說明都要和實際機制、數值一致（五語同步）；馬卡龍連勝說明列出 2× 加速、7 連勝禮物、15 連勝三選一、保留連勝；黃金可頌寫明 US$4.99、效期 3 個月。
- **日期**：12/28
- **她的原話**：「然後一樣去檢查，每一個說明是否符合我們的內容」／「每一個有問號的說明都去看他有沒有符合」
- **怎麼查**：自動 `v25.11.3 Help modals updated (no stale 今日簽到, Macaron 4 bullets synced)`、`v25.11.3 pass.js clearly displays 3-month (90-day) validity & US$6.99 Lifetime upgrade`。其餘說明需人工逐一看。

### 38. 黃金可頌通行證節奏 — 4 次
- **規則**：通行證不要太容易拿，一天大約 2～3 階、最多 4 階；翻牌後不能被金幣圖壓住。
- **日期**：12/27、12/28
- **她的原話**：「黃金可頌通行證目前還是太容易可以拿到了喔…因為我今天又拿了快要五個耶」／「翻到的東西怎麼上面都壓一個金幣看不到你到底拿到什麼東西」
- **怎麼查**：自動 `v25.11.2 Golden Pass TIER_COSTS[0] >= 6 for Day-1 2-3 tier pacing`、`v25.11.2 Flipped Golden Pass gacha cards hide .hpass-card-back completely`。

### 39. 底部橫幅廣告永遠保留 — 4 次
- **規則**：就算買了去廣告，底部橫幅廣告欄位仍然顯示。
- **日期**：12/26、12/27
- **她的原話**：「那個底部橫幅廣告，就算買了還是會看到喔」
- **怎麼查**：自動 `Regression lock: bottom demo banner stays visible even when No-Ads is owned`。

### 40. 木箱／封鎖框外觀 — 3 次
- **規則**：木箱與彩色封鎖框採立體木紋門板＋對應解鎖色的粗外框與十字壓條＋中央同色圓形鎖扣＋白色粗體數字，一眼看出要用哪個顏色解；彩色框依消除該顏色的數量倒數。
- **日期**：12/27、12/28
- **她的原話**：「擋住的隱形框，有時候會不是很明顯…用木頭的那種感覺去擋」／「很明顯的就知道那個鎖住框是要用什麼顏色解開」
- **怎麼查**：自動 `v25.11.6 game.js renders ALL crates as 3D Colony Flow!-style wooden shutter doors`、`v25.11.6 game.css styles 3D wooden shutter crates + colored cross-bars + lock orb`、`v25.9.0 Colored Crate Rule: non-matching color does NOT decrement colored crate`、`... matching color decrements colored crate`。

### 41. 去廣告大禮包排版 — 多次（併入排版）
- **規則**：四格權益 2×2 對齊等高；寫「永久去強制廣告」。
- **她的原話**：「就是那個黃色的那一條變成兩個框框一樣對齊」／「那個免廣告那個移除廣告那個$9.99要寫永久去強制廣告喔」
- **怎麼查**：自動 `Regression lock: No-Ads bundle has four perk boxes in two rows`、`v25.11.2 App Store compliance copy uses explicit 永久去強制廣告`。

### 42. 遊戲進行中不要首頁按鈕 — 2 次
- **規則**：遊玩中不顯示回首頁按鈕，遊戲結束才有。
- **日期**：12/26
- **她的原話**：「然後再遊戲期間的那個首頁你還是沒有拿掉啊，因為那個沒有用啊」
- **怎麼查**：**沒有**自動檢查。試玩關卡畫面確認沒有首頁按鈕。

### 43. 失敗彈窗保連勝按鈕 — 2 次
- **規則**：失敗彈窗要同時有「看廣告保連勝」與「100 金幣保連勝」，按鈕不能消失；保連勝後重開不能卡住。
- **日期**：12/27
- **她的原話**：「看廣告連勝按鈕不見了」／「然後現在失敗看影片連勝這個不見了喔，然後我的老鼠被壓到了這種東西為什麼會一直出現之前做現在又失敗啦」
- **怎麼查**：自動 `v25.9.0 Fail modal shows both unlimited Ad Keep Streak & 100-Coin Keep Streak`、`Fail modal closed completely after Keep Streak ad`、`Restarted level is 100% interactive and NOT frozen`。

### 44. 下方佇列保持原色 — 1 次（她特別指出會誤導）
- **規則**：下方等待中的箱子維持原本顏色，不能變灰或變暗。
- **日期**：12/27
- **她的原話**：「下面的格子會變變成灰色，然後上面才變成黑色色，這樣子之後會誤導別人，所以什麼顏色就是什麼？顏色色不可以變」
- **怎麼查**：自動 `Back-row queue boxes have opacity === 1 and no grayscale/desaturate filter`。

---

## 目前 verify-release.js 沒有自動檢查的重複規則（建議開發補上）

1. **Lv.4 起要動腦、Lv.5 起每一下都要想**：現有亂點檢查只從 Lv.10 開始，而且只測「從開局亂點」。
2. **「先解前面一兩排再亂點」必須大量失敗**：沒有「照正解走 1/3、1/2、2/3 之後改亂點」的勝率檢查。
3. **超級難關只留 1～2 種解法**：沒有解法數計算。
4. **每 10 關一輪節奏（尾數 0 超級難關、尾數 1 與 5 爽關喘息，高難關絕不連續）**：目前只檢查難關不連續；資料上困難關後也接兩關 easy。
5. **連敗超過 7 次才開始、逐次漸進放寬**：目前檢查鎖的是舊門檻（第 6 次失敗就開始 nudge1），需要改寫。
6. **積極使用雙深淺漸層**：現有只限制「最多 2 種」與最小色差，沒有檢查雙深淺是否真的有被大量使用。
7. **鑰匙外觀**：立體、會旋轉、大小看得清楚、尖端指向；鎖頭與鑰匙同時消失。只有顏色同步與可解檢查。
8. **兩側探頭小倉鼠頭上的小元寶大小**：只檢查小倉鼠有出現與寬度 ≥72px。
9. **首頁 6 隻倉鼠實際顯示為 3D**：只檢查部分素材檔存在。
10. **衣服穿在身上、帽子不擋臉**：沒有自動檢查。
11. **遊戲進行中不顯示首頁按鈕**：沒有自動檢查。
12. **多數頁面的置中、對齊、上下平衡**：只有雙倍彈窗、去廣告四格、邀請頁有檢查。
13. **說明文案全面一致（五語）**：只檢查部分說明。
14. **盤面圖案「一眼可辨」**：只檢查主題標籤，沒有影像辨識；仍需人工看縮圖。
15. **拍照是真的取景拍照**：只檢查照片方向。

---

## 督導每版流程建議
1. 先跑完整 `verify-release.js`，確認 0 失敗，並確認上面「沒有自動檢查」的項目沒有被新檢查取代前仍要人工看。
2. 依「最常跑掉、每版必查」前 15 項逐項試玩，iPhone 390×844、390×660、iPad 820×1180 各截圖。
3. 難度三玩法（全程亂點／走 1/3 後亂點／走 2/3 後亂點）至少測 Lv.4–10、困難、超級難、無盡各 2 關。
4. 同一關故意連輸 8 次以上，確認第 8 次才開始、且逐次小幅放寬。
5. 逐顆按按鈕、切換音樂／音效／震動開關；確認 7 連勝禮物在倉鼠頭頂出現約 1.5 秒。
6. 抽查 Lv.201+ 無盡關的圖案、配色、可解度、難度節奏與彈窗。
7. 用 Yu-Ling 的口吻把不合格項目寫成糾正清單退回開發；全部通過才可上線。

## 督導必須不斷堅持的整體設計核心理念（Yu-Ling 2026-12-29）
1. **大公司階段性設計＋玩家心理學**：關卡節奏、難度階梯、獎勵節點都要比照大型手遊公司的階段式設計，用玩家心理去設計（挑戰→差一點→突破→獎勵的循環）。
2. **讓人上癮、一直想繼續玩**：每一版都要問「玩家玩完這關會不會想再按下一關？」，有沒有明確的下一個目標可以追。
3. **連續想拿禮物**：連勝禮物、階段寶箱、通行證、每日／每週獎勵要一個接一個出現，讓玩家一直「快拿到了」而想繼續；檢查獎勵節點的間距是否太遠或太空。
4. **畫面舒服感**：整體配色溫潤不刺眼、留白平衡、圖案一眼可辨、動畫柔和不雜亂；任何讓人眼睛累或看了煩躁的地方都算 FAIL。
試玩時用以上四點給整體評語，並具體指出哪一關、哪個畫面、哪個獎勵節點不符合。

## 督導每次都要強調：不准憑空想（Yu-Ling 2026-12-29）
開發 Agent 每次修改或新增功能前，都必須先查資料（業界做法、參考遊戲如《Colony Flow!》、大公司設計）或實際打開遊戲畫面／截圖親眼看過，再根據查證結果製作。審查時要求開發方附上「查了什麼／看了哪張截圖」的依據；沒有依據、純憑想像做出來的改動一律判 FAIL。

## 2027-01-01 Overnight Regression Locks (Add-Only)
1. **Loss-screen & 6 heart sources**: locked in `loss-heart-flow.js` + `tools/hamster-regression/test-loss-screen-hearts.js`.
2. **Pass cross-month rollover, 90d Gold Pass, chest grant-before-claim, per-activity timers, rapid-tap (<300ms) & Starter Pack buy-before-play**: locked in `tools/hamster-regression/test-supervisor-rejects.js`.
3. **Lv.12 mid-level save truth, slot link bounds, Lv.18 SVG link clear & WebKit revert**: locked in `tools/hamster-regression/board-integrity/release-check.js`, `test-midlevel-economy-and-links.js`, and `test-lv12-webkit-and-revert.js`.
4. **Interactive Stage Chest & old-save migration**: locked in `tools/hamster-regression/test-stage-chest.js`.
5. **Mechanic intros show strictly once (lobby writeMeta must union-merge mechSeen)**: locked in `tools/hamster-regression/test-mech-show-once.js`.
6. **7-streak full-pool reroll & cute 2nd-dup copy**: locked in `tools/hamster-regression/test-streak7-reroll-fullpool.js`.
7. **Playful tool-confirm dialog reuses approved front-facing `assets/dressed/hamster_base.webp` (never new drawing / side view)**: locked in `tools/hamster-regression/test-mystery-and-tool-confirm.js`.
