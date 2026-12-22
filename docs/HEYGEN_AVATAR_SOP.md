# 醫師口播試片、版本核對與出片

從一段最不自然的 10–15 秒開始。把同一句的 HeyGen 原檔、接片後的主播影片與最後成片對齊。先聽聲音，再靜音看臉，最後正常播放。記下第一個出現異常的版本、秒數、對應的字。只有接片後才出現就先查轉場。只有成片才出現就先查音軌和裁切。原檔也出現才回到 HeyGen 測試。

專案不登入 HeyGen，也不自動建立分身或消耗點數。公開影片不代表取得分身或配音授權，請依 [NOTICE](../NOTICE.md) 確認本人和素材權利人的許可。試片、原始錄音與版本紀錄只保存在本機。請勿把登入資料、私有連結、患者畫面或音檔貼上 Issue。

## 1. 用同一句話定位問題

| 症狀 | 第一個測試 |
| --- | --- |
| 全程笑、牙齒不消失或嘴角拉寬 | 在 Avatar 6 純照片模式，單獨換成清晰、正面、雙唇放鬆輕合的照片。不要在說話過程強制閉嘴。 |
| 只有嘴在動、目光僵硬 | 固定圖片、音檔、引擎與動作強度，先清空 Custom Motion。另做同稿本人自然錄音，分開檢查語調。 |
| 歪頭、挑眉、點頭過於規律 | 檢查舊專案是否仍有全程重複動作指令。先用空白基準，只在需要的字句加入一次小動作。 |
| 收音後嘴仍動、每句重置 | 回放停頓和句尾前後，對照連續生成與分段生成。先改斷句，再測接點。交叉淡化可能使臉部重影。 |
| 每隔固定時間重複手勢 | 確認是否使用 Avatar III Lip sync 循環短底片，按實際底片長度查重播接點。 |

### 在 HeyGen 逐場確認

- **純照片**　從句間休息時選清晰一幀，保留雙肩和頭頂，不用已縮成小視窗、有字幕、說話中張口或露齒笑的截圖。若露齒過多，另試關閉 More expressive（若帳戶提供）。專案中的 fallbackPortraitSrc 只是沒有設定 videoSrc 時的畫面備援。
- **Avatar 6 Digital Twin**　優先取經許可的攝影機原檔。沒有乾淨連續鏡頭時，固定機位、至少 1080p、單人、正面柔光，錄 1–2 分鐘無剪接、無字幕的門診式解說。看鏡頭，保留自然停頓、眉眼與手勢，手不要遮住臉。另錄無背景音的人聲，依平台要求由本人完成授權。純照片的閉唇建議不應強套到動作錄影。
- **Avatar V**　只在支援的 Video Look 測試，核對選用的 Motion Reference。以相同視角和音檔比較不同動作片。若表現僵硬，再單獨測有自然抑揚的錄音或加強動作。引擎不同時獨立分組。
- **Avatar III Lip sync**　比對原底片與台詞的情緒，查重複動作。若原片只有 30 秒，口播超過 60 秒時回看約 30、60 秒附近。
- **語音**　先沿用既有聲音建立對照。AI Studio 的動作指令放 Custom Motion。不要把動作或其他引擎專屬的語氣標籤混入 Starfish 口播。開場若有「大家好」，可單獨試下方指令。

```text
On “大家好”, give a brief, gentle smile, then relax into an attentive expression.
```

## 2. 準備口播與對照表

需要 Node 20+，媒體檢查需在 PATH 找到 ffmpeg、ffprobe。以下都在專案根目錄執行。

```bash
npm ci
npm run prepare:tts -- ep02_ajay_mitchell_acl
npm run avatar:plan -- ep02_ajay_mitchell_acl
```

語意分組使用 episode.json 的每幕選填欄位 `ttsSegments`。下例為 EP02 的 injury_mechanism，三個畫面字幕保留原時間，配音只用一段。

```json
{
  "ttsSegments": [
    "打球高速切入急停的時候，如果腳步踩死、膝蓋突然往內塌下去又一扭，力量瞬間就會爆掉。"
  ]
}
```

除空白、重點標記及指定標點，文字與順序要和字幕相符。發音替換仍由 glossary.json 處理。未設欄位沿用每兩個字幕分組。長於 35 字會提醒試聽，句意優先。若腳本失敗不要使用舊稿。以新產生的 tts_scenes_heygen.md 試聽，請留意 EP02 原 04、05 段現在合併，後續索引提前一位。請按內容重新對齊實際音長，不要沿用段號直接換檔。

計畫在 `private_assets/qa/<episodeId>/plan.json`，重跑會刷新計畫並保留 settings.json。

| 試片 | 照片 | 自訂指令 |
| --- | --- | --- |
| A | 原圖 | 原指令 |
| B | 原圖 | 空白 |
| C | 自然閉唇照 | 空白 |
| D | 自然閉唇照 | 原指令 |

同一份匯出音檔、同一引擎、速度、畫面、動作強度及解析度。A/B、C/D 比提示詞，A/D、B/C 比照片。原指令若已空白，只比 B/C 即可。影片組 V1/V2 在模式支援時只換動作片。另比較 P1–P3 的 5.15、5.8、6.3 字/秒，不能把字/秒當成平台速度倍率。固定台詞，先確認讀音、語氣和停頓再決定語速。

