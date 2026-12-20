import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { TOKENS } from '../theme/tokens';

/**
 * Persistent top series badge mounted ONCE at composition root to guarantee
 * zero flicker across scene boundaries.
 */
export const SeriesBadge: React.FC<{ seriesBadge: string }> = ({
  seriesBadge,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: TOKENS.layout.headerTop,
        left: TOKENS.layout.paddingX,
        display: 'inline-flex',
        alignItems: 'center',
        padding: '8px 26px',
        borderRadius: TOKENS.radii.pill,
        border: `2px solid ${TOKENS.colors.goldBorder}`,
        backgroundColor: 'rgba(11, 27, 52, 0.78)',
        color: TOKENS.colors.goldPrimary,
        fontSize: 28,
        fontWeight: 700,
        letterSpacing: '0.04em',
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.25)',
        fontFamily: TOKENS.font.family,
        zIndex: 24,
      }}
    >
      {seriesBadge}
    </div>
  );
};

interface SectionBreadcrumbProps {
  index?: string;
  breadcrumb?: string;
}

/**
 * Per-scene numbered section breadcrumb sitting directly below the persistent SeriesBadge.
 */
export const SectionBreadcrumb: React.FC<SectionBreadcrumbProps> = ({
  index,
  breadcrumb,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!index || !breadcrumb) {
    return null;
  }

  const underlineProgress = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 180 },
    durationInFrames: 16,
  });

  const textOpacity = interpolate(frame, [0, 8], [0, 1], {
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: TOKENS.layout.headerTop + 72,
        left: TOKENS.layout.paddingX,
        right: TOKENS.layout.paddingX,
        display: 'flex',
        alignItems: 'baseline',
        gap: 14,
        opacity: textOpacity,
        fontSize: 31,
        fontWeight: 600,
        color: TOKENS.colors.textSecondary,
        letterSpacing: '0.02em',
        fontFamily: TOKENS.font.family,
        zIndex: 22,
      }}
    >
      <div
        style={{
          position: 'relative',
          display: 'inline-flex',
          flexDirection: 'column',
          alignItems: 'center',
          color: TOKENS.colors.textPrimary,
          fontWeight: 700,
          paddingBottom: 8,
        }}
      >
        <span>{index}</span>
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            height: 3.5,
            width: `${Math.round(underlineProgress * 100)}%`,
            backgroundColor: TOKENS.colors.goldPrimary,
            borderRadius: 2,
          }}
        />
      </div>
      <span style={{ color: TOKENS.colors.goldMuted, opacity: 0.7 }}>|</span>
      <span style={{ color: TOKENS.colors.textPrimary }}>{breadcrumb}</span>
    </div>
  );
};
