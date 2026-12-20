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
import { VideoStageCard } from '../components/cards/VideoStageCard';
import { EpisodeConfig, RenderMode, SceneConfig } from '../schema/episode';
import { TOKENS } from '../theme/tokens';

const fontFamily = TOKENS.font.family;

export type MedicalShortProps = {
  episode: EpisodeConfig;
  modeOverride?: RenderMode;
};

const SceneContent: React.FC<{
  scene: SceneConfig;
  mode: RenderMode;
}> = ({ scene, mode }) => {
  const frame = useCurrentFrame();

  // Gentle incoming fade ONLY (no dark dips between scenes -> ZERO flicker!)
  const enterOpacity = interpolate(frame, [0, 6], [0, 1], {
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
          <DualComparisonCard items={scene.stage.items} />
        )}
        {scene.stage.type === 'case_spotlight' && (
          <CaseSpotlightCard
            portrait={scene.stage.portrait}
            actionVideoSrc={scene.stage.actionVideoSrc}
            actionVideoBadge={scene.stage.actionVideoBadge}
            caseBadge={scene.stage.caseBadge}
            caseTitle={scene.stage.caseTitle}
            caseSubtitle={scene.stage.caseSubtitle}
            facts={scene.stage.facts}
            footerNote={scene.stage.footerNote}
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
      </div>

      <CalloutZone callout={scene.callout} hasPiP={showPiP} />

      <SubtitleBar subtitles={scene.subtitles} />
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

  return (
    <AbsoluteFill style={{ fontFamily }}>
      <BackgroundCanvas />

      {episode.presenter.audioSrc && (
        <Audio
          src={staticFile(episode.presenter.audioSrc)}
          volume={episode.presenter.audioVolume ?? 1}
        />
      )}

      {/* Persistent Shorts Broadcast Hero Header + Continuous Presenter PiP (ZERO flicker!) */}
      {mainBodyFrames > 0 && (
        <Sequence from={0} durationInFrames={mainBodyFrames} name="persistent-chrome">
          <SeriesHeroHeader
            seriesTitle={seriesTitle}
            episodeTag={episodeTag}
            heroTitleWhite={heroTitleWhite}
            heroTitleGold={heroTitleGold}
          />
          <PresenterPiP presenter={episode.presenter} />
        </Sequence>
      )}

      {scheduledScenes.map(({ scene, startFrame, durationInFrames }) => (
        <Sequence
          key={scene.id}
          from={startFrame}
          durationInFrames={durationInFrames}
          name={`${scene.index ?? 'end'}-${scene.id}`}
        >
          <SceneContent scene={scene} mode={effectiveMode} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
