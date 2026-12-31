import { SeriesThemeId } from '../theme/seriesThemes';

export type RenderMode = 'review' | 'final';

export interface SubtitleCue {
  /** Start time relative to scene start (seconds) */
  startSec: number;
  /** End time relative to scene start (seconds) */
  endSec: number;
  /**
   * Subtitle text. Wrap emphasized medical keywords in 【...】
   * to render them in warm gold highlight automatically.
   */
  text: string;
}

export interface AnatomyPin {
  /** Horizontal position in percent (0-100) inside the anatomy card */
  xPct: number;
  /** Vertical position in percent (0-100) inside the anatomy card */
  yPct: number;
  /** Optional target anchor point on the anatomy structure for a crisp leader line */
  targetXPct?: number;
  targetYPct?: number;
  /** Short badge label, e.g. "ACL 前十字韌帶" */
  label: string;
  /** Secondary detail, e.g. "中央穩定・防前移扭轉" */
  sublabel?: string;
  /** Visual accent color variant */
  tone?: 'gold' | 'coral' | 'navy';
  /** Delay before pin animates in (seconds from scene start) */
  delaySec?: number;
}

export interface DualPortraitItem {
  name: string;
  meta: string;
  /** Relative path inside `public/` */
  imageSrc: string;
  /** Optional relative path inside `public/` to dynamic playing basketball video */
  videoSrc?: string;
  /** Optional top-left pill badge, e.g. "AI 動態示意" */
  topBadge?: string;
  /** Two-line copyright attribution beneath the portrait */
  creditLine1: string;
  creditLine2?: string;
}

export interface CaseFactItem {
  label: string;
  value: string;
  highlight?: boolean;
}

export interface StatsChartBar {
  label: string;
  valueLabel: string;
  sublabel?: string;
  /** Bar fill width percentage (0..100) */
  percent: number;
  tone?: 'gold' | 'cyan' | 'coral';
  icon?: 'chart' | 'ball' | 'alert';
  activateAtSec?: number;
}

export type StageCardConfig =
  | {
      type: 'dual_comparison';
      items: [DualPortraitItem, DualPortraitItem];
    }
  | {
      type: 'case_spotlight';
      portrait: DualPortraitItem;
      /** Optional dynamic playing basketball action clip embedded in the right card */
      actionVideoSrc?: string;
      /** Optional static/Ken-Burns action visual embedded in the right card when no video clip is used */
      actionImageSrc?: string;
      actionVideoBadge?: string;
      /** Right-hand structured clinical injury card */
      caseBadge: string;
      caseTitle: string;
      caseSubtitle: string;
      facts: CaseFactItem[];
      footerNote: string;
    }
  | {
      type: 'anatomy';
      /** Relative path inside `public/` */
      imageSrc: string;
      topBadge: string;
      disclaimer: string;
      pins?: AnatomyPin[];
    }
  | {
      type: 'video_stage';
      topBadge: string;
      /** Relative path inside `public/` to Google Flow MP4 video (optional) */
      videoSrc?: string;
      /** Relative path inside `public/` to fallback still image when video is not yet placed */
      fallbackImageSrc?: string;
      /** Optional step badge on bottom-left of video frame, e.g. "1 | 切入急停內扣" */
      stepTag?: string;
      /** Optional overlay hint shown only when neither videoSrc nor fallbackImageSrc exists */
      placeholderPromptHint?: string;
      disclaimer: string;
    }
  | {
      type: 'placeholder';
      indexLabel: string;
      heading: string;
      statusBadge: string;
      bullets: string[];
      complianceNote: string;
      /** Optional final-mode visual replacement once filmed/approved */
      finalMedia?: {
        kind: 'image' | 'video';
        src: string;
        topBadge: string;
        disclaimer: string;
      };
    }
  | {
      type: 'stats_chart';
      heading: string;
      topBadge?: string;
      /** 'bars' (default horizontal bar comparison / ladder) or 'kpi' (giant bold player stat numbers, no bars) */
      variant?: 'bars' | 'kpi';
      bars: StatsChartBar[];
      scaleLeft?: string;
      scaleRight?: string;
      footnote?: string;
    }
  | {
      type: 'outro';
      brandTitle: string;
      website: string;
      tagline?: string;
      /** Optional lightweight interactive comment prompt shown on the outro card */
      ctaQuestion?: string;
    };

export type CalloutConfig =
  | {
      type: 'none';
    }
  | {
      type: 'headline';
      line1: string;
      line2Gold: string;
      subcaption?: string;
    }
  | {
      type: 'pills_sequence';
      /** Optional bold white heading directly above the pills (e.g. "PRP") */
      eyebrow?: string;
      pills: {
        label: string;
        /** Second offset (relative to scene start) when this pill activates in solid gold */
        activateAtSec: number;
      }[];
    }
  | {
      type: 'formula';
      items: {
        label: string;
        activateAtSec: number;
      }[];
    };

export interface SceneConfig {
  id: string;
  /** Two-digit section number, e.g. "01" (omitted on outro) */
  index?: string;
  /** Breadcrumb label shown next to index, e.g. "球星傷病開場" */
  breadcrumb?: string;
  /** Duration of this scene in seconds */
  durationSec: number;
  /** Whether to show the top series badge + breadcrumb */
  showHeader?: boolean;
  /** Whether to show the Dr. Cheng Hao PiP box */
  showPiP?: boolean;
  /** Show the "程皓醫師 | 運動醫學" pill above PiP (usually true on scene 01) */
  showPiPBadge?: boolean;
  stage: StageCardConfig;
  callout: CalloutConfig;
  subtitles: SubtitleCue[];
  /** Optional spoken groups. Use the same words as the subtitles, with independent punctuation. */
  ttsSegments?: string[];
}

