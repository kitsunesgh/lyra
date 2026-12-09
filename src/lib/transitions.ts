import { TempoProfile } from '../types';
import { easeInOutSine, easeOutQuint } from './choreography';
import { SemanticMotifId } from './semanticIcons';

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
  | 'bokeh-bloom-dissolve'
  | 'vertigo-dolly-zoom'
  | 'cathedral-pullback'
  | 'prism-split-refract'
  | 'horizon-curtain-up'
  | 'horizon-curtain-down'
  | 'orbital-yaw-left'
  | 'orbital-yaw-right'
  | 'whisper-mist-evaporate'
  | 'silk-breath-dissolve'
  | 'moonlight-drift-up'
  | 'velvet-focus-pull'
  | 'pendulum-glide-left'
  | 'pendulum-glide-right'
  | 'horizon-float-out';

const SLOW_TRANSITIONS: CinematicTransitionId[] = [
  'silk-breath-dissolve',
  'moonlight-drift-up',
  'velvet-focus-pull',
  'whisper-mist-evaporate',
  'bokeh-bloom-dissolve',
  'cathedral-pullback',
  'horizon-float-out',
  'horizon-curtain-up',
  'horizon-curtain-down',
];

const GROOVE_TRANSITIONS: CinematicTransitionId[] = [
  'pendulum-glide-left',
  'pendulum-glide-right',
  'anamorphic-stretch',
  'orbital-yaw-left',
  'orbital-yaw-right',
  'tilt-3d-swing-y',
  'tilt-3d-flip-x',
  'prism-split-refract',
  'crane-lift',
  'crane-drop',
  'zoom-pull',
  'velvet-focus-pull',
];

const HYPE_TRANSITIONS: CinematicTransitionId[] = [
  'whip-left',
  'whip-right',
  'zoom-through',
  'vertigo-dolly-zoom',
  'diagonal-slash-tr',
  'diagonal-slash-br',
  'roll-cw',
  'roll-ccw',
  'prism-split-refract',
  'anamorphic-stretch',
  'zoom-pull',
  'tilt-3d-swing-y',
];

function hashSeed(index: number, key: string): number {
  let h = (index + 13) * 2654435761;
  for (let i = 0; i < key.length; i++) {
    h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  }
  return Math.abs(h >>> 0);
}

/**
 * Music-coordinated transition picker (28 transitions total):
 * Instead of random selection, coordinates transitions with the live song tempo
 * (slow ballad vs mid-tempo groove vs hype rock-drop) AND semantic lyric meaning
 * (rising/wings -> upward lift, cars/brands -> velocity whip, rain/deep -> downward veil,
 * cathedral/space -> deep orbital pullback).
 */
export function pickCinematicTransition(
  activeIndex: number,
  key: string,
  tempo?: TempoProfile,
  motif?: SemanticMotifId,
): CinematicTransitionId {
  // 1. Semantic lyric coordination when a vivid directional/spatial motif is present
  if (motif) {
    if (
      motif === 'wings' ||
      motif === 'plane' ||
      motif === 'rocket-boost' ||
      motif === 'lantern-sky' ||
      motif === 'halo' ||
      motif === 'feather-fall'
    ) {
      return activeIndex % 2 === 0 ? 'moonlight-drift-up' : 'crane-lift';
    }
    if (
      motif === 'rain' ||
      motif === 'broken-heart' ||
      motif === 'ocean-deep' ||
      motif === 'eye-tear' ||
      motif === 'snow'
    ) {
      return activeIndex % 2 === 0 ? 'horizon-curtain-down' : 'crane-drop';
    }
    if (
      motif === 'speed' ||
      motif === 'brand-mercedes' ||
      motif === 'brand-bmw' ||
      motif === 'brand-porsche' ||
      motif === 'brand-ferrari' ||
      motif === 'brand-lambo' ||
      motif === 'brand-audi' ||
      motif === 'brand-bugatti' ||
      motif === 'brand-mclaren' ||
      motif === 'brand-f1'
    ) {
      return activeIndex % 2 === 0 ? 'whip-left' : 'whip-right';
    }
    if (
      motif === 'cathedral' ||
      motif === 'monolith' ||
      motif === 'planet' ||
      motif === 'blackhole' ||
      motif === 'nebula'
    ) {
      return activeIndex % 2 === 0 ? 'cathedral-pullback' : 'orbital-yaw-left';
    }
    if (motif === 'prism' || motif === 'diamond' || motif === 'crystal-shard' || motif === 'stained-glass') {
      return 'prism-split-refract';
    }
  }

  // 2. Tempo & phase coordinated pool
  const pool =
    tempo?.phase === 'drop' || tempo?.vibe === 'hype'
      ? HYPE_TRANSITIONS
      : tempo?.phase === 'calm' || tempo?.vibe === 'slow'
        ? SLOW_TRANSITIONS
        : GROOVE_TRANSITIONS;

  const n = pool.length;
  const idx = (hashSeed(activeIndex, key) + activeIndex * 3) % n;
  const prevIdx = (hashSeed(Math.max(0, activeIndex - 1), 'prev') + Math.max(0, activeIndex - 1) * 3) % n;
  return pool[idx === prevIdx ? (idx + 1) % n : idx];
}

