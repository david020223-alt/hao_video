import React from 'react';
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { AnatomyPin } from '../../schema/episode';
import { TOKENS } from '../../theme/tokens';

interface AnatomyCardProps {
  imageSrc: string;
  topBadge: string;
  disclaimer: string;
  pins?: AnatomyPin[];
}

export const AnatomyCard: React.FC<AnatomyCardProps> = ({
  imageSrc,
  topBadge,
  disclaimer,
  pins = [],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardEnter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 150 },
    durationInFrames: 20,
  });

  // Gentle medical zoom-in for subtle motion
  const imgScale = interpolate(frame, [0, 240], [1.0, 1.055], {
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        opacity: cardEnter,
        transform: `translateY(${interpolate(cardEnter, [0, 1], [14, 0])}px)`,
        fontFamily: TOKENS.font.family,
      }}
    >
      {/* Warm cream rounded medical illustration card matching EP01 #02 */}
      <div
        style={{
          flex: 1,
          borderRadius: TOKENS.radii.card,
          backgroundColor: TOKENS.colors.creamCardBg,
          overflow: 'hidden',
          position: 'relative',
          boxShadow: '0 20px 46px rgba(0, 0, 0, 0.42)',
          border: '2px solid rgba(255, 255, 255, 0.25)',
        }}
      >
        <Img
          src={staticFile(imageSrc)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            transform: `scale(${imgScale})`,
          }}
        />

        {/* Top-left dark pill badge ("示意動畫" / "解剖示意") */}
        <div
          style={{
            position: 'absolute',
            top: 24,
            left: 24,
            padding: '8px 22px',
            borderRadius: TOKENS.radii.pill,
            backgroundColor: 'rgba(11, 27, 52, 0.88)',
            border: `1.5px solid ${TOKENS.colors.goldBorder}`,
            color: TOKENS.colors.goldBright,
            fontSize: 23,
            fontWeight: 700,
            letterSpacing: '0.04em',
            boxShadow: '0 6px 18px rgba(0,0,0,0.22)',
          }}
        >
          {topBadge}
        </div>

        {/* Crisp SVG leader lines from pins to anatomical targets */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: 5,
          }}
        >
          {pins.map((pin, idx) => {
            if (pin.targetXPct === undefined || pin.targetYPct === undefined) {
              return null;
            }
            const delayFrames = Math.round((pin.delaySec ?? 0.4 + idx * 0.45) * fps);
            const pinSpring = spring({
              frame: Math.max(0, frame - delayFrames),
              fps,
              config: { damping: 16, stiffness: 180 },
              durationInFrames: 18,
            });
            if (frame < delayFrames) return null;
            const accent =
              pin.tone === 'coral'
                ? TOKENS.colors.clinicalCoral
                : pin.tone === 'navy'
                  ? '#1E3A5F'
                  : TOKENS.colors.goldPrimary;
            return (
              <g key={`line-${idx}`} opacity={pinSpring}>
                <line
                  x1={pin.xPct}
                  y1={pin.yPct}
                  x2={pin.targetXPct}
                  y2={pin.targetYPct}
                  stroke={accent}
                  strokeWidth={0.65}
                  strokeDasharray="1.4 0.8"
                />
                <circle
                  cx={pin.targetXPct}
                  cy={pin.targetYPct}
                  r={1.35}
                  fill={accent}
                  stroke="#FFFFFF"
                  strokeWidth={0.45}
                />
              </g>
            );
          })}
        </svg>

        {/* Vector-sharp Traditional Chinese anatomical callout pins */}
        {pins.map((pin, idx) => {
          const delayFrames = Math.round((pin.delaySec ?? 0.4 + idx * 0.45) * fps);
          const pinSpring = spring({
            frame: Math.max(0, frame - delayFrames),
            fps,
            config: { damping: 14, stiffness: 200 },
            durationInFrames: 18,
          });
          const visible = frame >= delayFrames;
          const accent =
            pin.tone === 'coral'
              ? TOKENS.colors.clinicalCoral
              : pin.tone === 'navy'
                ? '#1E3A5F'
                : TOKENS.colors.goldPrimary;

          return (
            <div
              key={`${pin.label}-${idx}`}
              style={{
                position: 'absolute',
                left: `${pin.xPct}%`,
                top: `${pin.yPct}%`,
                transform: `translate(-50%, -50%) scale(${visible ? pinSpring : 0})`,
                opacity: visible ? pinSpring : 0,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 18px',
                borderRadius: 16,
                backgroundColor: 'rgba(11, 27, 52, 0.92)',
                border: `2px solid ${accent}`,
                boxShadow: '0 10px 26px rgba(11, 27, 52, 0.34)',
                whiteSpace: 'nowrap',
                zIndex: 10,
              }}
            >
              <div
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  backgroundColor: accent,
                  flexShrink: 0,
                }}
              />
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span
                  style={{
                    fontSize: 24,
                    fontWeight: 800,
                    color: TOKENS.colors.textPrimary,
                    lineHeight: 1.2,
                  }}
                >
                  {pin.label}
                </span>
                {pin.sublabel && (
                  <span
                    style={{
                      fontSize: 17,
                      fontWeight: 600,
                      color: TOKENS.colors.goldBright,
                      lineHeight: 1.25,
                    }}
                  >
                    {pin.sublabel}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom gray medical transparency disclaimer */}
      <div
        style={{
          marginTop: 12,
          paddingLeft: 4,
          fontSize: 20,
          fontWeight: 500,
          color: TOKENS.colors.textMuted,
          letterSpacing: '0.01em',
        }}
      >
        {disclaimer}
      </div>
    </div>
  );
};
