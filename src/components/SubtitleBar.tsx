import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { SubtitleCue } from '../schema/episode';
import { TOKENS } from '../theme/tokens';

interface SubtitleBarProps {
  subtitles: SubtitleCue[];
  /** Adds a subtle dark frosted backdrop when subtitles sit directly over full-width video */
  overVideo?: boolean;
}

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

export const SubtitleBar: React.FC<SubtitleBarProps> = ({
  subtitles,
  overVideo = false,
}) => {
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
  const fadeIn =
    activeCue.startSec === 0
      ? 1
      : interpolate(cueLocalFrames, [0, 2], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
  const fadeOut = interpolate(cueRemainingFrames, [0, 2], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const translateY =
    activeCue.startSec === 0
      ? 0
      : interpolate(cueLocalFrames, [0, 3], [4, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  const segments = parseHighlightedText(activeCue.text);

  return (
    <div
      style={{
        position: 'absolute',
        top: overVideo ? 1448 : TOKENS.layout.subtitleTop,
        left: overVideo ? 40 : TOKENS.layout.paddingLeft,
        width: overVideo ? TOKENS.canvas.width - 80 : TOKENS.layout.contentWidth,
        minHeight: 128,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        opacity: Math.min(fadeIn, fadeOut),
        transform: `translateY(${translateY}px)`,
        fontFamily: TOKENS.font.family,
        zIndex: 45,
      }}
    >
      <div
        style={{
          fontSize: 42,
          fontWeight: 800,
          lineHeight: 1.34,
          letterSpacing: '0.02em',
          color: TOKENS.colors.textPrimary,
          textShadow: '0 4px 18px rgba(0, 0, 0, 0.92)',
          whiteSpace: 'pre-line',
          padding: overVideo ? '10px 26px' : undefined,
          borderRadius: overVideo ? 20 : undefined,
          backgroundColor: overVideo ? 'rgba(4, 12, 48, 0.78)' : undefined,
          border: overVideo ? '1.5px solid rgba(247, 209, 23, 0.45)' : undefined,
        }}
      >
        {segments.map((seg, i) => (
          <span
            key={i}
            style={{
              color: seg.highlight
                ? TOKENS.colors.goldPrimary
                : TOKENS.colors.textPrimary,
              fontWeight: 900,
            }}
          >
            {seg.content}
          </span>
        ))}
      </div>
    </div>
  );
};
