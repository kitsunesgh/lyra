import React, { useMemo } from 'react';
import { ActiveLyricContext } from '../../types';
import { computeLineChoreography, computeWordMotion, smartUpper } from '../../lib/choreography';
import { SemanticIcon, findLineMotifs } from '../../lib/semanticIcons';
import { WordMotifBadge } from '../WordMotifBadge';

/**
 * ECLIPSE GLASS / PRISM (Mode E — Liquid Refractive Glass & Spectral Caustics):
 * A living translucent prism orb & fluted vertical glass ribs drift across sculptural
 * editorial typography, dispersing pearlescent violet, ice-cyan & champagne caustics.
 */
export const EclipseGlassTheme: React.FC<{ ctx: ActiveLyricContext }> = ({ ctx }) => {
  const { currentLine, activeIndex, lineProgress, progressMs, beatEnergy, tempo, settings } = ctx;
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

  const { tx, ty, tz, scale, rx, ry, rz } = choreo.cameraTransform;
  const sec = progressMs / 1000;
  const orbX = Math.sin(sec * 0.52 * tempo.motionSpeed) * 26;
  const orbY = Math.cos(sec * 0.4 * tempo.motionSpeed) * 14;

  // Pearlescent prismatic spectral shadow (violet left + cyan right + champagne white core)
  const prismShadow = `${(-3.2 * bloom).toFixed(1)}px 0 ${(12 * bloom).toFixed(1)}px rgba(192, 132, 252, 0.58), ${(3.2 * bloom).toFixed(1)}px 0 ${(12 * bloom).toFixed(1)}px rgba(103, 232, 249, 0.56), 0 0 ${(24 * bloom).toFixed(1)}px rgba(255, 250, 245, 0.94), 0 0 ${(64 * bloom).toFixed(1)}px rgba(216, 180, 254, 0.36)`;

  return (
    <div className="theme-stage theme-eclipse-glass">
      {/* Subtle vertical fluted refractive glass ribs */}
      <div className="prism-fluted-ribs" aria-hidden="true" />

      {/* Drifting spectral caustic orb */}
      <div
        className="prism-caustic-orb"
        style={{
          opacity: 0.42 * bloom + beatEnergy * 0.24,
          transform: `translate3d(${orbX.toFixed(1)}%, ${orbY.toFixed(1)}%, 0) scale(${(0.95 + beatEnergy * 0.16).toFixed(3)})`,
        }}
        aria-hidden="true"
      />

      {/* Frosted glass ring eclipse lens */}
      <div
        className="prism-glass-lens"
        style={{
          transform: `translate3d(${(-orbX * 0.6).toFixed(1)}%, ${(-orbY * 0.6).toFixed(1)}%, 0) scale(${(1 + beatEnergy * 0.06).toFixed(3)})`,
        }}
        aria-hidden="true"
      >
        {primaryMotif && (
          <div className="prism-lens-icon" style={{ opacity: 0.32 + beatEnergy * 0.24 }}>
            <SemanticIcon motif={primaryMotif.motif} size={140} strokeWidth={1.05} />
          </div>
        )}
      </div>

      {/* Liquid refractive kinetic serif */}
      <div
        key={currentLine?.id ?? 'idle'}
        className={`prism-phrase ${choreo.italicStyle ? 'is-italic' : ''}`}
        style={{
          opacity: choreo.envelope,
          letterSpacing: `${(0.03 + choreo.trackingBoost * 0.8).toFixed(3)}em`,
          transform: `perspective(980px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${(rx * 0.65).toFixed(2)}deg) rotateY(${(ry * 0.65).toFixed(2)}deg) rotateZ(${(rz * 0.65).toFixed(2)}deg) scale(${scale.toFixed(3)})`,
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
          const rawRev = (lineProgress - word.startRatio * 0.68) / 0.2;

          return (
            <span
              key={`${currentLine?.id}-${idx}`}
              className={`prism-word ${m.isHero ? 'is-hero' : ''} ${word.isBacking ? 'is-backing-vocal' : ''}`}
              style={{
                opacity: m.opacity,
                textShadow: prismShadow,
                filter: m.blur > 0.25 ? `blur(${m.blur.toFixed(1)}px)` : 'none',
                transform: `translate3d(${m.xOffset.toFixed(1)}px, ${m.yOffset.toFixed(1)}px, ${m.zOffset.toFixed(1)}px) rotate(${m.rotate.toFixed(1)}deg) scale(${m.scale.toFixed(3)})`,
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
  );
};
