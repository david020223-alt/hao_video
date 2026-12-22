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

## 範本 C：多項運動實拍感與運動受傷力學提示詞庫（去 AI 感準則，16:9，實時速度）

> **去 AI 感四大準則**：
> 1. **一律正常實時速度（`real-time 1x speed, NO artificial slow-motion`）**，避免橡膠四肢與詭異漂浮感。
> 2. **場邊中景／中遠景（`sideline broadcast mid-wide DSLR shot`）**，完整呈現身體力學與腳步接觸面。
> 3. **單一明確動作**（6–8 秒內只做一個動作，不剪接、不跳鏡），**絕不看鏡頭或對鏡頭微笑**。
> 4. **受傷畫面安全寫實**：聚焦真實生物力學失衡＋運動員合理保護動作（扶膝、單腳跳開、放回槓鈴、抓後大腿減速），零血腥、零誇張特效。

### 1. 籃球實拍感切入上籃
```text
Authentic real-time handheld sports documentary footage from a sideline mid-wide angle inside a bright sunlit university indoor hardwood basketball gym. An anonymous lean athletic male player wearing a plain navy sleeveless practice jersey and dark shorts (zero logos, zero numbers, zero text) dribbles at natural game speed from the right wing into the lane, takes two crisp gathering steps, and finishes a clean right-hand layup off the glass. Natural real-time physics, crisp sneaker squeak feel, realistic sweat and jersey movement, eyes locked on the basket, NEVER looking or smiling at the camera, no slow motion, no extra balls, no watermarks.
```

### 2. 羽球前場急停跨步回防
```text
Authentic real-time rear-diagonal mid-wide documentary footage inside a bright indoor badminton hall with green PVC court mats and soft overhead arena lighting. An anonymous athletic player in a plain white athletic t-shirt and navy shorts (zero logos, zero text) performs a quick split-step, lunges forward smoothly on the right leg to play a crisp net lift with a dark badminton racket, then pushes back cleanly to center court. True real-time footwork speed, natural racket momentum, steady tripod-like sideline camera, focused on the shuttlecock, NEVER looking at camera, no slow motion, no text, no watermarks.
```

### 3. 網球／匹克球側向急停正拍擊球
```text
Authentic real-time courtside mid-wide sports footage on a bright sunlit outdoor blue-and-green hardcourt with soft natural daylight shadows. An anonymous athletic player wearing a plain slate-gray athletic polo and white shorts (zero logos, zero text) executes a crisp split-step, shuffles laterally across the baseline, plants firmly, and hits a clean natural topspin forehand stroke with smooth follow-through. Realistic 1x ball physics, natural body rotation and balance, steady broadcast camera, eyes tracking the ball, NEVER smiling at camera, no slow motion, no watermarks.
```

### 4. 籃球急停內扣膝傷力學（ACL / 半月板）
```text
Realistic sideline broadcast mid-wide sports documentary footage in a bright indoor hardwood basketball gym. An anonymous male basketball player in a plain dark-gray sleeveless jersey and black shorts (zero logos, zero numbers) drives hard at real-time speed toward the free-throw line, plants his left foot suddenly to cut sharply, his left knee briefly caves inward in a realistic non-contact deceleration buckle, and he immediately stops playing, hops slightly off the left leg, and bends down holding his left knee with a pained focused expression. Natural 1x speed athletic physics, non-graphic, zero gore, no camera glances, no text, no watermarks.
```

### 5. 起跳落地腳踝翻船力學（外踝扭傷）
```text
Realistic sideline mid-wide sports footage in a bright sunlit indoor hardwood basketball court. An anonymous athletic player in a plain forest-green sleeveless jersey and black shorts (zero logos, zero text) jumps straight up to grab a rebound in the paint, lands awkwardly with his right foot rolling slightly inward on the hardwood floor, immediately reacts by lifting the right foot off the floor, hopping carefully to the baseline, and sitting down on the court gripping his right ankle. Authentic real-time physics, realistic human reaction, non-graphic, zero gore, no slow motion, no watermarks.
```

### 6. 臥推胸肩肌腱拉傷力學（胸大肌／肩前側）
```text
Realistic bright modern fitness gym side-three-quarter mid-wide documentary footage with natural window light. An anonymous muscular male lifter wearing a plain dark-blue athletic t-shirt and gray shorts (zero logos, zero text) performs a controlled flat barbell bench press with an attentive spotter standing behind the bench. At the bottom stretch of a heavy rep, the lifter suddenly winces in discomfort, stops pressing, and the spotter smoothly helps rack the barbell safely onto the hooks while the lifter sits up holding his left upper chest and front shoulder. Authentic real-time gym physics, non-graphic, zero gore, no camera glances, no watermarks.
```

### 7. 衝刺後大腿拉傷力學（膕繩肌拉傷）
```text
Realistic outdoor athletic track sideline medium-wide tracking shot in crisp natural afternoon daylight. An anonymous athletic runner in a plain black running singlet and dark shorts (zero logos, zero text) sprints smoothly at real-time speed down a red synthetic running lane, then mid-stride suddenly pulls up sharply, decelerates into a guarded limp, and reaches back to hold the back of his right hamstring while slowing to a stop. Authentic real-time biomechanics, realistic sports broadcast camera, non-graphic, zero gore, no camera glances, no watermarks.
```
