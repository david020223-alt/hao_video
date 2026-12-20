import React from 'react';
import {
  Img,
  Loop,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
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
        gridTemplateRows: 'minmax(0, 1fr)',
        gap: 20,
        width: '100%',
        height: '100%',
        fontFamily: TOKENS.font.family,
      }}
    >
      {items.map((item, idx) => {
        const delay = idx * 5;
        const enter = spring({
          frame: Math.max(0, frame - delay),
          fps,
          config: { damping: 18, stiffness: 150 },
          durationInFrames: 20,
        });
        const imgScale = interpolate(frame, [0, 260], [1.02, 1.08], {
          extrapolateRight: 'clamp',
        });

        return (
          <div
            key={item.name}
            style={{
              display: 'flex',
              flexDirection: 'column',
              height: '100%',
              minHeight: 0,
              overflow: 'hidden',
              opacity: enter,
              transform: `translateY(${interpolate(enter, [0, 1], [14, 0])}px)`,
            }}
          >
            {/* Bright yellow rounded frame matching Shorts mockup */}
            <div
              style={{
                flex: 1,
                minHeight: 0,
                borderRadius: TOKENS.radii.card,
                border: `4px solid ${TOKENS.colors.goldPrimary}`,
                overflow: 'hidden',
                position: 'relative',
                backgroundColor: '#0A1845',
                boxShadow: '0 14px 36px rgba(0, 0, 0, 0.45)',
              }}
            >
              {item.videoSrc ? (
                <Loop durationInFrames={236}>
                  <OffthreadVideo
                    src={staticFile(item.videoSrc)}
                    muted
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                </Loop>
              ) : (
                <Img
                  src={staticFile(item.imageSrc)}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: '50% 16%',
                    transform: `scale(${imgScale})`,
                  }}
                />
              )}

              {/* Bottom dark readability scrim */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'linear-gradient(180deg, rgba(4,12,48,0.06) 0%, rgba(4,12,48,0) 48%, rgba(4,12,48,0.94) 100%)',
                }}
              />

              {item.topBadge && (
                <div
                  style={{
                    position: 'absolute',
                    top: 14,
                    left: 14,
                    padding: '5px 14px',
                    borderRadius: TOKENS.radii.pill,
                    border: `2px solid ${TOKENS.colors.goldPrimary}`,
                    backgroundColor: TOKENS.colors.darkPillBg,
                    color: TOKENS.colors.goldPrimary,
                    fontSize: 18,
                    fontWeight: 800,
                  }}
                >
                  {item.topBadge}
                </div>
              )}

              {/* Bold stacked two-line player name (white) + injury year/side (bright yellow) */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 16,
                  left: 18,
                  right: 18,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                }}
              >
                <div
                  style={{
                    fontSize: 34,
                    fontWeight: 900,
                    color: TOKENS.colors.textPrimary,
                    lineHeight: 1.15,
                    textShadow: '0 3px 12px rgba(0,0,0,0.85)',
                  }}
                >
                  {item.name}
                </div>
                <div
                  style={{
                    fontSize: 33,
                    fontWeight: 900,
                    color: TOKENS.colors.goldPrimary,
                    lineHeight: 1.18,
                    textShadow: '0 3px 12px rgba(0,0,0,0.85)',
                  }}
                >
                  {item.meta}
                </div>
              </div>
            </div>

            {/* Clean two-line Wikimedia CC Attribution directly below yellow box */}
            <div
              style={{
                marginTop: 8,
                paddingLeft: 4,
                fontSize: 16,
                lineHeight: 1.32,
                color: TOKENS.colors.textSecondary,
                opacity: 0.88,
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
  actionVideoSrc?: string;
  actionVideoBadge?: string;
  caseBadge: string;
  caseTitle: string;
  caseSubtitle: string;
  facts: CaseFactItem[];
  footerNote: string;
}

export const CaseSpotlightCard: React.FC<CaseSpotlightCardProps> = ({
  portrait,
  actionVideoSrc,
  actionVideoBadge,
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
    config: { damping: 18, stiffness: 150 },
    durationInFrames: 20,
  });
  const rightEnter = spring({
    frame: Math.max(0, frame - 5),
    fps,
    config: { damping: 18, stiffness: 150 },
    durationInFrames: 22,
  });

  const imgScale = interpolate(frame, [0, 420], [1.02, 1.08], {
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '0.96fr 1.04fr',
        gridTemplateRows: 'minmax(0, 1fr)',
        gap: 20,
        width: '100%',
        height: '100%',
        fontFamily: TOKENS.font.family,
      }}
    >
      {/* Left column: Authentic CC-licensed player portrait with bright yellow border */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          minHeight: 0,
          overflow: 'hidden',
          opacity: leftEnter,
          transform: `translateY(${interpolate(leftEnter, [0, 1], [14, 0])}px)`,
        }}
      >
        <div
          style={{
            flex: 1,
            minHeight: 0,
            borderRadius: TOKENS.radii.card,
            border: `4px solid ${TOKENS.colors.goldPrimary}`,
            overflow: 'hidden',
            position: 'relative',
            backgroundColor: '#0A1845',
            boxShadow: '0 14px 36px rgba(0, 0, 0, 0.45)',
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
                'linear-gradient(180deg, rgba(4,12,48,0.12) 0%, rgba(4,12,48,0) 48%, rgba(4,12,48,0.94) 100%)',
            }}
          />
          {portrait.topBadge && (
            <div
              style={{
                position: 'absolute',
                top: 14,
                left: 14,
                padding: '5px 14px',
                borderRadius: TOKENS.radii.pill,
                border: `2px solid ${TOKENS.colors.goldPrimary}`,
                backgroundColor: TOKENS.colors.darkPillBg,
                color: TOKENS.colors.goldPrimary,
                fontSize: 18,
                fontWeight: 800,
              }}
            >
              {portrait.topBadge}
            </div>
          )}
          <div
            style={{
              position: 'absolute',
              bottom: 16,
              left: 18,
              right: 18,
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
            }}
          >
            <div
              style={{
                fontSize: 33,
                fontWeight: 900,
                color: TOKENS.colors.textPrimary,
                lineHeight: 1.15,
                textShadow: '0 3px 12px rgba(0,0,0,0.85)',
              }}
            >
              {portrait.name}
            </div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 900,
                color: TOKENS.colors.goldPrimary,
                lineHeight: 1.2,
                textShadow: '0 3px 12px rgba(0,0,0,0.85)',
              }}
            >
              {portrait.meta}
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: 8,
            paddingLeft: 4,
            fontSize: 16,
            lineHeight: 1.32,
            color: TOKENS.colors.textSecondary,
            opacity: 0.88,
          }}
        >
          <div>{portrait.creditLine1}</div>
          {portrait.creditLine2 && <div>{portrait.creditLine2}</div>}
        </div>
      </div>

      {/* Right column: Dynamic in-game basketball action + clinical summary card */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          minHeight: 0,
          overflow: 'hidden',
          opacity: rightEnter,
          transform: `translateY(${interpolate(rightEnter, [0, 1], [16, 0])}px)`,
        }}
      >
        <div
          style={{
            flex: 1,
            minHeight: 0,
            borderRadius: TOKENS.radii.card,
            border: `4px solid ${TOKENS.colors.goldPrimary}`,
            background:
              'linear-gradient(165deg, rgba(14, 34, 96, 0.94) 0%, rgba(5, 14, 48, 0.98) 100%)',
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 14px 36px rgba(0, 0, 0, 0.45)',
            overflow: 'hidden',
          }}
        >
          <div>
            <div
              style={{
                display: 'inline-flex',
                padding: '3px 12px',
                borderRadius: TOKENS.radii.pill,
                backgroundColor: 'rgba(255, 107, 87, 0.2)',
                border: '1.5px solid rgba(255, 107, 87, 0.8)',
                color: '#FF9E90',
                fontSize: 16,
                fontWeight: 800,
                marginBottom: 6,
              }}
            >
              {caseBadge}
            </div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 900,
                color: TOKENS.colors.textPrimary,
                lineHeight: 1.18,
              }}
            >
              {caseTitle}
            </div>
            <div
              style={{
                marginTop: 3,
                fontSize: 18,
                fontWeight: 800,
                color: TOKENS.colors.goldPrimary,
                lineHeight: 1.2,
              }}
            >
              {caseSubtitle}
            </div>
          </div>

          {actionVideoSrc && (
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: 150,
                borderRadius: 12,
                overflow: 'hidden',
                border: `2px solid ${TOKENS.colors.goldPrimary}`,
                marginTop: 8,
                backgroundColor: '#040C30',
              }}
            >
              <Loop durationInFrames={236}>
                <OffthreadVideo
                  src={staticFile(actionVideoSrc)}
                  muted
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />
              </Loop>
              {actionVideoBadge && (
                <div
                  style={{
                    position: 'absolute',
                    top: 8,
                    left: 8,
                    padding: '3px 10px',
                    borderRadius: TOKENS.radii.pill,
                    backgroundColor: 'rgba(4, 12, 48, 0.86)',
                    border: `1.5px solid ${TOKENS.colors.goldPrimary}`,
                    color: TOKENS.colors.goldPrimary,
                    fontSize: 14,
                    fontWeight: 800,
                  }}
                >
                  {actionVideoBadge}
                </div>
              )}
            </div>
          )}

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              marginTop: 10,
            }}
          >
            {facts.slice(0, 2).map((fact, idx) => {
              const rowFade = interpolate(frame, [8 + idx * 5, 16 + idx * 5], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              return (
                <div
                  key={fact.label}
                  style={{
                    opacity: rowFade,
                    padding: '8px 12px',
                    borderRadius: 12,
                    backgroundColor: fact.highlight
                      ? 'rgba(247, 209, 23, 0.14)'
                      : 'rgba(4, 12, 48, 0.65)',
                    border: `1.5px solid ${
                      fact.highlight
                        ? TOKENS.colors.goldPrimary
                        : 'rgba(148, 163, 184, 0.3)'
                    }`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                  }}
                >
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 700,
                      color: TOKENS.colors.textMuted,
                    }}
                  >
                    {fact.label}
                  </div>
                  <div
                    style={{
                      fontSize: 20,
                      fontWeight: 900,
                      color: fact.highlight
                        ? TOKENS.colors.goldPrimary
                        : TOKENS.colors.textPrimary,
                      lineHeight: 1.2,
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
            marginTop: 8,
            paddingLeft: 4,
            fontSize: 15,
            lineHeight: 1.32,
            color: TOKENS.colors.textSecondary,
            opacity: 0.88,
          }}
        >
          {footerNote}
        </div>
      </div>
    </div>
  );
};
