import React from 'react';
import { SemanticIcon, SemanticMotifId } from '../lib/semanticIcons';
import { isBrandMotif } from '../lib/brandLogos';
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
 * Editorial floating vector crest anchored cleanly above a matched lyric word
 * with a glowing radial halo, subtle hairline connector, and crisp spring arrival.
 * Brand/model logos (Mercedes, Rolex, Ferrari, Nike, etc.) get an extra luxury crest ring.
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
  const popOvershoot = clamped < 0.38 ? Math.sin((clamped / 0.38) * Math.PI) * 0.2 : 0;
  const floatY = Math.sin(progressMs * 0.0046) * 3.0;
  const isBrand = isBrandMotif(motif);
  const tilt = isBrand ? Math.cos(progressMs * 0.0025) * 2.2 : Math.cos(progressMs * 0.0034) * 4.8;
  const scale = 0.45 + t * 0.55 + popOvershoot + beatEnergy * 0.12;
  const riseY = (1 - t) * 18 + floatY;
  const actualSize = Math.max(40, Math.round(size * (isBrand ? 1.52 : 1.42)));

  return (
    <span
      className={`lyra-word-motif tone-${tone} ${isBrand ? 'is-brand-crest' : ''}`}
      style={{
        opacity: Math.max(0, Math.min(1, t * 1.25)),
        transform: `translate(-50%, ${riseY.toFixed(1)}px) scale(${scale.toFixed(3)}) rotate(${tilt.toFixed(1)}deg)`,
      }}
      aria-hidden="true"
    >
      <span className="lyra-motif-halo" />
      <SemanticIcon motif={motif} size={actualSize} strokeWidth={isBrand ? 1.75 : 1.9} />
      <span className="lyra-motif-stem" />
    </span>
  );
};
