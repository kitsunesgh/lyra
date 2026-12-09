import { LyricLine, TempoPhase, TempoProfile } from '../types';

function measureWindowCadence(
  lines: LyricLine[],
  startIdx: number,
  endIdx: number,
): { wps: number; avgLineSec: number } {
  const s = Math.max(0, startIdx);
  const e = Math.min(lines.length - 1, endIdx);
  if (s > e || lines.length === 0) {
    return { wps: 2.2, avgLineSec: 3.2 };
  }

  let totalWords = 0;
  let totalSec = 0;
  let count = 0;

  for (let i = s; i <= e; i++) {
    const line = lines[i];
    const next = lines[i + 1];
    const spanMs = next
      ? Math.max(650, Math.min(7200, next.timeMs - line.timeMs))
      : Math.max(900, line.endTimeMs - line.timeMs);
    // Give slightly more weight to intense uppercase/exclamatory rock/chorus deliveries
    const intensityWeight = /!/.test(line.text) ? 1.15 : 1;
    totalWords += Math.max(1, line.words.length) * intensityWeight;
    totalSec += spanMs / 1000;
    count++;
  }

  return {
    wps: totalSec > 0 ? totalWords / totalSec : 2.2,
    avgLineSec: count > 0 ? totalSec / count : 3.2,
  };
}

/**
 * Estimates real-time musical tempo (BPM), energy, vibe ("slow" | "groove" | "hype"),
 * AND detects dynamic slow-to-fast rock/chorus crescendos ("calm" -> "building" -> "drop")
 * by comparing the immediate local vocal cadence against the preceding section's baseline!
 */
export function computeTempoProfile(
  lines: LyricLine[],
  activeIndex: number,
  baseBpm?: number,
): TempoProfile {
  const center = activeIndex >= 0 ? activeIndex : 0;

  // Immediate local section (current + neighbors) vs earlier baseline (4-7 lines prior)
  const local = measureWindowCadence(lines, center - 1, center + 1);
  const prev =
    center >= 3
      ? measureWindowCadence(lines, Math.max(0, center - 6), center - 2)
      : local;

  const wordsPerSec = local.wps;
  const avgLineSec = local.avgLineSec;

  // Detect acceleration from a slow/melancholic intro into an explosive rock/chorus drop
  const accelRatio = prev.wps > 0.2 ? local.wps / prev.wps : 1;
  const accelDelta = local.wps - prev.wps;

  let surge = 0;
  let phase: TempoPhase = 'steady';

  if (center >= 2 && (accelRatio >= 1.48 || accelDelta >= 1.05) && local.wps >= 2.55) {
    surge = Math.min(1, Math.max(0.45, (accelRatio - 1.2) * 0.95));
    phase = 'drop';
  } else if (center >= 2 && (accelRatio >= 1.2 || accelDelta >= 0.48) && local.wps >= 2.0) {
    surge = Math.min(0.6, (accelRatio - 1.08) * 0.9);
    phase = 'building';
  } else if (local.wps <= 1.75 && avgLineSec >= 3.2) {
    surge = 0;
    phase = 'calm';
  }

  // Convert local lyric cadence to live BPM in [62 .. 176]
  const cadenceBpm = Math.max(62, Math.min(176, Math.round(54 + wordsPerSec * 27.5)));

  // When a rock drop/surge hits, let live section cadence dominate over average song BPM
  const baseWeight = phase === 'drop' ? 0.25 : phase === 'calm' ? 0.38 : 0.52;
  const effectiveBpm = baseBpm
    ? Math.round(baseBpm * baseWeight + cadenceBpm * (1 - baseWeight))
    : cadenceBpm;

  const energy = Math.max(0.14, Math.min(1, (effectiveBpm - 60) / 98 + surge * 0.28));

  const vibe: TempoProfile['vibe'] =
    phase === 'drop' || effectiveBpm >= 122 || wordsPerSec >= 3.1
      ? 'hype'
      : phase === 'calm' || (effectiveBpm <= 88 && wordsPerSec <= 1.95)
        ? 'slow'
        : 'groove';

  // Motion speed smoothly ramps up dramatically on drops and floats gently during calm intros
  const motionSpeed =
    phase === 'drop'
      ? 1.42
      : vibe === 'hype'
        ? 1.28
        : vibe === 'slow'
          ? 0.66
          : 1.0;

  const driftScale = 0.72 + energy * 0.56 + surge * 0.22;

  const attackWindow =
    phase === 'drop'
      ? 0.11
      : vibe === 'hype'
        ? Math.min(0.14, 0.36 / Math.max(1.2, avgLineSec))
        : vibe === 'slow'
          ? 0.28
          : 0.19;

  return {
    bpm: effectiveBpm,
    vibe,
    energy,
    wordsPerSec,
    motionSpeed,
    driftScale,
    attackWindow,
    surge,
    phase,
  };
}
