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
    durationInFrames: 18,
  });

  const imgScale = interpolate(frame, [0, 300], [1.04, 1.09], {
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
        transform: `translateY(${interpolate(cardEnter, [0, 1], [12, 0])}px)`,
        fontFamily: TOKENS.font.family,
      }}
    >
      <div
        style={{
          flex: 1,
          borderRadius: TOKENS.radii.card,
          backgroundColor: TOKENS.colors.creamCardBg,
          overflow: 'hidden',
          position: 'relative',
          boxShadow: '0 16px 40px rgba(0, 0, 0, 0.45)',
          border: `4px solid ${TOKENS.colors.goldPrimary}`,
        }}
      >
        <Img
          src={staticFile(imageSrc)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: '50% 50%',
            transform: `scale(${imgScale})`,
          }}
        />

        <div
          style={{
            position: 'absolute',
            top: 14,
            left: 14,
            padding: '7px 22px',
            borderRadius: TOKENS.radii.pill,
            backgroundColor: TOKENS.colors.darkPillBg,
            border: `2.5px solid ${TOKENS.colors.goldPrimary}`,
            color: TOKENS.colors.goldPrimary,
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: '0.03em',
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
            const pulse = 1.45 + 0.55 * Math.abs(Math.sin((frame / 18) * Math.PI));
            return (
              <g key={`line-${idx}`} opacity={pinSpring}>
                <line
                  x1={pin.xPct}
                  y1={pin.yPct}
                  x2={pin.targetXPct}
                  y2={pin.targetYPct}
                  stroke={accent}
                  strokeWidth={0.75}
                  strokeDasharray="1.5 0.9"
                />
                {/* True geometric pulsing attention ring (compensated for ~1.60:1 expanded stage card aspect) */}
                <ellipse
                  cx={pin.targetXPct}
                  cy={pin.targetYPct}
                  rx={(pulse + 1.2) / 1.6}
                  ry={pulse + 1.2}
                  fill="none"
                  stroke={accent}
                  strokeWidth={0.5}
                  opacity={0.62}
                />
                <ellipse
                  cx={pin.targetXPct}
                  cy={pin.targetYPct}
                  rx={1.55 / 1.6}
                  ry={1.55}
                  fill={accent}
                  stroke="#FFFFFF"
                  strokeWidth={0.45}
                />
              </g>
            );
          })}
        </svg>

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
                gap: 12,
                padding: '12px 22px',
                borderRadius: 18,
                backgroundColor: 'rgba(4, 12, 48, 0.95)',
                border: `3px solid ${accent}`,
                boxShadow: '0 10px 28px rgba(4, 12, 48, 0.48)',
                whiteSpace: 'nowrap',
                zIndex: 10,
              }}
            >
              <div
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  backgroundColor: accent,
                  flexShrink: 0,
                }}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <span
                  style={{
                    fontSize: 36,
                    fontWeight: 900,
                    color: TOKENS.colors.textPrimary,
                    lineHeight: 1.12,
                  }}
                >
                  {pin.label}
                </span>
                {pin.sublabel && (
                  <span
                    style={{
                      fontSize: 26,
                      fontWeight: 800,
                      color: TOKENS.colors.goldPrimary,
                      lineHeight: 1.18,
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

      <div
        style={{
          marginTop: 8,
          paddingLeft: 4,
          fontSize: 20,
          fontWeight: 700,
          color: TOKENS.colors.textSecondary,
          opacity: 0.9,
        }}
      >
        {disclaimer}
      </div>
    </div>
  );
};
