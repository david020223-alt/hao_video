import React from 'react';
import { Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { PresenterConfig } from '../schema/episode';
import { TOKENS } from '../theme/tokens';

interface PresenterPiPProps {
  presenter: PresenterConfig;
  /** Frame range during which the opening name badge ("程皓醫師 | 運動醫學") is displayed */
  badgeEndFrame?: number;
}

/**
 * Mounted ONCE continuously across all content scenes (01..08) to guarantee
 * smooth playback of the virtual anchor / talking-head video with ZERO flicker
 * or frame resets between slide transitions.
 */
export const PresenterPiP: React.FC<PresenterPiPProps> = ({
  presenter,
  badgeEndFrame = 270,
}) => {
  const frame = useCurrentFrame();

  const badgeIn = interpolate(frame, [4, 16], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const badgeOut = interpolate(
    frame,
    [Math.max(16, badgeEndFrame - 12), badgeEndFrame],
    [1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );
  const badgeOpacity = Math.min(badgeIn, badgeOut);

  const pulse = 0.65 + 0.35 * Math.sin((frame / 30) * Math.PI * 1.4);

  return (
    <div
      style={{
        position: 'absolute',
        right: TOKENS.layout.paddingX,
        top: TOKENS.layout.middleZoneTop,
        width: TOKENS.layout.pipWidth,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        zIndex: 28,
        fontFamily: TOKENS.font.family,
      }}
    >
      {/* Opening presenter identity pill ("程皓醫師 | 運動醫學") */}
      {badgeOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: -52,
            opacity: badgeOpacity,
            whiteSpace: 'nowrap',
            padding: '6px 18px',
            borderRadius: TOKENS.radii.pill,
            border: `1.5px solid ${TOKENS.colors.goldBorder}`,
            backgroundColor: TOKENS.colors.darkPillBg,
            color: TOKENS.colors.goldPrimary,
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: '0.03em',
            boxShadow: '0 4px 14px rgba(0,0,0,0.35)',
          }}
        >
          {presenter.nameBadge}
        </div>
      )}

      {/* Gold-bordered rounded PiP frame */}
      <div
        style={{
          width: TOKENS.layout.pipWidth,
          height: TOKENS.layout.pipHeight,
          borderRadius: TOKENS.radii.pip,
          border: `3px solid ${TOKENS.colors.goldPrimary}`,
          backgroundColor: '#10223E',
          overflow: 'hidden',
          position: 'relative',
          boxShadow: '0 14px 36px rgba(0, 0, 0, 0.45)',
        }}
      >
        {presenter.videoSrc ? (
          <OffthreadVideo
            src={staticFile(presenter.videoSrc)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center top',
            }}
          />
        ) : presenter.fallbackPortraitSrc ? (
          <Img
            src={staticFile(presenter.fallbackPortraitSrc)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center top',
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
              padding: 20,
              textAlign: 'center',
              background:
                'linear-gradient(160deg, rgba(21,49,92,0.92) 0%, rgba(9,22,44,0.98) 100%)',
              gap: 12,
            }}
          >
            <div
              style={{
                width: 84,
                height: 84,
                borderRadius: '50%',
                border: `2px solid rgba(229, 185, 75, ${0.4 + 0.4 * pulse})`,
                backgroundColor: 'rgba(229, 185, 75, 0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: TOKENS.colors.goldPrimary,
                fontSize: 32,
                fontWeight: 800,
              }}
            >
              程
            </div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 700,
                color: TOKENS.colors.textPrimary,
                lineHeight: 1.3,
              }}
            >
              程皓醫師
            </div>
            <div
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: TOKENS.colors.goldPrimary,
                backgroundColor: 'rgba(229, 185, 75, 0.14)',
                border: `1px dashed ${TOKENS.colors.cardDashedBorder}`,
                padding: '5px 12px',
                borderRadius: 10,
                lineHeight: 1.35,
              }}
            >
              虛擬主播 PiP 槽位
              <br />
              (HeyGen / DeeVid)
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