export interface TransitionFrame {
  transform: string;
  blur: number;
  opacity: number;
}

/**
 * Evaluates silky GPU transform + optical blur + opacity across all 28 transitions.
 */
export function evaluateCinematicTransition(
  id: CinematicTransitionId,
  isOutgoing: boolean,
  progress: number,
  amp: number,
): TransitionFrame {
  const p = Math.max(0, Math.min(1, progress));

  if (isOutgoing) {
    const e = easeInOutSine(p);
    const opacity = Math.max(0, 1 - e * 1.15);
    const baseBlur = e * 15;

    switch (id) {
      case 'whip-left':
        return { transform: `translate3d(${(-e * 230 * amp).toFixed(1)}px, 0, 0) scaleX(${(1 + e * 0.22).toFixed(3)})`, blur: e * 18, opacity };
      case 'whip-right':
        return { transform: `translate3d(${(e * 230 * amp).toFixed(1)}px, 0, 0) scaleX(${(1 + e * 0.22).toFixed(3)})`, blur: e * 18, opacity };
      case 'zoom-through':
        return { transform: `translate3d(0, 0, ${(e * 220 * amp).toFixed(1)}px) scale(${(1 + e * 0.44 * amp).toFixed(3)})`, blur: e * 18, opacity };
      case 'zoom-pull':
        return { transform: `translate3d(0, 0, ${(-e * 190 * amp).toFixed(1)}px) scale(${(1 - e * 0.32 * amp).toFixed(3)})`, blur: e * 14, opacity };
      case 'crane-lift':
        return { transform: `translate3d(0, ${(-e * 115 * amp).toFixed(1)}px, 0) scale(${(1 - e * 0.08).toFixed(3)})`, blur: baseBlur, opacity };
      case 'crane-drop':
        return { transform: `translate3d(0, ${(e * 115 * amp).toFixed(1)}px, 0) scale(${(1 - e * 0.08).toFixed(3)})`, blur: baseBlur, opacity };
      case 'roll-cw':
        return { transform: `translate3d(0, 0, ${(-e * 85).toFixed(1)}px) rotate(${(e * 10 * amp).toFixed(2)}deg) scale(${(1 - e * 0.14).toFixed(3)})`, blur: baseBlur, opacity };
      case 'roll-ccw':
        return { transform: `translate3d(0, 0, ${(-e * 85).toFixed(1)}px) rotate(${(-e * 10 * amp).toFixed(2)}deg) scale(${(1 - e * 0.14).toFixed(3)})`, blur: baseBlur, opacity };
      case 'diagonal-slash-tr':
        return { transform: `translate3d(${(e * 165 * amp).toFixed(1)}px, ${(-e * 95 * amp).toFixed(1)}px, 0) rotate(${(e * 4).toFixed(1)}deg)`, blur: e * 17, opacity };
      case 'diagonal-slash-br':
        return { transform: `translate3d(${(e * 165 * amp).toFixed(1)}px, ${(e * 95 * amp).toFixed(1)}px, 0) rotate(${(-e * 4).toFixed(1)}deg)`, blur: e * 17, opacity };
      case 'tilt-3d-flip-x':
        return { transform: `perspective(960px) rotateX(${(e * 28 * amp).toFixed(2)}deg) translate3d(0, ${(-e * 42 * amp).toFixed(1)}px, ${(-e * 95).toFixed(1)}px)`, blur: e * 14, opacity };
      case 'tilt-3d-swing-y':
        return { transform: `perspective(960px) rotateY(${(-e * 26 * amp).toFixed(2)}deg) translate3d(${(-e * 75 * amp).toFixed(1)}px, 0, ${(-e * 90).toFixed(1)}px)`, blur: e * 14, opacity };
      case 'anamorphic-stretch':
        return { transform: `scaleX(${(1 + e * 0.42 * amp).toFixed(3)}) scaleY(${(1 - e * 0.22 * amp).toFixed(3)})`, blur: e * 16, opacity };
      case 'bokeh-bloom-dissolve':
        return { transform: `scale(${(1 + e * 0.18 * amp).toFixed(3)})`, blur: e * 22, opacity };
      case 'vertigo-dolly-zoom':
        return { transform: `perspective(680px) translate3d(0, 0, ${(e * 180 * amp).toFixed(1)}px) scale(${(1 - e * 0.24 * amp).toFixed(3)})`, blur: e * 15, opacity };
      case 'cathedral-pullback':
        return { transform: `perspective(1100px) translate3d(0, ${(-e * 28 * amp).toFixed(1)}px, ${(-e * 280 * amp).toFixed(1)}px) scale(${(1 - e * 0.36 * amp).toFixed(3)})`, blur: e * 13, opacity };
      case 'prism-split-refract':
        return { transform: `skewX(${(e * 11 * amp).toFixed(2)}deg) scaleX(${(1 + e * 0.22 * amp).toFixed(3)}) translate3d(${(e * 60 * amp).toFixed(1)}px, 0, 0)`, blur: e * 17, opacity };
      case 'horizon-curtain-up':
        return { transform: `translate3d(0, ${(-e * 78 * amp).toFixed(1)}px, 0) scaleY(${(1 - e * 0.32 * amp).toFixed(3)})`, blur: e * 14, opacity };
      case 'horizon-curtain-down':
        return { transform: `translate3d(0, ${(e * 78 * amp).toFixed(1)}px, 0) scaleY(${(1 - e * 0.32 * amp).toFixed(3)})`, blur: e * 14, opacity };
      case 'orbital-yaw-left':
        return { transform: `perspective(1000px) rotateY(${(e * 32 * amp).toFixed(2)}deg) translate3d(${(-e * 110 * amp).toFixed(1)}px, 0, ${(-e * 120).toFixed(1)}px)`, blur: e * 15, opacity };
      case 'orbital-yaw-right':
        return { transform: `perspective(1000px) rotateY(${(-e * 32 * amp).toFixed(2)}deg) translate3d(${(e * 110 * amp).toFixed(1)}px, 0, ${(-e * 120).toFixed(1)}px)`, blur: e * 15, opacity };
      case 'whisper-mist-evaporate':
        return { transform: `translate3d(0, ${(-e * 34 * amp).toFixed(1)}px, 0) scale(${(1 + e * 0.26 * amp).toFixed(3)})`, blur: e * 24, opacity: Math.max(0, 1 - e * 1.25) };
      case 'silk-breath-dissolve':
        return { transform: `scale(${(1 + e * 0.08 * amp).toFixed(3)})`, blur: e * 16, opacity: Math.max(0, 1 - e * 1.1) };
      case 'moonlight-drift-up':
        return { transform: `translate3d(0, ${(-e * 48 * amp).toFixed(1)}px, 0) scale(${(1 - e * 0.05).toFixed(3)})`, blur: e * 14, opacity };
      case 'velvet-focus-pull':
        return { transform: `translate3d(0, 0, ${(-e * 70 * amp).toFixed(1)}px) scale(${(1 - e * 0.1 * amp).toFixed(3)})`, blur: e * 20, opacity };
      case 'pendulum-glide-left':
        return { transform: `translate3d(${(-e * 95 * amp).toFixed(1)}px, ${(Math.sin(e * Math.PI) * 16).toFixed(1)}px, 0) rotate(${(-e * 3.5).toFixed(1)}deg)`, blur: e * 12, opacity };
      case 'pendulum-glide-right':
        return { transform: `translate3d(${(e * 95 * amp).toFixed(1)}px, ${(Math.sin(e * Math.PI) * 16).toFixed(1)}px, 0) rotate(${(e * 3.5).toFixed(1)}deg)`, blur: e * 12, opacity };
      case 'horizon-float-out':
        return { transform: `translate3d(0, ${(e * 26 * amp).toFixed(1)}px, ${(-e * 120).toFixed(1)}px) scale(${(1 - e * 0.16 * amp).toFixed(3)})`, blur: e * 15, opacity };
    }
  } else {
    const e = easeOutQuint(p);
    const rem = 1 - e;
    const opacity = Math.max(0.05, Math.min(1, e * 1.25));
    const baseBlur = rem * 11;

    switch (id) {
      case 'whip-left':
        return { transform: `translate3d(${(rem * 200 * amp).toFixed(1)}px, 0, 0) scaleX(${(1 + rem * 0.2).toFixed(3)})`, blur: rem * 14, opacity };
      case 'whip-right':
        return { transform: `translate3d(${(-rem * 200 * amp).toFixed(1)}px, 0, 0) scaleX(${(1 + rem * 0.2).toFixed(3)})`, blur: rem * 14, opacity };
      case 'zoom-through':
        return { transform: `translate3d(0, 0, ${(-rem * 230 * amp).toFixed(1)}px) scale(${(1 - rem * 0.32 * amp).toFixed(3)})`, blur: rem * 13, opacity };
      case 'zoom-pull':
        return { transform: `translate3d(0, 0, ${(rem * 170 * amp).toFixed(1)}px) scale(${(1 + rem * 0.32 * amp).toFixed(3)})`, blur: rem * 12, opacity };
      case 'crane-lift':
        return { transform: `translate3d(0, ${(rem * 105 * amp).toFixed(1)}px, 0)`, blur: baseBlur, opacity };
      case 'crane-drop':
        return { transform: `translate3d(0, ${(-rem * 105 * amp).toFixed(1)}px, 0)`, blur: baseBlur, opacity };
      case 'roll-cw':
        return { transform: `rotate(${(-rem * 9 * amp).toFixed(2)}deg) scale(${(1 + rem * 0.14).toFixed(3)})`, blur: baseBlur, opacity };
      case 'roll-ccw':
        return { transform: `rotate(${(rem * 9 * amp).toFixed(2)}deg) scale(${(1 + rem * 0.14).toFixed(3)})`, blur: baseBlur, opacity };
      case 'diagonal-slash-tr':
        return { transform: `translate3d(${(-rem * 155 * amp).toFixed(1)}px, ${(rem * 90 * amp).toFixed(1)}px, 0) rotate(${(-rem * 3.5).toFixed(1)}deg)`, blur: rem * 13, opacity };
      case 'diagonal-slash-br':
        return { transform: `translate3d(${(-rem * 155 * amp).toFixed(1)}px, ${(-rem * 90 * amp).toFixed(1)}px, 0) rotate(${(rem * 3.5).toFixed(1)}deg)`, blur: rem * 13, opacity };
      case 'tilt-3d-flip-x':
        return { transform: `perspective(960px) rotateX(${(-rem * 26 * amp).toFixed(2)}deg) translate3d(0, ${(rem * 42 * amp).toFixed(1)}px, ${(-rem * 80).toFixed(1)}px)`, blur: rem * 12, opacity };
      case 'tilt-3d-swing-y':
        return { transform: `perspective(960px) rotateY(${(rem * 24 * amp).toFixed(2)}deg) translate3d(${(rem * 72 * amp).toFixed(1)}px, 0, ${(-rem * 75).toFixed(1)}px)`, blur: rem * 12, opacity };
      case 'anamorphic-stretch':
        return { transform: `scaleX(${(1 + rem * 0.36 * amp).toFixed(3)}) scaleY(${(1 - rem * 0.18 * amp).toFixed(3)})`, blur: rem * 14, opacity };
      case 'bokeh-bloom-dissolve':
        return { transform: `scale(${(1 - rem * 0.12 * amp).toFixed(3)})`, blur: rem * 18, opacity };
      case 'vertigo-dolly-zoom':
        return { transform: `perspective(680px) translate3d(0, 0, ${(-rem * 170 * amp).toFixed(1)}px) scale(${(1 + rem * 0.24 * amp).toFixed(3)})`, blur: rem * 13, opacity };
      case 'cathedral-pullback':
        return { transform: `perspective(1100px) translate3d(0, ${(rem * 24 * amp).toFixed(1)}px, ${(-rem * 250 * amp).toFixed(1)}px) scale(${(1 - rem * 0.3 * amp).toFixed(3)})`, blur: rem * 11, opacity };
      case 'prism-split-refract':
        return { transform: `skewX(${(-rem * 10 * amp).toFixed(2)}deg) scaleX(${(1 + rem * 0.2 * amp).toFixed(3)}) translate3d(${(-rem * 55 * amp).toFixed(1)}px, 0, 0)`, blur: rem * 14, opacity };
      case 'horizon-curtain-up':
        return { transform: `translate3d(0, ${(rem * 68 * amp).toFixed(1)}px, 0) scaleY(${(1 - rem * 0.26 * amp).toFixed(3)})`, blur: rem * 11, opacity };
      case 'horizon-curtain-down':
        return { transform: `translate3d(0, ${(-rem * 68 * amp).toFixed(1)}px, 0) scaleY(${(1 - rem * 0.26 * amp).toFixed(3)})`, blur: rem * 11, opacity };
      case 'orbital-yaw-left':
        return { transform: `perspective(1000px) rotateY(${(-rem * 30 * amp).toFixed(2)}deg) translate3d(${(rem * 105 * amp).toFixed(1)}px, 0, ${(-rem * 110).toFixed(1)}px)`, blur: rem * 12, opacity };
      case 'orbital-yaw-right':
        return { transform: `perspective(1000px) rotateY(${(rem * 30 * amp).toFixed(2)}deg) translate3d(${(-rem * 105 * amp).toFixed(1)}px, 0, ${(-rem * 110).toFixed(1)}px)`, blur: rem * 12, opacity };
      case 'whisper-mist-evaporate':
        return { transform: `translate3d(0, ${(rem * 28 * amp).toFixed(1)}px, 0) scale(${(1 - rem * 0.14 * amp).toFixed(3)})`, blur: rem * 19, opacity };
      case 'silk-breath-dissolve':
        return { transform: `scale(${(1 - rem * 0.06 * amp).toFixed(3)})`, blur: rem * 13, opacity };
      case 'moonlight-drift-up':
        return { transform: `translate3d(0, ${(rem * 44 * amp).toFixed(1)}px, 0)`, blur: rem * 11, opacity };
      case 'velvet-focus-pull':
        return { transform: `translate3d(0, 0, ${(rem * 58 * amp).toFixed(1)}px) scale(${(1 + rem * 0.08 * amp).toFixed(3)})`, blur: rem * 16, opacity };
      case 'pendulum-glide-left':
        return { transform: `translate3d(${(rem * 88 * amp).toFixed(1)}px, ${(Math.sin(rem * Math.PI) * 14).toFixed(1)}px, 0) rotate(${(rem * 3).toFixed(1)}deg)`, blur: rem * 10, opacity };
      case 'pendulum-glide-right':
        return { transform: `translate3d(${(-rem * 88 * amp).toFixed(1)}px, ${(Math.sin(rem * Math.PI) * 14).toFixed(1)}px, 0) rotate(${(-rem * 3).toFixed(1)}deg)`, blur: rem * 10, opacity };
      case 'horizon-float-out':
        return { transform: `translate3d(0, ${(-rem * 24 * amp).toFixed(1)}px, ${(-rem * 100).toFixed(1)}px) scale(${(1 - rem * 0.12 * amp).toFixed(3)})`, blur: rem * 12, opacity };
    }
  }
}
