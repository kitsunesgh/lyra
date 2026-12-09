import React, { useMemo } from 'react';
import { ActiveLyricContext } from '../../types';
import { computeLineChoreography, easeOutQuint, smartUpper } from '../../lib/choreography';
import { findLineMotifs } from '../../lib/semanticIcons';
import { WordMotifBadge } from '../WordMotifBadge';

/**
 * PHANTOM PULSE (Mode R — Concentric Vocal Water-Ripples & Bioluminescence):
 * Goosebump-inducing intimate darkroom where every active lyric radiates 3 nested
 * concentric whispering echo ripples outward on the beat over a living pearl-teal horizon.
 */
export const PhantomPulseTheme: React.FC<{ ctx: ActiveLyricContext }> = ({ ctx }) => {
  const { currentLine, activeIndex, lineProgress, progressMs, beatEnergy, tempo, settings } = ctx;
  const bloom = settings.bloom;
  const words = currentLine?.words ?? [];
  const fullUpper = smartUpper(currentLine?.text ?? '');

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
    settings.motionIntensity * 0.82,
    motifs[0]?.wordIndex,
  );

  const { tx, ty, tz, scale, rx, ry, rz } = choreo.cameraTransform;

  // 3 staggered continuous outward ripple phases like vocal sound waves in midnight water
  const sec = progressMs / 1000;
  const r1 = (sec * 0.65 * tempo.motionSpeed) % 1;
  const r2 = (r1 + 0.33) % 1;
  const r3 = (r1 + 0.66) % 1;

  const phantomShadow = `0 0 ${(18 * bloom).toFixed(1)}px rgba(240, 253, 250, 0.92), 0 0 ${(42 * bloom).toFixed(1)}px rgba(94, 234, 212, 0.52), 0 0 ${(84 * bloom).toFixed(1)}px rgba(45, 212, 191, 0.25)`;

  return (
    <div className="theme-stage theme-phantom">
      {/* Bioluminescent pearl-teal central glow */}
      <div
        className="phantom-bio-glow"
        style={{
          opacity: 0.22 * bloom + beatEnergy * 0.18,
          transform: `scale(${(0.92 + beatEnergy * 0.18).toFixed(3)})`,
        }}
        aria-hidden="true"
      />

      {/* Living bioluminescent horizon wave line */}
      <div
        className="phantom-pulse-line"
        style={{
          opacity: 0.3 + beatEnergy * 0.5,
          transform: `scaleY(${(1 + beatEnergy * 2.4).toFixed(2)})`,
        }}
        aria-hidden="true"
      />

      {/* Nested Concentric Phantom Text Ripples radiating gently outward */}
      <div
        className="phantom-camera"
        style={{
          opacity: choreo.envelope,
          transform: `perspective(1000px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${(rx * 0.6).toFixed(2)}deg) rotateY(${(ry * 0.6).toFixed(2)}deg) rotateZ(${(rz * 0.55).toFixed(2)}deg) scale(${scale.toFixed(3)})`,
        }}
      >
        {[r1, r2, r3].map((rp, i) => (
          <div
            key={i}
            className="phantom-ripple-text"
            aria-hidden="true"
            style={{
              opacity: Math.sin(rp * Math.PI) * (0.22 + beatEnergy * 0.1),
              filter: `blur(${(2 + rp * 11).toFixed(1)}px)`,
              transform: `scale(${(1 + rp * 0.44 * settings.motionIntensity).toFixed(3)})`,
            }}
          >
            {fullUpper}
          </div>
        ))}

        {/* Razor-sharp focal lyric */}
        <div
          key={currentLine?.id ?? 'idle'}
          className="phantom-phrase"
          style={{ letterSpacing: `${(0.035 + choreo.trackingBoost * 0.65).toFixed(3)}em` }}
        >
          {words.map((word, idx) => {
            const rawRev = (lineProgress - word.startRatio * 0.65) / 0.18;
            const rev = easeOutQuint(rawRev);
            const motifMatch = settings.wordIcons ? motifByWord.get(idx) : undefined;
            return (
              <span
                key={`${currentLine?.id}-${idx}`}
                className={`phantom-word ${idx === choreo.heroWordIndex ? 'is-hero' : ''} ${word.isBacking ? 'is-backing-vocal' : ''}`}
                style={{
                  opacity: 0.1 + rev * 0.9,
                  textShadow: phantomShadow,
                  filter: (1 - rev) > 0.04 ? `blur(${((1 - rev) * 9).toFixed(1)}px)` : 'none',
                  transform: `translate3d(0, ${((1 - rev) * 18).toFixed(1)}px, 0) scale(${(1.12 - rev * 0.12 + beatEnergy * 0.03).toFixed(3)})`,
                }}
              >
                {motifMatch && (
                  <WordMotifBadge
                    motif={motifMatch.motif}
                    revealProgress={rawRev}
                    beatEnergy={beatEnergy}
                    progressMs={progressMs}
                    tone="cyan"
                    size={40}
                  />
                )}
                {smartUpper(word.text, currentLine?.text)}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};
