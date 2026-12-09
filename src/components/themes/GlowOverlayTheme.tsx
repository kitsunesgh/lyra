import React, { useMemo } from 'react';
import { ActiveLyricContext, WordSegment } from '../../types';

/**
 * Inspired by @asgv.overlays ("Undress Rehearsal"):
 * Pure #000000 blend-ready overlay, clean geometric uppercase sans-serif,
 * slight counterclockwise tilt, soft luminous white outer halo,
 * and punchy staggered scale + directional blur pop-in.
 */
export const GlowOverlayTheme: React.FC<{ ctx: ActiveLyricContext }> = ({ ctx }) => {
  const { currentLine, lineProgress, beatEnergy, settings } = ctx;
  const bloom = settings.bloom;

  const rows = useMemo<WordSegment[][]>(() => {
    const words = currentLine?.words ?? [];
    if (words.length <= 3) return [words];
    const splitAt = Math.ceil(words.length / 2);
    return [words.slice(0, splitAt), words.slice(splitAt)];
  }, [currentLine]);

  const textShadow = settings.chromatic
    ? `${(-2 * bloom).toFixed(1)}px 0 ${(8 * bloom).toFixed(1)}px rgba(130, 225, 255, 0.45), ${(2 * bloom).toFixed(1)}px 0 ${(8 * bloom).toFixed(1)}px rgba(255, 130, 195, 0.4), 0 0 ${(20 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.92), 0 0 ${(58 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.46)`
    : `0 0 ${(18 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.95), 0 0 ${(46 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.52), 0 0 ${(92 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.24)`;

  return (
    <div className="theme-stage theme-glow-overlay">
      <div
        className="overlay-halo"
        style={{
          opacity: 0.16 * bloom + beatEnergy * 0.08,
          transform: `scale(${0.92 + beatEnergy * 0.1})`,
        }}
      />

      <div
        key={currentLine?.id ?? 'idle'}
        className="overlay-stack"
        style={{
          transform: `rotate(-2.4deg) scale(${(1 + beatEnergy * 0.018).toFixed(4)})`,
        }}
      >
        {rows.map((row, rowIdx) => (
          <div key={rowIdx} className="overlay-row">
            {row.map((word, wordIdx) => {
              // Fast punchy entrance synchronized to word onset
              const onset = word.startRatio * 0.78;
              const t = Math.max(0, Math.min(1, (lineProgress - onset) / 0.18));
              // Ease-out cubic with slight overshoot pop
              const eased = 1 - Math.pow(1 - t, 3);
              const popScale = 1.32 - eased * 0.32;
              const motionBlur = (1 - eased) * 14;
              const translateY = (1 - eased) * 26;

              return (
                <span
                  key={`${rowIdx}-${wordIdx}`}
                  className="overlay-word"
                  style={{
                    opacity: t <= 0.01 ? 0 : Math.min(1, t * 1.4),
                    filter: motionBlur > 0.2 ? `blur(${motionBlur.toFixed(1)}px)` : 'none',
                    transform: `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${popScale.toFixed(3)})`,
                    textShadow,
                  }}
                >
                  {word.text.toUpperCase()}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
