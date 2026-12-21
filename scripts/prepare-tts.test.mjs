import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, copyFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

function prepare(t, cues, ttsSegments) {
  const cwd = mkdtempSync(join(tmpdir(), 'hao-tts-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const dir = join(cwd, 'episodes', 'sample');
  mkdirSync(dir, { recursive: true });
  mkdirSync(join(cwd, 'pronunciation'));
  copyFileSync(new URL('../pronunciation/glossary.json', import.meta.url), join(cwd, 'pronunciation', 'glossary.json'));
  const scene = { id: 'test', subtitles: cues.map(text => ({ text })), ttsSegments };
  writeFileSync(join(dir, 'episode.json'), JSON.stringify({ id: 'sample', scenes: [scene] }));
  const result = spawnSync(process.execPath, [fileURLToPath(new URL('./prepare-tts.mjs', import.meta.url)), 'sample'],
    { cwd, encoding: 'utf8' });
  const output = join(dir, 'tts_scenes_heygen.json');
  const scenes = existsSync(output) ? JSON.parse(readFileSync(output, 'utf8')).scenes : undefined;
  return { status: result.status, stderr: result.stderr, scenes };
}

test('legacy scenes retain two-cue groups and exclamation normalization', t => {
  const r = prepare(t, ['甲', '乙！', '丙？']);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.scenes.map(s => s.ttsSafeInput), ['甲。乙。', '丙？']);
});

test('one spoken sentence can cross three subtitle cues and preserve emphasis markers on screen', t => {
  const r = prepare(t, ['如果【甲】', '乙', '就丙！'], ['如果甲、乙，就丙！']);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.scenes.map(s => s.ttsSafeInput), ['如果甲、乙，就丙。']);
});

test('the glossary still applies to custom segments', t => {
  const r = prepare(t, ['ACL', '甲'], ['ACL。', '甲。']);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.scenes.map(s => s.ttsSafeInput), ['前十字韧带。', '甲。']);
});

test('invalid or out-of-date spoken text fails before writing output', t => {
  for (const x of [[], null, '甲乙', [''], ['。'], ['乙甲'], ['甲'], [42]]) {
    const r = prepare(t, ['甲', '乙'], x);
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, /ttsSegments/);
    assert.equal(r.scenes, undefined);
  }
  const r = prepare(t, ['1.5'], ['15']);
  assert.notEqual(r.status, 0);
  assert.equal(r.scenes, undefined);
});

test('35 is an advisory threshold, never an automatic cut', t => {
  const r = prepare(t, ['甲'.repeat(35), '乙'.repeat(36)], ['甲'.repeat(35), '乙'.repeat(36)]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.scenes.length, 2);
  assert.match(r.stderr, /TTS #2: 36 chars/);
  assert.doesNotMatch(r.stderr, /TTS #1:/);
});
