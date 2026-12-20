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
        backgroundColor: TOKENS.colors.cardDarkBg,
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
          border: `2px dashed ${TOKENS.colors.cardDashedBorder}`,
          padding: '26px 34px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div>
          {/* Top row: Big yellow index + heading side-by-side so it fits 544px stage cleanly */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div
              style={{
                fontSize: 72,
                fontWeight: 900,
                color: TOKENS.colors.goldPrimary,
                lineHeight: 1.0,
              }}
            >
              {indexLabel}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div
                style={{
                  fontSize: 34,
                  fontWeight: 900,
                  color: TOKENS.colors.textPrimary,
                  lineHeight: 1.2,
                }}
              >
                {heading}
              </div>
              <div
                style={{
                  display: 'inline-flex',
                  alignSelf: 'flex-start',
                  padding: '5px 18px',
                  borderRadius: TOKENS.radii.pill,
                  backgroundColor: TOKENS.colors.olivePillBg,
                  border: `1.5px solid ${TOKENS.colors.olivePillBorder}`,
                  color: TOKENS.colors.goldPrimary,
                  fontSize: 20,
                  fontWeight: 800,
                }}
              >
                {statusBadge}
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: 20,
              paddingLeft: 4,
              listStyle: 'none',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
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
                    gap: 12,
                    fontSize: 31,
                    fontWeight: 900,
                    color: TOKENS.colors.textPrimary,
                    lineHeight: 1.32,
                  }}
                >
                  <span style={{ color: TOKENS.colors.goldPrimary, fontSize: 30 }}>•</span>
                  <span>{bullet}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div
          style={{
            marginTop: 12,
            paddingTop: 12,
            borderTop: '1px solid rgba(247, 209, 23, 0.28)',
            fontSize: 21,
            fontWeight: 700,
            color: TOKENS.colors.textSecondary,
            opacity: 0.88,
            lineHeight: 1.38,
          }}
        >
          {complianceNote}
        </div>
      </div>
    </div>
  );
};
