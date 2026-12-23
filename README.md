# `hao_video` — 可程式化醫療衛教短影音開源引擎

> **Programmable Sports Medicine & Health Education Short-Video Template Engine**
> 專為醫師衛教短影音（`9:16` Shorts / Reels / TikTok）打造的開源製作管線：結合 **Remotion 程式化簡報模板**、**HeyGen 虛擬主播畫中畫（PiP）**、**ChatGPT / Google AI Studio 醫學解剖插圖** 與 **Google Flow（Veo）情境動態素材**，並內建**「審閱版佔位（Review-First）」醫療合規流程**。

---

## 核心特色

1. **YouTube Shorts / IG Reels 安全區零閃爍架構（JSON → 1080×1920 MP4 ＋ 高點擊封面）**：
   - 全版面自動避開右側按讚／留言／分享欄（`176px`）與上下平台 UI 安全區，採用高衝擊力皇家藍底＋亮黃粗框（`#F7D117`）＋兩行超大雙色標題，並支援 **第 0 幀瞬時痛點開場**（自動封面零空窗）。
   - 右側採 **黃金標準縮小半身醫師畫框（`228×312`，`pipRight: 220`，對標 `Uf2xL9hfB04`）** 呈現沉穩不搖頭之自然微側坐姿、白袍與 RØDE 領夾麥、左側採 **直向大字堆疊輔助欄（`40–56px`）** 與去除多餘數字編號的俐落章節標題；背景、主標題與右側醫師 PiP 全程根節點連續掛載，徹底消除切頁閃爍。
   - 內建 **`EpisodeCover` 高點擊封面生成器**（IG 1:1 個人主頁網格安全框居中）、**100% 原創免版權輕柔背景音（`-22 至 -24 dB`）**、**一鍵自動化建置管線（`npm run build:ep` + `npm run validate`）** 與 **`-14 LUFS` 廣播響度母帶腳本**。
2. **純淨發表級治療卡與醫療合規規範**：
   - 預設輸出即為乾淨、無「待補／審閱佔位／AI 生成動態」等內部註記字樣之發表級皇家金框治療要點卡（大字清晰呈現保守／注射／手術重點）；同時內建 `npm run validate` 自動檢查媒體路徑、時間軸連續性、字幕行數與敏感字詞。
3. **混合式 AI 工具管線（音訊先行 × 親切微表情 × 5 輪流程優化）**：
   - **人像與口播**　先核對實際 Look、Mode 和聲音。純照片、真人影片分身與單純對嘴分開測試。專案產生配音稿、檢查本機輸出並合成影片，HeyGen 操作由創作者在自己的帳戶完成。
   - **發音與節奏**　每個 scene 可用 `ttsSegments` 指定口語斷句。先聽聲音，再以同一音檔對照底圖與動作提示。用[本機盲評工具](tools/avatar-review.html)標記有疑問的時刻。
   - **醫學解剖與簡報插圖**：使用 **ChatGPT** 或 **Google AI Studio / Nano Banana** 依統一暖米白（`#F6F2EB`）教科書風格生成，並由 Remotion 疊加正圓脈動標註點與手機端超大標註字體（`36px`/`26px`）。
   - **無版權運動 B-Roll 動態**：使用 **Google Flow（Omni 1.2 Flash / Veo）** 生成匿名、無商標之切入、羽球跨步與標準 45° 側拍跳投重返球場動態短片。
   - **版權透明標示**：內建 Wikimedia Commons CC 授權標註與 `AI 動態示意` / `示意動畫` 標章。

---

## 系統架構

```mermaid
flowchart LR
    A["episode.json<br/>(腳本 / 時間軸 / 免責聲明)"] --> E["Remotion 模板引擎<br/>1080×1920 @ 30fps"]
    B["Wikimedia Commons<br/>CC 授權人物照片"] --> E
    C["ChatGPT / Google AI Studio<br/>3D 醫學解剖插圖 (#F6F2EB)"] --> E
    D["Google Flow (Veo)<br/>16:9 匿名運動 B-Roll"] --> E
    F["HeyGen 虛擬主播 PiP<br/>+ ElevenLabs / Fish Audio 聲音"] --> E
    E --> G["審閱版 MP4<br/>(含虛線待補佔位卡)"]
    E --> H["正式版 MP4<br/>(YouTube Shorts / IG Reels)"]
```

---

## 專案結構

