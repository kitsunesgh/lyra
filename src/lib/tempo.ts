import { LyricLine, TempoProfile } from '../types';

/**
 * Estimates real-time musical tempo (BPM), energy, and pace feel ("slow" | "groove" | "hype")
 * by combining Spotify track BPM (when available) with live synced-lyric cadence density
 * around the current playback line.
 */
export function computeTempoProfile(
  lines: LyricLine[],
  activeIndex: number,
  baseBpm?: number,
): TempoProfile {
  // Measure local cadence over a 5-line sliding window so verses vs fast drops adapt dynamically
  let wordsPerSec = 2.4;
  let avgLineSec = 3.2;

  if (lines.length > 0) {
    const center = activeIndex >= 0 ? activeIndex : 0;
    const start = Math.max(0, center - 2);
    const end = Math.min(lines.length - 1, center + 2);

    let totalWords = 0;
    let totalSec = 0;
    let count = 0;

    for (let i = start; i <= end; i++) {
      const line = lines[i];
      const next = lines[i + 1];
      const spanMs = next
        ? Math.max(700, Math.min(7000, next.timeMs - line.timeMs))
        : Math.max(1000, line.endTimeMs - line.timeMs);
      totalWords += Math.max(1, line.words.length);
      totalSec += spanMs / 1000;
      count++;
    }

    if (totalSec > 0 && count > 0) {
      wordsPerSec = totalWords / totalSec;
      avgLineSec = totalSec / count;
    }
  }

  // Convert local lyric cadence to an estimated BPM in [64 .. 168]
  const cadenceBpm = Math.max(64, Math.min(168, Math.round(58 + wordsPerSec * 25.5)));

  // Blend Spotify/track BPM with local section cadence so slow verses & intense hooks breathe differently
  const effectiveBpm = baseBpm
    ? Math.round(baseBpm * 0.68 + cadenceBpm * 0.32)
    : cadenceBpm;

  const energy = Math.max(0.15, Math.min(1, (effectiveBpm - 62) / 96));

  const vibe: TempoProfile['vibe'] =
    effectiveBpm >= 122 || wordsPerSec >= 3.3
      ? 'hype'
      : effectiveBpm <= 88 && wordsPerSec <= 2.1
        ? 'slow'
        : 'groove';

  // Motion speed multiplier: slow = dreamy silky float, hype = punchy athletic sweep
  const motionSpeed =
    vibe === 'hype'
      ? 1.32
      : vibe === 'slow'
        ? 0.68
        : 1.0;

  // Camera drift amplitude (slightly wider on energetic tracks, silky and smooth everywhere)
  const driftScale = 0.72 + energy * 0.58;

  // Transition smoothness duration factor (shorter on fast tracks, longer on ballads)
  const attackWindow =
    vibe === 'hype'
      ? Math.min(0.14, 0.36 / Math.max(1.2, avgLineSec))
      : vibe === 'slow'
        ? 0.28
        : 0.2;

  return {
    bpm: effectiveBpm,
    vibe,
    energy,
    wordsPerSec,
    motionSpeed,
    driftScale,
    attackWindow,
  };
}
