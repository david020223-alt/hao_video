#!/usr/bin/env node
/**
 * One-Command End-to-End Shorts Production Pipeline (Round 3 Optimization)
 *
 * Executes:
 *   validate-episode -> prepare-tts -> sync-srt -> tsc -> remotion bundle
 *   -> render IG 1:1 Cover PNG -> render 1080x1920 H.264 -> -14 LUFS Broadcast Master
 *
 * Usage:
 *   node scripts/build-episode.mjs ep01_meniscus_tear
 *   node scripts/build-episode.mjs ep02_ajay_mitchell_acl
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const COMPOSITIONS = {
  ep01_meniscus_tear: {
    videoComp: 'EP01-MeniscusTear',
    coverComp: 'EP01-Cover',
    outMp4: 'out/ep01_meniscus_tear_shorts_final_v2.mp4',
    outCover: 'out/ep01_cover_thumb.png',
  },
  ep02_ajay_mitchell_acl: {
    videoComp: 'EP02-AjayMitchell-ACL',
    coverComp: 'EP02-Cover',
    outMp4: 'out/ep02_ajay_mitchell_acl_shorts_final_v2.mp4',
    outCover: 'out/ep02_cover_thumb.png',
  },
};

const epId = process.argv[2];
if (!epId || !COMPOSITIONS[epId]) {
  console.error(`Usage: node scripts/build-episode.mjs <${Object.keys(COMPOSITIONS).join('|')}>`);
  process.exit(1);
}

const spec = COMPOSITIONS[epId];
if (!Object.hasOwn(COMPOSITIONS, epId) || spec.videoComp.endsWith('-Review')) throw Error('正式版不可使用 Review composition');
fs.mkdirSync('out', { recursive: true });
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const run = (cmd, args, label) => {
  console.log(`\n[build-episode] >>> ${label}`);
  const r = spawnSync(cmd, args, {
    stdio: 'inherit',
    shell: process.platform === 'win32' && cmd.endsWith('.cmd'),
  });
  if (r.status !== 0) {
    console.error(`[build-episode] FAILED at step: ${label}`);
    process.exit(r.status || 1);
  }
};

run('node', ['scripts/validate-episode.mjs', epId], `Validate ${epId}`);
run('node', ['scripts/prepare-tts.mjs', epId], `Prepare HeyGen TTS scenes for ${epId}`);
run('node', ['scripts/sync-srt.mjs', epId], `Sync SRT subtitles for ${epId}`);
run(npx, ['tsc', '--noEmit'], 'TypeScript typecheck');
run(npx, ['remotion', 'bundle', 'src/index.ts', '--out-dir=dist', '--log=error'], 'Bundle Remotion project');
run(npx, ['remotion', 'still', 'dist', spec.coverComp, spec.outCover, '--frame=0', '--timeout=120000', '--log=error'], `Render Cover -> ${spec.outCover}`);

const rawTmp = `out/_raw_${epId}.mp4`;
run(
  npx,
  ['remotion', 'render', 'dist', spec.videoComp, rawTmp, '--codec=h264', '--crf=18', '--timeout=120000', '--log=error'],
  `Render 1080x1920 H.264 -> ${rawTmp}`,
);
run('node', ['scripts/master-shorts.mjs', rawTmp, spec.outMp4], `Master -14 LUFS -> ${spec.outMp4}`);
if (fs.existsSync(rawTmp)) fs.unlinkSync(rawTmp);

console.log(`\n[build-episode] COMPLETE! Video: ${path.resolve(spec.outMp4)} | Cover: ${path.resolve(spec.outCover)}`);
