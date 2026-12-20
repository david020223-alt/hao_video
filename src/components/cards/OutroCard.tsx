import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { TOKENS } from '../../theme/tokens';

interface OutroCardProps {
  brandTitle: string;
  website: string;
  tagline?: string;
}

export const OutroCard: React.FC<OutroCardProps> = ({
  brandTitle,
  website,
  tagline,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleEnter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 120 },
    durationInFrames: 24,
  });

  const lineWidth = interpolate(frame, [6, 26], [0, 320], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const urlOpacity = interpolate(frame, [14, 28], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: TOKENS.font.family,
        padding: 64,
        textAlign: 'center',
      }}
    >
      <div
        style={{
          fontSize: 56,
          fontWeight: 800,
          color: TOKENS.colors.textPrimary,
          letterSpacing: '0.06em',
          opacity: titleEnter,
          transform: `translateY(${interpolate(titleEnter, [0, 1], [16, 0])}px)`,
        }}
      >
        {brandTitle}
      </div>

      {/* Thin horizontal warm-gold divider */}
      <div
        style={{
          marginTop: 28,
          marginBottom: 28,
          height: 3,
          width: lineWidth,
          backgroundColor: TOKENS.colors.goldPrimary,
          borderRadius: 2,
        }}
      />

      <div
        style={{
          fontSize: 44,
          fontWeight: 700,
          color: TOKENS.colors.goldPrimary,
          letterSpacing: '0.04em',
          opacity: urlOpacity,
        }}
      >
        {website}
      </div>

      {tagline && (
        <div
          style={{
            marginTop: 30,
            fontSize: 24,
            fontWeight: 500,
            color: TOKENS.colors.textMuted,
            opacity: urlOpacity,
            letterSpacing: '0.03em',
          }}
        >
          {tagline}
        </div>
      )}
    </AbsoluteFill>
  );
};
