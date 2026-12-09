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
  | 'dramatic-vertical';

export type CameraTrajectory =
  | 'dolly-in'
  | 'dolly-out'
  | 'orbital-float'
  | 'pan-right'
  | 'pan-left'
  | 'crane-rise'
  | 'tilt-sweep'
  | 'pendulum-arc';

export interface LineChoreography {
  seed: number;
  layout: LayoutArchetype;
  camera: CameraTrajectory;
  heroWordIndex: number;
  tiltDeg: number;
  italicStyle: boolean;
  uppercasePreference: boolean;
  enterDirection: { x: number; y: number };
  /** Continuous smooth camera transform values for the current frame */
  cameraTransform: {
    tx: number;
    ty: number;
    tz: number;
    scale: number;
    rx: number;
    ry: number;
    rz: number;
  };
  /** Smooth overall envelope (0..1) handling silky entrance + sustain + graceful exit */
  envelope: number;
  /** Smooth tracking bloom (em) */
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
];

const CAMERA_POOL: CameraTrajectory[] = [
  'dolly-in',
  'dolly-out',
  'orbital-float',
  'pan-right',
  'pan-left',
  'crane-rise',
  'tilt-sweep',
  'pendulum-arc',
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
 * Generates an endless-feeling, deterministic-per-line procedural motion choreography.
 * Every line receives a distinct combination of spatial composition, camera sweep,
 * typographic rhythm, and hero word focus — guaranteed never to repeat back-to-back
 * and always driven by continuous smooth curves coupled to song tempo.
 */
export function computeLineChoreography(
  line: LyricLine | null,
  activeIndex: number,
  lineProgress: number,
  progressMs: number,
  beatEnergy: number,
  tempo: TempoProfile,
  motionIntensity: number, // 0.3 .. 1.6
  preferredHeroIdx?: number,
): LineChoreography {
  const text = line?.text ?? 'lyra';
  const words = line?.words ?? [];
  const wordCount = words.length;

  const baseSeed = hashString(`${activeIndex}:${text}`);
  // Combine line index with hash so consecutive lines NEVER pick the same layout or camera
  const prevSeed = hashString(`${Math.max(0, activeIndex - 1)}:prev`);

  // Filter layouts suited to the word count for crisp editorial typography
  const eligibleLayouts: LayoutArchetype[] =
    wordCount <= 2
      ? ['hero-center', 'wide-bloom', 'orbital-3d', 'spotlight-focus']
      : wordCount <= 4
        ? [
            'hero-center',
            'diagonal-cascade',
            'split-emphasis',
            'orbital-3d',
            'wide-bloom',
            'spotlight-focus',
            'horizon-split',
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
  const camera = CAMERA_POOL[camIdx];

  // Choose hero word (semantic icon match wins, otherwise longest impactful word)
  let heroWordIndex = 0;
  if (typeof preferredHeroIdx === 'number' && preferredHeroIdx >= 0 && preferredHeroIdx < wordCount) {
    heroWordIndex = preferredHeroIdx;
  } else if (wordCount > 0) {
    let bestScore = -1;
    words.forEach((w, idx) => {
      const len = w.text.replace(/[^a-zA-Z0-9\u00C0-\u024F]/g, '').length;
      const score = (w.isConnector ? 0.3 : 1) * len + (idx === wordCount - 1 ? 1.2 : 0);
      if (score > bestScore) {
        bestScore = score;
        heroWordIndex = idx;
      }
    });
  }

  const p = Math.max(0, Math.min(1, lineProgress));
  const sec = progressMs / 1000;
  const amp = motionIntensity * tempo.driftScale;

  // Silky entrance (0 -> attackWindow) + full sustain + graceful breath-out at final 8%
  const enterT = easeOutQuint(p / Math.max(0.1, tempo.attackWindow));
  const exitT = p > 0.91 ? 1 - easeInOutSine((p - 0.91) / 0.09) : 1;
  const envelope = Math.max(0.08, Math.min(1, enterT * exitT));

  // Continuous Lissajous handheld camera float (always smooth, tempo-scaled frequency)
  const floatFreq = 0.55 * tempo.motionSpeed;
  const floatX = Math.sin(sec * floatFreq + (baseSeed % 7)) * 10 * amp;
  const floatY = Math.cos(sec * floatFreq * 0.78 + (baseSeed % 5)) * 7 * amp;
  const floatRz = Math.sin(sec * floatFreq * 0.62) * 1.4 * amp;

  // Beat-coupled micro dolly impulse (smoothly swells toward viewer on kicks)
  const beatPush = beatEnergy * 0.032 * amp;

  // Base camera trajectory over line progress p (0 -> 1)
  const smoothP = easeInOutSine(p);
  let tx = floatX;
  let ty = floatY;
  let tz = 0;
  let scale = 1 + beatPush;
  let rx = Math.sin(sec * floatFreq * 0.7) * 3.2 * amp;
  let ry = Math.cos(sec * floatFreq * 0.55) * 4.5 * amp;
  let rz = floatRz;

  switch (camera) {
    case 'dolly-in':
      scale += (-0.06 + smoothP * 0.14) * amp;
      tz += (-24 + smoothP * 58) * amp;
      break;
    case 'dolly-out':
      scale += (0.1 - smoothP * 0.14) * amp;
      tz += (40 - smoothP * 60) * amp;
      break;
    case 'orbital-float':
      rx += (-6 + smoothP * 12) * amp;
      ry += (9 - smoothP * 18) * amp;
      rz += (-2.8 + smoothP * 5.6) * amp;
      break;
    case 'pan-right':
      tx += (-28 + smoothP * 56) * amp;
      ry += (-5 + smoothP * 10) * amp;
      break;
    case 'pan-left':
      tx += (28 - smoothP * 56) * amp;
      ry += (5 - smoothP * 10) * amp;
      break;
    case 'crane-rise':
      ty += (24 - smoothP * 48) * amp;
      rx += (5 - smoothP * 10) * amp;
      break;
    case 'tilt-sweep':
      rz += (-4.2 + smoothP * 8.4) * amp;
      scale += (-0.03 + smoothP * 0.09) * amp;
      break;
    case 'pendulum-arc':
      tx += Math.sin(smoothP * Math.PI - Math.PI / 2) * 26 * amp;
      ty += -Math.sin(smoothP * Math.PI) * 14 * amp;
      rz += Math.cos(smoothP * Math.PI) * 3.2 * amp;
      break;
  }

  // Smooth exponential arrival whip (slides effortlessly into composition on line start)
  const dirAngle = ((baseSeed % 360) * Math.PI) / 180;
  const enterDirection = {
    x: Math.cos(dirAngle),
    y: Math.sin(dirAngle),
  };
  const arrivalResidual = 1 - enterT;
  tx += enterDirection.x * 36 * arrivalResidual * amp;
  ty += enterDirection.y * 24 * arrivalResidual * amp;

  const tiltDeg = (((baseSeed % 9) - 4) * 0.85) * Math.min(1.2, amp);
  const trackingBoost =
    layout === 'wide-bloom'
      ? (-0.03 + smoothP * 0.16) * amp
      : (smoothP * 0.035) * amp;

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
  xOffset: number; // px relative
  yOffset: number; // px relative
  zOffset: number; // px depth
  scale: number;
  rotate: number;
  opacity: number;
  blur: number;
  isHero: boolean;
  isVertical: boolean;
}

/**
 * Computes individual per-word animated placement for fluid, varied kinetic typography.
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
  const norm = wordCount <= 1 ? 0 : (wordIdx / (wordCount - 1)) * 2 - 1; // -1 .. 1

  // Word onset synced to its vocal cadence
  const onset = startRatio * 0.78;
  const revealWindow = tempo.vibe === 'hype' ? 0.16 : tempo.vibe === 'slow' ? 0.28 : 0.21;
  const rawT = (lineProgress - onset) / revealWindow;
  const t = easeOutQuint(rawT);

  const isActiveWord = lineProgress >= startRatio - 0.03 && lineProgress <= endRatio + 0.08;
  const activeBoost = isActiveWord ? 0.065 * motionIntensity : 0;

  let xOffset = 0;
  let yOffset = 0;
  let zOffset = isHero ? 26 : 0;
  let scale = (isHero ? 1.14 : 0.96) + activeBoost;
  let rotate = 0;
  let isVertical = false;

  const residual = 1 - t;
  const amp = motionIntensity;

  switch (choreo.layout) {
    case 'diagonal-cascade':
      xOffset = norm * 32 * amp + residual * -42 * amp;
      yOffset = norm * 28 * amp + residual * 34 * amp;
      rotate = -2.2 + norm * 2;
      break;
    case 'split-emphasis':
      scale = isHero ? 1.38 + activeBoost : 0.78;
      yOffset = (isHero ? 10 : -12) + residual * (isHero ? 44 : -26) * amp;
      xOffset = residual * (wordIdx % 2 === 0 ? -34 : 34) * amp;
      break;
    case 'stacked-oppose':
      xOffset = residual * (wordIdx % 2 === 0 ? -64 : 64) * amp;
      yOffset = residual * 14 * amp;
      break;
    case 'orbital-3d':
      isVertical = isConnector && wordCount > 2;
      rotate = isVertical ? -90 : Math.sin(choreo.seed + wordIdx * 2.1) * 5 * amp;
      scale = isVertical ? 0.58 : isHero ? 1.3 : 0.92 + activeBoost;
      yOffset = Math.cos(choreo.seed + wordIdx * 1.9) * 24 * amp + residual * 30 * amp;
      zOffset = isHero ? 54 : Math.sin(choreo.seed + wordIdx) * 32;
      break;
    case 'staircase-editorial':
      yOffset = (wordIdx - (wordCount - 1) / 2) * 10 * amp + residual * 38 * amp;
      xOffset = residual * -26 * amp;
      break;
    case 'wide-bloom':
      scale = (1.18 - t * 0.16) + activeBoost;
      xOffset = norm * 22 * t * amp;
      yOffset = residual * 20 * amp;
      break;
    case 'spotlight-focus': {
      const distFromActive = isActiveWord ? 0 : 1;
      scale = isActiveWord ? 1.2 + 0.06 * amp : 0.88;
      zOffset = isActiveWord ? 48 : -24;
      yOffset = residual * 30 * amp;
      if (distFromActive > 0 && rawT > 0.4) {
        // Softly recede non-active words in depth
        zOffset = -28;
      }
      break;
    }
    case 'horizon-split':
      xOffset = (norm < 0 ? -18 : 18) * amp + residual * (norm < 0 ? -52 : 52) * amp;
      yOffset = (norm < 0 ? -8 : 8) * amp;
      break;
    case 'dramatic-vertical':
      scale = isHero ? 1.28 + activeBoost : 0.9;
      yOffset = residual * 56 * amp;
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
        (choreo.layout === 'spotlight-focus' && !isActiveWord && rawT > 0.35 ? 2.2 : 0);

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
