import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { StatsChartBar } from '../../schema/episode';
import { TOKENS } from '../../theme/tokens';

interface StatsChartCardProps {
  heading: string;
  topBadge?: string;
  variant?: 'bars' | 'kpi';
  bars: StatsChartBar[];
  scaleLeft?: string;
  scaleRight?: string;
  footnote?: string;
}

const RowIcon: React.FC<{ icon?: StatsChartBar['icon']; color: string }> = ({
  icon = 'chart',
  color,
}) => {
  if (icon === 'ball') {
    return (
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9.5" stroke={color} strokeWidth="2.2" />
        <path d="M2.5 12h19M12 2.5v19M5.3 5.3c3.2 3.2 3.2 10.2 0 13.4M18.7 5.3c-3.2 3.2-3.2 10.2 0 13.4" stroke={color} strokeWidth="1.8" />
      </svg>
    );
  }
  if (icon === 'alert') {
    return (
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 3.5L21 19.5H3L12 3.5Z"
          stroke={color}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path d="M12 9.5v4.5" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="12" cy="16.8" r="1.2" fill={color} />
      </svg>
    );
  }
  return (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
      <rect x="3.5" y="4.5" width="17" height="16" rx="2.5" stroke={color} strokeWidth="2.2" />
      <path d="M8 2.5v4M16 2.5v4M3.5 9.5h17" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M8 14h4M8 17.2h8" stroke={color} strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
};

export const StatsChartCard: React.FC<StatsChartCardProps> = ({
  heading,
  topBadge = '實證數據圖解',
  variant = 'bars',
  bars,
  scaleLeft = '短期：2–3 場',
  scaleRight = '嚴重：數週恢復',
  footnote,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isDense = bars.length >= 4;

  const cardEnter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 150 },
    durationInFrames: 16,
  });

  const toneMap = {
    gold: {
      accent: TOKENS.colors.goldPrimary,
      fill: 'linear-gradient(90deg, #EAB308 0%, #FDE047 100%)',
      glow: '0 0 18px rgba(247, 209, 23, 0.45)',
      pillBg: 'rgba(247, 209, 23, 0.16)',
    },
    cyan: {
      accent: '#38BDF8',
      fill: 'linear-gradient(90deg, #0284C7 0%, #38BDF8 100%)',
      glow: '0 0 18px rgba(56, 189, 248, 0.45)',
      pillBg: 'rgba(56, 189, 248, 0.16)',
    },
    coral: {
      accent: '#FF6B57',
      fill: 'linear-gradient(90deg, #DC2626 0%, #FF6B57 100%)',
      glow: '0 0 20px rgba(255, 107, 87, 0.55)',
      pillBg: 'rgba(255, 107, 87, 0.2)',
    },
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        borderRadius: TOKENS.radii.card,
        border: `4px solid ${TOKENS.colors.goldPrimary}`,
        background:
          'linear-gradient(160deg, rgba(12, 30, 92, 0.97) 0%, rgba(5, 14, 48, 0.99) 100%)',
        padding: 14,
        display: 'flex',
        opacity: cardEnter,
        transform: `translateY(${interpolate(cardEnter, [0, 1], [12, 0])}px)`,
        boxShadow: '0 16px 40px rgba(0, 0, 0, 0.48)',
        fontFamily: TOKENS.font.family,
      }}
    >
      <div
        style={{
          flex: 1,
          borderRadius: TOKENS.radii.innerCard,
          border: '1.5px solid rgba(247, 209, 23, 0.34)',
          padding: isDense ? '16px 24px 12px 24px' : '22px 28px 18px 28px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: isDense ? 8 : 14,
          overflow: 'hidden',
        }}
      >
        {/* Header row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 8,
                height: 40,
                borderRadius: 999,
                backgroundColor: TOKENS.colors.goldPrimary,
                boxShadow: '0 0 12px rgba(247, 209, 23, 0.55)',
              }}
            />
            <div
              style={{
                fontSize: 38,
                fontWeight: 900,
                color: TOKENS.colors.goldPrimary,
                lineHeight: 1.15,
              }}
            >
              {heading}
            </div>
          </div>
          {topBadge && (
            <div
              style={{
                padding: '6px 16px',
                borderRadius: TOKENS.radii.pill,
                backgroundColor: 'rgba(247, 209, 23, 0.14)',
                border: `2px solid ${TOKENS.colors.goldPrimary}`,
                color: TOKENS.colors.goldPrimary,
                fontSize: 21,
                fontWeight: 800,
                flexShrink: 0,
              }}
            >
              {topBadge}
            </div>
          )}
        </div>

        {/* Giant Big-Number KPI Tiles (variant === 'kpi') OR Horizontal Comparison Bars */}
        {variant === 'kpi' ? (
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'stretch',
              justifyContent: 'center',
              gap: bars.length >= 3 ? 16 : 24,
              padding: '6px 0',
            }}
          >
            {bars.map((bar) => {
              const tone = toneMap[bar.tone || 'gold'];
              const startFrame = Math.round((bar.activateAtSec ?? 0) * fps);
              const active = frame >= startFrame;
              const pop = spring({
                frame: Math.max(0, frame - startFrame),
                fps,
                config: { damping: 14, stiffness: 140 },
                durationInFrames: 20,
              });
              const scale = active ? interpolate(pop, [0, 1], [0.88, 1]) : 0.94;
              const tileOpacity = active ? 1 : 0.35;

              return (
                <div
                  key={bar.label}
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    padding: '22px 14px',
                    borderRadius: 20,
                    background: active
                      ? 'linear-gradient(180deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 100%)'
                      : 'rgba(255, 255, 255, 0.02)',
                    border: active
                      ? `3px solid ${tone.accent}`
                      : '1.5px solid rgba(255, 255, 255, 0.14)',
                    boxShadow: active ? tone.glow : 'none',
                    opacity: tileOpacity,
                    transform: `scale(${scale})`,
                    gap: 14,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: bars.length >= 3 ? 24 : 28,
                      fontWeight: 800,
                      color: TOKENS.colors.textSecondary,
                      lineHeight: 1.2,
                    }}
                  >
                    <RowIcon icon={bar.icon} color={tone.accent} />
                    <span>{bar.label}</span>
                  </div>
                  <div
                    style={{
                      fontSize: bars.length >= 3 ? 68 : 84,
                      fontWeight: 900,
                      color: tone.accent,
                      lineHeight: 1.05,
                      letterSpacing: '-0.02em',
                      textShadow: active ? '0 4px 20px rgba(0,0,0,0.6)' : 'none',
                    }}
                  >
                    {bar.valueLabel}
                  </div>
                  {bar.sublabel && (
                    <div
                      style={{
                        fontSize: bars.length >= 3 ? 21 : 24,
                        fontWeight: 700,
                        color: TOKENS.colors.textPrimary,
                        opacity: 0.9,
                        lineHeight: 1.25,
                      }}
                    >
                      {bar.sublabel}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: isDense ? 9 : 18,
          }}
        >
          {bars.map((bar) => {
            const tone = toneMap[bar.tone || 'gold'];
            const startFrame = Math.round((bar.activateAtSec ?? 0) * fps);
            const active = frame >= startFrame;
            const grow = spring({
              frame: Math.max(0, frame - startFrame),
              fps,
              config: { damping: 16, stiffness: 120 },
              durationInFrames: 24,
            });
            const barWidthPct = active
              ? Math.max(8, bar.percent * grow)
              : Math.max(8, bar.percent * 0.25);
            const rowOpacity = active ? 1 : 0.45;

            return (
              <div
                key={bar.label}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: isDense ? 5 : 8,
                  padding: isDense ? '8px 14px' : '12px 16px',
                  borderRadius: 14,
                  backgroundColor: active
                    ? 'rgba(255, 255, 255, 0.06)'
                    : 'rgba(255, 255, 255, 0.025)',
                  border: active
                    ? `2px solid ${tone.accent}`
                    : '1.5px solid rgba(255, 255, 255, 0.12)',
                  opacity: rowOpacity,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <RowIcon icon={bar.icon} color={tone.accent} />
                    <div
                      style={{
                        fontSize: isDense ? 25 : 28,
                        fontWeight: 800,
                        color: TOKENS.colors.textPrimary,
                      }}
                    >
                      {bar.label}
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'baseline',
                      gap: 8,
                    }}
                  >
                    <span
                      style={{
                        fontSize: isDense ? 29 : 34,
                        fontWeight: 900,
                        color: tone.accent,
                      }}
                    >
                      {bar.valueLabel}
                    </span>
                    {bar.sublabel && (
                      <span
                        style={{
                          fontSize: 21,
                          fontWeight: 700,
                          color: TOKENS.colors.textSecondary,
                        }}
                      >
                        {bar.sublabel}
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress bar track */}
                <div
                  style={{
                    width: '100%',
                    height: isDense ? 15 : 22,
                    borderRadius: 999,
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${barWidthPct}%`,
                      height: '100%',
                      borderRadius: 999,
                      background: tone.fill,
                      boxShadow: active ? tone.glow : 'none',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        )}

        {/* Bottom time-scale reference ruler */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(255, 255, 255, 0.18)',
            paddingTop: 10,
            fontSize: 20,
            fontWeight: 700,
            color: TOKENS.colors.textSecondary,
          }}
        >
          <span>{scaleLeft}</span>
          <span style={{ opacity: 0.7 }}>{footnote || '───────────►'}</span>
          <span style={{ color: '#FFADA0' }}>{scaleRight}</span>
        </div>
      </div>
    </div>
  );
};
