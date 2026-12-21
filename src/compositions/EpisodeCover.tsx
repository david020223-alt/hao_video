import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { BackgroundCanvas } from '../components/BackgroundCanvas';
import { EpisodeConfig } from '../schema/episode';
import { TOKENS } from '../theme/tokens';

export type EpisodeCoverProps = {
  episode: EpisodeConfig;
};

/**
 * High-CTR 9:16 Cover Thumbnail Generator (YouTube Shorts / IG Reels / FB Reels).
 *
 * All hero typography, doctor half-body authority portrait, and athlete+anatomy
 * visual hook sit cleanly inside the central 1:1 IG Profile Grid safe box
 * (y = 420..1500 on 1080x1920) with zero tiny clutter text.
 */
export const EpisodeCover: React.FC<EpisodeCoverProps> = ({ episode }) => {
  const cover = episode.cover;
  const seriesTitle = episode.seriesTitle ?? '球星傷病解密';
  const episodeTag = episode.episodeTag ?? '';
  const hook1 = cover?.hookLine1 ?? episode.heroTitleWhite ?? episode.title.slice(0, 8);
  const hook2 = cover?.hookLine2Gold ?? episode.heroTitleGold ?? '關鍵解密';
  const subBadge = cover?.subBadge ?? '運動醫學科程皓醫師';
  const doctorSrc =
    episode.presenter.fallbackPortraitSrc ??
    'episodes/ep02_ajay_mitchell_acl/dr_hao_clinic_avatar.jpg';

  const line1Size = hook1.length <= 7 ? 96 : hook1.length <= 9 ? 84 : 74;
  const line2Size = hook2.length <= 7 ? 96 : hook2.length <= 9 ? 84 : 74;

  return (
    <AbsoluteFill style={{ fontFamily: TOKENS.font.family }}>
      <BackgroundCanvas />

      {/* Subtle golden radial rim glow behind central 1:1 focal box */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 48%, rgba(247, 209, 23, 0.14) 0%, rgba(15, 36, 112, 0.0) 58%)',
        }}
      />

      {/* Central 1:1 IG Grid Safe Container (y = 350..1530, strictly inside 1:1 profile crop with zero overflow) */}
      <div
        style={{
          position: 'absolute',
          top: 350,
          left: 56,
          right: 56,
          height: 1180,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
          overflow: 'hidden',
        }}
      >
        {/* Top Series Identity Pill */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 16,
            padding: '8px 28px',
            borderRadius: TOKENS.radii.pill,
            border: `3px solid ${TOKENS.colors.goldPrimary}`,
            backgroundColor: 'rgba(4, 12, 48, 0.85)',
            boxShadow: '0 8px 26px rgba(0, 0, 0, 0.45)',
            flexShrink: 0,
          }}
        >
          <span
            style={{
              fontSize: 36,
              fontWeight: 900,
              color: TOKENS.colors.goldPrimary,
              letterSpacing: '0.06em',
            }}
          >
            {seriesTitle}
          </span>
          {episodeTag && (
            <span
              style={{
                padding: '2px 18px',
                borderRadius: TOKENS.radii.pill,
                backgroundColor: TOKENS.colors.goldPrimary,
                color: TOKENS.colors.textDark,
                fontSize: 28,
                fontWeight: 900,
                letterSpacing: '0.04em',
              }}
            >
              {episodeTag}
            </span>
          )}
        </div>

        {/* Giant 2-Line Pain-Point / Curiosity Hook Headline */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 8,
            flexShrink: 0,
          }}
        >
          <div
            style={{
              fontSize: line1Size,
              fontWeight: 900,
              color: TOKENS.colors.textPrimary,
              lineHeight: 1.1,
              letterSpacing: '0.02em',
              textShadow: '0 8px 28px rgba(0, 0, 0, 0.65)',
              whiteSpace: 'nowrap',
            }}
          >
            {hook1}
          </div>
          <div
            style={{
              fontSize: line2Size,
              fontWeight: 900,
              color: TOKENS.colors.goldPrimary,
              lineHeight: 1.1,
              letterSpacing: '0.02em',
              textShadow: '0 8px 28px rgba(0, 0, 0, 0.65)',
              whiteSpace: 'nowrap',
            }}
          >
            {hook2}
          </div>

          {/* Audience / Topic Pill */}
          <div
            style={{
              marginTop: 6,
              padding: '7px 26px',
              borderRadius: TOKENS.radii.pill,
              backgroundColor: 'rgba(255, 107, 87, 0.24)',
              border: '2.5px solid #FF6B57',
              color: '#FFE6E1',
              fontSize: 30,
              fontWeight: 900,
              letterSpacing: '0.04em',
            }}
          >
            {subBadge}
          </div>
        </div>

        {/* Visual Showcase Row: flex:1 + minHeight:0 guarantees 100% fit inside the 1:1 safe box */}
        <div
          style={{
            width: '100%',
            flex: 1,
            minHeight: 0,
            display: 'grid',
            gridTemplateColumns: '1.02fr 0.98fr',
            gridTemplateRows: 'minmax(0, 1fr)',
            gap: 22,
            marginTop: 6,
          }}
        >
          {/* Left column: Athlete Top + 3D Anatomy Bottom */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
              height: '100%',
              minHeight: 0,
            }}
          >
            {cover?.athleteImageSrc && (
              <div
                style={{
                  flex: 1.05,
                  minHeight: 0,
                  borderRadius: 22,
                  border: `4px solid ${TOKENS.colors.goldPrimary}`,
                  overflow: 'hidden',
                  position: 'relative',
                  backgroundColor: '#0A1845',
                  boxShadow: '0 14px 34px rgba(0,0,0,0.5)',
                }}
              >
                <Img
                  src={staticFile(cover.athleteImageSrc)}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: cover.athleteObjectPosition ?? '50% 16%',
                  }}
                />
              </div>
            )}
            {cover?.anatomyImageSrc && (
              <div
                style={{
                  flex: 0.95,
                  minHeight: 0,
                  borderRadius: 22,
                  border: `4px solid ${TOKENS.colors.goldPrimary}`,
                  overflow: 'hidden',
                  backgroundColor: TOKENS.colors.creamCardBg,
                  boxShadow: '0 14px 34px rgba(0,0,0,0.5)',
                  padding: 8,
                }}
              >
                <Img
                  src={staticFile(cover.anatomyImageSrc)}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                  }}
                />
              </div>
            )}
          </div>

          {/* Right column: Dr. Cheng Hao Clinic Authority Portrait */}
          <div
            style={{
              height: '100%',
              minHeight: 0,
              borderRadius: 24,
              border: `5px solid ${TOKENS.colors.goldPrimary}`,
              overflow: 'hidden',
              position: 'relative',
              backgroundColor: '#0A1845',
              boxShadow: '0 18px 42px rgba(0, 0, 0, 0.55)',
            }}
          >
            <Img
              src={staticFile(doctorSrc)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: '50% 18%',
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(180deg, rgba(4,12,48,0) 64%, rgba(4,12,48,0.95) 100%)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: 18,
                left: 16,
                right: 16,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <div
                style={{
                  fontSize: 38,
                  fontWeight: 900,
                  color: TOKENS.colors.goldPrimary,
                  letterSpacing: '0.06em',
                  textShadow: '0 3px 12px rgba(0,0,0,0.9)',
                }}
              >
                程皓醫師
              </div>
              <div
                style={{
                  fontSize: 24,
                  fontWeight: 800,
                  color: TOKENS.colors.textPrimary,
                  letterSpacing: '0.08em',
                  textShadow: '0 2px 10px rgba(0,0,0,0.9)',
                }}
              >
                運動醫學科解析
              </div>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
