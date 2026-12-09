import React, { useRef } from 'react';
import { LyricLine, TempoProfile, ThemeId, VisualSettings } from '../types';
import { easeInOutSine, easeOutQuint } from '../lib/choreography';

type StageVector =
  | 'whip-left'
  | 'whip-right'
  | 'zoom-through'
  | 'zoom-pull'
  | 'crane-lift'
  | 'roll-dissolve';

const VECTORS: StageVector[] = [
  'zoom-through',
  'whip-left',
  'crane-lift',
  'whip-right',
  'zoom-pull',
  'roll-dissolve',
];

function pickVector(activeIndex: number, id: string): StageVector {
  let h = activeIndex * 37;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return VECTORS[h % VECTORS.length];
}

interface OutgoingGhost {
  line: LyricLine;
  vector: StageVector;
  startedAt: number;
}

interface CinematicTransitionProps {
  themeId: ThemeId;
  currentLine: LyricLine | null;
  activeIndex: number;
  lineProgress: number;
  tempo: TempoProfile;
  settings: VisualSettings;
  isLightTheme: boolean;
  children: React.ReactNode;
}

/**
 * Universal cinematic transition wrapper applied across ALL modes (CRT 3D, Overlay,
 * Ghost, White Studio, Luminance, Obsidian) so every single theme enjoys:
 *  1) Dual-layer smooth outgoing/incoming whip, zoom, crane & roll crossfades
 *  2) Special stereo-whisper rendering for pure parenthetical "(backing vocal)" lines
 */
