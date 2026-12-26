import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { BackgroundCanvas } from '../components/BackgroundCanvas';
import { CalloutZone } from '../components/CalloutZone';
import { PresenterPiP } from '../components/PresenterPiP';
import { SubtitleBar } from '../components/SubtitleBar';
import { SectionBreadcrumb, SeriesHeroHeader } from '../components/TopHeader';
import { AnatomyCard } from '../components/cards/AnatomyCard';
import {
  CaseSpotlightCard,
  DualComparisonCard,
} from '../components/cards/CaseSpotlightCard';
import { OutroCard } from '../components/cards/OutroCard';
import { PlaceholderReviewCard } from '../components/cards/PlaceholderReviewCard';
import { StatsChartCard } from '../components/cards/StatsChartCard';
import { VideoStageCard } from '../components/cards/VideoStageCard';
import { EpisodeConfig, RenderMode, SceneConfig } from '../schema/episode';
import { TOKENS } from '../theme/tokens';

const fontFamily = TOKENS.font.family;

export type MedicalShortProps = {
  episode: EpisodeConfig;
  modeOverride?: RenderMode;
};

/**
 * Sleek 5px yellow progress bar along the bottom of the Shorts-safe column
 * to boost viewer retention without touching YouTube's bottom player chrome.
 */
const RetentionProgressBar: React.FC<{ totalFrames: number }> = ({
  totalFrames,
}) => {
  const frame = useCurrentFrame();
  const pct = Math.min(100, Math.max(0, (frame / Math.max(1, totalFrames)) * 100));
  return (
    <div
      style={{
        position: 'absolute',
        top: TOKENS.layout.subtitleTop + 136,
        left: TOKENS.layout.paddingLeft,
        width: TOKENS.layout.contentWidth,
        height: 5,
        borderRadius: 999,
        backgroundColor: 'rgba(255, 255, 255, 0.16)',
        overflow: 'hidden',
        zIndex: 26,
      }}
    >
      <div
        style={{
          width: `${pct}%`,
          height: '100%',
          backgroundColor: TOKENS.colors.goldPrimary,
          borderRadius: 999,
          boxShadow: '0 0 10px rgba(247, 209, 23, 0.65)',
        }}
      />
    </div>
  );
};

