import React from 'react';
import { ActiveLyricContext } from '../../types';

/**
 * Inspired by @musicalremedy1 ("Drowning"):
 * Pitch-black dusty canvas, high-contrast condensed display serif in all caps,
 * subtle turbulent edge distress filter, and a massive low-opacity ghost/echo
 * duplicate layered directly behind the foreground phrase.
 */
export const GhostSerifTheme: React.FC<{ ctx: ActiveLyricContext }> = ({ ctx }) => {
  const { currentLine, track, lineProgress, beatEnergy, settings } = ctx;
  const bloom = settings.bloom;
  const text = (currentLine?.text ?? track.name).toUpperCase();

  // Sharp dramatic impact entrance
  const enter = Math.min(1, lineProgress / 0.16);
  const easeOut = 1 - Math.pow(1 - enter, 3);

  const fgScale = 1.08 - easeOut * 0.08 + beatEnergy * 0.015;
  const ghostScale = 1.48 + lineProgress * 0.16 + beatEnergy * 0.03;

  const fgShadow = settings.chromatic
    ? `${(-1.8 * bloom).toFixed(1)}px 0 6px rgba(140, 220, 255, 0.35), ${(1.8 * bloom).toFixed(1)}px 0 6px rgba(255, 110, 150, 0.3), 0 0 ${(20 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.55)`
    : `0 0 ${(18 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.5), 0 0 ${(44 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.2)`;

  return (
    <div className="theme-stage theme-ghost-serif">
      {/* Massive ghost echo behind the foreground line */}
      <div
        key={`ghost-${currentLine?.id ?? 'idle'}`}
        className="ghost-echo-text"
        aria-hidden="true"
        style={{
          opacity: 0.09 + easeOut * 0.06,
          transform: `scale(${ghostScale.toFixed(3)})`,
        }}
      >
        {text}
      </div>

      {/* Primary distressed editorial serif line */}
      <div
        key={`fg-${currentLine?.id ?? 'idle'}`}
        className="ghost-foreground-text"
        style={{
          opacity: 0.2 + easeOut * 0.8,
          transform: `scale(${fgScale.toFixed(3)})`,
          textShadow: fgShadow,
          filter: `url(#lyra-distress) blur(${((1 - easeOut) * 5).toFixed(1)}px)`,
        }}
      >
        {text}
      </div>

      {/* Tiny faint creator/artist watermark at bottom center */}
      <div className="ghost-watermark">
        @{track.artist.toLowerCase().replace(/[^a-z0-9]+/g, '')}
      </div>
    </div>
  );
};
