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
    ? TOKENS.canvas.width - TOKENS.layout.paddingX * 2 - TOKENS.layout.pipWidth - 36
    : TOKENS.canvas.width - TOKENS.layout.paddingX * 2;

  const entryProgress = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 150 },
    durationInFrames: 20,
  });

  const translateY = interpolate(entryProgress, [0, 1], [18, 0]);
  const opacity = interpolate(frame, [0, 12], [0, 1], {
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: TOKENS.layout.paddingX,
        top: TOKENS.layout.middleZoneTop + 18,
        width: maxWidth,
        minHeight: TOKENS.layout.middleZoneHeight - 36,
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div
            style={{
              fontSize: 48,
              fontWeight: 800,
              color: TOKENS.colors.textPrimary,
              lineHeight: 1.25,
              letterSpacing: '0.01em',
            }}
          >
            {callout.line1}
          </div>
          <div
            style={{
              fontSize: 50,
              fontWeight: 800,
              color: TOKENS.colors.goldPrimary,
              lineHeight: 1.25,
              letterSpacing: '0.01em',
            }}
          >
            {callout.line2Gold}
          </div>
          {callout.subcaption && (
            <div
              style={{
                marginTop: 6,
                fontSize: 25,
                fontWeight: 500,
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
            gap: 18,
          }}
        >
          {callout.eyebrow && (
            <div
              style={{
                fontSize: 48,
                fontWeight: 800,
                color: TOKENS.colors.textPrimary,
                lineHeight: 1.15,
                letterSpacing: '0.02em',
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
              gap: 16,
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
                    padding: '13px 30px',
                    borderRadius: TOKENS.radii.pill,
                    backgroundColor: isActive
                      ? TOKENS.colors.goldPrimary
                      : TOKENS.colors.inactivePillBg,
                    border: `2px solid ${
                      isActive
                        ? TOKENS.colors.goldBright
                        : TOKENS.colors.inactivePillBorder
                    }`,
                    color: isActive
                      ? TOKENS.colors.textDark
                      : TOKENS.colors.textPrimary,
                    fontSize: 33,
                    fontWeight: 800,
                    letterSpacing: '0.03em',
                    transform: `scale(${scale})`,
                    boxShadow: isActive
                      ? '0 8px 22px rgba(229, 185, 75, 0.32)'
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
            rowGap: 18,
            columnGap: 14,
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
            const scale = isActive ? interpolate(pop, [0, 0.6, 1], [0.95, 1.04, 1]) : 1;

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
                {idx > 0 && (
                  <span
                    style={{
                      fontSize: 36,
                      fontWeight: 800,
                      color: TOKENS.colors.goldPrimary,
                      margin: '0 2px',
                    }}
                  >
                    +
                  </span>
                )}
                <div
                  style={{
                    padding: '12px 26px',
                    borderRadius: TOKENS.radii.pill,
                    backgroundColor: isActive
                      ? TOKENS.colors.goldPrimary
                      : TOKENS.colors.olivePillBg,
                    border: `2px solid ${
                      isActive
                        ? TOKENS.colors.goldBright
                        : TOKENS.colors.olivePillBorder
                    }`,
                    color: isActive
                      ? TOKENS.colors.textDark
                      : TOKENS.colors.goldPrimary,
                    fontSize: 32,
                    fontWeight: 800,
                    letterSpacing: '0.03em',
                    transform: `scale(${scale})`,
                    boxShadow: isActive
                      ? '0 6px 20px rgba(229, 185, 75, 0.28)'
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
