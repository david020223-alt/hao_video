import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { RenderMode } from '../../schema/episode';
import { TOKENS } from '../../theme/tokens';
import { AnatomyCard } from './AnatomyCard';
import { VideoStageCard } from './VideoStageCard';

interface PlaceholderReviewCardProps {
  indexLabel: string;
  heading: string;
  statusBadge: string;
  bullets: string[];
  complianceNote: string;
  mode: RenderMode;
  finalMedia?: {
    kind: 'image' | 'video';
    src: string;
    topBadge: string;
    disclaimer: string;
  };
}

export const PlaceholderReviewCard: React.FC<PlaceholderReviewCardProps> = ({
  indexLabel,
  heading,
  statusBadge,
  bullets,
  complianceNote,
  mode,
  finalMedia,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (mode === 'final' && finalMedia) {
    if (finalMedia.kind === 'video') {
      return (
        <VideoStageCard
          topBadge={finalMedia.topBadge}
          videoSrc={finalMedia.src}
          disclaimer={finalMedia.disclaimer}
        />
      );
    }
    return (
      <AnatomyCard
        imageSrc={finalMedia.src}
        topBadge={finalMedia.topBadge}
        disclaimer={finalMedia.disclaimer}
      />
    );
  }

  const cardEnter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 150 },
    durationInFrames: 18,
  });

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        borderRadius: TOKENS.radii.card,
        border: `4px solid ${TOKENS.colors.goldPrimary}`,
        background:
          'linear-gradient(160deg, rgba(12, 30, 92, 0.96) 0%, rgba(5, 14, 48, 0.98) 100%)',
        padding: 14,
        display: 'flex',
        opacity: cardEnter,
        transform: `translateY(${interpolate(cardEnter, [0, 1], [12, 0])}px)`,
        boxShadow: '0 16px 40px rgba(0, 0, 0, 0.48)',
        fontFamily: TOKENS.font.family,
      }}
    >
      <div
        style={{
          flex: 1,
          borderRadius: TOKENS.radii.innerCard,
          border: '1.5px solid rgba(247, 209, 23, 0.34)',
          padding: '28px 34px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 28,
        }}
      >
        {/* Clean broadcast title header (zero placeholder / review-status labels) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 9,
              height: 48,
              borderRadius: 999,
              backgroundColor: TOKENS.colors.goldPrimary,
              boxShadow: '0 0 12px rgba(247, 209, 23, 0.5)',
              flexShrink: 0,
            }}
          />
          <div
            style={{
              fontSize: 46,
              fontWeight: 900,
              color: TOKENS.colors.goldPrimary,
              lineHeight: 1.15,
              letterSpacing: '0.02em',
            }}
          >
            {heading}
          </div>
        </div>

        {/* Large, airy, mobile-first clinical bullet points */}
        <div
          style={{
            paddingLeft: 4,
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
          }}
        >
          {bullets.map((bullet, idx) => {
            const itemFade = interpolate(
              frame,
              [6 + idx * 5, 14 + idx * 5],
              [0, 1],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
            );
            return (
              <div
                key={`${bullet}-${idx}`}
                style={{
                  opacity: itemFade,
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 16,
                  fontSize: 38,
                  fontWeight: 900,
                  color: TOKENS.colors.textPrimary,
                  lineHeight: 1.28,
                }}
              >
                <span
                  style={{
                    color: TOKENS.colors.goldPrimary,
                    fontSize: 38,
                    lineHeight: 1.22,
                    flexShrink: 0,
                  }}
                >
                  •
                </span>
                <span>{bullet}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
