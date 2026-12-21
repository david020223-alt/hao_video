#!/usr/bin/env node
/**
 * Sync narration.srt automatically from episodes/<ep>/episode.json (Round 3 Optimization)
 *
 * Usage:
 *   node scripts/sync-srt.mjs ep01_meniscus_tear
 *   node scripts/sync-srt.mjs --all
 */
import fs from 'node:fs';
import path from 'node:path';

const episodesDir = path.join(process.cwd(), 'episodes');

const fmt = (sec) => {
  const ms = Math.round(sec * 1000);
  const h = String(Math.floor(ms / 3600000)).padStart(2, '0');
  const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, '0');
  const s = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0');
  const r = String(ms % 1000).padStart(3, '0');
  return `${h}:${m}:${s},${r}`;
};

function syncOne(epId) {
  const epDir = path.join(episodesDir, epId);
  const cfg = JSON.parse(fs.readFileSync(path.join(epDir, 'episode.json'), 'utf8'));
  let cursor = 0;
  let idx = 1;
  const lines = [];
  for (const sc of cfg.scenes || []) {
    for (const cue of sc.subtitles || []) {
      const clean = cue.text.replace(/【|】/g, '');
      lines.push(String(idx++), `${fmt(cursor + cue.startSec)} --> ${fmt(cursor + cue.endSec)}`, clean, '');
    }
    cursor += sc.durationSec;
  }
  const outSrt = path.join(epDir, 'narration.srt');
  fs.writeFileSync(outSrt, lines.join('\n'), 'utf8');
  console.log(`[sync-srt] ${epId}: ${idx - 1} cues, total ${cursor.toFixed(1)}s -> ${outSrt}`);
}

const arg = process.argv[2] || '--all';
const targets =
  arg === '--all'
    ? fs
        .readdirSync(episodesDir)
        .filter((d) => fs.existsSync(path.join(episodesDir, d, 'episode.json')))
    : [arg];

for (const epId of targets) syncOne(epId);
