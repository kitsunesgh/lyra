import React, { useMemo } from 'react';
import { ActiveLyricContext } from '../../types';

/**
 * Inspired by @asgv.overlays ("Exit Music (For a Film)"):
 * Pure #000000 darkroom, classic high-contrast editorial serif in ALL CAPS,
 * strictly centered with progressive per-letter karaoke luminance reveal—
 * completed letters glow bright white with expanding radial bloom while
 * upcoming letters remain quietly legible in dim grey.
 */
export const LuminanceRevealTheme: React.FC<{ ctx: ActiveLyricContext }> = ({ ctx }) => {
  const { currentLine, lineProgress, beatEnergy, settings } = ctx;
  const bloom = settings.bloom;
  const text = (currentLine?.text ?? '').toUpperCase();

  const chars = useMemo(() => Array.from(text), [text]);
  const total = Math.max(1, chars.length);

  // Smooth fade-in at start of each phrase
  const lineFade = Math.min(1, lineProgress / 0.09);

  // Sweep position across characters (slightly leading so final letters finish warmly)
  const sweepPos = Math.min(1.06, lineProgress * 1.08) * total;

  return (
    <div className="theme-stage theme-luminance">
      {/* Expanding central radial light halo that widens as letters illuminate */}
      <div
        className="luminance-halo"
        style={{
          opacity: (0.08 + lineProgress * 0.24) * bloom + beatEnergy * 0.05,
          transform: `scaleX(${(0.55 + lineProgress * 0.85).toFixed(3)}) scaleY(${(0.85 + lineProgress * 0.25).toFixed(3)})`,
        }}
      />

      <div
        key={currentLine?.id ?? 'idle'}
        className="luminance-line"
        style={{
          opacity: 0.25 + lineFade * 0.75,
        }}
      >
        {chars.map((char, idx) => {
          if (char === ' ') {
            return (
              <span key={idx} className="luminance-space">
                {' '}
              </span>
            );
          }

          // Smooth luminance transition window of ~1.6 characters wide
          const lit = Math.max(0, Math.min(1, (sweepPos - idx + 0.5) / 1.6));
          const opacity = 0.24 + lit * 0.76;
          const glowOpacity = lit * 0.92;
          const wideGlowOpacity = lit * 0.44;

          const shadow =
            lit > 0.06
              ? `0 0 ${(14 * bloom * lit).toFixed(1)}px rgba(255, 255, 255, ${glowOpacity.toFixed(2)}), 0 0 ${(38 * bloom * lit).toFixed(1)}px rgba(255, 255, 255, ${wideGlowOpacity.toFixed(2)})`
              : 'none';

          return (
            <span
              key={idx}
              className="luminance-char"
              style={{
                color: lit > 0.15 ? '#ffffff' : 'rgba(255,255,255,0.45)',
                opacity,
                textShadow: shadow,
              }}
            >
              {char}
            </span>
          );
        })}
      </div>
    </div>
  );
};
