import React, { useMemo } from 'react';
import { ActiveLyricContext } from '../../types';
import { computeLineChoreography, easeOutQuint } from '../../lib/choreography';
import { SemanticIcon, findLineMotifs } from '../../lib/semanticIcons';
import { WordMotifBadge } from '../WordMotifBadge';

/**
 * SOLITUDE DRIFT (Mode T — Dedicated Slow Ballad / Melancholic Soul Mode):
 * Built specifically for slow, emotional, atmospheric songs: zero jarring cuts,
 * soft moonlight gradient wash, lingering faded previous-line memory drifting gently
 * above, silky per-word poetic blur-to-focus reveal & glacial breathing dolly.
 */
export const SolitudeDriftTheme: React.FC<{ ctx: ActiveLyricContext }> = ({ ctx }) => {
  const { currentLine, prevLine, nextLine, track, activeIndex, lineProgress, progressMs, beatEnergy, tempo, settings } = ctx;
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
    settings.motionIntensity * 0.45,
    primaryMotif?.wordIndex,
  );

  const sec = progressMs / 1000;
  const breatheScale = 0.98 + Math.sin(sec * 0.45) * 0.025 + lineProgress * 0.04;
  const driftX = Math.sin(sec * 0.28) * 14 * settings.motionIntensity;
  const driftY = Math.cos(sec * 0.22) * 8 * settings.motionIntensity;

  const solitudeShadow = `0 0 ${(20 * bloom).toFixed(1)}px rgba(244, 240, 255, 0.72), 0 0 ${(52 * bloom).toFixed(1)}px rgba(196, 181, 253, 0.26)`;

  return (
    <div className="theme-stage theme-solitude">
      {/* Gentle midnight moonlight aura */}
      <div
        className="solitude-moon-wash"
        style={{
          opacity: 0.22 * bloom + beatEnergy * 0.08,
          transform: `translate3d(${(driftX * 0.4).toFixed(1)}px, ${(driftY * 0.4).toFixed(1)}px, 0) scale(${(1 + Math.sin(sec * 0.35) * 0.06).toFixed(3)})`,
        }}
        aria-hidden="true"
      />

      {/* Quiet faint emblem watermark when matched */}
      {primaryMotif && (
        <div
          className="solitude-emblem"
          style={{
            opacity: 0.14 * choreo.envelope + beatEnergy * 0.06,
            transform: `translate3d(${(-driftX * 0.3).toFixed(1)}px, ${(-driftY * 0.3).toFixed(1)}px, 0)`,
          }}
          aria-hidden="true"
        >
          <SemanticIcon motif={primaryMotif.motif} size={230} strokeWidth={0.95} />
        </div>
      )}

      <div
        className="solitude-column"
        style={{
          transform: `translate3d(${driftX.toFixed(1)}px, ${driftY.toFixed(1)}px, 0) scale(${breatheScale.toFixed(3)})`,
        }}
      >
        {/* Previous line lingering peacefully like a fading memory */}
        {prevLine && (
          <div
            key={`sol-prev-${prevLine.id}`}
            className="solitude-memory"
            style={{
              opacity: Math.max(0.04, 0.28 - lineProgress * 0.24),
              transform: `translate3d(0, ${(-lineProgress * 18).toFixed(1)}px, 0)`,
            }}
          >
            {prevLine.text}
          </div>
        )}

        {/* Active silky poetic phrase */}
        <div key={currentLine?.id ?? 'idle'} className="solitude-phrase">
          {words.map((word, idx) => {
            const rawRev = (lineProgress - word.startRatio * 0.78) / 0.32;
            const rev = easeOutQuint(rawRev);
            const blur = (1 - rev) * 9;
            const motifMatch = settings.wordIcons ? motifByWord.get(idx) : undefined;

            return (
              <span
                key={`${currentLine?.id}-${idx}`}
                className={`solitude-word ${word.isBacking ? 'is-backing-vocal' : ''}`}
                style={{
                  opacity: 0.1 + rev * 0.9,
                  textShadow: solitudeShadow,
                  filter: blur > 0.25 ? `blur(${blur.toFixed(1)}px)` : 'none',
                  transform: `translate3d(0, ${((1 - rev) * 16).toFixed(1)}px, 0)`,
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
                {word.text}
              </span>
            );
          })}
        </div>

        {/* Soft upcoming line preview */}
        {nextLine && !nextLine.isPureBacking && (
          <div className="solitude-upcoming" aria-hidden="true">
            {nextLine.text}
          </div>
        )}
      </div>

      <div className="solitude-footer" aria-hidden="true">
        {track.artist} — {track.name}
      </div>
    </div>
  );
};
