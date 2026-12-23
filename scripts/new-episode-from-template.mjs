#!/usr/bin/env node
/**
 * Instantiate a brand-new episode in 1 second from any reusable injury template under
 * `templates/injuries/<templateSlug>/template.json`.
 *
 * Usage:
 *   npm run new:from-template -- 01_patellar_tendinopathy er02_star_jumper_knee
 */
import fs from 'node:fs';
import path from 'node:path';

const [templateSlug, newEpisodeId] = process.argv.slice(2);
if (!templateSlug || !newEpisodeId) {
  console.error('Usage: node scripts/new-episode-from-template.mjs <templateSlug> <newEpisodeId>');
  process.exit(1);
}
if (!/^[\p{L}\p{N}_-]+$/u.test(templateSlug) || !/^[\p{L}\p{N}_-]+$/u.test(newEpisodeId)) {
  console.error('Invalid templateSlug or newEpisodeId (alphanumeric, _, - only).');
  process.exit(1);
}

const root = process.cwd();
const srcPath = path.join(root, 'templates', 'injuries', templateSlug, 'template.json');
if (!fs.existsSync(srcPath)) {
  console.error(`Template not found: ${srcPath}`);
  process.exit(1);
}

const dstDir = path.join(root, 'episodes', newEpisodeId);
const dstPubDir = path.join(root, 'public', 'episodes', newEpisodeId);
if (fs.existsSync(path.join(dstDir, 'episode.json'))) {
  console.error(`Episode already exists (refusing to overwrite): ${dstDir}`);
  process.exit(1);
}

fs.mkdirSync(dstDir, { recursive: true });
fs.mkdirSync(dstPubDir, { recursive: true });

const tpl = JSON.parse(fs.readFileSync(srcPath, 'utf8'));
tpl.id = newEpisodeId;
fs.writeFileSync(path.join(dstDir, 'episode.json'), JSON.stringify(tpl, null, 2) + '\n', 'utf8');

console.log(`Created new episode from template "${templateSlug}":`);
console.log(`- Config: ${path.join('episodes', newEpisodeId, 'episode.json')}`);
console.log(`- Public media folder: ${path.join('public', 'episodes', newEpisodeId)}`);
console.log(`Next steps:`);
console.log(`  1. Replace athlete portrait & presenter videoSrc in episodes/${newEpisodeId}/episode.json`);
console.log(`  2. Run: npm run prepare:tts -- ${newEpisodeId}`);
console.log(`  3. Run: npm run sync:srt -- ${newEpisodeId}`);
