# HeyGen 虛擬主播與黃金標準調校 SOP（對標 `Uf2xL9hfB04`）

> **最高指導原則**：請同步詳閱 [黃金標準規範（`GOLDEN_STANDARD_AVATAR_VOICE.md`）](GOLDEN_STANDARD_AVATAR_VOICE.md)。
> 目標為「**專業、沉穩、自然輕微笑、頭部平穩不扭動、語速穩定 ~5.15 字／秒、零過度咬字、零發音誤讀**」，並嚴格控管點數不重複浪費。

---

## 一、主播來源優先順序與基準構圖（參照 `Uf2xL9hfB04` 截圖）

1. **首選（最穩、零搖頭）：Video Avatar / `對嘴同步（Lip-Sync Only）`**：
   - 使用程皓醫師診間 30 秒實拍影片（`raw_footage/dr_hao_clinic_clean_30s.mp4`）作為 Instant Video Avatar 或 `對嘴同步` 模式，直接繼承醫師本人最自然的穩重微微笑與頭部穩定度，**完全杜絕 AI 過度搖頭與浮誇表情**。
2. **次選（靜態照 Photo Avatar）黃金底圖條件**：
   - **比例與半身感**：直式 `3:4`（如 `1056×1370`），頭頂保留 10–12% 留白、臉部水平居中不偏邊、完整露出**雙肩、白袍領口、條紋襯衫 3 顆鈕扣與黑色 RØDE 無線領夾麥**。
   - **表情基線**：底圖應為**專業自然、閉口或極輕微的柔和微笑**（切勿使用露齒大笑底圖，避免 Avatar 6 放大成誇張表情）。

---

## 二、HeyGen AI Studio 語速、語氣與穩重表情設定（防踩坑鐵則）

### 1. 語速與語氣黃金標準（`5.15 字／秒`，徹底防過度咬字）
- **唯一首選引擎**：`Dr. Cheng Hao Clinic` ＋ **`Starfish`**（`Chinese` / `原始口音` / `1.0x`）。實測比對 `Mockingbird`（過慢、換氣聲重）與 `HeyGen Voice + Warm`（改變原聲線與台灣腔），`Starfish` 最能還原道地台灣醫師口吻。
- **防過度強調與降速鐵則（關鍵！）**：
  - 貼進 HeyGen 的配音稿**嚴禁堆疊驚嘆號 `！`**（`scripts/prepare-tts.mjs` 已自動將 `！` 轉為平順 `。`）。實測在結尾連放多個 `！` 會讓 Starfish 降速至 `3.4 字／秒` 並逐字誇張重讀！
  - 免費試聽每幕音檔時，確認語速落在 **`4.6 – 5.5 字／秒`**（與 `Uf2xL9hfB04` 一致），**零異常慢讀或咬字誇張才准扣點算圖**。

### 2. 臉部表情與頭部穩定設定（禁止豐富表情與頭晃動！）
- **優先選項**：`動作引擎` 選擇 **`對嘴同步`**（若用 Video Avatar 實拍底片），讓身體與頭部 100% 維持醫師真實自然穩重儀態。
- **若使用 Photo Avatar `標準 (Avatar 6)`**：
  - **`快速 Beta`**：`OFF`
  - **`更具表情的動作`（Expressive Motion）**：**`OFF`**
  - **表達（Expression）**：**`冷靜`** 或 **`真誠`**（切勿選熱忱／開心）
  - **唯一允許之 `套用自訂動作` 提示詞**（嚴格禁止加入 `head tilts`、`eyebrow raises`、`lively`、`expressive`、`nods` 等任何誘導搖頭與誇張表情字眼！）：
    ```text
    Composed, professional Taiwanese doctor speaking calmly with a very subtle relaxed closed-lip smile, steady stable head posture with minimal movement, natural blinks, and restrained realistic mouth opening.
    ```

---

## 三、在 `hao_video` 中的置中與微調參數

在 `episodes/<ep>/episode.json` 的 `presenter` 區塊即可一鍵微調頭像居中與臉部縮放，無須修改 React 元件：
```json
"presenter": {
  "nameBadge": "程皓醫師 | 運動醫學",
  "videoSrc": "episodes/ep01_meniscus_tear/dr_hao_ep01_warm.mp4",
  "fallbackPortraitSrc": "episodes/ep02_ajay_mitchell_acl/dr_hao_clinic_warm_halfbody.jpg",
  "objectPosition": "50% 15%",
  "scale": 1.0
}
```
- `tokens.ts` 已將 `pipRight` 設為 `228px`、`pipWidth × pipHeight` 設為 `276×368`（3:4 半身比例，避開 YouTube Shorts 右側互動欄同時更靠近畫面中心），搭配 `objectPosition: "50% 18%"`。

---

## 四、音訊先行零浪費原則與免月費替代方案

1. **零點數開場接軌工法**：若某集僅開場「大家好，我是運動醫學科程皓醫師」語氣上揚，可直接用 FFmpeg `xfade` + `acrossfade`（`0.12s`）把驗證過最順暢的開場 3 秒接軌至該集影片，**花費 0 點數**！
2. **未來不續訂 HeyGen 替代矩陣**：
   - **0 元最自然**：手機架桌上＋RØDE 領夾麥 60 秒直接實拍，丟進 `hao_video` 一鍵自動合成。
   - **免月費按次計費（約 NT\$10–20／支）**：Fish Audio / ElevenLabs（中文配音）＋ fal.ai / Replicate（LivePortrait / MuseTalk / Sync.so 純對嘴）。
