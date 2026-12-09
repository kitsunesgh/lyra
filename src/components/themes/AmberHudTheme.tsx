import React from 'react';
import { ActiveLyricContext } from '../../types';

const ROMAN_NUMERALS = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

/**
 * Inspired by @mt21ae ("HEADLOCK"):
 * Deep black void bathed in warm amber-gold (#FFB84D / #FFD27D) volumetric bloom,
 * dynamic beat-based font switching between ornate condensed serif and heavy impact sans,
 * concentric Roman-numeral clock & radial guide rays, vertical HUD edge ticks,
 * and wide-tracked song title labels pinned top and bottom.
 */
export const AmberHudTheme: React.FC<{ ctx: ActiveLyricContext }> = ({ ctx }) => {
  const { currentLine, track, activeIndex, lineProgress, progressMs, beatEnergy, settings } = ctx;
  const bloom = settings.bloom;
  const text = (currentLine?.text ?? track.name).toUpperCase();

  // Dynamic font switching on alternating lines (ornate condensed serif vs heavy impact sans)
  const useImpactSans = Math.abs(activeIndex) % 2 === 1;
  const rotDeg = (progressMs / 1000) * 6.5;

  const enter = Math.min(1, lineProgress / 0.14);
  const eased = 1 - Math.pow(1 - enter, 3);
  const punchScale = 1.12 - eased * 0.12 + beatEnergy * 0.032;

  const amberShadow = settings.chromatic
    ? `${(-2.2 * bloom).toFixed(1)}px 0 ${(8 * bloom).toFixed(1)}px rgba(255, 85, 45, 0.55), ${(2.2 * bloom).toFixed(1)}px 0 ${(8 * bloom).toFixed(1)}px rgba(255, 230, 150, 0.55), 0 0 ${(24 * bloom).toFixed(1)}px rgba(255, 184, 77, 0.9), 0 0 ${(64 * bloom).toFixed(1)}px rgba(255, 145, 38, 0.45)`
    : `0 0 ${(22 * bloom).toFixed(1)}px rgba(255, 198, 108, 0.92), 0 0 ${(58 * bloom).toFixed(1)}px rgba(255, 149, 38, 0.5)`;

  return (
    <div className="theme-stage theme-amber-hud">
      {/* Warm volumetric radial amber bloom */}
      <div
        className="amber-radial-glow"
        style={{
          opacity: 0.24 * bloom + beatEnergy * 0.16,
          transform: `scale(${(0.95 + beatEnergy * 0.14).toFixed(3)})`,
        }}
      />

      {/* Concentric clockwork / surreal iris & radiating guide rays */}
      <svg className="amber-geometry" viewBox="0 0 1000 750" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <g transform="translate(500 375)">
          {/* Radial thin light bursts */}
          <g transform={`rotate(${(rotDeg * 0.35).toFixed(2)})`} stroke="rgba(255, 196, 104, 0.2)" strokeWidth="0.9">
            {Array.from({ length: 24 }, (_, i) => {
              const angle = (i * 15 * Math.PI) / 180;
              const r1 = i % 2 === 0 ? 105 : 148;
              const r2 = i % 3 === 0 ? 335 : 275;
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
          <g transform={`rotate(${(-rotDeg * 0.5).toFixed(2)}) scale(${(1 + beatEnergy * 0.03).toFixed(3)})`}>
            <circle r="222" fill="none" stroke="rgba(255, 184, 77, 0.32)" strokeWidth="1.1" />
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
                  fill="rgba(255, 210, 125, 0.44)"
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

          {/* Subtle almond / iris silhouette alternating on impact beats */}
          <g
            opacity={useImpactSans ? 0.34 : 0.12}
            transform={`scale(${(0.96 + beatEnergy * 0.07).toFixed(3)})`}
            stroke="rgba(255, 200, 110, 0.65)"
            fill="none"
            strokeWidth="1.2"
          >
            <path d="M -255 0 Q 0 -145 255 0 Q 0 145 -255 0 Z" />
            <circle r="76" strokeDasharray="3 5" />
            <circle r="34" />
          </g>
        </g>
      </svg>

      {/* Top and bottom wide-tracked track title HUD headers */}
      <div className="amber-hud-title amber-hud-top">{track.name.toUpperCase()}</div>
      <div className="amber-hud-title amber-hud-bottom">{track.name.toUpperCase()}</div>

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

      {/* Kinetic center phrase */}
      <div
        key={currentLine?.id ?? 'idle'}
        className={`amber-phrase ${useImpactSans ? 'is-impact' : 'is-serif'}`}
        style={{
          opacity: 0.25 + eased * 0.75,
          transform: `scale(${punchScale.toFixed(3)})`,
          textShadow: amberShadow,
          filter: eased < 0.9 ? `blur(${((1 - eased) * 5).toFixed(1)}px)` : 'none',
        }}
      >
        {text}
      </div>
    </div>
  );
};
