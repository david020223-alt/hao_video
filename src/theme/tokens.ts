/**
 * Design tokens calibrated to the YouTube Shorts / IG Reels safe-zone
 * sports-medicine broadcast layout ("球星傷病解密" series).
 *
 * Key safe zones on 1080x1920 canvas:
 * - Top 0..172px: clear for Shorts back/search/menu bar
 * - Right 904..1080px (176px): clear for Shorts Like/Comment/Share/Remix column
 * - Bottom 1500..1920px (420px): clear for channel avatar, subscribe pill, title & nav bar
 */
export const TOKENS = {
  canvas: {
    width: 1080,
    height: 1920,
    fps: 30,
  },
  colors: {
    // Rich midnight royal-navy broadcast canvas
    bgOuter: '#030A2E',
    bgMid: '#07144A',
    bgGlow: '#0F2470',

    // Card surfaces
    cardDarkBg: 'rgba(7, 20, 68, 0.90)',
    cardDarkBorder: '#F7D117',
    cardSubtleBorder: 'rgba(247, 209, 23, 0.55)',
    cardDashedBorder: 'rgba(247, 209, 23, 0.62)',
    creamCardBg: '#F6F2EB',

    // Vibrant broadcast yellow / gold accent palette
    goldBright: '#FFE033',
    goldPrimary: '#F7D117',
    goldMuted: '#D9B616',
    goldBorder: '#F7D117',
    goldPillBg: 'rgba(247, 209, 23, 0.16)',
    olivePillBg: 'rgba(180, 148, 28, 0.34)',
    olivePillBorder: 'rgba(247, 209, 23, 0.62)',

    // Text hierarchy
    textPrimary: '#FFFFFF',
    textSecondary: '#E2E8F0',
    textMuted: '#A8B7D4',
    textDark: '#040C30',

    // Pill & badge surfaces
    darkPillBg: 'rgba(4, 12, 48, 0.88)',
    inactivePillBg: 'rgba(9, 24, 78, 0.92)',
    inactivePillBorder: 'rgba(203, 213, 225, 0.6)',

    // Clinical highlight accent
    clinicalCoral: '#FF6B57',
  },
  layout: {
    // Tighter Shorts-safe margins to maximize 3D anatomy & visual real estate (+32% larger stage)
    paddingLeft: 32,
    paddingRight: 132,
    contentWidth: 1080 - 32 - 132, // 916px

    // Vertical layout bands (1920px height, minimal dark-blue dead space while clearing Shorts UI)
    headerTop: 112,
    breadcrumbTop: 292,
    stageTop: 338,
    stageHeight: 610,
    middleZoneTop: 1006,
    middleZoneHeight: 326,
    // Sleek Uf2xL9hfB04 golden-standard PiP dimensions
    pipWidth: 236,
    pipHeight: 318,
    // Pull PiP cleanly toward horizontal center while clearing Shorts right buttons
    pipRight: 164,
    subtitleTop: 1360,
    bottomSafeZone: 420,
  },
  radii: {
    card: 24,
    innerCard: 18,
    pip: 20,
    pill: 999,
  },
  font: {
    family: '"Microsoft JhengHei", "PingFang TC", "Noto Sans TC", system-ui, sans-serif',
  },
} as const;
