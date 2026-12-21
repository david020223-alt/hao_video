import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CalloutConfig } from '../schema/episode';
import { TOKENS } from '../theme/tokens';

interface CalloutZoneProps {
  callout: CalloutConfig;
  hasPiP?: boolean;
  instantEntry?: boolean;
}

export const CalloutZone: React.FC<CalloutZoneProps> = ({
  callout,
  hasPiP = true,
  instantEntry = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  if (callout.type === 'none') {
    return null;
  }

  const maxWidth = hasPiP
    ? TOKENS.canvas.width -
      TOKENS.layout.paddingLeft -
      TOKENS.layout.pipRight -
      TOKENS.layout.pipWidth -
      22
    : TOKENS.layout.contentWidth;

  const entryProgress = instantEntry
    ? 1
    : spring({
        frame,
        fps,
        config: { damping: 18, stiffness: 150 },
        durationInFrames: 18,
      });

  const translateY = interpolate(entryProgress, [0, 1], [14, 0]);
  const opacity = instantEntry
    ? 1
    : interpolate(frame, [0, 8], [0, 1], {
        extrapolateRight: 'clamp',
      });

  return (
    <div
      style={{
        position: 'absolute',
        left: TOKENS.layout.paddingLeft,
        top: TOKENS.layout.middleZoneTop,
        width: maxWidth,
        height: TOKENS.layout.middleZoneHeight,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'flex-start',
        opacity,
        transform: `translateY(${translateY}px)`,
        fontFamily: TOKENS.font.family,
        zIndex: 18,
      }}
    >
      {callout.type === 'headline' && (() => {
        const l1Size = callout.line1.length >= 9 ? 48 : 54;
        const l2Size = callout.line2Gold.length >= 9 ? 48 : 56;
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div
              style={{
                fontSize: l1Size,
                fontWeight: 900,
                color: TOKENS.colors.textPrimary,
                lineHeight: 1.2,
                letterSpacing: '0.01em',
                whiteSpace: 'nowrap',
                textShadow: '0 4px 16px rgba(0, 0, 0, 0.45)',
              }}
            >
              {callout.line1}
            </div>
            <div
              style={{
                fontSize: l2Size,
                fontWeight: 900,
                color: TOKENS.colors.goldPrimary,
                lineHeight: 1.2,
                letterSpacing: '0.01em',
                whiteSpace: 'nowrap',
                textShadow: '0 4px 16px rgba(0, 0, 0, 0.45)',
              }}
            >
              {callout.line2Gold}
            </div>
            {callout.subcaption && (
              <div
                style={{
                  marginTop: 6,
                  fontSize: 28,
                  fontWeight: 700,
                  color: TOKENS.colors.textMuted,
                }}
              >
                {callout.subcaption}
              </div>
            )}
          </div>
        );
      })()}

      {callout.type === 'pills_sequence' && (() => {
        const count = callout.pills.length;
        const hasEyebrow = Boolean(callout.eyebrow);
        // Comfortably scale vertical pills to make full, airy use of the 358px middle zone height
        const pillFontSize =
          count === 1 ? 48 : count === 2 ? (hasEyebrow ? 44 : 46) : hasEyebrow ? 38 : 42;
        const pillPad =
          count >= 3 && hasEyebrow ? '10px 30px' : count === 1 ? '18px 38px' : '15px 36px';
        const pillGap = count >= 3 && hasEyebrow ? 12 : 20;

        return (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              justifyContent: 'center',
              gap: hasEyebrow ? 16 : pillGap,
              width: '100%',
            }}
          >
            {callout.eyebrow && (
              <div
                style={{
                  fontSize: callout.eyebrow.length > 10 ? 40 : 48,
                  fontWeight: 900,
                  color: TOKENS.colors.textPrimary,
                  lineHeight: 1.18,
                  whiteSpace: 'nowrap',
                  textShadow: '0 4px 14px rgba(0, 0, 0, 0.4)',
                }}
              >
                {callout.eyebrow}
              </div>
            )}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: pillGap,
              }}
            >
              {callout.pills.map((pill, idx) => {
                const activeFrame = Math.round(pill.activateAtSec * fps);
                const isActive = currentSec >= pill.activateAtSec;
                const pop = isActive
                  ? spring({
                      frame: Math.max(0, frame - activeFrame),
                      fps,
                      config: { damping: 14, stiffness: 220 },
                      durationInFrames: 16,
                    })
                  : 0;
                const scale = isActive
                  ? interpolate(pop, [0, 0.5, 1], [0.95, 1.04, 1])
                  : 1;

                return (
                  <div
                    key={`${pill.label}-${idx}`}
                    style={{
                      padding: pillPad,
                      borderRadius: TOKENS.radii.pill,
                      backgroundColor: isActive
                        ? TOKENS.colors.goldPrimary
                        : TOKENS.colors.inactivePillBg,
                      border: `2.5px solid ${
                        isActive
                          ? TOKENS.colors.goldBright
                          : TOKENS.colors.inactivePillBorder
                      }`,
                      color: isActive
                        ? TOKENS.colors.textDark
                        : TOKENS.colors.textPrimary,
                      fontSize: pillFontSize,
                      fontWeight: 900,
                      lineHeight: 1.15,
                      letterSpacing: '0.02em',
                      whiteSpace: 'nowrap',
                      transform: `scale(${scale})`,
                      transformOrigin: 'left center',
                      boxShadow: isActive
                        ? '0 8px 22px rgba(247, 209, 23, 0.35)'
                        : 'none',
                    }}
                  >
                    {pill.label}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {callout.type === 'formula' && (() => {
        const count = callout.items.length;
        const itemFontSize = count >= 3 ? 40 : 44;
        const itemPad = count >= 3 ? '12px 32px' : '15px 36px';
        const itemGap = count >= 3 ? 16 : 22;

        return (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              justifyContent: 'center',
              gap: itemGap,
              width: '100%',
            }}
          >
            {callout.items.map((item, idx) => {
              const activeFrame = Math.round(item.activateAtSec * fps);
              const isActive = currentSec >= item.activateAtSec;
              const isLast = idx === count - 1;
              const pop = isActive
                ? spring({
                    frame: Math.max(0, frame - activeFrame),
                    fps,
                    config: { damping: 15, stiffness: 200 },
                    durationInFrames: 16,
                  })
                : 0;
              const scale = isActive
                ? interpolate(pop, [0, 0.6, 1], [0.95, 1.04, 1])
                : 1;

              return (
                <div
                  key={`${item.label}-${idx}`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 14,
                    whiteSpace: 'nowrap',
                  }}
                >
                  <span
                    style={{
                      width: 34,
                      textAlign: 'center',
                      fontSize: 38,
                      fontWeight: 900,
                      color: TOKENS.colors.goldPrimary,
                      flexShrink: 0,
                    }}
                  >
                    {idx === 0 ? '▸' : isLast ? '→' : '＋'}
                  </span>
                  <div
                    style={{
                      padding: itemPad,
                      borderRadius: TOKENS.radii.pill,
                      backgroundColor: isActive
                        ? TOKENS.colors.goldPrimary
                        : TOKENS.colors.olivePillBg,
                      border: `2.5px solid ${
                        isActive
                          ? TOKENS.colors.goldBright
                          : TOKENS.colors.olivePillBorder
                      }`,
                      color: isActive
                        ? TOKENS.colors.textDark
                        : TOKENS.colors.goldPrimary,
                      fontSize: itemFontSize,
                      fontWeight: 900,
                      lineHeight: 1.15,
                      letterSpacing: '0.02em',
                      transform: `scale(${scale})`,
                      transformOrigin: 'left center',
                      boxShadow: isActive
                        ? '0 8px 22px rgba(247, 209, 23, 0.32)'
                        : 'none',
                    }}
                  >
                    {item.label}
                  </div>
                </div>
              );
            })}
          </div>
        );
      })()}
    </div>
  );
};
