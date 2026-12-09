import React, { useRef } from 'react';
import { LyricLine, TempoProfile, ThemeId, VisualSettings } from '../types';
import { easeOutQuint } from '../lib/choreography';
import {
  CinematicTransitionId,
  evaluateCinematicTransition,
  pickCinematicTransition,
} from '../lib/transitions';

interface OutgoingGhost {
  line: LyricLine;
  vector: CinematicTransitionId;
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
 * Ghost, White Studio, Luminance, Obsidian) powering all 14 silky whip/zoom/crane/
 * roll/diagonal/3D-tilt/anamorphic/bokeh transitions plus stereo-whisper rendering
 * for pure parenthetical "(backing vocal)" lines.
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
  const prevRef = useRef<{ line: LyricLine | null; enteredAt: number; vector: CinematicTransitionId }>({
    line: currentLine,
    enteredAt: now,
    vector: 'zoom-through',
  });
  const outgoingRef = useRef<OutgoingGhost | null>(null);

  if (currentLine && prevRef.current.line && currentLine.id !== prevRef.current.line.id) {
    const vector = pickCinematicTransition(activeIndex, currentLine.id);
    outgoingRef.current = {
      line: prevRef.current.line,
      vector,
      startedAt: now,
    };
    prevRef.current = { line: currentLine, enteredAt: now, vector };
  } else if (currentLine && !prevRef.current.line) {
    prevRef.current = { line: currentLine, enteredAt: now, vector: 'zoom-through' };
  }

  // Special stereo whisper rendering for pure parenthetical "(backing vocal)" lines across ALL modes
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
      ? 350
      : tempo.vibe === 'hype'
        ? 440
        : tempo.vibe === 'slow'
          ? 760
          : 560;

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
  const amp = Math.min(1.15, settings.motionIntensity * 0.72);

  const inFrame = evaluateCinematicTransition(prevRef.current.vector, false, inProgress, amp);
  const outFrame = activeOut
    ? evaluateCinematicTransition(activeOut.ghost.vector, true, activeOut.p, amp)
    : null;

  return (
    <div className="lyra-cine-wrapper">
      {activeOut && outFrame && (
        <div
          className={`lyra-cine-outgoing ${isLightTheme ? 'is-light' : ''}`}
          aria-hidden="true"
          style={{
            opacity: outFrame.opacity * 0.52,
            filter: `blur(${(2 + outFrame.blur * 0.95).toFixed(1)}px)`,
            transform: outFrame.transform,
          }}
        >
          {activeOut.ghost.line.text}
        </div>
      )}

      <div
        className="lyra-cine-incoming"
        style={{
          opacity: Math.max(0.22, inFrame.opacity),
          filter: inFrame.blur > 0.35 ? `blur(${(inFrame.blur * 0.65).toFixed(1)}px)` : 'none',
          transform: inProgress < 0.985 ? inFrame.transform : 'none',
        }}
      >
        {children}
      </div>
    </div>
  );
};