export interface PresenterHookIntroConfig {
  /** Duration in seconds for full-screen / split-screen presenter opening before morphing into PiP */
  durationSec: number;
  /**
   * 'hero_video_corner_pip': giant (~60% screen) top impact video + ~1/4-screen bottom-right doctor PiP (recommended default);
   * 'split_top_visual': 50/50 split visual on top + full-width presenter on bottom;
   * 'full_bleed': full-screen presenter
   */
  layout?: 'full_bleed' | 'split_top_visual' | 'hero_video_corner_pip';
  /** Optional top-half image path inside public/ for split_top_visual mode */
  topImageSrc?: string;
  /** Optional top-half muted video path inside public/ for split_top_visual mode */
  topVideoSrc?: string;
  /** Optional exact loop duration in frames for short muted slow-mo impact clips */
  topVideoLoopFrames?: number;
  /** Optional pulsing red target circle or pointer line drawn over the injury point (transformative commentary visual) */
  impactCircle?: {
    xPct: number;
    yPct: number;
    radiusPx?: number;
    label?: string;
    /** 'circle' (default pulsing target ring) or 'pointer' (clean callout line + anchor dot for moving limbs) */
    style?: 'circle' | 'pointer';
    /** Label badge position in percent when style === 'pointer' */
    labelXPct?: number;
    labelYPct?: number;
  };
  /** Optional glowing 3D anatomy mini-PiP overlaid in top-right of the hook visual (mute-friendly credibility) */
  miniAnatomyPipSrc?: string;
  /** Optional short label inside the mini 3D anatomy PiP (e.g. "股四頭肌") */
  miniAnatomyPipLabel?: string;
  /** Top badge shown over the split visual, e.g. "球星急診室 EP01" */
  topBadge?: string;
  /** Punchy white hook headline shown during opening seconds */
  hookHeadline?: string;
  /** Punchy gold second line shown during opening seconds */
  hookSublineGold?: string;
}

export interface PresenterConfig {
  nameBadge: string;
  /**
   * Relative path inside `public/` to the continuous HeyGen / real-shot presenter MP4.
   * When omitted or unavailable in preview, renders a clean branded presenter slot.
   */
  videoSrc?: string;
  /** Optional portrait image fallback inside `public/` for preview before HeyGen render */
  fallbackPortraitSrc?: string;
  /** CSS object-position inside the PiP frame for precise head centering (default "50% 10%") */
  objectPosition?: string;
  /** Subtle scale adjustment inside the PiP frame (default 1.0) */
  scale?: number;
  /** Optional external narration in public/. Replaces the embedded audio when set. */
  audioSrc?: string;
  /** Volume 0-1 */
  audioVolume?: number;
  /** When true, hides the doctor avatar/video PiP box and renders only the persistent corner brand badge pill */
  badgeOnly?: boolean;
  /** Optional viral Shorts full/split-screen presenter opening that smoothly morphs into PiP */
  hookIntro?: PresenterHookIntroConfig;
}

export interface AudioBedConfig {
  /** Relative path inside `public/`, defaults to "audio/hao_clinical_calm_bed.mp3" */
  src: string;
  /** Linear gain (0-1), recommended 0.07-0.09 (~-22 to -24 dB below voice) */
  volume?: number;
  /** Smooth fade-out duration at the end of the Short (seconds) */
  fadeOutSec?: number;
  /** Set true to explicitly disable background music on an episode */
  disabled?: boolean;
}

export interface CoverConfig {
  /** Giant punchy 1st line inside the 1:1 IG Grid center safe zone (6-9 chars) */
  hookLine1: string;
  /** Giant bright-yellow 2nd line inside the 1:1 IG Grid center safe zone (6-10 chars) */
  hookLine2Gold: string;
  /** Short pill subtitle below headline (e.g. "籃球・羽球・網球・匹克球必看") */
  subBadge: string;
  /** Left visual card inside cover (real athlete photo) */
  athleteImageSrc: string;
  /** Right visual card inside cover (3D anatomy illustration) */
  anatomyImageSrc: string;
  /** Optional portrait crop focus for athlete photo */
  athleteObjectPosition?: string;
}

export interface EpisodeConfig {
  id: string;
  /** Visual series theme: 'er_broadcast' (《球星急診室》, default) or 'biomech_lab' (《球星人體實驗室》) */
  theme?: SeriesThemeId;
  /** Series title rendered in primary accent on row 1, e.g. "球星傷病解密" or "球星人體實驗室" */
  seriesTitle?: string;
  /** Episode pill code next to seriesTitle, e.g. "EP02" */
  episodeTag?: string;
  /** Large white first part of row-2 hero title, e.g. "半月板" or "前十字韌帶" */
  heroTitleWhite?: string;
  /** Large yellow second part of row-2 hero title, e.g. "撕裂傷" */
  heroTitleGold?: string;
  /** Legacy fallback combined series badge */
  seriesBadge: string;
  title: string;
  mode: RenderMode;
  fps: number;
  presenter: PresenterConfig;
  /** Soft royalty-free ambient BGM bed (-22 to -24 dB under voice); enabled by default */
  audioBed?: AudioBedConfig;
  /** High-CTR IG Reels / YT Shorts cover generator metadata (centered inside 1:1 grid safe box) */
  cover?: CoverConfig;
  scenes: SceneConfig[];
}

export function getTotalDurationInFrames(episode: EpisodeConfig): number {
  const totalSec = episode.scenes.reduce((sum, s) => sum + s.durationSec, 0);
  return Math.round(totalSec * episode.fps);
}
