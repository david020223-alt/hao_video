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
import { PresenterConfig } from '../schema/episode';
import { HudCornerBrackets, useSeriesTheme } from '../theme/seriesThemes';
import { TOKENS } from '../theme/tokens';

interface PresenterPiPProps {
  presenter: PresenterConfig;
}

/**
 * Persistent doctor presenter mounted ONCE at root (zero audio break, zero flicker).
 * - Standard mode: sleek themed half-body PiP frame inside the Shorts safe column.
 * - Optional `hookIntro` mode: opens full-bleed / 50-50 split / hero_video_corner_pip
 *   (top 60% muted slow-mo video + 406x504 bottom-right corner doctor PiP),
 *   then smoothly morphs into the standard PiP frame via spring interpolation.
 */
export const PresenterPiP: React.FC<PresenterPiPProps> = ({ presenter }) => {
  const theme = useSeriesTheme();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pulse = 0.65 + 0.35 * Math.sin((frame / 30) * Math.PI * 1.4);

  if (presenter.badgeOnly) {
    return (
      <div
        style={{
          position: 'absolute',
          right: TOKENS.layout.paddingRight,
          top: TOKENS.layout.subtitleTop + 156,
          zIndex: 28,
          whiteSpace: 'nowrap',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          padding: '8px 22px',
          borderRadius: theme.radii.badge,
          border: `2.5px solid ${theme.colors.accentPrimary}`,
          backgroundColor: theme.colors.darkPillBg,
          color: theme.colors.accentPrimary,
          fontFamily: theme.font.family,
          fontSize: 24,
          fontWeight: 900,
          letterSpacing: '0.05em',
          boxShadow: theme.isLab
            ? `0 6px 20px rgba(0, 0, 0, 0.58), 0 0 14px ${theme.colors.accentGlow}`
            : '0 6px 20px rgba(0, 0, 0, 0.52), 0 0 12px rgba(247, 209, 23, 0.22)',
        }}
      >
        <span
          style={{
            width: 9,
            height: 9,
            borderRadius: '50%',
            backgroundColor: theme.colors.accentPrimary,
            flexShrink: 0,
          }}
        />
        <span>{presenter.nameBadge}</span>
      </div>
    );
  }

  const hook = presenter.hookIntro;
  const hookFrames = hook ? Math.round(hook.durationSec * fps) : 0;
  const hasHook = Boolean(hook && hookFrames > 0);

  // morph: 0 = full/split hook opening, 1 = settled compact PiP frame
  const morph = hasHook
    ? frame < hookFrames
      ? 0
      : spring({
          frame: frame - hookFrames,
          fps,
          config: { damping: 20, stiffness: 150 },
          durationInFrames: 16,
        })
    : 1;

  const isHeroCorner = hook?.layout === 'hero_video_corner_pip';
  const isSplit = hook?.layout === 'split_top_visual' || (!hook?.layout && hasHook);
  const hasTopVisual = isSplit || isHeroCorner;
  const splitTopHeight = isHeroCorner ? 1120 : 680;

  // Target settled PiP rectangle in absolute canvas coordinates
  const pipLeft = TOKENS.canvas.width - TOKENS.layout.pipRight - TOKENS.layout.pipWidth;
  const pipTop = TOKENS.layout.middleZoneTop;
  const pipWidth = TOKENS.layout.pipWidth;
  const pipHeight = TOKENS.layout.pipHeight;

  // Starting hook rectangle for the presenter video
  const cornerWidth = 406;
  const cornerHeight = 504;
  const cornerRight = 56;
  const startLeft = isHeroCorner
    ? TOKENS.canvas.width - cornerRight - cornerWidth
    : 0;
  const startTop = isHeroCorner
    ? 940
    : isSplit
      ? splitTopHeight
      : 0;
  const startWidth = isHeroCorner ? cornerWidth : TOKENS.canvas.width;
  const startHeight = isHeroCorner
    ? cornerHeight
    : isSplit
      ? TOKENS.canvas.height - splitTopHeight
      : TOKENS.canvas.height;

  const boxLeft = interpolate(morph, [0, 1], [startLeft, pipLeft]);
  const boxTop = interpolate(morph, [0, 1], [startTop, pipTop]);
  const boxWidth = interpolate(morph, [0, 1], [startWidth, pipWidth]);
  const boxHeight = interpolate(morph, [0, 1], [startHeight, pipHeight]);
  const borderRadius = interpolate(
    morph,
    [0, 1],
    [isHeroCorner ? (theme.isLab ? 16 : 26) : 0, theme.radii.pip],
  );
  const borderWidth = interpolate(
    morph,
    [0, 1],
    [isHeroCorner ? theme.borders.hookPipWidth : 0, theme.borders.pipWidth],
  );
  const badgeOpacity = isHeroCorner
    ? 1
    : interpolate(morph, [0.55, 1], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
  const hookOverlayOpacity = hasHook
    ? interpolate(morph, [0, 0.75], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // Slightly zoom presenter video in PiP (if configured) while keeping crisp natural framing in hook mode
  const targetScale = presenter.scale ?? 1;
  const activeScale = interpolate(morph, [0, 1], [1.0, targetScale]);
  const topImgScale = interpolate(frame, [0, Math.max(1, hookFrames + 16)], [1.02, 1.12], {
    extrapolateRight: 'clamp',
  });

  return (
    <>
      {/* Optional opening hook backdrop (top dramatic sports/injury visual + bold hook banner) */}
      {hasHook && hookOverlayOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 27,
            opacity: hookOverlayOpacity,
            pointerEvents: 'none',
            fontFamily: theme.font.family,
          }}
        >
          {hasTopVisual && (
            <>
              {/* Deep studio/lab canvas underneath giant top video so slide-01 never bleeds through */}
              {isHeroCorner && (
                <div
                  style={{
                    position: 'absolute',
                    top: splitTopHeight,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: theme.colors.hookLowerGradient,
                  }}
                >
                  {theme.isLab && (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        backgroundImage:
                          'linear-gradient(to right, rgba(0, 229, 255, 0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 229, 255, 0.055) 1px, transparent 1px)',
                        backgroundSize: '48px 48px',
                      }}
                    />
                  )}
                </div>
              )}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: TOKENS.canvas.width,
                  height: splitTopHeight,
                  overflow: 'hidden',
                  backgroundColor: theme.colors.cardStageBg,
                  borderBottom: `${theme.isLab ? 4 : 6}px solid ${theme.colors.accentPrimary}`,
                  boxShadow: theme.isLab
                    ? `0 10px 32px rgba(0, 0, 0, 0.65), 0 4px 20px ${theme.colors.accentGlow}`
                    : '0 10px 32px rgba(0, 0, 0, 0.55)',
                }}
              >
                {hook?.topVideoSrc ? (
                  <Loop durationInFrames={hook.topVideoLoopFrames ?? 120}>
                    <OffthreadVideo
                      src={staticFile(hook.topVideoSrc)}
                      muted
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                  </Loop>
                ) : hook?.topImageSrc ? (
                  <Img
                    src={staticFile(hook.topImageSrc)}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: '50% 42%',
                      transform: `scale(${topImgScale})`,
                    }}
                  />
                ) : null}

                {/* Clean cinematic top/bottom dark vignette for ultra-legible hook typography */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: theme.colors.hookVignette,
                  }}
                />

                {/* Subtle HUD viewfinder corner brackets on top video in biomech_lab */}
                {theme.isLab && <HudCornerBrackets size={26} thickness={3} inset={22} />}

                {/* Pulsing target circle OR clean broadcast/telemetry pointer line */}
                {hook?.impactCircle && hook.impactCircle.style === 'pointer' ? (
                  (() => {
                    const tx = (hook.impactCircle.xPct / 100) * TOKENS.canvas.width;
                    const ty = (hook.impactCircle.yPct / 100) * splitTopHeight;
                    const lx =
                      ((hook.impactCircle.labelXPct ?? Math.max(12, hook.impactCircle.xPct - 18)) /
                        100) *
                      TOKENS.canvas.width;
                    const ly =
                      ((hook.impactCircle.labelYPct ?? Math.max(18, hook.impactCircle.yPct - 14)) /
                        100) *
                      splitTopHeight;
                    const elbowX = lx + (tx > lx ? 48 : -48);
                    return (
                      <>
                        <svg
                          width={TOKENS.canvas.width}
                          height={splitTopHeight}
                          viewBox={`0 0 ${TOKENS.canvas.width} ${splitTopHeight}`}
                          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
                        >
                          <defs>
                            <filter id="ptrGlow" x="-30%" y="-30%" width="160%" height="160%">
                              <feDropShadow
                                dx="0"
                                dy="3"
                                stdDeviation="5"
                                floodColor="rgba(0,0,0,0.75)"
                              />
                            </filter>
                          </defs>
                          <polyline
                            points={`${lx},${ly} ${elbowX},${ly} ${tx},${ty}`}
                            fill="none"
                            stroke="rgba(0,0,0,0.65)"
                            strokeWidth="10"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <polyline
                            points={`${lx},${ly} ${elbowX},${ly} ${tx},${ty}`}
                            fill="none"
                            stroke={theme.colors.pointerStroke}
                            strokeWidth="5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            filter="url(#ptrGlow)"
                          />
                          {theme.isLab && (
                            <circle
                              cx={tx}
                              cy={ty}
                              r={18 + 4 * pulse}
                              fill="none"
                              stroke={theme.colors.pointerStroke}
                              strokeWidth="2.5"
                              strokeDasharray="6 5"
                              opacity={0.85}
                            />
                          )}
                          <circle
                            cx={tx}
                            cy={ty}
                            r={8 + 2.5 * pulse}
                            fill={theme.colors.pointerStroke}
                            stroke="#FFFFFF"
                            strokeWidth="3.5"
                          />
                        </svg>
                        {hook.impactCircle.label && (
                          <div
                            style={{
                              position: 'absolute',
                              left: lx,
                              top: ly,
                              transform: 'translate(-50%, -50%)',
                              padding: '6px 20px',
                              borderRadius: theme.radii.badge,
                              backgroundColor: theme.colors.pointerPillBg,
                              border: `2.5px solid ${theme.colors.pointerPillBorder}`,
                              color: theme.colors.pointerPillText,
                              fontSize: 25,
                              fontWeight: 900,
                              whiteSpace: 'nowrap',
                              boxShadow: theme.isLab
                                ? `0 6px 22px rgba(0,0,0,0.72), 0 0 16px ${theme.colors.accentGlow}`
                                : '0 6px 18px rgba(0,0,0,0.68)',
                            }}
                          >
                            {hook.impactCircle.label}
                          </div>
                        )}
                      </>
                    );
                  })()
                ) : hook?.impactCircle ? (
                  <div
                    style={{
                      position: 'absolute',
                      left: `${hook.impactCircle.xPct}%`,
                      top: `${hook.impactCircle.yPct}%`,
                      transform: `translate(-50%, -50%) scale(${0.95 + 0.08 * pulse})`,
                      width: (hook.impactCircle.radiusPx ?? 72) * 2,
                      height: (hook.impactCircle.radiusPx ?? 72) * 2,
                      borderRadius: '50%',
                      border: `8px solid ${theme.colors.pointerStroke}`,
                      boxShadow: theme.isLab
                        ? '0 0 28px rgba(0, 229, 255, 0.85), inset 0 0 18px rgba(0, 229, 255, 0.3)'
                        : '0 0 28px rgba(255, 59, 48, 0.9), inset 0 0 18px rgba(255, 59, 48, 0.35)',
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'center',
                    }}
                  >
                    {hook.impactCircle.label && (
                      <div
                        style={{
                          marginTop: -44,
                          padding: '4px 16px',
                          borderRadius: theme.radii.badge,
                          backgroundColor: theme.colors.pointerPillBg,
                          border: theme.isLab
                            ? `2px solid ${theme.colors.pointerPillBorder}`
                            : undefined,
                          color: theme.colors.pointerPillText,
                          fontSize: 24,
                          fontWeight: 900,
                          whiteSpace: 'nowrap',
                          boxShadow: '0 4px 14px rgba(0,0,0,0.65)',
                        }}
                      >
                        {hook.impactCircle.label}
                      </div>
                    )}
                  </div>
                ) : null}

                {/* Glowing 3D anatomy mini-PiP in top-right (instant mute-friendly medical credibility) */}
                {hook?.miniAnatomyPipSrc && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 118,
                      right: 40,
                      width: 246,
                      height: 162,
                      borderRadius: theme.isLab ? 12 : 18,
                      border: `${theme.isLab ? 2.5 : 3.5}px solid ${theme.colors.accentPrimary}`,
                      overflow: 'hidden',
                      backgroundColor: theme.colors.anatomyBg,
                      boxShadow: theme.isLab
                        ? `0 10px 28px rgba(0, 0, 0, 0.72), 0 0 16px ${theme.colors.accentGlow}`
                        : '0 10px 28px rgba(0, 0, 0, 0.65)',
                    }}
                  >
                    <Img
                      src={staticFile(hook.miniAnatomyPipSrc)}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                    <HudCornerBrackets size={12} thickness={2.5} inset={5} />
                    {hook.miniAnatomyPipLabel && (
                      <div
                        style={{
                          position: 'absolute',
                          bottom: 8,
                          left: 10,
                          padding: '3px 12px',
                          borderRadius: theme.radii.badge,
                          backgroundColor: theme.colors.darkPillBg,
                          border: `1.5px solid ${theme.colors.alertBorder}`,
                          color: theme.colors.alertText,
                          fontSize: 18,
                          fontWeight: 900,
                        }}
                      >
                        {hook.miniAnatomyPipLabel}
                      </div>
                    )}
                  </div>
                )}

                {/* Top hook badge */}
                {hook?.topBadge && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 122,
                      left: 44,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '8px 24px',
                      borderRadius: theme.radii.badge,
                      backgroundColor: theme.colors.darkPillBg,
                      border: `2.5px solid ${theme.colors.accentPrimary}`,
                      color: theme.colors.accentPrimary,
                      fontSize: 30,
                      fontWeight: 900,
                      letterSpacing: theme.isLab ? '0.06em' : '0.04em',
                      boxShadow: theme.isLab
                        ? `0 6px 20px rgba(0,0,0,0.55), 0 0 16px ${theme.colors.accentGlow}`
                        : '0 6px 20px rgba(0,0,0,0.45)',
                    }}
                  >
                    {theme.isLab && (
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          transform: 'rotate(45deg)',
                          backgroundColor: theme.colors.accentPrimary,
                          display: 'inline-block',
                        }}
                      />
                    )}
                    <span>{hook.topBadge}</span>
                  </div>
                )}

                {/* Giant viral hook headline anchored cleanly at lower edge of top visual (for split_top_visual) */}
                {!isHeroCorner && (hook?.hookHeadline || hook?.hookSublineGold) && (
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 28,
                      left: 44,
                      right: 120,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                    }}
                  >
                    {hook.hookHeadline && (
                      <div
                        style={{
                          fontSize: 64,
                          fontWeight: 900,
                          color: theme.colors.textPrimary,
                          lineHeight: 1.15,
                          textShadow: '0 6px 22px rgba(0,0,0,0.9)',
                        }}
                      >
                        {hook.hookHeadline}
                      </div>
                    )}
                    {hook.hookSublineGold && (
                      <div
                        style={{
                          fontSize: 56,
                          fontWeight: 900,
                          color: theme.colors.accentPrimary,
                          lineHeight: 1.15,
                          textShadow: '0 6px 22px rgba(0,0,0,0.9)',
                        }}
                      >
                        {hook.hookSublineGold}
                      </div>
                    )}
                  </div>
                )}
              </div>
              {/* Left-side bold hook headline beside bottom-right corner PiP (for hero_video_corner_pip) */}
              {isHeroCorner && (hook?.hookHeadline || hook?.hookSublineGold) && (
                <div
                  style={{
                    position: 'absolute',
                    top: splitTopHeight + 36,
                    left: 48,
                    width: 472,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    paddingLeft: theme.isLab ? 18 : 0,
                    borderLeft: theme.isLab
                      ? `4px solid ${theme.colors.accentPrimary}`
                      : undefined,
                  }}
                >
                  {hook.hookHeadline && (
                    <div
                      style={{
                        fontSize: 54,
                        fontWeight: 900,
                        color: theme.colors.textPrimary,
                        lineHeight: 1.2,
                        whiteSpace: 'pre-line',
                        textShadow: '0 4px 18px rgba(0,0,0,0.85)',
                      }}
                    >
                      {hook.hookHeadline}
                    </div>
                  )}
                  {hook.hookSublineGold && (
                    <div
                      style={{
                        fontSize: 48,
                        fontWeight: 900,
                        color: theme.colors.accentPrimary,
                        lineHeight: 1.22,
                        whiteSpace: 'pre-line',
                        textShadow: theme.isLab
                          ? `0 4px 20px ${theme.colors.accentGlow}`
                          : '0 4px 18px rgba(0,0,0,0.85)',
                      }}
                    >
                      {hook.hookSublineGold}
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* Full-bleed floating hook header when layout === 'full_bleed' */}
          {!hasTopVisual && (hook?.hookHeadline || hook?.hookSublineGold) && (
            <div
              style={{
                position: 'absolute',
                top: 132,
                left: 44,
                right: 120,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                zIndex: 32,
              }}
            >
              {hook?.topBadge && (
                <div
                  style={{
                    alignSelf: 'flex-start',
                    padding: '7px 22px',
                    borderRadius: theme.radii.badge,
                    backgroundColor: theme.colors.darkPillBg,
                    border: `2.5px solid ${theme.colors.accentPrimary}`,
                    color: theme.colors.accentPrimary,
                    fontSize: 28,
                    fontWeight: 900,
                  }}
                >
                  {hook.topBadge}
                </div>
              )}
              {hook.hookHeadline && (
                <div
                  style={{
                    fontSize: 68,
                    fontWeight: 900,
                    color: theme.colors.textPrimary,
                    lineHeight: 1.14,
                    textShadow: '0 6px 24px rgba(0,0,0,0.92)',
                  }}
                >
                  {hook.hookHeadline}
                </div>
              )}
              {hook.hookSublineGold && (
                <div
                  style={{
                    fontSize: 60,
                    fontWeight: 900,
                    color: theme.colors.accentPrimary,
                    lineHeight: 1.14,
                    textShadow: '0 6px 24px rgba(0,0,0,0.92)',
                  }}
                >
                  {hook.hookSublineGold}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Single continuous presenter container that smoothly morphs from Hook -> PiP */}
      <div
        style={{
          position: 'absolute',
          left: boxLeft,
          top: boxTop,
          width: boxWidth,
          height: boxHeight,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          zIndex: 28,
          fontFamily: theme.font.family,
        }}
      >
        {/* Persistent themed presenter badge above settled PiP */}
        <div
          style={{
            position: 'absolute',
            top: -44,
            whiteSpace: 'nowrap',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '4px 18px',
            borderRadius: theme.radii.badge,
            border: `2px solid ${theme.colors.accentPrimary}`,
            backgroundColor: theme.colors.darkPillBg,
            color: theme.colors.accentPrimary,
            fontSize: 21,
            fontWeight: 800,
            letterSpacing: '0.04em',
            boxShadow: theme.isLab
              ? `0 4px 16px rgba(0, 0, 0, 0.55), 0 0 12px ${theme.colors.accentGlow}`
              : '0 4px 16px rgba(0, 0, 0, 0.45)',
            opacity: badgeOpacity,
          }}
        >
          {theme.isLab && (
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: theme.colors.secondaryMetric,
                boxShadow: `0 0 8px ${theme.colors.secondaryMetric}`,
              }}
            />
          )}
          <span>{presenter.nameBadge}</span>
        </div>

        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius,
            border:
              borderWidth > 0.2
                ? `${borderWidth}px solid ${theme.colors.accentPrimary}`
                : 'none',
            backgroundColor: theme.colors.cardBgSolid,
            overflow: 'hidden',
            position: 'relative',
            boxShadow:
              morph > 0.1 || isHeroCorner
                ? theme.isLab
                  ? `0 14px 36px rgba(0, 0, 0, 0.6), 0 0 18px ${theme.colors.accentGlow}`
                  : '0 14px 36px rgba(0, 0, 0, 0.5)'
                : 'none',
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
                transform: activeScale !== 1 ? `scale(${activeScale})` : undefined,
                transformOrigin: '50% 15%',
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
                transform: activeScale !== 1 ? `scale(${activeScale})` : undefined,
                transformOrigin: '50% 15%',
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
                background: theme.colors.pipFallbackGradient,
                gap: 8,
              }}
            >
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: '50%',
                  border: `2px solid ${theme.colors.accentPrimary}`,
                  backgroundColor: theme.colors.accentPillBg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: theme.colors.accentPrimary,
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
                  color: theme.colors.textPrimary,
                }}
              >
                程皓醫師 PiP 槽位
              </div>
            </div>
          )}

          {(morph > 0.1 || isHeroCorner) && (
            <HudCornerBrackets size={14} thickness={2.5} inset={6} />
          )}

          {/* Subtle bottom readability gradient over bright white coat during hook opening */}
          {hasHook && hookOverlayOpacity > 0.01 && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                opacity: hookOverlayOpacity,
                background: theme.colors.pipBottomFade,
                pointerEvents: 'none',
              }}
            />
          )}
        </div>
      </div>
    </>
  );
};