## 3. 檢查試片，請本人盲評

將對齊同一起點的候選短片存放在 private_assets 下。下例的 trial.txt 只放實際台詞，不含時間碼或講者名稱。每次比較使用不同的 --out 目錄保存各組報告。

```bash
npm run avatar:inspect -- ep02_ajay_mitchell_acl --video private_assets/A.mp4 --sample-text private_assets/trial.txt --out private_assets/qa/A
```

單獨測試時使用檔案內嵌的聲音，以台詞字母與數字數除以包含停頓的片長，排除整集時長和字幕接點檢查。短片不帶台詞時不要據整集時間判定合格。

在本機瀏覽器開啟 [tools/avatar-review.html](../tools/avatar-review.html)，選 2–4 支影片。頁面以匿名代號重新隨機排列，與原試片組名無關。可並排、交換主評、靜音、半速、按 1/30 秒移動和重播接點。時間定位不保證逐幀精準。評相似度、眼神、嘴型、頭動、表情、接點與語音，註記時刻，再揭曉檔名。若差異很小，重跑最有差異的兩組，避免把隨機變化當成改善。

關閉前匯出 JSON 到 private_assets。預設不含檔名，備註仍可能有個資。要保留結果對應時選擇匯出檔名對照表並只保留於本機。

## 4. 登記整集主播成品

將選定的整集 MP4 放在 `public/episodes/<episodeId>/dr_hao_<唯一版本>.mp4`，確認 episode.json 的 presenter.videoSrc 指到它（路徑不含 public/）。若設定 audioSrc，外部旁白會取代影片內嵌音軌。字幕檔和影片都須人工核對，程式不會重新生成影片。

編輯本機 `private_assets/qa/<episodeId>/settings.json`。以下為格式示例，請換成真實版本。除兩個可省略的本機素材路徑與可留空的 prompt，其餘欄位須填寫。runId 使用英數、底線、連字號，開頭為英數。lookType 填 photo 或 video。

```json
{
  "runId": "ep02-B-01",
  "engine": "Avatar 6 Turbo",
  "lookType": "photo",
  "look": "clinic-01",
  "motionStyle": "natural",
  "voice": "Starfish 1.0x",
  "prompt": "",
  "audio": "take-01",
  "reference": "photo-01",
  "audioFile": "",
  "referenceFile": ""
}
```

有原始素材時建議填入 audioFile、referenceFile，路徑自 public/、private_assets/ 或 raw_footage/ 開始。每次輸出新版本換 runId，不覆蓋舊紀錄。

```bash
npm run avatar:record -- ep02_ajay_mitchell_acl
npm run avatar:verify -- ep02_ajay_mitchell_acl
npm run avatar:inspect -- ep02_ajay_mitchell_acl --strict
npm run validate:media -- ep02_ajay_mitchell_acl
npm run build:verified -- ep02_ajay_mitchell_acl
```

- **record / verify**　核對已準備的 TTS 與分鏡、字典、設定、主播檔、選填的參考音訊與圖像或影片。紀錄在 runs/。不因 generatedAt 改變而失效。它能發現同名檔案被替換，無法代替操作者確認最初選取的檔案確實對應後台設定。
- **inspect**　報告在 `private_assets/qa/<episodeId>.presenter.json`。超過 450 ms 時長落差或 80 ms 音畫串流起點偏差提示人工檢查。偵測低於 −40 dB 且至少 250 ms 的停頓，列出字幕和可推算段落交界前後 0.5 秒。使用外部旁白時獨立從零播放，不能直接比較串流時間戳。整集估速用畫面字幕除以主片長，年份、英文和字典替換可能造成差異。
- **嘴部觀察**　可在 inspect 後加 `--mouth-roi 420,380,160,80`，請依實際編碼影像調整左上 x、y、寬、高。採每秒 10 格比較靜音時固定區域的亮度變化，找出值得回看的秒數。頭動、壓縮與光線都可能提高數值。無人臉追蹤，也不自動判定嘴型準確度。
- **出片**　一般 build:ep 保留原審閱版合成模式，已登記時驗證最新選擇，未登記會提醒。build:verified 使用正式合成模式，要求已登記整集 MP4，且嚴格檢查通過。兩者沿用同一輸出檔名，請先保存要比較的舊版。validate 只做靜態檢查，validate:media 要求配置的影片存在。沒有正式素材時可跑 npm test、npm run validate、npm run typecheck 與 npm run build:bundle。
- **人工確認**　EP01 看 51.2 秒，EP02 看開場約 3 秒、24.3、27.2、67.3 秒附近。這些來自舊版字幕或歷史接片紀錄，請以新音檔實際時間為準。

[官方 Avatar 6](https://help.heygen.com/en/articles/18491569-how-to-use-avatar-6-vi-in-heygen) · [聲音和照片 FAQ](https://help.heygen.com/en/articles/15544929-avatar-voice-faq-troubleshooting-best-practices-and-credits) · [Digital Twin 攝影指南](https://help.heygen.com/en/articles/18966997-create-your-best-digital-twin-avatar-6-filming-guide-tips) · [Avatar V 參考資料](https://help.heygen.com/en/articles/14602997-how-to-get-the-best-results-with-avatar-v-in-heygen)
