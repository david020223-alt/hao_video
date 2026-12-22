import React from 'react';
import { Img, OffthreadVideo, staticFile, useCurrentFrame } from 'remotion';
import { PresenterConfig } from '../schema/episode';
import { TOKENS } from '../theme/tokens';

interface PresenterPiPProps {
  presenter: PresenterConfig;
}

/**
 * Persistent horizontal-aspect doctor PiP frame mounted ONCE at root
 * (zero flicker across scene cuts) inside the YouTube Shorts safe column,
 * with persistent yellow-bordered identity pill ("程皓醫師 | 運動醫學") above.
 */
export const PresenterPiP: React.FC<PresenterPiPProps> = ({ presenter }) => {
  const frame = useCurrentFrame();
  const pulse = 0.65 + 0.35 * Math.sin((frame / 30) * Math.PI * 1.4);

  return (
    <div
      style={{
        position: 'absolute',
        right: TOKENS.layout.pipRight,
        top: TOKENS.layout.middleZoneTop,
        width: TOKENS.layout.pipWidth,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        zIndex: 28,
        fontFamily: TOKENS.font.family,
      }}
    >
      {/* Persistent yellow-bordered presenter badge above PiP matching layout mockup */}
      <div
        style={{
          position: 'absolute',
          top: -44,
          whiteSpace: 'nowrap',
          padding: '4px 18px',
          borderRadius: TOKENS.radii.pill,
          border: `2px solid ${TOKENS.colors.goldPrimary}`,
          backgroundColor: TOKENS.colors.darkPillBg,
          color: TOKENS.colors.goldPrimary,
          fontSize: 21,
          fontWeight: 800,
          letterSpacing: '0.04em',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.45)',
        }}
      >
        {presenter.nameBadge}
      </div>

      {/* Bright yellow-bordered upright upper-body PiP frame (size follows theme tokens) */}
      <div
        style={{
          width: TOKENS.layout.pipWidth,
          height: TOKENS.layout.pipHeight,
          borderRadius: TOKENS.radii.pip,
          border: `4px solid ${TOKENS.colors.goldPrimary}`,
          backgroundColor: '#0A1845',
          overflow: 'hidden',
          position: 'relative',
          boxShadow: '0 14px 36px rgba(0, 0, 0, 0.5)',
        }}
      >
        {presenter.videoSrc ? (
          <OffthreadVideo
            src={staticFile(presenter.videoSrc)}
            muted={Boolean(presenter.audioSrc)}
            volume={presenter.audioVolume ?? 1}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: presenter.objectPosition ?? '50% 10%',
              transform: presenter.scale ? `scale(${presenter.scale})` : undefined,
              transformOrigin: '50% 20%',
            }}
          />
        ) : presenter.fallbackPortraitSrc ? (
          <Img
            src={staticFile(presenter.fallbackPortraitSrc)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: presenter.objectPosition ?? '50% 10%',
              transform: presenter.scale ? `scale(${presenter.scale})` : undefined,
              transformOrigin: '50% 20%',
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
              padding: 16,
              textAlign: 'center',
              background:
                'linear-gradient(160deg, rgba(15,36,112,0.95) 0%, rgba(4,12,48,0.98) 100%)',
              gap: 8,
            }}
          >
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: '50%',
                border: `2px solid rgba(247, 209, 23, ${0.4 + 0.4 * pulse})`,
                backgroundColor: 'rgba(247, 209, 23, 0.14)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: TOKENS.colors.goldPrimary,
                fontSize: 28,
                fontWeight: 900,
              }}
            >
              程
            </div>
            <div
              style={{
                fontSize: 20,
                fontWeight: 800,
                color: TOKENS.colors.textPrimary,
              }}
            >
              程皓醫師 PiP 槽位
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
