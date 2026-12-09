import React, { useMemo } from 'react';
import { ActiveLyricContext } from '../../types';
import { computeLineChoreography, smartUpper } from '../../lib/choreography';
import { findLineMotifs } from '../../lib/semanticIcons';
import { WordMotifBadge } from '../WordMotifBadge';

/**
 * Inspired by @asgv.overlays ("Exit Music (For a Film)"):
 * Pure #000000 cinematic darkroom with high-contrast editorial serif,
 * silky per-letter karaoke luminance sweep, gentle tempo-coupled dolly drift,
 * varied framing/tracking, and luminous floating semantic icons above key words.
 */
export const LuminanceRevealTheme: React.FC<{ ctx: ActiveLyricContext }> = ({ ctx }) => {
  const { currentLine, activeIndex, lineProgress, progressMs, beatEnergy, tempo, settings } = ctx;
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
    settings.motionIntensity * 0.65,
    motifs[0]?.wordIndex,
  );

  // Build flat character indexing per word so we can sweep luminance letter-by-letter
  // while still anchoring floating semantic icons directly above matched words
  const wordMeta = useMemo(() => {
    let cursor = 0;
    return words.map((w, idx) => {
      const upper = smartUpper(w.text, currentLine?.text);
      const chars = Array.from(upper);
      const startChar = cursor;
      cursor += chars.length + 1; // +1 for space
      return { idx, segment: w, chars, startChar };
    });
  }, [words]);

  const totalChars = Math.max(1, wordMeta.reduce((acc, w) => acc + w.chars.length + 1, 0) - 1);
  const sweepPos = Math.min(1.06, lineProgress * 1.08) * totalChars;

  const { tx, ty, scale, rx, ry, rz } = choreo.cameraTransform;

  return (
    <div className="theme-stage theme-luminance">
      {/* Expanding central radial halo that tracks camera drift */}
      <div
        className="luminance-halo"
        style={{
          opacity: (0.09 + lineProgress * 0.25) * bloom + beatEnergy * 0.06,
          transform: `translate3d(${(tx * 0.45).toFixed(1)}px, ${(ty * 0.45).toFixed(1)}px, 0) scaleX(${(0.55 + lineProgress * 0.9).toFixed(3)}) scaleY(${(0.85 + lineProgress * 0.28).toFixed(3)})`,
        }}
      />

      <div
        key={currentLine?.id ?? 'idle'}
        className={`luminance-line ${choreo.italicStyle ? 'is-italic' : ''}`}
        style={{
          opacity: 0.2 + choreo.envelope * 0.8,
          letterSpacing: `${(0.015 + choreo.trackingBoost * 0.7).toFixed(3)}em`,
          transform: `perspective(1000px) translate3d(${(tx * 0.7).toFixed(1)}px, ${(ty * 0.7).toFixed(1)}px, 0) rotateX(${(rx * 0.45).toFixed(2)}deg) rotateY(${(ry * 0.45).toFixed(2)}deg) rotateZ(${(rz * 0.45).toFixed(2)}deg) scale(${scale.toFixed(3)})`,
        }}
      >
        {wordMeta.map(({ idx, segment, chars, startChar }) => {
          const motifMatch = settings.wordIcons ? motifByWord.get(idx) : undefined;
          const wordSweepProgress = (sweepPos - startChar + 0.5) / Math.max(1, chars.length);

          return (
            <span key={`${currentLine?.id}-${idx}`} className={`luminance-word-wrap ${segment.isBacking ? 'is-backing-vocal' : ''}`}>
              {motifMatch && (
                <WordMotifBadge
                  motif={motifMatch.motif}
                  revealProgress={wordSweepProgress}
                  beatEnergy={beatEnergy}
                  progressMs={progressMs}
                  tone="white"
                  size={28}
                />
              )}
              {chars.map((char, cIdx) => {
                const globalIdx = startChar + cIdx;
                const lit = Math.max(0, Math.min(1, (sweepPos - globalIdx + 0.5) / 1.65));
                const opacity = 0.24 + lit * 0.76;
                const glowOpacity = lit * 0.94;
                const wideGlowOpacity = lit * 0.46;

                const shadow =
                  lit > 0.06
                    ? `0 0 ${(15 * bloom * lit).toFixed(1)}px rgba(255, 255, 255, ${glowOpacity.toFixed(2)}), 0 0 ${(42 * bloom * lit).toFixed(1)}px rgba(255, 255, 255, ${wideGlowOpacity.toFixed(2)})`
                    : 'none';

                return (
                  <span
                    key={cIdx}
                    className="luminance-char"
                    style={{
                      color: lit > 0.15 ? '#ffffff' : 'rgba(255,255,255,0.45)',
                      opacity,
                      textShadow: shadow,
                    }}
                  >
                    {char}
                  </span>
                );
              })}
              {idx < wordMeta.length - 1 && (
                <span className="luminance-space" data-w={segment.text.length}>
                  {' '}
                </span>
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
};