const SceneContent: React.FC<{
  scene: SceneConfig;
  mode: RenderMode;
  hookIntroDurationSec?: number;
}> = ({ scene, mode, hookIntroDurationSec = 0 }) => {
  const frame = useCurrentFrame();

  const isHookScene = scene.index === '01';
  const hookActive = isHookScene && hookIntroDurationSec > 0 && frame < Math.round(hookIntroDurationSec * 30) + 6;

  // Scene 01 opens at full opacity on Frame 0 so auto-picked Shorts/Reels thumbnails are never blank;
  // Scenes 02+ use a crisp gentle incoming fade with zero dark dips.
  const enterOpacity = isHookScene
    ? 1
    : interpolate(frame, [0, 5], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

  if (scene.stage.type === 'outro') {
    return (
      <AbsoluteFill style={{ opacity: enterOpacity, fontFamily }}>
        <OutroCard
          brandTitle={scene.stage.brandTitle}
          website={scene.stage.website}
          tagline={scene.stage.tagline}
          ctaQuestion={scene.stage.ctaQuestion}
        />
      </AbsoluteFill>
    );
  }

  const showHeader = scene.showHeader !== false;
  const showPiP = scene.showPiP !== false;

  return (
    <AbsoluteFill style={{ fontFamily }}>
      {/* Show chapter breadcrumb cleanly on scenes 02+ (scene 01 stays ultra-clean like mockup) */}
      {showHeader && scene.index && scene.index !== '01' && (
        <SectionBreadcrumb index={scene.index} breadcrumb={scene.breadcrumb} />
      )}

      {/* Main Visual Stage Card (Shorts-safe column: left=48, width=856, height=544) */}
      <div
        style={{
          position: 'absolute',
          top: TOKENS.layout.stageTop,
          left: TOKENS.layout.paddingLeft,
          width: TOKENS.layout.contentWidth,
          height: TOKENS.layout.stageHeight,
          opacity: enterOpacity,
          zIndex: 15,
        }}
      >
        {scene.stage.type === 'dual_comparison' && (
          <DualComparisonCard items={scene.stage.items} instantEntry={isHookScene} />
        )}
        {scene.stage.type === 'case_spotlight' && (
          <CaseSpotlightCard
            portrait={scene.stage.portrait}
            actionVideoSrc={scene.stage.actionVideoSrc}
            actionImageSrc={scene.stage.actionImageSrc}
            actionVideoBadge={scene.stage.actionVideoBadge}
            caseBadge={scene.stage.caseBadge}
            caseTitle={scene.stage.caseTitle}
            caseSubtitle={scene.stage.caseSubtitle}
            facts={scene.stage.facts}
            footerNote={scene.stage.footerNote}
            instantEntry={isHookScene}
          />
        )}
        {scene.stage.type === 'anatomy' && (
          <AnatomyCard
            imageSrc={scene.stage.imageSrc}
            topBadge={scene.stage.topBadge}
            disclaimer={scene.stage.disclaimer}
            pins={scene.stage.pins}
          />
        )}
        {scene.stage.type === 'video_stage' && (
          <VideoStageCard
            topBadge={scene.stage.topBadge}
            videoSrc={scene.stage.videoSrc}
            fallbackImageSrc={scene.stage.fallbackImageSrc}
            stepTag={scene.stage.stepTag}
            placeholderPromptHint={scene.stage.placeholderPromptHint}
            disclaimer={scene.stage.disclaimer}
          />
        )}
        {scene.stage.type === 'placeholder' && (
          <PlaceholderReviewCard
            indexLabel={scene.stage.indexLabel}
            heading={scene.stage.heading}
            statusBadge={scene.stage.statusBadge}
            bullets={scene.stage.bullets}
            complianceNote={scene.stage.complianceNote}
            mode={mode}
            finalMedia={scene.stage.finalMedia}
          />
        )}
        {scene.stage.type === 'stats_chart' && (
          <StatsChartCard
            heading={scene.stage.heading}
            topBadge={scene.stage.topBadge}
            variant={scene.stage.variant}
            bars={scene.stage.bars}
            scaleLeft={scene.stage.scaleLeft}
            scaleRight={scene.stage.scaleRight}
            footnote={scene.stage.footnote}
          />
        )}
      </div>

      <CalloutZone callout={scene.callout} hasPiP={showPiP} instantEntry={isHookScene} />

      <SubtitleBar subtitles={scene.subtitles} overVideo={hookActive} />
    </AbsoluteFill>
  );
};

export const MedicalShort: React.FC<MedicalShortProps> = ({
  episode,
  modeOverride,
}) => {
  const effectiveMode = modeOverride ?? episode.mode;

  let cursorFrame = 0;
  const scheduledScenes = episode.scenes.map((scene) => {
    const durationInFrames = Math.round(scene.durationSec * episode.fps);
    const startFrame = cursorFrame;
    cursorFrame += durationInFrames;
    return { scene, startFrame, durationInFrames };
  });

  const outroEntry = scheduledScenes.find((s) => s.scene.stage.type === 'outro');
  const mainBodyFrames = outroEntry ? outroEntry.startFrame : cursorFrame;

  // Fallback parsing if hero fields aren't explicitly set
  const [fallbackSeries, fallbackEp] = episode.seriesBadge.split(' ');
  const seriesTitle = episode.seriesTitle ?? fallbackSeries ?? episode.seriesBadge;
  const episodeTag = episode.episodeTag ?? fallbackEp ?? '';
  const heroTitleWhite = episode.heroTitleWhite ?? episode.title.slice(0, 4);
  const heroTitleGold = episode.heroTitleGold ?? '解析';

  const totalFrames = cursorFrame;
  const bedConfig = episode.audioBed;
  const bedEnabled = !bedConfig?.disabled;
  const bedSrc = bedConfig?.src || 'audio/hao_clinical_calm_bed.mp3';
  const bedBaseVolume = bedConfig?.volume ?? 0.08;
  const bedFadeOutFrames = Math.round((bedConfig?.fadeOutSec ?? 2.2) * episode.fps);

  return (
    <AbsoluteFill style={{ fontFamily }}>
      <BackgroundCanvas />

      {/* Standard subtle royalty-free clinical ambient bed (-22 to -24 dB under voice) */}
      {bedEnabled && (
        <Audio
          src={staticFile(bedSrc)}
          loop
          volume={(f) => {
            const fadeIn = interpolate(f, [0, 15], [0.4, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            const fadeOut = interpolate(
              f,
              [Math.max(0, totalFrames - bedFadeOutFrames), totalFrames],
              [1, 0],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
            );
            return bedBaseVolume * fadeIn * fadeOut;
          }}
        />
      )}

      {episode.presenter.audioSrc && (
        <Audio
          src={staticFile(episode.presenter.audioSrc)}
          volume={episode.presenter.audioVolume ?? 1}
        />
      )}

      {/* Persistent Shorts Broadcast Hero Header + Continuous Presenter PiP + Subtle Progress Bar (ZERO flicker!) */}
      {mainBodyFrames > 0 && (
        <Sequence from={0} durationInFrames={mainBodyFrames} name="persistent-chrome">
          <SeriesHeroHeader
            seriesTitle={seriesTitle}
            episodeTag={episodeTag}
            heroTitleWhite={heroTitleWhite}
            heroTitleGold={heroTitleGold}
          />
          <PresenterPiP presenter={episode.presenter} />
          <RetentionProgressBar totalFrames={mainBodyFrames} />
        </Sequence>
      )}

      {scheduledScenes.map(({ scene, startFrame, durationInFrames }) => (
        <Sequence
          key={scene.id}
          from={startFrame}
          durationInFrames={durationInFrames}
          name={`${scene.index ?? 'end'}-${scene.id}`}
        >
          <SceneContent
            scene={scene}
            mode={effectiveMode}
            hookIntroDurationSec={episode.presenter.hookIntro?.durationSec ?? 0}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
