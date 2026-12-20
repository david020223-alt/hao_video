import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { TOKENS } from '../theme/tokens';

interface SeriesHeroHeaderProps {
  seriesTitle: string;
  episodeTag: string;
  heroTitleWhite: string;
  heroTitleGold: string;
}

/**
 * Persistent two-row Shorts broadcast hero header mounted ONCE at root
 * (zero flicker across all scenes). Left-aligned inside the Shorts-safe column.
 */
export const SeriesHeroHeader: React.FC<SeriesHeroHeaderProps> = ({
  seriesTitle,
  episodeTag,
  heroTitleWhite,
  heroTitleGold,
}) => {
  // Dynamically size giant hero headline so 6-8 characters fit on one punchy line
  const totalChars = heroTitleWhite.length + heroTitleGold.length;
  const heroFontSize = totalChars <= 6 ? 104 : totalChars <= 8 ? 88 : 74;

  return (
    <div
      style={{
        position: 'absolute',
        top: TOKENS.layout.headerTop,
        left: TOKENS.layout.paddingLeft,
        width: TOKENS.layout.contentWidth,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 6,
        fontFamily: TOKENS.font.family,
        zIndex: 24,
      }}
    >
      {/* Row 1: Bold yellow series title + outlined EP pill */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 18,
        }}
      >
        <span
          style={{
            fontSize: 56,
            fontWeight: 900,
            color: TOKENS.colors.goldPrimary,
            letterSpacing: '0.04em',
            lineHeight: 1.1,
          }}
        >
          {seriesTitle}
        </span>
        {episodeTag && (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '4px 24px',
              borderRadius: TOKENS.radii.pill,
              border: `2.5px solid ${TOKENS.colors.goldPrimary}`,
              backgroundColor: 'rgba(4, 12, 48, 0.72)',
              color: TOKENS.colors.goldPrimary,
              fontSize: 34,
              fontWeight: 800,
              letterSpacing: '0.05em',
              lineHeight: 1.15,
            }}
          >
            {episodeTag}
          </div>
        )}
      </div>

      {/* Row 2: Giant two-tone white + bright yellow hero headline */}
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          flexWrap: 'nowrap',
          gap: 10,
          fontSize: heroFontSize,
          fontWeight: 900,
          lineHeight: 1.12,
          letterSpacing: '0.02em',
          textShadow: '0 6px 24px rgba(0, 0, 0, 0.45)',
        }}
      >
        <span style={{ color: TOKENS.colors.textPrimary }}>{heroTitleWhite}</span>
        <span style={{ color: TOKENS.colors.goldPrimary }}>{heroTitleGold}</span>
      </div>
    </div>
  );
};

interface SectionBreadcrumbProps {
  index?: string;
  breadcrumb?: string;
}

/**
 * Compact per-scene chapter indicator tucked cleanly between the hero title and main stage.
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
        top: TOKENS.layout.breadcrumbTop,
        left: TOKENS.layout.paddingLeft,
        width: TOKENS.layout.contentWidth,
        display: 'flex',
        alignItems: 'baseline',
        gap: 12,
        opacity: textOpacity,
        fontSize: 27,
        fontWeight: 700,
        color: TOKENS.colors.textSecondary,
        letterSpacing: '0.03em',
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
          color: TOKENS.colors.goldPrimary,
          fontWeight: 900,
          paddingBottom: 5,
        }}
      >
        <span>{index}</span>
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            height: 3,
            width: `${Math.round(underlineProgress * 100)}%`,
            backgroundColor: TOKENS.colors.goldPrimary,
            borderRadius: 2,
          }}
        />
      </div>
      <span style={{ color: TOKENS.colors.goldPrimary, opacity: 0.7 }}>|</span>
      <span style={{ color: TOKENS.colors.textPrimary }}>{breadcrumb}</span>
    </div>
  );
};
