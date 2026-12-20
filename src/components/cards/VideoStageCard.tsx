import React from 'react';
import {
  Img,
  Loop,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { TOKENS } from '../../theme/tokens';

interface VideoStageCardProps {
  topBadge: string;
  videoSrc?: string;
  fallbackImageSrc?: string;
  stepTag?: string;
  placeholderPromptHint?: string;
  disclaimer: string;
}

export const VideoStageCard: React.FC<VideoStageCardProps> = ({
  topBadge,
  videoSrc,
  fallbackImageSrc,
  stepTag,
  placeholderPromptHint,
  disclaimer,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardEnter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 150 },
    durationInFrames: 18,
  });

  const panScale = interpolate(frame, [0, 260], [1.02, 1.09], {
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
      {/* Bright yellow-framed full-bleed 16:9 Google Flow dynamic basketball stage */}
      <div
        style={{
          flex: 1,
          borderRadius: TOKENS.radii.card,
          border: `4px solid ${TOKENS.colors.goldPrimary}`,
          backgroundColor: '#050E36',
          overflow: 'hidden',
          position: 'relative',
          boxShadow: '0 16px 40px rgba(0, 0, 0, 0.48)',
        }}
      >
        {videoSrc ? (
          <Loop durationInFrames={236}>
            <OffthreadVideo
              src={staticFile(videoSrc)}
              muted
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          </Loop>
        ) : fallbackImageSrc ? (
          <Img
            src={staticFile(fallbackImageSrc)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `scale(${panScale})`,
            }}
          />
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 32,
              textAlign: 'center',
              gap: 12,
            }}
          >
            <div style={{ fontSize: 26, fontWeight: 900, color: TOKENS.colors.goldPrimary }}>
              Google Flow 16:9 動態素材槽位
            </div>
            {placeholderPromptHint && (
              <div style={{ fontSize: 19, color: TOKENS.colors.textSecondary }}>
                {placeholderPromptHint}
              </div>
            )}
          </div>
        )}

        {/* Top-left AI disclosure badge */}
        <div
          style={{
            position: 'absolute',
            top: 16,
            left: 16,
            padding: '6px 18px',
            borderRadius: TOKENS.radii.pill,
            border: `2px solid ${TOKENS.colors.goldPrimary}`,
            backgroundColor: TOKENS.colors.darkPillBg,
            color: TOKENS.colors.goldPrimary,
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: '0.03em',
          }}
        >
          {topBadge}
        </div>

        {/* Optional step pill overlapping bottom-left */}
        {stepTag && (
          <div
            style={{
              position: 'absolute',
              left: 16,
              bottom: 16,
              padding: '8px 20px',
              borderRadius: TOKENS.radii.pill,
              backgroundColor: 'rgba(4, 12, 48, 0.88)',
              border: `2px solid ${TOKENS.colors.goldPrimary}`,
              color: TOKENS.colors.textPrimary,
              fontSize: 23,
              fontWeight: 800,
              letterSpacing: '0.03em',
              boxShadow: '0 6px 18px rgba(0, 0, 0, 0.45)',
            }}
          >
            {stepTag}
          </div>
        )}
      </div>

      <div
        style={{
          marginTop: 8,
          paddingLeft: 4,
          fontSize: 17,
          fontWeight: 600,
          color: TOKENS.colors.textSecondary,
          opacity: 0.85,
        }}
      >
        {disclaimer}
      </div>
    </div>
  );
};
