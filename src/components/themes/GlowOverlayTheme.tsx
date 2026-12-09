import React, { useMemo } from 'react';
import { ActiveLyricContext, WordSegment } from '../../types';
import { computeLineChoreography, computeWordMotion, smartUpper } from '../../lib/choreography';
import { findLineMotifs } from '../../lib/semanticIcons';
import { WordMotifBadge } from '../WordMotifBadge';

interface IndexedWord {
  segment: WordSegment;
  index: number;
}

/**
 * Inspired by @asgv.overlays ("Undress Rehearsal"):
 * Pure #000000 screen-blendable overlay with endlessly varied stacked/split/diagonal
 * kinetic geometric-sans typography, smooth tempo-coupled camera sweeps,
 * crisp motion-blur entrances, white bloom halo & floating semantic icons.
 */
export const GlowOverlayTheme: React.FC<{ ctx: ActiveLyricContext }> = ({ ctx }) => {
  const { currentLine, activeIndex, lineProgress, progressMs, beatEnergy, tempo, settings } = ctx;
  const bloom = settings.bloom;
  const words = currentLine?.words ?? [];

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

  // Dynamically arrange rows based on procedural layout archetype
  const rows = useMemo<IndexedWord[][]>(() => {
    const indexed = words.map((segment, index) => ({ segment, index }));
    if (indexed.length <= 2) return [indexed];

    if (choreo.layout === 'dramatic-vertical' && indexed.length <= 4) {
      return indexed.map((item) => [item]);
    }
    if (choreo.layout === 'split-emphasis') {
      const heroIdx = choreo.heroWordIndex;
      const others = indexed.filter((item) => item.index !== heroIdx);
      const hero = indexed[heroIdx];
      return hero ? [others, [hero]] : [indexed];
    }
    if (indexed.length >= 6) {
      const a = Math.ceil(indexed.length / 3);
      const b = Math.ceil((indexed.length * 2) / 3);
      return [indexed.slice(0, a), indexed.slice(a, b), indexed.slice(b)];
    }
    if (indexed.length >= 3) {
      const splitAt = Math.ceil(indexed.length / 2);
      return [indexed.slice(0, splitAt), indexed.slice(splitAt)];
    }
    return [indexed];
  }, [words, choreo.layout, choreo.heroWordIndex]);

  const { tx, ty, tz, scale, rx, ry, rz } = choreo.cameraTransform;

  const textShadow = settings.chromatic
    ? `${(-2.2 * bloom).toFixed(1)}px 0 ${(9 * bloom).toFixed(1)}px rgba(130, 225, 255, 0.48), ${(2.2 * bloom).toFixed(1)}px 0 ${(9 * bloom).toFixed(1)}px rgba(255, 130, 195, 0.42), 0 0 ${(22 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.94), 0 0 ${(60 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.46)`
    : `0 0 ${(18 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.96), 0 0 ${(48 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.54), 0 0 ${(96 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.25)`;

  return (
    <div className="theme-stage theme-glow-overlay">
      <div
        className="overlay-halo"
        style={{
          opacity: 0.16 * bloom + beatEnergy * 0.11,
          transform: `translate3d(${(tx * 0.35).toFixed(1)}px, ${(ty * 0.35).toFixed(1)}px, 0) scale(${(0.92 + beatEnergy * 0.14).toFixed(3)})`,
        }}
      />

      <div
        key={currentLine?.id ?? 'idle'}
        className={`overlay-stack layout-${choreo.layout}`}
        style={{
          opacity: choreo.envelope,
          letterSpacing: `${choreo.trackingBoost.toFixed(3)}em`,
          transform: `perspective(950px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${(rx * 0.7).toFixed(2)}deg) rotateY(${(ry * 0.7).toFixed(2)}deg) rotateZ(${(choreo.tiltDeg + rz * 0.85).toFixed(2)}deg) scale(${scale.toFixed(3)})`,
        }}
      >
        {rows.map((row, rowIdx) => {
          // Subtle opposing horizontal parallax drift per row
          const rowDrift =
            (rowIdx % 2 === 0 ? 1 : -1) *
            (lineProgress - 0.5) *
            22 *
            settings.motionIntensity *
            tempo.driftScale;

          return (
            <div
              key={rowIdx}
              className="overlay-row"
              style={{
                transform: `translate3d(${rowDrift.toFixed(1)}px, 0, 0)`,
              }}
            >
              {row.map(({ segment, index }) => {
                const motion = computeWordMotion(
                  index,
                  words.length,
                  segment.startRatio,
                  segment.endRatio,
                  segment.isConnector,
                  lineProgress,
                  choreo,
                  tempo,
                  settings.motionIntensity,
                );
                const motifMatch = settings.wordIcons ? motifByWord.get(index) : undefined;
                const rawReveal = (lineProgress - segment.startRatio * 0.75) / 0.2;

                return (
                  <span
                    key={`${rowIdx}-${index}`}
                    className={`overlay-word ${motion.isHero ? 'is-hero' : ''} ${segment.isBacking ? 'is-backing-vocal' : ''}`}
                    style={{
                      opacity: motion.opacity,
                      filter: motion.blur > 0.2 ? `blur(${motion.blur.toFixed(1)}px)` : 'none',
                      transform: `translate3d(${motion.xOffset.toFixed(1)}px, ${motion.yOffset.toFixed(1)}px, ${motion.zOffset.toFixed(1)}px) rotate(${motion.rotate.toFixed(1)}deg) scale(${motion.scale.toFixed(3)})`,
                      textShadow,
                    }}
                  >
                    {motifMatch && (
                      <WordMotifBadge
                        motif={motifMatch.motif}
                        revealProgress={rawReveal}
                        beatEnergy={beatEnergy}
                        progressMs={progressMs}
                        tone="white"
                        size={30}
                      />
                    )}
                    {smartUpper(segment.text, currentLine?.text)}
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
};
