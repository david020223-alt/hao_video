# ChatGPT / Google AI Studio 醫學解剖插圖提示詞範本

為了讓整個頻道的醫學插圖維持「**醫療教科書 × 暖米白卡片（`#F6F2EB`）**」的高級一致性，請遵循以下統一規範：

## 黃金規則
1. **固定底色**：一律指定 `solid warm cream ivory background (#F6F2EB)`，與 `AnatomyCard` 卡片底色無縫融合。
2. **禁止 AI 生成圖片文字**：一律加上 `ZERO text, ZERO labels, ZERO letters, ZERO watermarks`。繁體中文標註全部由 Remotion 的 `pins` 向量元件覆蓋，確保字體統一、絕無亂碼。
3. **非血腥、科普導向**：使用 `Sobotta / Netter editorial 3D sculptural medical illustration, non-gory, no blood`。
4. **左右解剖方向明確**：務必明確寫出 `LEFT knee` 或 `RIGHT shoulder` 與觀者左右對應關係（例如左膝前視圖：內側 MCL 在畫面左側、外側腓骨在畫面右側）。

## 通用結構解剖圖 Prompt 模板

```text
Editorial medical textbook 3D anatomical illustration of [ANATOMICAL STRUCTURE, e.g. a slightly flexed human LEFT knee joint, anterior front view], centered with balanced margins on a solid warm cream ivory background (#F6F2EB). Realistic ivory-toned bone texture, muted medical teal-sage cartilage/menisci (#6B9A94), and highlight [TARGET LIGAMENT/TENDON] in warm coral-amber tone (#E06D53). Soft sculptural studio lighting, Sobotta/Netter 3D medical illustration aesthetic, non-gory, educational, ZERO text, ZERO labels, ZERO letters, ZERO arrows, ZERO watermarks, 1:1 square composition.
```

## 通用力學機制圖 Prompt 模板

```text
Editorial medical textbook 3D biomechanics illustration matching the exact sculptural style and solid warm cream background (#F6F2EB) of the anatomy diagram. Illustrate [MECHANISM, e.g. dynamic knee valgus and tibial rotation] affecting [TARGET STRUCTURES]. Include clean, minimalist translucent gold-amber 3D curved directional force arrows (pure graphical arrows only, ZERO text or words) showing the direction of stress. Clean studio lighting, non-gory, ZERO text, ZERO letters, ZERO watermarks, 1:1 square composition.
```
