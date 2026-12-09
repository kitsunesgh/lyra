import React, { useMemo } from 'react';
import { ActiveLyricContext } from '../../types';
import { computeLineChoreography, computeWordMotion, smartUpper } from '../../lib/choreography';
import { SemanticIcon, findLineMotifs } from '../../lib/semanticIcons';
import { WordMotifBadge } from '../WordMotifBadge';

const DEGREE_MARKS = ['00°', '30°', '60°', '90°', '120°', '150°', '180°', '210°', '240°', '270°', '300°', '330°'];

/**
 * OBSIDIAN ECLIPSE (sleek dark-platinum successor to the suspended Amber HUD):
 * Deep obsidian black void bathed in cool silver-platinum & pale lunar eclipse glow,
 * rotating astrolabe degree rings & radial hairlines, dynamic semantic centerpiece
 * watermark that morphs to any of the 56 matched lyric icons, beat-alternating
 * editorial serif / impact typography & floating glowing platinum word icons.
 */
export const ObsidianTheme: React.FC<{ ctx: ActiveLyricContext }> = ({ ctx }) => {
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

  const useImpactSans = Math.abs(activeIndex) % 2 === 1;
  const rotDeg = (progressMs / 1000) * 6.5 * tempo.motionSpeed;
  const { tx, ty, tz, scale, rx, ry, rz } = choreo.cameraTransform;

  const lunarShadow = settings.chromatic
    ? `${(-2.2 * bloom).toFixed(1)}px 0 ${(8 * bloom).toFixed(1)}px rgba(148, 197, 255, 0.52), ${(2.2 * bloom).toFixed(1)}px 0 ${(8 * bloom).toFixed(1)}px rgba(244, 180, 210, 0.44), 0 0 ${(22 * bloom).toFixed(1)}px rgba(241, 245, 249, 0.92), 0 0 ${(64 * bloom).toFixed(1)}px rgba(203, 213, 225, 0.36)`
    : `0 0 ${(20 * bloom).toFixed(1)}px rgba(248, 250, 252, 0.92), 0 0 ${(58 * bloom).toFixed(1)}px rgba(203, 213, 225, 0.42)`;

  return (
    <div className="theme-stage theme-obsidian">
      {/* Cool lunar eclipse radial rim glow */}
      <div
        className="obsidian-eclipse-glow"
        style={{
          opacity: 0.22 * bloom + beatEnergy * 0.16,
          transform: `translate3d(${(tx * 0.35).toFixed(1)}px, ${(ty * 0.35).toFixed(1)}px, 0) scale(${(0.95 + beatEnergy * 0.14).toFixed(3)})`,
        }}
      />

      {/* Rotating silver astrolabe & radial guide rays */}
      <svg className="obsidian-geometry" viewBox="0 0 1000 750" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <g transform={`translate(${(500 + tx * 0.3).toFixed(1)} ${(375 + ty * 0.3).toFixed(1)})`}>
          {/* Radiating celestial hairlines */}
          <g transform={`rotate(${(rotDeg * 0.32).toFixed(2)})`} stroke="rgba(226, 232, 240, 0.16)" strokeWidth="0.85">
            {Array.from({ length: 24 }, (_, i) => {
              const angle = (i * 15 * Math.PI) / 180;
              const r1 = i % 2 === 0 ? 112 : 155;
              const r2 = i % 3 === 0 ? 336 : 272;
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

          {/* Concentric astrolabe eclipse rings */}
          <g transform={`rotate(${(-rotDeg * 0.45).toFixed(2)}) scale(${(1 + beatEnergy * 0.032).toFixed(3)})`}>
            <circle r="222" fill="none" stroke="rgba(226, 232, 240, 0.28)" strokeWidth="1" />
            <circle r="186" fill="none" stroke="rgba(226, 232, 240, 0.15)" strokeWidth="0.8" strokeDasharray="3 7" />
            <circle r="134" fill="none" stroke="rgba(248, 250, 252, 0.26)" strokeWidth="1.2" />
            {DEGREE_MARKS.map((degLabel, i) => {
              const deg = i * 30;
              return (
                <text
                  key={degLabel}
                  x="0"
                  y="-199"
                  textAnchor="middle"
                  fill="rgba(226, 232, 240, 0.38)"
                  fontSize="10.5"
                  fontFamily="IBM Plex Mono, monospace"
                  letterSpacing="1.5"
                  transform={`rotate(${deg})`}
                >
                  {degLabel}
                </text>
              );
            })}
          </g>

          {/* Eclipse crescent arc when no specific semantic emblem overrides */}
          {!primaryMotif && (
            <g
              opacity={useImpactSans ? 0.34 : 0.16}
              transform={`rotate(${(rotDeg * 0.7).toFixed(1)}) scale(${(0.96 + beatEnergy * 0.07).toFixed(3)})`}
              stroke="rgba(241, 245, 249, 0.55)"
              fill="none"
              strokeWidth="1.2"
            >
              <polygon points="0,-168 168,0 0,168 -168,0" strokeDasharray="4 6" />
              <circle r="78" />
            </g>
          )}
        </g>
      </svg>

      {/* Giant glowing platinum semantic centerpiece emblem behind lyrics */}
      {primaryMotif && (
        <div
          key={`obs-emblem-${currentLine?.id}-${primaryMotif.motif}`}
          className="obsidian-semantic-emblem"
          style={{
            opacity: 0.22 * choreo.envelope + beatEnergy * 0.14,
            transform: `translate3d(${(-tx * 0.35).toFixed(1)}px, ${(-ty * 0.35).toFixed(1)}px, 0) scale(${(0.94 + beatEnergy * 0.12).toFixed(3)}) rotate(${(Math.sin(progressMs * 0.0018) * 5).toFixed(1)}deg)`,
          }}
          aria-hidden="true"
        >
          <SemanticIcon motif={primaryMotif.motif} size={230} strokeWidth={1.05} />
        </div>
      )}

      {/* Top and bottom wide-tracked telemetry headers */}
      <div className="obsidian-hud-title obsidian-hud-top">
        {primaryMotif ? `${smartUpper(track.name)}  ·  ${primaryMotif.label}` : smartUpper(track.name)}
      </div>
      <div className="obsidian-hud-title obsidian-hud-bottom">
        {smartUpper(track.name)} · {tempo.bpm} BPM
      </div>

      {/* Left and right thin vertical telemetry margin ticks */}
      <div className="obsidian-ticks obsidian-ticks-left" aria-hidden="true">
        {Array.from({ length: 13 }, (_, i) => (
          <span key={i} className={i === 6 ? 'is-major' : ''} />
        ))}
      </div>
      <div className="obsidian-ticks obsidian-ticks-right" aria-hidden="true">
        {Array.from({ length: 13 }, (_, i) => (
          <span key={i} className={i === 6 ? 'is-major' : ''} />
        ))}
      </div>

      {/* Choreographed platinum kinetic phrase with floating word icons */}
      <div
        key={currentLine?.id ?? 'idle'}
        className={`obsidian-phrase ${useImpactSans ? 'is-impact' : 'is-serif'} layout-${choreo.layout}`}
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
              className={`obsidian-word ${motion.isHero ? 'is-hero' : ''} ${word.isBacking ? 'is-backing-vocal' : ''}`}
              style={{
                opacity: motion.opacity,
                textShadow: lunarShadow,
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
                  size={34}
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
