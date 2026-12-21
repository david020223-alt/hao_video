# Google Flow（Omni 1.2 Flash / Veo）運動與衛教情境 B-Roll 提示詞範本

本專案的 `VideoStageCard` 採用 **16:9 寬螢幕比例**，並自動搭配乾淨簡潔之醫學衛教動作示意標註（不顯示雜亂浮水印）。

## 醫療與著作權安全規範
- **匿名人物**：必須使用 `anonymous athletic player`，嚴禁在提示詞中要求生成特定真實 NBA 球星臉孔或真實球隊球衣／Logo。
- **純色無標服裝**：指定 `plain dark navy sleeveless practice jersey (no logos, no numbers)` 與 `plain gray tank top`，讓整體色調與深藍金模板完美融合。
- **統一場景光線**：室內木質籃球場（`clean indoor hardwood basketball gym with neutral matte gray walls`），畫面乾淨、不雜亂。
- **非血腥動作**：只展示運動生物力學（急停、切入、起跳落地、復健訓練），不生成誇張骨折或痛苦倒地特寫。

## 範本 A：動作受傷機制 B-Roll（16:9，6–8 秒）

```text
Cinematic sports-medicine educational footage in a brightly lit, clean indoor hardwood basketball gym with neutral matte gray walls and empty background, 16:9 widescreen. An anonymous athletic [SPORT POSITION, e.g. basketball guard] wearing a plain dark navy sleeveless practice jersey (no logos, no numbers) performs [ACTION, e.g. a fast drive into the paint and sharp deceleration cut on the left leg] against an anonymous defender in a plain light gray tank top. Smooth medium-wide side-angle tracking shot slowing smoothly to subtle slow motion at the moment of deceleration and pivot. Natural overhead gym lighting, realistic sports documentary texture, non-graphic, no gore, no text, no logos, no watermarks.
```

## 範本 B：重返賽場標準 One-Motion 跳投 B-Roll（`Omni 1.2 Flash` 實戰驗證黃金範本，16:9，8 秒）

> **關鍵成功秘訣（對標 `HW1hLBWB7pY`）**：
> 1. **籃框置於畫面左上角框外（off-frame）**：避免 AI 硬塞近距離籃框造成拋物線與籃網變形，完整展現全身從足底發力到壓腕的生物力學！
> 2. **指定 One-Motion 流暢連貫起跳**：屈髖屈膝沉球 → 下肢發力一氣呵成無停頓 → 90° 夾肘高點壓腕 → 平穩落地定格；**嚴禁寫入真實球星姓名**（避免觸發名人過濾退單），**嚴禁看向鏡頭或對鏡頭微笑**。

```text
Realistic handheld sports training documentary footage in a bright, sunlit modern indoor basketball training gym with pale polished hardwood floor, high windows pouring soft natural daylight, and clean white walls with softly blurred empty background court. Medium-wide full-body side-45-degree angle capturing an anonymous lean athletic East Asian or mixed-race male basketball guard head-to-sneakers on the right-center of the frame, wearing a plain unbranded white sleeveless athletic training top, plain sage-gray athletic shorts over white three-quarter compression tights, and clean low-top basketball shoes (strictly zero logos, zero text, zero jersey numbers). He executes a smooth, effortless, textbook one-motion jump shot toward an off-frame basketball hoop to the upper left: starting with staggered athletic footwork, balanced knee bend and hip hinge, eyes locked firmly up toward the off-frame rim, dipping an orange leather basketball smoothly to his lower-chest pocket, then rising in one fluid continuous upward kinetic motion with zero pause—hips and knees extending smoothly, right shooting elbow tucked neatly at 90 degrees under the ball, compact balanced vertical jump, crisp high release above the forehead with clean gooseneck wrist snap follow-through, and a soft poised landing holding his follow-through as the ball arcs smoothly out of frame upper-left. Authentic 60fps-style natural sports physics, slight natural slow-motion clarity, crisp DSLR focus, zero camera glances, zero smiling at the camera, zero morphing hands or extra balls.
```
