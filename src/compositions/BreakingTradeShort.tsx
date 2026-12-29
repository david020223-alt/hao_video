import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { TOKENS } from '../theme/tokens';

export type SceneTiming = {
  from: number;
  duration: number;
};

export type BreakingTradeTimings = {
  scene1: SceneTiming;
  scene2: SceneTiming;
  scene3: SceneTiming;
  scene4: SceneTiming;
  scene5: SceneTiming;
  scene6: SceneTiming;
  scene3Delays?: [number, number, number, number];
  scene4Line2Delay?: number;
  scene4Line3Delay?: number;
  scene5Card2Delay?: number;
  scene6CtaDelay?: number;
};

export type BreakingTradeProps = {
  title?: string;
  audioSrc?: string;
  voiceSrc?: string;
  presenterVideoSrc?: string;
  brandBadge?: string;
  timings?: BreakingTradeTimings;
};

const DEFAULT_TIMINGS: BreakingTradeTimings = {
  scene1: { from: 0, duration: 90 },
  scene2: { from: 90, duration: 90 },
  scene3: { from: 180, duration: 150 },
  scene4: { from: 330, duration: 150 },
  scene5: { from: 480, duration: 120 },
  scene6: { from: 600, duration: 90 },
  scene3Delays: [4, 16, 28, 42],
  scene4Line2Delay: 48,
  scene4Line3Delay: 98,
  scene5Card2Delay: 52,
  scene6CtaDelay: 12,
};

const FONT = TOKENS.font.family;

