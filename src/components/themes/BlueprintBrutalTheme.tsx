import React, { useMemo } from 'react';
import { ActiveLyricContext } from '../../types';
import { computeLineChoreography, computeWordMotion, smartUpper } from '../../lib/choreography';
import { findLineMotifs } from '../../lib/semanticIcons';
import { WordMotifBadge } from '../WordMotifBadge';

/**
 * BLUEPRINT BRUTAL (Mode 9):
 * High-fashion Swiss architectural schematic / dark cobalt cyber-blueprint aesthetic:
 * precision hairline coordinate grid, animated corner crop brackets framing the lyric,
 * live numeric coordinate telemetry, crisp numbered word indices (01, 02, 03) & cyan icons.
 */
export const BlueprintBrutalTheme: React.FC<{ ctx: ActiveLyricContext }> = ({ ctx }) => {
  const { currentLine, track, activeIndex, lineProgress, progressMs, beatEnergy, tempo, settings } = ctx;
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

  const { tx, ty, tz, scale, rx, ry, rz } = choreo.cameraTransform;

  const blueprintShadow = `0 0 ${(18 * bloom).toFixed(1)}px rgba(125, 211, 252, 0.72), 0 0 ${(44 * bloom).toFixed(1)}px rgba(56, 189, 248, 0.34)`;

  return (
    <div className="theme-stage theme-blueprint">
      {/* Subtle cobalt engineering schematic grid */}
      <div className="blueprint-grid-bg" aria-hidden="true" />

      {/* Live architectural coordinate telemetry */}
      <div className="blueprint-hud blueprint-hud-tl" aria-hidden="true">
        <span>FIG.{String(Math.max(1, activeIndex + 1)).padStart(2, '0')}</span>
        <span>X:{tx >= 0 ? '+' : ''}{tx.toFixed(1)} Y:{ty >= 0 ? '+' : ''}{ty.toFixed(1)}</span>
      </div>
      <div className="blueprint-hud blueprint-hud-tr" aria-hidden="true">
        <span>{tempo.bpm} BPM // {tempo.phase.toUpperCase()}</span>
        <span>{motifs[0] ? `MOTIF::${motifs[0].label}` : 'GRID::LOCK'}</span>
      </div>

      {/* Framed kinetic container with dynamic architectural corner brackets */}
      <div
        key={currentLine?.id ?? 'idle'}
        className="blueprint-frame"
        style={{
          opacity: choreo.envelope,
          transform: `perspective(960px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${(rx * 0.65).toFixed(2)}deg) rotateY(${(ry * 0.65).toFixed(2)}deg) rotateZ(${(rz * 0.65).toFixed(2)}deg) scale(${scale.toFixed(3)})`,
        }}
      >
        <span className="bp-corner bp-tl" aria-hidden="true" />
        <span className="bp-corner bp-tr" aria-hidden="true" />
        <span className="bp-corner bp-bl" aria-hidden="true" />
        <span className="bp-corner bp-br" aria-hidden="true" />

        <div className="blueprint-meta-strip" aria-hidden="true">
          <span>{smartUpper(track.name)}</span>
          <span>{words.length} TOKENS</span>
        </div>

        <div
          className="blueprint-word-grid"
          style={{ letterSpacing: `${(0.01 + choreo.trackingBoost * 0.65).toFixed(3)}em` }}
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
            const rawReveal = (lineProgress - word.startRatio * 0.7) / 0.18;

            return (
              <span
                key={`${currentLine?.id}-${idx}`}
                className={`blueprint-word ${m.isHero ? 'is-hero' : ''} ${word.isBacking ? 'is-backing-vocal' : ''}`}
                style={{
                  opacity: m.opacity,
                  textShadow: blueprintShadow,
                  filter: m.blur > 0.25 ? `blur(${m.blur.toFixed(1)}px)` : 'none',
                  transform: `translate3d(${m.xOffset.toFixed(1)}px, ${m.yOffset.toFixed(1)}px, ${m.zOffset.toFixed(1)}px) rotate(${(m.rotate * 0.6).toFixed(1)}deg) scale(${m.scale.toFixed(3)})`,
                }}
              >
                {motifMatch && (
                  <WordMotifBadge
                    motif={motifMatch.motif}
                    revealProgress={rawReveal}
                    beatEnergy={beatEnergy}
                    progressMs={progressMs}
                    tone="cyan"
                    size={38}
                  />
                )}
                <sup className="blueprint-idx">{String(idx + 1).padStart(2, '0')}</sup>
                {smartUpper(word.text, currentLine?.text)}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};
