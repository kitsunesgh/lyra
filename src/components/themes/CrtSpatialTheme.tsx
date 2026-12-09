import React, { useMemo } from 'react';
import { ActiveLyricContext } from '../../types';
import { computeLineChoreography, easeOutQuint, smartLower } from '../../lib/choreography';
import { findLineMotifs } from '../../lib/semanticIcons';
import { WordMotifBadge } from '../WordMotifBadge';

interface SpatialSlot {
  x: number;
  y: number;
  z: number;
  scale: number;
  rotate: number;
  driftX: number;
  driftY: number;
  isVertical: boolean;
}

/**
 * Inspired by @wi1hs.fx ("Sometimes"):
 * Endless 3D spatial lowercase serif clusters with smooth orbital camera flight,
 * tempo-coupled drift, 90deg vertical connector words, depth-of-field echoes,
 * RGB chromatic fringing, CRT wireframe geometry & floating semantic icons.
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

  // Sculpted 3D cluster geometry that shifts into new formations every single line
  const layout = useMemo<SpatialSlot[]>(() => {
    const count = words.length;
    if (count === 0) return [];
    const seed = choreo.seed;
    const mode = seed % 4; // 4 spatial topologies combined with camera trajectories

    return words.map((w, i) => {
      const norm = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
      const wave = Math.sin(seed * 0.13 + i * 2.17);
      const wave2 = Math.cos(seed * 0.09 + i * 1.73);
      const isHero = i === choreo.heroWordIndex;
      const isVertical = w.isConnector && count > 2 && (i + seed) % 2 === 0;

      if (isVertical) {
        return {
          x: norm * 24 + wave * 5,
          y: -15 + wave2 * 9,
          z: -15 + wave * 28,
          scale: 0.56,
          rotate: -90,
          driftX: wave * 12,
          driftY: -10,
          isVertical: true,
        };
      }

      if (mode === 0) {
        // Diagonal 3D cascade
        return {
          x: norm * 28 + wave * 4,
          y: norm * 17 + wave2 * 7,
          z: isHero ? 55 : norm * 25,
          scale: isHero ? 1.32 : 0.88 + (i % 2) * 0.1,
          rotate: wave * 3.5,
          driftX: norm * 16,
          driftY: wave2 * 10,
          isVertical: false,
        };
      }

      if (mode === 1) {
        // Arc constellation
        const angle = norm * 1.15;
        return {
          x: Math.sin(angle) * 32,
          y: (Math.cos(angle) - 0.6) * -28 + wave * 6,
          z: isHero ? 62 : -14 + Math.cos(angle) * 30,
          scale: isHero ? 1.3 : 0.9,
          rotate: norm * 4.5,
          driftX: Math.sin(angle) * 14,
          driftY: -12 * Math.cos(angle),
          isVertical: false,
        };
      }

      if (mode === 2) {
        // Split hero depth plane
        return {
          x: isHero ? wave * 6 : norm * 31,
          y: isHero ? 4 : i % 2 === 0 ? -18 : 19,
          z: isHero ? 70 : -30,
          scale: isHero ? 1.42 : 0.78,
          rotate: isHero ? -2 : wave * 4,
          driftX: isHero ? 6 : norm * 18,
          driftY: isHero ? -8 : wave2 * 10,
          isVertical: false,
        };
      }

      // Scattered editorial depth field
      return {
        x: norm * 29 + wave * 6,
        y: wave2 * 16 + (i % 2 === 0 ? 5 : -8),
        z: isHero ? 48 : wave * 36,
        scale: isHero ? 1.26 : 0.86 + ((i * 7) % 3) * 0.08,
        rotate: wave * 4,
        driftX: wave * 15,
        driftY: wave2 * 12,
        isVertical: false,
      };
    });
  }, [words, choreo.seed, choreo.heroWordIndex]);

  const { tx, ty, tz, scale, rx, ry, rz } = choreo.cameraTransform;

  const glowShadow = settings.chromatic
    ? `${(-2.6 * bloom).toFixed(1)}px 0 ${(7 * bloom).toFixed(1)}px rgba(0, 235, 255, 0.6), ${(2.6 * bloom).toFixed(1)}px 0 ${(7 * bloom).toFixed(1)}px rgba(255, 50, 140, 0.54), 0 0 ${(24 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.9), 0 0 ${(56 * bloom).toFixed(1)}px rgba(190, 235, 255, 0.44)`
    : `0 0 ${(22 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.92), 0 0 ${(52 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.42)`;

  const wireRot = (progressMs / 1000) * 5.5 * tempo.motionSpeed;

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
          transform: `perspective(920px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
        }}
      >
        {/* Depth-of-field blurred echo from previous line drifting away */}
        {prevLine && (
          <div
            key={`prev-${prevLine.id}`}
            className="crt-dof-echo"
            style={{
              opacity: Math.max(0.05, 0.34 - lineProgress * 0.28),
              filter: `blur(${(6 + lineProgress * 7).toFixed(1)}px)`,
              transform: `translate(-50%, -50%) translate3d(${(-lineProgress * 36).toFixed(1)}px, ${(lineProgress * 22).toFixed(1)}px, -135px) rotate(-6deg)`,
            }}
          >
            {smartLower(prevLine.words[prevLine.words.length - 1]?.text ?? '', prevLine.text)}
          </div>
        )}

        {/* Active 3D Spatial Word Cluster */}
        <div key={currentLine?.id ?? 'idle'} className="crt-cluster">
          {words.map((word, idx) => {
            const slot = layout[idx] ?? {
              x: 0,
              y: 0,
              z: 0,
              scale: 1,
              rotate: 0,
              driftX: 0,
              driftY: 0,
              isVertical: false,
            };
            const rawReveal =
              (lineProgress - word.startRatio * 0.65) /
              Math.max(0.16, word.endRatio - word.startRatio + 0.14);
            const reveal = easeOutQuint(rawReveal);
            const isCurrentWord = lineProgress >= word.startRatio && lineProgress <= word.endRatio + 0.1;
            const depthBlur = (1 - reveal) * 8.5 + (slot.z < -20 ? 1.1 : 0);

            const floatOffsetX = slot.driftX * lineProgress * settings.motionIntensity;
            const floatOffsetY = slot.driftY * lineProgress * settings.motionIntensity + (1 - reveal) * 26;
            const motifMatch = settings.wordIcons ? motifByWord.get(idx) : undefined;

            return (
              <span
                key={`${currentLine?.id}-${idx}`}
                className={`crt-word ${slot.isVertical ? 'is-connector' : ''} ${isCurrentWord ? 'is-focused' : ''}`}
                style={{
                  left: `${50 + slot.x}%`,
                  top: `${50 + slot.y}%`,
                  opacity: 0.12 + reveal * 0.88,
                  filter: depthBlur > 0.25 ? `blur(${depthBlur.toFixed(2)}px)` : 'none',
                  textShadow: glowShadow,
                  transform: `translate(-50%, -50%) translate3d(${floatOffsetX.toFixed(1)}px, ${floatOffsetY.toFixed(1)}px, ${slot.z.toFixed(1)}px) rotate(${slot.rotate.toFixed(1)}deg) scale(${(
                    slot.scale *
                    (0.82 + reveal * 0.18 + (isCurrentWord ? 0.08 * settings.motionIntensity : 0))
                  ).toFixed(3)})`,
                }}
              >
                {motifMatch && !slot.isVertical && (
                  <WordMotifBadge
                    motif={motifMatch.motif}
                    revealProgress={rawReveal}
                    beatEnergy={beatEnergy}
                    progressMs={progressMs}
                    tone="cyan"
                    size={26}
                  />
                )}
                {smartLower(word.text, currentLine?.text)}
              </span>
            );
          })}

          <span className="crt-dash crt-dash-a" aria-hidden="true">- - -</span>
          <span className="crt-dash crt-dash-b" aria-hidden="true">- - -</span>
        </div>
      </div>
    </div>
  );
};
