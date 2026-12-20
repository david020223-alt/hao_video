import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { loadFont } from '@remotion/google-fonts/NotoSansTC';
import { BackgroundCanvas } from '../components/BackgroundCanvas';
import { CalloutZone } from '../components/CalloutZone';
import { PresenterPiP } from '../components/PresenterPiP';
import { SubtitleBar } from '../components/SubtitleBar';
import { SectionBreadcrumb, SeriesBadge } from '../components/TopHeader';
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

// Load Traditional Chinese Google Font once at module level
const { fontFamily } = loadFont('normal', {
  weights: ['400', '500', '700', '900'],
});

export type MedicalShortProps = {
  episode: EpisodeConfig;
  modeOverride?: RenderMode;
};

const SceneContent: React.FC<{
  scene: SceneConfig;
  mode: RenderMode;
}> = ({ scene, mode }) => {
  const frame = useCurrentFrame();

  // Crisp, gentle fade-in on incoming content ONLY (no dark fade-out dips -> ZERO flicker!)
  const enterOpacity = interpolate(frame, [0, 7], [0, 1], {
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
      {showHeader && (
        <SectionBreadcrumb index={scene.index} breadcrumb={scene.breadcrumb} />
      )}

      {/* Main Visual Stage Card */}
      <div
        style={{
          position: 'absolute',
          top: TOKENS.layout.stageTop,
          left: TOKENS.layout.paddingX,
          right: TOKENS.layout.paddingX,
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

      {/* Left-middle takeaway / pill callout zone */}
      <CalloutZone callout={scene.callout} hasPiP={showPiP} />

      {/* Bottom centered subtitle bar */}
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

  // Compute continuous main-body duration (all non-outro scenes) so the series badge
  // and presenter PiP remain mounted continuously with ZERO flicker across scene cuts!
  const outroEntry = scheduledScenes.find((s) => s.scene.stage.type === 'outro');
  const mainBodyFrames = outroEntry ? outroEntry.startFrame : cursorFrame;
  const firstSceneFrames = scheduledScenes[0]?.durationInFrames ?? 270;

  return (
    <AbsoluteFill style={{ fontFamily }}>
      {/* Layer 1: Continuous navy background (never unmounts) */}
      <BackgroundCanvas />

      {/* Optional continuous master narration audio track */}
      {episode.presenter.audioSrc && (
        <Audio
          src={staticFile(episode.presenter.audioSrc)}
          volume={episode.presenter.audioVolume ?? 1}
        />
      )}

      {/* Layer 2: Continuous Series Badge & Continuous Presenter PiP (ZERO flicker!) */}
      {mainBodyFrames > 0 && (
        <Sequence from={0} durationInFrames={mainBodyFrames} name="persistent-chrome">
          <SeriesBadge seriesBadge={episode.seriesBadge} />
          <PresenterPiP
            presenter={episode.presenter}
            badgeEndFrame={firstSceneFrames}
          />
        </Sequence>
      )}

      {/* Layer 3: Scene cards, breadcrumbs, callouts, subtitles, and outro */}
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