```text
hao_video/
├── src/
│   ├── Root.tsx                        # Remotion Composition 註冊入口
│   ├── schema/episode.ts               # 集數 JSON 型別定義
│   ├── theme/tokens.ts                 # 醫療深藍 (#08152B) + 暖金 (#E5B94B) 視覺規範
│   ├── compositions/MedicalShort.tsx   # 9:16 主合成器（支援 review / final 模式）
│   └── components/
│       ├── BackgroundCanvas.tsx        # 深藍放射漸層背景
│       ├── TopHeader.tsx               # 系列標章 + 編號麵包屑與金底線動畫
│       ├── PresenterPiP.tsx            # 右下金框醫師虛擬主播 PiP 槽位
│       ├── CalloutZone.tsx             # 左下大標題 / 亮燈膠囊序列 / 公式推導
│       ├── SubtitleBar.tsx             # 底部無框字幕（自動將【關鍵字】轉為暖金色）
│       └── cards/
│           ├── CaseSpotlightCard.tsx   # 球星傷情焦點卡 & 雙人對比卡
│           ├── AnatomyCard.tsx         # 暖米白 3D 解剖圖卡 + 向量標註點
│           ├── VideoStageCard.tsx      # 16:9 Google Flow 動態舞台卡
│           ├── PlaceholderReviewCard.tsx # 醫療審閱版虛線佔位卡
│           └── OutroCard.tsx           # 品牌片尾卡
├── episodes/
│   └── ep02_ajay_mitchell_acl/         # 示範集數 EP02：雷霆後衛米契爾左膝 ACL + MCL 撕裂
│       ├── episode.json                # 完整分鏡與字幕設定
│       ├── narration_script.md         # 程皓醫師口播稿（審閱稿，送算依 tts_scenes_heygen.md）
│       ├── narration.srt               # 時間軸字幕檔
│       └── prompts.md                  # 本集專屬 AI 生圖與 Google Flow 提示詞
├── public/episodes/                    # Remotion 靜態媒體素材目錄
├── prompts/                            # 可重用醫學插圖 / Google Flow / 合規檢核提示詞庫
└── docs/                               # HeyGen 數位分身 SOP 與新增集數教學
```

---

## 快速開始（Quick Start）

### 1. 環境需求
- **Node.js 20+**（建議 v22 LTS）
- **FFmpeg**（用於音訊/影片前處理與合併）

### 2. 安裝依賴與即時預覽
```bash
npm install
npm run studio
```
啟動後瀏覽器會開啟 Remotion Studio，可即時逐格預覽 **`EP02-AjayMitchell-ACL-Review`**（審閱版）與 **`EP02-AjayMitchell-ACL`**（正式版）。

### 3. 先檢查配音與人像

```bash
npm test
npm run validate
npm run typecheck
npm run prepare:tts -- ep02_ajay_mitchell_acl
npm run avatar:plan -- ep02_ajay_mitchell_acl
```

沒有私有影片時可執行以上步驟。請依[人像測試與出片流程](docs/HEYGEN_AVATAR_SOP.md)試聽、比較與登記定稿。上面指令不會送出 HeyGen 任務，也不會更新已經產生的 MP4。請將本機盲評工具以瀏覽器直接開啟，只有下載專案後才可操作。試片、設定與評分留在 `private_assets/`。

### 4. 輸出已備妥完整素材的集數

```bash
# 靜態全檢（驗證素材路徑、時間軸、字幕行數與合規字詞）
npm run validate

# 一鍵全自動建置（validate → prepare:tts → sync:srt → tsc → bundle → IG 1:1 封面 → 1080×1920 合成 → -14 LUFS 母帶）
npm run build:ep -- ep01_meniscus_tear
npm run build:ep -- ep02_ajay_mitchell_acl
# 或改用已登記的影片與正式合成模式，媒體檢查有異常就停止
npm run build:verified -- ep02_ajay_mitchell_acl
```

---

## 內建範例集數

### EP01：打球膝蓋又卡又痛？半月板為何那麼難好？（黃金標準沉穩版 × One-Motion 跳投結尾，66.8 秒）
- **受眾與案例**：真實 CC 授權球星罰球照（Kawhi Leonard / Joel Embiid），涵蓋**籃球、羽球、網球、匹克球**四大高風險球類運動員。
- **視覺與衛教升級**：根節點連續掛載（零閃爍）、對標 `Uf2xL9hfB04` 之沉穩不搖頭縮小半身醫師框（`228×312`）與穩定語速（`~5.0 字／秒`）、紅白區放大解剖標註（`36px`/`26px`）、對標 `HW1hLBWB7pY` 之明亮場館側 45° 全身 One-Motion 跳投結尾、輕柔免版權背景音＋`-14.0 LUFS` 廣播母帶，治療二明確列出「高濃度葡萄糖注射治療」、「PRP注射治療」、「自體骨髓注射治療」。

