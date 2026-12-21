#!/usr/bin/env node
// Local records only. Never reads HeyGen credentials or sends media to a service.
import { createHash } from 'node:crypto';
import { createReadStream, lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { buildTtsScenes } from './tts-core.mjs';

const template = {
  runId: '', engine: '', lookType: '', look: '', motionStyle: '', voice: '',
  prompt: '', audio: '', reference: '', audioFile: '', referenceFile: '',
};

function createPlan(episodeId) {
  return {
    episodeId,
    instructions: [
      '先在授權的環境選一段 10–15 秒、帶自然停頓的口播。A、D 的 original-prompt 代表目前實際指令，請填入相同原文，不要直接貼代號。',
      '照片實驗全程用同一份音檔，固定引擎、語速、裁切、解析度、動作強度與場景數。每次只比較一個變因。',
      'A/B、C/D 比較提示，A/D、B/C 比較底圖。原提示已空白可只比 B/C。另可用同圖同音檔對照空白與單一動作，開場詞請配合實際音檔。',
      '分開測語速。保持台詞、聲線、外觀和引擎一致，重新錄製或生成音檔後量測字數與秒數。目標值不是 HeyGen 的倍速。',
      '影片實驗固定同一 Look、引擎、音檔與空白提示，僅更換動作參考。若模式不支援更換，另列整組比較。',
      '盲看原檔、再對照成片。記下停頓時嘴動、表情、視線、重複姿勢及接點的秒數。',
      '每組用不同 runId 和檔名，於 settings.json 填寫實際設定與本機版本代號。請勿填入金鑰、後台網址或個資。',
    ],
    photo: [
      { trial: 'A', reference: 'original', prompt: 'original-prompt' },
      { trial: 'B', reference: 'original', prompt: '' },
      { trial: 'C', reference: 'relaxed-closed-lips', prompt: '' },
      { trial: 'D', reference: 'relaxed-closed-lips', prompt: 'original-prompt' },
    ],
    optionalCue: ['', 'On “大家好”, give a brief, gentle smile, then relax into an attentive expression.'],
    pace: [5.15, 5.8, 6.3].map((targetCps, i) => ({ trial: 'P' + (i + 1), targetCps })),
    video: [
      { trial: 'V1', reference: 'original-motion', prompt: '' },
      { trial: 'V2', reference: 'continuous-direct-to-camera', prompt: '' },
    ],
  };
}

// Every component must be local, including non-existent output paths and their parents.
function localPath(relative) {
  let p = process.cwd();
  for (const part of relative.split('/')) {
    if (!part || /[\\:\x00-\x1f]|[. ]$/.test(part)) throw new Error('路徑必須在專案內，並使用 / 分隔');
    p = join(p, part);
    if (lstatSync(p, { throwIfNoEntry: false })?.isSymbolicLink()) throw new Error('不接受符號連結');
  }
  return p;
}

function checkId(id) {
  if (typeof id !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,99}$/.test(id)) {
    throw new Error('episodeId 或 runId 請使用英數字、底線與連字號，以英數字開頭');
  }
}

const read = path => JSON.parse(readFileSync(localPath(path), 'utf8').replace(/^\uFEFF/, ''));
function save(path, data, exclusive = true) {
  writeFileSync(localPath(path), JSON.stringify(data, null, 2) + '\n',
    { flag: exclusive ? 'wx' : 'w', mode: 0o600 });
}

function readSettings(file) {
  const settings = read(file);
  checkId(settings?.runId);
  if (!['photo', 'video'].includes(settings.lookType)) throw new Error('lookType 請填 photo 或 video');
  for (const key of Object.keys(template)) {
    if (key.endsWith('File') && settings[key] === undefined) continue;
    if (typeof settings[key] !== 'string' || (key !== 'prompt' && !key.endsWith('File') && !settings[key].trim())) {
      throw new Error('請填寫本機設定欄位 ' + key);
    }
  }
  if (Object.keys(settings).some(key => !Object.hasOwn(template, key))) throw new Error('settings.json 含未知欄位');
  return settings;
}

