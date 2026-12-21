#!/usr/bin/env node
/**
 * YouTube Shorts / IG Reels Broadcast Audio Mastering Utility (-14 LUFS)
 *
 * Uses two-pass FFmpeg EBU R128 loudnorm + gentle 80Hz vocal high-pass
 * while stream-copying H.264 video with zero visual generation loss.
 *
 * Usage:
 *   node scripts/master-shorts.mjs <input.mp4> <output.mp4>
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

function findFfmpeg() {
  if (process.env.FFMPEG_PATH && fs.existsSync(process.env.FFMPEG_PATH)) {
    return process.env.FFMPEG_PATH;
  }
  const localAppData = process.env.LOCALAPPDATA;
  if (localAppData) {
    const pkgRoot = path.join(localAppData, 'Microsoft', 'WinGet', 'Packages');
    if (fs.existsSync(pkgRoot)) {
      for (const entry of fs.readdirSync(pkgRoot)) {
        if (entry.startsWith('Gyan.FFmpeg')) {
          const base = path.join(pkgRoot, entry);
          for (const sub of fs.readdirSync(base)) {
            const candidate = path.join(base, sub, 'bin', 'ffmpeg.exe');
            if (fs.existsSync(candidate)) return candidate;
          }
        }
      }
    }
  }
  return 'ffmpeg';
}

const [inputPath, outputPath] = process.argv.slice(2);
if (!inputPath || !outputPath) {
  console.error('Usage: node scripts/master-shorts.mjs <input.mp4> <output.mp4>');
  process.exit(1);
}

const ffmpeg = findFfmpeg();
console.log(`[master-shorts] Measuring integrated loudness (Pass 1): ${inputPath}`);

const pass1Filter = 'highpass=f=80,loudnorm=I=-14:TP=-1.0:LRA=7:print_format=json';
const p1 = spawnSync(
  ffmpeg,
  ['-hide_banner', '-i', inputPath, '-af', pass1Filter, '-f', 'null', '-'],
  { encoding: 'utf8' },
);
const stderr = p1.stderr || '';
const jsonMatch = stderr.match(/\{[\s\S]*?"input_i"[\s\S]*?\}/);
if (!jsonMatch) {
  console.error('[master-shorts] Failed to parse loudnorm stats:\n', stderr);
  process.exit(1);
}
const stats = JSON.parse(jsonMatch[0]);
console.log(
  `[master-shorts] Input loudness: ${stats.input_i} LUFS (TP ${stats.input_tp} dBTP, LRA ${stats.input_lra} LU)`,
);

const pass2Filter = [
  'highpass=f=80',
  `loudnorm=I=-14:TP=-1.0:LRA=7:measured_I=${stats.input_i}:measured_TP=${stats.input_tp}:measured_LRA=${stats.input_lra}:measured_thresh=${stats.input_thresh}:offset=${stats.target_offset}:linear=true:print_format=summary`,
].join(',');

console.log(`[master-shorts] Applying linear -14 LUFS broadcast master (Pass 2) -> ${outputPath}`);
const p2 = spawnSync(
  ffmpeg,
  [
    '-hide_banner',
    '-y',
    '-i',
    inputPath,
    '-c:v',
    'copy',
    '-af',
    pass2Filter,
    '-c:a',
    'aac',
    '-b:a',
    '256k',
    '-ar',
    '48000',
    '-movflags',
    '+faststart',
    outputPath,
  ],
  { encoding: 'utf8' },
);

if (p2.status !== 0) {
  console.error('[master-shorts] Pass 2 failed:\n', p2.stderr);
  process.exit(1);
}

const summary = (p2.stderr || '')
  .split('\n')
  .filter((l) => /Output Integrated|Output True Peak|Output LRA/.test(l))
  .join(' | ');
console.log(`[master-shorts] Done! ${summary}`);