export const CinematicTransition: React.FC<CinematicTransitionProps> = ({
  themeId,
  currentLine,
  activeIndex,
  lineProgress,
  tempo,
  settings,
  isLightTheme,
  children,
}) => {
  const now = performance.now();
  const prevRef = useRef<{ line: LyricLine | null; enteredAt: number; vector: StageVector }>({
    line: currentLine,
    enteredAt: now,
    vector: 'zoom-through',
  });
  const outgoingRef = useRef<OutgoingGhost | null>(null);

  if (currentLine && prevRef.current.line && currentLine.id !== prevRef.current.line.id) {
    const vector = pickVector(activeIndex, currentLine.id);
    outgoingRef.current = {
      line: prevRef.current.line,
      vector,
      startedAt: now,
    };
    prevRef.current = { line: currentLine, enteredAt: now, vector };
  } else if (currentLine && !prevRef.current.line) {
    prevRef.current = { line: currentLine, enteredAt: now, vector: 'zoom-through' };
  }

  // KineticMix handles its own dual-layer crossfade natively; still give pure backing vocals stereo treatment!
  const isPureBacking = Boolean(currentLine?.isPureBacking);
  if (isPureBacking && currentLine) {
    const enter = easeOutQuint(Math.min(1, lineProgress / 0.28));
    const spread = 24 + lineProgress * 36 * settings.motionIntensity;
    const cleanText = currentLine.text.replace(/^\(|\)$/g, '').trim();

    return (
      <div className={`lyra-backing-stage ${isLightTheme ? 'is-light' : ''}`}>
        <div
          className="lyra-backing-echo is-left"
          aria-hidden="true"
          style={{
            opacity: 0.24 * enter,
            transform: `translate3d(${(-spread).toFixed(1)}px, -6px, 0) scale(0.94)`,
          }}
        >
          ({cleanText})
        </div>
        <div
          className="lyra-backing-echo is-right"
          aria-hidden="true"
          style={{
            opacity: 0.24 * enter,
            transform: `translate3d(${spread.toFixed(1)}px, 6px, 0) scale(0.94)`,
          }}
        >
          ({cleanText})
        </div>
        <div
          className="lyra-backing-main"
          style={{
            opacity: 0.15 + enter * 0.78,
            filter: enter < 0.9 ? `blur(${((1 - enter) * 9).toFixed(1)}px)` : 'none',
            letterSpacing: `${(0.06 + lineProgress * 0.08).toFixed(3)}em`,
            transform: `scale(${(0.92 + enter * 0.08).toFixed(3)})`,
          }}
        >
          <span className="lyra-backing-paren">(</span>
          {cleanText}
          <span className="lyra-backing-paren">)</span>
        </div>
      </div>
    );
  }

  if (themeId === 'kinetic-mix') {
    return <>{children}</>;
  }

  const durationMs =
    tempo.phase === 'drop'
      ? 340
      : tempo.vibe === 'hype'
        ? 420
        : tempo.vibe === 'slow'
          ? 740
          : 540;

  let activeOut: { ghost: OutgoingGhost; p: number } | null = null;
  if (outgoingRef.current) {
    const elapsed = now - outgoingRef.current.startedAt;
    if (elapsed < durationMs) {
      activeOut = {
        ghost: outgoingRef.current,
        p: Math.max(0, Math.min(1, elapsed / durationMs)),
      };
    } else {
      outgoingRef.current = null;
    }
  }

  const inProgress = Math.max(0, Math.min(1, (now - prevRef.current.enteredAt) / durationMs));
  const inEase = easeOutQuint(inProgress);
  const rem = 1 - inEase;
  const amp = Math.min(1.25, settings.motionIntensity * 0.78);
  const vec = prevRef.current.vector;

  let inTransform = '';
  let outTransform = '';
  const outEase = activeOut ? easeInOutSine(activeOut.p) : 0;

  switch (vec) {
    case 'whip-left':
      inTransform = `translate3d(${(rem * 110 * amp).toFixed(1)}px, 0, 0)`;
      outTransform = `translate3d(${(-outEase * 150 * amp).toFixed(1)}px, 0, 0) scaleX(${(1 + outEase * 0.14).toFixed(3)})`;
      break;
    case 'whip-right':
      inTransform = `translate3d(${(-rem * 110 * amp).toFixed(1)}px, 0, 0)`;
      outTransform = `translate3d(${(outEase * 150 * amp).toFixed(1)}px, 0, 0) scaleX(${(1 + outEase * 0.14).toFixed(3)})`;
      break;
    case 'zoom-through':
      inTransform = `scale(${(1 - rem * 0.16 * amp).toFixed(3)})`;
      outTransform = `scale(${(1 + outEase * 0.28 * amp).toFixed(3)})`;
      break;
    case 'zoom-pull':
      inTransform = `scale(${(1 + rem * 0.16 * amp).toFixed(3)})`;
      outTransform = `scale(${(1 - outEase * 0.22 * amp).toFixed(3)})`;
      break;
    case 'crane-lift':
      inTransform = `translate3d(0, ${(rem * 54 * amp).toFixed(1)}px, 0)`;
      outTransform = `translate3d(0, ${(-outEase * 72 * amp).toFixed(1)}px, 0)`;
      break;
    case 'roll-dissolve':
      inTransform = `rotate(${(-rem * 4.2 * amp).toFixed(2)}deg) scale(${(1 + rem * 0.08 * amp).toFixed(3)})`;
      outTransform = `rotate(${(outEase * 5.2 * amp).toFixed(2)}deg) scale(${(1 - outEase * 0.1 * amp).toFixed(3)})`;
      break;
  }

  return (
    <div className="lyra-cine-wrapper">
      {activeOut && (
        <div
          className={`lyra-cine-outgoing ${isLightTheme ? 'is-light' : ''}`}
          aria-hidden="true"
          style={{
            opacity: Math.max(0, (1 - outEase) * 0.52),
            filter: `blur(${(2 + outEase * 14).toFixed(1)}px)`,
            transform: outTransform,
          }}
        >
          {activeOut.ghost.line.text}
        </div>
      )}

      <div
        className="lyra-cine-incoming"
        style={{
          opacity: Math.max(0.2, inEase),
          filter: rem > 0.04 ? `blur(${(rem * 7).toFixed(1)}px)` : 'none',
          transform: rem > 0.005 ? inTransform : 'none',
        }}
      >
        {children}
      </div>
    </div>
  );
};
