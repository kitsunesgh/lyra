import React, { useMemo } from 'react';
import { ActiveLyricContext } from '../../types';

interface SpatialSlot {
  x: number;
  y: number;
  z: number;
  scale: number;
  rotate: number;
  blur: number;
}

/**
 * Inspired by @wi1hs.fx ("Sometimes"):
 * 3D spatial lowercase serif cluster, 90deg vertical connector words,
 * depth-of-field blurred off-plane echo, RGB chromatic fringing & CRT wireframe geometry.
 */
export const CrtSpatialTheme: React.FC<{ ctx: ActiveLyricContext }> = ({ ctx }) => {
  const { currentLine, prevLine, lineProgress, activeIndex, beatEnergy, settings } = ctx;
  const bloom = settings.bloom;

  const words = currentLine?.words ?? [];

  // Deterministic sculpted 3D cluster slots per line
  const layout = useMemo<SpatialSlot[]>(() => {
    const count = words.length;
    if (count === 0) return [];
    const seed = (activeIndex + 3) * 17;

    return words.map((w, i) => {
      const norm = count === 1 ? 0 : (i / (count - 1)) * 2 - 1; // -1 .. 1
      const wave = Math.sin(seed + i * 2.1);
      const wave2 = Math.cos(seed * 0.7 + i * 1.7);

      if (w.isConnector && count > 2) {
        return {
          x: norm * 24 + wave * 6,
          y: -14 + wave2 * 10,
          z: -20 + wave * 25,
          scale: 0.52,
          rotate: -90,
          blur: 0.4,
        };
      }

      const isHero = i === Math.floor(count / 2) || w.text.length >= 6;
      return {
        x: norm * 28 + wave * 5,
        y: wave2 * 13 + (i % 2 === 0 ? 4 : -6),
        z: isHero ? 36 : -10 + wave * 24,
        scale: isHero ? 1.24 : 0.88 + ((i * 7) % 3) * 0.08,
        rotate: wave * 3.5,
        blur: 0,
      };
    });
  }, [words, activeIndex]);

  const camTiltX = Math.sin(activeIndex * 1.4) * 7 + beatEnergy * 2.2;
  const camTiltY = Math.cos(activeIndex * 1.1) * 9;
  const camTiltZ = Math.sin(activeIndex * 0.8) * 2.5;

  const glowShadow = settings.chromatic
    ? `${(-2.4 * bloom).toFixed(1)}px 0 ${(6 * bloom).toFixed(1)}px rgba(0, 235, 255, 0.58), ${(2.4 * bloom).toFixed(1)}px 0 ${(6 * bloom).toFixed(1)}px rgba(255, 50, 140, 0.52), 0 0 ${(22 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.88), 0 0 ${(52 * bloom).toFixed(1)}px rgba(190, 235, 255, 0.42)`
    : `0 0 ${(22 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.9), 0 0 ${(48 * bloom).toFixed(1)}px rgba(255, 255, 255, 0.4)`;

  return (
    <div className="theme-stage theme-crt-spatial">
      {/* Faint diamond wireframe geometry + dashed editorial ticks */}
      <svg className="crt-wireframe" viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g
          transform={`translate(600 337) rotate(${(activeIndex * 11 + lineProgress * 6).toFixed(2)}) scale(${(1 + beatEnergy * 0.03).toFixed(3)})`}
          stroke="rgba(255,255,255,0.12)"
          fill="none"
          strokeWidth="1"
        >
          <polygon points="0,-240 240,0 0,240 -240,0" />
          <polygon points="0,-165 165,0 0,165 -165,0" strokeDasharray="5 8" strokeOpacity="0.65" />
          <line x1="-420" y1="0" x2="420" y2="0" strokeDasharray="3 12" strokeOpacity="0.45" />
          <line x1="0" y1="-290" x2="0" y2="290" strokeDasharray="3 12" strokeOpacity="0.45" />
        </g>
      </svg>

      {/* Soft central radial bloom behind the spatial cluster */}
      <div
        className="crt-radial-bloom"
        style={{
          opacity: 0.24 * bloom + beatEnergy * 0.14,
          transform: `scale(${0.95 + beatEnergy * 0.14})`,
        }}
      />

      {/* 3D Perspective Stage */}
      <div
        className="crt-camera"
        style={{
          transform: `perspective(920px) rotateX(${camTiltX.toFixed(2)}deg) rotateY(${camTiltY.toFixed(2)}deg) rotateZ(${camTiltZ.toFixed(2)}deg)`,
        }}
      >
        {/* Depth-of-field blurred echo from previous line */}
        {prevLine && (
          <div
            key={`prev-${prevLine.id}`}
            className="crt-dof-echo"
            style={{
              opacity: Math.max(0.08, 0.34 - lineProgress * 0.24),
              filter: `blur(${(6 + lineProgress * 5).toFixed(1)}px)`,
            }}
          >
            {prevLine.words[prevLine.words.length - 1]?.text.toLowerCase()}
          </div>
        )}

        {/* Active 3D word cluster */}
        <div key={currentLine?.id ?? 'idle'} className="crt-cluster">
          {words.map((word, idx) => {
            const slot = layout[idx] ?? { x: 0, y: 0, z: 0, scale: 1, rotate: 0, blur: 0 };
            const reveal = Math.max(
              0,
              Math.min(1, (lineProgress - word.startRatio * 0.65) / Math.max(0.18, word.endRatio - word.startRatio + 0.15)),
            );
            const isCurrentWord = lineProgress >= word.startRatio && lineProgress <= word.endRatio + 0.08;
            const depthBlur = slot.blur + (1 - reveal) * 7;

            return (
              <span
                key={`${currentLine?.id}-${idx}`}
                className={`crt-word ${word.isConnector ? 'is-connector' : ''} ${isCurrentWord ? 'is-focused' : ''}`}
                style={{
                  left: `${50 + slot.x}%`,
                  top: `${50 + slot.y}%`,
                  opacity: 0.2 + reveal * 0.8,
                  filter: depthBlur > 0.25 ? `blur(${depthBlur.toFixed(2)}px)` : 'none',
                  textShadow: glowShadow,
                  transform: `translate(-50%, -50%) translateZ(${slot.z}px) rotate(${slot.rotate}deg) scale(${(
                    slot.scale *
                    (0.84 + reveal * 0.16 + (isCurrentWord ? 0.06 : 0))
                  ).toFixed(3)})`,
                }}
              >
                {word.text.toLowerCase()}
              </span>
            );
          })}

          {/* Subtle dashed typographic accents */}
          <span className="crt-dash crt-dash-a" aria-hidden="true">- - -</span>
          <span className="crt-dash crt-dash-b" aria-hidden="true">- - -</span>
        </div>
      </div>
    </div>
  );
};
