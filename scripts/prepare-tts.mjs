#!/usr/bin/env node
/**
 * hao_video Audio-First TTS Pre-Flight & Scene Splitter
 *
 * Usage:
 *   node scripts/prepare-tts.mjs ep02_ajay_mitchell_acl
 *
 * What it does:
 * 1. Loads `episodes/<episodeId>/episode.json` (100% Traditional Chinese for video subtitles)
 *    and `pronunciation/glossary.json`.
 * 2. Converts narration text to TTS-safe Simplified + Chinese year numerals + hyphenated acronyms
 *    while preserving exact Traditional Chinese for Remotion captions.
 * 3. Splits narration into short 1–2 sentence HeyGen Scenes so every line can be previewed,
 *    audited in Google AI Studio, and locally fixed BEFORE spending video render credits.
 * 4. Generates:
 *    - `episodes/<episodeId>/tts_scenes_heygen.json`
 *    - `episodes/<episodeId>/tts_scenes_heygen.md`
 */

import fs from 'node:fs';
import path from 'node:path';

const episodeId = process.argv[2] || 'ep02_ajay_mitchell_acl';
const rootDir = process.cwd();
const glossaryPath = path.join(rootDir, 'pronunciation', 'glossary.json');
const episodeDir = path.join(rootDir, 'episodes', episodeId);
const episodeJsonPath = path.join(episodeDir, 'episode.json');

if (!fs.existsSync(episodeJsonPath)) {
  console.error(`Episode not found: ${episodeJsonPath}`);
  process.exit(1);
}

const glossary = JSON.parse(fs.readFileSync(glossaryPath, 'utf8'));
const episode = JSON.parse(fs.readFileSync(episodeJsonPath, 'utf8'));

function stripMarkers(text) {
  return text
    .replace(/[【】]/g, '')
    .replace(/\n+/g, '，')
    .replace(/([？！。])，/g, '$1')
    .replace(/，，+/g, '，')
    .trim();
}

function toTtsSafe(tradText) {
  let out = stripMarkers(tradText);
  const appliedRules = [];

  // 1. Apply phrase rules (longest first to avoid partial shadowing)
  const sortedRules = [...glossary.phraseRules].sort(
    (a, b) => b.source.length - a.source.length,
  );
  for (const rule of sortedRules) {
    if (out.includes(rule.source)) {
      out = out.split(rule.source).join(rule.tts);
      appliedRules.push(`${rule.source} -> ${rule.tts}`);
    }
  }

  // 2. Character-level Traditional -> Simplified fallback
  let simplified = '';
  for (const ch of out) {
    simplified += glossary.charFallbacks[ch] ?? ch;
  }

  // 3. Golden Standard (Uf2xL9hfB04) calm punctuation:
  //    Replace emphatic '！' with calm '。' in HeyGen TTS input so Starfish maintains
  //    a steady ~5.1 chars/sec professional physician cadence without over-enunciating endings.
  //    (On-screen Traditional Chinese subtitles in episode.json keep their natural punctuation.)
  const hadExclamation = /[！!]/.test(simplified);
  if (hadExclamation) {
    simplified = simplified.replace(/[！!]/g, '。').replace(/。。+/g, '。');
    appliedRules.push('！ -> 。 (Uf2xL9hfB04 穩重平順語氣防過度咬字)');
  }

  // Clean spacing around acronyms
  simplified = simplified.replace(/\s+/g, ' ').trim();
  return { ttsText: simplified, appliedRules };
}

const scenesOut = [];
let sceneCounter = 1;

for (const scene of episode.scenes) {
  if (!scene.subtitles || scene.subtitles.length === 0) continue;

  // Group every 1–2 subtitle cues into a short HeyGen scene for low-risk auditing & re-rendering
  for (let i = 0; i < scene.subtitles.length; i += 2) {
    const chunk = scene.subtitles.slice(i, i + 2);
    const tradJoined = chunk
      .map((c) => stripMarkers(c.text))
      .join('。')
      .replace(/([？！。])。/g, '$1')
      .replace(/([^？！。])$/, '$1。');
    const { ttsText, appliedRules } = toTtsSafe(tradJoined);

    scenesOut.push({
      heygenSceneIndex: sceneCounter++,
      episodeSceneId: scene.id,
      chapter: `${scene.index ?? ''} | ${scene.breadcrumb ?? ''}`.trim(),
      traditionalSubtitleRef: tradJoined,
      ttsSafeInput: ttsText,
      appliedRules,
    });
  }
}

const outJsonPath = path.join(episodeDir, 'tts_scenes_heygen.json');
fs.writeFileSync(
  outJsonPath,
  JSON.stringify(
    {
      episodeId: episode.id,
      title: episode.title,
      generatedAt: new Date().toISOString(),
      heygenBrandGlossary: glossary.brandGlossary,
      scenes: scenesOut,
    },
    null,
    2,
  ),
  'utf8',
);

const mdLines = [
  `# ${episode.seriesBadge} — HeyGen 分段配音與 AI Studio 聽審包`,
  '',
  '> **製作鐵則（零白燒點數 × `Uf2xL9hfB04` 黃金標準）**：',
  '> 1. **先做純聲音、量語速（目標 `4.6–5.5 字/秒`）、再聽審、最後才算醫師影片**。',
  '> 2. **配音稿用下方簡體平順標點版（已自動去除 `！` 防過度咬字）、Remotion 字幕保持 100% 繁體**。',
  '> 3. **表情與儀態鎖定 `docs/GOLDEN_STANDARD_AVATAR_VOICE.md`**：專業微微笑即可、頭部保持平穩絕不晃動，優先採 Video Avatar / `對嘴同步` 模式！',
  '',
  '## 一、 HeyGen Brand Glossary（全域發音辭典設定）',
  '',
  '| 原詞 | HeyGen Pronunciation 填法 | 說明 |',
  '| :--- | :--- | :--- |',
  ...glossary.brandGlossary.map(
    (b) => `| \`${b.term}\`（${b.displayZh}） | \`${b.heygenPronunciation}\` | ${b.verifiedFix} |`,
  ),
  '',
  '## 二、 短段落 Scene 拆解（逐段貼入 HeyGen 試聽）',
  '',
];

for (const sc of scenesOut) {
  mdLines.push(`### Scene ${String(sc.heygenSceneIndex).padStart(2, '0')}（對應章節：${sc.chapter}）`);
  mdLines.push(`- **繁體原意對照**：${sc.traditionalSubtitleRef}`);
  mdLines.push(`- **HeyGen 貼上用配音稿（防讀錯版）**：`);
  mdLines.push('```text');
  mdLines.push(sc.ttsSafeInput);
  mdLines.push('```');
  if (sc.appliedRules.length > 0) {
    mdLines.push(`- **已自動套用發音規則**：${sc.appliedRules.map((r) => `\`${r}\``).join('、')}`);
  }
  mdLines.push('');
}

const outMdPath = path.join(episodeDir, 'tts_scenes_heygen.md');
fs.writeFileSync(outMdPath, mdLines.join('\n'), 'utf8');

console.log(`Generated ${scenesOut.length} short HeyGen scenes for ${episodeId}:`);
console.log(`- ${outJsonPath}`);
console.log(`- ${outMdPath}`);
