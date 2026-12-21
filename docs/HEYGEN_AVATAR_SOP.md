# HeyGen 虛擬主播與親切自然表情調校 SOP（`hao_video` v2 標準）

本文件整合實戰驗證成果，教你如何在 **HeyGen Creator（Avatar 6 + Starfish）** 產出「**自然微笑、親切不嚴肅、半身小臉置中、嘴型克制自然、零發音誤讀**」的程皓醫師診間主播影片，並同時附帶**不續訂 HeyGen 的零月費替代方案**。

---

## 一、基準照片構圖黃金標準（參照 `Uf2xL9hfB04` 半身比例）

要讓生成結果親切自然、臉不會太大也不會偏邊，**底圖決定了 70% 的成敗**：
1. **比例**：直式 **`3:4`**（如 `1024×1365`），完美對應 `PresenterPiP`（`276×358`）。
2. **臉部大小與置中**：
   - 頭頂保留 **12–14%** 乾淨淺色診間牆面留白（避免切髮）。
   - 臉部水平絕對置中（`x = 50%`），臉部高度佔整張圖約 **26–32%**（不要過近大頭貼）。
   - 完整露出**雙肩、白袍領口、條紋襯衫 2–3 顆鈕扣與黑色 RØDE 無線領夾麥**，呈現專業穩重的醫師半身感。
3. **表情基線**：底圖本身須帶有**溫和自然微笑與明亮柔和眼神**（切勿拿嚴肅面無表情的證件照當底圖，否則 AI 很難憑空笑得自然）。

---

## 二、HeyGen AI Studio 親切語氣與自然微笑設定（核心秘訣）

### 1. 語氣親切調校（實測 3 組 HeyGen 引擎 A/B 聽審結論）
我們於 EP01 實測了 3 種免費試聽路徑（0 算圖點數），實聽結論如下：
- **首選冠軍：`Dr. Cheng Hao Clinic` ＋ `Starfish`（`Chinese` / `原始口音` / `1.0x`）**：100% 保留程皓醫師道地台灣口音、自然節奏與高發音準確度；**開場打招呼請使用驚嘆號 `！`（如 `大家好，我是運動醫學科程皓醫師！`）**，實測能徹底消除句點 `。` 偶發的尾音怪異上揚，讓語氣平順親切。
- **避坑 1（`Taiwanese Mandarin` 口音）**：HeyGen 切換 `Taiwanese Mandarin` 時會強制從 `Starfish` 跳成 `Mockingbird` 引擎，實測語速變慢（6.0s → 7.8s）且句間換氣聲過重，**不建議切換**。
- **避坑 2（`遞送 → 直接語音 Voice Director`）**：會強制切離 `Starfish` 改用 `HeyGen Voice` 並限定預設情緒晶片（如 `Warm`），雖語氣較輕快，但會微幅改變程皓醫師原聲線與台灣腔。
- **短句防降速原則**：單一 Scene 控制在 **1–2 句（35 字以內）**，避免 Starfish 長段降速斷續。

### 2. 臉部微表情設定（仿 `Uf2xL9hfB04` 親切自然微動作，絕不張大嘴！）
> **關鍵平衡**：過去選 `冷靜 (Calm)` 讓臉偏嚴肅；開啟 `更具表情的動作` 又會讓嘴巴開合太誇張。實測最像 `Uf2xL9hfB04` 的黃金配方如下：

- **動作引擎**：**`標準 (Avatar 6)`**（`快速 Beta = OFF`）
- **`更具表情的動作`（Expressive Motion）**：維持 **`OFF`**（鎖定自然克制的嘴型開合幅度）
- **分段客製動作提示詞（`進階設定 → 套用自訂動作`）**：
  - **Scene 1（開場打招呼／時事鉤子 — 最親切吸睛）**：
    > `Warm, genuinely smiling friendly doctor greeting the viewer with kind smiling eyes, gently lifted cheeks, natural welcoming 5-degree head tilts, soft reassuring nod, relaxed shoulders, and restrained realistic mouth opening.`
  - **Scene 2–end（專業醫學解說 — 仿 `Uf2xL9hfB04` 自然微表情）**：
    > `Approachable warm doctor maintaining a subtle gentle smile and friendly eye contact, lively natural 5-degree head tilts, subtle expressive eyebrow raises on key points, relaxed posture, natural blinks, and restrained realistic mouth opening.`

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
