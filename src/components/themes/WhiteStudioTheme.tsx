import React, { useMemo } from 'react';
import { ActiveLyricContext } from '../../types';
import { computeLineChoreography, computeWordMotion } from '../../lib/choreography';
import { findLineMotifs } from '../../lib/semanticIcons';
import { WordMotifBadge } from '../WordMotifBadge';

/**
 * Inspired by @sir.erok ("MONTAGEM URANIUM (SLOWED)"):
 * Stark #FFFFFF studio canvas, crisp charcoal-black editorial sans with varied
 * smooth kinetic arrangements, monochrome halftone CD jewel case + spinning disc,
 * tempo-reactive audio spectrum & razor-clean charcoal ink semantic icons.
 */
export const WhiteStudioTheme: React.FC<{ ctx: ActiveLyricContext }> = ({ ctx }) => {
  const { currentLine, nextLine, track, activeIndex, lineProgress, progressMs, isPlaying, spectrum, beatEnergy, tempo, settings } = ctx;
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
    settings.motionIntensity * 0.72,
    motifs[0]?.wordIndex,
  );

  const { tx, ty, rz } = choreo.cameraTransform;
  // Tempo-scaled disc spin duration (faster tempo -> brisker CD spin)
  const spinDurationSec = Math.max(3.2, Math.min(11, 860 / Math.max(60, tempo.bpm)));

  return (
    <div className="theme-stage theme-white-studio">
      <div className="studio-reg studio-reg-tl" aria-hidden="true">+</div>
      <div className="studio-reg studio-reg-tr" aria-hidden="true">
        {tempo.bpm} BPM // {tempo.vibe.toUpperCase()}
      </div>
      <div className="studio-reg studio-reg-bl" aria-hidden="true">01 // MONO</div>

      <div className="studio-grid">
        {/* Left column: smooth choreographed charcoal kinetic phrase */}
        <div
          className="studio-lyric-col"
          style={{
            opacity: choreo.envelope,
            transform: `translate3d(${(tx * 0.5).toFixed(1)}px, ${(ty * 0.5).toFixed(1)}px, 0) rotate(${(-2.6 + rz * 0.6).toFixed(2)}deg)`,
          }}
        >
          <div
            key={currentLine?.id ?? 'idle'}
            className={`studio-phrase ${choreo.italicStyle ? 'is-italic' : ''}`}
            style={{ letterSpacing: `${(-0.03 + choreo.trackingBoost * 0.45).toFixed(3)}em` }}
          >
            {words.map((w, idx) => {
              const motion = computeWordMotion(
                idx,
                words.length,
                w.startRatio,
                w.endRatio,
                w.isConnector,
                lineProgress,
                choreo,
                tempo,
                settings.motionIntensity * 0.75,
              );
              const motifMatch = settings.wordIcons ? motifByWord.get(idx) : undefined;
              const rawReveal = (lineProgress - w.startRatio * 0.72) / 0.18;

              return (
                <span
                  key={`${currentLine?.id}-${idx}`}
                  className={`studio-word ${motion.isHero ? 'is-hero' : ''} ${w.isBacking ? 'is-backing-vocal' : ''}`}
                  style={{
                    opacity: 0.12 + motion.opacity * 0.88,
                    filter: motion.blur > 0.35 ? `blur(${(motion.blur * 0.55).toFixed(1)}px)` : 'none',
                    transform: `translate3d(${(motion.xOffset * 0.45).toFixed(1)}px, ${(motion.yOffset * 0.55).toFixed(1)}px, 0) rotate(${(motion.rotate * 0.5).toFixed(1)}deg) scale(${(0.92 + (motion.scale - 0.92) * 0.65).toFixed(3)})`,
                  }}
                >
                  {motifMatch && (
                    <WordMotifBadge
                      motif={motifMatch.motif}
                      revealProgress={rawReveal}
                      beatEnergy={beatEnergy}
                      progressMs={progressMs}
                      tone="ink"
                      size={26}
                    />
                  )}
                  {w.text}
                </span>
              );
            })}
          </div>

          {nextLine && <div className="studio-next-hint">{nextLine.text}</div>}
        </div>

        {/* Right column: curved serif tag + halftone CD jewel case + spinning disc */}
        <div className="studio-media-col">
          <div className="studio-artist-tag">
            @{track.artist.split(',')[0].trim().toLowerCase().replace(/\s+/g, '.')}
          </div>

          <div
            className="studio-cd-rig"
            style={{
              transform: `translate3d(${(-tx * 0.25).toFixed(1)}px, ${(-ty * 0.25).toFixed(1)}px, 0) scale(${(1 + beatEnergy * 0.036).toFixed(3)})`,
            }}
          >
            <div
              className={`studio-disc ${isPlaying ? 'is-spinning' : ''}`}
              style={{ animationDuration: `${spinDurationSec.toFixed(2)}s` }}
            >
              <div className="studio-disc-sheen" />
              <div className="studio-disc-ring" />
              <div className="studio-disc-hub" />
            </div>

            <div className="studio-jewel-case">
              <div className="studio-jewel-spine">
                <span>STEREO</span>
              </div>
              <div className="studio-jewel-art">
                {track.albumArt ? (
                  <img src={track.albumArt} alt={track.album} className="studio-cover-img" />
                ) : (
                  <div className="studio-cover-fallback">{track.name.slice(0, 2).toUpperCase()}</div>
                )}
                <div className="studio-halftone-overlay" aria-hidden="true" />
              </div>
            </div>
          </div>

          <div className="studio-track-caption">
            <span className="studio-track-name">{track.name}</span>
            <span className="studio-track-album">{track.album}</span>
          </div>

          <div className="studio-spectrum" aria-hidden="true">
            {spectrum.map((level, idx) => (
              <span
                key={idx}
                className="studio-bar"
                style={{
                  height: `${Math.round(10 + level * 90)}%`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