const digest = object => createHash('sha256').update(JSON.stringify(object)).digest('hex');
async function media(file) {
  if (typeof file !== 'string' || !/^(public|private_assets|raw_footage)\//.test(file)) {
    throw new Error('素材請填專案內 public/、private_assets/ 或 raw_footage/ 相對路徑');
  }
  const path = localPath(file);
  const stat = lstatSync(path);
  if (!stat.isFile() || !stat.size) throw new Error('需要非空白的素材檔');
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return { file, bytes: stat.size, sha256: hash.digest('hex') };
}

async function snapshot(episodeId, ep, settings) {
  const tts = read('episodes/' + episodeId + '/tts_scenes_heygen.json');
  const glossary = read('pronunciation/glossary.json');
  const expected = buildTtsScenes(ep, glossary);
  if (!expected.length || tts.episodeId !== ep.id || !isDeepStrictEqual(tts.scenes, expected) ||
      !isDeepStrictEqual(tts.heygenBrandGlossary, glossary.brandGlossary)) {
    throw new Error('配音稿與來源不符，請先執行 npm run prepare:tts -- ' + episodeId);
  }
  const { videoSrc, audioSrc } = ep.presenter;
  if (!videoSrc || !/\.mp4$/i.test(videoSrc)) throw new Error('請設定 presenter.videoSrc 指向實際的 MP4');
  return {
    episodeId, settings,
    spokenSha256: digest(expected.map(s => [s.episodeSceneId, s.ttsSafeInput])),
    glossarySha256: digest(glossary.brandGlossary),
    presenter: await media('public/' + videoSrc),
    externalAudio: audioSrc ? await media('public/' + audioSrc) : null,
    inputAudio: settings.audioFile ? await media(settings.audioFile) : null,
    reference: settings.referenceFile ? await media(settings.referenceFile) : null,
  };
}

async function main([command, id, ...extra]) {
  if (!['plan', 'record', 'verify'].includes(command) || !id || extra.length) {
    throw new Error('Usage: node scripts/avatar-run.mjs plan|record|verify <episodeId>');
  }
  checkId(id);
  const ep = read('episodes/' + id + '/episode.json');
  if (ep.id !== id) throw new Error('episode.json 的 id 和目錄名稱不一致');
  const dir = 'private_assets/qa/' + id;
  const settingsFile = dir + '/settings.json';
  if (command === 'plan') {
    mkdirSync(localPath(dir), { recursive: true, mode: 0o700 });
    const plan = createPlan(id);
    save(dir + '/plan.json', plan, false);
    if (!lstatSync(localPath(settingsFile), { throwIfNoEntry: false })) save(settingsFile, template);
    console.log(JSON.stringify(plan, null, 2));
    console.log('填寫 ' + settingsFile + '，已填寫的內容會保留。');
    return;
  }
  const settings = readSettings(settingsFile);
  const path = dir + '/runs/' + settings.runId + '.json';
  if (command === 'record') {
    const inputs = await snapshot(id, ep, settings);
    mkdirSync(localPath(dir + '/runs'), { recursive: true, mode: 0o700 });
    save(path, { version: 1, recordedAt: new Date().toISOString(), inputs });
    console.log('已建立本機紀錄 ' + path);
    return;
  }
  const saved = read(path);
  const current = await snapshot(id, ep, settings);
  const changed = Object.keys(current).filter(key => !isDeepStrictEqual(saved.inputs?.[key], current[key]));
  if (saved.version !== 1 || changed.length) throw new Error('紀錄不相符，請核對版本與來源 ' + changed.join(', '));
  console.log('本機設定、配音稿與素材符合 ' + path + '。仍須確認 HeyGen 實際設定與動態表現。');
}

main(process.argv.slice(2)).catch(error => {
  console.error(error.code === 'EEXIST' ? 'runId 已使用，請以新編號記錄。' : error.message);
  process.exitCode = 1;
});
