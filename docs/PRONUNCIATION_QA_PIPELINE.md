# 音訊先行 × AI 聽審發音校正管線（Pronunciation QA Pipeline）

本專案採用「**先生成純語音 → Google AI Studio 高階模型逐字聽審 → 更新發音資料庫 → 確認零誤讀後才算程皓醫師影片**」的四階段流程，徹底杜絕醫學專有名詞唸錯、白燒 HeyGen 影片算圖點數，以及單張照片驅動嘴型過於誇張的問題。

```mermaid
flowchart TD
    A["1. episode.json (繁體字幕定稿)"] --> B["npm run prepare:tts<br/>套用 pronunciation/glossary.json<br/>轉簡體配音稿＋中文年份＋拆 1~2 句短 Scene"]
    B --> C["2. HeyGen 語音前製 (零影片算圖扣點)<br/>套用 Brand Glossary + Starfish 引擎 + Voice Doctor<br/>逐 Scene 試聽 / 導出純音檔"]
    C --> D["3. 網頁版 Google AI Studio 聽審<br/>上傳音檔 + 繁體原稿 + 易錯字清單<br/>使用高階多模態模型逐秒抓錯音"]
    D -->|發現讀錯／怪腔| E["修正方式（快→準）：<br/>① Pronunciation 同音替換<br/>② Brand Glossary 全域鎖定<br/>③ Voice Mirroring 語音鏡像<br/>並回寫 pronunciation/glossary.json"]
    E --> C
    D -->|100% 零誤讀通過| F["4. 正式算圖程皓醫師診間講話影像<br/>(優先：Video Avatar / 低表現力 Subtle / 外部音檔純對嘴)"]
    F --> G["Remotion 零閃爍 Shorts 安全區合成<br/>(1080×1920 繁體字幕 + 解剖圖 + Google Flow B-Roll)"]
```

---

## 階段 1：自動套用發音資料庫並拆短 Scene

每集寫完繁體 `episode.json` 後，先執行內建前置腳本：

```bash
npm run prepare:tts -- ep02_ajay_mitchell_acl
```

腳本會自動讀取 [`pronunciation/glossary.json`](../pronunciation/glossary.json) 並產出：
- `episodes/<ep>/tts_scenes_heygen.md`：每 1–2 句拆成獨立短 Scene，已自動將：
  - 阿拉伯年份（如 `2026–27 賽季`）轉成 **`二零二六到二零二七赛季`**
  - 易誤讀繁體字形（如 `韌帶`、`內側支撐`、`腳步`、`第一階段`、`消腫`、`強勢`、`診斷`）轉成標準簡體配音字形（**Remotion 畫面字幕仍維持 100% 繁體**）
  - 英文醫學縮寫（`ACL`、`MCL`、`PRP`）以連字號拆開（`A-C-L`、`M-C-L`、`P-R-P`）

---

## 階段 2：HeyGen 內建 3 招發音校正（扣影片點數前免費反覆調）

1. **全域固定唸法（Brand Glossary → Pronunciation）**：
   - 把固定出現的醫師名、球星名、醫學縮寫一次建在 HeyGen `Brand Glossary → Pronunciation`，未來所有集數自動生效。
2. **單字局部替換（Pronunciation 工具）**：
   - 在腳本編輯器反白唸錯的字詞 → 點 `Pronunciation` → 輸入無破音爭議的同音字，或英文音節拼法（如 `a-eye`、`A-C-L`）。
   - *注意：單獨改只套用在該句該字，同一詞出現在別句不會連動，高頻詞請直接進 Brand Glossary。*
3. **終極語氣同步（Voice Mirroring 語音鏡像）**：
   - 改同音字仍不自然時，點該段腳本旁的 `...` → **`Mirror voice`**，直接對著麥克風唸一次（或上傳 5 秒原聲），系統會保留程皓醫師音色但完全照搬你的發音、重音與台灣口音斷句。
4. **中文口播必調設定**：
   - 優先切換至針對中／日／韓優化的 **Starfish** 語音引擎，並搭配 **Voice Doctor** 微調清晰度與口音。
   - **每 1–2 句切一個短 Scene**：調整語速或標點時常會牽動鄰近字讀音，每次修改後務必重聽該 Scene！

---

## 階段 3：Google AI Studio 高階模型自動聽審（Auditing Gate）

在按下 HeyGen 正式生成影片（扣點）前，將預聽／外部產出的語音檔連同 [`prompts/ai_studio_audio_qa_prompt.md`](../prompts/ai_studio_audio_qa_prompt.md) 上傳至網頁版 **Google AI Studio**（選用最高階多模態推理模型進行音訊審聽）：

1. 讓模型逐秒核對「**繁體原稿 vs. 實際聽到的每個字音**」，嚴格抓出任何破音、捲舌錯誤、年份讀錯、球星名漏字或機器感斷句。
2. 將發現的新易錯詞與有效修正法**立即追加寫回 `pronunciation/glossary.json`**，讓整個團隊與開源社群越積累越準確。

---

## 階段 4：避免「嘴巴動太誇張、不自然」的影像生成原則

實測發現：單張靜態照片（Photo Avatar）搭配高表現力模型時，AI 為了讓靜圖顯得「活著」，常會把張嘴幅度與頭部擺動做得太誇張。改善優先順序如下：

1. **首選（最自然）：用外部 100% 審聽過關的純音檔 + HeyGen Video Avatar（真實影片數位分身）**
   - 上傳自有音檔給 HeyGen 純做對嘴**不額外加收點數**，且發音 100% 照審聽結果走。
   - 使用程皓醫師 2 分鐘實拍白袍影片（例如三支 YouTube 實拍片或 `1Ey4ckhseK` 診間原片）訓練的 **Video Avatar**，嘴型幅度和眨眼習慣會高度貼近程皓醫師本人，絕不浮誇。
2. **次選（使用 Photo Avatar 時）**：
   - 務必將 Avatar 動作／表現力（Expressiveness / Motion）調降為 **Subtle / Low（低表現力）**，避免誇張開合嘴。
   - 上傳音檔前先用 FFmpeg 正規化音量至 `-16 LUFS`（過大爆音會誘發嘴型誇張張大）：
     ```bash
     ffmpeg -i voice_raw.mp3 -af "loudnorm=I=-16:TP=-1.5:LRA=11" voice_leveled.wav
     ```
3. **終極零誤差備案**：
   - 針對中英夾雜極密集或重要品牌集數，直接請醫師以手機＋領夾麥錄製 60 秒純音檔（或用已聽審通過的外部 TTS 音檔），上傳 HeyGen 純對嘴，即可同時達到「**發音 100% 正確 ＋ 零多扣點數 ＋ 嘴型最自然**」。
