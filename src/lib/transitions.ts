import { easeInOutSine, easeOutQuint } from './choreography';

export type CinematicTransitionId =
  | 'whip-left'
  | 'whip-right'
  | 'zoom-through'
  | 'zoom-pull'
  | 'crane-lift'
  | 'crane-drop'
  | 'roll-cw'
  | 'roll-ccw'
  | 'diagonal-slash-tr'
  | 'diagonal-slash-br'
  | 'tilt-3d-flip-x'
  | 'tilt-3d-swing-y'
  | 'anamorphic-stretch'
  | 'bokeh-bloom-dissolve';

export const CINEMATIC_TRANSITIONS: CinematicTransitionId[] = [
  'whip-left',
  'zoom-through',
  'diagonal-slash-tr',
  'whip-right',
  'tilt-3d-swing-y',
  'crane-lift',
  'anamorphic-stretch',
  'zoom-pull',
  'roll-cw',
  'diagonal-slash-br',
  'tilt-3d-flip-x',
  'crane-drop',
  'bokeh-bloom-dissolve',
  'roll-ccw',
];

function hashSeed(index: number, key: string): number {
  let h = (index + 13) * 2654435761;
  for (let i = 0; i < key.length; i++) {
    h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  }
  return Math.abs(h >>> 0);
}

/**
 * Deterministically picks one of 14 smooth cinematic transitions per lyric line,
 * ensuring consecutive lines never repeat the exact same transition vector.
 */
export function pickCinematicTransition(activeIndex: number, key: string): CinematicTransitionId {
  const n = CINEMATIC_TRANSITIONS.length;
  const idx = (hashSeed(activeIndex, key) + activeIndex * 3) % n;
  const prevIdx = (hashSeed(Math.max(0, activeIndex - 1), 'prev') + Math.max(0, activeIndex - 1) * 3) % n;
  return CINEMATIC_TRANSITIONS[idx === prevIdx ? (idx + 1) % n : idx];
}

export interface TransitionFrame {
  transform: string;
  blur: number;
  opacity: number;
}

/**
 * Evaluates silky GPU transform + optical blur + opacity for any of the 14
 * After Effects-style cinematic transitions (both outgoing dissolve & incoming arrival).
 */
