import React, { useMemo } from 'react';
import { ActiveLyricContext } from '../../types';
import { computeLineChoreography, computeWordMotion, smartUpper } from '../../lib/choreography';
import { SemanticIcon, findLineMotifs } from '../../lib/semanticIcons';
import { WordMotifBadge } from '../WordMotifBadge';

/**
 * CRIMSON NOIR (Mode 8):
 * Dark cinema obsidian void sliced by a glowing crimson-red laser horizon,
 * white-hot editorial serif & heavy impact drops drenched in velvet-red bloom,
 * pulsing crimson semantic centerpiece crest & minimalist tactical corner brackets.
 */
export const CrimsonNoirTheme: React.FC<{ ctx: ActiveLyricContext }> = ({ ctx }) => {
  const { currentLine, track, activeIndex, lineProgress, progressMs, beatEnergy, tempo, settings } = ctx;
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
    settings.motionIntensity,
    primaryMotif?.wordIndex,
  );

  const useImpact = Math.abs(activeIndex) % 2 === 1;
  const { tx, ty, tz, scale, rx, ry, rz } = choreo.cameraTransform;

  const crimsonShadow = `0 0 ${(16 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.85), 0 0 ${(32 * bloom).toFixed(1)}px rgba(255, 38, 70, 0.9), 0 0 ${(78 * bloom).toFixed(1)}px rgba(220, 18, 52, 0.56)`;

  return (
    <div className="theme-stage theme-crimson-noir">
      {/* Deep crimson radial aura */}
      <div
        className="crimson-radial-glow"
        style={{
          opacity: 0.28 * bloom + beatEnergy * 0.22,
          transform: `translate3d(${(tx * 0.3).toFixed(1)}px, ${(ty * 0.3).toFixed(1)}px, 0) scale(${(0.92 + beatEnergy * 0.2).toFixed(3)})`,
        }}
      />

      {/* Glowing crimson horizon laser slit */}
      <div
        className="crimson-horizon-slit"
        style={{
          opacity: 0.45 + beatEnergy * 0.45,
          transform: `scaleY(${(1 + beatEnergy * 2.2).toFixed(2)})`,
        }}
        aria-hidden="true"
      />

      {/* Corner editorial noir telemetry */}
      <div className="crimson-corner crimson-tl" aria-hidden="true">
        [ 08 // NOIR ]
      </div>
      <div className="crimson-corner crimson-tr" aria-hidden="true">
        {primaryMotif ? primaryMotif.label : `${tempo.bpm} BPM`}
      </div>
      <div className="crimson-corner crimson-bl" aria-hidden="true">
        {smartUpper(track.name)}
      </div>

      {/* Giant crimson semantic centerpiece behind the lyric */}
      {primaryMotif && (
        <div
          key={`crimson-emblem-${currentLine?.id}-${primaryMotif.motif}`}
          className="crimson-semantic-emblem"
          style={{
            opacity: 0.24 * choreo.envelope + beatEnergy * 0.16,
            transform: `translate3d(${(-tx * 0.35).toFixed(1)}px, ${(-ty * 0.35).toFixed(1)}px, 0) scale(${(0.95 + beatEnergy * 0.14).toFixed(3)})`,
          }}
          aria-hidden="true"
        >
          <SemanticIcon motif={primaryMotif.motif} size={250} strokeWidth={1.1} />
        </div>
      )}

      {/* Choreographed kinetic typography */}
      <div
        key={currentLine?.id ?? 'idle'}
        className={`crimson-phrase ${useImpact ? 'is-impact' : 'is-serif'} ${choreo.italicStyle && !useImpact ? 'is-italic' : ''}`}
        style={{
          opacity: choreo.envelope,
          letterSpacing: `${(0.025 + choreo.trackingBoost * 0.75).toFixed(3)}em`,
          transform: `perspective(960px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${(rx * 0.7).toFixed(2)}deg) rotateY(${(ry * 0.7).toFixed(2)}deg) rotateZ(${(rz * 0.8).toFixed(2)}deg) scale(${scale.toFixed(3)})`,
        }}
      >
        {words.map((word, idx) => {
          const m = computeWordMotion(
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
          const rawReveal = (lineProgress - word.startRatio * 0.7) / 0.17;

          return (
            <span
              key={`${currentLine?.id}-${idx}`}
              className={`crimson-word ${m.isHero ? 'is-hero' : ''} ${word.isBacking ? 'is-backing-vocal' : ''}`}
              style={{
                opacity: m.opacity,
                textShadow: crimsonShadow,
                filter: m.blur > 0.25 ? `blur(${m.blur.toFixed(1)}px)` : 'none',
                transform: `translate3d(${m.xOffset.toFixed(1)}px, ${m.yOffset.toFixed(1)}px, ${m.zOffset.toFixed(1)}px) rotate(${m.rotate.toFixed(1)}deg) scale(${m.scale.toFixed(3)})`,
              }}
            >
              {motifMatch && (
                <WordMotifBadge
                  motif={motifMatch.motif}
                  revealProgress={rawReveal}
                  beatEnergy={beatEnergy}
                  progressMs={progressMs}
                  tone="crimson"
                  size={40}
                />
              )}
              {smartUpper(word.text, currentLine?.text)}
            </span>
          );
        })}
      </div>
    </div>
  );
};
