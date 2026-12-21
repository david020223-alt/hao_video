# `hao_video` 五輪完整流程循環檢視與工程優化報告（5-Round Iterative Audit）

> **歷史實驗紀錄**　此處的歪頭、微笑、語速、點數及過往段號只適用於當時版本。現行操作依 [HeyGen 口播 SOP](HEYGEN_AVATAR_SOP.md)，以實際輸入與輸出紀錄核對。

本報告記錄針對整條「腳本 → 發音 → 主播影像 → 簡報視覺 → 音訊母帶 → 上片封包」製作管線執行的 **5 輪獨立循環檢視**，每一輪皆找出實際瓶頸並落地為程式碼、自動化腳本或標準作業流程（SOP）。

---

## Round 1 — 虛擬主播表情親和力、半身比例與頭像置中檢視
- **檢視發現**：
  1. 過去基準照片裁切過緊（臉佔畫面 45%、頭頂零留白）且表情偏中性嚴肅，疊加 HeyGen `冷靜` 模式後使畫面顯得緊繃；人物頭像在 9:16 畫布中亦略偏右。
  2. `PresenterPiP.tsx` 寫死 `objectPosition`，無法針對不同集數微調置中。
- **落地優化**：
  - 參照 `Uf2xL9hfB04` 建立 **微笑半身基準標準**（`1056×1370`、12% 頭頂留白、臉部居中佔比 ~28%、露出完整白袍＋3 顆鈕扣＋RØDE 麥克風）。
  - 實測 3 組 HeyGen 免費語氣試聽（`Starfish 原始口音` vs `Mockingbird Taiwanese Mandarin` vs `HeyGen Voice + Warm Director`），證實 **`Starfish 原始口音 + 驚嘆號 ！`** 兼顧道地台灣口音、自然親切語氣與消除開場尾音上揚，並升級 [`docs/HEYGEN_AVATAR_SOP.md`](HEYGEN_AVATAR_SOP.md) 納入 **Scene 1 專屬微笑打招呼動作提示詞**、**Scene 2+ 仿 `Uf2xL9hfB04` 5° 自然微歪頭提示詞** 與 **`標準 Avatar 6 + 更具表情的動作 OFF`** 防誇張張嘴黃金平衡。
  - 在 `src/schema/episode.ts` 與 `src/components/PresenterPiP.tsx` 新增 `objectPosition` / `scale` 設定，並將 `tokens.ts` 的醫師框升級為 `276×368`（3:4 半身）且 `pipRight` 內收至 `228px` 使頭像視覺更置中。

---

## Round 2 — 算圖前自動化防呆檢核（Pre-Render Quality Gate）
- **檢視發現**：
  - 人工肉眼偶爾漏看長句字幕折成三行壓到進度條、影片內殘留「畫面素材待補／AI 生成動態」等內部註記、或 `episode.json` 總秒數與主播影片秒數落差導致截音。
- **落地優化**：
  - 實作 [`scripts/validate-episode.mjs`](../scripts/validate-episode.mjs)（`npm run validate`），於算圖前自動把關 5 大紅線：
    1. 所有 `public/` 圖片、影片、背景音與封面素材皆存在。
    2. 每一行字幕寬度皆 **`<= 18.5` 個中文字寬**（徹底杜絕三行壓進度條）。
    3. 零殘留 `AI 生成`、`經醫師審閱之` 等內部字樣。
    4. 自動比對 `ffprobe` 主播實長與 `episode.json` 總長（誤差超過 `0.45s` 即警示）。
    5. 驗證每集皆已配置輕柔背景音（`audioBed`）與專屬 IG 1:1 封面（`cover`）。

---

## Round 3 — 端到端一鍵產片管線與重複作業消除
- **檢視發現**：
  - 過去每次更新台詞或時間軸需手動依序跑 `prepare:tts`、重建 `narration.srt`、`tsc`、`remotion bundle`、輸出封面圖、`remotion render` 與 `-14 LUFS` 響度母帶，容易漏步或 SRT 脫節。
- **落地優化**：
  - 新增 [`scripts/sync-srt.mjs`](../scripts/sync-srt.mjs)（`npm run sync:srt`）自動由 `episode.json` 產生精準 SRT。
  - 新增 [`scripts/build-episode.mjs`](../scripts/build-episode.mjs)（`npm run build:ep -- <ep>`，相容 Windows PowerShell / macOS / Linux），**單一指令自動完成 8 道工序**：驗證 → TTS 拆幕 → SRT 同步 → TypeScript 檢查 → 打包 → IG 1:1 封面圖 → 1080×1920 H.264 算圖 → `-14.0 LUFS / -1.0 dBTP` 廣播母帶化。

---

## Round 4 — 中文醫學自然度、發音資料庫與短句節奏控管
- **檢視發現**：
  1. 中文衛教口播夾雜英文 `ACL` / `MCL` 聽感較生硬；改唸全中文「前十字韌帶」、「內側副韌帶」大幅提升自然度與長輩／一般球友聽懂率。
  2. HeyGen Starfish 遇單幕超過 38 字時容易自動拉慢語速造成尾段拖沓（如初版 EP01 第 10 幕長達 11.96 秒）。
- **落地優化**：
  - 更新 [`pronunciation/glossary.json`](../pronunciation/glossary.json)：將 `ACL → 前十字韧带`、`MCL → 内侧副韧带` 設為預設全中文口播規則，並永久保留經 Google AI Studio（Gemini Neon Extra High）實戰驗證的 `軟骨→软古`、`運動員→运动元`、`伸直角度→伸直的角度`、`再拚高強度→重回高强度` 等 30+ 條發音規則。
  - 建立「**每幕 1–2 句（<= 35 字）＋雙層聽審過關再扣點算圖**」黃金準則。

---

## Round 5 — 視覺點擊率（CTR）、音場體驗與永續零月費架構檢視
- **檢視發現**：
  1. 治療卡片上的「畫面素材待補／審閱版佔位」虛線與內部備註會降低直接上架觀感；解剖圖標註在手機小螢幕還可再放大。
  2. 結尾跳投動作若直視鏡頭微笑會顯得刻意；背景完全無聲則較缺乏節奏感；長期綁定月費工具會增加創作者固定成本。
- **落地優化**：
  - **視覺升級**：移除所有待補／審閱字樣與草稿虛線框，升級為 `46px` 標題＋`40px` 條列正式衛教卡；解剖圖標註放大至 `36px / 26px`；左側輔助欄改直向 `44–56px` 大字；建立 IG 1:1 居中防裁切 `EpisodeCover` 封面生成器；結尾全面採用專注籃框的正面 45° 自然跳投片段。
  - **音場升級**：原創免版權輕柔電鋼琴氛圍底樂（`public/audio/hao_clinical_calm_bed.mp3`，無縫 24 秒循環僅 384 KB，壓於人聲以下 `-22~-24 dB`）＋兩階段線性 `-14.0 LUFS` 廣播母帶。
  - **成本與續航**：建立「零點數 FFmpeg 順口開場接軌法」與「手機 60 秒實拍／按次計費對嘴 API」免 HeyGen 月費替代矩陣，確保專案長期可持續運作。
