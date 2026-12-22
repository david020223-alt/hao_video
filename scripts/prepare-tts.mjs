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
 * 3. Uses explicit narration segments or the legacy two-cue groups so every line can be previewed,
 *    audited in Google AI Studio, and locally fixed BEFORE spending video render credits.
 * 4. Generates:
 *    - `episodes/<episodeId>/tts_scenes_heygen.json`
 *    - `episodes/<episodeId>/tts_scenes_heygen.md`
 */

import fs from 'node:fs';
import path from 'node:path';
import { buildTtsScenes, spokenLength } from './tts-core.mjs';

const episodeId = process.argv[2] || 'ep02_ajay_mitchell_acl';
if (!/^[\p{L}\p{N}_-]+$/u.test(episodeId)) throw new Error('Invalid episode ID');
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

const scenesOut = buildTtsScenes(episode, glossary);
for (const scene of scenesOut) {
  const chars = spokenLength(scene.ttsSafeInput);
  if (chars > 35) {
    console.warn(`[REVIEW] ${episodeId} / ${scene.episodeSceneId} / TTS #${scene.heygenSceneIndex}: ${chars} chars (>35). Listen for pacing before rendering.`);
  }
}

const outJsonPath = path.join(episodeDir, 'tts_scenes_heygen.json');
// Avoid timestamp-only diffs when the exact same draft is prepared again.
const draft = {
  episodeId: episode.id,
  title: episode.title,
  generatedAt: new Date().toISOString(),
  heygenBrandGlossary: glossary.brandGlossary,
  scenes: scenesOut,
};
if (fs.existsSync(outJsonPath)) {
  const prev = fs.readFileSync(outJsonPath, 'utf8');
  try {
    const { generatedAt } = JSON.parse(prev);
    if (typeof generatedAt === 'string' && JSON.stringify({ ...draft, generatedAt }, null, 2) === prev) draft.generatedAt = generatedAt;
  } catch {
    console.warn('[REVIEW] Regenerating malformed TTS JSON.');
  }
}
fs.writeFileSync(outJsonPath, JSON.stringify(draft, null, 2), 'utf8');

const mdLines = [
  `# ${episode.seriesBadge} — HeyGen 分段配音與 AI Studio 聽審包`,
  '',
  '> **配音與人像檢查**',
  '> 1. **先聽實際音檔，再檢查停頓與語速。超過 35 字時先試聽再決定分段**。',
  '> 2. **配音稿用下方簡體平順標點版（已自動去除 `！` 防過度咬字）、Remotion 字幕保持 100% 繁體**。',
  '> 3. 在 HeyGen 核對 Look、Mode、音檔與動作。試片方式見 `docs/HEYGEN_AVATAR_SOP.md`。',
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