const Backdrop: React.FC<{ accent?: 'gold' | 'crimson' }> = ({ accent = 'gold' }) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 28) * 18;
  const glowColor =
    accent === 'crimson' ? 'rgba(239, 68, 68, 0.28)' : 'rgba(247, 209, 23, 0.24)';

  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(circle at 50% 24%, #14328A 0%, #07164A 48%, #02081F 100%)',
        overflow: 'hidden',
      }}
    >
      {/* Dynamic broadcast spotlight aura */}
      <div
        style={{
          position: 'absolute',
          top: -120 + drift,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 980,
          height: 980,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${glowColor} 0%, rgba(0,0,0,0) 68%)`,
        }}
      />
      {/* Subtle diagonal sports graphic grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'repeating-linear-gradient(135deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 2px, transparent 2px, transparent 42px)',
        }}
      />
    </AbsoluteFill>
  );
};

const TopHeader: React.FC<{ title: string; tag: string; isCrimson?: boolean }> = ({
  title,
  tag,
  isCrimson,
}) => {
  const frame = useCurrentFrame();
  const pulse = 0.72 + 0.28 * Math.sin(frame * 0.28);

  return (
    <div
      style={{
        position: 'absolute',
        top: 112,
        left: 56,
        right: 56,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 14,
        zIndex: 20,
        fontFamily: FONT,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 12,
          padding: '8px 26px',
          borderRadius: 999,
          backgroundColor: isCrimson ? '#DC2626' : 'rgba(247, 209, 23, 0.16)',
          border: `2.5px solid ${isCrimson ? '#FCA5A5' : TOKENS.colors.goldPrimary}`,
          color: isCrimson ? '#FFFFFF' : TOKENS.colors.goldPrimary,
          fontSize: 28,
          fontWeight: 900,
          letterSpacing: '0.08em',
          boxShadow: isCrimson
            ? `0 0 ${24 * pulse}px rgba(239, 68, 68, 0.85)`
            : '0 6px 20px rgba(0,0,0,0.4)',
        }}
      >
        <span
          style={{
            width: 14,
            height: 14,
            borderRadius: '50%',
            backgroundColor: isCrimson ? '#FFFFFF' : TOKENS.colors.goldPrimary,
            opacity: pulse,
          }}
        />
        {tag}
      </div>
      <div
        style={{
          fontSize: 78,
          fontWeight: 900,
          color: '#FFFFFF',
          letterSpacing: '0.03em',
          textAlign: 'center',
          lineHeight: 1.08,
          textShadow: '0 6px 28px rgba(0,0,0,0.72)',
        }}
      >
        {title}
      </div>
    </div>
  );
};

/* Scene 1: Breaking Flash Reveal with Warriors #3 AD Photo framed cleanly below header */
const Scene1Breaking: React.FC<{ title: string; hasPip?: boolean }> = ({ title, hasPip }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const slam = spring({ frame, fps, config: { damping: 12, stiffness: 180 }, durationInFrames: 18 });
  const subPop = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 14, stiffness: 160 },
    durationInFrames: 18,
  });
  const bgZoom = interpolate(frame, [0, 120], [1.0, 1.07], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ fontFamily: FONT, backgroundColor: '#02081F', overflow: 'hidden' }}>
      <Backdrop accent="crimson" />

      {/* Warriors #3 AD Hero Photo positioned below top title so face & jersey #3 are 100% unobstructed */}
      <div
        style={{
          position: 'absolute',
          top: 300,
          left: 0,
          right: 0,
          bottom: 200,
          overflow: 'hidden',
        }}
      >
        <Img
          src={staticFile('episodes/breaking_warriors_ad_trade/ad_warriors.jpg')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: '53% 8%',
            transform: `scale(${bgZoom})`,
            filter: 'contrast(1.05) saturate(1.08)',
          }}
        />
        {/* Soft top & bottom edge feathering into navy canvas */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(2,8,31,0.95) 0%, rgba(2,8,31,0.0) 14%, rgba(2,8,31,0.0) 68%, rgba(2,8,31,0.92) 94%, rgba(2,8,31,1) 100%)',
          }}
        />
      </div>

      <TopHeader title={title} tag="BREAKING｜NBA 突發快訊" isCrimson />

      {/* Explosive punchline banner positioned cleanly below Warriors #3 logo */}
      <div
        style={{
          position: 'absolute',
          bottom: hasPip ? 235 : 265,
          left: hasPip ? 40 : 56,
          right: hasPip ? 320 : 56,
          display: 'flex',
          flexDirection: 'column',
          alignItems: hasPip ? 'flex-start' : 'center',
          gap: 18,
          transform: `scale(${interpolate(slam, [0, 1], [1.18, 1])})`,
          opacity: slam,
          zIndex: 20,
        }}
      >
        <div
          style={{
            padding: hasPip ? '20px 34px' : '22px 46px',
            borderRadius: 24,
            background: 'linear-gradient(90deg, #F59E0B 0%, #F7D117 50%, #F59E0B 100%)',
            color: '#06123B',
            fontSize: hasPip ? 56 : 66,
            fontWeight: 900,
            letterSpacing: '0.02em',
            boxShadow: '0 14px 36px rgba(247, 209, 23, 0.45)',
          }}
        >
          勇士，真的交易了！
        </div>
        <div
          style={{
            fontSize: 38,
            fontWeight: 800,
            color: '#F8FAFC',
            paddingLeft: hasPip ? 8 : 0,
            textShadow: '0 4px 16px rgba(0,0,0,0.9)',
            opacity: subPop,
            transform: `translateY(${interpolate(subPop, [0, 1], [18, 0])}px)`,
          }}
        >
          交易內容如下 👇
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* Scene 2: 3.0s -> 7.5s (135f) — Warriors Receive Anthony Davis */
const Scene2WarriorsGet: React.FC<{ title: string }> = ({ title }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardIn = spring({ frame, fps, config: { damping: 16, stiffness: 140 }, durationInFrames: 20 });
  const textIn = spring({
    frame: Math.max(0, frame - 22),
    fps,
    config: { damping: 15, stiffness: 140 },
    durationInFrames: 20,
  });
  const zoom = interpolate(frame, [0, 135], [1, 1.06]);

  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Backdrop accent="gold" />
      <TopHeader title={title} tag="TRADE BREAKDOWN｜交易內容 1/2" />

      {/* Main Golden State Warriors card */}
      <div
        style={{
          position: 'absolute',
          top: 340,
          left: 56,
          right: 56,
          height: 940,
          borderRadius: 34,
          border: `5px solid ${TOKENS.colors.goldPrimary}`,
          background:
            'linear-gradient(165deg, rgba(29, 66, 138, 0.96) 0%, rgba(7, 20, 68, 0.98) 100%)',
          boxShadow: '0 24px 60px rgba(0,0,0,0.6), 0 0 40px rgba(247,209,23,0.22)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '38px 34px 36px 34px',
          opacity: cardIn,
          transform: `translateY(${interpolate(cardIn, [0, 1], [40, 0])}px)`,
        }}
      >
        <div
          style={{
            padding: '10px 36px',
            borderRadius: 999,
            backgroundColor: TOKENS.colors.goldPrimary,
            color: '#06123B',
            fontSize: 40,
            fontWeight: 900,
            letterSpacing: '0.06em',
          }}
        >
          金州勇士獲得
        </div>

        <div
          style={{
            position: 'relative',
            flex: 1,
            width: '100%',
            margin: '24px 0',
            borderRadius: 24,
            border: '3px solid rgba(247, 209, 23, 0.65)',
            overflow: 'hidden',
            boxShadow: '0 14px 36px rgba(0,0,0,0.6)',
          }}
        >
          <Img
            src={staticFile('episodes/breaking_warriors_ad_trade/ad_warriors.jpg')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: '53% 14%',
              transform: `scale(${zoom})`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(0,0,0,0) 65%, rgba(7,20,68,0.62) 100%)',
            }}
          />
        </div>

        <div
          style={{
            width: '100%',
            borderTop: '2px solid rgba(247,209,23,0.4)',
            paddingTop: 24,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div
            style={{
              fontSize: 76,
              fontWeight: 900,
              color: TOKENS.colors.goldPrimary,
              lineHeight: 1.08,
              textShadow: '0 4px 20px rgba(0,0,0,0.65)',
            }}
          >
            Anthony Davis
          </div>
          <div style={{ fontSize: 34, fontWeight: 800, color: '#E2E8F0' }}>
            禁區攻防核心・正式降臨金州灣區！
          </div>
        </div>
      </div>

      {/* Bottom accent bar (clears bottom-right corner PiP cleanly) */}
      <div
        style={{
          position: 'absolute',
          top: 1315,
          left: 56,
          right: 56,
          textAlign: 'center',
          opacity: textIn,
          transform: `translateY(${interpolate(textIn, [0, 1], [18, 0])}px)`,
        }}
      >
        <div
          style={{
            fontSize: 46,
            fontWeight: 900,
            color: '#FFFFFF',
            lineHeight: 1.35,
            textShadow: '0 4px 16px rgba(0,0,0,0.75)',
          }}
        >
          勇士重磅補強 <span style={{ color: TOKENS.colors.goldPrimary }}>禁區巨塔 AD</span>！
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* Scene 3: Wizards Receive Package */
const Scene3WizardsGet: React.FC<{
  title: string;
  delays?: [number, number, number, number];
}> = ({ title, delays = [4, 16, 28, 42] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const items = [
    { name: 'Draymond Green', role: '勇士四冠防守核心', img: 'draymond.png', delay: delays[0] },
    { name: 'Kristaps Porzingis', role: '空間長人', img: 'kp.png', delay: delays[1] },
    { name: 'Moses Moody', role: '年輕側翼 3D', img: 'moody.png', delay: delays[2] },
  ];

  const pickIn = spring({
    frame: Math.max(0, frame - delays[3]),
    fps,
    config: { damping: 14, stiffness: 150 },
    durationInFrames: 20,
  });

  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Backdrop accent="crimson" />
      <TopHeader title={title} tag="TRADE BREAKDOWN｜交易內容 2/2" isCrimson />

      <div
        style={{
          position: 'absolute',
          top: 345,
          left: 52,
          right: 52,
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}
      >
        {/* Wizards Header Pill */}
        <div
          style={{
            alignSelf: 'center',
            padding: '12px 42px',
            borderRadius: 999,
            background: 'linear-gradient(90deg, #B91C1C 0%, #E11D48 100%)',
            border: '3px solid #FDA4AF',
            color: '#FFFFFF',
            fontSize: 40,
            fontWeight: 900,
            letterSpacing: '0.06em',
            boxShadow: '0 10px 28px rgba(225, 29, 72, 0.45)',
          }}
        >
          華盛頓巫師獲得
        </div>

        {/* 3 Player Cutout Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {items.map((p) => {
            const enter = spring({
              frame: Math.max(0, frame - p.delay),
              fps,
              config: { damping: 15, stiffness: 150 },
              durationInFrames: 18,
            });
            return (
              <div
                key={p.name}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 24,
                  height: 222,
                  borderRadius: 26,
                  border: '3px solid rgba(248, 113, 113, 0.65)',
                  background:
                    'linear-gradient(120deg, rgba(15, 28, 78, 0.96) 0%, rgba(30, 18, 56, 0.96) 100%)',
                  padding: '0 32px 0 18px',
                  boxShadow: '0 14px 32px rgba(0,0,0,0.48)',
                  opacity: enter,
                  transform: `translateX(${interpolate(enter, [0, 1], [60, 0])}px)`,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: 260,
                    height: 235,
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Img
                    src={staticFile(`episodes/breaking_warriors_ad_trade/${p.img}`)}
                    style={{
                      width: 255,
                      height: 'auto',
                      objectFit: 'contain',
                    }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div
                    style={{
                      fontSize: 48,
                      fontWeight: 900,
                      color: '#FFFFFF',
                      lineHeight: 1.12,
                    }}
                  >
                    {p.name}
                  </div>
                  <div
                    style={{
                      fontSize: 28,
                      fontWeight: 700,
                      color: '#FCA5A5',
                    }}
                  >
                    {p.role}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* 2032 Unprotected 1st Round Pick Card */}
        <div
          style={{
            marginTop: 6,
            padding: '28px 34px',
            borderRadius: 26,
            border: `4px solid ${TOKENS.colors.goldPrimary}`,
            background:
              'linear-gradient(135deg, rgba(247, 209, 23, 0.2) 0%, rgba(15, 28, 78, 0.96) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 14px 36px rgba(247, 209, 23, 0.22)',
            opacity: pickIn,
            transform: `scale(${interpolate(pickIn, [0, 1], [0.9, 1])})`,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: '#FDE68A', letterSpacing: '0.06em' }}>
              UNPROTECTED 1ST ROUND PICK
            </div>
            <div style={{ fontSize: 48, fontWeight: 900, color: TOKENS.colors.goldPrimary }}>
              2032 年無保護首輪選秀籤
            </div>
          </div>
          <div
            style={{
              padding: '10px 22px',
              borderRadius: 16,
              backgroundColor: TOKENS.colors.goldPrimary,
              color: '#06123B',
              fontSize: 34,
              fontWeight: 900,
            }}
          >
            #1ST
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* Scene 4: Warriors New Big 3 Impact + Staged Commentary Lines */
const Scene4BigThree: React.FC<{
  title: string;
  line2Delay?: number;
  line3Delay?: number;
}> = ({ title, line2Delay = 48, line3Delay = 98 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const centerPop = spring({ frame, fps, config: { damping: 14, stiffness: 150 }, durationInFrames: 18 });
  const sidePop = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 15, stiffness: 130 },
    durationInFrames: 20,
  });
  const line1Pop = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 14, stiffness: 150 },
    durationInFrames: 16,
  });
  const line2Pop = spring({
    frame: Math.max(0, frame - line2Delay),
    fps,
    config: { damping: 14, stiffness: 150 },
    durationInFrames: 16,
  });
  const line3Pop = spring({
    frame: Math.max(0, frame - line3Delay),
    fps,
    config: { damping: 14, stiffness: 150 },
    durationInFrames: 16,
  });

  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Backdrop accent="gold" />
      <TopHeader title={title} tag="WARRIORS NEW CORE｜即戰力暴衝" />

      {/* Big 3 Hero Trio Stage */}
      <div
        style={{
          position: 'absolute',
          top: 350,
          left: 36,
          right: 36,
          height: 640,
          borderRadius: 34,
          border: `4px solid ${TOKENS.colors.goldPrimary}`,
          background:
            'linear-gradient(180deg, rgba(29, 66, 138, 0.94) 0%, rgba(4, 12, 48, 0.98) 100%)',
          overflow: 'hidden',
          boxShadow: '0 20px 44px rgba(0,0,0,0.55)',
        }}
      >
        {/* Subtle broadcast BIG 3 backdrop watermark */}
        <div
          style={{
            position: 'absolute',
            top: 22,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontSize: 136,
            fontWeight: 900,
            letterSpacing: '0.12em',
            color: 'rgba(247, 209, 23, 0.14)',
            lineHeight: 1,
            userSelect: 'none',
          }}
        >
          BIG THREE
        </div>

        {/* Curry Left */}
        <Img
          src={staticFile('episodes/breaking_warriors_ad_trade/curry.png')}
          style={{
            position: 'absolute',
            left: -46,
            bottom: 98,
            width: 540,
            height: 'auto',
            opacity: sidePop,
            transform: `translateX(${interpolate(sidePop, [0, 1], [-50, 0])}px)`,
          }}
        />
        {/* Butler Right */}
        <Img
          src={staticFile('episodes/breaking_warriors_ad_trade/butler.png')}
          style={{
            position: 'absolute',
            right: -46,
            bottom: 98,
            width: 540,
            height: 'auto',
            opacity: sidePop,
            transform: `translateX(${interpolate(sidePop, [0, 1], [50, 0])}px)`,
          }}
        />
        {/* AD Center Foreground */}
        <Img
          src={staticFile('episodes/breaking_warriors_ad_trade/ad.png')}
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 92,
            width: 680,
            height: 'auto',
            opacity: centerPop,
            transform: `translateX(-50%) scale(${interpolate(centerPop, [0, 1], [0.88, 1])})`,
          }}
        />

        {/* Name strip at bottom of Big 3 card */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 108,
            background: 'rgba(4, 12, 48, 0.95)',
            borderTop: `3px solid ${TOKENS.colors.goldPrimary}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-around',
            padding: '0 24px',
          }}
        >
          <span style={{ fontSize: 38, fontWeight: 900, color: '#FFFFFF' }}>CURRY</span>
          <span style={{ fontSize: 44, fontWeight: 900, color: TOKENS.colors.goldPrimary }}>
            × AD ×
          </span>
          <span style={{ fontSize: 38, fontWeight: 900, color: '#FFFFFF' }}>BUTLER</span>
        </div>
      </div>

      {/* Staged commentary punchlines synced to exact voiceover sentences */}
      <div
        style={{
          position: 'absolute',
          top: 1030,
          left: 48,
          right: 48,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 20,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: 46,
            fontWeight: 900,
            color: '#FFFFFF',
            lineHeight: 1.32,
            opacity: line1Pop,
            transform: `translateY(${interpolate(line1Pop, [0, 1], [20, 0])}px)`,
          }}
        >
          認真說，對勇士<span style={{ color: TOKENS.colors.goldPrimary }}>即戰力</span>真是巨大改變
        </div>

        <div
          style={{
            fontSize: 44,
            fontWeight: 900,
            color: '#E2E8F0',
            lineHeight: 1.32,
            opacity: line2Pop,
            transform: `translateY(${interpolate(line2Pop, [0, 1], [20, 0])}px)`,
          }}
        >
          朝思暮想的 <span style={{ color: TOKENS.colors.goldPrimary }}>AD</span>，沒想到今年終於來了…
        </div>

        <div
          style={{
            marginTop: 6,
            padding: '16px 40px',
            borderRadius: 999,
            backgroundColor: 'rgba(247, 209, 23, 0.16)',
            border: `3px solid ${TOKENS.colors.goldPrimary}`,
            color: TOKENS.colors.goldPrimary,
            fontSize: 42,
            fontWeight: 900,
            opacity: line3Pop,
            transform: `scale(${interpolate(line3Pop, [0, 1], [0.9, 1])})`,
          }}
        >
          等 Butler 回來，真有點戲可看 🔥
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* Scene 5: Emotional Fan Notes + LeBron Tease + Comment CTA */
const Scene5Reactions: React.FC<{ title: string; card2Delay?: number }> = ({
  title,
  card2Delay = 52,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const card1 = spring({ frame, fps, config: { damping: 14, stiffness: 150 }, durationInFrames: 18 });
  const card2 = spring({
    frame: Math.max(0, frame - card2Delay),
    fps,
    config: { damping: 14, stiffness: 150 },
    durationInFrames: 18,
  });
  const ctaIn = spring({
    frame: Math.max(0, frame - (card2Delay + 20)),
    fps,
    config: { damping: 15, stiffness: 140 },
    durationInFrames: 18,
  });

  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Backdrop accent="gold" />
      <TopHeader title={title} tag="WARRIORS FANS｜勇迷真實心聲" />

      <div
        style={{
          position: 'absolute',
          top: 380,
          left: 52,
          right: 52,
          display: 'flex',
          flexDirection: 'column',
          gap: 32,
        }}
      >
        {/* Card 1: Draymond Green */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 24,
            padding: '28px 32px',
            borderRadius: 30,
            border: '3px solid rgba(56, 189, 248, 0.75)',
            background:
              'linear-gradient(135deg, rgba(12, 34, 96, 0.96) 0%, rgba(5, 14, 48, 0.98) 100%)',
            boxShadow: '0 18px 40px rgba(0,0,0,0.52)',
            opacity: card1,
            transform: `translateY(${interpolate(card1, [0, 1], [35, 0])}px)`,
          }}
        >
          <div
            style={{
              width: 220,
              height: 220,
              borderRadius: '50%',
              border: '4px solid #38BDF8',
              backgroundColor: 'rgba(56, 189, 248, 0.14)',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Img
              src={staticFile('episodes/breaking_warriors_ad_trade/draymond.png')}
              style={{ width: 250, height: 'auto', objectFit: 'contain' }}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#38BDF8' }}>Draymond Green</div>
            <div
              style={{
                fontSize: 44,
                fontWeight: 900,
                color: '#FFFFFF',
                lineHeight: 1.3,
              }}
            >
              Green 之後大概也會
              <br />
              底薪回來吧 🥹
            </div>
          </div>
        </div>

        {/* Card 2: LeBron James */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 24,
            padding: '28px 32px',
            borderRadius: 30,
            border: `4px solid ${TOKENS.colors.goldPrimary}`,
            background:
              'linear-gradient(135deg, rgba(46, 28, 92, 0.96) 0%, rgba(10, 16, 52, 0.98) 100%)',
            boxShadow: '0 18px 44px rgba(247, 209, 23, 0.25)',
            opacity: card2,
            transform: `translateY(${interpolate(card2, [0, 1], [35, 0])}px)`,
          }}
        >
          <div
            style={{
              width: 220,
              height: 220,
              borderRadius: '50%',
              border: `4px solid ${TOKENS.colors.goldPrimary}`,
              backgroundColor: 'rgba(247, 209, 23, 0.14)',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Img
              src={staticFile('episodes/breaking_warriors_ad_trade/lebron.png')}
              style={{ width: 250, height: 'auto', objectFit: 'contain' }}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: TOKENS.colors.goldPrimary }}>
              LeBron James
            </div>
            <div
              style={{
                fontSize: 46,
                fontWeight: 900,
                color: TOKENS.colors.goldPrimary,
                lineHeight: 1.3,
              }}
            >
              老詹是否也該
              <br />
              團聚一下 😂
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Interactive CTA & Brand Signature */}
      <div
        style={{
          position: 'absolute',
          top: 1120,
          left: 52,
          right: 52,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
          opacity: ctaIn,
          transform: `scale(${interpolate(ctaIn, [0, 1], [0.92, 1])})`,
        }}
      >
        <div
          style={{
            width: '100%',
            padding: '24px 32px',
            borderRadius: 24,
            background: 'linear-gradient(90deg, #F59E0B 0%, #F7D117 100%)',
            color: '#06123B',
            fontSize: 42,
            fontWeight: 900,
            textAlign: 'center',
            boxShadow: '0 12px 34px rgba(247, 209, 23, 0.35)',
          }}
        >
          你給勇士這筆交易打幾分？留言討論！
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* Scene 6: Branded Closing CTA Card */
const Scene6Outro: React.FC<{ ctaDelay?: number }> = ({ ctaDelay = 12 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 150 }, durationInFrames: 18 });
  const ctaPop = spring({
    frame: Math.max(0, frame - ctaDelay),
    fps,
    config: { damping: 13, stiffness: 160 },
    durationInFrames: 20,
  });

  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <Backdrop accent="gold" />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 64px',
          gap: 34,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            padding: '10px 30px',
            borderRadius: 999,
            backgroundColor: 'rgba(247, 209, 23, 0.16)',
            border: `2.5px solid ${TOKENS.colors.goldPrimary}`,
            color: TOKENS.colors.goldPrimary,
            fontSize: 30,
            fontWeight: 900,
            letterSpacing: '0.08em',
            opacity: enter,
          }}
        >
          球星急診室｜運動醫學觀點
        </div>

        <div
          style={{
            fontSize: 64,
            fontWeight: 900,
            color: '#FFFFFF',
            lineHeight: 1.32,
            textShadow: '0 8px 28px rgba(0,0,0,0.75)',
            opacity: enter,
            transform: `translateY(${interpolate(enter, [0, 1], [28, 0])}px)`,
          }}
        >
          我是運動醫學科
          <br />
          <span style={{ fontSize: 82, color: TOKENS.colors.goldPrimary }}>程皓醫師</span>
        </div>

        <div
          style={{
            width: '100%',
            padding: '28px 36px',
            borderRadius: 28,
            background: 'linear-gradient(90deg, #F59E0B 0%, #F7D117 55%, #F59E0B 100%)',
            color: '#06123B',
            fontSize: 44,
            fontWeight: 900,
            lineHeight: 1.25,
            boxShadow: '0 16px 44px rgba(247, 209, 23, 0.42)',
            opacity: ctaPop,
            transform: `scale(${interpolate(ctaPop, [0, 1], [0.88, 1])})`,
          }}
        >
          關注我，看更多球星傷病解析
        </div>

        <div
          style={{
            fontSize: 34,
            fontWeight: 800,
            color: '#93C5FD',
            letterSpacing: '0.06em',
            opacity: ctaPop,
          }}
        >
          drhaohao.com
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* Persistent bottom-right corner PiP of Dr. Cheng Hao (zero flicker, continuous audio) */
const CornerPresenterPiP: React.FC<{ videoSrc: string }> = ({ videoSrc }) => {
  return (
    <div
      style={{
        position: 'absolute',
        right: 44,
        bottom: 185,
        width: 252,
        height: 332,
        borderRadius: TOKENS.radii.pip,
        border: `4px solid ${TOKENS.colors.goldPrimary}`,
        backgroundColor: '#040C30',
        overflow: 'hidden',
        boxShadow: '0 16px 36px rgba(0, 0, 0, 0.72), 0 0 18px rgba(247, 209, 23, 0.28)',
        zIndex: 40,
      }}
    >
      <OffthreadVideo
        src={staticFile(videoSrc)}
        volume={1.0}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: '50% 18%',
          transform: 'scale(1.06)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          padding: '6px 0 7px 0',
          background: 'linear-gradient(180deg, rgba(4,12,48,0) 0%, rgba(4,12,48,0.92) 55%)',
          textAlign: 'center',
          fontFamily: FONT,
          fontSize: 22,
          fontWeight: 900,
          color: TOKENS.colors.goldPrimary,
          letterSpacing: '0.06em',
        }}
      >
        程皓醫師
      </div>
    </div>
  );
};

