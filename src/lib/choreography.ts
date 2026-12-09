import { LyricLine, TempoProfile } from '../types';

export type LayoutArchetype =
  | 'hero-center'
  | 'diagonal-cascade'
  | 'split-emphasis'
  | 'stacked-oppose'
  | 'orbital-3d'
  | 'staircase-editorial'
  | 'wide-bloom'
  | 'spotlight-focus'
  | 'horizon-split'
  | 'dramatic-vertical'
  | 'fluid-wave-sine'
  | 'elastic-accordion'
  | 'spiral-drift'
  | 'pendulum-sway'
  | 'magnetic-gather'
  | 'crescendo-expand';

export type CameraTrajectory =
  | 'dolly-in'
  | 'dolly-out'
  | 'orbital-float'
  | 'pan-right'
  | 'pan-left'
  | 'crane-rise'
  | 'crane-descend'
  | 'tilt-sweep'
  | 'pendulum-arc'
  | 'figure-eight'
  | 'whip-zoom-punch'
  | 'spiral-zoom-in'
  | 'spiral-pull-out'
  | 'handheld-breathe'
  | 'dutch-drift-left'
  | 'dutch-drift-right'
  | 'orbit-arc-over'
  | 'anamorphic-glide'
  | 'cathedral-wide-pull'
  | 'low-angle-heroic'
  | 'high-angle-survey'
  | 'vertigo-counter-zoom'
  | 'telephoto-distant-drift'
  | 'horizon-skim-low'
  | 'satellite-wide-orbit'
  | 'monolith-tilt-up';

export interface LineChoreography {
  seed: number;
  layout: LayoutArchetype;
  camera: CameraTrajectory;
  heroWordIndex: number;
  tiltDeg: number;
  italicStyle: boolean;
  uppercasePreference: boolean;
  enterDirection: { x: number; y: number };
  cameraTransform: {
    tx: number;
    ty: number;
    tz: number;
    scale: number;
    rx: number;
    ry: number;
    rz: number;
  };
  envelope: number;
  trackingBoost: number;
}

const LAYOUT_POOL: LayoutArchetype[] = [
  'hero-center',
  'diagonal-cascade',
  'split-emphasis',
  'stacked-oppose',
  'orbital-3d',
  'staircase-editorial',
  'wide-bloom',
  'spotlight-focus',
  'horizon-split',
  'dramatic-vertical',
  'fluid-wave-sine',
  'elastic-accordion',
  'spiral-drift',
  'pendulum-sway',
  'magnetic-gather',
  'crescendo-expand',
];

const CAMERA_POOL: CameraTrajectory[] = [
  'dolly-in',
  'dolly-out',
  'orbital-float',
  'pan-right',
  'pan-left',
  'crane-rise',
  'crane-descend',
  'tilt-sweep',
  'pendulum-arc',
  'figure-eight',
  'whip-zoom-punch',
  'spiral-zoom-in',
  'spiral-pull-out',
  'handheld-breathe',
  'dutch-drift-left',
  'dutch-drift-right',
  'orbit-arc-over',
  'anamorphic-glide',
  'cathedral-wide-pull',
  'low-angle-heroic',
  'high-angle-survey',
  'vertigo-counter-zoom',
  'telephoto-distant-drift',
  'horizon-skim-low',
  'satellite-wide-orbit',
  'monolith-tilt-up',
];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

/**
 * Turkish-aware uppercase helper: uses tr-TR casing (i -> İ) when the line
 * contains Turkish diacritics, otherwise standard English uppercase (i -> I).
 */
export function smartUpper(word: string, lineContext = word): string {
  if (/[çğıİöşüÇĞÖŞÜ]/.test(lineContext)) {
    return word.toLocaleUpperCase('tr-TR');
  }
  return word.toUpperCase();
}

export function smartLower(word: string, lineContext = word): string {
  if (/[çğıİöşüÇĞÖŞÜ]/.test(lineContext)) {
    return word.toLocaleLowerCase('tr-TR');
  }
  return word.toLowerCase();
}

/** Smooth cubic ease-out */
export function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

/** Smooth quintic ease-out for silky After Effects deceleration */
export function easeOutQuint(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 5);
}

/** Silky ease-in-out sine */
export function easeInOutSine(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return -(Math.cos(Math.PI * c) - 1) / 2;
}

/**
 * Generates an endless-feeling, deterministic-per-line procedural motion choreography
 * across 16 layout archetypes and 10 smooth camera trajectories, scaling dynamically
 * with live song tempo and rock-drop crescendos.
 */
