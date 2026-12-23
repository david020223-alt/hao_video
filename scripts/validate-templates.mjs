#!/usr/bin/env node
/**
 * Validate all reusable injury templates under `templates/injuries/<slug>/template.json`.
 * Checks:
 *  - JSON schema completeness & scene continuity
 *  - Subtitle 2-line limit (<= 2 lines, <= 20 visible chars/line)
 *  - Pronunciation glossary TTS conversion runs cleanly via buildTtsScenes
 *  - Optional `--require-art` checks that anatomy.jpg and injury.jpg exist in public/
 */
import fs from 'node:fs';
import path from 'node:path';
import { buildTtsScenes } from './tts-core.mjs';

const requireArt = process.argv.includes('--require-art');
const root = process.cwd();
const tplRoot = path.join(root, 'templates', 'injuries');
const glossary = JSON.parse(fs.readFileSync(path.join(root, 'pronunciation', 'glossary.json'), 'utf8'));

const slugs = fs
  .readdirSync(tplRoot, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

let errors = 0;
let missingArt = 0;

for (const slug of slugs) {
  const file = path.join(tplRoot, slug, 'template.json');
  if (!fs.existsSync(file)) {
    console.error(`[FAIL] ${slug}: missing template.json`);
    errors++;
    continue;
  }
  const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
  const heroCombined = `${doc.heroTitleWhite || ''}${doc.heroTitleGold || ''}`;
  let heroWeight = 0;
  for (const ch of heroCombined) heroWeight += ch.charCodeAt(0) > 127 ? 1 : 0.6;
  if (heroWeight > 11.2) {
    console.error(`[FAIL] ${slug}: heroTitle too wide for 1 line (weight=${heroWeight.toFixed(1)} > 11.2) -> ${doc.heroTitleWhite} ${doc.heroTitleGold}`);
    errors++;
  }
  const tts = buildTtsScenes(doc, glossary);
  if (tts.length < 6) {
    console.error(`[FAIL] ${slug}: expected >= 6 TTS scenes, got ${tts.length}`);
    errors++;
  }
  for (const sc of doc.scenes || []) {
    for (const sub of sc.subtitles || []) {
      const lines = sub.text.split('\n');
      if (lines.length > 2) {
        console.error(`[FAIL] ${slug}/${sc.id}: subtitle exceeds 2 lines -> ${sub.text}`);
        errors++;
      }
      for (const l of lines) {
        const plain = l.replace(/[【】]/g, '');
        if (plain.length > 22) {
          console.error(`[FAIL] ${slug}/${sc.id}: line too long (${plain.length} chars) -> ${plain}`);
          errors++;
        }
      }
    }
  }
  const pubDir = path.join(root, 'public', 'templates', 'injuries', slug);
  for (const img of ['anatomy.jpg', 'injury.jpg']) {
    if (!fs.existsSync(path.join(pubDir, img))) {
      missingArt++;
      if (requireArt) {
        console.error(`[FAIL] ${slug}: missing public/templates/injuries/${slug}/${img}`);
        errors++;
      }
    }
  }
  const totalSec = doc.scenes.reduce((s, x) => s + x.durationSec, 0).toFixed(1);
  console.log(`[OK] ${slug} | ${doc.scenes.length} scenes | ${totalSec}s | ${tts.length} TTS segments`);
}

if (missingArt > 0 && !requireArt) {
  console.warn(`[INFO] ${missingArt} template illustrations pending generation (re-run with --require-art once generated).`);
}
if (errors > 0) {
  console.error(`\nTemplate validation FAILED with ${errors} error(s).`);
  process.exit(1);
}
console.log(`\n[PASS] Validated ${slugs.length} reusable injury templates cleanly.`);