/* Persistent gold-bordered corner brand pill ("程皓醫師｜運動醫學") — zero avatar needed */
const CornerBrandBadge: React.FC<{ label: string; hideAfterFrame?: number }> = ({
  label,
  hideAfterFrame,
}) => {
  const frame = useCurrentFrame();
  const opacity =
    hideAfterFrame !== undefined
      ? interpolate(frame, [hideAfterFrame - 6, hideAfterFrame + 4], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  if (opacity <= 0.01) {
    return null;
  }

  return (
    <div
      style={{
        position: 'absolute',
        right: 48,
        bottom: 155,
        zIndex: 40,
        opacity,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 12,
        padding: '10px 26px',
        borderRadius: TOKENS.radii.pill,
        border: `2.5px solid ${TOKENS.colors.goldPrimary}`,
        backgroundColor: 'rgba(4, 12, 48, 0.90)',
        color: TOKENS.colors.goldPrimary,
        fontFamily: FONT,
        fontSize: 28,
        fontWeight: 900,
        letterSpacing: '0.05em',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.58), 0 0 14px rgba(247, 209, 23, 0.22)',
      }}
    >
      <span
        style={{
          width: 10,
          height: 10,
          borderRadius: '50%',
          backgroundColor: TOKENS.colors.goldPrimary,
          flexShrink: 0,
        }}
      />
      {label}
    </div>
  );
};

