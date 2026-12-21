# `hao_video` 黃金標準規範（Anchor：`Uf2xL9hfB04`）

> **本文件為所有未來集數（EP03+）的唯一黃金基準（Golden Standard）**。
> 參考母片：[`https://www.youtube.com/shorts/Uf2xL9hfB04`](https://www.youtube.com/shorts/Uf2xL9hfB04)
> 參考人像截圖：[golden_standard_uf2x_pip.png](references/golden_standard_uf2x_pip.png) / [golden_standard_uf2x_hd_crop.jpg](references/golden_standard_uf2x_hd_crop.jpg)

---

## 一、人像表情、儀態與構圖黃金標準（專業穩重、絕不誇張搖頭）

| 檢核項目 | 黃金標準（`Uf2xL9hfB04` 基準） | 嚴格禁止（已驗證踩坑） |
| :--- | :--- | :--- |
| **臉部表情** | **專業、沉穩、帶一絲自然克制微笑即可** | 禁止過度豐富表情、禁止誇張挑眉、禁止露齒大笑 |
| **頭部姿態** | **頭部平穩端正，僅極微幅自然呼吸感** | **禁止頭一直左右扭動／晃動**（不可寫 `head tilts` / `lively`） |
| **口型幅度** | 嘴型小而自然、符合台灣日常門診口語 | 禁止誇張張大嘴或舞台劇式咬字 |
| **半身比例** | 頭像居中、臉部適中、完整露出白袍雙肩＋3 顆襯衫鈕扣＋黑色 RØDE 領夾麥 | 禁止大頭貼過近裁切或偏邊 |
| **最穩生成方式** | ① **實拍診間影片／Instant Video Avatar**（如 `dr_hao_clinic_clean_30s.mp4`）或 HeyGen **`對嘴同步（Lip-Sync Only）`** 模式<br>② 若用 Photo Avatar：底圖必須是**閉口柔和輕微笑**，且設定 **`標準 (Avatar 6)` ＋ `更具表情的動作 = OFF` ＋ 表達 `冷靜`/`真誠`** | 禁止把露齒大笑底圖搭配 `5-degree head tilts` / `eyebrow raises` / `expressive` 提示詞 |

### 鎖定版 HeyGen 客製動作提示詞（若使用 Photo Avatar 時唯一允許寫法）
```text
Composed, professional Taiwanese doctor speaking calmly with a very subtle relaxed closed-lip smile, steady stable head posture with minimal movement, natural blinks, and restrained realistic mouth opening.
```
> **紅線禁用詞（絕對不可出現在任何動作提示詞中）**：`head tilts`、`eyebrow raises`、`lively`、`expressive`、`grin`、`nods`、`lifted cheeks`、`animated`。

---

## 二、語速、語氣與防過度咬字黃金標準（實測 `Uf2xL9hfB04` 數據）

針對 `raw_footage/ep01_template_Uf2xL9hfB04.mp4` 實測拆解之精確聲學數據：
- **實測語速基準**：有效口播 `61.8 秒` / `318 字` = **`5.15 字／秒（CPS）`**
- **黃金語速安全區間**：**`4.6 – 5.5 字／秒`**（最低警戒線 **`3.8 字／秒`**）
- **語氣節奏特徵**：
  1. **從頭到尾維持一致、平穩、專業的門診說明節奏**，結尾收束同樣冷靜俐落，不刻意放慢、不加重重音。
  2. **標點鐵則（關鍵根治！）**：`Uf2xL9hfB04` 全片幾乎不使用驚嘆號 `！`，句尾統一使用平順句號 `。` 與逗號 `，`（僅疑問句用 `？`）。實測在 HeyGen Starfish 單一 Scene 堆疊多個 `！` 會導致引擎自動降速至 `3.4 字／秒` 並出現「最後幾句過度強調、逐字重讀」的嚴重人工感。

---

## 三、已落地的自動化防呆機制（0 點數把關）

1. **`scripts/prepare-tts.mjs` 自動平順化標點**：
   - 產生 HeyGen 配音稿時，自動將句中／句尾戲劇性驚嘆號 `！` 轉為平順句號 `。`（螢幕上呈現的繁體字幕維持原標點不變），徹底杜絕 Starfish 過度強調與拖拍。
2. **`scripts/validate-episode.mjs` 自動語速監控**：
   - 每次驗證自動計算每一幕口播的 `字／秒（CPS）`，與黃金標準 `5.15 字／秒` 比對；凡低於 **`3.8 字／秒`**（語速過慢／過度咬字）立即報警，避免把異常段落帶進正式算圖。
3. **點數保護鐵則**：
   - 任何新集數皆嚴格遵守「**先免費試聽並量測每幕字／秒 → 達標 `4.5–5.5 字／秒` 且零過度咬字 → 確認用 Video Avatar 或穩重冷靜設定 → 最後才送出算圖**」，絕不重複試錯浪費點數。
