# 《球星急診室》四大運動可重複套用傷病模板庫（共 15 套）

> 涵蓋 **籃球、棒球、網球（含匹克球）、羽球** 90% 以上高流量球星傷病與門診常見問題。每套皆採用最新 **v3 高留存短影音架構**（前 3–5 秒上下分割鉤子開場 → +32% 放大 3D 解剖與受傷力學標註 → 典型警訊卡 → 保守／注射／手術分階卡 → 復健數據公式卡 → 片尾互動提問卡）。

---

## 一、既有完整集數模板（3 套，可直接複製套用）

| 集數 | 傷病主題 | 跨運動共用 | 路徑 |
| :--- | :--- | :--- | :--- |
| EP01 | 半月板撕裂（Meniscus Tear） | 籃・羽・網・匹 | `episodes/ep01_meniscus_tear/episode.json` |
| EP02 | 前十字＋內側副韌帶撕裂（ACL + MCL） | 籃・羽 | `episodes/ep02_ajay_mitchell_acl/episode.json` |
| ER01 | 胸大肌肌腱斷裂（Pectoralis Major Tear） | 籃・重訓 | `public/episodes/er01_pec_tear/`（胸大肌解剖＋斷裂雙圖） |

---

## 二、12 套全新預製可複用傷病模板（`templates/injuries/`）

| 編號 | 模板代號 | 傷病名稱 | 跨運動共用 | 一鍵開新集指令 |
| :---: | :--- | :--- | :--- | :--- |
| 01 | `01_patellar_tendinopathy` | 髕骨肌腱炎（跳躍膝） | 籃球・羽球・排球 | `npm run new:from-template -- 01_patellar_tendinopathy <新集數ID>` |
| 02 | `02_lateral_ankle_sprain` | 外踝韌帶扭傷（翻腳踝） | 籃球・羽球・網球 | `npm run new:from-template -- 02_lateral_ankle_sprain <新集數ID>` |
| 03 | `03_achilles_tendon` | 阿基里斯腱斷裂／肌腱炎 | 籃球・羽球・網球 | `npm run new:from-template -- 03_achilles_tendon <新集數ID>` |
| 04 | `04_hamstring_strain` | 膕繩肌／大腿後側拉傷 | 籃球・棒球・網球・跑步 | `npm run new:from-template -- 04_hamstring_strain <新集數ID>` |
| 05 | `05_elbow_ucl_tear` | 手肘尺側副韌帶撕裂（Tommy John） | 棒球投手・標槍 | `npm run new:from-template -- 05_elbow_ucl_tear <新集數ID>` |
| 06 | `06_rotator_cuff` | 肩膀旋轉肌袖撕裂／夾擠 | 棒球・羽球・網球・排球 | `npm run new:from-template -- 06_rotator_cuff <新集數ID>` |
| 07 | `07_shoulder_slap_tear` | 肩關節上唇撕裂（SLAP Tear） | 棒球・羽球・網球・重訓 | `npm run new:from-template -- 07_shoulder_slap_tear <新集數ID>` |
| 08 | `08_oblique_strain` | 腹斜肌／核心側腹拉傷 | 棒球・網球・高爾夫 | `npm run new:from-template -- 08_oblique_strain <新集數ID>` |
| 09 | `09_tennis_elbow` | 網球肘（肱骨外上髁炎） | 網球・羽球・匹克球・日常 | `npm run new:from-template -- 09_tennis_elbow <新集數ID>` |
| 10 | `10_wrist_tfcc_tear` | 手腕三角纖維軟骨損傷（TFCC） | 網球・羽球・匹克球・棒球 | `npm run new:from-template -- 10_wrist_tfcc_tear <新集數ID>` |
| 11 | `11_tennis_leg_calf` | 網球腿（小腿內側腓腸肌拉傷） | 網球・羽球・籃球・跑步 | `npm run new:from-template -- 11_tennis_leg_calf <新集數ID>` |
| 12 | `12_plantar_fasciitis` | 足底筋膜炎 | 羽球・籃球・跑步・久站 | `npm run new:from-template -- 12_plantar_fasciitis <新集數ID>` |

---

## 三、5 分鐘產出新一集流程

1. **一鍵建立新集數**：執行 `npm run new:from-template -- <模板代號> <新集數ID>`（例如 `npm run new:from-template -- 01_patellar_tendinopathy er02_star_jumper_knee`）。
2. **替換 2 個項目**：把 Wikimedia Commons CC 授權球星照放進 `public/episodes/<新集數ID>/`、將程皓醫師 AI／真人母檔放入並對齊時間軸。
3. **驗證與出片**：執行 `npm run prepare:tts -- <新集數ID>`、`npm run validate` 與 Remotion 算圖＋`-14 LUFS` 母帶即可直接上架 YouTube Shorts / IG Reels！

---

## 四、高留存爆款開場與轉化性解析標準（以後每集預設比照辦理）

1. **前 3 秒上下分割爆款鉤子（`presenter.hookIntro`）**：
   - **上方滿寬視覺（`topVideoSrc` / `topImageSrc`）**：若節錄球賽撞擊畫面，務必 **100% 靜音（`-an`）**、僅取 **1.5～3 秒慢動作或定格**、**中央放大裁掉所有轉播台 Logo 與計分板**。
   - **醫療轉化性加工**：在撞擊點疊加動態紅圈（`impactCircle: { xPct, yPct, radiusPx, label }`）與右上角 3D 解剖小窗（`miniAnatomyPipSrc`、`miniAnatomyPipLabel`），讓觀眾即使**關靜音滑過也能 1 秒看懂**。
   - **鉤子大字（`hookHeadline` + `hookSublineGold`）**：第 0 秒直接丟出衝突疑問或球星痛點（例如「膝蓋頂這一下有多痛？／東契奇吃雞腿瞬間解密！」），醫師在下半部大畫面直視鏡頭開場，3～4 秒後平滑縮小進子母畫面。
2. **簡報視覺化元件**：
   - **第 1 頁極簡大字模式**：`CaseSpotlightCard` 在 `caseSubtitle` 為空且 `facts: []` 時自動放大置中顯示大字膠囊與主標題（例：`吃雞腿！`＋`股四頭肌挫傷！`）。
   - **統計數據視覺條狀圖（`stage.type = "stats_chart"`）**：使用 `StatsChartCard` 以動態成長長條圖＋圖示取代純文字條列，讓缺席場數與復原週期一目了然。
3. **腳本節奏**：
   - 語速目標約 **每秒 6.0～6.3 字**（緊湊不拖沓）；每集至少埋入 1 句畫面感強的醫學金句與 1 題結尾互動提問。
   - 注意：本公開倉庫不納入任何轉播影音或未授權球星素材，個人剪輯之賽事片段僅供本機處理與衛教評論評估，請留意各平台上架規範。
