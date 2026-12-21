# 音訊先行 × AI 聽審發音校正管線（Pronunciation QA Pipeline）

本專案採用「**先生成純語音 → Google AI Studio 高階模型逐字聽審 → 更新發音資料庫 → 確認零誤讀後才算程皓醫師影片**」的四階段流程，優先發現發音與斷句問題。聽審通過後仍需檢查動態表情。使用外部聽審服務前請確認有相應素材授權，或在本機自行審聽。

```mermaid
flowchart TD
    A["1. episode.json (繁體字幕定稿)"] --> B["npm run prepare:tts<br/>套用 pronunciation/glossary.json<br/>轉簡體配音稿＋中文年份＋拆 1~2 句短 Scene"]
    B --> C["2. HeyGen 語音前製 (零影片算圖扣點)<br/>套用 Brand Glossary + Starfish 引擎 + Voice Doctor<br/>逐 Scene 試聽 / 導出純音檔"]
    C --> D["3. 網頁版 Google AI Studio 聽審<br/>上傳音檔 + 繁體原稿 + 易錯字清單<br/>使用高階多模態模型逐秒抓錯音"]
    D -->|發現讀錯／怪腔| E["修正方式（快→準）：<br/>① Pronunciation 同音替換<br/>② Brand Glossary 全域鎖定<br/>③ Voice Mirroring 語音鏡像<br/>並回寫 pronunciation/glossary.json"]
    E --> C
    D -->|100% 零誤讀通過| F["4. 正式算圖程皓醫師診間講話影像<br/>(按 Look 與引擎分開試片)"]
    F --> G["Remotion 零閃爍 Shorts 安全區合成<br/>(1080×1920 繁體字幕 + 解剖圖 + Google Flow B-Roll)"]
```

---

## 階段 1：自動套用發音資料庫並拆短 Scene

每集寫完繁體 `episode.json` 後，先執行內建前置腳本：

```bash
npm run prepare:tts -- ep02_ajay_mitchell_acl
```

腳本會自動讀取 [`pronunciation/glossary.json`](../pronunciation/glossary.json) 並產出：
- `episodes/<ep>/tts_scenes_heygen.md`：優先採用 ttsSegments，未設定則沿用每兩個字幕分組，已自動將：
  - 阿拉伯年份（如 `2026–27 賽季`）轉成 **`二零二六到二零二七赛季`**
  - 易誤讀繁體字形（如 `韌帶`、`內側支撐`、`腳步`、`第一階段`、`消腫`、`強勢`、`診斷`）轉成標準簡體配音字形（**Remotion 畫面字幕仍維持 100% 繁體**）
  - 依辭典將 `ACL`、`MCL` 轉成中文，`PRP` 使用分開發音

---

## 階段 2：HeyGen 內建 3 招發音校正（先確認帳戶設定）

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

## 階段 4　從音檔轉到人像

請接續[試片與版本核對](HEYGEN_AVATAR_SOP.md)。用同一份已審定的錄音，先以短片比較，保留原始與接片後輸出。聲音響度、每秒字數與語調分別評估。響度正規化不能保證嘴型自然，平台模式與扣點請看當前帳戶顯示。
