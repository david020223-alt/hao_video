#!/usr/bin/env node
// Local review of the presenter export before subtitles, BGM and picture-in-picture.
// All playback timestamps use the first video frame as t=0.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

const usage = 'node scripts/inspect-presenter.mjs <episodeId> [--video <path>] [--out <dir>] [--sample-text <utf8-file>] [--mouth-roi x,y,w,h] [--strict]';
const round = n => Math.round(n * 1000) / 1000;
const number = s => Number.isFinite(parseFloat(s)) ? parseFloat(s) : null;
const chars = text => text.match(/[\p{L}\p{N}]/gu)?.length ?? 0;

function resolveMediaBin(bin) {
  if (process.platform === 'win32' && spawnSync(bin, ['-version'], { windowsHide: true }).status !== 0) {
    const localAppData = process.env.LOCALAPPDATA;
    if (localAppData) {
      const pkgRoot = path.join(localAppData, 'Microsoft', 'WinGet', 'Packages');
      if (fs.existsSync(pkgRoot)) {
        for (const entry of fs.readdirSync(pkgRoot)) {
          if (entry.startsWith('Gyan.FFmpeg')) {
            const base = path.join(pkgRoot, entry);
            for (const sub of fs.readdirSync(base)) {
              const candidate = path.join(base, sub, 'bin', `${bin}.exe`);
              if (fs.existsSync(candidate)) return candidate;
            }
          }
        }
      }
    }
  }
  return bin;
}

function run(bin, args) {
  const resolved = resolveMediaBin(bin);
  const r = spawnSync(resolved, args, { maxBuffer: 32 * 1024 * 1024, windowsHide: true });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`${bin} failed: ${r.stderr.toString().trim().slice(-800)}`);
  return r;
}

function metadata(file) {
  if (!fs.statSync(file).isFile()) throw new Error('Expected a local media file');
  return JSON.parse(run('ffprobe', ['-v', 'error', '-protocol_whitelist', 'file', '-show_entries',
    'stream=codec_type,width,height,start_time,duration:format=duration', '-of', 'json', file]).stdout);
}

// A subtitle boundary is a review hint. Only mark a TTS boundary when a
// segment actually ends at that cue, never interpolate a time within a cue.
function timeline(episode) {
  let duration = 0;
  let count = 0;
  const markers = [];
  for (const scene of episode.scenes) {
    if (scene.stage?.type === 'outro') continue;
    const cues = scene.subtitles ?? [];
    let cumulative = 0;
    const ends = scene.ttsSegments?.map(s => (cumulative += chars(s)));
    let cueChars = 0;
    cues.forEach((cue, i) => {
      const sceneStart = i === 0;
      const ttsStart = sceneStart || (ends ? ends.includes(cueChars) : i % 2 === 0);
      const atSec = round(duration + cue.startSec);
      if (atSec > 0) markers.push({ sceneId: scene.id, atSec, sceneStart, ttsStart });
      cueChars += chars(cue.text);
    });
    count += cueChars;
    duration += scene.durationSec;
  }
  return { duration: round(duration), count, markers };
}

function silence(input, offset, duration) {
  const result = run('ffmpeg', [...input, '-map', '0:a:0', '-af',
    'asetpts=PTS-STARTPTS,silencedetect=noise=-40dB:d=0.25', '-f', 'null', '-']);
  const intervals = [];
  let start;
  for (const match of result.stderr.toString().matchAll(/silence_(start|end):\s*([\d.eE+-]+)/g)) {
    const at = round(Math.max(0, Math.min(duration, Number(match[2]) + offset)));
    if (match[1] === 'start') start = at;
    else if (start !== undefined) {
      if (at > start) intervals.push({ startSec: start, endSec: at });
      start = undefined;
    }
  }
  return intervals;
}

// Fixed coordinates in the encoded frame, before any rotation. No tracking.
// Head motion, compression and lighting changes can also move this score.
function inspectRegion(input, roi, video, intervals) {
  if (!/^\d+,\d+,\d+,\d+$/.test(roi)) throw new Error('Expected --mouth-roi x,y,w,h (pixels)');
  const [x, y, w, h] = roi.split(',').map(Number);
  if (!w || !h || x + w > video.width || y + h > video.height) {
    throw new Error(`ROI exceeds encoded frame ${video.width}x${video.height} or has zero area`);
  }
  const fps = 10, size = 32 * 32;
  const filter = `setpts=PTS-STARTPTS,crop=${w}:${h}:${x}:${y}:exact=1,fps=${fps},scale=32:32:flags=area,format=gray`;
  const frames = run('ffmpeg', [...input, '-map', '0:v:0', '-vf', filter, '-f', 'rawvideo', '-']).stdout;
  for (const interval of intervals) {
    let peak = null, peakAtSec = null;
    for (let i = Math.ceil(interval.startSec * fps) + 1; i / fps < interval.endSec && (i + 1) * size <= frames.length; i++) {
      let delta = 0;
      for (let j = i * size; j < (i + 1) * size; j++) delta += Math.abs(frames[j] - frames[j - size]);
      delta /= size;
      if (peak === null || delta > peak) {
        peak = round(delta);
        peakAtSec = i / fps;
      }
    }
    Object.assign(interval, { peakMeanAbsLumaDelta: peak, peakAtSec });
  }
  return { x, y, w, h, fps, units: '0–255, fixed box, not lip-sync accuracy' };
}

