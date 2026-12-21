# `hao_video` — 可程式化醫療衛教短影音開源引擎

> **Programmable Sports Medicine & Health Education Short-Video Template Engine**
> 專為醫師衛教短影音（`9:16` Shorts / Reels / TikTok）打造的開源製作管線：結合 **Remotion 程式化簡報模板**、**HeyGen 虛擬主播畫中畫（PiP）**、**ChatGPT / Google AI Studio 醫學解剖插圖** 與 **Google Flow（Veo）情境動態素材**，並內建**「審閱版佔位（Review-First）」醫療合規流程**。

---

## 核心特色

1. **YouTube Shorts / IG Reels 安全區零閃爍架構（JSON → 1080×1920 MP4 ＋ 高點擊封面）**：
   - 全版面自動避開右側按讚／留言／分享欄（`176px`）與上下平台 UI 安全區，採用高衝擊力皇家藍底＋亮黃粗框（`#F7D117`）＋兩行超大雙色標題，並支援 **第 0 幀瞬時痛點開場**（自動封面零空窗）。
   - 右側採 **半身直式醫師畫框（`276×358`）** 完整呈現白袍與領夾麥、左側採 **直向大字堆疊輔助欄（`40–56px`）** 與去除多餘數字編號的俐落章節標題；背景、主標題與右側醫師 PiP 全程根節點連續掛載，徹底消除切頁閃爍。
   - 內建 **`EpisodeCover` 高點擊封面生成器**（IG 1:1 個人主頁網格安全框居中）、**100% 原創免版權輕柔背景音（`-22 至 -24 dB`）** 與 **`-14 LUFS` 廣播響度母帶腳本**。
2. **醫療審閱優先（Review-First Compliance Mode）**：
   - `review` 模式：在需要實拍或專科醫師把關的治療／手術段落，自動渲染「**雙線虛線金框審閱佔位卡**」（含拍攝清單與醫療安全規範，如「不由 AI 生成穿刺或縫線細節」）。
   - `final` 模式：醫師審閱核准並放上正式素材後，一鍵切換渲染正式版本。
3. **混合式 AI 工具管線（音訊先行 × 雙層 QA）**：
   - **虛擬主播與自然嘴型**：使用 **HeyGen Creator**（`Dr. Cheng Hao Clinic` 複製聲音＋**Starfish** 亞洲語言引擎＋**Brand Glossary**），搭配 **`標準 (Avatar 6)` ＋ `更具表情的動作 = OFF` ＋ 表達 `冷靜`** 與客製克制動作提示詞，輸出 1080p 無浮水印、嘴型自然不浮誇的診間醫師畫面。
   - **雙層發音聽審閘門**：算圖扣點前先產出純語音 → 經 **網頁版 Google AI Studio（Gemini Neon Extra High）** 逐秒審聽並更新 [`pronunciation/glossary.json`](pronunciation/glossary.json) → 零誤讀通過後才送出 HeyGen 1080p 算圖。
   - **醫學解剖與簡報插圖**：使用 **ChatGPT** 或 **Google AI Studio / Nano Banana** 依統一暖米白（`#F6F2EB`）教科書風格生成，並由 Remotion 疊加正圓脈動標註點與高對比手機大字。
   - **無版權運動 B-Roll 動態**：使用 **Google Flow（Veo 3.1）** 生成匿名、無商標之罰球、切入、羽球跨步與重返球場動態短片（附 `AI 動態示意` 標示）。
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
│       ├── narration_script.md         # 程皓醫師口播稿（可直接貼入 HeyGen）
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

### 3. 輸出影片（1080×1920 H.264 MP4）
```bash
# 輸出審閱版（供醫師確認文字、醫學正確性與實拍清單）
npm run render:ep02:review

# 輸出正式版（放入 HeyGen 主播影片與 Google Flow 片段後）
npm run render:ep02

# 輸出單張封面預覽圖（第 0 幀即為完整視覺封面）
npm run render:still

# 套用 YouTube Shorts / IG Reels 標準 -14 LUFS 廣播響度母帶（無損直拷影像）
npm run master:shorts -- out/ep02_ajay_mitchell_acl_review.mp4 out/ep02_mastered.mp4
```

---

## 內建範例集數

### EP01：半月板撕裂傷 — 為什麼這個位置這麼難好？（零閃爍高留存版，66.8 秒）
- **案例與受眾**：真實 CC 授權球星罰球照（Kawhi Leonard / Joel Embiid），並涵蓋**籃球、羽球、網球、匹克球**四大高風險球類運動員。
- **技術與衛教升級**：根節點連續掛載（零閃爍）、第 0 幀痛點大標、半身醫師框＋直向大字輔助欄、紅白區正圓脈動定位、自然側拍跳投結尾、輕柔無版權背景音＋`-14 LUFS` 廣播母帶，治療二明確列出「高濃度葡萄糖注射治療」、「PRP注射治療」、「自體骨髓注射治療」。

### EP02：前十字韌帶與內側副韌帶撕裂（全中文順口版，76.8 秒）
- **案例**：奧克拉荷馬雷霆隊後衛 **米契爾（Ajay Mitchell）**（2026 年 12 月 20 日確診左膝前十字與內側副韌帶同時撕裂，需手術並提前報銷 2026–27 賽季）
- **全中文順口口播**：全片將生硬英文縮寫改為自然台灣中文口播（「前十字韌帶」、「內側副韌帶」），開頭語氣與 EP01 一致平順自然，並搭配輕柔無版權背景音與 `-14 LUFS` 母帶。
- **照片與合規標示**：`Ajay Mitchell OKCThunder 2025 at the NBA Cup (cropped).jpg` — Daiei Onoguchi, **CC BY 4.0**（Wikimedia Commons）；手術與治療段落保留審閱佔位規範，並附專屬 IG 1:1 封面圖與完整上片封包（`publish_pack.md`）。

---

## 延伸閱讀與製作指南

- [EP01 / EP02 實戰聽審與 18 場景觀眾視角 QA 紀錄](docs/AUDIO_VISUAL_QA_LOG.md)
- [音訊先行 × Google AI Studio 聽審發音校正管線（必讀）](docs/PRONUNCIATION_QA_PIPELINE.md)
- [醫學與運動發音資料庫（`pronunciation/glossary.json`）](pronunciation/glossary.json)
- [Google AI Studio 語音逐字聽審提示詞](prompts/ai_studio_audio_qa_prompt.md)
- [HeyGen 虛擬主播與聲音複製 SOP](docs/HEYGEN_AVATAR_SOP.md)
- [如何 15 分鐘內建立新一集（EP03+）](docs/ADDING_NEW_EPISODE.md)
- [ChatGPT / Google AI Studio 醫學插圖提示詞範本](prompts/chatgpt_ai_studio_anatomy.md)
- [Google Flow 運動衛教 B-Roll 提示詞範本](prompts/google_flow_broll.md)
- [醫療衛教影音合規與版權檢核表](prompts/medical_compliance_checklist.md)

---

## 授權條款（License）

本專案程式碼以 **MIT License** 開源釋出。各集數引用之人物照片與醫療素材皆依其個別授權（如 Wikimedia Commons CC BY 4.0）標註出處。
