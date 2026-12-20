/**
 * Design tokens faithfully calibrated to the Dr. Cheng Hao Sports Medicine
 * 9:16 micro-slide Short template ("球星傷病解密" series).
 */
export const TOKENS = {
  canvas: {
    width: 1080,
    height: 1920,
    fps: 30,
  },
  colors: {
    // Deep medical editorial navy gradient
    bgOuter: '#08152B',
    bgMid: '#0D2140',
    bgGlow: '#15315C',

    // Card surfaces
    cardDarkBg: 'rgba(13, 30, 58, 0.88)',
    cardDarkBorder: 'rgba(212, 175, 55, 0.34)',
    cardDashedBorder: 'rgba(212, 175, 55, 0.48)',
    creamCardBg: '#F6F2EB',

    // Gold accent palette
    goldBright: '#F2C94C',
    goldPrimary: '#E5B94B',
    goldMuted: '#C9A243',
    goldBorder: 'rgba(229, 185, 75, 0.72)',
    goldPillBg: 'rgba(196, 158, 60, 0.22)',
    olivePillBg: 'rgba(143, 120, 56, 0.42)',
    olivePillBorder: 'rgba(212, 175, 55, 0.48)',

    // Text hierarchy
    textPrimary: '#F8FAFC',
    textSecondary: '#CBD5E1',
    textMuted: '#8FA3BF',
    textDark: '#0B1B34',

    // Pill & badge surfaces
    darkPillBg: 'rgba(8, 21, 43, 0.78)',
    inactivePillBg: 'rgba(15, 34, 64, 0.85)',
    inactivePillBorder: 'rgba(148, 163, 184, 0.55)',

    // Alert/medical highlight (used sparingly for clinical callouts)
    clinicalCoral: '#E06D53',
  },
  layout: {
    // Horizontal padding on 1080px canvas
    paddingX: 56,
    // Vertical zone coordinates (1920px height; bottom ~240px reserved for Shorts/Reels UI safe zone)
    headerTop: 72,
    stageTop: 248,
    stageHeight: 790,
    middleZoneTop: 1106,
    middleZoneHeight: 332,
    pipWidth: 276,
    pipHeight: 312,
    subtitleTop: 1492,
    bottomSafeZone: 240,
  },
  radii: {
    card: 28,
    innerCard: 20,
    pip: 24,
    pill: 999,
  },
  font: {
    family: '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", system-ui, sans-serif',
  },
} as const;
