# 參與協作與更新指南（Contributing to `hao_video`）

歡迎共同維護與優化 **`hao_video`** 醫療衛教短影音開源引擎！無論是新增集數模板、改善 Remotion 動畫元件、擴充醫學中文發音辭典（`pronunciation/glossary.json`），或是強化自動化腳本，都非常歡迎透過以下流程協作。

---

## 一、如何更新專案（兩種協作方式）

### 方式 A：開源社群標準流程（Fork → Pull Request，推薦）
1. 至專案首頁點擊右上角 **Fork**：https://github.com/david020223-alt/hao_video
2. 將自己的 Fork 複製到本機並安裝套件：
   ```bash
   git clone https://github.com/<你的帳號>/hao_video.git
   cd hao_video
   npm install
   ```
3. 建立新分支進行開發：
   ```bash
   git checkout -b feat/your-improvement
   ```
4. 完成修改後執行自動化驗證與型別檢查：
   ```bash
   npm run validate
   npx tsc --noEmit
   ```
5. 推送分支並回主專案發起 **Pull Request (PR)**，說明修改動機與預覽截圖。

### 方式 B：專案協作者（Collaborator）直接協作
若專案維護者已將您的 GitHub 帳號加入 `Settings → Collaborators`，可直接 Clone 主專案並推分支發 PR：
```bash
git clone https://github.com/david020223-alt/hao_video.git
cd hao_video
npm install
git checkout -b feat/ep03-topic
```

---

## 二、全新 Clone 開發注意事項（本地大型影片檔說明）

為保持開源庫輕量並保護大型原始影片，以下檔案列於 `.gitignore`、不會隨 Git 下載：
- `raw_footage/`、`private_assets/`、`out/`
- `public/episodes/**/dr_hao_*.mp4`（醫師主播影片）
- `public/episodes/**/google_flow_*.mp4`（動態運動 B-Roll）

外部貢獻者剛 Clone 下來時：
- 可直接執行 `npm run studio` 預覽 **封面（`EP01-Cover` / `EP02-Cover`）**、所有解剖圖／文字卡片與排版元件（若本機尚無主播影片，將 `episode.json` 中對應 `videoSrc` 暫改為 `""` 即可自動回退顯示靜態圖與預設 PiP 槽位）。
- 執行 `npm run validate` 會自動辨識本地尚未放置的 `.mp4` 並改以 `[INFO]` 提示，不影響程式碼與字幕結構驗證。

---

## 三、開源與隱私守則（提交 PR 前必檢）

1. **絕不提交任何機密與個資**：禁止上傳 API Key、Token、`.env`、個人帳號點數截圖、私密後台草稿網址或未授權大型影片。
2. **建議啟用 GitHub 隱私信箱**：
   ```bash
   git config user.email "<你的ID>+<你的帳號>@users.noreply.github.com"
   ```
3. **尊重肖像權與品牌權利**：本專案內供展示用之程皓醫師人像、聲音與 `drhaohao.com` 品牌標示不屬於 MIT 程式碼授權範圍，衍生專案請替換為您自己的創作者素材。
4. **醫療與版權合規**：新增範例集數請遵守 [`prompts/medical_compliance_checklist.md`](prompts/medical_compliance_checklist.md)，外部人物照須採 Wikimedia Commons CC 授權並標註出處。
