# 程皓醫師｜短影音發文台

直接開啟 [index.html](index.html)。請將 publish 資料夾一起下載，或使用已內嵌素材的 DrHao-Studio.html。各集的影片、草稿和收據留在本機，請勿把尚未公開的素材或金鑰放到公開專案。

## 初次設定

1. [YouTube 橫幅](YouTube.jpg) 為 2560 × 1440，[Facebook 粉專封面](Facebook.jpg) 為 1640 × 720。兩者共用中央識別。上傳前在手機預覽確認人像圈和介面未遮住標題。IG、TikTok 可沿用白袍頭像。
2. [官網預覽分支](https://github.com/david020223-alt/DoctorHao_WebData/tree/preview/media-studio-20261223/website) 包含影音入口、文章與播放器。整合、建置、確認正式網址可用後，再貼下面的首頁連結。各平台如有第二個連結欄位，填入 [程皓醫師 Facebook 粉專](https://www.facebook.com/profile.php?id=100090796624852)。
3. 沒有可點連結欄位時，在簡介或片尾保留「drhaohao.com → 衛教影音｜FB 搜尋 程皓醫師 好動人生」。UTM 只是來源標記，追蹤轉換須另有分析工具。

| 平台 | 帳號首頁的固定網址 | 上片與導流 |
|---|---|---|
| Facebook Reels | https://drhaohao.com/videos/?utm_source=facebook&utm_medium=social&utm_campaign=video_hub&utm_content=profile | 以粉專身分上傳，首則留言再放本集官網連結，檢查是否能點。 |
| Instagram Reels | https://drhaohao.com/videos/?utm_source=instagram&utm_medium=social&utm_campaign=video_hub&utm_content=profile | 使用直式封面，調整格線裁切。分享限動時加入當集連結貼紙。若另發 FB，關閉同步分享。 |
| YouTube Shorts | https://drhaohao.com/videos/?utm_source=youtube&utm_medium=social&utm_campaign=video_hub&utm_content=profile | 在手機 YouTube App 取片頭影格。說明與留言的網址不能直接點，口播請指向頻道首頁。 |
| Threads | https://drhaohao.com/videos/?utm_source=threads&utm_medium=social&utm_campaign=video_hub&utm_content=profile | 確認已切到 @drchenghao，保留當集圖文與粉專網址。若 IG 已同步就不要重發。 |
| TikTok | https://drhaohao.com/videos/?utm_source=tiktok&utm_medium=social&utm_campaign=video_hub&utm_content=profile | 發布前選取片頭影格，依帳號可用欄位設定網站，無欄位則用搜尋提示。 |

## 每一集

1. 匯入既有 episode.json，或按「新增一集」。先核對球隊公告與研究，補上摘要、行動建議、圖文、參考資料與素材授權。新集數會清空範例的圖表。若有 AI 主播或合成影像，請同步修改揭露文字與平台設定。照片授權需要作者、原始網址、授權版本和改作說明時，請寫在素材來源欄。
2. 下載工作草稿備份。發文台沒有雲端自動儲存。匯出直式封面與片尾，EP03 另備 [插畫版封面](EP03.jpg)。片尾口播可說「這集的研究和復健重點，我整理在官網。點首頁連結，也可以追蹤我的 Facebook 粉專。」
3. EP01 與 EP02 請用 `npm run build:ep -- --verified 集數資料夾名稱` 執行正式合成並保留原有的主播驗證。一般建置會產生 review 檔。以正式版成片搭配封面與片尾。以下指令在 hao_video 根目錄用 Node 22.24 或更新版執行，需 FFmpeg 與 FFprobe。已經有片頭片尾可跳過合成。合成會增加 2.4 秒，外掛字幕需後移 0.4 秒。已燒錄的字幕會跟著原片移動。

```sh
npm run media -- compose master.mp4 front.jpg end.jpg ready.mp4
node --test publish/release.test.mjs
```

4. 在發文台選擇 ready.mp4，完整看片、核對授權並勾選審閱。先匯出一次資料，下載後以下簡稱 episode.release.json。用 YouTube 不公開列出模式上傳，允許嵌入並確認影片可播放。取得連結後貼回 YouTube 欄位，重新勾選檢核並匯出。測試用的私人影片通常無法供一般訪客觀看。
5. 切換至 DoctorHao_WebData/website，以實際路徑取代 JSON 路徑。EP03 範例已存在，更新時加 --update。首次新增其他文章時拿掉 --update。一般建置不輸出草稿。

```sh
npm run media:import -- episode.release.json --update
npm run dev
```

檢查 /videos/、/articles/該集網址代稱/、引用、手機播放和粉專。確認可以公開後才執行下列命令。--approved 是出版決定，會寫入正式建置內容。指令本身不部署。

```sh
npm run media:import -- episode.release.json --update --approved
npm run check
npm run build
```

6. 照官網既有部署方式上線。先確認未登入的手機可開啟官網、播放及跳轉粉專，再將 YouTube 影片改為公開。依序發布其他四平台，或用下方選配工具。貼回各平台的永久網址，下載更新的工作草稿與上架紀錄。發布後隔天及第七天，比較各平台觀看、分享、收藏、官網來源與粉專新增追蹤。各平台計數定義不同，建議比較同平台前幾集。

## 選配代發

可用原生平台手動上傳。若要使用 Upload-Post API，先到該服務連接帳號，在本機環境變數設定 UPLOAD_POST_PROFILE 和 UPLOAD_POST_API_KEY。不要把金鑰寫入本檔、JSON 或指令列。先用 plan 核對帳號、導流和文案，這一步沒有網路請求。

```sh
npm run media -- plan episode.release.json
```

**send 會真實送出影片與文案到第三方。** 格式為 `npm run media -- send episode.release.json ready.mp4 平台 帳號代稱 AI標示`。帳號代稱必須和環境變數相同。最後一個參數依內容填 true 或 false。YouTube 限不公開列出，其他四者會對外發布。第一次選 youtube 時，YouTube 欄位與上架紀錄須為空。上傳後請依第 4–6 步回填並更新網站。其餘平台可選 facebook、instagram、tiktok 或 threads，一次一個，須重新匯出已勾選導流實測的資料。請在後台確認成片與 AI 標示。

每次送出會在 .media-receipts 建立本機收據，用 `npm run media -- status 請求編號` 查狀態。請求受理後還要確認實際發布結果。若中斷，先查後台與收據，確認完全沒有成功才移走該筆收據。請在同一部電腦的同一份專案操作，避免跨裝置重送。此檢查僅核對檔名和大小，送出前仍應核對內容。

[YouTube 連結規則](https://support.google.com/youtube/answer/13748639) · [Shorts 選擇封面](https://support.google.com/youtube/answer/10343433) · [頻道橫幅](https://support.google.com/youtube/answer/10456525) · [Upload-Post 介面](https://docs.upload-post.com/api/upload-video/)
