# HeyGen 虛擬主播與台灣口音聲音複製 SOP

本指南說明如何利用既有的醫師實拍衛教影片素材，建立高品質的 **數位分身（Digital Twin）虛擬主播** 與 **自然台灣口音聲音模型**，並無縫匯入 `hao_video` 的右下角 PiP（畫中畫）槽位。

---

## 一、 訓練素材準備（以程皓醫師實拍影片為例）

建議從清晰的正面棚拍、佩戴領夾麥克風（如 RODE 無線麥）的白袍衛教片中，挑選 **2～3 分鐘** 最穩定的片段：

1. **影像條件**：
   - 正面半身構圖、光線均勻、白袍領口與背景乾淨不晃動。
   - 裁切掉過場 B-roll 與全螢幕字卡，只保留連續講話的畫面，並保留 2–3 秒自然微笑與閉嘴停頓（供 HeyGen 學習靜止姿態）。
   - 解析度建議 1080p、25/30fps、H.264 MP4。
2. **純人聲訓練音檔（給聲音複製用）**：
   - 使用 FFmpeg 擷取高音質單聲道人聲（無背景音樂）：
     ```bash
     ffmpeg -i raw_doctor_clip.mp4 -vn -ac 1 -ar 48000 -c:a pcm_s16le doctor_voice_clean.wav
     ```
   - 若原始影片含背景音樂，先以人聲分離工具去背景音樂後再上傳訓練。

---

## 二、 推薦工具組合（品質 × 台灣口音最佳化）

| 階段 | 推薦工具 | 說明 |
| :--- | :--- | :--- |
| **1. 聲音複製與配音** | **ElevenLabs**（最高擬真度）或 **Fish Audio**（台灣中文腔調極自然、性價比高） | 匯入 `episodes/<ep>/narration_script.md` 的口播稿產出 `narration.mp3`。若想一站式省事，也可直接使用 HeyGen 內建聲音複製。 |
| **2. 虛擬主播對嘴生成** | **HeyGen（Avatar IV / Custom Digital Twin）** | 建立「程皓醫師白袍專屬分身」，上傳上述配音檔（Audio-driven 模式）或直接貼上繁體中文腳本，輸出 `1080p` 乾淨主播影片 `dr_hao_presenter.mp4`。 |
| **3. 醫療專有名詞發音校正** | 腳本前處理 | 英文縮寫與球星姓名建議加空格或音譯微調（例如：`A C L`、`M C L`、`A-J 米契爾`），避免連讀糊掉。 |

---

## 三、 一鍵整合進 `hao_video`（Remotion）

1. 將 HeyGen 產出的主播影片放到對應集數的靜態素材資料夾：
   ```text
   public/episodes/ep02_ajay_mitchell_acl/dr_hao_presenter.mp4
   ```
2. 打開 `episodes/ep02_ajay_mitchell_acl/episode.json`，更新 `presenter` 欄位：
   ```json
   "presenter": {
     "nameBadge": "程皓醫師 | 運動醫學",
     "videoSrc": "episodes/ep02_ajay_mitchell_acl/dr_hao_presenter.mp4",
     "audioSrc": "",
     "audioVolume": 1
   }
   ```
   > **提示**：若 `dr_hao_presenter.mp4` 本身已包含最終語音，將 `audioSrc` 留空即可（Remotion 的 `<OffthreadVideo>` 會自動播放主播音軌）；若希望獨立混音或加背景輕音樂，則把獨立旁白路徑填在 `audioSrc`。
3. 依據實際配音的段落秒數，微調 `episode.json` 中各 `scenes[i].durationSec` 與 `subtitles` 時間戳，即可執行：
   ```bash
   npm run render:ep02
   ```

---

## 四、 替代方案與開源擴充

- **實拍混合模式**：若醫師有時間親自口播，直接把手機/相機直錄的 60 秒口播放進 `presenter.videoSrc`，無須任何改動即可套用整套專業簡報動畫與字幕。
- **其他雲端對嘴備案**：Kling AI Avatar、OmniHuman、Hedra 產出的 MP4 皆可直接透過同一個 `presenter.videoSrc` 欄位接入。
