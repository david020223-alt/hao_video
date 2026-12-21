#!/usr/bin/env node
/**
 * Automated Pre-Render Episode Quality & Compliance Validator (Round 2 Optimization)
 *
 * Catches common visual, audio-sync, typography, and production issues BEFORE burning
 * CPU render time or HeyGen credits:
 *   1. Missing public media files (videoSrc, imageSrc, audioBed, cover assets)
 *   2. Subtitle lines exceeding 18 CJK chars (prevents 3-line wrap into progress bar)
 *   3. Leftover internal draft/AI labels ("AI 生成", "畫面素材待補", "經醫師審閱之")
 *   4. Missing Hook / Cover / Calm BGM configuration required by series standards
 *   5. Scene timeline duration vs actual presenter MP4 duration mismatch (> 0.45s)
 *   6. Golden Standard speech-rate guard (Uf2xL9hfB04 benchmark: ~5.15 chars/sec; warns if < 3.8 chars/sec over-slow/over-enunciated)
 *
 * Usage:
 *   node scripts/validate-episode.mjs ep01_meniscus_tear
 *   node scripts/validate-episode.mjs --all
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import { buildTtsScenes } from './tts-core.mjs';

const requireMedia = process.argv.includes('--require-media');
const root = process.cwd();
const publicDir = path.join(root, 'public');
const episodesDir = path.join(root, 'episodes');

function findFfprobe() {
  const localAppData = process.env.LOCALAPPDATA;
  if (localAppData) {
    const pkgRoot = path.join(localAppData, 'Microsoft', 'WinGet', 'Packages');
    if (fs.existsSync(pkgRoot)) {
      for (const entry of fs.readdirSync(pkgRoot)) {
        if (entry.startsWith('Gyan.FFmpeg')) {
          const base = path.join(pkgRoot, entry);
          for (const sub of fs.readdirSync(base)) {
            const candidate = path.join(base, sub, 'bin', 'ffprobe.exe');
            if (fs.existsSync(candidate)) return candidate;
          }
        }
      }
    }
  }
  return 'ffprobe';
}

function getDurationSec(filePath) {
  const ffprobe = findFfprobe();
  const res = spawnSync(
    ffprobe,
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath],
    { encoding: 'utf8' },
  );
  if (res.status !== 0) return null;
  const val = parseFloat((res.stdout || '').trim());
  return Number.isFinite(val) ? val : null;
}

function cjkVisualLen(line) {
  let len = 0;
  for (const ch of line) {
    len += /[\u0000-\u00ff]/.test(ch) ? 0.55 : 1.0;
  }
  return len;
}

function validateEpisode(epId) {
  const epPath = path.join(episodesDir, epId, 'episode.json');
  if (!fs.existsSync(epPath)) {
    console.error(`[FAIL] Episode not found: ${epPath}`);
    return 1;
  }
  const ep = JSON.parse(fs.readFileSync(epPath, 'utf8'));
  const errors = [];
  const warnings = [];
  let omitted = 0;
  try {
    const glossary = JSON.parse(fs.readFileSync(path.join(root, 'pronunciation/glossary.json'), 'utf8'));
    buildTtsScenes(ep, glossary);
  } catch (error) {
    errors.push('Invalid speech or glossary: ' + error.message);
  }
  if (requireMedia && !ep.presenter?.videoSrc && !ep.presenter?.audioSrc) {
    errors.push('Provide a presenter MP4 or explicit external narration for export.');
  }

  const checkAsset = (rel, label) => {
    if (!rel) return;
    const full = path.join(publicDir, rel);
    if (!fs.existsSync(full)) {
      // Gitignored local presenter/B-roll MP4s are intentionally excluded from fresh open-source clones
      const base = path.basename(rel);
      if (!requireMedia && base.endsWith('.mp4') && (base.startsWith('dr_hao_') || base.startsWith('google_flow_'))) {
        omitted++;
        console.log(`  [INFO] Local gitignored video not present (${label}): public/${rel} (add local MP4 before final render)`);
        return;
      }
      errors.push(`Missing asset (${label}): public/${rel}`);
    }
  };

  // 1. Presenter & AudioBed & Cover assets
  checkAsset(ep.presenter?.videoSrc, 'presenter.videoSrc');
  checkAsset(ep.presenter?.fallbackPortraitSrc, 'presenter.fallbackPortraitSrc');
  checkAsset(ep.presenter?.audioSrc, 'presenter.audioSrc');
  if (!ep.audioBed || ep.audioBed.disabled) {
    warnings.push('Calm background audioBed is disabled or missing.');
  } else {
    checkAsset(ep.audioBed.src, 'audioBed.src');
  }
  if (!ep.cover) {
    warnings.push('Missing dedicated IG 1:1 `cover` metadata for EpisodeCover.');
  } else {
    checkAsset(ep.cover.athleteImageSrc, 'cover.athleteImageSrc');
    checkAsset(ep.cover.anatomyImageSrc, 'cover.anatomyImageSrc');
  }

  // 2. Scene assets, forbidden visible draft strings, and subtitle wrap check
  const forbiddenVisible = ['AI 生成', 'AI動態', 'AI 動態', '經醫師審閱之'];
  let mainBodySec = 0;

  for (const sc of ep.scenes || []) {
    if (sc.stage?.type !== 'outro') {
      mainBodySec += sc.durationSec;
    }

    if (sc.stage?.type === 'placeholder' && sc.stage.finalMedia && requireMedia) {
      checkAsset(sc.stage.finalMedia.src, `${sc.id}.finalMedia`);
    }
    if (sc.stage?.type === 'dual_comparison') {
      for (const item of sc.stage.items || []) {
        checkAsset(item.imageSrc, `${sc.id}.imageSrc`);
        checkAsset(item.videoSrc, `${sc.id}.videoSrc`);
      }
    } else if (sc.stage?.type === 'case_spotlight') {
      checkAsset(sc.stage.portrait?.imageSrc, `${sc.id}.portrait`);
      checkAsset(sc.stage.actionVideoSrc, `${sc.id}.actionVideoSrc`);
    } else if (sc.stage?.type === 'anatomy') {
      checkAsset(sc.stage.imageSrc, `${sc.id}.anatomy`);
    } else if (sc.stage?.type === 'video_stage') {
      checkAsset(sc.stage.videoSrc, `${sc.id}.videoSrc`);
      checkAsset(sc.stage.fallbackImageSrc, `${sc.id}.fallbackImageSrc`);
    }

    const visibleTexts = [
      sc.breadcrumb,
      sc.stage?.topBadge,
      sc.stage?.disclaimer,
      sc.stage?.heading,
      ...(sc.stage?.bullets || []),
    ].filter(Boolean);

    for (const txt of visibleTexts) {
      for (const bad of forbiddenVisible) {
        if (txt.includes(bad)) {
          errors.push(`Forbidden visible string "${bad}" in scene "${sc.id}": ${txt}`);
        }
      }
    }

    for (const cue of sc.subtitles || []) {
      const clean = cue.text.replace(/【|】/g, '');
      const lines = clean.split('\n');
      if (lines.length > 2) {
        errors.push(`Scene "${sc.id}" subtitle has >2 lines (${lines.length}): "${clean}"`);
      }
      for (const ln of lines) {
        const vlen = cjkVisualLen(ln);
        if (vlen > 18.5) {
          errors.push(
            `Scene "${sc.id}" subtitle line too wide (${vlen.toFixed(1)} CJK units > 18.5; risks 3-line progress-bar collision): "${ln}"`,
          );
        }
      }
      if (cue.endSec > sc.durationSec + 0.15) {
        warnings.push(
          `Scene "${sc.id}" subtitle ends at ${cue.endSec}s > durationSec ${sc.durationSec}s`,
        );
      }
    }

    // Golden Standard (Uf2xL9hfB04 ~5.15 chars/sec) speech-rate check per speaking scene
    if (sc.stage?.type !== 'outro' && (sc.subtitles || []).length > 0 && sc.durationSec >= 4.0) {
      const spokenChars = (sc.subtitles || [])
        .map((c) => c.text.replace(/[【】\s，。？！、—…\-·|()（）]/g, ''))
        .join('').length;
      const cps = spokenChars / sc.durationSec;
      if (cps < 3.8) {
        warnings.push(
          `Scene "${sc.id}" planned subtitle pace low (${cps.toFixed(2)} chars/sec vs Uf2xL9hfB04 golden standard ~5.15 chars/sec; risks dramatic over-enunciation — check HeyGen '！' punctuation or split/tighten scene)`,
        );
      } else if (cps > 6.5) {
        warnings.push(
          `Scene "${sc.id}" planned subtitle pace high (${cps.toFixed(2)} chars/sec > 6.5)`,
        );
      }
    }
  }

  // 3. Exact presenter video duration sync check
  if (ep.presenter?.videoSrc) {
    const vidFull = path.join(publicDir, ep.presenter.videoSrc);
    if (fs.existsSync(vidFull)) {
      const actualDur = getDurationSec(vidFull);
      if (actualDur === null && requireMedia) {
        errors.push('Could not read presenter duration. Check ffprobe and the selected video.');
      } else if (actualDur !== null) {
        const diff = Math.abs(mainBodySec - actualDur);
        if (diff > 0.45) {
          warnings.push(
            `Timeline mainBodySec (${mainBodySec.toFixed(2)}s) differs from presenter video (${actualDur.toFixed(2)}s) by ${diff.toFixed(2)}s`,
          );
        } else {
          console.log(
            `  [SYNC OK] mainBody=${mainBodySec.toFixed(2)}s vs presenter=${actualDur.toFixed(2)}s (delta=${diff.toFixed(2)}s)`,
          );
        }
      }
    }
  }

  console.log(`\n=== Validation Report: ${epId} ===`);
  if (errors.length === 0 && warnings.length === 0) {
    console.log(omitted
      ? `  [PASS] Static checks only. ${omitted} video files absent. Media not verified.`
      : '  [PASS] Episode structure and referenced files checked. Confirm performance separately.');
    return 0;
  }
  for (const w of warnings) console.log(`  [WARN] ${w}`);
  for (const e of errors) console.error(`  [ERROR] ${e}`);
  return errors.length > 0 ? 1 : 0;
}

const arg = process.argv.slice(2).find(a => a !== '--require-media') || '--all';
const targets =
  arg === '--all'
    ? fs
        .readdirSync(episodesDir)
        .filter((d) => fs.existsSync(path.join(episodesDir, d, 'episode.json')))
    : [arg];

let exitCode = 0;
for (const epId of targets) {
  exitCode |= validateEpisode(epId);
}
process.exit(exitCode);