export function evaluateCinematicTransition(
  id: CinematicTransitionId,
  isOutgoing: boolean,
  progress: number, // 0..1
  amp: number,
): TransitionFrame {
  const p = Math.max(0, Math.min(1, progress));

  if (isOutgoing) {
    const e = easeInOutSine(p);
    const opacity = Math.max(0, 1 - e * 1.15);
    const baseBlur = e * 15;

    switch (id) {
      case 'whip-left':
        return {
          transform: `translate3d(${(-e * 230 * amp).toFixed(1)}px, 0, 0) scaleX(${(1 + e * 0.22).toFixed(3)})`,
          blur: e * 18,
          opacity,
        };
      case 'whip-right':
        return {
          transform: `translate3d(${(e * 230 * amp).toFixed(1)}px, 0, 0) scaleX(${(1 + e * 0.22).toFixed(3)})`,
          blur: e * 18,
          opacity,
        };
      case 'zoom-through':
        return {
          transform: `translate3d(0, 0, ${(e * 220 * amp).toFixed(1)}px) scale(${(1 + e * 0.44 * amp).toFixed(3)})`,
          blur: e * 18,
          opacity,
        };
      case 'zoom-pull':
        return {
          transform: `translate3d(0, 0, ${(-e * 190 * amp).toFixed(1)}px) scale(${(1 - e * 0.32 * amp).toFixed(3)})`,
          blur: e * 14,
          opacity,
        };
      case 'crane-lift':
        return {
          transform: `translate3d(0, ${(-e * 115 * amp).toFixed(1)}px, 0) scale(${(1 - e * 0.08).toFixed(3)})`,
          blur: baseBlur,
          opacity,
        };
      case 'crane-drop':
        return {
          transform: `translate3d(0, ${(e * 115 * amp).toFixed(1)}px, 0) scale(${(1 - e * 0.08).toFixed(3)})`,
          blur: baseBlur,
          opacity,
        };
      case 'roll-cw':
        return {
          transform: `translate3d(0, 0, ${(-e * 85).toFixed(1)}px) rotate(${(e * 10 * amp).toFixed(2)}deg) scale(${(1 - e * 0.14).toFixed(3)})`,
          blur: baseBlur,
          opacity,
        };
      case 'roll-ccw':
        return {
          transform: `translate3d(0, 0, ${(-e * 85).toFixed(1)}px) rotate(${(-e * 10 * amp).toFixed(2)}deg) scale(${(1 - e * 0.14).toFixed(3)})`,
          blur: baseBlur,
          opacity,
        };
      case 'diagonal-slash-tr':
        return {
          transform: `translate3d(${(e * 165 * amp).toFixed(1)}px, ${(-e * 95 * amp).toFixed(1)}px, 0) rotate(${(e * 4).toFixed(1)}deg)`,
          blur: e * 17,
          opacity,
        };
      case 'diagonal-slash-br':
        return {
          transform: `translate3d(${(e * 165 * amp).toFixed(1)}px, ${(e * 95 * amp).toFixed(1)}px, 0) rotate(${(-e * 4).toFixed(1)}deg)`,
          blur: e * 17,
          opacity,
        };
      case 'tilt-3d-flip-x':
        return {
          transform: `perspective(960px) rotateX(${(e * 28 * amp).toFixed(2)}deg) translate3d(0, ${(-e * 42 * amp).toFixed(1)}px, ${(-e * 95).toFixed(1)}px)`,
          blur: e * 14,
          opacity,
        };
      case 'tilt-3d-swing-y':
        return {
          transform: `perspective(960px) rotateY(${(-e * 26 * amp).toFixed(2)}deg) translate3d(${(-e * 75 * amp).toFixed(1)}px, 0, ${(-e * 90).toFixed(1)}px)`,
          blur: e * 14,
          opacity,
        };
      case 'anamorphic-stretch':
        return {
          transform: `scaleX(${(1 + e * 0.42 * amp).toFixed(3)}) scaleY(${(1 - e * 0.22 * amp).toFixed(3)})`,
          blur: e * 16,
          opacity,
        };
      case 'bokeh-bloom-dissolve':
        return {
          transform: `scale(${(1 + e * 0.18 * amp).toFixed(3)})`,
          blur: e * 22,
          opacity,
        };
    }
  } else {
    const e = easeOutQuint(p);
    const rem = 1 - e;
    const opacity = Math.max(0.05, Math.min(1, e * 1.25));
    const baseBlur = rem * 11;

    switch (id) {
      case 'whip-left':
        return {
          transform: `translate3d(${(rem * 200 * amp).toFixed(1)}px, 0, 0) scaleX(${(1 + rem * 0.2).toFixed(3)})`,
          blur: rem * 14,
          opacity,
        };
      case 'whip-right':
        return {
          transform: `translate3d(${(-rem * 200 * amp).toFixed(1)}px, 0, 0) scaleX(${(1 + rem * 0.2).toFixed(3)})`,
          blur: rem * 14,
          opacity,
        };
      case 'zoom-through':
        return {
          transform: `translate3d(0, 0, ${(-rem * 230 * amp).toFixed(1)}px) scale(${(1 - rem * 0.32 * amp).toFixed(3)})`,
          blur: rem * 13,
          opacity,
        };
      case 'zoom-pull':
        return {
          transform: `translate3d(0, 0, ${(rem * 170 * amp).toFixed(1)}px) scale(${(1 + rem * 0.32 * amp).toFixed(3)})`,
          blur: rem * 12,
          opacity,
        };
      case 'crane-lift':
        return {
          transform: `translate3d(0, ${(rem * 105 * amp).toFixed(1)}px, 0)`,
          blur: baseBlur,
          opacity,
        };
      case 'crane-drop':
        return {
          transform: `translate3d(0, ${(-rem * 105 * amp).toFixed(1)}px, 0)`,
          blur: baseBlur,
          opacity,
        };
      case 'roll-cw':
        return {
          transform: `rotate(${(-rem * 9 * amp).toFixed(2)}deg) scale(${(1 + rem * 0.14).toFixed(3)})`,
          blur: baseBlur,
          opacity,
        };
      case 'roll-ccw':
        return {
          transform: `rotate(${(rem * 9 * amp).toFixed(2)}deg) scale(${(1 + rem * 0.14).toFixed(3)})`,
          blur: baseBlur,
          opacity,
        };
      case 'diagonal-slash-tr':
        return {
          transform: `translate3d(${(-rem * 155 * amp).toFixed(1)}px, ${(rem * 90 * amp).toFixed(1)}px, 0) rotate(${(-rem * 3.5).toFixed(1)}deg)`,
          blur: rem * 13,
          opacity,
        };
      case 'diagonal-slash-br':
        return {
          transform: `translate3d(${(-rem * 155 * amp).toFixed(1)}px, ${(-rem * 90 * amp).toFixed(1)}px, 0) rotate(${(rem * 3.5).toFixed(1)}deg)`,
          blur: rem * 13,
          opacity,
        };
      case 'tilt-3d-flip-x':
        return {
          transform: `perspective(960px) rotateX(${(-rem * 26 * amp).toFixed(2)}deg) translate3d(0, ${(rem * 42 * amp).toFixed(1)}px, ${(-rem * 80).toFixed(1)}px)`,
          blur: rem * 12,
          opacity,
        };
      case 'tilt-3d-swing-y':
        return {
          transform: `perspective(960px) rotateY(${(rem * 24 * amp).toFixed(2)}deg) translate3d(${(rem * 72 * amp).toFixed(1)}px, 0, ${(-rem * 75).toFixed(1)}px)`,
          blur: rem * 12,
          opacity,
        };
      case 'anamorphic-stretch':
        return {
          transform: `scaleX(${(1 + rem * 0.36 * amp).toFixed(3)}) scaleY(${(1 - rem * 0.18 * amp).toFixed(3)})`,
          blur: rem * 14,
          opacity,
        };
      case 'bokeh-bloom-dissolve':
        return {
          transform: `scale(${(1 - rem * 0.12 * amp).toFixed(3)})`,
          blur: rem * 18,
          opacity,
        };
    }
  }
}
