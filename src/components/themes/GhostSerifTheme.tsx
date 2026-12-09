import React, { useMemo } from 'react';
import { ActiveLyricContext } from '../../types';
import { computeLineChoreography, computeWordMotion, smartUpper } from '../../lib/choreography';
import { findLineMotifs } from '../../lib/semanticIcons';
import { WordMotifBadge } from '../WordMotifBadge';

/**
 * Inspired by @musicalremedy1 ("Drowning"):
 * Pitch-black dusty editorial canvas, distressed condensed high-contrast display serif,
 * giant opposing-parallax ghost/echo layer behind the active kinetic words,
 * smooth tempo-coupled dolly motion & semantic icons above key words.
 */
export const GhostSerifTheme: React.FC<{ ctx: ActiveLyricContext }> = ({ ctx }) => {
  const { currentLine, track, activeIndex, lineProgress, progressMs, beatEnergy, tempo, settings } = ctx;
  const bloom = settings.bloom;
  const words = currentLine?.words ?? [];
  const fullText = smartUpper(currentLine?.text ?? track.name);

  const motifs = useMemo(() => findLineMotifs(words), [words]);
  const motifByWord = useMemo(() => {
    const map = new Map<number, (typeof motifs)[number]>();
    motifs.forEach((m) => map.set(m.wordIndex, m));
    return map;
  }, [motifs]);

  const choreo = computeLineChoreography(
    currentLine,
    activeIndex,
    lineProgress,
    progressMs,
    beatEnergy,
    tempo,
    settings.motionIntensity,
    motifs[0]?.wordIndex,
  );

  const { tx, ty, tz, scale, rx, ry, rz } = choreo.cameraTransform;

  // Giant echo moves in opposing parallax direction for rich cinematic depth
  const ghostScale = 1.48 + lineProgress * 0.22 * settings.motionIntensity + beatEnergy * 0.04;
  const ghostX = -tx * 1.4;
  const ghostY = -ty * 1.25;

  const fgShadow = settings.chromatic
    ? `${(-2 * bloom).toFixed(1)}px 0 7px rgba(140, 220, 255, 0.38), ${(2 * bloom).toFixed(1)}px 0 7px rgba(255, 110, 150, 0.34), 0 0 ${(22 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.58)`
    : `0 0 ${(20 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.54), 0 0 ${(48 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.22)`;

  return (
    <div className="theme-stage theme-ghost-serif">
      {/* Massive parallax ghost echo */}
      <div
        key={`ghost-${currentLine?.id ?? 'idle'}`}
        className="ghost-echo-text"
        aria-hidden="true"
        style={{
          opacity: (0.07 + choreo.envelope * 0.08),
          letterSpacing: `${(choreo.trackingBoost * 1.4).toFixed(3)}em`,
          transform: `translate3d(${ghostX.toFixed(1)}px, ${ghostY.toFixed(1)}px, 0) scale(${ghostScale.toFixed(3)}) rotate(${(-rz * 0.65).toFixed(2)}deg)`,
        }}
      >
        {fullText}
      </div>

      {/* Primary distressed editorial serif with per-word choreography */}
      <div
        key={`fg-${currentLine?.id ?? 'idle'}`}
        className={`ghost-foreground-text ${choreo.italicStyle ? 'is-italic' : ''}`}
        style={{
          opacity: choreo.envelope,
          letterSpacing: `${choreo.trackingBoost.toFixed(3)}em`,
          transform: `perspective(920px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${(rx * 0.65).toFixed(2)}deg) rotateY(${(ry * 0.65).toFixed(2)}deg) rotateZ(${(rz * 0.7).toFixed(2)}deg) scale(${scale.toFixed(3)})`,
          filter: 'url(#lyra-distress)',
        }}
      >
        {words.map((word, idx) => {
          const motion = computeWordMotion(
            idx,
            words.length,
            word.startRatio,
            word.endRatio,
            word.isConnector,
            lineProgress,
            choreo,
            tempo,
            settings.motionIntensity,
          );
          const motifMatch = settings.wordIcons ? motifByWord.get(idx) : undefined;
          const rawReveal = (lineProgress - word.startRatio * 0.72) / 0.2;

          return (
            <span
              key={`${currentLine?.id}-${idx}`}
              className={`ghost-word ${motion.isHero ? 'is-hero' : ''} ${word.isBacking ? 'is-backing-vocal' : ''}`}
              style={{
                opacity: motion.opacity,
                textShadow: fgShadow,
                filter: motion.blur > 0.25 ? `blur(${motion.blur.toFixed(1)}px)` : 'none',
                transform: `translate3d(${motion.xOffset.toFixed(1)}px, ${motion.yOffset.toFixed(1)}px, ${motion.zOffset.toFixed(1)}px) rotate(${motion.rotate.toFixed(1)}deg) scale(${motion.scale.toFixed(3)})`,
              }}
            >
              {motifMatch && (
                <WordMotifBadge
                  motif={motifMatch.motif}
                  revealProgress={rawReveal}
                  beatEnergy={beatEnergy}
                  progressMs={progressMs}
                  tone="white"
                  size={28}
                />
              )}
              {smartUpper(word.text, currentLine?.text)}
            </span>
          );
        })}
      </div>

      {/* Faint editorial creator/artist watermark */}
      <div className="ghost-watermark">
        @{track.artist.toLowerCase().replace(/[^a-z0-9]+/g, '')}
      </div>
    </div>
  );
};