export const BreakingTradeShort: React.FC<BreakingTradeProps> = ({
  title = '勇士重磅交易！',
  audioSrc = 'audio/hao_clinical_calm_bed.mp3',
  voiceSrc,
  presenterVideoSrc,
  brandBadge = '程皓醫師｜運動醫學',
  timings = DEFAULT_TIMINGS,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const hasNarration = Boolean(presenterVideoSrc || voiceSrc);
  const bgmBaseVol = hasNarration ? 0.14 : 0.58;
  const bgmVol = interpolate(frame, [durationInFrames - 45, durationInFrames], [bgmBaseVol, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: '#02081F' }}>
      {audioSrc && <Audio src={staticFile(audioSrc)} volume={bgmVol} />}
      {!presenterVideoSrc && voiceSrc && <Audio src={staticFile(voiceSrc)} volume={1.0} />}

      <Sequence from={timings.scene1.from} durationInFrames={timings.scene1.duration}>
        <Scene1Breaking title={title} hasPip={Boolean(presenterVideoSrc)} />
      </Sequence>

      <Sequence from={timings.scene2.from} durationInFrames={timings.scene2.duration}>
        <Scene2WarriorsGet title={title} />
      </Sequence>

      <Sequence from={timings.scene3.from} durationInFrames={timings.scene3.duration}>
        <Scene3WizardsGet title={title} delays={timings.scene3Delays} />
      </Sequence>

      <Sequence from={timings.scene4.from} durationInFrames={timings.scene4.duration}>
        <Scene4BigThree
          title={title}
          line2Delay={timings.scene4Line2Delay}
          line3Delay={timings.scene4Line3Delay}
        />
      </Sequence>

      <Sequence from={timings.scene5.from} durationInFrames={timings.scene5.duration}>
        <Scene5Reactions title={title} card2Delay={timings.scene5Card2Delay} />
      </Sequence>

      <Sequence from={timings.scene6.from} durationInFrames={timings.scene6.duration}>
        <Scene6Outro ctaDelay={timings.scene6CtaDelay} />
      </Sequence>

      {presenterVideoSrc ? (
        <CornerPresenterPiP videoSrc={presenterVideoSrc} />
      ) : brandBadge ? (
        <CornerBrandBadge label={brandBadge} hideAfterFrame={timings.scene6.from} />
      ) : null}
    </AbsoluteFill>
  );
};
