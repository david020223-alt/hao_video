# 《球星急診室》固定製作與剪輯準則（ER05+ 全面套用）

本文件整理程皓醫師在 ER01–ER04 實戰後定案的畫面、字幕、節奏與 HeyGen 模板規範，後續所有集數（包含 Jimmy Butler、Moses Moody 等）一律自動遵循：

## 1. 字幕與標題排版原則
- **克制使用黃字強調**：每句字幕原則上只強調 **1 個最核心的關鍵詞**（2–6 字），不要整句半數以上都標黃，也不要刻意加入多餘空白或無意義換行留白。
- **標題俐落**：開場與主標維持 1–2 行高反差字級，重點聚焦在單一懸念或核心傷勢名詞。

## 2. 開場前 6 秒節奏與停頓控制
- **鉤子接自介停頓壓在 0.35–0.45 秒內**：在 HeyGen 單場景腳本中，**第一句鉤子與第二句自我介紹之間不要留空行**（空行會讓 HeyGen 產生 1.2–1.3 秒過長停頓），改以單純句號／問號自然換氣即可。
- **開場動態公式**：上 60% 靜音慢動作賽場片段（零電視台標／計分板）＋右下角 `406×504` 醫師角窗（講完「我是運動醫學科程皓醫師」同步縮小進 PiP）＋右上角 3D 傷勢小圖。
- **移動肢體改用指標拉線**：肢體在移動中的片段，一律使用 `impactCircle.style: 'pointer'`（紅色白邊標籤＋斜線指向傷處），不使用固定圓圈以免視覺偏移。

## 3. 球員數據呈現規範
- **球員個人數據一律用「超大數字 KPI 卡片（`variant: 'kpi'`）」，不用橫條圖**：例如復出天數、場均得分、三分命中率等，直接呈現超大高對比數字＋簡短標籤，視覺一眼看懂、不造成長條比例誤解。
- **橫條圖（`variant: 'bars'`）僅用於**：具有「時間長短比較」的統計研究，或「由淺入深四階段復健階梯」（4 條以上自動啟用緊湊間距）。

## 4. 程皓醫師專屬 HeyGen 模板與後製規格
- **音色**：`Dr. Cheng Hao Studio v2`（`Chinese`、`Speed: 1.2`）；英文縮寫一律加連字號（`N-B-A`、`D-V`、`A-C-L`），數字轉中文大寫，音訊後製套用微調廣播暖度 EQ 與 `-14.0 LUFS` 響度標準化。
- **人像與表情／手勢情緒分級**：
  - 固定使用 `Hao` 閉唇基準 Look ＋ `Avatar 6` 標準版 ＋ `更具表情的動作` **關閉**。
  - **嚴肅傷病消息（如球星剛受傷、韌帶／肌腱斷裂）**：**開場先不笑（保持專注、關切、沉穩表情）**，雙手全程放鬆不提前舉起，直到**唸到「程皓醫師」時才自然帶出微笑，並以左手單手輕放胸口一次（不拍兩下）**，隨即放下。
    - Custom Motion Prompt：`Calm, empathetic medical doctor speaking naturally to camera with subtle small mouth movement; start with a serious, concerned, neutral expression with no smile and keep both hands resting completely down in lap during the entire opening hook until saying "程皓医师"; ONLY when saying "程皓医师", transition into a warm gentle smile and briefly rest only the left hand lightly over the chest once without tapping, then immediately lower both hands back down relaxed.`
  - **勵志回歸／一般衛教消息**：自然親切開場，雙手先放鬆，同樣**等到唸到「程皓醫師」時才以左手單手輕放胸口一次（不拍兩下）**。
- **臉部陰影柔光補亮**：後製固定套用暗部柔化曲線（`curves=master='0/0 0.16/0.24 0.48/0.54 0.84/0.87 1/1',eq=contrast=0.95:brightness=0.02:saturation=1.03`），柔和眼下與下顎陰影且保留白袍細節。
