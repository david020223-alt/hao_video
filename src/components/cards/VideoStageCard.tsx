import React from 'react';
import {
  Img,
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
    durationInFrames: 20,
  });

  const panScale = interpolate(frame, [0, 240], [1.02, 1.09], {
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
        transform: `translateY(${interpolate(cardEnter, [0, 1], [14, 0])}px)`,
        fontFamily: TOKENS.font.family,
      }}
    >
      {/* Outer deep-navy stage frame matching EP01 #03 and #08 */}
      <div
        style={{
          flex: 1,
          borderRadius: TOKENS.radii.card,
          border: `2px solid ${TOKENS.colors.cardDarkBorder}`,
          backgroundColor: TOKENS.colors.cardDarkBg,
          padding: '24px 24px 30px 24px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
          boxShadow: '0 20px 46px rgba(0, 0, 0, 0.42)',
        }}
      >
        {/* Top-left badge ("示意圖" / "示意動畫") */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div
            style={{
              padding: '7px 20px',
              borderRadius: TOKENS.radii.pill,
              border: `1.5px solid ${TOKENS.colors.goldBorder}`,
              backgroundColor: TOKENS.colors.darkPillBg,
              color: TOKENS.colors.goldPrimary,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: '0.03em',
            }}
          >
            {topBadge}
          </div>
        </div>

        {/* 16:9 embedded video / AI motion frame */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            aspectRatio: '16 / 9',
            borderRadius: TOKENS.radii.innerCard,
            overflow: 'hidden',
            border: `2px solid rgba(229, 185, 75, 0.35)`,
            backgroundColor: '#0A1930',
            marginTop: 18,
            marginBottom: 14,
          }}
        >
          {videoSrc ? (
            <OffthreadVideo
              src={staticFile(videoSrc)}
              muted
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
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
                padding: 36,
                textAlign: 'center',
                gap: 14,
                background:
                  'linear-gradient(135deg, rgba(16,38,72,0.95) 0%, rgba(9,22,44,0.98) 100%)',
              }}
            >
              <div
                style={{
                  fontSize: 28,
                  fontWeight: 800,
                  color: TOKENS.colors.goldPrimary,
                }}
              >
                Google Flow 16:9 動態素材槽位
              </div>
              {placeholderPromptHint && (
                <div
                  style={{
                    fontSize: 21,
                    color: TOKENS.colors.textSecondary,
                    lineHeight: 1.5,
                    maxWidth: 740,
                  }}
                >
                  {placeholderPromptHint}
                </div>
              )}
            </div>
          )}

          {/* Optional step label pill overlapping bottom-left (e.g. "1 | 切入急停內扣") */}
          {stepTag && (
            <div
              style={{
                position: 'absolute',
                left: 20,
                bottom: 18,
                padding: '9px 22px',
                borderRadius: TOKENS.radii.pill,
                backgroundColor: 'rgba(8, 21, 43, 0.86)',
                border: `1.5px solid rgba(255, 255, 255, 0.25)`,
                color: TOKENS.colors.textPrimary,
                fontSize: 24,
                fontWeight: 700,
                letterSpacing: '0.03em',
                boxShadow: '0 6px 18px rgba(0, 0, 0, 0.4)',
              }}
            >
              {stepTag}
            </div>
          )}
        </div>
      </div>

      {/* Bottom gray compliance disclaimer */}
      <div
        style={{
          marginTop: 12,
          paddingLeft: 4,
          fontSize: 20,
          fontWeight: 500,
          color: TOKENS.colors.textMuted,
        }}
      >
        {disclaimer}
      </div>
    </div>
  );
};
