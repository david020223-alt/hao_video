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

  // In final mode, seamlessly switch to the approved clinical/filmed media if attached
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
    durationInFrames: 20,
  });

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        borderRadius: TOKENS.radii.card,
        border: `2px solid ${TOKENS.colors.cardDarkBorder}`,
        backgroundColor: TOKENS.colors.cardDarkBg,
        padding: 18,
        display: 'flex',
        opacity: cardEnter,
        transform: `translateY(${interpolate(cardEnter, [0, 1], [14, 0])}px)`,
        boxShadow: '0 20px 46px rgba(0, 0, 0, 0.42)',
        fontFamily: TOKENS.font.family,
      }}
    >
      {/* Signature inner dashed muted-gold border matching EP01 #05-#07 */}
      <div
        style={{
          flex: 1,
          borderRadius: TOKENS.radii.innerCard,
          border: `2px dashed ${TOKENS.colors.cardDashedBorder}`,
          padding: '44px 48px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div>
          {/* Large gold index numeral */}
          <div
            style={{
              fontSize: 96,
              fontWeight: 800,
              color: TOKENS.colors.goldPrimary,
              lineHeight: 1.0,
              letterSpacing: '-0.02em',
            }}
          >
            {indexLabel}
          </div>

          {/* Bold white clinical section heading */}
          <div
            style={{
              marginTop: 22,
              fontSize: 44,
              fontWeight: 800,
              color: TOKENS.colors.textPrimary,
              lineHeight: 1.3,
            }}
          >
            {heading}
          </div>

          {/* Muted olive-gold status pill */}
          <div
            style={{
              marginTop: 28,
              display: 'inline-flex',
              padding: '10px 26px',
              borderRadius: TOKENS.radii.pill,
              backgroundColor: TOKENS.colors.olivePillBg,
              border: `1.5px solid ${TOKENS.colors.olivePillBorder}`,
              color: TOKENS.colors.goldBright,
              fontSize: 25,
              fontWeight: 700,
              letterSpacing: '0.03em',
            }}
          >
            {statusBadge}
          </div>

          {/* Bulleted filming / clinical asset checklist */}
          <ul
            style={{
              marginTop: 34,
              paddingLeft: 8,
              listStyle: 'none',
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
            }}
          >
            {bullets.map((bullet, idx) => {
              const itemFade = interpolate(
                frame,
                [8 + idx * 5, 18 + idx * 5],
                [0, 1],
                { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
              );
              return (
                <li
                  key={`${bullet}-${idx}`}
                  style={{
                    opacity: itemFade,
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 16,
                    fontSize: 31,
                    fontWeight: 600,
                    color: TOKENS.colors.textPrimary,
                    lineHeight: 1.4,
                  }}
                >
                  <span
                    style={{
                      color: TOKENS.colors.goldPrimary,
                      fontSize: 30,
                      lineHeight: 1.35,
                    }}
                  >
                    •
                  </span>
                  <span>{bullet}</span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Bottom clinical compliance / filming safety note */}
        <div
          style={{
            marginTop: 24,
            paddingTop: 20,
            borderTop: '1px solid rgba(148, 163, 184, 0.2)',
            fontSize: 22,
            fontWeight: 500,
            color: TOKENS.colors.textMuted,
            lineHeight: 1.5,
          }}
        >
          {complianceNote}
        </div>
      </div>
    </div>
  );
};