### EP02：前十字韌帶與內側副韌帶撕裂（全中文順口 × 黃金標準沉穩版，76.8 秒）
- **案例**：奧克拉荷馬雷霆隊後衛 **米契爾（Ajay Mitchell）**（2026 年 12 月 20 日確診左膝前十字與內側副韌帶同時撕裂，需手術並提前報銷 2026–27 賽季）
- **全中文順口口播與黃金標準儀態**：全片採道地台灣中文口播（「前十字韌帶」、「內側副韌帶」），對標 `Uf2xL9hfB04` 沉穩不搖頭縮小半身醫師框與平順語速，搭配明亮場館側 45° 全身 One-Motion 跳投結尾、輕柔免版權背景音與 `-14.0 LUFS` 母帶。
- **照片與合規標示**：`Ajay Mitchell OKCThunder 2025 at the NBA Cup (cropped).jpg` — Daiei Onoguchi, **CC BY 4.0**（Wikimedia Commons）；附專屬 IG 1:1 封面圖與完整上片封包（`publish_pack.md`）。

---

## 延伸閱讀與製作指南

- [《球星急診室》四大運動 15 套可重複套用傷病模板庫](templates/injuries/README.md)
- [實戰製作問題復盤與流程優化總結（SOP v2）](docs/PRODUCTION_RETROSPECTIVE_AND_OPTIMIZATION.md)
- [參與協作與更新指南（`CONTRIBUTING.md`）](CONTRIBUTING.md)
- [雙語純人聲樣本與使用規範（`samples/voice/`）](samples/voice/README.md)
- [人像與語速基準的適用範圍](docs/GOLDEN_STANDARD_AVATAR_VOICE.md)
- [五輪工作流程深度循環優化審查報告](docs/FIVE_ROUND_OPTIMIZATION_AUDIT.md)
- [HeyGen 試片、盲評、驗證與出片 SOP](docs/HEYGEN_AVATAR_SOP.md)
- [EP01 / EP02 實戰聽審與 18 場景觀眾視角 QA 紀錄](docs/AUDIO_VISUAL_QA_LOG.md)
- [音訊先行 × Google AI Studio 聽審發音校正管線](docs/PRONUNCIATION_QA_PIPELINE.md)
- [醫學與運動發音資料庫（`pronunciation/glossary.json`）](pronunciation/glossary.json)
- [Google AI Studio 語音逐字聽審提示詞](prompts/ai_studio_audio_qa_prompt.md)
- [如何 15 分鐘內建立新一集（EP03+）](docs/ADDING_NEW_EPISODE.md)
- [ChatGPT / Google AI Studio 醫學插圖提示詞範本](prompts/chatgpt_ai_studio_anatomy.md)
- [Google Flow 運動衛教 B-Roll 提示詞範本](prompts/google_flow_broll.md)
- [醫療衛教影音合規與版權檢核表](prompts/medical_compliance_checklist.md)

---

## 參與協作與更新（Contributing）

歡迎直接透過 GitHub Fork ＋ Pull Request 一起更新模板、發音辭典或新增集數，詳細環境步驟與協作規範請參閱 [CONTRIBUTING.md](CONTRIBUTING.md)：
- **開源倉庫**：https://github.com/david020223-alt/hao_video
- **Clone 指令**：`git clone https://github.com/david020223-alt/hao_video.git`

---

## 授權條款與肖像權聲明（License & Likeness Notice）

- **程式碼授權（MIT License）**：本專案所有原始碼、Remotion 模板元件、自動化腳本與可重用提示詞範本皆以 **MIT License**（詳見 [LICENSE](LICENSE)）開源釋出。
- **肖像權、聲音與品牌保留聲明（詳見 [NOTICE.md](NOTICE.md)）**：專案內為展示效果而保留之**程皓醫師本人人像照片、診間參考截圖、姓名、聲音與 `drhaohao.com` 品牌標示**皆屬權利人所有，**不包含於 MIT 授權範圍內**，禁止任何未經書面同意之商業重製、AI 換臉、深偽（Deepfake）、聲音複製或醫師代言冒用。
- **第三方球星照片授權**：各集數引用之人物照片皆依 Wikimedia Commons 個別授權條款（如 CC BY 4.0 / CC BY-SA 2.0 / CC BY-SA 4.0）標註出處。
