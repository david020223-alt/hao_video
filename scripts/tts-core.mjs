function stripMarkers(text) {
  return text
    .replace(/[【】]/g, '')
    .replace(/\n+/g, '，')
    .replace(/([？！。])，/g, '$1')
    .replace(/，，+/g, '，')
    .trim();
}

function toTtsSafe(tradText, glossary) {
  let out = stripMarkers(tradText);
  const appliedRules = [];

  // 1. Apply phrase rules (longest first to avoid partial shadowing)
  const sortedRules = [...glossary.phraseRules].sort(
    (a, b) => b.source.length - a.source.length,
  );
  for (const rule of sortedRules) {
    if (out.includes(rule.source)) {
      out = out.split(rule.source).join(rule.tts);
      appliedRules.push(`${rule.source} -> ${rule.tts}`);
    }
  }

  // 2. Character-level Traditional -> Simplified fallback
  let simplified = '';
  for (const ch of out) {
    simplified += glossary.charFallbacks[ch] ?? ch;
  }

  // Normalize delivery punctuation only. The audio still needs a listening test.
  const hadExclamation = /[！!]/.test(simplified);
  if (hadExclamation) {
    simplified = simplified.replace(/[！!]/g, '。').replace(/。。+/g, '。');
    appliedRules.push('！ -> 。 (Uf2xL9hfB04 穩重平順語氣防過度咬字)');
  }

  // Clean spacing around acronyms
  simplified = simplified.replace(/\s+/g, ' ').trim();
  return { ttsText: simplified, appliedRules };
}

// Permit changes to reading pauses, but catch omissions or stale medical wording.
// Keep digits, decimal points, ranges, signs and units in the comparison.
const comparable = (s) => s.replace(/[【】\s，。？！、；：!?]/gu, '');

function spokenGroups(scene) {
  const cues = scene.subtitles ?? [];
  if (scene.ttsSegments !== undefined) {
    const groups = scene.ttsSegments;
    if (!Array.isArray(groups) || !groups.length ||
        groups.some((s) => typeof s !== 'string' || !comparable(s))) {
      throw new Error(`${scene.id}: ttsSegments must contain nonempty spoken text`);
    }
    if (comparable(groups.join('')) !== comparable(cues.map((c) => c.text).join(''))) {
      throw new Error(`${scene.id}: ttsSegments and subtitles differ in wording or order`);
    }
    return groups.map((s) => stripMarkers(s).replace(/([^？！。!?])$/, '$1。'));
  }
  // Keep legacy cue grouping for scenes without an explicit spoken version.
  const groups = [];
  for (let i = 0; i < cues.length; i += 2) {
    groups.push(cues.slice(i, i + 2)
      .map((c) => stripMarkers(c.text))
      .join('。')
      .replace(/([？！。])。/g, '$1')
      .replace(/([^？！。])$/, '$1。'));
  }
  return groups;
}

export function spokenLength(s) {
  return s.replace(/[【】\s，。？！、—…\-·|()（）]/gu, '').length;
}

export function buildTtsScenes(episode, glossary) {
  const scenesOut = [];
  let sceneCounter = 1;
  for (const scene of episode.scenes) {
    for (const tradJoined of spokenGroups(scene)) {
      const { ttsText, appliedRules } = toTtsSafe(tradJoined, glossary);
      scenesOut.push({
        heygenSceneIndex: sceneCounter++,
        episodeSceneId: scene.id,
        chapter: `${scene.index ?? ''} | ${scene.breadcrumb ?? ''}`.trim(),
        traditionalSubtitleRef: tradJoined,
        ttsSafeInput: ttsText,
        appliedRules,
      });
    }
  }
  return scenesOut;
}
