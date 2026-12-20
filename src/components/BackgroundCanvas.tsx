import React from 'react';
import { AbsoluteFill } from 'remotion';
import { TOKENS } from '../theme/tokens';

export const BackgroundCanvas: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 44% 34%, ${TOKENS.colors.bgGlow} 0%, ${TOKENS.colors.bgMid} 46%, ${TOKENS.colors.bgOuter} 100%)`,
        fontFamily: TOKENS.font.family,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(2,8,38,0.45) 0%, rgba(2,8,38,0) 18%, rgba(2,8,38,0) 76%, rgba(2,6,28,0.65) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
