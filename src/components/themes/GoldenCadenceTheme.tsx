import React, { useMemo } from 'react';
import { ActiveLyricContext } from '../../types';
import { computeLineChoreography, easeOutQuint } from '../../lib/choreography';
import { SemanticIcon, findLineMotifs } from '../../lib/semanticIcons';
import { WordMotifBadge } from '../WordMotifBadge';

/**
 * GOLDEN CADENCE (Mode Y — Dedicated Mid-Tempo R&B / Indie / Groove Mode):
 * Warm champagne-ivory & satin-bronze dusk editorial aesthetic with elastic
 * rhythmic word wave, glowing vocal cadence progress rail beneath the phrase,
 * and luxurious serif-sans pairing built specifically for 90-120 BPM grooves.
 */
export const GoldenCadenceTheme: React.FC<{ ctx: ActiveLyricContext }> = ({ ctx }) => {
  const { currentLine, nextLine, track, activeIndex, lineProgress, progressMs, beatEnergy, tempo, settings } = ctx;
  const bloom = settings.bloom;
  const words = currentLine?.words ?? [];

  const motifs = useMemo(() => findLineMotifs(words), [words]);
  const motifByWord = useMemo(() => {
    const map = new Map<number, (typeof motifs)[number]>();
    motifs.forEach((m) => map.set(m.wordIndex, m));
    return map;
  }, [motifs]);

  const primaryMotif = settings.wordIcons ? motifs[0] : undefined;

  const choreo = computeLineChoreography(
    currentLine,
    activeIndex,
    lineProgress,
    progressMs,
    beatEnergy,
    tempo,
    settings.motionIntensity * 0.78,
    primaryMotif?.wordIndex,
  );

  const { tx, ty, tz, scale, rx, ry, rz } = choreo.cameraTransform;
  const champagneShadow = `0 0 ${(18 * bloom).toFixed(1)}px rgba(255, 241, 214, 0.88), 0 0 ${(48 * bloom).toFixed(1)}px rgba(217, 169, 108, 0.38)`;

  return (
    <div className="theme-stage theme-golden-cadence">
      {/* Warm champagne satin radial glow */}
      <div
        className="golden-satin-glow"
        style={{
          opacity: 0.22 * bloom + beatEnergy * 0.14,
          transform: `translate3d(${(tx * 0.35).toFixed(1)}px, ${(ty * 0.35).toFixed(1)}px, 0) scale(${(0.95 + beatEnergy * 0.12).toFixed(3)})`,
        }}
        aria-hidden="true"
      />

      {/* Brand / Motif luxury plaque in upper center when detected */}
      {primaryMotif && (
        <div className="golden-motif-plaque" aria-hidden="true">
          <SemanticIcon motif={primaryMotif.motif} size={17} strokeWidth={1.7} />
          <span>{primaryMotif.label}</span>
        </div>
      )}

      <div
        key={currentLine?.id ?? 'idle'}
        className="golden-stage"
        style={{
          opacity: choreo.envelope,
          transform: `perspective(1000px) translate3d(${(tx * 0.7).toFixed(1)}px, ${(ty * 0.7).toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${(rx * 0.55).toFixed(2)}deg) rotateY(${(ry * 0.55).toFixed(2)}deg) rotateZ(${(rz * 0.55).toFixed(2)}deg) scale(${scale.toFixed(3)})`,
        }}
      >
        <div
          className="golden-phrase"
          style={{ letterSpacing: `${(0.015 + choreo.trackingBoost * 0.5).toFixed(3)}em` }}
        >
          {words.map((word, idx) => {
            const rawRev = (lineProgress - word.startRatio * 0.72) / 0.22;
            const rev = easeOutQuint(rawRev);
            const isSung = lineProgress >= word.startRatio - 0.02;
            const isActive = lineProgress >= word.startRatio - 0.02 && lineProgress <= word.endRatio + 0.06;
            const grooveLift = isActive ? -6 - beatEnergy * 5 : 0;
            const motifMatch = settings.wordIcons ? motifByWord.get(idx) : undefined;

            return (
              <span
                key={`${currentLine?.id}-${idx}`}
                className={`golden-word ${idx === choreo.heroWordIndex ? 'is-hero' : ''} ${word.isBacking ? 'is-backing-vocal' : ''}`}
                style={{
                  opacity: isSung ? 0.3 + rev * 0.7 : 0.26,
                  textShadow: isSung ? champagneShadow : 'none',
                  filter: (1 - rev) > 0.08 && isSung ? `blur(${((1 - rev) * 7).toFixed(1)}px)` : 'none',
                  transform: `translate3d(0, ${(grooveLift + (1 - rev) * 16).toFixed(1)}px, 0) scale(${(isActive ? 1.07 + beatEnergy * 0.03 : 1).toFixed(3)})`,
                }}
              >
                {motifMatch && (
                  <WordMotifBadge
                    motif={motifMatch.motif}
                    revealProgress={rawRev}
                    beatEnergy={beatEnergy}
                    progressMs={progressMs}
                    tone="amber"
                    size={40}
                  />
                )}
                {word.text}
              </span>
            );
          })}
        </div>

        {/* Luminous horizontal vocal cadence rail tracking exact phrase progress */}
        <div className="golden-cadence-rail" aria-hidden="true">
          <div className="golden-cadence-fill" style={{ width: `${Math.round(lineProgress * 100)}%` }} />
          <span className="golden-cadence-dot" style={{ left: `${Math.round(lineProgress * 100)}%` }} />
        </div>

        {nextLine && !nextLine.isPureBacking && (
          <div className="golden-next" aria-hidden="true">
            {nextLine.text}
          </div>
        )}
      </div>

      <div className="golden-meta" aria-hidden="true">
        {track.name.toUpperCase()} · {tempo.bpm} BPM
      </div>
    </div>
  );
};
