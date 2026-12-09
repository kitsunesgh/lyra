import React, { useMemo } from 'react';
import { ActiveLyricContext } from '../../types';
import { computeLineChoreography, easeOutQuint, smartUpper } from '../../lib/choreography';
import { SemanticIcon, findLineMotifs } from '../../lib/semanticIcons';
import { WordMotifBadge } from '../WordMotifBadge';

/**
 * CATHEDRAL HORIZON (Mode Q — Distant Ultra-Wide Perspective):
 * A24 / Interstellar monumental scale: far-horizon wide-angle camera looking across
 * a vast cathedral void bathed in soft diagonal god-rays, monumental wide-tracked
 * distant serif words floating above a luminous wet-mirror perspective floor.
 */
export const CathedralHorizonTheme: React.FC<{ ctx: ActiveLyricContext }> = ({ ctx }) => {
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
    settings.motionIntensity * 0.72,
    primaryMotif?.wordIndex,
  );

  const { tx, ty, rx, ry, rz } = choreo.cameraTransform;
  const fullUpper = smartUpper(currentLine?.text ?? track.name);
  const reveal = easeOutQuint(Math.min(1, lineProgress / 0.3));
  // Distant cathedral zoom: starts far away and breathes glacially forward
  const distantScale = 0.76 + lineProgress * 0.08 + beatEnergy * 0.025;
  const wideTrack = 0.22 + lineProgress * 0.14 * settings.motionIntensity;

  const cathedralShadow = `0 0 ${(20 * bloom).toFixed(1)}px rgba(235, 240, 255, 0.9), 0 0 ${(58 * bloom).toFixed(1)}px rgba(190, 205, 255, 0.42), 0 0 ${(110 * bloom).toFixed(1)}px rgba(160, 180, 255, 0.22)`;

  return (
    <div className="theme-stage theme-cathedral">
      {/* Towering diagonal volumetric god-rays pouring down */}
      <div className="cathedral-godrays" style={{ opacity: 0.34 + beatEnergy * 0.18 }} aria-hidden="true">
        <span className="ray-a" />
        <span className="ray-b" />
        <span className="ray-c" />
      </div>

      {/* Towering faint gothic cathedral silhouette arches in the far distance */}
      <svg className="cathedral-arches-svg" viewBox="0 0 1200 675" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <g stroke="rgba(224, 231, 255, 0.14)" fill="none" strokeWidth="1">
          <path d="M 380 675 L 380 310 Q 600 40 820 310 L 820 675" />
          <path d="M 465 675 L 465 360 Q 600 145 735 360 L 735 675" strokeOpacity="0.65" />
          <line x1="600" y1="75" x2="600" y2="540" strokeDasharray="3 10" strokeOpacity="0.4" />
        </g>
      </svg>

      {/* Far horizon telemetry whisper */}
      <div className="cathedral-meta cathedral-meta-top" aria-hidden="true">
        14MM DISTANT HORIZON // {smartUpper(track.name)}
      </div>

      {/* Giant distant faint semantic silhouette inside the cathedral vault */}
      {primaryMotif && (
        <div
          className="cathedral-vault-emblem"
          style={{
            opacity: 0.14 * reveal + beatEnergy * 0.1,
            transform: `translate3d(${(-tx * 0.2).toFixed(1)}px, ${(-30 - ty * 0.2).toFixed(1)}px, 0) scale(${(0.95 + beatEnergy * 0.08).toFixed(3)})`,
          }}
          aria-hidden="true"
        >
          <SemanticIcon motif={primaryMotif.motif} size={280} strokeWidth={0.9} />
        </div>
      )}

      {/* Distant Wide-Angle Monumental Stage */}
      <div
        key={currentLine?.id ?? 'idle'}
        className="cathedral-stage"
        style={{
          opacity: choreo.envelope,
          transform: `perspective(1200px) translate3d(${(tx * 0.55).toFixed(1)}px, ${(ty * 0.45).toFixed(1)}px, -80px) rotateX(${(4 + rx * 0.4).toFixed(2)}deg) rotateY(${(ry * 0.45).toFixed(2)}deg) rotateZ(${(rz * 0.35).toFixed(2)}deg) scale(${distantScale.toFixed(3)})`,
        }}
      >
        <div className="cathedral-phrase" style={{ letterSpacing: `${wideTrack.toFixed(3)}em` }}>
          {words.map((word, idx) => {
            const rawRev = (lineProgress - word.startRatio * 0.65) / 0.24;
            const rev = easeOutQuint(rawRev);
            const motifMatch = settings.wordIcons ? motifByWord.get(idx) : undefined;
            return (
              <span
                key={`${currentLine?.id}-${idx}`}
                className={`cathedral-word ${idx === choreo.heroWordIndex ? 'is-hero' : ''} ${word.isBacking ? 'is-backing-vocal' : ''}`}
                style={{
                  opacity: 0.08 + rev * 0.92,
                  textShadow: cathedralShadow,
                  filter: (1 - rev) > 0.04 ? `blur(${((1 - rev) * 12).toFixed(1)}px)` : 'none',
                  transform: `translate3d(0, ${((1 - rev) * 24).toFixed(1)}px, 0)`,
                }}
              >
                {motifMatch && (
                  <WordMotifBadge
                    motif={motifMatch.motif}
                    revealProgress={rawRev}
                    beatEnergy={beatEnergy}
                    progressMs={progressMs}
                    tone="white"
                    size={36}
                  />
                )}
                {smartUpper(word.text, currentLine?.text)}
              </span>
            );
          })}
        </div>

        {/* Vast luminous wet-mirror horizon line & distant floor reflection */}
        <div className="cathedral-horizon-bar" style={{ opacity: 0.45 + beatEnergy * 0.35 }} />
        <div
          className="cathedral-floor-reflection"
          aria-hidden="true"
          style={{
            opacity: 0.22 * reveal,
            letterSpacing: `${wideTrack.toFixed(3)}em`,
          }}
        >
          {fullUpper}
        </div>
      </div>
    </div>
  );
};
