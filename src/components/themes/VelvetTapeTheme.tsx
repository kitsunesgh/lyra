import React, { useMemo } from 'react';
import { ActiveLyricContext } from '../../types';
import { computeLineChoreography, computeWordMotion } from '../../lib/choreography';
import { findLineMotifs } from '../../lib/semanticIcons';
import { WordMotifBadge } from '../WordMotifBadge';

function formatTimecode24(ms: number): string {
  const safe = Math.max(0, ms);
  const mins = Math.floor(safe / 60000);
  const secs = Math.floor((safe % 60000) / 1000);
  const frames = Math.floor(((safe % 1000) / 1000) * 24);
  return `00:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;
}

/**
 * VELVET TAPE (Mode 0):
 * 35mm Cinestill analog film letterbox & nostalgic VHS cinema mood:
 * warm tungsten-ivory italic editorial serif with subtle red-amber halation rim,
 * top & bottom cinema letterbox bars, live 24fps timecode, and warm glowing icons.
 */
export const VelvetTapeTheme: React.FC<{ ctx: ActiveLyricContext }> = ({ ctx }) => {
  const { currentLine, nextLine, track, activeIndex, lineProgress, progressMs, beatEnergy, tempo, settings } = ctx;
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
    settings.motionIntensity * 0.85,
    motifs[0]?.wordIndex,
  );

  const { tx, ty, tz, scale, rx, ry, rz } = choreo.cameraTransform;

  // Classic Cinestill 800T warm ivory core + subtle crimson-amber halation halo
  const halationShadow = `0 0 ${(16 * bloom).toFixed(1)}px rgba(255, 246, 230, 0.85), 0 0 ${(34 * bloom).toFixed(1)}px rgba(255, 130, 80, 0.45), 0 0 ${(66 * bloom).toFixed(1)}px rgba(220, 65, 50, 0.28)`;

  return (
    <div className="theme-stage theme-velvet-tape">
      {/* Warm tungsten film stock halo */}
      <div
        className="velvet-halation-glow"
        style={{
          opacity: 0.2 * bloom + beatEnergy * 0.14,
          transform: `translate3d(${(tx * 0.35).toFixed(1)}px, ${(ty * 0.35).toFixed(1)}px, 0) scale(${(0.95 + beatEnergy * 0.14).toFixed(3)})`,
        }}
      />

      {/* Top & bottom 35mm cinema letterbox bars with live 24FPS timecode */}
      <div className="velvet-letterbox velvet-top" aria-hidden="true">
        <span className="velvet-rec">
          <i /> REC
        </span>
        <span>35MM // {track.name.toUpperCase()}</span>
        <span>{formatTimecode24(progressMs)}</span>
      </div>
      <div className="velvet-letterbox velvet-bottom" aria-hidden="true">
        <span>24FPS · KODAK 800T</span>
        <span>{motifs[0] ? `REEL :: ${motifs[0].label}` : track.artist.toUpperCase()}</span>
      </div>

      {/* Poetic 35mm italic serif lyrics */}
      <div
        key={currentLine?.id ?? 'idle'}
        className="velvet-stage"
        style={{
          opacity: choreo.envelope,
          transform: `perspective(980px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${(rx * 0.55).toFixed(2)}deg) rotateY(${(ry * 0.55).toFixed(2)}deg) rotateZ(${(rz * 0.6).toFixed(2)}deg) scale(${scale.toFixed(3)})`,
        }}
      >
        <div
          className="velvet-phrase"
          style={{ letterSpacing: `${(0.01 + choreo.trackingBoost * 0.6).toFixed(3)}em` }}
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
              settings.motionIntensity * 0.85,
            );
            const motifMatch = settings.wordIcons ? motifByWord.get(idx) : undefined;
            const rawReveal = (lineProgress - word.startRatio * 0.72) / 0.2;

            return (
              <span
                key={`${currentLine?.id}-${idx}`}
                className={`velvet-word ${m.isHero ? 'is-hero' : ''} ${word.isBacking ? 'is-backing-vocal' : ''}`}
                style={{
                  opacity: m.opacity,
                  textShadow: halationShadow,
                  filter: m.blur > 0.25 ? `blur(${m.blur.toFixed(1)}px)` : 'none',
                  transform: `translate3d(${m.xOffset.toFixed(1)}px, ${m.yOffset.toFixed(1)}px, ${m.zOffset.toFixed(1)}px) rotate(${(m.rotate * 0.5).toFixed(1)}deg) scale(${m.scale.toFixed(3)})`,
                }}
              >
                {motifMatch && (
                  <WordMotifBadge
                    motif={motifMatch.motif}
                    revealProgress={rawReveal}
                    beatEnergy={beatEnergy}
                    progressMs={progressMs}
                    tone="amber"
                    size={38}
                  />
                )}
                {word.text}
              </span>
            );
          })}
        </div>

        {nextLine && !nextLine.isPureBacking && (
          <div className="velvet-subtitle-preview" aria-hidden="true">
            {nextLine.text}
          </div>
        )}
      </div>
    </div>
  );
};
