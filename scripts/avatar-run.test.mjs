import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { buildTtsScenes } from './tts-core.mjs';

const cli = fileURLToPath(new URL('./avatar-run.mjs', import.meta.url));
const qa = 'private_assets/qa/test';
const settingsFile = qa + '/settings.json';
const preparedFile = 'episodes/test/tts_scenes_heygen.json';
const episodeFile = 'episodes/test/episode.json';

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'hao-avatar-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const run = (command, id = 'test', ok = true) => {
    const r = spawnSync(process.execPath, [cli, command, id], { cwd, encoding: 'utf8' });
    assert.equal(r.status, ok ? 0 : 1, r.stderr + ' ' + r.stdout);
    return r;
  };
  const read = p => JSON.parse(readFileSync(join(cwd, p), 'utf8'));
  const write = (p, value) => writeFileSync(join(cwd, p), JSON.stringify(value));
  for (const p of ['episodes/test', 'public', 'pronunciation', 'raw_footage']) {
    mkdirSync(join(cwd, p), { recursive: true });
  }
  const ep = { id: 'test', presenter: { videoSrc: 'sample.mp4' },
    scenes: [{ id: 'intro', subtitles: [{ text: '大家好！' }] }] };
  const glossary = { phraseRules: [], charFallbacks: {}, brandGlossary: [] };
  write(episodeFile, ep);
  write('pronunciation/glossary.json', glossary);
  write(preparedFile, { episodeId: ep.id, scenes: buildTtsScenes(ep, glossary), heygenBrandGlossary: [] });
  // Byte fixtures only. Media decoding is handled by inspect-presenter.
  write('public/sample.mp4', 'v1');
  write('raw_footage/photo.jpg', 'image1');
  write('raw_footage/sample.wav', 'audio1');
  const settings = { runId: 'A-01', engine: '6', lookType: 'photo', look: 'look1', motionStyle: 'natural',
    voice: 'source', prompt: '', audio: 'take1', reference: 'ref1',
    audioFile: 'raw_footage/sample.wav', referenceFile: 'raw_footage/photo.jpg' };
  run('plan');
  write(settingsFile, settings);
  return { cwd, run, read, write, settings, fail: command => run(command, 'test', false).stderr };
}

test('plan keeps existing settings and separates motion from pace experiments', t => {
  const { read, run, settings } = fixture(t);
  run('plan');
  assert.deepEqual(read(settingsFile), settings);
  const p = read(qa + '/plan.json');
  assert.deepEqual(p.pace.map(x => x.targetCps), [5.15, 5.8, 6.3]);
  assert.equal(new Set(p.photo.map(x => x.reference + x.prompt)).size, 4);
  assert.equal(p.video.length, 2);
});

test('record is exclusive, verify ignores regeneration time but detects changed words or settings', t => {
  const { write, read, run, fail, settings } = fixture(t);
  assert.match(fail('verify'), /ENOENT/);
  run('record');
  assert.match(fail('record'), /runId/);
  write(preparedFile, { ...read(preparedFile), generatedAt: 'new' });
  run('verify');
  write(settingsFile, { ...settings, voice: 'new-voice' });
  assert.match(fail('verify'), /settings/);
  write(settingsFile, settings);
  const ep = read(episodeFile);
  ep.scenes[0].subtitles[0].text = '早安！';
  write(episodeFile, ep);
  assert.match(fail('verify'), /prepare:tts/);
  write(preparedFile, { ...read(preparedFile), scenes: buildTtsScenes(ep, read('pronunciation/glossary.json')) });
  assert.match(fail('verify'), /spokenSha256/);
});

test('files changed under the same names are detected independently', t => {
  const { run, write, settings, fail } = fixture(t);
  run('record');
  write(settings.referenceFile, 'image2');
  write(settings.audioFile, 'audio2');
  write('public/sample.mp4', 'v2');
  assert.match(fail('verify'), /presenter, inputAudio, reference/);
});

test('no traversal, URLs, or recording against an out-of-date prepared script', t => {
  const { run, write, read, settings, fail } = fixture(t);
  assert.match(run('plan', '../test', false).stderr, /episodeId/);
  write(settingsFile, { ...settings, runId: '../fake' });
  assert.match(fail('record'), /runId/);
  for (const audioFile of ['raw_footage/../package.json', 'https://example.org/file']) {
    write(settingsFile, { ...settings, audioFile });
    assert.match(fail('record'), /路徑/);
  }
  write(settingsFile, settings);
  write(preparedFile, { ...read(preparedFile), scenes: [] });
  assert.match(fail('record'), /prepare:tts/);
});

test('symbolic links cannot redirect private output', { skip: process.platform === 'win32' }, t => {
  const { cwd, fail } = fixture(t);
  symlinkSync(join(cwd, 'public'), join(cwd, qa, 'runs'));
  assert.match(fail('record'), /符號連結/);
});
