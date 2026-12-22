import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { TOKENS } from '../../theme/tokens';

interface OutroCardProps {
  brandTitle: string;
  website: string;
  tagline?: string;
  ctaQuestion?: string;
}

export const OutroCard: React.FC<OutroCardProps> = ({
  brandTitle,
  website,
  tagline,
  ctaQuestion,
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
        paddingTop: 64,
        paddingBottom: 220,
        paddingLeft: 64,
        paddingRight: 120,
        textAlign: 'center',
      }}
    >
      <div
        style={{
          fontSize: 58,
          fontWeight: 900,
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
          height: 3.5,
          width: lineWidth,
          backgroundColor: TOKENS.colors.goldPrimary,
          borderRadius: 2,
        }}
      />

      <div
        style={{
          fontSize: 46,
          fontWeight: 800,
          color: TOKENS.colors.goldPrimary,
          letterSpacing: '0.04em',
          opacity: urlOpacity,
        }}
      >
        {website}
      </div>

      {ctaQuestion && (
        <div
          style={{
            marginTop: 34,
            maxWidth: 820,
            padding: '22px 32px',
            borderRadius: 24,
            backgroundColor: 'rgba(12, 30, 92, 0.92)',
            border: `3px solid ${TOKENS.colors.goldPrimary}`,
            boxShadow: '0 12px 32px rgba(0, 0, 0, 0.45)',
            opacity: urlOpacity,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div
            style={{
              fontSize: 24,
              fontWeight: 900,
              color: TOKENS.colors.goldPrimary,
              letterSpacing: '0.06em',
            }}
          >
            留言告訴程皓醫師
          </div>
          <div
            style={{
              fontSize: 34,
              fontWeight: 900,
              color: TOKENS.colors.textPrimary,
              lineHeight: 1.38,
              whiteSpace: 'pre-line',
            }}
          >
            {ctaQuestion}
          </div>
        </div>
      )}

      <div
        style={{
          marginTop: 30,
          padding: '12px 32px',
          borderRadius: TOKENS.radii.pill,
          backgroundColor: TOKENS.colors.goldPrimary,
          color: TOKENS.colors.textDark,
          fontSize: 28,
          fontWeight: 900,
          letterSpacing: '0.04em',
          opacity: urlOpacity,
          boxShadow: '0 8px 24px rgba(247, 209, 23, 0.32)',
        }}
      >
        按讚收藏・追蹤程皓醫師防受傷
      </div>

      {tagline && (
        <div
          style={{
            marginTop: 28,
            fontSize: 24,
            fontWeight: 600,
            color: TOKENS.colors.textSecondary,
            opacity: urlOpacity * 0.85,
            letterSpacing: '0.03em',
          }}
        >
          {tagline}
        </div>
      )}
    </AbsoluteFill>
  );
};
