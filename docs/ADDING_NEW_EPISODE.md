# 如何 15 分鐘內製作新一集衛教短影音（EP03+）

本專案採用「**一份 JSON 驅動一整支影片＋高點擊封面**」的架構，新增集數不需要修改任何 React 程式碼。

---

## 全系列必守 4 大高流量標準（EP03+ 比照辦理）

1. **黃金 2 秒吸睛開頭（Hook-First Rule）**：
   - 口播腳本第 **0–2 秒**先拋出痛點或反直覺疑問（例如：「打羽球膝蓋突然卡住？這位置沒血管根本長不好！」），第 **2–4 秒**再自然接入「我是運動醫學科程皓醫師，今天帶你看……」。
   - 畫面第 0 幀（`instantEntry`）即直接顯示主標題、真實球星與痛點鉤子大字（零淡入空窗）。
2. **極輕柔無版權背景音（Calm Audio Bed）**：
   - 引擎預設自動掛載 `public/audio/hao_clinical_calm_bed.mp3`（100% 專案自產免版權、低通濾波避開人聲頻段、音量壓在人聲以下約 `-22 至 -24 dB`，片尾自動柔和淡出）。
   - 輸出成片後務必執行 `npm run master:shorts -- <in.mp4> <out.mp4>` 將總響度標準化至 YouTube Shorts / IG Reels 的 **`-14 LUFS`**。
3. **純中文流暢口播＋音訊先行聽審**：
   - 醫學專詞優先用台灣口語中文（如唸「前十字韌帶」、「內側副韌帶」而非生硬英文縮寫），執行 `npm run prepare:tts -- <ep>` 並經 Google AI Studio 聽審零誤讀後再算圖。
4. **專屬高點擊封面（IG 1:1 安全框）**：
   - 在 `episode.json` 填入 `cover` 區塊（`hookLine1`、`hookLine2Gold`、`subBadge`、球星照＋解剖圖），並於 `src/Root.tsx` 註冊 `<EpisodeCover />`，一鍵輸出不切字的高點擊率封面 PNG。

---

## 步驟 1：複製範本目錄

```bash
cp -r episodes/ep02_ajay_mitchell_acl episodes/ep03_your_topic
mkdir -p public/episodes/ep03_your_topic
```

## 步驟 2：準備本集素材並放進 `public/episodes/ep03_your_topic/`

1. **案例人物照**：至 Wikimedia Commons 搜尋 CC BY / CC BY-SA 照片，記錄作者與授權條款。
2. **醫學解剖插圖**：參考 `prompts/chatgpt_ai_studio_anatomy.md`，用 ChatGPT 或 Google AI Studio 生成暖米白底（`#F6F2EB`）、無文字的 3D 解剖圖（文字標註交給 `episode.json` 的 `pins` 渲染，保證繁體中文零錯字）。
3. **動態情境 B-Roll**：參考 `prompts/google_flow_broll.md`，用 Google Flow 生成 16:9 匿名運動/生活情境影片 `.mp4`。
4. **醫師虛擬主播**：依 [HeyGen 口播 SOP](HEYGEN_AVATAR_SOP.md) 登記實際 MP4。若使用外部 `audioSrc`，會自動靜音 MP4。

## 步驟 3：編輯 `episode.json`

支援的 6 種視覺卡片類型（`stage.type`）：
- `case_spotlight`：左側人物照 ＋ 右側結構化傷情重點卡（適合單一球星突發新聞）
- `dual_comparison`：左右雙人物對比卡（適合跨球星案例比較，如 EP01）
- `anatomy`：暖米白 `#F6F2EB` 3D 解剖圖卡 ＋ 動畫向量標註點 `pins`
- `video_stage`：深藍金框 16:9 動態舞台卡（支援 `videoSrc` 影片與 `fallbackImageSrc` 靜圖回退）
- `placeholder`：雙線虛線金框「審閱版佔位卡」（含實拍清單與醫療合規備註；填入 `finalMedia` 後可在 `final` 模式自動替換）
- `outro`：品牌片尾卡

支援的 3 種左側重點互動元件（`callout.type`）：
- `headline`：兩行白字＋金字大標
- `pills_sequence`：隨秒數依序亮起暖金底色的重點膠囊（例如：`切入急停` → `膝蓋內扣` → `外翻扭轉`）
- `formula`：以 `+` 連接的治療或復健公式膠囊

字幕金字強調語法：
- 在 `subtitles[].text` 中用全形括號 `【關鍵字】` 包住想強調的詞彙，系統會自動套用暖金色加粗樣式（括號本身不會顯示）。

分鏡可選填 `ttsSegments`，只調整斷句與標點，字詞必須與對應字幕相同。詳見[範例](HEYGEN_AVATAR_SOP.md)。

## 步驟 4：在 `src/Root.tsx` 註冊新集數並輸出

將新的 `episode.json` import 進 `src/Root.tsx` 並新增一組 `<Composition>`，接著執行：

```bash
npm run studio
npx remotion render src/index.ts EP03-YourTopic out/ep03.mp4
```
