import React from 'react';
import { SemanticIcon, SemanticMotifId } from '../lib/semanticIcons';
import { easeOutQuint } from '../lib/choreography';

interface WordMotifBadgeProps {
  motif: SemanticMotifId;
  /** Progress of the parent word's reveal (0..1) */
  revealProgress: number;
  beatEnergy: number;
  progressMs: number;
  tone?: 'white' | 'amber' | 'cyan' | 'ink';
  size?: number;
}

/**
 * Floating editorial vector icon perched smoothly above a semantically matched lyric word
 * (e.g., crown over "king", glock over "glock", horns over "bitch", flame over "fire").
 */
export const WordMotifBadge: React.FC<WordMotifBadgeProps> = ({
  motif,
  revealProgress,
  beatEnergy,
  progressMs,
  tone = 'white',
  size = 28,
}) => {
  const t = easeOutQuint(revealProgress);
  const floatY = Math.sin(progressMs * 0.0045) * 3.2;
  const tilt = Math.cos(progressMs * 0.0032) * 5;
  const scale = 0.55 + t * 0.45 + beatEnergy * 0.1;
  const riseY = (1 - t) * 14 + floatY;

  return (
    <span
      className={`lyra-word-motif tone-${tone}`}
      style={{
        opacity: Math.max(0, Math.min(1, t * 1.15)),
        transform: `translate(-50%, ${riseY.toFixed(1)}px) scale(${scale.toFixed(3)}) rotate(${tilt.toFixed(1)}deg)`,
      }}
      aria-hidden="true"
    >
      <SemanticIcon motif={motif} size={size} />
    </span>
  );
};
