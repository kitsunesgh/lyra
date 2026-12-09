import React, { useMemo } from 'react';
import { ActiveLyricContext, WordSegment } from '../../types';
import { computeLineChoreography, easeOutQuint, smartLower } from '../../lib/choreography';
import { findLineMotifs } from '../../lib/semanticIcons';
import { WordMotifBadge } from '../WordMotifBadge';

interface IndexedWord {
  segment: WordSegment;
  index: number;
}

/**
 * Inspired by @wi1hs.fx ("Sometimes"):
 * Collision-free 3D spatial lowercase serif clusters with smooth orbital camera flight,
 * vertical rotated connector words, depth-of-field blurred echoes, RGB chromatic fringing,
 * CRT pixel-grid scanlines & crisp floating semantic icons.
 */
export const CrtSpatialTheme: React.FC<{ ctx: ActiveLyricContext }> = ({ ctx }) => {
  const { currentLine, prevLine, lineProgress, progressMs, activeIndex, beatEnergy, tempo, settings } = ctx;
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

  // Split words into balanced 2-3 spatial rows so words NEVER collide or overlap regardless of line length
  const rows = useMemo<IndexedWord[][]>(() => {
    const indexed = words.map((segment, index) => ({ segment, index }));
    const n = indexed.length;
    if (n <= 3) return [indexed];
    if (n <= 6) {
      const split = Math.ceil(n / 2);
      return [indexed.slice(0, split), indexed.slice(split)];
    }
    const a = Math.ceil(n / 3);
    const b = Math.ceil((n * 2) / 3);
    return [indexed.slice(0, a), indexed.slice(a, b), indexed.slice(b)];
  }, [words]);

  const { tx, ty, tz, scale, rx, ry, rz } = choreo.cameraTransform;

  const glowShadow = settings.chromatic
    ? `${(-2.6 * bloom).toFixed(1)}px 0 ${(7 * bloom).toFixed(1)}px rgba(0, 235, 255, 0.6), ${(2.6 * bloom).toFixed(1)}px 0 ${(7 * bloom).toFixed(1)}px rgba(255, 50, 140, 0.54), 0 0 ${(24 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.9), 0 0 ${(56 * bloom).toFixed(1)}px rgba(190, 235, 255, 0.44)`
    : `0 0 ${(22 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.92), 0 0 ${(52 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.42)`;

  const wireRot = (progressMs / 1000) * 5.5 * tempo.motionSpeed;
  const densityClass = words.length >= 6 ? 'is-dense' : '';

  return (
    <div className="theme-stage theme-crt-spatial">
      {/* Continuously orbiting diamond wireframe + dashed geometry */}
      <svg className="crt-wireframe" viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g
          transform={`translate(${(600 + tx * 0.45).toFixed(1)} ${(337 + ty * 0.45).toFixed(1)}) rotate(${wireRot.toFixed(2)}) scale(${(1 + beatEnergy * 0.045).toFixed(3)})`}
          stroke="rgba(255,255,255,0.13)"
          fill="none"
          strokeWidth="1"
        >
          <polygon points="0,-245 245,0 0,245 -245,0" />
          <polygon points="0,-168 168,0 0,168 -168,0" strokeDasharray="5 8" strokeOpacity="0.65" />
          <line x1="-430" y1="0" x2="430" y2="0" strokeDasharray="3 12" strokeOpacity="0.45" />
          <line x1="0" y1="-295" x2="0" y2="295" strokeDasharray="3 12" strokeOpacity="0.45" />
        </g>
      </svg>

      {/* Breathing radial bloom */}
      <div
        className="crt-radial-bloom"
        style={{
          opacity: 0.24 * bloom + beatEnergy * 0.16,
          transform: `translate3d(${(tx * 0.4).toFixed(1)}px, ${(ty * 0.4).toFixed(1)}px, 0) scale(${(0.95 + beatEnergy * 0.16).toFixed(3)})`,
        }}
      />

      {/* Smooth 3D Orbital Camera */}
      <div
        className="crt-camera"
        style={{
          opacity: choreo.envelope,
          transform: `perspective(940px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${(rx * 0.8).toFixed(2)}deg) rotateY(${(ry * 0.8).toFixed(2)}deg) rotateZ(${(rz * 0.85).toFixed(2)}deg) scale(${scale.toFixed(3)})`,
        }}
      >
        {/* Depth-of-field blurred echo from previous line drifting away */}
        {prevLine && (
          <div
            key={`prev-${prevLine.id}`}
            className="crt-dof-echo"
            style={{
              opacity: Math.max(0.05, 0.3 - lineProgress * 0.25),
              filter: `blur(${(6 + lineProgress * 7).toFixed(1)}px)`,
              transform: `translate(-50%, -50%) translate3d(${(-lineProgress * 36).toFixed(1)}px, ${(lineProgress * 22).toFixed(1)}px, -135px) rotate(-6deg)`,
            }}
          >
            {smartLower(prevLine.words[prevLine.words.length - 1]?.text ?? '', prevLine.text)}
          </div>
        )}

        {/* Collision-free 3D Spatial Multi-Row Cluster */}
        <div key={currentLine?.id ?? 'idle'} className={`crt-spatial-grid ${densityClass}`}>
          {rows.map((row, rowIdx) => {
            const rowShift =
              (rowIdx - (rows.length - 1) / 2) * 26 * Math.sin(choreo.seed * 0.3 + 1.1) +
              (rowIdx % 2 === 0 ? 1 : -1) * (lineProgress - 0.5) * 18 * settings.motionIntensity;

            return (
              <div
                key={rowIdx}
                className="crt-spatial-row"
                style={{
                  transform: `translate3d(${rowShift.toFixed(1)}px, 0, ${(rowIdx === 0 ? 14 : -12)}px)`,
                }}
              >
                {row.map(({ segment: word, index: idx }) => {
                  const isHero = idx === choreo.heroWordIndex;
                  const isVertical = word.isConnector && words.length > 2 && (idx + choreo.seed) % 2 === 0;
                  const rawReveal =
                    (lineProgress - word.startRatio * 0.65) /
                    Math.max(0.16, word.endRatio - word.startRatio + 0.14);
                  const reveal = easeOutQuint(rawReveal);
                  const isCurrentWord = lineProgress >= word.startRatio && lineProgress <= word.endRatio + 0.1;
                  const depthBlur = (1 - reveal) * 8;

                  const waveY = Math.sin(choreo.seed * 0.19 + idx * 1.9) * 11;
                  const zDepth = isHero ? 42 : isVertical ? -14 : (idx % 2 === 0 ? 12 : -18);
                  const wordRot = isVertical ? 0 : Math.cos(choreo.seed + idx * 1.7) * 2.8;
                  const wordScale = isHero
                    ? 1.16 + (isCurrentWord ? 0.06 : 0)
                    : 0.94 + (isCurrentWord ? 0.05 : 0);

                  const motifMatch = settings.wordIcons ? motifByWord.get(idx) : undefined;

                  return (
                    <span
                      key={`${currentLine?.id}-${idx}`}
                      className={`crt-word-inline ${isVertical ? 'is-vertical-connector' : ''} ${isHero ? 'is-hero' : ''} ${word.isBacking ? 'is-backing-vocal' : ''}`}
                      style={{
                        opacity: 0.12 + reveal * 0.88,
                        filter: depthBlur > 0.25 ? `blur(${depthBlur.toFixed(2)}px)` : 'none',
                        textShadow: glowShadow,
                        transform: `translate3d(0, ${(waveY + (1 - reveal) * 24).toFixed(1)}px, ${zDepth}px) rotate(${wordRot.toFixed(1)}deg) scale(${(
                          wordScale *
                          (0.84 + reveal * 0.16)
                        ).toFixed(3)})`,
                      }}
                    >
                      {motifMatch && !isVertical && (
                        <WordMotifBadge
                          motif={motifMatch.motif}
                          revealProgress={rawReveal}
                          beatEnergy={beatEnergy}
                          progressMs={progressMs}
                          tone="cyan"
                          size={34}
                        />
                      )}
                      {smartLower(word.text, currentLine?.text)}
                    </span>
                  );
                })}
              </div>
            );
          })}

          <span className="crt-dash crt-dash-a" aria-hidden="true">- - -</span>
          <span className="crt-dash crt-dash-b" aria-hidden="true">- - -</span>
        </div>
      </div>
    </div>
  );
};
