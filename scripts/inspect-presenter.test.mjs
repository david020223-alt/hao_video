import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const script = fileURLToPath(new URL('./inspect-presenter.mjs', import.meta.url));
const skip = ['ffmpeg', 'ffprobe'].some(bin => spawnSync(bin, ['-version']).status !== 0)
  ? 'Install FFmpeg and ffprobe for synthetic media checks' : false;

function fixture(t) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'hao-media-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  fs.mkdirSync(path.join(cwd, 'episodes', 'demo'), { recursive: true });
  fs.mkdirSync(path.join(cwd, 'public'));
  const videoSrc = 'two seconds.mp4';
  const video = path.join('public', videoSrc);
  const write = (audioSrc, durationSec = 2) => fs.writeFileSync(path.join(cwd, 'episodes', 'demo', 'episode.json'),
    JSON.stringify({ presenter: { videoSrc, audioSrc }, scenes: [
      { id: 'demo', durationSec, subtitles: [
        { startSec: 0, text: '【甲】' }, { startSec: 0.5, text: '乙' }, { startSec: 1, text: '丙丁！' },
      ], ttsSegments: ['甲乙丙丁。'] },
      { id: 'end', durationSec: 3, stage: { type: 'outro' } },
    ] }));
  write();
  const generate = (...args) => {
    const r = spawnSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'testsrc2=size=96x64:rate=10:duration=2', ...args],
      { cwd, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
  };
  const inspect = (...args) => spawnSync(process.execPath, [script, 'demo', ...args], { cwd, encoding: 'utf8' });
  const report = (dir = 'private_assets/qa') => JSON.parse(fs.readFileSync(path.join(cwd, dir, 'demo.presenter.json')));
  return { cwd, generate, video, write, inspect, report };
}

test('synthetic clip reports silent tail, movement and subtitle windows without guessing a TTS cut', { skip }, t => {
  const f = fixture(t);
  f.generate('-f', 'lavfi', '-i', 'sine=duration=0.8,apad=whole_dur=2', '-c:v', 'mpeg4', '-c:a', 'aac', f.video);
  const result = f.inspect('--strict', '--mouth-roi', '0,0,96,64');
  assert.equal(result.status, 0, result.stderr);
  const report = f.report();
  assert.equal(report.videoSec, 2);
  assert.equal(report.estimatedCharsPerSec, 2);
  assert.equal(report.audioMinusVideoStartSec, 0);
  assert.equal(report.reviewWindows.length, 2);
  assert.equal(report.reviewWindows[1].ttsStart, false);
  assert.equal(report.silenceIntervals.length, 1);
  const tail = report.silenceIntervals[0];
  assert.ok(Math.abs(tail.startSec - 0.8) < 0.04 && tail.endSec > 1.95);
  assert.ok(tail.peakMeanAbsLumaDelta > 0 && tail.peakAtSec > tail.startSec);
  assert.equal(f.inspect('--mouth-roi', '0,0,128,64').status, 2);
  assert.equal(f.inspect('--mouth-roi', '0,0,1,1;null').status, 2);
});

test('honors external narration unless --video selects a standalone silent export', { skip }, t => {
  const f = fixture(t);
  f.generate('-f', 'lavfi', '-i', 'sine=duration=2', '-map', '0:v', '-c:v', 'mpeg4', f.video,
    '-map', '1:a', 'public/narration.wav');
  f.write('narration.wav');
  const external = f.inspect('--strict');
  assert.equal(external.status, 0, external.stderr);
  assert.match(f.report().audioSource, /external/);
  assert.equal(f.report().audioMinusVideoStartSec, null);
  assert.equal(f.inspect('--strict', '--out', 'results', '--video', f.video).status, 1);
  assert.equal(f.report('results').audioSource, 'missing');
  assert.equal(f.inspect('--video', f.video).status, 0);
  assert.equal(f.inspect('--video', 'missing.mp4').status, 2);
});

test('offset and timeline drift are actionable findings, not lip-sync scores', { skip }, t => {
  const f = fixture(t);
  f.generate('-itsoffset', '0.25', '-f', 'lavfi', '-i', 'sine=duration=1.75', '-c:v', 'mpeg4', '-c:a', 'aac', f.video);
  f.write(undefined, 3.5);
  const result = f.inspect('--strict');
  assert.equal(result.status, 1, result.stderr);
  const report = f.report();
  assert.equal(report.estimatedCharsPerSec, null);
  assert.ok(report.audioMinusVideoStartSec > 0.18);
  assert.ok(report.findings.some(s => s.includes('offset')));
  assert.ok(report.findings.some(s => s.includes('planned')));
});

test('a trial clip uses its own transcript for pace and has no episode review windows', { skip }, t => {
  const f = fixture(t);
  f.generate('-f', 'lavfi', '-i', 'sine=duration=2', '-c:v', 'mpeg4', '-c:a', 'aac', f.video);
  fs.writeFileSync(path.join(f.cwd, 'sample.txt'), '甲乙，丙丁。甲乙？');
  f.write(undefined, 10);
  const result = f.inspect('--video', f.video, '--sample-text', 'sample.txt', '--strict');
  assert.equal(result.status, 0, result.stderr);
  const report = JSON.parse(fs.readFileSync(path.join(f.cwd, 'private_assets/qa/demo.sample.json')));
  assert.equal(report.estimatedCharsPerSec, 3);
  assert.equal(report.durationDeltaSec, null);
  assert.deepEqual(report.reviewWindows, []);
  assert.equal(f.inspect('--sample-text', 'sample.txt').status, 2);
});
