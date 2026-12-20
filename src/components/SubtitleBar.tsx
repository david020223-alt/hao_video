import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { SubtitleCue } from '../schema/episode';
import { TOKENS } from '../theme/tokens';

interface SubtitleBarProps {
  subtitles: SubtitleCue[];
}

/**
 * Splits text containing 【highlighted】 markers into styled inline spans.
 */
function parseHighlightedText(text: string): { content: string; highlight: boolean }[] {
  const parts: { content: string; highlight: boolean }[] = [];
  const regex = /【([^】]+)】/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({
        content: text.slice(lastIndex, match.index),
        highlight: false,
      });
    }
    parts.push({
      content: match[1],
      highlight: true,
    });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push({
      content: text.slice(lastIndex),
      highlight: false,
    });
  }

  return parts;
}

export const SubtitleBar: React.FC<SubtitleBarProps> = ({ subtitles }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  const activeCue = subtitles.find(
    (cue) => currentSec >= cue.startSec && currentSec < cue.endSec,
  );

  if (!activeCue) {
    return null;
  }

  const cueLocalFrames = (currentSec - activeCue.startSec) * fps;
  const cueRemainingFrames = (activeCue.endSec - currentSec) * fps;
  const fadeIn = interpolate(cueLocalFrames, [0, 6], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(cueRemainingFrames, [0, 5], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const translateY = interpolate(cueLocalFrames, [0, 7], [8, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const segments = parseHighlightedText(activeCue.text);

  return (
    <div
      style={{
        position: 'absolute',
        top: TOKENS.layout.subtitleTop,
        left: 64,
        right: 64,
        minHeight: 140,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        opacity: Math.min(fadeIn, fadeOut),
        transform: `translateY(${translateY}px)`,
        fontFamily: TOKENS.font.family,
        zIndex: 30,
      }}
    >
      <div
        style={{
          fontSize: 44,
          fontWeight: 700,
          lineHeight: 1.42,
          letterSpacing: '0.02em',
          color: TOKENS.colors.textPrimary,
          textShadow: '0 4px 18px rgba(0, 0, 0, 0.72)',
          whiteSpace: 'pre-line',
        }}
      >
        {segments.map((seg, i) => (
          <span
            key={i}
            style={{
              color: seg.highlight
                ? TOKENS.colors.goldBright
                : TOKENS.colors.textPrimary,
              fontWeight: seg.highlight ? 800 : 700,
            }}
          >
            {seg.content}
          </span>
        ))}
      </div>
    </div>
  );
};
