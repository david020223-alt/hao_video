# 如何 15 分鐘內製作新一集衛教短影音（EP03+）

本專案採用「**一份 JSON 驅動一整支影片**」的架構，新增集數不需要修改任何 React 程式碼。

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
4. **醫師虛擬主播**：依 `docs/HEYGEN_AVATAR_SOP.md` 匯入 HeyGen 或實拍主播 `.mp4`。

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

## 步驟 4：在 `src/Root.tsx` 註冊新集數並輸出

將新的 `episode.json` import 進 `src/Root.tsx` 並新增一組 `<Composition>`，接著執行：

```bash
npm run studio
npx remotion render src/index.ts EP03-YourTopic out/ep03.mp4
```