export function computeLineChoreography(
  line: LyricLine | null,
  activeIndex: number,
  lineProgress: number,
  progressMs: number,
  beatEnergy: number,
  tempo: TempoProfile,
  motionIntensity: number,
  preferredHeroIdx?: number,
): LineChoreography {
  const text = line?.text ?? 'lyra';
  const words = line?.words ?? [];
  const wordCount = words.length;

  const baseSeed = hashString(`${activeIndex}:${text}`);
  const prevSeed = hashString(`${Math.max(0, activeIndex - 1)}:prev`);

  const eligibleLayouts: LayoutArchetype[] =
    wordCount <= 2
      ? ['hero-center', 'wide-bloom', 'orbital-3d', 'spotlight-focus', 'crescendo-expand', 'elastic-accordion']
      : wordCount <= 4
        ? [
            'hero-center',
            'diagonal-cascade',
            'split-emphasis',
            'orbital-3d',
            'wide-bloom',
            'spotlight-focus',
            'horizon-split',
            'fluid-wave-sine',
            'magnetic-gather',
            'pendulum-sway',
            'crescendo-expand',
          ]
        : LAYOUT_POOL;

  let layoutIdx = (baseSeed + activeIndex * 3) % eligibleLayouts.length;
  const prevLayoutIdx = (prevSeed + Math.max(0, activeIndex - 1) * 3) % eligibleLayouts.length;
  if (layoutIdx === prevLayoutIdx && eligibleLayouts.length > 1) {
    layoutIdx = (layoutIdx + 1) % eligibleLayouts.length;
  }
  const layout = eligibleLayouts[layoutIdx];

  let camIdx = ((baseSeed >>> 4) + activeIndex * 5) % CAMERA_POOL.length;
  const prevCamIdx = ((prevSeed >>> 4) + Math.max(0, activeIndex - 1) * 5) % CAMERA_POOL.length;
  if (camIdx === prevCamIdx) {
    camIdx = (camIdx + 2) % CAMERA_POOL.length;
  }
  // Favor punchy zoom trajectory during rock drops
  const camera = tempo.phase === 'drop' && activeIndex % 2 === 0 ? 'whip-zoom-punch' : CAMERA_POOL[camIdx];

  let heroWordIndex = 0;
  if (typeof preferredHeroIdx === 'number' && preferredHeroIdx >= 0 && preferredHeroIdx < wordCount) {
    heroWordIndex = preferredHeroIdx;
  } else if (wordCount > 0) {
    let bestScore = -1;
    words.forEach((w, idx) => {
      if (w.isBacking) return;
      const len = w.text.replace(/[^a-zA-Z0-9\u00C0-\u024FçğıöşüÇĞİÖŞÜ]/g, '').length;
      const score = (w.isConnector ? 0.3 : 1) * len + (idx === wordCount - 1 ? 1.2 : 0);
      if (score > bestScore) {
        bestScore = score;
        heroWordIndex = idx;
      }
    });
  }

  const p = Math.max(0, Math.min(1, lineProgress));
  const sec = progressMs / 1000;
  const amp = motionIntensity * tempo.driftScale * (1 + tempo.surge * 0.25);

  const enterT = easeOutQuint(p / Math.max(0.09, tempo.attackWindow));
  const exitT = p > 0.92 ? 1 - easeInOutSine((p - 0.92) / 0.08) : 1;
  const envelope = Math.max(0.08, Math.min(1, enterT * exitT));

  // Silky Lissajous handheld float
  const floatFreq = 0.58 * tempo.motionSpeed;
  const floatX = Math.sin(sec * floatFreq + (baseSeed % 7)) * 11 * amp;
  const floatY = Math.cos(sec * floatFreq * 0.78 + (baseSeed % 5)) * 8 * amp;
  const floatRz = Math.sin(sec * floatFreq * 0.62) * 1.5 * amp;

  const beatPush = beatEnergy * (0.034 + tempo.surge * 0.025) * amp;
  const smoothP = easeInOutSine(p);

  let tx = floatX;
  let ty = floatY;
  let tz = 0;
  let scale = 1 + beatPush;
  let rx = Math.sin(sec * floatFreq * 0.7) * 3.5 * amp;
  let ry = Math.cos(sec * floatFreq * 0.55) * 4.8 * amp;
  let rz = floatRz;

  switch (camera) {
    case 'dolly-in':
      scale += (-0.06 + smoothP * 0.15) * amp;
      tz += (-24 + smoothP * 62) * amp;
      break;
    case 'dolly-out':
      scale += (0.11 - smoothP * 0.15) * amp;
      tz += (44 - smoothP * 64) * amp;
      break;
    case 'orbital-float':
      rx += (-6 + smoothP * 12) * amp;
      ry += (9 - smoothP * 18) * amp;
      rz += (-3 + smoothP * 6) * amp;
      break;
    case 'pan-right':
      tx += (-32 + smoothP * 64) * amp;
      ry += (-5.5 + smoothP * 11) * amp;
      break;
    case 'pan-left':
      tx += (32 - smoothP * 64) * amp;
      ry += (5.5 - smoothP * 11) * amp;
      break;
    case 'crane-rise':
      ty += (26 - smoothP * 52) * amp;
      rx += (5.5 - smoothP * 11) * amp;
      break;
    case 'crane-descend':
      ty += (-26 + smoothP * 52) * amp;
      rx += (-5.5 + smoothP * 11) * amp;
      break;
    case 'tilt-sweep':
      rz += (-4.6 + smoothP * 9.2) * amp;
      scale += (-0.03 + smoothP * 0.1) * amp;
      break;
    case 'pendulum-arc':
      tx += Math.sin(smoothP * Math.PI - Math.PI / 2) * 30 * amp;
      ty += -Math.sin(smoothP * Math.PI) * 16 * amp;
      rz += Math.cos(smoothP * Math.PI) * 3.6 * amp;
      break;
    case 'figure-eight':
      tx += Math.sin(smoothP * Math.PI * 2) * 24 * amp;
      ty += Math.sin(smoothP * Math.PI * 4) * 11 * amp;
      ry += Math.cos(smoothP * Math.PI * 2) * 6.5 * amp;
      break;
    case 'whip-zoom-punch':
      scale += ((1 - enterT) * 0.18 + smoothP * 0.1) * amp;
      tz += ((1 - enterT) * -45 + smoothP * 55) * amp;
      rz += Math.sin(smoothP * Math.PI) * 3.2 * amp;
      break;
    case 'spiral-zoom-in':
      scale += (-0.07 + smoothP * 0.17) * amp;
      tz += (-32 + smoothP * 76) * amp;
      rz += (-4.5 + smoothP * 9.0) * amp;
      break;
    case 'spiral-pull-out':
      scale += (0.12 - smoothP * 0.16) * amp;
      tz += (48 - smoothP * 74) * amp;
      rz += (4.5 - smoothP * 9.0) * amp;
      break;
    case 'handheld-breathe':
      tx += Math.sin(sec * 1.45 * tempo.motionSpeed) * 14 * amp;
      ty += Math.cos(sec * 1.05 * tempo.motionSpeed) * 11 * amp;
      scale += Math.sin(smoothP * Math.PI) * 0.07 * amp;
      rz += Math.sin(sec * 0.9 * tempo.motionSpeed) * 2.2 * amp;
      break;
    case 'dutch-drift-left':
      tx += (34 - smoothP * 68) * amp;
      ty += (-14 + smoothP * 28) * amp;
      rz += (-4.8 + smoothP * 2.2) * amp;
      break;
    case 'dutch-drift-right':
      tx += (-34 + smoothP * 68) * amp;
      ty += (14 - smoothP * 28) * amp;
      rz += (4.8 - smoothP * 2.2) * amp;
      break;
    case 'orbit-arc-over':
      ty += Math.sin(smoothP * Math.PI) * -22 * amp;
      tz += Math.sin(smoothP * Math.PI) * 48 * amp;
      rx += (-8 + smoothP * 16) * amp;
      ry += (-6 + smoothP * 12) * amp;
      break;
    case 'anamorphic-glide':
      tx += (-38 + smoothP * 76) * amp;
      scale += (0.04 + Math.sin(smoothP * Math.PI) * 0.06) * amp;
      ry += (7 - smoothP * 14) * amp;
      break;
    case 'cathedral-wide-pull':
      scale += (-0.14 - smoothP * 0.08) * amp;
      tz += (-85 - smoothP * 90) * amp;
      rx += (8 - smoothP * 4) * amp;
      break;
    case 'low-angle-heroic':
      ty += (18 - smoothP * 24) * amp;
      rx += (12 - smoothP * 6) * amp;
      scale += (0.04 + smoothP * 0.09) * amp;
      break;
    case 'high-angle-survey':
      ty += (-22 + smoothP * 30) * amp;
      rx += (-13 + smoothP * 7) * amp;
      tz += (-45 + smoothP * 35) * amp;
      break;
    case 'vertigo-counter-zoom':
      tz += (-90 + smoothP * 180) * amp;
      scale += (0.09 - smoothP * 0.16) * amp;
      break;
    case 'telephoto-distant-drift':
      scale += (-0.16 + smoothP * 0.06) * amp;
      tz += (-110 + smoothP * 40) * amp;
      tx += (-22 + smoothP * 44) * amp;
      break;
    case 'horizon-skim-low':
      ty += (24 - smoothP * 12) * amp;
      tx += (-42 + smoothP * 84) * amp;
      rx += (7 * amp);
      break;
    case 'satellite-wide-orbit':
      scale += (-0.12 + Math.sin(smoothP * Math.PI) * 0.05) * amp;
      ry += (-14 + smoothP * 28) * amp;
      rz += (-4 + smoothP * 8) * amp;
      tz += (-70 * amp);
      break;
    case 'monolith-tilt-up':
      ty += (32 - smoothP * 64) * amp;
      rx += (14 - smoothP * 18) * amp;
      scale += (-0.08 + smoothP * 0.12) * amp;
      break;
  }

  const dirAngle = ((baseSeed % 360) * Math.PI) / 180;
  const enterDirection = { x: Math.cos(dirAngle), y: Math.sin(dirAngle) };
  const arrivalResidual = 1 - enterT;
  tx += enterDirection.x * 38 * arrivalResidual * amp;
  ty += enterDirection.y * 26 * arrivalResidual * amp;

  const tiltDeg = (((baseSeed % 9) - 4) * 0.85) * Math.min(1.25, amp);
  const trackingBoost =
    layout === 'wide-bloom' || layout === 'crescendo-expand'
      ? (-0.03 + smoothP * 0.17) * amp
      : layout === 'elastic-accordion'
        ? Math.sin(smoothP * Math.PI) * 0.12 * amp
        : smoothP * 0.04 * amp;

  return {
    seed: baseSeed,
    layout,
    camera,
    heroWordIndex,
    tiltDeg,
    italicStyle: (baseSeed % 5) === 0,
    uppercasePreference: (baseSeed % 3) !== 0,
    enterDirection,
    cameraTransform: { tx, ty, tz, scale, rx, ry, rz },
    envelope,
    trackingBoost,
  };
}