function main() {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: {
    video: { type: 'string' }, 'sample-text': { type: 'string' }, out: { type: 'string' }, 'mouth-roi': { type: 'string' },
    strict: { type: 'boolean' }, help: { type: 'boolean' },
  } });
  if (values.help) return console.log(usage);
  const [id] = positionals;
  if (positionals.length !== 1 || !/^[\p{L}\p{N}_-]+$/u.test(id)) throw new Error(usage);
  const ep = JSON.parse(fs.readFileSync(path.join('episodes', id, 'episode.json'), 'utf8'));
  const plan = timeline(ep);
  // A short blind-test excerpt has its own transcript and no full-episode timeline.
  const sample = values['sample-text'] !== undefined;
  if (sample) {
    if (!values.video) throw new Error('--sample-text requires --video');
    plan.count = chars(fs.readFileSync(values['sample-text'], 'utf8'));
    if (!plan.count) throw new Error('Sample text must contain the spoken words');
    plan.markers = [];
  }
  if (!values.video && !ep.presenter?.videoSrc) throw new Error('No presenter.videoSrc. Specify --video.');
  const file = values.video ? path.resolve(values.video) : path.resolve('public', ep.presenter.videoSrc);
  const probe = metadata(file);
  const video = probe.streams.find(s => s.codec_type === 'video');
  const external = !values.video && ep.presenter?.audioSrc ? path.resolve('public', ep.presenter.audioSrc) : null;
  const audioProbe = external ? metadata(external) : probe;
  const audio = audioProbe.streams.find(s => s.codec_type === 'audio');
  if (external && !audio) throw new Error('presenter.audioSrc has no audio stream');
  if (!video) throw new Error('No video stream');
  const duration = number(video.duration) ?? number(probe.format?.duration);
  if (!(duration > 0)) throw new Error('No usable video duration');
  const a = number(audio?.start_time), v = number(video.start_time);
  const offset = external || a === null || v === null ? null : round(a - v);
  const audioSec = number(audio?.duration) ?? (external ? number(audioProbe.format?.duration) : null);
  const diff = sample ? null : round(duration - plan.duration);
  const findings = [];
  if (!sample && Math.abs(diff) > 0.45) findings.push('Video vs planned presenter duration differs by >450 ms');
  if (!audio) findings.push('No embedded audio. Check the original export or separate narration.');
  else if (offset === null && !external) findings.push('Unknown A/V stream start offset. Silence times assume zero offset.');
  else if (Math.abs(offset) > 0.08) findings.push('A/V stream start offset exceeds 80 ms. Verify by playback.');
  if (audioSec !== null && Math.abs(audioSec - duration) > 0.45) findings.push('Audio and video durations differ by >450 ms');
  const input = src => ['-nostdin', '-hide_banner', '-nostats', '-xerror', '-protocol_whitelist', 'file', '-noautorotate', '-i', src];
  const intervals = audio ? silence(input(external ?? file), offset ?? 0, duration) : [];
  if (intervals.some(s => s.endSec - s.startSec >= duration - 0.05)) findings.push('Entire clip appears silent');
  const region = values['mouth-roi'] === undefined ? null : inspectRegion(input(file), values['mouth-roi'], video, intervals);
  const report = {
    episodeId: id, file: path.basename(file), width: video.width, height: video.height,
    plannedSec: sample ? null : plan.duration, videoSec: round(duration), durationDeltaSec: diff,
    hasEmbeddedAudio: probe.streams.some(s => s.codec_type === 'audio'), audioSec, audioMinusVideoStartSec: offset,
    audioSource: external ? 'presenter.audioSrc (external playback from zero, stream offset not comparable)'
      : audio ? 'embedded' : 'missing',
    subtitleChars: plan.count, estimatedCharsPerSec: plan.count && (sample || Math.abs(diff) <= 0.45) && audio
      ? round(plan.count / duration) : null,
    paceBasis: sample ? 'Sample text letters and digits / full clip seconds including pauses.' : 'Subtitle letters and digits / full video seconds including pauses. Verify same script.',
    silenceDb: -40, minSilenceSec: 0.25, silenceIntervals: intervals, mouthRegion: region,
    reviewWindows: plan.markers.filter(m => m.atSec < duration).map(m => ({
      ...m, startSec: round(Math.max(0, m.atSec - 0.5)), endSec: round(Math.min(duration, m.atSec + 0.5)),
    })),
    findings,
  };
  const dir = values.out ?? path.join('private_assets', 'qa');
  fs.mkdirSync(dir, { recursive: true });
  const target = path.join(dir, sample ? `${id}.sample.json` : `${id}.presenter.json`);
  fs.writeFileSync(target, JSON.stringify(report, null, 2) + '\n');
  console.log(`${target} · ${report.videoSec}s · ${intervals.length} silences · ${report.reviewWindows.length} review windows`);
  if (report.estimatedCharsPerSec !== null) console.log(`Estimated pace: ${report.estimatedCharsPerSec} chars/s, including pauses.`);
  for (const message of findings) console.warn(`[REVIEW] ${message}`);
  if (values.strict && findings.length) process.exitCode = 1;
}

try { main(); } catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
