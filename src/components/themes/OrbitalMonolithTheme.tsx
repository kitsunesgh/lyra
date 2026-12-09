import React, { useMemo } from 'react';
import { ActiveLyricContext } from '../../types';
import { computeLineChoreography, easeOutQuint, smartUpper } from '../../lib/choreography';
import { SemanticIcon, findLineMotifs } from '../../lib/semanticIcons';
import { WordMotifBadge } from '../WordMotifBadge';

/**
 * ORBITAL MONOLITH (Mode W — Distant Deep-Space Wide-Angle Perspective):
 * Far telephoto shot of a suspended dark-glass 3D monolith floating inside
 * rotating elliptical orbital arcs with vast negative space & astronomical telemetry.
 */
export const OrbitalMonolithTheme: React.FC<{ ctx: ActiveLyricContext }> = ({ ctx }) => {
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

  const { tx, ty, rx, ry, rz } = choreo.cameraTransform;
  const orbitDeg = (progressMs / 1000) * 5.4 * tempo.motionSpeed;
  const distantScale = 0.74 + Math.sin(lineProgress * Math.PI) * 0.05 + beatEnergy * 0.02;

  const orbitalShadow = `0 0 ${(18 * bloom).toFixed(1)}px rgba(241, 245, 249, 0.92), 0 0 ${(48 * bloom).toFixed(1)}px rgba(148, 163, 184, 0.45)`;

  return (
    <div className="theme-stage theme-monolith">
      {/* Far deep-space orbital rings */}
      <svg className="monolith-orbits-svg" viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <g transform={`translate(${(600 + tx * 0.25).toFixed(1)} ${(337 + ty * 0.25).toFixed(1)})`}>
          <ellipse
            rx="420"
            ry="120"
            fill="none"
            stroke="rgba(226, 232, 240, 0.16)"
            strokeWidth="1"
            transform={`rotate(${(-14 + Math.sin(orbitDeg * 0.04) * 5).toFixed(2)})`}
          />
          <ellipse
            rx="310"
            ry="88"
            fill="none"
            stroke="rgba(226, 232, 240, 0.12)"
            strokeWidth="0.9"
            strokeDasharray="4 9"
            transform={`rotate(${(18 + orbitDeg * 0.18).toFixed(2)})`}
          />
          <circle r="215" fill="none" stroke="rgba(226, 232, 240, 0.07)" strokeWidth="0.8" />
        </g>
      </svg>

      {/* Suspended dark-glass 3D Monolith slab in deep space */}
      <div
        className="monolith-slab"
        style={{
          transform: `perspective(1100px) translate3d(${(-tx * 0.22).toFixed(1)}px, ${(-ty * 0.22).toFixed(1)}px, -120px) rotateY(${(Math.sin(progressMs * 0.0007) * 18).toFixed(1)}deg) scale(${(1 + beatEnergy * 0.03).toFixed(3)})`,
        }}
        aria-hidden="true"
      >
        <div className="monolith-rim" />
        {primaryMotif && (
          <div className="monolith-slab-icon" style={{ opacity: 0.42 + beatEnergy * 0.28 }}>
            <SemanticIcon motif={primaryMotif.motif} size={84} strokeWidth={1.25} />
          </div>
        )}
      </div>

      {/* Astronomical corner telemetry */}
      <div className="monolith-hud monolith-tl" aria-hidden="true">
        APOGEE // 408 KM · {tempo.bpm} BPM
      </div>
      <div className="monolith-hud monolith-br" aria-hidden="true">
        {primaryMotif ? `OBJECT :: ${primaryMotif.label}` : smartUpper(track.name)}
      </div>

      {/* Distant wide-space lyric plane */}
      <div
        key={currentLine?.id ?? 'idle'}
        className="monolith-stage"
        style={{
          opacity: choreo.envelope,
          transform: `perspective(1200px) translate3d(${(tx * 0.65).toFixed(1)}px, ${(ty * 0.55).toFixed(1)}px, -60px) rotateX(${(rx * 0.5).toFixed(2)}deg) rotateY(${(ry * 0.6).toFixed(2)}deg) rotateZ(${(rz * 0.45).toFixed(2)}deg) scale(${distantScale.toFixed(3)})`,
        }}
      >
        <div
          className="monolith-phrase"
          style={{ letterSpacing: `${(0.18 + lineProgress * 0.12).toFixed(3)}em` }}
        >
          {words.map((word, idx) => {
            const rawRev = (lineProgress - word.startRatio * 0.68) / 0.22;
            const rev = easeOutQuint(rawRev);
            const motifMatch = settings.wordIcons ? motifByWord.get(idx) : undefined;
            return (
              <span
                key={`${currentLine?.id}-${idx}`}
                className={`monolith-word ${idx === choreo.heroWordIndex ? 'is-hero' : ''} ${word.isBacking ? 'is-backing-vocal' : ''}`}
                style={{
                  opacity: 0.08 + rev * 0.92,
                  textShadow: orbitalShadow,
                  filter: (1 - rev) > 0.04 ? `blur(${((1 - rev) * 11).toFixed(1)}px)` : 'none',
                  transform: `translate3d(0, ${((1 - rev) * 20).toFixed(1)}px, ${(idx === choreo.heroWordIndex ? 32 : 0)}px)`,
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

        {nextLine && !nextLine.isPureBacking && (
          <div className="monolith-next-whisper" aria-hidden="true">
            {smartUpper(nextLine.text)}
          </div>
        )}
      </div>
    </div>
  );
};
