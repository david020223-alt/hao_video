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
  instantEntry?: boolean;
}

export const DualComparisonCard: React.FC<DualComparisonProps> = ({
  items,
  instantEntry = false,
}) => {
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
        const enter = instantEntry
          ? 1
          : spring({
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
                    padding: '6px 16px',
                    borderRadius: TOKENS.radii.pill,
                    border: `2px solid ${TOKENS.colors.goldPrimary}`,
                    backgroundColor: TOKENS.colors.darkPillBg,
                    color: TOKENS.colors.goldPrimary,
                    fontSize: 21,
                    fontWeight: 800,
                  }}
                >
                  {item.topBadge}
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

            <div
              style={{
                marginTop: 8,
                paddingLeft: 4,
                fontSize: 18,
                lineHeight: 1.32,
                color: TOKENS.colors.textSecondary,
                opacity: 0.9,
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
  actionImageSrc?: string;
  actionVideoBadge?: string;
  caseBadge: string;
  caseTitle: string;
  caseSubtitle: string;
  facts: CaseFactItem[];
  footerNote: string;
  instantEntry?: boolean;
}

/**
 * Large-type mobile-first Shorts spotlight card:
 * Left = CC-licensed player portrait with stacked 34px/30px caption.
 * Right = Clean full-width dynamic playing basketball video + bold high-impact 32px/28px injury summary (zero tiny sub-labels!).
 */
export const CaseSpotlightCard: React.FC<CaseSpotlightCardProps> = ({
  portrait,
  actionVideoSrc,
  actionImageSrc,
  actionVideoBadge,
  caseBadge,
  caseTitle,
  caseSubtitle,
  facts,
  footerNote,
  instantEntry = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftEnter = instantEntry
    ? 1
    : spring({
        frame,
        fps,
        config: { damping: 18, stiffness: 150 },
        durationInFrames: 20,
      });
  const rightEnter = instantEntry
    ? 1
    : spring({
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
      {/* Left column: Authentic CC-licensed player portrait */}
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
                'linear-gradient(180deg, rgba(4,12,48,0.10) 0%, rgba(4,12,48,0) 48%, rgba(4,12,48,0.95) 100%)',
            }}
          />
          {portrait.topBadge && (
            <div
              style={{
                position: 'absolute',
                top: 14,
                left: 14,
                padding: '6px 16px',
                borderRadius: TOKENS.radii.pill,
                border: `2px solid ${TOKENS.colors.goldPrimary}`,
                backgroundColor: TOKENS.colors.darkPillBg,
                color: TOKENS.colors.goldPrimary,
                fontSize: 21,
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
              gap: 3,
            }}
          >
            <div
              style={{
                fontSize: 34,
                fontWeight: 900,
                color: TOKENS.colors.textPrimary,
                lineHeight: 1.14,
                textShadow: '0 3px 12px rgba(0,0,0,0.85)',
              }}
            >
              {portrait.name}
            </div>
            <div
              style={{
                fontSize: 29,
                fontWeight: 900,
                color: TOKENS.colors.goldPrimary,
                lineHeight: 1.18,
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
            fontSize: 18,
            lineHeight: 1.3,
            color: TOKENS.colors.textSecondary,
            opacity: 0.9,
          }}
        >
          <div>{portrait.creditLine1}</div>
          {portrait.creditLine2 && <div>{portrait.creditLine2}</div>}
        </div>
      </div>

      {/* Right column: Full-bleed dynamic game video + large readable mobile typography */}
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
              'linear-gradient(165deg, rgba(14, 34, 96, 0.96) 0%, rgba(5, 14, 48, 0.99) 100%)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 14px 36px rgba(0, 0, 0, 0.45)',
            overflow: 'hidden',
          }}
        >
          {/* Upper half: Full-width dynamic action video OR Ken-Burns editorial action visual */}
          {(actionVideoSrc || actionImageSrc) && (
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: 316,
                overflow: 'hidden',
                borderBottom: `3px solid ${TOKENS.colors.goldPrimary}`,
                backgroundColor: '#040C30',
                flexShrink: 0,
              }}
            >
              {actionVideoSrc ? (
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
              ) : actionImageSrc ? (
                <Img
                  src={staticFile(actionImageSrc)}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: '50% 45%',
                    transform: `scale(${interpolate(frame, [0, 540], [1.02, 1.12], {
                      extrapolateRight: 'clamp',
                    })})`,
                  }}
                />
              ) : null}
              {actionVideoBadge && (
                <div
                  style={{
                    position: 'absolute',
                    top: 12,
                    left: 12,
                    padding: '5px 14px',
                    borderRadius: TOKENS.radii.pill,
                    backgroundColor: 'rgba(4, 12, 48, 0.88)',
                    border: `2px solid ${TOKENS.colors.goldPrimary}`,
                    color: TOKENS.colors.goldPrimary,
                    fontSize: 19,
                    fontWeight: 800,
                  }}
                >
                  {actionVideoBadge}
                </div>
              )}
            </div>
          )}

          {/* Lower half: Bold, high-contrast mobile-sized clinical headline (no tiny boxes!) */}
          {(() => {
            const isMinimalPunchy = !caseSubtitle && facts.length === 0;
            return (
              <div
                style={{
                  flex: 1,
                  padding: isMinimalPunchy ? '18px 20px' : '16px 20px 18px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: isMinimalPunchy ? 'center' : 'stretch',
                  gap: isMinimalPunchy ? 16 : 10,
                }}
              >
                {caseBadge && (
                  <div
                    style={{
                      display: 'inline-flex',
                      alignSelf: isMinimalPunchy ? 'center' : 'flex-start',
                      padding: isMinimalPunchy ? '8px 24px' : '5px 14px',
                      borderRadius: TOKENS.radii.pill,
                      backgroundColor: 'rgba(255, 107, 87, 0.24)',
                      border: isMinimalPunchy
                        ? '3px solid rgba(255, 107, 87, 0.92)'
                        : '2px solid rgba(255, 107, 87, 0.85)',
                      color: isMinimalPunchy ? '#FFD0C7' : '#FFADA0',
                      fontSize: isMinimalPunchy ? 34 : 21,
                      fontWeight: 900,
                      letterSpacing: isMinimalPunchy ? '0.04em' : undefined,
                    }}
                  >
                    {caseBadge}
                  </div>
                )}

                <div
                  style={{
                    fontSize: isMinimalPunchy ? 50 : 34,
                    fontWeight: 900,
                    color: isMinimalPunchy
                      ? TOKENS.colors.goldPrimary
                      : TOKENS.colors.textPrimary,
                    lineHeight: 1.16,
                    textAlign: isMinimalPunchy ? 'center' : 'left',
                    textShadow: isMinimalPunchy
                      ? '0 4px 16px rgba(0, 0, 0, 0.6)'
                      : undefined,
                  }}
                >
                  {caseTitle}
                </div>

                {caseSubtitle && (
                  <div
                    style={{
                      fontSize: 27,
                      fontWeight: 900,
                      color: TOKENS.colors.goldPrimary,
                      lineHeight: 1.24,
                    }}
                  >
                    {caseSubtitle}
                  </div>
                )}

                {!actionVideoSrc && !actionImageSrc && facts.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 6 }}>
                    {facts.slice(0, 2).map((fact) => (
                      <div
                        key={fact.label}
                        style={{
                          fontSize: 26,
                          fontWeight: 800,
                          color: fact.highlight
                            ? TOKENS.colors.goldPrimary
                            : TOKENS.colors.textPrimary,
                        }}
                      >
                        • {fact.value}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}
        </div>

        <div
          style={{
            marginTop: 8,
            paddingLeft: 4,
            fontSize: 18,
            lineHeight: 1.3,
            color: TOKENS.colors.textSecondary,
            opacity: 0.9,
          }}
        >
          {footerNote}
        </div>
      </div>
    </div>
  );
};
