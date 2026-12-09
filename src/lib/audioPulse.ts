/**
 * Lightweight rhythmic beat + 24-band spectrum synthesizer synchronized
 * to track progress and BPM so visualizers breathe organically even when
 * Spotify Web API doesn't expose raw PCM audio streams.
 */
export function computeAudioDynamics(
  progressMs: number,
  isPlaying: boolean,
  bpm = 104,
): { beatEnergy: number; spectrum: number[] } {
  const bands = 24;
  if (!isPlaying) {
    return {
      beatEnergy: 0.06,
      spectrum: Array.from({ length: bands }, (_, i) => 0.08 + 0.04 * Math.sin(i * 0.6)),
    };
  }

  const sec = progressMs / 1000;
  const beatsPerSec = Math.max(60, Math.min(180, bpm)) / 60;
  const beatPhase = (sec * beatsPerSec) % 1;

  // Crisp percussive attack with smooth exponential decay
  const kick = Math.pow(1 - beatPhase, 3.2);
  const subBeat = Math.pow(1 - ((sec * beatsPerSec * 2) % 1), 4.0) * 0.45;
  const beatEnergy = Math.min(1, 0.14 + kick * 0.78 + subBeat * 0.25);

  const spectrum = Array.from({ length: bands }, (_, i) => {
    const norm = i / (bands - 1);
    // Bass-heavy left side, sparkling treble right side
    const bassEnvelope = Math.exp(-norm * 2.1) * kick * 0.9;
    const midWave =
      (0.5 + 0.5 * Math.sin(sec * (4.2 + i * 0.47) + i * 0.85)) *
      Math.exp(-Math.pow(norm - 0.45, 2) * 5.2) *
      0.72;
    const highShimmer =
      (0.5 + 0.5 * Math.cos(sec * (8.5 + i * 0.63) - i * 1.1)) *
      norm *
      (0.28 + subBeat * 0.5);

    const val = 0.08 + bassEnvelope + midWave + highShimmer;
    return Math.max(0.06, Math.min(1, val));
  });

  return { beatEnergy, spectrum };
}
