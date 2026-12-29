import React from 'react';
import { Composition } from 'remotion';
import ep01Data from '../episodes/ep01_meniscus_tear/episode.json';
import ep02Data from '../episodes/ep02_ajay_mitchell_acl/episode.json';
import { BreakingTradeShort, BreakingTradeTimings } from './compositions/BreakingTradeShort';
import { EpisodeCover } from './compositions/EpisodeCover';
import { MedicalShort } from './compositions/MedicalShort';
import { EpisodeConfig, getTotalDurationInFrames } from './schema/episode';
import { TOKENS } from './theme/tokens';

const ep01 = ep01Data as EpisodeConfig;
const ep02 = ep02Data as EpisodeConfig;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* EP01: Meniscus Tear (Zero-Flicker Remake + Updated Slide 06) */}
      <Composition
        id="EP01-MeniscusTear"
        component={MedicalShort}
        durationInFrames={getTotalDurationInFrames(ep01)}
        fps={ep01.fps}
        width={TOKENS.canvas.width}
        height={TOKENS.canvas.height}
        calculateMetadata={({ props }) => ({
          durationInFrames: getTotalDurationInFrames(props.episode),
          fps: props.episode.fps,
        })}
        defaultProps={{
          episode: ep01,
          modeOverride: 'final' as const,
        }}
      />

      <Composition
        id="EP01-MeniscusTear-Review"
        component={MedicalShort}
        durationInFrames={getTotalDurationInFrames(ep01)}
        fps={ep01.fps}
        width={TOKENS.canvas.width}
        height={TOKENS.canvas.height}
        calculateMetadata={({ props }) => ({
          durationInFrames: getTotalDurationInFrames(props.episode),
          fps: props.episode.fps,
        })}
        defaultProps={{
          episode: ep01,
          modeOverride: 'review' as const,
        }}
      />

      <Composition
        id="EP01-Cover"
        component={EpisodeCover}
        durationInFrames={1}
        fps={ep01.fps}
        width={TOKENS.canvas.width}
        height={TOKENS.canvas.height}
        defaultProps={{
          episode: ep01,
        }}
      />

      {/* EP02: Ajay Mitchell Left Knee ACL + MCL Tear */}
      <Composition
        id="EP02-AjayMitchell-ACL"
        component={MedicalShort}
        durationInFrames={getTotalDurationInFrames(ep02)}
        fps={ep02.fps}
        width={TOKENS.canvas.width}
        height={TOKENS.canvas.height}
        calculateMetadata={({ props }) => ({
          durationInFrames: getTotalDurationInFrames(props.episode),
          fps: props.episode.fps,
        })}
        defaultProps={{
          episode: ep02,
          modeOverride: 'final' as const,
        }}
      />

      <Composition
        id="EP02-AjayMitchell-ACL-Review"
        component={MedicalShort}
        durationInFrames={getTotalDurationInFrames(ep02)}
        fps={ep02.fps}
        width={TOKENS.canvas.width}
        height={TOKENS.canvas.height}
        calculateMetadata={({ props }) => ({
          durationInFrames: getTotalDurationInFrames(props.episode),
          fps: props.episode.fps,
        })}
        defaultProps={{
          episode: ep02,
          modeOverride: 'review' as const,
        }}
      />

      <Composition
        id="EP02-Cover"
        component={EpisodeCover}
        durationInFrames={1}
        fps={ep02.fps}
        width={TOKENS.canvas.width}
        height={TOKENS.canvas.height}
        defaultProps={{
          episode: ep02,
        }}
      />

      {/* Breaking NBA Trade / News Short (Zero Presenter PiP) */}
      <Composition
        id="BreakingTradeShort"
        component={BreakingTradeShort}
        durationInFrames={690}
        fps={30}
        width={TOKENS.canvas.width}
        height={TOKENS.canvas.height}
        calculateMetadata={({ props }) => {
          const t = props.timings as BreakingTradeTimings | undefined;
          const total = t ? t.scene6.from + t.scene6.duration : 690;
          return {
            durationInFrames: total,
            fps: 30,
          };
        }}
        defaultProps={{
          title: '勇士重磅交易！',
          audioSrc: 'audio/hao_clinical_calm_bed.mp3',
        }}
      />
    </>
  );
};
