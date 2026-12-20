import React from 'react';
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CaseFactItem, DualPortraitItem } from '../../schema/episode';
import { TOKENS } from '../../theme/tokens';

interface DualComparisonProps {
  items: [DualPortraitItem, DualPortraitItem];
}

export const DualComparisonCard: React.FC<DualComparisonProps> = ({ items }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 24,
        width: '100%',
        height: '100%',
        fontFamily: TOKENS.font.family,
      }}
    >
      {items.map((item, idx) => {
        const delay = idx * 6;
        const enter = spring({
          frame: Math.max(0, frame - delay),
          fps,
          config: { damping: 18, stiffness: 140 },
          durationInFrames: 24,
        });
        const imgScale = interpolate(frame, [0, 240], [1.02, 1.08], {
          extrapolateRight: 'clamp',
        });

        return (
          <div
            key={item.name}
            style={{
              display: 'flex',
              flexDirection: 'column',
              height: '100%',
              opacity: enter,
              transform: `translateY(${interpolate(enter, [0, 1], [16, 0])}px)`,
            }}
          >
            <div
              style={{
                flex: 1,
                borderRadius: TOKENS.radii.card,
                border: `2px solid ${TOKENS.colors.cardDarkBorder}`,
                overflow: 'hidden',
                position: 'relative',
                backgroundColor: '#0E203C',
                boxShadow: '0 16px 40px rgba(0,0,0,0.4)',
              }}
            >
              <Img
                src={staticFile(item.imageSrc)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center top',
                  transform: `scale(${imgScale})`,
                }}
              />
              {/* Bottom gradient scrim */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'linear-gradient(180deg, rgba(8,21,43,0.12) 0%, rgba(8,21,43,0) 50%, rgba(8,21,43,0.88) 100%)',
                }}
              />
              {/* Top-left AI badge if present */}
              {item.topBadge && (
                <div
                  style={{
                    position: 'absolute',
                    top: 18,
                    left: 18,
                    padding: '6px 16px',
                    borderRadius: TOKENS.radii.pill,
                    border: `1.5px solid ${TOKENS.colors.goldBorder}`,
                    backgroundColor: TOKENS.colors.darkPillBg,
                    color: TOKENS.colors.goldPrimary,
                    fontSize: 20,
                    fontWeight: 700,
                  }}
                >
                  {item.topBadge}
                </div>
              )}
              {/* Bottom name + injury meta */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 22,
                  left: 20,
                  right: 20,
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'baseline',
                  gap: 8,
                  fontSize: 24,
                  fontWeight: 800,
                }}
              >
                <span style={{ color: TOKENS.colors.textPrimary }}>{item.name}</span>
                <span style={{ color: TOKENS.colors.goldMuted, opacity: 0.75 }}>|</span>
                <span style={{ color: TOKENS.colors.goldBright }}>{item.meta}</span>
              </div>
            </div>

            {/* Wikimedia CC Attribution */}
            <div
              style={{
                marginTop: 10,
                paddingLeft: 4,
                fontSize: 17,
                lineHeight: 1.38,
                color: TOKENS.colors.textMuted,
              }}
            >
              <div>{item.creditLine1}</div>
              {item.creditLine2 && <div>{item.creditLine2}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
};

interface CaseSpotlightCardProps {
  portrait: DualPortraitItem;
  caseBadge: string;
  caseTitle: string;
  caseSubtitle: string;
  facts: CaseFactItem[];
  footerNote: string;
}

export const CaseSpotlightCard: React.FC<CaseSpotlightCardProps> = ({
  portrait,
  caseBadge,
  caseTitle,
  caseSubtitle,
  facts,
  footerNote,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftEnter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 140 },
    durationInFrames: 22,
  });
  const rightEnter = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 18, stiffness: 140 },
    durationInFrames: 24,
  });

  const imgScale = interpolate(frame, [0, 270], [1.01, 1.07], {
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1.04fr 0.96fr',
        gap: 24,
        width: '100%',
        height: '100%',
        fontFamily: TOKENS.font.family,
      }}
    >
      {/* Left column: Authentic CC-licensed player portrait */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          opacity: leftEnter,
          transform: `translateY(${interpolate(leftEnter, [0, 1], [16, 0])}px)`,
        }}
      >
        <div
          style={{
            flex: 1,
            borderRadius: TOKENS.radii.card,
            border: `2px solid ${TOKENS.colors.goldBorder}`,
            overflow: 'hidden',
            position: 'relative',
            backgroundColor: '#0E203C',
            boxShadow: '0 18px 42px rgba(0, 0, 0, 0.45)',
          }}
        >
          <Img
            src={staticFile(portrait.imageSrc)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: '50% 14%',
              transform: `scale(${imgScale})`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(8,21,43,0.16) 0%, rgba(8,21,43,0) 48%, rgba(8,21,43,0.92) 100%)',
            }}
          />
          {portrait.topBadge && (
            <div
              style={{
                position: 'absolute',
                top: 18,
                left: 18,
                padding: '6px 16px',
                borderRadius: TOKENS.radii.pill,
                border: `1.5px solid ${TOKENS.colors.goldBorder}`,
                backgroundColor: TOKENS.colors.darkPillBg,
                color: TOKENS.colors.goldPrimary,
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              {portrait.topBadge}
            </div>
          )}
          <div
            style={{
              position: 'absolute',
              bottom: 22,
              left: 22,
              right: 22,
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
            }}
          >
            <div
              style={{
                fontSize: 32,
                fontWeight: 800,
                color: TOKENS.colors.textPrimary,
                lineHeight: 1.15,
              }}
            >
              {portrait.name}
            </div>
            <div
              style={{
                fontSize: 23,
                fontWeight: 700,
                color: TOKENS.colors.goldBright,
              }}
            >
              {portrait.meta}
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: 10,
            paddingLeft: 4,
            fontSize: 17,
            lineHeight: 1.38,
            color: TOKENS.colors.textMuted,
          }}
        >
          <div>{portrait.creditLine1}</div>
          {portrait.creditLine2 && <div>{portrait.creditLine2}</div>}
        </div>
      </div>

      {/* Right column: Structured clinical injury report card */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          opacity: rightEnter,
          transform: `translateY(${interpolate(rightEnter, [0, 1], [20, 0])}px)`,
        }}
      >
        <div
          style={{
            flex: 1,
            borderRadius: TOKENS.radii.card,
            border: `2px solid ${TOKENS.colors.cardDarkBorder}`,
            background:
              'linear-gradient(165deg, rgba(19, 43, 82, 0.94) 0%, rgba(10, 24, 48, 0.96) 100%)',
            padding: '28px 26px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 18px 42px rgba(0, 0, 0, 0.4)',
          }}
        >
          <div>
            <div
              style={{
                display: 'inline-flex',
                padding: '6px 16px',
                borderRadius: TOKENS.radii.pill,
                backgroundColor: 'rgba(224, 109, 83, 0.18)',
                border: '1.5px solid rgba(224, 109, 83, 0.65)',
                color: '#FF9A82',
                fontSize: 20,
                fontWeight: 700,
                marginBottom: 18,
              }}
            >
              {caseBadge}
            </div>
            <div
              style={{
                fontSize: 36,
                fontWeight: 800,
                color: TOKENS.colors.textPrimary,
                lineHeight: 1.28,
              }}
            >
              {caseTitle}
            </div>
            <div
              style={{
                marginTop: 10,
                fontSize: 23,
                fontWeight: 700,
                color: TOKENS.colors.goldBright,
                lineHeight: 1.35,
              }}
            >
              {caseSubtitle}
            </div>
          </div>

          {/* Fact rows */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              marginTop: 22,
            }}
          >
            {facts.map((fact, idx) => {
              const rowFade = interpolate(frame, [10 + idx * 6, 20 + idx * 6], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              return (
                <div
                  key={fact.label}
                  style={{
                    opacity: rowFade,
                    padding: '13px 16px',
                    borderRadius: 16,
                    backgroundColor: fact.highlight
                      ? 'rgba(229, 185, 75, 0.14)'
                      : 'rgba(8, 21, 43, 0.55)',
                    border: `1.5px solid ${
                      fact.highlight
                        ? TOKENS.colors.goldBorder
                        : 'rgba(148, 163, 184, 0.22)'
                    }`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                  }}
                >
                  <div
                    style={{
                      fontSize: 18,
                      fontWeight: 600,
                      color: TOKENS.colors.textMuted,
                    }}
                  >
                    {fact.label}
                  </div>
                  <div
                    style={{
                      fontSize: 24,
                      fontWeight: 800,
                      color: fact.highlight
                        ? TOKENS.colors.goldBright
                        : TOKENS.colors.textPrimary,
                      lineHeight: 1.25,
                    }}
                  >
                    {fact.value}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div
          style={{
            marginTop: 10,
            paddingLeft: 4,
            fontSize: 17,
            lineHeight: 1.38,
            color: TOKENS.colors.textMuted,
          }}
        >
          {footerNote}
        </div>
      </div>
    </div>
  );
};