export interface WordPlacement {
  xOffset: number;
  yOffset: number;
  zOffset: number;
  scale: number;
  rotate: number;
  opacity: number;
  blur: number;
  isHero: boolean;
  isVertical: boolean;
}

/**
 * Computes individual per-word animated placement across 16 fluid kinetic archetypes.
 */
export function computeWordMotion(
  wordIdx: number,
  wordCount: number,
  startRatio: number,
  endRatio: number,
  isConnector: boolean,
  lineProgress: number,
  choreo: LineChoreography,
  tempo: TempoProfile,
  motionIntensity: number,
): WordPlacement {
  const isHero = wordIdx === choreo.heroWordIndex;
  const norm = wordCount <= 1 ? 0 : (wordIdx / (wordCount - 1)) * 2 - 1;

  const onset = startRatio * 0.76;
  const revealWindow =
    tempo.phase === 'drop'
      ? 0.13
      : tempo.vibe === 'hype'
        ? 0.16
        : tempo.vibe === 'slow'
          ? 0.28
          : 0.2;
  const rawT = (lineProgress - onset) / revealWindow;
  const t = easeOutQuint(rawT);

  const isActiveWord = lineProgress >= startRatio - 0.03 && lineProgress <= endRatio + 0.08;
  const activeBoost = isActiveWord ? (0.07 + tempo.surge * 0.04) * motionIntensity : 0;

  let xOffset = 0;
  let yOffset = 0;
  let zOffset = isHero ? 28 : 0;
  let scale = (isHero ? 1.15 : 0.96) + activeBoost;
  let rotate = 0;
  let isVertical = false;

  const residual = 1 - t;
  const amp = motionIntensity * (1 + tempo.surge * 0.2);

  switch (choreo.layout) {
    case 'diagonal-cascade':
      xOffset = norm * 32 * amp + residual * -44 * amp;
      yOffset = norm * 28 * amp + residual * 36 * amp;
      rotate = -2.2 + norm * 2;
      break;
    case 'split-emphasis':
      scale = isHero ? 1.38 + activeBoost : 0.78;
      yOffset = (isHero ? 10 : -12) + residual * (isHero ? 46 : -28) * amp;
      xOffset = residual * (wordIdx % 2 === 0 ? -36 : 36) * amp;
      break;
    case 'stacked-oppose':
      xOffset = residual * (wordIdx % 2 === 0 ? -68 : 68) * amp;
      yOffset = residual * 14 * amp;
      break;
    case 'orbital-3d':
      isVertical = isConnector && wordCount > 2;
      rotate = isVertical ? -90 : Math.sin(choreo.seed + wordIdx * 2.1) * 5 * amp;
      scale = isVertical ? 0.58 : isHero ? 1.3 : 0.92 + activeBoost;
      yOffset = Math.cos(choreo.seed + wordIdx * 1.9) * 24 * amp + residual * 30 * amp;
      zOffset = isHero ? 56 : Math.sin(choreo.seed + wordIdx) * 32;
      break;
    case 'staircase-editorial':
      yOffset = (wordIdx - (wordCount - 1) / 2) * 11 * amp + residual * 40 * amp;
      xOffset = residual * -28 * amp;
      break;
    case 'wide-bloom':
      scale = 1.18 - t * 0.16 + activeBoost;
      xOffset = norm * 24 * t * amp;
      yOffset = residual * 20 * amp;
      break;
    case 'spotlight-focus':
      scale = isActiveWord ? 1.22 + 0.06 * amp : 0.88;
      zOffset = isActiveWord ? 52 : -28;
      yOffset = residual * 30 * amp;
      break;
    case 'horizon-split':
      xOffset = (norm < 0 ? -18 : 18) * amp + residual * (norm < 0 ? -56 : 56) * amp;
      yOffset = (norm < 0 ? -8 : 8) * amp;
      break;
    case 'dramatic-vertical':
      scale = isHero ? 1.28 + activeBoost : 0.9;
      yOffset = residual * 58 * amp;
      break;
    case 'fluid-wave-sine':
      yOffset = Math.sin(lineProgress * Math.PI * 2 + wordIdx * 0.95) * 14 * amp + residual * 26 * amp;
      rotate = Math.cos(lineProgress * Math.PI * 2 + wordIdx * 0.95) * 3.2 * amp;
      break;
    case 'elastic-accordion':
      xOffset = norm * Math.sin(t * Math.PI) * 28 * amp + residual * norm * -40 * amp;
      scale = (isHero ? 1.18 : 0.95) + Math.sin(t * Math.PI) * 0.08 + activeBoost;
      break;
    case 'spiral-drift':
      xOffset = Math.cos(wordIdx * 1.3 + lineProgress * 2.2) * 12 * amp + residual * -38 * amp;
      yOffset = Math.sin(wordIdx * 1.3 + lineProgress * 2.2) * 14 * amp + residual * 32 * amp;
      rotate = (1 - t) * (wordIdx % 2 === 0 ? -9 : 9);
      break;
    case 'pendulum-sway':
      rotate = Math.sin(lineProgress * Math.PI * 1.6 + wordIdx * 0.5) * 4.5 * amp;
      yOffset = residual * -36 * amp;
      break;
    case 'magnetic-gather':
      xOffset = norm * residual * 95 * amp;
      yOffset = (wordIdx % 2 === 0 ? -1 : 1) * residual * 44 * amp;
      scale = 0.78 + t * 0.24 + activeBoost;
      break;
    case 'crescendo-expand':
      scale = (0.82 + lineProgress * 0.32) * (isHero ? 1.14 : 1) + activeBoost;
      zOffset = lineProgress * 46 * amp;
      yOffset = residual * 24 * amp;
      break;
    case 'hero-center':
    default:
      yOffset = residual * 34 * amp;
      scale = (1.16 - t * 0.14) * (isHero ? 1.08 : 1) + activeBoost;
      break;
  }

  const blur =
    rawT < 0
      ? 10
      : residual * 11 +
        (choreo.layout === 'spotlight-focus' && !isActiveWord && rawT > 0.35 ? 2.4 : 0);

  const opacity =
    rawT <= 0
      ? 0.04
      : Math.min(1, 0.12 + t * 0.88) *
        (choreo.layout === 'spotlight-focus' && !isActiveWord ? 0.52 : 1);

  return {
    xOffset,
    yOffset,
    zOffset,
    scale,
    rotate,
    opacity,
    blur,
    isHero,
    isVertical,
  };
}
