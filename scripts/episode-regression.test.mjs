import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { buildTtsScenes } from './tts-core.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const glossary = read('pronunciation/glossary.json');
const [ep1, ep2] = ['ep01_meniscus_tear', 'ep02_ajay_mitchell_acl'];
for (const id of [ep1, ep2]) {
  test(id + ' reproduces its prepared script with continuous speech', () => {
    const doc = read('episodes/' + id + '/episode.json');
    const segments = buildTtsScenes(doc, glossary);
    const committed = read('episodes/' + id + '/tts_scenes_heygen.json');
    assert.deepEqual(segments, committed.scenes);
    assert.deepEqual(committed.heygenBrandGlossary, glossary.brandGlossary);
    const at = key => segments.filter(x => x.episodeSceneId === key).map(x => x.ttsSafeInput);
    if (id === ep1) {
      assert.match(at('anatomy')[0], /避震器，专门/);
      assert.match(at('injury_mechanism')[0], /羽球、网球、匹克球/);
      assert.match(at('treatment_injection')[0], /修复，像是/);
      assert.match(at('treatment_surgery')[0], /伸不直，就得/);
    } else {
      assert.equal(at('injury_mechanism').length, 1);
      assert.match(at('injury_mechanism')[0], /的时候，如果.+一扭，韧带瞬间就会超过负荷/);
      assert.match(at('treatment_prehab')[0], /血流充足.+高浓度葡萄糖或P-R-P/);
      assert.match(at('summary_return')[0], /精准评估、按阶段复健，把肌力/);
    }
  });
}

test('a missing local MP4 is allowed in a static check only', t => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'hao-validate-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  fs.mkdirSync(path.join(cwd, 'episodes', 'test'), { recursive: true });
  fs.mkdirSync(path.join(cwd, 'pronunciation'));
  fs.writeFileSync(path.join(cwd, 'episodes', 'test', 'episode.json'),
    JSON.stringify({ presenter: { videoSrc: 'dr_hao_test.mp4' }, scenes: [], cover: {}, audioBed: {} }));
  fs.writeFileSync(path.join(cwd, 'pronunciation', 'glossary.json'), JSON.stringify(glossary));
  const run = (...args) => spawnSync(process.execPath, [path.join(root, 'scripts/validate-episode.mjs'), 'test', ...args],
    { cwd, encoding: 'utf8' });
  const normal = run();
  assert.equal(normal.status, 0, normal.stderr);
  assert.match(normal.stdout, /Static checks only/);
  const strict = run('--require-media');
  assert.equal(strict.status, 1);
  assert.match(strict.stderr, /Missing asset/);
});
