import React, { useMemo } from 'react';
import { ActiveLyricContext } from '../../types';
import { computeLineChoreography, computeWordMotion } from '../../lib/choreography';
import { SemanticIcon, findLineMotifs } from '../../lib/semanticIcons';
import { WordMotifBadge } from '../WordMotifBadge';

const ROMAN_NUMERALS = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

/**
 * Inspired by @mt21ae ("HEADLOCK"):
 * Warm amber-gold volumetric bloom, beat-alternating serif & ultra-condensed impact sans,
 * rotating Roman-numeral clockwork & radiating guide rays, dynamic semantic central emblem
 * that morphs to match the lyrics (crown for "king", glock for "glock", horns for "bitch",
 * eye for "watch", flame for "fire", etc.) + floating glowing gold icons above matched words!
 */
export const AmberHudTheme: React.FC<{ ctx: ActiveLyricContext }> = ({ ctx }) => {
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

  // Alternate ornate condensed serif vs heavy impact sans dynamically
  const useImpactSans = Math.abs(activeIndex) % 2 === 1;
  const rotDeg = (progressMs / 1000) * 7.2 * tempo.motionSpeed;
  const { tx, ty, tz, scale, rx, ry, rz } = choreo.cameraTransform;

  const amberShadow = settings.chromatic
    ? `${(-2.4 * bloom).toFixed(1)}px 0 ${(8 * bloom).toFixed(1)}px rgba(255, 85, 45, 0.58), ${(2.4 * bloom).toFixed(1)}px 0 ${(8 * bloom).toFixed(1)}px rgba(255, 232, 155, 0.58), 0 0 ${(24 * bloom).toFixed(1)}px rgba(255, 184, 77, 0.92), 0 0 ${(66 * bloom).toFixed(1)}px rgba(255, 145, 38, 0.46)`
    : `0 0 ${(22 * bloom).toFixed(1)}px rgba(255, 198, 108, 0.94), 0 0 ${(60 * bloom).toFixed(1)}px rgba(255, 149, 38, 0.52)`;

  return (
    <div className="theme-stage theme-amber-hud">
      {/* Warm volumetric radial amber bloom */}
      <div
        className="amber-radial-glow"
        style={{
          opacity: 0.24 * bloom + beatEnergy * 0.18,
          transform: `translate3d(${(tx * 0.35).toFixed(1)}px, ${(ty * 0.35).toFixed(1)}px, 0) scale(${(0.95 + beatEnergy * 0.16).toFixed(3)})`,
        }}
      />

      {/* Concentric Roman-numeral clockwork + radiating guide rays */}
      <svg className="amber-geometry" viewBox="0 0 1000 750" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <g transform={`translate(${(500 + tx * 0.3).toFixed(1)} ${(375 + ty * 0.3).toFixed(1)})`}>
          {/* Radial thin light bursts */}
          <g transform={`rotate(${(rotDeg * 0.38).toFixed(2)})`} stroke="rgba(255, 196, 104, 0.21)" strokeWidth="0.9">
            {Array.from({ length: 24 }, (_, i) => {
              const angle = (i * 15 * Math.PI) / 180;
              const r1 = i % 2 === 0 ? 105 : 148;
              const r2 = i % 3 === 0 ? 338 : 276;
              return (
                <line
                  key={i}
                  x1={(Math.cos(angle) * r1).toFixed(1)}
                  y1={(Math.sin(angle) * r1).toFixed(1)}
                  x2={(Math.cos(angle) * r2).toFixed(1)}
                  y2={(Math.sin(angle) * r2).toFixed(1)}
                />
              );
            })}
          </g>

          {/* Outer Roman-numeral clock ring */}
          <g transform={`rotate(${(-rotDeg * 0.52).toFixed(2)}) scale(${(1 + beatEnergy * 0.036).toFixed(3)})`}>
            <circle r="222" fill="none" stroke="rgba(255, 184, 77, 0.34)" strokeWidth="1.1" />
            <circle r="186" fill="none" stroke="rgba(255, 184, 77, 0.18)" strokeWidth="0.8" strokeDasharray="4 6" />
            <circle r="134" fill="none" stroke="rgba(255, 210, 125, 0.26)" strokeWidth="1" />
            {ROMAN_NUMERALS.map((num, i) => {
              const deg = i * 30;
              return (
                <text
                  key={num}
                  x="0"
                  y="-199"
                  textAnchor="middle"
                  fill="rgba(255, 210, 125, 0.45)"
                  fontSize="13"
                  fontFamily="Bodoni Moda, serif"
                  letterSpacing="2"
                  transform={`rotate(${deg})`}
                >
                  {num}
                </text>
              );
            })}
          </g>

          {/* Surreal almond iris when no specific semantic motif overrides it */}
          {!primaryMotif && (
            <g
              opacity={useImpactSans ? 0.34 : 0.14}
              transform={`scale(${(0.96 + beatEnergy * 0.08).toFixed(3)})`}
              stroke="rgba(255, 200, 110, 0.65)"
              fill="none"
              strokeWidth="1.2"
            >
              <path d="M -255 0 Q 0 -145 255 0 Q 0 145 -255 0 Z" />
              <circle r="76" strokeDasharray="3 5" />
              <circle r="34" />
            </g>
          )}
        </g>
      </svg>

      {/* Giant glowing semantic centerpiece watermark behind the lyrics when matched! */}
      {primaryMotif && (
        <div
          key={`emblem-${currentLine?.id}-${primaryMotif.motif}`}
          className="amber-semantic-emblem"
          style={{
            opacity: 0.24 * choreo.envelope + beatEnergy * 0.14,
            transform: `translate3d(${(-tx * 0.35).toFixed(1)}px, ${(-ty * 0.35).toFixed(1)}px, 0) scale(${(0.94 + beatEnergy * 0.12).toFixed(3)}) rotate(${(Math.sin(progressMs * 0.0018) * 6).toFixed(1)}deg)`,
          }}
          aria-hidden="true"
        >
          <SemanticIcon motif={primaryMotif.motif} size={230} strokeWidth={1.05} />
        </div>
      )}

      {/* Top and bottom wide-tracked HUD headers (with live semantic motif tag!) */}
      <div className="amber-hud-title amber-hud-top">
        {primaryMotif ? `${track.name.toUpperCase()}  ·  ${primaryMotif.label}` : track.name.toUpperCase()}
      </div>
      <div className="amber-hud-title amber-hud-bottom">
        {track.name.toUpperCase()} · {tempo.bpm} BPM
      </div>

      {/* Left and right thin vertical HUD margin ticks */}
      <div className="amber-ticks amber-ticks-left" aria-hidden="true">
        {Array.from({ length: 13 }, (_, i) => (
          <span key={i} className={i === 6 ? 'is-major' : ''} />
        ))}
      </div>
      <div className="amber-ticks amber-ticks-right" aria-hidden="true">
        {Array.from({ length: 13 }, (_, i) => (
          <span key={i} className={i === 6 ? 'is-major' : ''} />
        ))}
      </div>

      {/* Choreographed kinetic amber phrase with floating gold word icons */}
      <div
        key={currentLine?.id ?? 'idle'}
        className={`amber-phrase ${useImpactSans ? 'is-impact' : 'is-serif'} layout-${choreo.layout}`}
        style={{
          opacity: choreo.envelope,
          letterSpacing: `${(0.02 + choreo.trackingBoost * 0.7).toFixed(3)}em`,
          transform: `perspective(950px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${(rx * 0.7).toFixed(2)}deg) rotateY(${(ry * 0.7).toFixed(2)}deg) rotateZ(${(rz * 0.8).toFixed(2)}deg) scale(${scale.toFixed(3)})`,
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
          const rawReveal = (lineProgress - word.startRatio * 0.72) / 0.18;

          return (
            <span
              key={`${currentLine?.id}-${idx}`}
              className={`amber-word ${motion.isHero ? 'is-hero' : ''}`}
              style={{
                opacity: motion.opacity,
                textShadow: amberShadow,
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
                  tone="amber"
                  size={34}
                />
              )}
              {word.text.toUpperCase()}
            </span>
          );
        })}
      </div>
    </div>
  );
};
