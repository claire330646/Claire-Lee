# 鎖定怎麼運作

DECISIONS.md 是規則來源。每一條應有 Claire 的原話、日期和數值；找不到原話的標「待 Claire 確認」。
verify-release.js 會核對 DECISIONS.md 的 SHA-256，並從裡面的 JSON 讀金幣、愛心、預算和門檻。
改 DECISIONS.md 卻不更新鎖定雜湊，verify-release 會失敗。
回歸工具在 tools/hamster-regression，不放在遊戲資料夾，避免吃掉 24 MB。
LOCK.sha256 鎖住基準圖、golden 和工具本身。基準圖和 golden 不能為了讓檢查變綠而重拍。
只有 Claire 核准並留下原話，才能新增 APPROVED_CHANGES.md 紀錄。這次工具搬移的紀錄標了待 Claire 確認。
GitHub 的 hamster-verify 會在推到 main 和對 main 的 PR 上跑 verify-release。
Pages 部署要等 hamster-verify 通過。畫面比對留在本機，因為 CI 字型可能不同。
本機可執行：git config core.hooksPath tools/hooks。只要提交動到 games/07-hamster，就會跑 verify-release。
督導和倉鼠玩家應使用同一套腳本：tools/hamster-attempts.js，以及 verify-release 裡的督導前綴抽樣。
3–4 / 5–6 是 Claire 2026-12-31 09:35 定案的難度目標（D23），hamster-attempts.js 列出與目標比較的數字。AD-1、AD-2、AD-3 依最終定案判 FAIL。
