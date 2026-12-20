import React from 'react';
import { AbsoluteFill } from 'remotion';
import { TOKENS } from '../theme/tokens';

export const BackgroundCanvas: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 42%, ${TOKENS.colors.bgGlow} 0%, ${TOKENS.colors.bgMid} 44%, ${TOKENS.colors.bgOuter} 100%)`,
        fontFamily: TOKENS.font.family,
      }}
    >
      {/* Subtle architectural vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(6,15,32,0.35) 0%, rgba(6,15,32,0) 20%, rgba(6,15,32,0) 78%, rgba(4,10,22,0.55) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
