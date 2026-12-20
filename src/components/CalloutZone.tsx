import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CalloutConfig } from '../schema/episode';
import { TOKENS } from '../theme/tokens';

interface CalloutZoneProps {
  callout: CalloutConfig;
  hasPiP?: boolean;
}

export const CalloutZone: React.FC<CalloutZoneProps> = ({
  callout,
  hasPiP = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  if (callout.type === 'none') {
    return null;
  }

  const maxWidth = hasPiP
    ? TOKENS.layout.contentWidth - TOKENS.layout.pipWidth - 26
    : TOKENS.layout.contentWidth;

  const entryProgress = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 150 },
    durationInFrames: 18,
  });

  const translateY = interpolate(entryProgress, [0, 1], [14, 0]);
  const opacity = interpolate(frame, [0, 10], [0, 1], {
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
      {callout.type === 'headline' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div
            style={{
              fontSize: 44,
              fontWeight: 900,
              color: TOKENS.colors.textPrimary,
              lineHeight: 1.22,
              letterSpacing: '0.01em',
            }}
          >
            {callout.line1}
          </div>
          <div
            style={{
              fontSize: 46,
              fontWeight: 900,
              color: TOKENS.colors.goldPrimary,
              lineHeight: 1.22,
              letterSpacing: '0.01em',
            }}
          >
            {callout.line2Gold}
          </div>
          {callout.subcaption && (
            <div
              style={{
                marginTop: 4,
                fontSize: 22,
                fontWeight: 600,
                color: TOKENS.colors.textMuted,
              }}
            >
              {callout.subcaption}
            </div>
          )}
        </div>
      )}

      {callout.type === 'pills_sequence' && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: 14,
          }}
        >
          {callout.eyebrow && (
            <div
              style={{
                fontSize: 38,
                fontWeight: 900,
                color: TOKENS.colors.textPrimary,
                lineHeight: 1.15,
              }}
            >
              {callout.eyebrow}
            </div>
          )}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 12,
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
                ? interpolate(pop, [0, 0.5, 1], [0.94, 1.05, 1])
                : 1;

              return (
                <div
                  key={`${pill.label}-${idx}`}
                  style={{
                    padding: '10px 24px',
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
                    fontSize: 29,
                    fontWeight: 900,
                    letterSpacing: '0.02em',
                    transform: `scale(${scale})`,
                    boxShadow: isActive
                      ? '0 6px 18px rgba(247, 209, 23, 0.35)'
                      : 'none',
                  }}
                >
                  {pill.label}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {callout.type === 'formula' && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            rowGap: 14,
            columnGap: 10,
          }}
        >
          {callout.items.map((item, idx) => {
            const activeFrame = Math.round(item.activateAtSec * fps);
            const isActive = currentSec >= item.activateAtSec;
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
                  gap: 10,
                  whiteSpace: 'nowrap',
                }}
              >
                {idx > 0 && (
                  <span
                    style={{
                      fontSize: 30,
                      fontWeight: 900,
                      color: TOKENS.colors.goldPrimary,
                    }}
                  >
                    {idx === callout.items.length - 1 ? '→' : '+'}
                  </span>
                )}
                <div
                  style={{
                    padding: '9px 22px',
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
                    fontSize: 28,
                    fontWeight: 900,
                    letterSpacing: '0.02em',
                    transform: `scale(${scale})`,
                    boxShadow: isActive
                      ? '0 6px 18px rgba(247, 209, 23, 0.3)'
                      : 'none',
                  }}
                >
                  {item.label}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
