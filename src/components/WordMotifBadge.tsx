import React from 'react';
import { SemanticIcon, SemanticMotifId } from '../lib/semanticIcons';
import { easeOutQuint } from '../lib/choreography';

interface WordMotifBadgeProps {
  motif: SemanticMotifId;
  /** Progress of the parent word's reveal (0..1) */
  revealProgress: number;
  beatEnergy: number;
  progressMs: number;
  tone?: 'white' | 'amber' | 'cyan' | 'ink' | 'crimson';
  size?: number;
}

/**
 * Bold, unmistakable floating editorial vector icon perched right above a matched
 * lyric word with luminous halo disc, spring-pop arrival, and rhythmic beat swell.
 */
export const WordMotifBadge: React.FC<WordMotifBadgeProps> = ({
  motif,
  revealProgress,
  beatEnergy,
  progressMs,
  tone = 'white',
  size = 46,
}) => {
  const clamped = Math.max(0, Math.min(1, revealProgress));
  const t = easeOutQuint(clamped);
  // Subtle athletic spring overshoot on initial pop (0.35 -> 1.18 -> 1.0)
  const popOvershoot = clamped < 0.4 ? Math.sin((clamped / 0.4) * Math.PI) * 0.22 : 0;
  const floatY = Math.sin(progressMs * 0.0052) * 3.8;
  const tilt = Math.cos(progressMs * 0.0036) * 5.5;
  const scale = 0.42 + t * 0.58 + popOvershoot + beatEnergy * 0.14;
  const riseY = (1 - t) * 20 + floatY;
  const actualSize = Math.max(40, Math.round(size * 1.45));

  return (
    <span
      className={`lyra-word-motif tone-${tone}`}
      style={{
        opacity: Math.max(0, Math.min(1, t * 1.25)),
        transform: `translate(-50%, ${riseY.toFixed(1)}px) scale(${scale.toFixed(3)}) rotate(${tilt.toFixed(1)}deg)`,
      }}
      aria-hidden="true"
    >
      <span className="lyra-motif-halo" />
      <SemanticIcon motif={motif} size={actualSize} strokeWidth={1.9} />
    </span>
  );
};
